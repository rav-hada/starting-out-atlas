/** POST /api/feedback: checks what a reader sent and files it as an issue in a private repository (docs/feedback.md). Nothing is logged or kept here. */
import { z } from "zod";

import { CATEGORIES, LEFT_OUT, NOTE_MAX, NOTE_MIN, PLACES, URL_MAX, type Answer, type Refusal } from "../../src/lib/feedback";

export interface Env {
  GITHUB_TRIAGE_TOKEN?: string;
  /** owner/name */
  GITHUB_TRIAGE_REPO?: string;
  TURNSTILE_SECRET_KEY?: string;
  FEEDBACK_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** The site's countries and the ones it can be asked for. */
export const COUNTRIES: Record<string, string> = {
  USA: "United States", CAN: "Canada", CHN: "China", DEU: "Germany", JPN: "Japan", IND: "India", GBR: "United Kingdom", FRA: "France", ITA: "Italy",
  BRA: "Brazil", CHE: "Switzerland", IRL: "Ireland", AUT: "Austria", NLD: "Netherlands", ESP: "Spain", PRT: "Portugal", SWE: "Sweden", POL: "Poland",
  ...({
    DNK: "Denmark", BEL: "Belgium", FIN: "Finland", CZE: "Czechia", NOR: "Norway", KOR: "South Korea", NZL: "New Zealand", AUS: "Australia",
  } satisfies Record<(typeof LEFT_OUT)[number], string>),
};

const MAX_BYTES = 8 * 1024;
/** Cloudflare's published test secrets. Their answers carry no real action or host name. */
const TEST_SECRETS = ["1x", "2x", "3x"].map((start) => `${start}${"0".repeat(31)}AA`);

const STATUS: Record<Refusal, number> = { invalid: 400, robot: 403, busy: 429, failed: 502, not_connected: 503 };

export function answer(body: Answer, status = body.ok ? 201 : STATUS[body.reason], headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });
}
const refuse = (reason: Refusal) => answer({ ok: false, reason });

/** The body as text, or nothing when it is longer than the cap. Content-Length is not trusted. */
async function capped(request: Request): Promise<string | undefined> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      return undefined;
    }
    text += decoder.decode(value, { stream: true });
  }
}

function sameOrigin(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  return origin === null || (URL.canParse(origin) && new URL(origin).host === new URL(request.url).host);
}

const MAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;
/** A run of digits with the spaces, dots, dashes, slashes and brackets people put in phone numbers. A comma ends the run. */
const NUMBER = /(?<![\p{L}\p{N}_]|\d[.,])(?:\(\+|\+|\()?\d(?:(?: ?\/ ?|\) ?| ?\(|[ \t\u00a0\u202f.\u2010-\u2015-])?\d){6,}/gu;
const DATES = /\b(?:(?:19|20)\d\d(?:-\d\d(?:-\d\d)?)?|(?:\d\d?[./]){1,2}(?:19|20)\d\d)\b/g;
/** Web addresses, whose long ids are not numbers to ring. */
const LINKS = /((?:https?:\/\/|www\.)\S+)/i;

/** Only what is clearly a phone number: a statistic deleted is worse than a rare number missed (docs/feedback.md). */
function isPhone(found: string): boolean {
  if (!/\d/.test(found.replace(DATES, ""))) return false;
  const digits = found.replace(/\D/g, "").length;
  // International: + or 00, and not a signed decimal or a sum with dots between the thousands.
  if (/^\(?(?:\+|00)/.test(found)) return digits >= 8 && digits <= 15 && !/^\+\d+\.\d+$|^\+?\d{1,3}(?:\.\d{3}){2,}$/.test(found);
  // An area code in brackets: (020) 7946 0000 or (555) 201-2019.
  if (found.startsWith("(")) return digits <= 12 && (/^\(0\d{1,4}\)/.test(found) ? digits >= 9 : /^\(\d{3}\) ?\d{3}[ .-]\d{4}$/.test(found));
  // A trunk 0. Dots count only in the French pairs, elsewhere they are a decimal mark or thousands.
  return /^0[1-9]/.test(found) && digits >= 9 && digits <= 12 && (!found.includes(".") || /^0[1-9](?:\.\d\d){4}$/.test(found));
}

const withoutPhones = (text: string) => text.replace(NUMBER, (found) => (isPhone(found) ? "[removed]" : found));
/** Splitting on a captured pattern puts the addresses at the odd places. */
const clean = (note: string) => note.replace(MAIL, "[removed]").split(LINKS).map((part, i) => (i % 2 ? part : withoutPhones(part))).join("");

/** Inside a fence longer than any run of backticks in the text, GitHub reads no mention, reference, tag, link or image. */
function fenced(text: string): string {
  const fence = "`".repeat(Math.max(3, ...(text.match(/`+/g) ?? []).map((run) => run.length + 1)));
  return `${fence}text\n${text}\n${fence}`;
}

/** Percent-encoding undone as often as it was applied, or nothing when that is more often than anyone has reason to. */
function decoded(text: string): string | undefined {
  for (let round = 0; round < 5; round++) {
    const next = text.replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
      try {
        return decodeURIComponent(run);
      } catch {
        // Not UTF-8: byte by byte.
        return run.replace(/%(..)/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
      }
    });
    if (next === text) return text;
    text = next;
  }
  return undefined;
}

/** Parts of a query that say who someone is, or let them in. */
const PERSONAL = /^(?:name|phone|tel|email|mail|user|token|key|password|session)$/i;

/** The address without its fragment and personal query parts, or nothing when it is not a plain public web address. */
function source(text: string): string | undefined {
  if (!URL.canParse(text)) return undefined;
  const url = new URL(text);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return undefined;
  url.hash = "";
  // Pair by pair, so that what stays is written as it came.
  url.search = url.search.slice(1).split("&").filter((pair) => !PERSONAL.test(decoded(pair.split("=")[0]) ?? "")).join("&");
  const readable = decoded(url.href);
  return readable === undefined || readable.search(MAIL) >= 0 ? undefined : url.href;
}

const Sent = z.strictObject({
  category: z.enum(CATEGORIES),
  country: z.enum(["", ...Object.keys(COUNTRIES)]),
  chart: z.enum(PLACES),
  note: z.string().trim().min(NOTE_MIN).max(NOTE_MAX),
  sourceUrl: z
    .string()
    .max(URL_MAX)
    .transform((text, context) => source(text) ?? (context.addIssue({ code: "custom" }), z.NEVER))
    .optional(),
  // Turnstile's own limit for a token.
  token: z.string().min(1).max(2048),
});

async function isPerson(token: string, secret: string, host: string): Promise<boolean> {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error("siteverify");
  const result = (await response.json()) as { success?: boolean; action?: string; hostname?: string };
  return result.success === true && (TEST_SECRETS.includes(secret) || (result.action === "feedback" && result.hostname === host));
}

function issue({ category, country, chart, note, sourceUrl }: z.infer<typeof Sent>) {
  const text = clean(note.replace(/\r\n?/g, "\n"));
  const name = country ? COUNTRIES[country] : "";
  // A zero-width space keeps a title from naming a person or an issue.
  const start = Array.from(text.replace(/\s+/g, " ").replace(/[@#]/g, "$&\u200b")).slice(0, 60).join("");
  return {
    title: `[${category}] ${name ? `${name} · ` : ""}${chart}: ${start}`,
    labels: ["feedback", category],
    body: [`Category: ${category}`, `Country: ${name ? `${name} (${country})` : "none"}`, `Place: ${chart}`, `Source:${sourceUrl ? `\n${fenced(sourceUrl)}` : " none"}`, `Note:\n${fenced(text)}`].join("\n"),
  };
}

async function handle(request: Request, env: Env): Promise<Response> {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return refuse("invalid");
  const raw = await capped(request);
  if (raw === undefined) return refuse("invalid");
  if (!sameOrigin(request)) return refuse("robot");

  const { GITHUB_TRIAGE_TOKEN: token, GITHUB_TRIAGE_REPO: repo, TURNSTILE_SECRET_KEY: secret, FEEDBACK_LIMIT: limit } = env;
  if (!token || !secret || !limit || !repo || !/^[\w-]+\/(?!\.\.?$)[\w.-]+$/.test(repo)) return refuse("not_connected");

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return refuse("invalid");
  }
  const sent = Sent.safeParse(json);
  if (!sent.success) return refuse("invalid");

  if (!(await isPerson(sent.data.token, secret, new URL(request.url).hostname))) return refuse("robot");
  // One key for everyone: nothing about the reader is read to tell readers apart. After the robot check, so that junk
  // cannot use up the count and shut readers out.
  if (!(await limit.limit({ key: "feedback" })).success) return refuse("busy");

  const response = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: "POST",
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      "user-agent": "feedback-form",
      "x-github-api-version": "2022-11-28",
    },
    body: JSON.stringify(issue(sent.data)),
    signal: AbortSignal.timeout(10_000),
  });
  return response.status === 201 ? answer({ ok: true }) : refuse("failed");
}

export async function feedback(request: Request, env: Env): Promise<Response> {
  try {
    return await handle(request, env);
  } catch {
    // A service that is down or too slow. The error is not logged: it could quote what was sent.
    return refuse("failed");
  }
}

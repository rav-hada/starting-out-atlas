import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { COUNTRIES, feedback, type Env } from "../../functions/api/feedback";
import worker from "../../functions/worker";
import { en } from "../../src/i18n/en";
import { LEFT_OUT, NOTE_MAX, NOTE_MIN, URL_MAX } from "../../src/lib/feedback";

const HOST = "site.example";
const SEND = `https://${HOST}/api/feedback`;
const VERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const GITHUB = "https://api.github.com/repos/someone/triage/issues";

const good = { category: "data_error", country: "DEU", chart: "pay", note: "The pay figure looks wrong for 2025.", token: "one-time" };
/** What a browser and Cloudflare add about the reader. None of it may travel on. */
const reader = {
  "cf-connecting-ip": "203.0.113.77",
  "x-forwarded-for": "203.0.113.77",
  "x-real-ip": "203.0.113.77",
  "user-agent": "ReaderBrowser/1.0",
  cookie: "session=private-cookie",
  referer: `https://${HOST}/private-referrer`,
};

let calls: { url: string; init: RequestInit }[];
let verdict: () => Response;
let github: () => Response;
let keys: string[];
let allow: boolean;
let env: Env;

beforeEach(() => {
  calls = [];
  keys = [];
  allow = true;
  verdict = () => Response.json({ success: true, action: "feedback", hostname: HOST });
  github = () => Response.json({ html_url: "https://github.com/someone/triage/issues/1" }, { status: 201 });
  env = {
    GITHUB_TRIAGE_TOKEN: "github-token",
    GITHUB_TRIAGE_REPO: "someone/triage",
    TURNSTILE_SECRET_KEY: "robot-secret",
    FEEDBACK_LIMIT: { limit: async ({ key }) => (keys.push(key), { success: allow }) },
    ASSETS: { fetch: async () => new Response("a page") },
  };
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return url === VERIFY ? verdict() : github();
  });
});
afterEach(() => vi.unstubAllGlobals());

const request = (body: unknown, headers: Record<string, string> = {}) =>
  new Request(SEND, { method: "POST", headers: { "content-type": "application/json", origin: `https://${HOST}`, ...reader, ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });

async function send(body: unknown = good, headers: Record<string, string> = {}) {
  const response = await feedback(request(body, headers), env);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("set-cookie")).toBeNull();
  return [response.status, await response.json()] as const;
}
const refused = (status: number, reason: string) => [status, { ok: false, reason }];
const INVALID = refused(400, "invalid");

/** The issue that would be filed for these changes to a good message. */
async function filed(change: object = {}) {
  calls = [];
  expect(await send({ ...good, ...change })).toEqual([201, { ok: true }]);
  return JSON.parse(calls[1].init.body as string) as { title: string; labels: string[]; body: string };
}
/** The lines inside the last fence of the body, and the body outside every fence. */
function parts(body: string) {
  const outside: string[] = [];
  let inside: string[] = [];
  let fence = "";
  for (const line of body.split("\n")) {
    const run = /^ {0,3}(`{3,})/.exec(line)?.[1] ?? "";
    if (!fence && run) [fence, inside] = [run, []];
    else if (fence && run.length >= fence.length && line.trim() === run) fence = "";
    else (fence ? inside : outside).push(line);
  }
  expect(fence, "every fence is closed").toBe("");
  return { note: inside.join("\n"), outside: outside.join("\n") };
}

describe("a good message", () => {
  it("is checked for a robot, then filed with its labels", async () => {
    expect(await send()).toEqual([201, { ok: true }]);
    expect(calls.map((c) => c.url)).toEqual([VERIFY, GITHUB]);
    expect(String(calls[0].init.body)).toBe("secret=robot-secret&response=one-time");
    for (const call of calls) expect(call.init.signal).toBeInstanceOf(AbortSignal);
    const issue = JSON.parse(calls[1].init.body as string);
    expect(issue.title).toBe("[data_error] Germany · pay: The pay figure looks wrong for 2025.");
    expect(issue.labels).toEqual(["feedback", "data_error"]);
    expect(issue.body).toBe("Category: data_error\nCountry: Germany (DEU)\nPlace: pay\nSource: none\nNote:\n```text\nThe pay figure looks wrong for 2025.\n```");
    expect(keys).toEqual(["feedback"]);
  });

  it("may be about no country, and has a short title", async () => {
    const issue = await filed({ country: "", chart: "site", category: "idea", note: "a".repeat(200) });
    expect(issue.title).toBe(`[idea] site: ${"a".repeat(60)}`);
    expect(issue.body).toContain("Country: none");
  });

  it("carries nothing about the reader to anyone", async () => {
    await send();
    const sent = JSON.stringify(calls.map((c) => [c.url, [...new Headers(c.init.headers)], String(c.init.body)]));
    for (const value of Object.values(reader)) expect(sent).not.toContain(value);
    for (const word of ["203.0.113", "ReaderBrowser", "private-cookie", "private-referrer", "remoteip"]) expect(sent).not.toContain(word);
  });

  it("never reads who the reader is, and writes no log", () => {
    const code = ["functions/api/feedback.ts", "functions/worker.ts"].map((file) => readFileSync(file, "utf8")).join();
    expect(code).not.toMatch(/console\.|connecting-ip|forwarded|real-ip|user-agent"\)|cookie|referr?er|\.cf\b|remoteip/i);
    expect([...code.matchAll(/headers\.get\("([^"]+)"\)/g)].map((m) => m[1]).sort()).toEqual(["content-type", "origin", "sec-fetch-site"]);
  });
});

describe("refusals, in order", () => {
  it("refuses more than 8 KB, whatever the length header says, and stops reading", async () => {
    const big = JSON.stringify(good) + " ".repeat(8 * 1024);
    expect(await send(big, { "content-length": "10" })).toEqual(INVALID);
    expect(await send(JSON.stringify(good).padEnd(8 * 1024))).toEqual([201, { ok: true }]);
    let pulled = 0;
    const endless = new ReadableStream({ pull: (c) => (++pulled > 100 ? c.close() : c.enqueue(new Uint8Array(1024))) });
    const response = await feedback(new Request(SEND, { method: "POST", headers: { "content-type": "application/json" }, body: endless, duplex: "half" } as RequestInit), env);
    expect(response.status).toBe(400);
    expect(pulled).toBeLessThan(20);
  });

  it("refuses anything but JSON", async () => {
    expect(await send(good, { "content-type": "text/plain" })).toEqual(INVALID);
    expect(await send(good, { "content-type": "application/json; charset=utf-8" })).toEqual([201, { ok: true }]);
  });

  it("refuses another site", async () => {
    const headerSets: Record<string, string>[] = [{ origin: "https://other.example" }, { origin: "null" }, { "sec-fetch-site": "cross-site" }];
    for (const headers of headerSets) expect(await send(good, headers)).toEqual(refused(403, "robot"));
    expect(calls).toEqual([]);
    const bare = new Request(SEND, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(good) });
    expect((await feedback(bare, env)).status).toBe(201);
  });

  it("is not connected without every setting", async () => {
    const all = env;
    for (const name of ["GITHUB_TRIAGE_TOKEN", "GITHUB_TRIAGE_REPO", "TURNSTILE_SECRET_KEY", "FEEDBACK_LIMIT"] as const) {
      env = { ...all, [name]: undefined };
      expect(await send(), name).toEqual(refused(503, "not_connected"));
    }
    for (const repo of ["triage", "a/b/c", "someone/..", "someone/a?b"]) {
      env = { ...all, GITHUB_TRIAGE_REPO: repo };
      expect(await send(), repo).toEqual(refused(503, "not_connected"));
    }
    expect(calls).toEqual([]);
  });

  it("checks size, then site, then settings, then fields, then the robot check, then the count", async () => {
    const other = { origin: "https://other.example" };
    const all = env;
    env = { ...all, GITHUB_TRIAGE_TOKEN: undefined };
    expect(await send(" ".repeat(9000), other)).toEqual(INVALID);
    expect((await send("{", other))[0]).toBe(403);
    expect((await send("{"))[0]).toBe(503);
    env = all;
    allow = false;
    verdict = () => Response.json({ success: false });
    expect(await send("{")).toEqual(INVALID);
    expect(calls).toEqual([]);
    // A robot does not use up the count.
    expect(await send()).toEqual(refused(403, "robot"));
    expect(keys).toEqual([]);
    verdict = () => Response.json({ success: true, action: "feedback", hostname: new URL(SEND).hostname });
    expect(await send()).toEqual(refused(429, "busy"));
    // Asked twice, and nothing filed.
    expect(calls.map((c) => c.url)).toEqual([VERIFY, VERIFY]);
  });

  it("takes only the contract's fields and values", async () => {
    const bad: object[] = [
      { name: "Ann" },
      { email: "a@b.example" },
      { category: "other" },
      { chart: "elsewhere" },
      { country: "XXX" },
      { country: undefined },
      { token: "" },
      { token: "t".repeat(2049) },
      { note: "x".repeat(NOTE_MIN - 1) },
      { note: ` ${"x".repeat(NOTE_MIN - 1)}      ` },
      { note: "x".repeat(NOTE_MAX + 1) },
      { sourceUrl: "" },
      { sourceUrl: "not an address" },
      { sourceUrl: "javascript:alert(1)" },
      { sourceUrl: "ftp://example.org/file" },
      { sourceUrl: "https://user:secret@example.org/" },
      { sourceUrl: "https://user@example.org/" },
      { sourceUrl: "https://example.org/?to=ann@mail.example" },
      { sourceUrl: "https://example.org/?to=ann%40mail.example" },
      { sourceUrl: `https://example.org/${"x".repeat(URL_MAX)}` },
    ];
    for (const change of bad) expect(await send({ ...good, ...change }), JSON.stringify(change).slice(0, 80)).toEqual(INVALID);
    for (const body of ["", "{", "[]", "null", '"text"']) expect(await send(body), body).toEqual(INVALID);
    expect(calls).toEqual([]);
    for (const change of [{ note: "x".repeat(NOTE_MIN) }, { note: "x".repeat(NOTE_MAX) }, { country: "" }, { country: "AUS" }]) expect((await send({ ...good, ...change }))[0]).toBe(201);
  });

  it("wants a passed check, for this form, on this host", async () => {
    const answers = [{ success: false }, { success: true, action: "other", hostname: HOST }, { success: true, action: "feedback", hostname: "other.example" }, { success: true }];
    for (const result of answers) {
      verdict = () => Response.json(result);
      expect(await send(), JSON.stringify(result)).toEqual(refused(403, "robot"));
    }
    expect(calls.every((c) => c.url === VERIFY)).toBe(true);
    // Cloudflare's test secret answers with no real action or host.
    env.TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA";
    verdict = () => Response.json({ success: true, hostname: "example.com" });
    expect((await send())[0]).toBe(201);
    verdict = () => Response.json({ success: false });
    expect((await send())[0]).toBe(403);
  });

  it("says it failed, and no more, when a service does not do its part", async () => {
    const bad = () => Response.json({ message: "Bad credentials for someone/triage" }, { status: 401 });
    const down = () => {
      throw new DOMException("too slow", "TimeoutError");
    };
    for (const reply of [bad, down, () => Response.json({}, { status: 200 })]) {
      github = reply;
      expect(await send()).toEqual(refused(502, "failed"));
    }
    for (const reply of [bad, down, () => new Response("<html>")]) {
      verdict = reply;
      expect(await send()).toEqual(refused(502, "failed"));
    }
  });
});

describe("what the reader wrote", () => {
  it("cannot mention, link, show a picture or add HTML", async () => {
    const note = "@octocat see #1 and someone/repo#2 <img src=x> ![p](https://t.example/p.png) [l](https://t.example)";
    const { title, body } = await filed({ note });
    expect(parts(body).note).toBe(note);
    expect(parts(body).outside).not.toMatch(/@|#|<|\]\(/);
    expect(title).not.toMatch(/[@#](?!\u200b)/);
  });

  it("cannot break out of its block", async () => {
    for (const note of ["before\n```\n@octocat", "before\r```\r@octocat", "````` five\n`````\n@octocat", "~~~\n```\n~~~\n@octocat"]) {
      const { body } = await filed({ note });
      expect(parts(body).outside, note).not.toContain("@octocat");
      expect(parts(body).note).toBe(note.replace(/\r/g, "\n"));
    }
  });

  it("loses e-mail addresses and phone numbers", async () => {
    const private_ = [
      "ann.lee+x@mail.example.org", "jürgen@büro.example",
      "+49 30 1234567", "030 / 123 45 67", "(555) 201-2019", "06 12 34 56 78", "06.12.34.56.78", "+1-202-555-0143", "015123456789",
      "+49 (0)30 1234567", "0049 30 1234567", "(020) 7946 0000", "+44 20 7946 0000",
    ];
    for (const value of private_) {
      const { title, body } = await filed({ note: `Reach me: ${value} thanks` });
      expect(parts(body).note, value).toBe("Reach me: [removed] thanks");
      expect(title).toContain("[removed]");
    }
  });

  it("keeps the figures a report is about", async () => {
    const note = "Pay 2019-2025 rose 1,234,567 to 2,000,000; 2019 2020 2021 show 7.15 million, 140 000 jobs, 103.0 and 99.4, on 2026-12-25 2026-12-26.";
    expect(parts((await filed({ note })).body).note).toBe(note);
  });

  it("keeps figures that only look like a number to ring", async () => {
    const kept = [
      "rows 2019 41.5 38.2 36.9",
      "values: 1500 1600 1700",
      "GDP 1.234.567.890 EUR",
      "share 0.1234567 and 0,0412345678",
      "rose by +1.234.567.890 to 1 000 000 000",
      "01/2019-12/2025 and (2019) 1500 1600",
      "ids 123456789012 and 555-123-4567",
      "see https://data.example/item/00123456789012?id=0123456789&x=+49301234567",
      "see www.data.example/0123456789012",
    ];
    for (const note of kept) expect(parts((await filed({ note })).body).note).toBe(note);
  });

  it("refuses a link with an address in it, however often it is encoded", async () => {
    for (const sourceUrl of [
      "https://example.org/?to=ann%2540mail.example",
      "https://example.org/?to=ann%252540mail.example",
      "https://example.org/?to=j%C3%BCrgen%40b%C3%BCro.example",
      "https://example.org/?to=%25C3%25BC%2540mail.example",
      "https://example.org/ann%40mail.example/table",
      "https://example.org/?q=%E9%40mail.example",
    ]) expect(await send({ ...good, sourceUrl }), sourceUrl).toEqual(INVALID);
    expect(calls).toEqual([]);
  });

  it("drops what a link says about a person, and keeps the rest of its query as written", async () => {
    const line = async (sourceUrl: string) => (await filed({ sourceUrl })).body.split("\n")[5];
    const stripped = "name=Ann&phone=1&tel=2&EMAIL=ann%40mail.example&mail=x&User=ann&token=t&key=k&PassWord=p&session=s&na%6De=Ann";
    expect(await line(`https://data.example/set?id=7&${stripped}&geo=DE#part`)).toBe("https://data.example/set?id=7&geo=DE");
    expect(await line("https://data.example/set?token=t")).toBe("https://data.example/set");
    for (const url of [
      "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_rt_a?format=JSON&geo=DE&geo=FR&age=Y15-24&lang=en",
      "https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table?lang=en&category=labour.jvs",
      "https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE&dq=DEU%2BFRA..&pd=2019%2C",
      "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0/DEU.A..?startPeriod=2019",
    ]) expect(await line(url)).toBe(url);
  });

  it("keeps a source's query and drops its fragment", async () => {
    const { body } = await filed({ sourceUrl: "https://data.example/set?id=14-10-0342&q=`x`#me@mail.example" });
    expect(body).toContain("Source:\n```");
    expect(body).toContain("https://data.example/set?id=14-10-0342&q=");
    expect(body).not.toContain("#me");
    expect(parts(body).outside).not.toContain("data.example");
  });
});

describe("the worker", () => {
  const get = (path: string, method = "GET") => worker.fetch(new Request(`https://${HOST}${path}`, { method }), env);

  it("takes only POST on the feedback address", async () => {
    for (const method of ["GET", "PUT", "DELETE", "OPTIONS"]) {
      const response = await get("/api/feedback", method);
      expect([response.status, response.headers.get("allow"), response.headers.get("cache-control")]).toEqual([405, "POST", "no-store"]);
      expect(await response.json()).toEqual({ ok: false, reason: "invalid" });
    }
    expect((await worker.fetch(request(good), env)).status).toBe(201);
  });

  it("has no other /api address, and leaves pages to the files", async () => {
    const response = await get("/api/other");
    expect([response.status, await response.json()]).toEqual([404, { ok: false, reason: "invalid" }]);
    for (const path of ["/", "/getting-paid", "/apiary"]) expect(await (await get(path)).text()).toBe("a page");
  });

  it("knows the site's countries and the ones left out, by the site's names", () => {
    const paid = JSON.parse(readFileSync("public/data/getting-paid.json", "utf8")) as { countries: { iso3: string }[] };
    expect(Object.keys(COUNTRIES).sort()).toEqual([...paid.countries.map((c) => c.iso3), ...LEFT_OUT].sort());
    for (const { iso3 } of paid.countries) expect(COUNTRIES[iso3]).toBe(en.countries[iso3 as keyof typeof en.countries].name);
  });
});

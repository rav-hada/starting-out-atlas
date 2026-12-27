/** What a reader can send us, shared by the form (components/Feedback.tsx) and the one server function (functions/api/feedback.ts). */

export const FEEDBACK_PATH = "/api/feedback";

export const CATEGORIES = ["data_error", "country_request", "ui_bug", "idea"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Where on the site it is about: the tabs of the two pages, the sources, or the site as a whole. */
export const PLACES = ["job-hunting", "open-jobs", "jobs-your-country", "pay", "inflation", "renting", "pay-your-country", "buying", "can-i-buy", "sources", "site"] as const;
export type Place = (typeof PLACES)[number];

/** Countries tested on 25 Dec 2026 and left out (docs/sources.md): they can be asked for, not chosen on the charts. */
export const LEFT_OUT = ["DNK", "BEL", "FIN", "CZE", "NOR", "KOR", "NZL", "AUS"] as const;
export type LeftOut = (typeof LEFT_OUT)[number];

export const NOTE_MIN = 10;
export const NOTE_MAX = 1000;
export const URL_MAX = 300;

/** All that is sent. There is no field for a name or an address, and the server refuses any other field. */
export interface Feedback {
  category: Category;
  /** Three letters, or "" where it is about no one country. */
  country: string;
  chart: Place;
  note: string;
  /** A public web page that backs the note. */
  sourceUrl?: string;
  /** The one-time answer of the robot check. Used once and never kept. */
  token: string;
}

/**
 * Why nothing was sent. `not_connected`: this copy of the site has no address to send to yet, as in a local preview.
 * The function answers 201 {ok:true}, else 400 invalid, 403 robot, 429 busy, 502 failed, 503 not_connected.
 */
export const REFUSALS = ["invalid", "robot", "busy", "failed", "not_connected"] as const;
export type Refusal = (typeof REFUSALS)[number];
export type Answer = { ok: true } | { ok: false; reason: Refusal };

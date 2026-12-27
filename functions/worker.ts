/** The site is static files; only /api/* reaches this code first (wrangler.jsonc). */
import { FEEDBACK_PATH } from "../src/lib/feedback";
import { answer, feedback, type Env } from "./api/feedback";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === FEEDBACK_PATH) return request.method === "POST" ? feedback(request, env) : answer({ ok: false, reason: "invalid" }, 405, { allow: "POST" });
    if (pathname.startsWith("/api/")) return answer({ ok: false, reason: "invalid" }, 404);
    return env.ASSETS.fetch(request);
  },
};

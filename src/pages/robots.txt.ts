/** /robots.txt, written when the site is built: crawling allowed (unless PUBLIC_NOINDEX=1), pointing to the sitemap. */
import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const closed = import.meta.env.PUBLIC_NOINDEX === "1";
  const map = site ? new URL("/sitemap.xml", site).href : "/sitemap.xml";
  const lines = ["User-agent: *", closed ? "Disallow: /" : "Allow: /"];
  if (!closed) lines.push("", `Sitemap: ${map}`);
  lines.push("");
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
};

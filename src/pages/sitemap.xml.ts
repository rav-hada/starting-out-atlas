/** /sitemap.xml, written when the site is built: every page in every language with lastmod and hreflang links. */
import type { APIRoute } from "astro";

import { LANGUAGES } from "../i18n/languages";
import { loadHome, loadPriceChecks, loadStep } from "../lib/data";
import { latestDate } from "../lib/seo";

const PAGES = ["/", "/getting-paid/", "/own-a-home/", "/credits/"] as const;

const xmlEscape = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export function sitemap(site: URL | undefined): string {
  const address = (path: string) => (site ? new URL(path, site).href : path);
  const job = loadStep("getting-a-job");
  const paid = loadStep("getting-paid");
  const home = loadHome();
  const checks = loadPriceChecks();

  const lastmodByPage: Record<(typeof PAGES)[number], string> = {
    "/": job.meta.built,
    "/getting-paid/": latestDate([paid.meta.built, home.meta.built, checks.meta.built]),
    "/own-a-home/": latestDate([paid.meta.built, home.meta.built]),
    "/credits/": latestDate([job.meta.built, paid.meta.built, home.meta.built, checks.meta.built]),
  };

  const urls = LANGUAGES.flatMap((lang) =>
    PAGES.map((page) => {
      const loc = xmlEscape(address(lang.prefix + page));
      const lastmod = xmlEscape(lastmodByPage[page]);
      const alternates = [
        ...LANGUAGES.map((alt) => `    <xhtml:link rel="alternate" hreflang="${xmlEscape(alt.code)}" href="${xmlEscape(address(alt.prefix + page))}" />`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(address(page))}" />`,
      ];
      return ["  <url>", `    <loc>${loc}</loc>`, `    <lastmod>${lastmod}</lastmod>`, ...alternates, "  </url>"].join("\n");
    }),
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

export const GET: APIRoute = ({ site }) =>
  new Response(sitemap(site), { headers: { "content-type": "application/xml; charset=utf-8" } });

/** /rss.xml, written when the site is built. Without SITE_URL there are no addresses of our own to give. */
import type { APIRoute } from "astro";

import { UPDATES, type Update } from "../lib/updates";

/** For the channel's required link while the site has no public address. */
const PROFILE = "https://x.com/gaurav_hd";

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tag = (name: string, text: string) => `<${name}>${escape(text)}</${name}>`;

export function feed(site: URL | undefined, updates: Update[] = UPDATES): string {
  const address = (path: string) => (URL.canParse(path) ? path : site && new URL(path, site).href);
  const items = updates.map(({ id, date, title, text, link }) => {
    const to = link && address(link);
    return [
      "<item>",
      tag("title", title),
      tag("description", text),
      to ? tag("link", to) : "",
      `<guid isPermaLink="false">${escape(`starting-out-atlas:${id}`)}</guid>`,
      tag("pubDate", new Date(`${date}T00:00:00Z`).toUTCString()),
      "</item>",
    ].join("");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<rss version="2.0"${site ? ' xmlns:atom="http://www.w3.org/2005/Atom"' : ""}>`,
    "<channel>",
    tag("title", "Starting Out Atlas: updates"),
    tag("link", address("/") ?? PROFILE),
    tag("description", "The Open Data Atlas of Starting Out. Is starting adult life harder today than before 2019? What changed on the site."),
    tag("language", "en"),
    ...(site ? [`<atom:link rel="self" type="application/rss+xml" href="${escape(new URL("/rss.xml", site).href)}"/>`] : []),
    ...items,
    "</channel>",
    "</rss>",
    "",
  ].join("\n");
}

export const GET: APIRoute = ({ site }) => new Response(feed(site), { headers: { "content-type": "application/rss+xml; charset=utf-8" } });

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { siteAddress } from "../../src/lib/site";
import { UPDATES } from "../../src/lib/updates";
import { feed, GET } from "../../src/pages/rss.xml";

/** Fails on a tag left open, closed out of turn, or a bare & or <: there is no XML reader among the dependencies. */
function wellFormed(xml: string) {
  const open: string[] = [];
  const rest = xml.replace(/^<\?xml[^?]*\?>/, "").replace(/<(\/?)([\w:]+)((?:\s+[\w:]+="[^"<]*")*)\s*(\/?)>/g, (_, close: string, name: string, _attributes, empty: string) => {
    if (close) expect(open.pop()).toBe(name);
    else if (!empty) open.push(name);
    return "";
  });
  expect(open).toEqual([]);
  expect(rest).not.toContain("<");
  expect(xml).not.toMatch(/&(?!#\d+;)/);
}
const all = (xml: string, name: string) => [...xml.matchAll(new RegExp(`<${name}(?: [^>]*)?>([^<]*)</${name}>`, "g"))].map((m) => m[1]);
const nasty = [{ id: "a&b", date: "2026-12-26", title: `<b> & "q" 'q'`, text: "]]> </description>", link: "/a?b=1&c=2" }];

describe("/rss.xml", () => {
  it("is RSS 2.0 with full addresses when the site has one", () => {
    const xml = feed(new URL("https://example.org"));
    wellFormed(xml);
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain('<atom:link rel="self" type="application/rss+xml" href="https://example.org/rss.xml"/>');
    expect(all(xml, "link")).toEqual(["https://example.org/", "https://example.org/getting-paid", "https://example.org/"]);
    expect(all(xml, "pubDate")[0]).toBe("Sat, 26 Dec 2026 00:00:00 GMT");
  });

  it("is still a feed without one, and names no address of its own", () => {
    const xml = feed(undefined);
    wellFormed(xml);
    expect(all(xml, "link")).toEqual(["https://x.com/gaurav_hd"]);
    expect(xml).not.toMatch(/atom|localhost/);
    for (const name of ["title", "description"]) expect(all(xml, name)).toHaveLength(UPDATES.length + 1);
  });

  it("escapes what it is given", () => {
    for (const site of [undefined, new URL("https://example.org")]) wellFormed(feed(site, nasty));
    const xml = feed(new URL("https://example.org"), nasty);
    expect(xml).toContain("<title>&#60;b&#62; &#38; &#34;q&#34; &#39;q&#39;</title>");
    expect(xml).toContain("<link>https://example.org/a?b=1&#38;c=2</link>");
  });

  it("gives each entry its own name, which is not an address", () => {
    const xml = feed(undefined);
    const names = all(xml, "guid");
    expect(new Set(names).size).toBe(UPDATES.length);
    expect(xml.match(/<guid isPermaLink="false">/g)).toHaveLength(UPDATES.length);
    expect(names).toContain("starting-out-atlas:version-2-newest-figures");
  });

  it("is served as a feed and found from every page", async () => {
    const response = await GET({ site: undefined } as Parameters<typeof GET>[0]);
    expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
    expect(await response.text()).toBe(feed(undefined));
    expect(readFileSync("src/layouts/Base.astro", "utf8")).toContain('<link rel="alternate" type="application/rss+xml" title="RSS" href={address("/rss.xml")} />');
  });

  it("SITE_URL is optional, and only a web address is taken", () => {
    for (const none of [undefined, "", "  "]) expect(siteAddress(none)).toBeUndefined();
    for (const good of ["https://example.org", "http://localhost:4321", " https://example.org/sub "]) expect(siteAddress(good)).toBe(good.trim());
    for (const bad of ["example.org", "ftp://example.org", "https://", "https:///path", "/", "yes"]) expect(() => siteAddress(bad), bad).toThrow("SITE_URL must be a full web address");
  });
});

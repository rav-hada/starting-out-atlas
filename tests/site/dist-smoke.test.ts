/** Static smoke checks on built HTML and JS bundles in dist/ without launching a browser. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { LANGUAGES, type LangCode } from "../../src/i18n/languages";
import { pageLang } from "../../src/i18n/server";
import { loadStep } from "../../src/lib/data";

const ROOT = join(import.meta.dirname, "../..");
const DIST = join(ROOT, "dist");
const HAS_DIST = existsSync(join(DIST, "index.html"));
const THEME = (JSON.parse(readFileSync(join(ROOT, "design.tokens.json"), "utf8")) as { color: { canvas: string } }).color.canvas.toLowerCase();
const COUNTRIES = loadStep("getting-a-job").countries.length;

const PAGES = [
  { url: "/", file: "index.html", title: "Getting a job · Starting Out Atlas", hasFollow: true, hasHreflang: true },
  { url: "/getting-paid/", file: "getting-paid/index.html", title: "Getting paid · Starting Out Atlas", hasFollow: true, hasHreflang: true },
  { url: "/credits/", file: "credits/index.html", title: "Credits and licence · Starting Out Atlas", hasFollow: true, hasHreflang: true },
  { url: "/404.html", file: "404.html", title: "Page not found · Starting Out Atlas", hasFollow: false, hasHreflang: false },
];

const decode = (s: string) =>
  s
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

const attr = (tag: string, name: string) => {
  const m = new RegExp(`\\b${name}="([^"]*)"`, "i").exec(tag);
  return m ? decode(m[1]) : null;
};

const metaContent = (html: string, key: "name" | "property", value: string) => {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const found = tags.find((t) => attr(t, key) === value);
  return found ? attr(found, "content") : null;
};

const readDist = (rel: string) => readFileSync(join(DIST, rel), "utf8");
const pageFile = (prefix: string, path: string) => `${prefix.replace(/^\//, "")}${prefix ? "/" : ""}${path === "/" ? "index.html" : path.endsWith("/") ? `${path.slice(1)}index.html` : path.slice(1)}`;

const resolveDistPath = (href: string) => {
  const clean = href.split(/[?#]/)[0];
  if (!clean || clean === "/") return existsSync(join(DIST, "index.html"));
  const rel = clean.replace(/^\/+/, "");
  return existsSync(join(DIST, rel)) || existsSync(join(DIST, rel, "index.html"));
};

/** Extracts the inner HTML of the first element matching the given attribute name and optional value. */
const extractBalanced = (html: string, startIndex: number): string => {
  const openMatch = /^<(\w+)\b/.exec(html.slice(startIndex));
  if (!openMatch) return "";
  const tag = openMatch[1];
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "gi");
  re.lastIndex = startIndex;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return html.slice(startIndex, m.index + m[0].length);
  }
  return html.slice(startIndex);
};

/** Strips closed <details> inner content after </summary> so hidden disclosure headings do not affect initial heading order. */
const stripClosedDetails = (html: string): string => {
  let out = "";
  let pos = 0;
  const openRe = /<details\b[^>]*>/gi;
  while (pos < html.length) {
    openRe.lastIndex = pos;
    const m = openRe.exec(html);
    if (!m) {
      out += html.slice(pos);
      break;
    }
    out += html.slice(pos, m.index);
    const full = extractBalanced(html, m.index);
    if (/\bopen(?:\s|=|>)/i.test(m[0])) {
      out += full;
    } else {
      const sumEnd = full.search(/<\/summary>/i);
      out += sumEnd >= 0 ? `${full.slice(0, sumEnd + "</summary>".length)}</details>` : "";
    }
    pos = m.index + full.length;
  }
  return out;
};

const headingSkips = (fragment: string, start = 0): number[] => {
  const clean = stripClosedDetails(fragment.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, ""));
  const levels = [...clean.matchAll(/<h([1-6])\b([^>]*)>/gi)].map((m) => {
    const aria = /\baria-level="(\d+)"/i.exec(m[2]);
    return aria ? Number(aria[1]) : Number(m[1]);
  });
  return levels.filter((level, i) => level > (i ? levels[i - 1] : start) + 1);
};

describe.runIf(HAS_DIST || process.env.REQUIRE_DIST === "1")("built dist/ static smoke checks", () => {
  it("dist/ is present when required", () => {
    expect(HAS_DIST).toBe(true);
  });

  it.each(PAGES)("$url: head meta tags, og:image size, icons, landmarks and footer", (p) => {
    const html = readDist(p.file);
    const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1];
    expect(decode(title ?? "")).toBe(p.title);

    const description = metaContent(html, "name", "description");
    expect(description && description.length).toBeGreaterThan(20);
    // Indexable unless the build set PUBLIC_NOINDEX=1 (a preview); the not-found page never is.
    if (process.env.PUBLIC_NOINDEX === "1" || p.file.includes("404")) expect(metaContent(html, "name", "robots")).toBe("noindex");
    else expect(metaContent(html, "name", "googlebot")).toContain("index, follow");
    expect(metaContent(html, "property", "og:title")).toBe(p.title);
    expect(metaContent(html, "property", "og:description")).toBe(description);
    expect(metaContent(html, "property", "og:type")).toBe("website");
    expect(metaContent(html, "property", "og:site_name")).toBe("Starting Out Atlas");
    expect(metaContent(html, "property", "og:image:alt")).toBeTruthy();
    expect(metaContent(html, "name", "twitter:card")).toBe("summary_large_image");
    expect(metaContent(html, "name", "theme-color")?.toLowerCase()).toBe(THEME);

    const ogImage = metaContent(html, "property", "og:image");
    expect(ogImage).toBeTruthy();
    const imgPath = new URL(ogImage!, "https://example.org").pathname.replace(/^\/+/, "");
    const buf = readFileSync(join(DIST, imgPath));
    expect([String(buf.readUInt32BE(16)), String(buf.readUInt32BE(20))]).toEqual([
      metaContent(html, "property", "og:image:width"),
      metaContent(html, "property", "og:image:height"),
    ]);

    const links = html.match(/<link\b[^>]*>/gi) ?? [];
    const icons = links
      .filter((l) => ["icon", "apple-touch-icon"].includes(attr(l, "rel") ?? ""))
      .map((l) => attr(l, "href")!);
    expect(icons).toHaveLength(3);
    for (const icon of icons) expect(resolveDistPath(icon), icon).toBe(true);

    expect(html).toMatch(/<main\b/i);
    expect(html).toMatch(/<header\b/i);
    expect(html).toMatch(/<footer\b/i);

    const siteLineIdx = html.indexOf("data-site-line");
    expect(siteLineIdx).toBeGreaterThan(-1);
    expect(decode(extractBalanced(html, html.lastIndexOf("<", siteLineIdx)))).toContain(`in ${COUNTRIES} countries`);

    const footerIdx = html.search(/<footer\b/i);
    const footerHtml = extractBalanced(html, footerIdx);
    expect(decode(footerHtml)).toMatch(/Data updated \d{1,2} \w+ \d{4}/);

    if (p.hasFollow) {
      const followIdx = footerHtml.indexOf("data-follow");
      expect(followIdx).toBeGreaterThan(-1);
      const followHtml = extractBalanced(footerHtml, footerHtml.lastIndexOf("<", followIdx));
      expect(decode(followHtml)).toContain(pageLang("en").pages.footer.follow);
      const anchors = followHtml.match(/<a\b[^>]*>/gi) ?? [];
      expect(anchors.some((a) => attr(a, "href") === "https://x.com/gaurav_hd" && attr(a, "rel") === "noopener")).toBe(true);
      expect(anchors.some((a) => attr(a, "href") === "/rss.xml" && attr(a, "rel") === "noopener")).toBe(true);
    }
  });

  it.each(PAGES)("$url: internal links resolve, hashes match panels, and no heading skips", (p) => {
    const html = readDist(p.file);
    const anchors = html.match(/<a\b[^>]*>/gi) ?? [];
    const hrefs = [...new Set(anchors.map((a) => attr(a, "href")).filter((h): h is string => !!h))];
    for (const href of hrefs.filter((h) => h.startsWith("/") && !h.startsWith("//"))) {
      expect(resolveDistPath(href), `${p.url} -> ${href}`).toBe(true);
    }
    const panels = [...html.matchAll(/\bdata-panel="([^"]+)"/g)].map((m) => m[1]);
    for (const href of hrefs.filter((h) => h.startsWith("#") && h !== "#main")) {
      expect(panels, `${p.url} -> ${href}`).toContain(href.slice(1));
    }

    if (panels.length) {
      // The page title is the one <h1>, above the tabs; every panel's outline continues from it.
      const h1s = html.match(/<h1\b/gi) ?? [];
      expect(h1s, p.url).toHaveLength(1);
      expect(html.search(/<h1\b/i), p.url).toBeLessThan(html.search(/\bdata-panel="/));
      for (const m of html.matchAll(/\bdata-panel="([^"]+)"/g)) {
        const panelHtml = extractBalanced(html, html.lastIndexOf("<", m.index));
        expect(headingSkips(panelHtml, 1), `${p.url}#${m[1]}`).toEqual([]);
      }
    } else {
      const mainIdx = html.search(/<main\b/i);
      expect(headingSkips(extractBalanced(html, mainIdx)), p.url).toEqual([]);
    }
  });

  it("all 6 languages have matching html lang/dir and hreflang alternates", () => {
    for (const lang of LANGUAGES) {
      for (const p of PAGES) {
        const html = readDist(pageFile(lang.prefix, p.url));
        const openHtml = /<html\b[^>]*>/i.exec(html)?.[0] ?? "";
        expect(attr(openHtml, "lang"), `${lang.prefix}${p.url}`).toBe(lang.code);
        expect(attr(openHtml, "dir"), `${lang.prefix}${p.url}`).toBe(lang.dir);
        const hreflangs = (html.match(/<link\b[^>]*>/gi) ?? []).filter((l) => attr(l, "rel") === "alternate" && attr(l, "hreflang"));
        expect(hreflangs, `${lang.prefix}${p.url}`).toHaveLength(p.hasHreflang ? LANGUAGES.length + 1 : 0);
      }
    }
  });

  it("all 6 languages title / and /getting-paid/ with one h1 and drop the old opening line", () => {
    for (const lang of LANGUAGES) {
      const L = pageLang(lang.code);
      for (const [url, title] of [["/", L.t.pages.job], ["/getting-paid/", L.t.pages.pay]] as const) {
        const html = readDist(pageFile(lang.prefix, url));
        const h1 = /<h1\b[^>]*>/i.exec(html);
        expect(h1, `${lang.code}${url}`).not.toBeNull();
        expect(decode(extractBalanced(html, h1!.index)), `${lang.code}${url}`).toBe(title.replace(/\s+/g, " ").trim());
        expect(html, `${lang.code}${url}`).not.toContain("data-opening=");
      }
    }
  });

  it("all 6 languages ship only their own language words in JS bundles", () => {
    const heading = (code: LangCode) => JSON.stringify(pageLang(code).t.common.yourCountry).slice(1, -1);
    for (const lang of LANGUAGES) {
      for (const path of ["/", "/getting-paid/"]) {
        const html = readDist(pageFile(lang.prefix, path));
        const seen = new Map<string, string>();
        const queue = [...html.matchAll(/\/_astro\/[\w.-]+\.js/g)].map((m) => m[0]);
        for (let file = queue.pop(); file; file = queue.pop()) {
          if (seen.has(file)) continue;
          const body = readDist(file.slice(1));
          seen.set(file, body);
          for (const m of body.matchAll(/["'`]\.\/([\w.-]+\.js)["'`]/g)) queue.push(`/_astro/${m[1]}`);
        }
        const scripts = [...seen.values()].join("\n");
        const sent = LANGUAGES.map((l) => l.code).filter((c) => scripts.includes(heading(c)));
        expect(sent, `${lang.prefix}${path}`).toEqual([lang.code]);
      }
    }
  });
});

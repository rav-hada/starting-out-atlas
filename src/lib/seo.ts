/** Structured data (Schema.org JSON-LD) helpers for indexable pages. All metadata comes from built data files and licences. */
import sourcesFile from "../../public/data/sources.json" with { type: "json" };
import type { PageLang } from "../i18n/server";
import type { FullHomeFile, FullPriceChecks, FullStepFile } from "./data";
import { nameOf } from "./story";

export const CONTENT_LICENCE_URL = "https://creativecommons.org/licenses/by-nc/4.0/";
export const CREDIT_TEXT = "Starting Out Atlas, © 2026 Gaurav Hada, used under CC BY-NC 4.0. Source data stays under each publisher's own terms.";
export const CREATOR = {
  "@type": "Person",
  name: "Gaurav Hada",
  url: "https://x.com/gaurav_hd",
} as const;

interface SourceEntry {
  id: string;
  name: string;
  publisher: string;
  url: string;
  licence: string;
  licence_url?: string;
}

const SOURCE_BY_ID = new Map<string, SourceEntry>(
  (sourcesFile.meta.sources as SourceEntry[]).map((entry) => [entry.id, entry]),
);

const UN_WPP_CREATIVE_WORK = {
  "@type": "CreativeWork",
  name: "United Nations, World Population Prospects",
  url: "https://population.un.org/wpp/",
  publisher: { "@type": "Organization", name: "United Nations" },
  license: "https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf",
  creditText: "The UN's own reports on it are CC BY 3.0 IGO",
};

const isHttpUrl = (value: string | undefined): value is string => !!value && /^https?:\/\//i.test(value);

/** Resolves a site-relative path against SITE_URL when set, else keeps it root-relative. */
export const resolveUrl = (path: string, site: URL | undefined): string => (site ? new URL(path, site).href : path);

/** Returns the latest ISO date string (YYYY-MM-DD). */
export const latestDate = (dates: string[]): string => [...dates].sort().at(-1) ?? "";

function temporalCoverage(data: FullStepFile): string | undefined {
  const years = data.comparison.flatMap((series) => series.points.map((point) => point.year));
  if (!years.length) return undefined;
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? String(min) : `${min}/${max}`;
}

function spatialCoverage(L: PageLang, data: FullStepFile) {
  return data.countries.map((c) => ({
    "@type": "Country",
    name: nameOf(L, c.iso3),
    identifier: c.iso3,
  }));
}

function sourcesAsCreativeWorks(ids: Iterable<string | null | undefined>, includeUnWpp = false): Record<string, unknown>[] {
  const seen = new Set<string>();
  const works: Record<string, unknown>[] = [];
  for (const id of ids) {
    if (!id || seen.has(id)) continue;
    const entry = SOURCE_BY_ID.get(id);
    if (!entry) continue;
    seen.add(id);
    works.push({
      "@type": "CreativeWork",
      name: entry.name,
      url: entry.url,
      publisher: { "@type": "Organization", name: entry.publisher },
      ...(isHttpUrl(entry.licence_url) ? { license: entry.licence_url } : {}),
      creditText: entry.licence,
    });
  }
  if (includeUnWpp) works.push(UN_WPP_CREATIVE_WORK);
  return works;
}

function websiteNode(L: PageLang, site: URL | undefined): Record<string, unknown> {
  return {
    "@type": "WebSite",
    name: L.t.site.name,
    alternateName: L.t.site.tagline,
    url: resolveUrl(`${L.prefix}/`, site),
    inLanguage: L.code,
    author: CREATOR,
    copyrightHolder: CREATOR,
    copyrightYear: 2026,
    license: CONTENT_LICENCE_URL,
  };
}

export function jobJsonLd(args: {
  L: PageLang;
  site: URL | undefined;
  title: string;
  description: string;
  data: FullStepFile;
}): Record<string, unknown> {
  const { L, site, title, description, data } = args;
  const usesUn = data.comparison.some((s) => s.uses_un_population);
  const coverage = temporalCoverage(data);
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(L, site),
      {
        "@type": "Dataset",
        name: title,
        description,
        url: resolveUrl(`${L.prefix}/`, site),
        inLanguage: L.code,
        dateModified: data.meta.built,
        creator: CREATOR,
        copyrightHolder: CREATOR,
        copyrightYear: 2026,
        license: CONTENT_LICENCE_URL,
        isAccessibleForFree: true,
        creditText: CREDIT_TEXT,
        ...(coverage ? { temporalCoverage: coverage } : {}),
        spatialCoverage: spatialCoverage(L, data),
        distribution: [
          {
            "@type": "DataDownload",
            encodingFormat: "application/json",
            contentUrl: resolveUrl("/data/getting-a-job.json", site),
          },
        ],
        isBasedOn: sourcesAsCreativeWorks(
          data.meta.sources.map((s) => s.id),
          usesUn,
        ),
      },
    ],
  };
}

export function paidJsonLd(args: {
  L: PageLang;
  site: URL | undefined;
  title: string;
  description: string;
  data: FullStepFile;
  home: FullHomeFile;
  checks: FullPriceChecks;
  usedHomeSourceIds: Iterable<string | null | undefined>;
  /** The chapter's page: Pay & living or Own a home. */
  path?: string;
}): Record<string, unknown> {
  const { L, site, title, description, data, home, checks, usedHomeSourceIds, path = "/getting-paid/" } = args;
  const usedHome = new Set(usedHomeSourceIds);
  const coverage = temporalCoverage(data);
  const sourceIds = [
    ...data.meta.sources.map((s) => s.id),
    ...home.meta.sources.filter((s) => usedHome.has(s.id)).map((s) => s.id),
    ...checks.meta.sources.map((s) => s.id),
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(L, site),
      {
        "@type": "Dataset",
        name: title,
        description,
        url: resolveUrl(`${L.prefix}${path}`, site),
        inLanguage: L.code,
        dateModified: latestDate([data.meta.built, home.meta.built, checks.meta.built]),
        creator: CREATOR,
        copyrightHolder: CREATOR,
        copyrightYear: 2026,
        license: CONTENT_LICENCE_URL,
        isAccessibleForFree: true,
        creditText: CREDIT_TEXT,
        ...(coverage ? { temporalCoverage: coverage } : {}),
        spatialCoverage: spatialCoverage(L, data),
        distribution: [
          {
            "@type": "DataDownload",
            encodingFormat: "application/json",
            contentUrl: resolveUrl("/data/getting-paid.json", site),
          },
          {
            "@type": "DataDownload",
            encodingFormat: "application/json",
            contentUrl: resolveUrl("/data/home-affordability.json", site),
          },
          {
            "@type": "DataDownload",
            encodingFormat: "application/json",
            contentUrl: resolveUrl("/data/price-checks.json", site),
          },
        ],
        isBasedOn: sourcesAsCreativeWorks(sourceIds),
      },
    ],
  };
}

export function creditsJsonLd(args: {
  L: PageLang;
  site: URL | undefined;
  title: string;
  description: string;
}): Record<string, unknown> {
  const { L, site, title, description } = args;
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(L, site),
      {
        "@type": "AboutPage",
        name: title,
        description,
        url: resolveUrl(`${L.prefix}/credits/`, site),
        inLanguage: L.code,
        license: CONTENT_LICENCE_URL,
        author: CREATOR,
        copyrightHolder: CREATOR,
        copyrightYear: 2026,
      },
    ],
  };
}

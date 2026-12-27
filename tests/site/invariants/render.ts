/** Draws the site's own components to HTML, with no server listening: the path aliases and the two browser stores are set here. */
import { fileURLToPath } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";

import type { Lang } from "../../../src/i18n/lang";
import type { PriceChecks, StepFile } from "../../../src/lib/data";
import type { About } from "../../../src/lib/story";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const root = here("../../../");

export type DrawPart = "CanIBuy" | "Inflation" | "MyPay" | "FlipCard";
const ALL_PARTS: readonly DrawPart[] = ["CanIBuy", "Inflation", "MyPay", "FlipCard"];
const MODULE_FOR: Record<DrawPart, [string, string]> = {
  CanIBuy: ["CanIBuy", "default"],
  Inflation: ["Inflation", "default"],
  MyPay: ["PaidCountry", "default"],
  FlipCard: ["CountryFlipCard", "CountryFlipCard"],
};

export async function drawer(only: readonly DrawPart[] = ALL_PARTS) {
  const server: ViteDevServer = await createServer({
    configFile: false,
    root,
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    oxc: { jsx: { runtime: "automatic" } },
    resolve: {
      alias: [
        { find: "@/lib/country", replacement: here("fixtures/country-stub.ts") },
        { find: "@/lib/kept", replacement: here("fixtures/kept-stub.ts") },
        { find: /^@\//, replacement: `${root}src/` },
      ],
    },
  });
  const want = new Set(only);
  const [{ LangContext }, flipLib, loaded] = await Promise.all([
    server.ssrLoadModule("/src/i18n/react.tsx"),
    want.has("FlipCard") ? (server.ssrLoadModule("/src/lib/flipCard.ts") as Promise<typeof import("../../../src/lib/flipCard")>) : Promise.resolve(null),
    Promise.all(
      [...want].map(async (part) => {
        const [file, key] = MODULE_FOR[part];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mod = (await server.ssrLoadModule(`/src/components/${file}.tsx`)) as Record<string, ComponentType<any>>;
        return [part, mod[key]] as const;
      }),
    ),
  ]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parts = Object.fromEntries(loaded) as Partial<Record<DrawPart, ComponentType<any>>>;
  return {
    close: () => server.close(),
    draw(L: Lang, part: DrawPart, props: object, mine: string, kept: Record<string, unknown> = {}) {
      const Comp = parts[part];
      if (!Comp) throw new Error(`drawer() was not asked to load ${part}`);
      Object.assign(globalThis, { mine, kept });
      return renderToStaticMarkup(createElement(LangContext.Provider, { value: L }, createElement(Comp, props)));
    },
    drawFlip(
      L: Lang,
      lead: "job" | "pay" | "rent" | "buy" | "buyPrice",
      ctx: { job?: StepFile; paid: StepFile; checks: PriceChecks; about: About; rated?: string[] },
      iso: string,
    ) {
      if (!flipLib || !parts.FlipCard) throw new Error("drawer() was not asked to load FlipCard");
      const model =
        lead === "job"
          ? flipLib.buildJobRateFlipModel(L, ctx.job!, ctx.about, iso, "jobless_per_1000").model
          : lead === "pay"
            ? flipLib.buildPayFlipModel(L, ctx.paid, ctx.checks, ctx.about, iso, "pay").model
            : lead === "rent"
              ? flipLib.buildRentFlipModel(L, ctx.paid, ctx.checks, ctx.about, iso).model
              : lead === "buyPrice"
                ? flipLib.buildBuyFlipModel(L, ctx.paid, ctx.checks, ctx.about, iso, ctx.rated ?? [], "price", "buying").model
                : flipLib.buildBuyFlipModel(L, ctx.paid, ctx.checks, ctx.about, iso, ctx.rated ?? [], "loan", "buying").model;
      Object.assign(globalThis, { mine: iso, kept: {} });
      return renderToStaticMarkup(
        createElement(
          LangContext.Provider,
          { value: L },
          createElement(parts.FlipCard, {
            model,
            countries: lead === "job" ? ctx.job!.countries : ctx.paid.countries,
            onCountryChange: () => {},
            flipped: false,
            onFlippedChange: () => {},
            scrubbedIndex: null,
            onScrubChange: () => {},
            detailsOpen: false,
            detailsId: `flip-details-${lead}`,
            onToggleDetails: () => {},
          }),
        ),
      );
    },
  };
}

/** The pieces of text a reader sees or hears, one per run of text or spoken label. */
export function texts(html: string): string[] {
  const spoken = [...html.matchAll(/ (?:aria-label|aria-valuetext|placeholder|title)="([^"]*)"/g)].map((m) => m[1]);
  return [...spoken, ...html.replace(/<!--.*?-->/g, "").split(/<[^>]*>/)].map((t) => t.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim()).filter(Boolean);
}

/** The text inside the first element carrying the attribute, tags removed. */
export function inside(html: string, attribute: string): string | null {
  const at = html.indexOf(attribute);
  if (at < 0) return null;
  const open = html.lastIndexOf("<", at);
  const tag = /^<(\w+)/.exec(html.slice(open))![1];
  const marks = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  marks.lastIndex = open;
  let depth = 0;
  for (let m = marks.exec(html); m; m = marks.exec(html)) {
    depth += m[0][1] === "/" ? -1 : 1;
    if (!depth) return html.slice(html.indexOf(">", at) + 1, m.index).replace(/<!--.*?-->/g, "").replace(/<[^>]*>/g, " ").trim();
  }
  return null;
}

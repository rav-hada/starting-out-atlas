// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { rename, rmdir } from "node:fs/promises";
import { LANGUAGES } from "./src/i18n/languages.ts";
import { siteAddress } from "./src/lib/site.ts";

// The host answers an unknown address with the nearest 404.html up the path; a page under a language prefix is built as
// 404/index.html, so it is moved to where it is looked for.
const notFoundPages = {
  name: "not-found-pages",
  hooks: {
    /** @param {{ dir: URL }} built */
    "astro:build:done": async ({ dir }) => {
      for (const { prefix } of LANGUAGES.filter((l) => l.prefix)) {
        await rename(new URL(`.${prefix}/404/index.html`, dir), new URL(`.${prefix}/404.html`, dir));
        await rmdir(new URL(`.${prefix}/404/`, dir));
      }
    },
  },
};

// Static HTML; React only inside chart sections (docs/DECISIONS.md, 21 Dec 2026).
export default defineConfig({
  output: "static",
  // The public address, when there is one: it makes canonical and share-image addresses absolute.
  // Unset (nothing is public yet), both are left relative or out. See docs/development.md.
  site: siteAddress(process.env.SITE_URL),
  integrations: [react(), notFoundPages],
  vite: { plugins: [tailwindcss()] },
});

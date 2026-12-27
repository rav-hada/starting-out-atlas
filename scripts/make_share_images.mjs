// Draws the share image and the icons into public/. Run after the country list changes: node scripts/make_share_images.mjs
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const countries = JSON.parse(read("public/data/getting-a-job.json")).countries.length;
const { color, font } = JSON.parse(read("design.tokens.json"));
const face = (family, file) =>
  `@font-face { font-family: "${family}"; font-weight: 400 700; src: url(data:font/woff2;base64,${read(`public/fonts/${file}`).toString("base64")}) format("woff2"); }`;
const icon = read("public/favicon.svg").toString("base64");

const share = `<!doctype html><style>
${face("Instrument Sans", "instrument-sans-latin.woff2")}
body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 0 80px; background: ${color.canvas}; color: ${color.text}; font-family: ${font.body}; }
p { margin: 0; }
.name { padding-top: 76px; font-size: 34px; font-weight: 700; }
h1 { margin: 92px 0 40px; font-family: ${font.heading}; font-size: 92px; font-weight: 700; line-height: 1.06; letter-spacing: -0.03em; text-wrap: balance; }
.line { font-size: 34px; color: ${color.muted}; }
</style><p class="name">Starting Out Atlas <span style="font-weight:400;color:${color.muted};margin-left:0.2em">· The Open Data Atlas of Starting Out</span></p><h1>Is starting adult life harder than in 2019?</h1><p class="line">Work, pay and housing for young people in ${countries} countries</p>`;

const square = (size) => `<!doctype html><body style="margin:0"><img width="${size}" height="${size}" style="display:block" src="data:image/svg+xml;base64,${icon}">`;

const browser = await chromium.launch();
for (const [file, width, height, html] of [
  ["og.png", 1200, 630, share],
  ["apple-touch-icon.png", 180, 180, square(180)],
  ["favicon-32.png", 32, 32, square(32)],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: new URL(`../public/${file}`, import.meta.url).pathname });
  await page.close();
  console.log(`public/${file}`);
}
await browser.close();

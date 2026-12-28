/**
 * Unified 9:16 (1080x1920) Admit-One Ticket share-card engine shared by both Country Passport
 * and "Can I buy?" verdicts. Every exported PNG uses the same 5-zone cold-reader grammar,
 * fine discrete dither grain, semicircular tear notches, 3-column stub, and palette:
 * Obsidian Royal (#091235), Admit-One Orange (#EF671C), or Matte Graphite (#26282C).
 */
import type { Tone } from "./story";
import { stepOf } from "./scale";
import { yearScale } from "./yearScale";

const FONT = '"Instrument Sans", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif';
const W = 1080;
const H = 1920;
const TX = 68;
const TY = 112;
const TW = W - TX * 2; // 944
const TH = 1608;
const PAD = 64;
const PERF_Y = TY + 1316;
const NOTCH = 22;
const RADIUS = 44;

interface Palette {
  studio: string;
  bg: string;
  ink: string;
  muted: string;
  rule: string;
  pillBg: string;
  perf: string;
  bar: string;
  barActive: string;
  surface: string;
  grainLight: string;
  grainDark: string;
  shadow: string;
  watermark: string;
}

export const PALETTE: Record<Tone, Palette> = {
  better: {
    studio: "#05091B",
    bg: "#091235",
    ink: "#FFFFFF",
    muted: "#C4CEE8",
    rule: "rgba(255, 255, 255, 0.16)",
    pillBg: "rgba(194, 212, 255, 0.14)",
    perf: "rgba(255, 255, 255, 0.30)",
    bar: "rgba(255, 255, 255, 0.24)",
    barActive: "#C2D4FF",
    surface: "rgba(255, 255, 255, 0.06)",
    grainLight: "rgba(194, 212, 255, 0.055)",
    grainDark: "rgba(2, 4, 16, 0.14)",
    shadow: "rgba(0, 0, 0, 0.45)",
    watermark: "rgba(196, 206, 232, 0.62)",
  },
  worse: {
    studio: "#1C140E",
    bg: "#EF671C",
    ink: "#281D14",
    muted: "#3B281B",
    rule: "rgba(40, 29, 20, 0.20)",
    pillBg: "rgba(40, 29, 20, 0.11)",
    perf: "rgba(40, 29, 20, 0.34)",
    bar: "rgba(40, 29, 20, 0.24)",
    barActive: "#281D14",
    surface: "rgba(40, 29, 20, 0.075)",
    grainLight: "rgba(255, 216, 178, 0.08)",
    grainDark: "rgba(40, 29, 20, 0.10)",
    shadow: "rgba(0, 0, 0, 0.50)",
    watermark: "rgba(255, 232, 212, 0.62)",
  },
  same: {
    studio: "#121316",
    bg: "#26282C",
    ink: "#FFFFFF",
    muted: "#D2D5DC",
    rule: "rgba(255, 255, 255, 0.15)",
    pillBg: "rgba(255, 255, 255, 0.12)",
    perf: "rgba(255, 255, 255, 0.28)",
    bar: "rgba(255, 255, 255, 0.22)",
    barActive: "#FFFFFF",
    surface: "rgba(255, 255, 255, 0.06)",
    grainLight: "rgba(218, 222, 230, 0.055)",
    grainDark: "rgba(0, 0, 0, 0.14)",
    shadow: "rgba(0, 0, 0, 0.46)",
    watermark: "rgba(210, 213, 220, 0.60)",
  },
};

const grainTiles = new Map<string, HTMLCanvasElement>();
/** Discrete dither grain. One 240px tile per palette, drawn once with pixels and laid as a pattern: drawing tens of thousands
 *  of tiny squares one by one took seconds on an iPhone, long enough to look broken. */
function paintGrain(ctx: CanvasRenderingContext2D, p: Palette) {
  const key = p.grainLight + p.grainDark;
  let tile = grainTiles.get(key);
  if (!tile) {
    const size = 240;
    tile = document.createElement("canvas");
    tile.width = tile.height = size;
    const tctx = tile.getContext("2d");
    if (!tctx) return;
    const rgba = (c: string) => (c.match(/[\d.]+/g) ?? ["0", "0", "0", "0"]).map(Number);
    const [lr, lg, lb, la] = rgba(p.grainLight);
    const [dr, dg, db, da] = rgba(p.grainDark);
    const img = tctx.createImageData(size, size);
    let seed = 4242;
    const next = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const r = next();
        const c = r > 0.9 ? [lr, lg, lb, la] : r < 0.09 ? [dr, dg, db, da] : null;
        if (!c) continue;
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const o = ((y + dy) * size + x + dx) * 4;
          img.data[o] = c[0];
          img.data[o + 1] = c[1];
          img.data[o + 2] = c[2];
          img.data[o + 3] = Math.round(c[3] * 255);
        }
      }
    }
    tctx.putImageData(img, 0, 0);
    grainTiles.set(key, tile);
  }
  const pattern = ctx.createPattern(tile, "repeat");
  if (!pattern) return;
  ctx.fillStyle = pattern;
  ctx.fillRect(TX, TY, TW, TH);
}

function ticketPath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(TX + RADIUS, TY);
  ctx.lineTo(TX + TW - RADIUS, TY);
  ctx.quadraticCurveTo(TX + TW, TY, TX + TW, TY + RADIUS);
  ctx.lineTo(TX + TW, PERF_Y - NOTCH);
  ctx.arc(TX + TW, PERF_Y, NOTCH, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(TX + TW, TY + TH - RADIUS);
  ctx.quadraticCurveTo(TX + TW, TY + TH, TX + TW - RADIUS, TY + TH);
  ctx.lineTo(TX + RADIUS, TY + TH);
  ctx.quadraticCurveTo(TX, TY + TH, TX, TY + TH - RADIUS);
  ctx.lineTo(TX, PERF_Y + NOTCH);
  ctx.arc(TX, PERF_Y, NOTCH, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(TX, TY + RADIUS);
  ctx.quadraticCurveTo(TX, TY, TX + RADIUS, TY);
  ctx.closePath();
}

function drawRoundedBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  ctx.fill();
}

/*
 * Text is never squeezed: a canvas's own width limit narrows the letters. Too long a line is set smaller, evenly, or
 * broken over more lines.
 */
const face = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

/** The largest size, up to `size`, at which every one of `texts` fits `maxWidth`. Leaves that font set. */
function fitSize(ctx: CanvasRenderingContext2D, texts: string[], weight: number, size: number, maxWidth: number): number {
  ctx.font = face(weight, size);
  const widest = Math.max(1, ...texts.map((t) => ctx.measureText(t).width));
  const fitted = widest > maxWidth ? Math.floor((size * maxWidth) / widest) : size;
  ctx.font = face(weight, fitted);
  return fitted;
}

/** One line at `size`, smaller where it must be. */
function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, weight: number, size: number): number {
  const fitted = fitSize(ctx, [text], weight, size, maxWidth);
  ctx.fillText(text, x, y);
  return fitted;
}

/** Lines broken at ordinary spaces only, so "26 978 000 ₹", written with its own unbreaking spaces, stays whole. */
function breakLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/[ \t\n]+/)) {
    const test = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && ctx.measureText(test).width <= maxWidth) lines[lines.length - 1] = test;
    else lines.push(word);
  }
  return lines;
}

/** At most `maxLines` lines at `size` or a little smaller, with no word left alone on the last one where that can be helped. */
function setLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, weight: number, size: number, maxLines: number): { lines: string[]; size: number } {
  let at = size;
  ctx.font = face(weight, at);
  let lines = breakLines(ctx, text, maxWidth);
  while (at > 12 && (lines.length > maxLines || lines.some((l) => ctx.measureText(l).width > maxWidth))) {
    ctx.font = face(weight, --at);
    lines = breakLines(ctx, text, maxWidth);
  }
  for (let narrower = maxWidth - 24; lines.length > 1 && !lines.at(-1)!.includes(" ") && narrower > maxWidth * 0.7; narrower -= 24) {
    const even = breakLines(ctx, text, narrower);
    if (even.length === lines.length && even.at(-1)!.includes(" ")) lines = even;
  }
  return { lines, size: at };
}

/** Draws what `setLines` made; gives back the foot of the last line. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, weight: number, size: number, lineHeight: number, maxLines: number): number {
  const set = setLines(ctx, text, maxWidth, weight, size, maxLines);
  set.lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return y + set.lines.length * lineHeight;
}

function drawPill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, p: Palette, fontSize = 26, dot = false): number {
  const padX = 24;
  const dotW = dot ? 22 : 0;
  const h = fontSize + 28;
  fitSize(ctx, [text], 700, fontSize, TW - PAD * 2 - padX * 2 - dotW);
  const tw = ctx.measureText(text).width;
  const w = Math.min(tw + padX * 2 + dotW, TW - PAD * 2);
  ctx.fillStyle = p.pillBg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  if (dot) {
    ctx.fillStyle = p.barActive;
    ctx.beginPath();
    ctx.arc(x + padX + 5, y + h / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = p.ink;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + padX + dotW, y + h / 2 + 1);
  ctx.textBaseline = "top";
  return y + h;
}

function setupTicket(tone: Tone, kicker: string, badge: string): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; p: Palette } | null {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const p = PALETTE[tone];

  // Deep studio canvas
  ctx.fillStyle = p.studio;
  ctx.fillRect(0, 0, W, H);

  // Ticket drop shadow
  ctx.save();
  ctx.shadowColor = p.shadow;
  ctx.shadowBlur = 72;
  ctx.shadowOffsetY = 28;
  ticketPath(ctx);
  ctx.fillStyle = p.bg;
  ctx.fill();
  ctx.restore();

  // Clip interior, paint solid stock + discrete dither grain
  ctx.save();
  ticketPath(ctx);
  ctx.clip();
  ctx.fillStyle = p.bg;
  ctx.fillRect(TX, TY, TW, TH);
  paintGrain(ctx, p);

  // Zone 1: Header strip + hairline divider
  ctx.textBaseline = "top";
  ctx.fillStyle = p.muted;
  const leftHead = kicker.toUpperCase();
  const rightHead = badge.toUpperCase();
  // Both ends of the strip at one size, with room between them.
  fitSize(ctx, [leftHead + rightHead], 700, 22, TW - PAD * 2 - 48);
  ctx.fillText(leftHead, TX + PAD, TY + 56);
  ctx.fillText(rightHead, TX + TW - PAD - ctx.measureText(rightHead).width, TY + 56);

  ctx.strokeStyle = p.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(TX + PAD, TY + 106);
  ctx.lineTo(TX + TW - PAD, TY + 106);
  ctx.stroke();

  return { canvas, ctx, p };
}

function finishTicket(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  stub: { name: string; value: string; line?: string }[],
  brand: string,
  footer: string,
  noteLines = 2,
) {
  // Dashed tear perforation
  ctx.strokeStyle = p.perf;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 11]);
  ctx.beginPath();
  ctx.moveTo(TX + 40, PERF_Y);
  ctx.lineTo(TX + TW - 40, PERF_Y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Zone 5: 3-column stub (identical geometry on both Passport and Can I buy?)
  const innerW = TW - PAD * 2;
  const colW = innerW / 3;
  // One size for each line across the three columns, so names, figures and notes stand on common lines.
  const cells = stub.slice(0, 3);
  const room = colW - 36;
  const names = cells.map((s) => setLines(ctx, s.name.toUpperCase(), room, 700, 20, 2));
  const nameSize = Math.min(...names.map((n) => n.size));
  const nameRows = Math.max(...cells.map((s) => { ctx.font = face(700, nameSize); return breakLines(ctx, s.name.toUpperCase(), room).length; }));
  // One size for the three figures; a long one ("€1,000 just covered the bills") takes two lines rather than shrinking all three.
  const valueSize = Math.max(30, fitSize(ctx, cells.map((s) => s.value), 700, 40, room));
  ctx.font = face(700, valueSize);
  const valueLines = cells.map((s) => breakLines(ctx, s.value, room).slice(0, 2));
  const valueRows = Math.max(...valueLines.map((l) => l.length));
  const notes = cells.map((s) => setLines(ctx, s.line ?? "", room, 400, 22, noteLines).size);
  const noteSize = Math.min(...notes);
  const valueTop = PERF_Y + 104 + (nameRows - 1) * 24;
  const valueStep = Math.round(valueSize * 1.15);
  cells.forEach((s, i) => {
    const ox = TX + PAD + i * colW;
    if (i > 0) {
      ctx.strokeStyle = p.rule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox - 20, PERF_Y + 56);
      ctx.lineTo(ox - 20, TY + TH - 54);
      ctx.stroke();
    }
    ctx.textBaseline = "top";
    ctx.fillStyle = p.muted;
    wrapText(ctx, s.name.toUpperCase(), ox, PERF_Y + 62, room, 700, nameSize, 24, 2);
    ctx.fillStyle = p.ink;
    ctx.font = face(700, valueSize);
    // On one baseline whatever size was needed.
    ctx.textBaseline = "alphabetic";
    valueLines[i].forEach((line, k) => ctx.fillText(line, ox, valueTop + 34 + k * valueStep));
    ctx.textBaseline = "top";
    if (s.line) {
      ctx.fillStyle = p.muted;
      wrapText(ctx, s.line, ox, valueTop + 62 + (valueRows - 1) * valueStep, room, 400, noteSize, 28, noteLines);
    }
  });

  ctx.restore();

  // Bottom studio watermark below the ticket
  const footTop = TY + TH + 54;
  ctx.textBaseline = "top";
  ctx.fillStyle = "#FFFFFF";
  ctx.globalAlpha = 0.92;
  ctx.font = `700 30px ${FONT}`;
  const bw = ctx.measureText(brand).width;
  ctx.fillText(brand, (W - bw) / 2, footTop);
  ctx.globalAlpha = 1;

  ctx.fillStyle = p.watermark;
  const set = setLines(ctx, footer, W - 144, 400, 22, 3);
  set.lines.forEach((line, i) => ctx.fillText(line, (W - ctx.measureText(line).width) / 2, footTop + 46 + i * 28));
}

/** What happened to a ticket: sent through the share sheet, the sheet closed by the reader, or saved here (with the words and
 *  link copied, when the browser let us). */
export type Delivery = "shared" | "cancelled" | "saved" | "saved-copied";

async function deliverTicket(canvas: HTMLCanvasElement, filename: string, title: string, text: string): Promise<Delivery> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return "saved";
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean };
  if (typeof nav.share === "function" && (!nav.canShare || nav.canShare({ files: [file] }))) {
    try {
      await nav.share({ files: [file], title, text });
      return "shared";
    } catch (e) {
      // The reader closed the sheet: that is an answer, not a failure. No download, no clipboard.
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      // Any other failure (no permission, a target that refused the file): save it here instead.
    }
  }
  let copied = false;
  try {
    await navigator.clipboard?.writeText(text);
    copied = !!navigator.clipboard;
  } catch {
    // Clipboard unavailable without permission.
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return copied ? "saved-copied" : "saved";
}

/** Loads the faces a ticket draws with while the page is quiet, so the first tap on Share does not wait for them. */
export function warmTicket() {
  if (typeof window === "undefined") return;
  const go = () => void fontsReady().then(() => document.fonts?.load(`700 40px ${FONT}`)).catch(() => undefined);
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
  if (idle) idle(go);
  else setTimeout(go, 1500);
}

/** The address printed at the top of a ticket and sent with it, so a share target that drops the words still carries it. */
function drawLink(ctx: CanvasRenderingContext2D, link: string) {
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.globalAlpha = 0.92;
  fitSize(ctx, [link], 700, 30, TW);
  ctx.fillText(link, (W - ctx.measureText(link).width) / 2, TY / 2);
  ctx.globalAlpha = 1;
}

/** "starting-out-atlas-germany-pay.png": the site, the place and the view. */
export const ticketFile = (site: string, place: string, view: string) => `${[site, place, view].map(slugOf).join("-").replace(/-+/g, "-").replace(/^-|-$/g, "")}.png`;

/** Waits for the faces a drawing needs. `fonts.ready` does not load a face that nothing on the page has used yet. */
async function fontsReady() {
  if (typeof document === "undefined" || !document.fonts) return;
  if (document.documentElement.lang === "hi") await document.fonts.load('700 32px "Noto Sans Devanagari"', "नमस्ते").catch(() => []);
  await document.fonts.ready;
}

/** A name as part of a file name: Latin letters without accents and figures, and the letters of any other script. */
const slugOf = (name: string) => name.toLowerCase().replace(/(?:[^a-z0-9\p{L}\p{M}\p{N}]|(?![a-z])\p{Script=Latin})+/gu, "-");

export interface CountryTicketPayload {
  kicker: string;
  badge: string;
  country: string;
  value: string;
  delta: string;
  line: string;
  /** What the yearly bars draw: unit, and which count of pay. */
  caption?: string;
  tone: Tone;
  startYear: number;
  /** The period of the last bar, in words. */
  endYear: string;
  years: (number | null)[];
  /** The figure is about what it was in 2019. */
  level: boolean;
  /** "zero" anchors every bar cleanly at 0 with a numbered axis; defaults to "anchored" for legacy index/level cards. */
  scaleMode?: "zero" | "anchored";
  printValue?: (v: number) => string;
  tiles: { name: string; value: string; line: string }[];
  brand: string;
  footer: string;
}

export async function renderCountryTicketCanvas(data: CountryTicketPayload): Promise<HTMLCanvasElement | null> {
  await fontsReady();
  const setup = setupTicket(data.tone, data.kicker, data.badge);
  if (!setup) return null;
  const { canvas, ctx, p } = setup;
  const innerW = TW - PAD * 2;

  // Zone 2: Location hero
  ctx.fillStyle = p.ink;
  fitText(ctx, data.country, TX + PAD, TY + 150, innerW, 700, 66);

  // Zone 3: Hero numeral + status pill + plain-English line
  ctx.fillStyle = p.ink;
  const heroSize = fitText(ctx, data.value, TX + PAD, TY + 258, innerW, 700, data.value.length > 8 ? 112 : data.value.length > 6 ? 132 : 176);

  let y = TY + 258 + heroSize + 24;
  if (data.delta) {
    y = drawPill(ctx, data.delta, TX + PAD, y, p, 28) + 34;
  }

  ctx.fillStyle = p.muted;
  y = wrapText(ctx, data.line, TX + PAD, y, innerW, 400, 34, 46, 6);

  // Zone 4: Yearly proof bar chart above the tear line
  // The chart takes the room the words leave.
  const cardTop = Math.max(y + 52, TY + 700);
  const cardH = PERF_Y - 76 - cardTop;
  ctx.fillStyle = p.surface;
  ctx.beginPath();
  ctx.roundRect(TX + PAD, cardTop, innerW, cardH, 28);
  ctx.fill();

  const cPad = 40;
  const chartX = TX + PAD + cPad;
  const chartW = innerW - cPad * 2;
  ctx.fillStyle = p.muted;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText(`${data.startYear} → ${data.endYear}`, chartX, cardTop + 34);

  const legendTxt = `--- ${data.startYear}`;
  ctx.fillText(legendTxt, chartX + chartW - ctx.measureText(legendTxt).width, cardTop + 34);

  const isZeroBased = data.scaleMode === "zero";
  const validVals = data.years.filter((v): v is number => v !== null && Number.isFinite(v));
  const zeroHi = Math.max(...validVals, 0);
  const zeroStep = zeroHi > 0 ? stepOf(zeroHi, 3) : 1;
  const zeroMax = zeroHi > 0 ? Math.ceil(zeroHi / zeroStep - 1e-9) * zeroStep : 1;
  const at = yearScale(data.years, data.level);
  const norm = (v: number) => (isZeroBased ? Math.max(0, Math.min(1, v / zeroMax)) : 0.22 + at(v) * 0.72);
  let barsTop = cardTop + 90;
  if (data.caption) {
    ctx.fillStyle = p.muted;
    barsTop = wrapText(ctx, data.caption, chartX, cardTop + 70, chartW, 400, 22, 28, 2) + 20;
  }
  const barsBottom = cardTop + cardH - 84;
  const chartH = Math.max(120, barsBottom - barsTop);
  const fmt = (v: number | null) => (v === null ? "" : data.printValue ? data.printValue(v) : String(v));
  const axisW = isZeroBased ? 104 : 0;
  const plotW = chartW - axisW;
  const gap = 20;
  const colW = (plotW - gap * Math.max(data.years.length - 1, 0)) / Math.max(data.years.length, 1);

  if (isZeroBased) {
    const midY = barsBottom - chartH * 0.5;
    // Quiet mid-scale gridline and top gridline
    ctx.strokeStyle = p.rule;
    ctx.lineWidth = 2;
    for (const gy of [barsTop, midY]) {
      ctx.beginPath();
      ctx.moveTo(chartX, gy);
      ctx.lineTo(chartX + plotW, gy);
      ctx.stroke();
    }
    // Right-aligned scale labels including 0
    ctx.fillStyle = p.muted;
    ctx.textBaseline = "middle";
    fitSize(ctx, [fmt(zeroMax), fmt(zeroMax / 2), "0"], 600, 22, axisW - 14);
    ctx.fillText(fmt(zeroMax), chartX + chartW - ctx.measureText(fmt(zeroMax)).width, barsTop);
    ctx.fillText(fmt(zeroMax / 2), chartX + chartW - ctx.measureText(fmt(zeroMax / 2)).width, midY);
    ctx.fillText("0", chartX + chartW - ctx.measureText("0").width, barsBottom);
    ctx.textBaseline = "top";
  }

  data.years.forEach((v, i) => {
    if (v === null) return;
    const bh = norm(v) * chartH;
    ctx.fillStyle = i === data.years.length - 1 ? p.barActive : p.bar;
    drawRoundedBar(ctx, chartX + i * (colW + gap), barsBottom - bh, colW, bh, 12);
  });

  if (isZeroBased) {
    // Solid zero baseline rule along the foot of the bars
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(chartX, barsBottom);
    ctx.lineTo(chartX + plotW, barsBottom);
    ctx.stroke();
  }

  if (data.years[0] !== null) {
    const baseY = barsBottom - norm(data.years[0]) * chartH;
    ctx.strokeStyle = p.muted;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 9]);
    ctx.beginPath();
    ctx.moveTo(chartX, baseY);
    ctx.lineTo(chartX + plotW, baseY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const startLabel = `${data.startYear}${data.years[0] !== null ? ` · ${fmt(data.years[0])}` : ""}`;
  const endVal = data.years.at(-1) ?? null;
  const endLabel = `${data.endYear}${endVal !== null ? ` · ${fmt(endVal)}` : ""}`;
  ctx.font = `600 26px ${FONT}`;
  ctx.fillStyle = p.muted;
  ctx.fillText(startLabel, chartX, barsBottom + 24);
  ctx.fillStyle = p.ink;
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText(endLabel, chartX + plotW - ctx.measureText(endLabel).width, barsBottom + 24);

  finishTicket(ctx, p, data.tiles, data.brand, data.footer, 3);
  return canvas;
}

/** What the card adds to its ticket: one plain sentence, the Now and earlier pair, and the address of this country and view. */
export interface TicketExtra {
  badge: string;
  sentence: string;
  chip: string;
  now: { name: string; value: string; line: string };
  was: { name: string; value: string; line: string } | null;
  /** Printed on the ticket ("See your country: atlas…/?c=DEU#pay") and sent after the sentence. */
  link: string;
  url: string;
  seeYours: string;
  file: string;
}

export async function shareCountryTicket(extra: TicketExtra | undefined, data: CountryTicketPayload): Promise<Delivery> {
  const ticket: CountryTicketPayload = extra
    ? { ...data, badge: extra.badge, value: extra.now.value, delta: extra.chip, line: extra.sentence, footer: data.footer.split(" · ")[0], tiles: [extra.now, ...(extra.was ? [extra.was] : []), data.tiles[1]].filter(Boolean).slice(0, 3) }
    : data;
  const canvas = await renderCountryTicketCanvas(ticket);
  if (!canvas) return "saved";
  if (extra) drawLink(canvas.getContext("2d")!, extra.link);
  const file = extra?.file ?? `${slugOf(data.brand)}-${slugOf(data.country)}.png`;
  const text = (extra ? `${extra.sentence} ${extra.seeYours} ${extra.url}` : `${data.country}: ${data.value} ${data.delta}`.trim()).replace(/\u2060/g, "");
  return deliverTicket(canvas, file, `${data.brand} — ${data.country}`, text);
}

export interface BuyTicketPayload {
  brand: string;
  kicker: string;
  city: string;
  country: string;
  homeLabel: string;
  price: string;
  period: string;
  verdict: string;
  statusLabel: string;
  tone: Tone;
  clarifier?: string;
  altCity?: string;
  metrics: { label: string; value: string; note: string }[];
  stub: { name: string; value: string; line?: string }[];
  footer: string;
  /** "Test your city": printed on the ticket, and the address that opens the same check, sent with it. */
  link?: string;
  url?: string;
  shareText?: string;
}

export async function renderBuyTicketCanvas(data: BuyTicketPayload): Promise<HTMLCanvasElement | null> {
  await fontsReady();
  const setup = setupTicket(data.tone, data.kicker, data.period);
  if (!setup) return null;
  const { canvas, ctx, p } = setup;
  const innerW = TW - PAD * 2;

  // Zone 2: Location hero
  ctx.fillStyle = p.ink;
  fitText(ctx, data.city, TX + PAD, TY + 148, innerW, 700, 66);
  ctx.fillStyle = p.muted;
  // Not in capitals: "71 m² flat" keeps its small m.
  fitText(ctx, `${data.country}  ·  ${data.homeLabel}`, TX + PAD, TY + 230, innerW, 600, 26);

  // Zone 3: Status pill + blunt quotable verdict headline
  let y = drawPill(ctx, data.statusLabel.toUpperCase(), TX + PAD, TY + 278, p, 24) + 26;
  ctx.fillStyle = p.ink;
  y = wrapText(ctx, data.verdict, TX + PAD, y, innerW, 700, 54, 64, 3);

  if (data.clarifier) {
    ctx.fillStyle = p.muted;
    y = wrapText(ctx, data.clarifier, TX + PAD, y + 14, innerW, 400, 28, 38, 2);
  }

  // Zone 4: 3-row structured proof ledger above the tear line (generous vertical room so dividers never touch notes)
  const altSpace = data.altCity ? 92 : 24;
  const ledgerBottom = PERF_Y - 38 - altSpace;
  const ledgerTop = Math.min(Math.max(y + 32, TY + 610), ledgerBottom - 510);
  const rowH = Math.floor((ledgerBottom - ledgerTop) / 3);

  ctx.fillStyle = p.surface;
  ctx.beginPath();
  ctx.roundRect(TX + PAD, ledgerTop, innerW, rowH * 3, 28);
  ctx.fill();

  // The three rows share one size for their figures and one for their notes.
  const rows = data.metrics.slice(0, 3);
  const room = innerW - 72;
  const bigSize = fitSize(ctx, rows.map((m) => m.value), 700, 52, room);
  const noteSize = Math.min(...rows.map((m) => setLines(ctx, m.note, room, 400, 23, 2).size));
  rows.forEach((m, i) => {
    const ry = ledgerTop + i * rowH;
    if (i > 0) {
      ctx.strokeStyle = p.rule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(TX + PAD + 36, ry);
      ctx.lineTo(TX + TW - PAD - 36, ry);
      ctx.stroke();
    }
    const offset = Math.max(0, Math.floor((rowH - 170) / 2));
    ctx.textBaseline = "top";
    ctx.fillStyle = p.muted;
    fitText(ctx, m.label, TX + PAD + 36, ry + offset + 12, room, 600, 23);
    ctx.fillStyle = p.ink;
    ctx.font = face(700, bigSize);
    ctx.fillText(m.value, TX + PAD + 36, ry + offset + 46);
    ctx.fillStyle = p.muted;
    wrapText(ctx, m.note, TX + PAD + 36, ry + offset + 110, room, 400, noteSize, 28, 2);
  });

  if (data.altCity) {
    drawPill(ctx, data.altCity, TX + PAD, ledgerTop + rowH * 3 + 22, p, 26, true);
  }

  finishTicket(ctx, p, data.stub, data.brand, data.footer);
  // Above the ticket, where the eye starts: the address that lets the next person test their own city.
  if (data.link) drawLink(ctx, data.link);
  return canvas;
}

export async function shareBuyTicket(data: BuyTicketPayload & { view: string }): Promise<Delivery> {
  const canvas = await renderBuyTicketCanvas(data);
  if (!canvas) return "saved";
  const text = data.url && data.shareText ? `${data.shareText} ${data.url}` : `${data.city} (${data.price}): ${data.verdict}`;
  return deliverTicket(canvas, ticketFile(data.brand, data.city, data.view), `${data.brand} — ${data.city}`, text);
}

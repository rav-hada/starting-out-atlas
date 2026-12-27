/** What is wrong with a drawn screen: used by the sweeps in layout.spec.ts. */
/** Every fault on the screen as it stands. Runs in the page. */
export function faults() {
  const out: string[] = [];
  const panel = document.querySelector<HTMLElement>("[data-panel][data-active]")!;
  const shown = (e: Element) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest(".sr-only,noscript,option");
  const say = (e: Element) => (e.textContent || e.getAttribute("aria-label") || e.className.toString()).trim().replace(/\s+/g, " ").slice(0, 50);
  const R = (e: Element) => e.getBoundingClientRect();
  const all = (q: string) => [...panel.querySelectorAll<HTMLElement>(q)].filter(shown);
  const ink = document.createElement("canvas").getContext("2d")!;
  const width = (text: string, s: CSSStyleDeclaration) => {
    ink.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    ink.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
    return ink.measureText(text).width + (text.match(/\d/g) && s.fontVariantNumeric.includes("tabular") ? text.length * 0.3 : 0);
  };

  const sideways = document.documentElement.scrollWidth - window.innerWidth;
  if (sideways > 0) out.push(`sideways scroll ${sideways}px`);

  // Text cut off by a box that hides its overflow.
  for (const e of all("*")) {
    const s = getComputedStyle(e);
    // The age selector is made to be swiped sideways, and the ticket notches of the flip card hang over its edge by half:
    // the words of both are held to their own room in layout.spec.ts.
    if (e.matches("input,select,textarea,svg,svg *,[data-lg-selector],[data-lg-track],.flip-face,.flip-actions") || !e.textContent?.trim()) continue;
    if ((s.overflowX === "hidden" || s.overflowX === "clip" || s.textOverflow === "ellipsis") && e.scrollWidth > e.clientWidth + 1) out.push(`clipped by ${e.scrollWidth - e.clientWidth}px: ${say(e)}`);
  }

  // Fields: what is typed, or the grey figure, fits; the currency sign stands clear of it and on its line.
  for (const e of all("input:not([type=range]), select")) {
    const s = getComputedStyle(e);
    const room = e.offsetWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth) - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    const text = e instanceof HTMLSelectElement ? e.selectedOptions[0]?.text ?? "" : (e as HTMLInputElement).value || (e as HTMLInputElement).placeholder;
    const need = width(text, s);
    // The deck's name is centred and ends in an ellipsis; its padding holds the arrow.
    if (need > room + 0.5) out.push(`field too narrow by ${Math.ceil(need - room)}px: "${text}" (${e.id || e.className.toString().slice(0, 30)})`);
    const sign = e.parentElement!.querySelector<HTMLElement>(":scope > span[aria-hidden]");
    if (e instanceof HTMLInputElement && sign) {
      const [a, b] = [R(sign), R(e)];
      const gap = b.left + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth) - a.right;
      if (gap < 2) out.push(`sign ${sign.textContent} is ${gap.toFixed(1)}px from the figure (${e.id})`);
      const off = (a.top + a.bottom) / 2 - (b.top + b.bottom) / 2;
      if (Math.abs(off) > 1) out.push(`sign ${sign.textContent} is ${off.toFixed(1)}px off the line of ${e.id}`);
    }
  }

  // Fields that stand side by side share their top and bottom.
  for (const row of all("[data-controls], [data-more] .grid")) {
    const cells = [...row.children].filter(shown).map((cell) => ({ cell, box: cell.querySelector("input:not([type=range]),select") })).filter((c) => c.box);
    cells.forEach((a, i) => cells.slice(i + 1).forEach((b) => {
      const [x, y, p, q] = [R(a.cell), R(b.cell), R(a.box!), R(b.box!)];
      if (Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) < 20 || Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1) return;
      if (Math.abs(p.top - q.top) > 1 || Math.abs(p.bottom - q.bottom) > 1) out.push(`fields off by ${Math.abs(p.top - q.top).toFixed(1)}/${Math.abs(p.bottom - q.bottom).toFixed(1)}px: ${say(a.cell)} | ${say(b.cell)}`);
    }));
  }

  // Columns that stand side by side start their label, figure and note on common lines.
  const columns = (query: string, parts: string, name: string) => {
    for (const box of all(query)) {
      const cols = [...box.children].filter(shown) as HTMLElement[];
      if (cols.length < 2 || Math.abs(R(cols[0]).top - R(cols[1]).top) > 12) continue;
      const tops = cols.map((c) => [...c.querySelectorAll(parts)].map((e) => Math.round(R(e).top * 10) / 10));
      tops[0].forEach((_, i) => {
        const line = tops.map((t) => t[i]).filter((v) => v !== undefined);
        if (Math.max(...line) - Math.min(...line) > 1) out.push(`${name} line ${i + 1} off: ${line.join(" / ")}`);
      });
    }
  };
  columns(".verdict-metrics", ":scope > *", "verdict figures");
  columns("[data-answers]", ":scope > p", "two answers");

  // A figure is never broken in two, nor parted from its sign.
  const FIGURE = /(?:(?:[₹€£$]|CHF|Rs\.?)[ \u00a0\u202f]?)?[+−-]?\d(?:[\d.,’'\u00a0\u202f]*\d)?(?:[\u00a0\u202f ]?(?:%|€|£|₹|CHF\b))?/g;
  const walk = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const by = node.parentElement!;
    if (by.closest("svg") || !shown(by)) continue;
    for (const m of node.textContent!.matchAll(FIGURE)) {
      const range = document.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const lines = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
      if (lines.size > 1) out.push(`figure broken: "${m[0]}" in ${say(by)}`);
    }
  }

  // Words inside their card, and never on other words.
  for (const card of all(".card, .board, .verdict, .apple-sheet, .handoff, .choice")) {
    const c = R(card);
    const boxes: { by: Element; scale: Element | null; r: DOMRect; text: string }[] = [];
    const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const by = node.parentElement!;
      if (!node.textContent!.trim() || !shown(by) || by.closest("svg,select")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width <= 0) continue;
        boxes.push({ by, scale: by.closest("[data-scale]"), r, text: node.textContent!.trim().slice(0, 30) });
        if (r.right > c.right + 0.5 || r.left < c.left - 0.5) out.push(`outside its card by ${Math.max(r.right - c.right, c.left - r.left).toFixed(1)}px: ${node.textContent!.trim().slice(0, 40)}`);
      }
    }
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
      if (a.by === b.by || a.scale !== b.scale) return;
      // Boxes of lines set tight may share their leading; only real overlap counts.
      if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1.5 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 4) out.push(`"${a.text}" on "${b.text}"`);
    }));
  }

  // One name, one line: a tile's figure and a city beside its bar keep their parts together.
  for (const e of all(".tile-value, .hero-figure, .badge-delta [data-change], [data-value]")) {
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`spills by ${e.scrollWidth - e.clientWidth}px: ${say(e)}`);
  }
  return [...new Set(out)];
}

/** Nothing printed may be a broken value or an amount with no figure in it. */
const BROKEN = /NaN|undefined|Infinity|∞|\[object/;
const SIGN = /€|£|₹|C\$|R\$|\$|CHF/;

export function brokenText(code: string, text: string): boolean {
  // "null" is the German word for zero.
  if (BROKEN.test(text) || (code !== "de" && /\bnull\b/.test(text))) return true;
  const bare = text.replace(new RegExp(SIGN, "g"), "").trim();
  return SIGN.test(text) && bare !== "" && !/\d/.test(text);
}

/** Every broken string or number anywhere inside a value. */
export function broken(code: string, value: unknown, path = "", out: string[] = []): string[] {
  if (typeof value === "string") {
    if (brokenText(code, value)) out.push(`${path}: ${value}`);
  } else if (typeof value === "number") {
    if (!Number.isFinite(value)) out.push(`${path}: ${value}`);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) broken(code, v, `${path}.${k}`, out);
  }
  return out;
}

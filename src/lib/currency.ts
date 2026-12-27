/**
 * Single currency configuration shared across Getting Paid, Can I buy?, and build-time tables.
 */
import type { Lang } from "../i18n/lang";

export type CurrencyCode = keyof Lang["t"]["currencies"];

export interface CountryCurrencyInfo {
  code: CurrencyCode;
  /** Short symbol used in running text where one exists ("$", "€", "£", "₹", "¥", "C$", "R$"); omitted for CHF/CNY/SEK/PLN so running text writes words ("1,039 francs"). */
  sign?: string;
  /** Prefix shown inside amount input boxes and compact home-calculator figures ("€", "£", "$", "CHF", "₹"). */
  prefix: string;
  /** True when the prefix needs a trailing space in `withSign` ("CHF ") or wider left padding in input boxes. */
  widePrefix?: boolean;
}

export const COUNTRY_CURRENCY: Record<string, CountryCurrencyInfo> = {
  USA: { code: "USD", sign: "$", prefix: "$" },
  CAN: { code: "CAD", sign: "C$", prefix: "C$", widePrefix: true },
  DEU: { code: "EUR", sign: "€", prefix: "€" },
  FRA: { code: "EUR", sign: "€", prefix: "€" },
  ITA: { code: "EUR", sign: "€", prefix: "€" },
  JPN: { code: "JPY", sign: "¥", prefix: "¥" },
  IND: { code: "INR", sign: "₹", prefix: "₹" },
  GBR: { code: "GBP", sign: "£", prefix: "£" },
  BRA: { code: "BRL", sign: "R$", prefix: "R$", widePrefix: true },
  CHE: { code: "CHF", prefix: "CHF", widePrefix: true },
  CHN: { code: "CNY", prefix: "CN¥", widePrefix: true },
  IRL: { code: "EUR", sign: "€", prefix: "€" },
  AUT: { code: "EUR", sign: "€", prefix: "€" },
  NLD: { code: "EUR", sign: "€", prefix: "€" },
  ESP: { code: "EUR", sign: "€", prefix: "€" },
  PRT: { code: "EUR", sign: "€", prefix: "€" },
  SWE: { code: "SEK", prefix: "SEK", widePrefix: true },
  POL: { code: "PLN", prefix: "PLN", widePrefix: true },
};

export const UNIT_PREFIX: Record<string, string> = {
  chf: "CHF ",
  usd: "$",
  gbp: "£",
  inr: "₹",
  eur: "€",
};

export const currencyCode = (iso: string): CurrencyCode => COUNTRY_CURRENCY[iso].code;
export const currencyName = (L: Lang, isoOrCode: string): string => {
  const code = (COUNTRY_CURRENCY[isoOrCode]?.code ?? isoOrCode) as CurrencyCode;
  return L.t.currencies[code];
};
export const currencyPrefix = (iso: string): { prefix: string; wide: boolean } => {
  const info = COUNTRY_CURRENCY[iso];
  return { prefix: info.prefix, wide: !!info.widePrefix };
};

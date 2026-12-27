/**
 * "Can I buy this home?": will a bank lend it, is the cash there, and what is left to live on.
 * Pay is always a month before tax. Rates, prices, bank rules, taxes and take-home pay come from
 * public/data/home-affordability.json (pipeline/home.py). A city without an official price has a price of 0 here: the
 * reader types one.
 */
import type { Lang } from "../i18n/lang";
import { currencyPrefix } from "./currency";
import type { HomeFile, HomeSize } from "./data";
import { ASIDE_SHARE, SAVED_MONTHS } from "./example";
import { publisher, round, type Tone } from "./story";
import { yearsMonths } from "./step3";

export type Country = HomeFile["countries"][number];
export type City = Country["cities"][number];
/** The countries with their own profile below; every other country uses the own-currency profile (OWN_PROFILES). */
export type ProfiledIso = "DEU" | "GBR" | "USA" | "CHE" | "IND" | "ESP" | "PRT" | "CAN" | "AUT" | "POL" | "SWE";
/** Any of the site's countries: all open in their own currency. */
export type HomeIso = string;

export interface HomeCountryProfile {
  startCity: string;
  rateRange: [number, number];
  priceStep: number;
  tidyStep: number;
  hintFallback: { small: number; large: number };
  priceErrorFallback: number;
  indianGrouping: boolean;
  distanceUnit: "miles" | "km";
  taxMode: "uk_bands" | "india_regime" | "points";
  loanLimitKind: "income_multiple" | "payment_share";
  buyingCostsMode: "deu_shares" | "usa_closing" | "gbr_stamp" | "ind_stamp" | "che_canton" | "esp_shares" | "prt_imt" | "can_ltt" | "aut_shares" | "pol_shares" | "swe_flat" | "own_share";
  loanCapMode: "deposit_share" | "rbi_tiers";
  amortization: "standard" | "german_tilgung" | "swiss_two_thirds" | "swedish_linear";
  countedCostMode: "loan_amount" | "swiss_stress_test" | "can_stress_test" | "payment_plus_city_costs";
  fixedRateForever: boolean;
  hasStudentLoans: boolean;
  loanYearChoices?: readonly number[];
  repayShareChoices?: readonly number[];
  rentScaleMode: "uk_two_bed_average" | "city_average" | "scaled_with_price" | "unscaled";
  rentBenchmarkKey: "asking_same_size" | "three_bed_bills" | "three_rooms" | "yours" | "all_leases" | "new_leases" | "two_bed_cma" | "net_stock" | "renters_pay" | "new_tenancies";
  priceSourceKind: "owners" | "lenders" | "typical" | "appraised";
  salariedPayExample: boolean;
  /** The country's pay figure counts part-time and part-year work too (Spain's wage structure survey). */
  payCountsPartTime?: boolean;
  fundKind: "fund" | "provident";
  /** The share-fund rate is a past average, not an official forecast: the savings account is shown first. */
  fundIsPastReturn?: boolean;
  /** The city's price is for the city and the area around it (Sweden's metro regions and Uppsala county). */
  priceCoversArea?: boolean;
  loanLabelKey: "gbp" | "usd" | "other";
  includesCityTaxAndInsurance: boolean;
  ukAfterCostsWording: boolean;
  usaMetroHouseholdWording: boolean;
  shortNationKey?: "GBR" | "USA";
  rateSaidKey: "usa" | "gbr" | "national";
  rateFromKey: "IND" | "GBR" | "other";
  scoreKind: "none" | "deu_schufa" | "che" | "other";
  depositDetailKey?: "gbr" | "usa" | "che";
  showsTermInLoanAt: boolean;
  showsStampInCashFigure: boolean;
  showsBuyerTaxSourceRow: boolean;
}

export const HOME_PROFILES: Record<ProfiledIso, HomeCountryProfile> = {
  DEU: {
    startCity: "Berlin",
    rateRange: [1, 8],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 300_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "deu_shares",
    loanCapMode: "deposit_share",
    amortization: "german_tilgung",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: false,
    hasStudentLoans: false,
    repayShareChoices: [1, 2, 3, 4, 5],
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "asking_same_size",
    priceSourceKind: "typical",
    salariedPayExample: false,
    fundKind: "fund",
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "deu_schufa",
    showsTermInLoanAt: false,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  GBR: {
    startCity: "Manchester",
    rateRange: [1, 9],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 300_000,
    indianGrouping: false,
    distanceUnit: "miles",
    taxMode: "uk_bands",
    loanLimitKind: "income_multiple",
    buyingCostsMode: "gbr_stamp",
    loanCapMode: "deposit_share",
    amortization: "standard",
    countedCostMode: "loan_amount",
    fixedRateForever: false,
    hasStudentLoans: true,
    loanYearChoices: [20, 25, 30, 35, 40],
    rentScaleMode: "uk_two_bed_average",
    rentBenchmarkKey: "yours",
    priceSourceKind: "typical",
    salariedPayExample: false,
    fundKind: "fund",
    loanLabelKey: "gbp",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: true,
    usaMetroHouseholdWording: false,
    shortNationKey: "GBR",
    rateSaidKey: "gbr",
    rateFromKey: "GBR",
    scoreKind: "none",
    depositDetailKey: "gbr",
    showsTermInLoanAt: true,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: true,
  },
  USA: {
    startCity: "Chicago",
    rateRange: [2, 11],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 300_000,
    indianGrouping: false,
    distanceUnit: "miles",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "usa_closing",
    loanCapMode: "deposit_share",
    amortization: "standard",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: true,
    hasStudentLoans: false,
    rentScaleMode: "scaled_with_price",
    rentBenchmarkKey: "three_bed_bills",
    priceSourceKind: "owners",
    salariedPayExample: false,
    fundKind: "fund",
    loanLabelKey: "usd",
    includesCityTaxAndInsurance: true,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: true,
    shortNationKey: "USA",
    rateSaidKey: "usa",
    rateFromKey: "other",
    scoreKind: "other",
    depositDetailKey: "usa",
    showsTermInLoanAt: true,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  CHE: {
    startCity: "Zurich",
    rateRange: [0.5, 7],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 300_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "che_canton",
    loanCapMode: "deposit_share",
    amortization: "swiss_two_thirds",
    countedCostMode: "swiss_stress_test",
    fixedRateForever: false,
    hasStudentLoans: false,
    rentScaleMode: "scaled_with_price",
    rentBenchmarkKey: "three_rooms",
    priceSourceKind: "typical",
    salariedPayExample: false,
    fundKind: "fund",
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "che",
    depositDetailKey: "che",
    showsTermInLoanAt: false,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  IND: {
    startCity: "Bengaluru",
    rateRange: [6, 13],
    priceStep: 10_000,
    tidyStep: 1_000,
    hintFallback: { small: 25_000, large: 25_000 },
    priceErrorFallback: 5_000_000,
    indianGrouping: true,
    distanceUnit: "km",
    taxMode: "india_regime",
    loanLimitKind: "payment_share",
    buyingCostsMode: "ind_stamp",
    loanCapMode: "rbi_tiers",
    amortization: "standard",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: false,
    hasStudentLoans: false,
    loanYearChoices: [10, 15, 20, 25, 30],
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "yours",
    priceSourceKind: "lenders",
    salariedPayExample: true,
    fundKind: "provident",
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "IND",
    scoreKind: "other",
    showsTermInLoanAt: true,
    showsStampInCashFigure: true,
    showsBuyerTaxSourceRow: false,
  },
  ESP: {
    startCity: "Madrid",
    rateRange: [1, 8],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 250_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "esp_shares",
    loanCapMode: "deposit_share",
    amortization: "standard",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: false,
    hasStudentLoans: false,
    loanYearChoices: [15, 20, 25, 30],
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "all_leases",
    priceSourceKind: "appraised",
    salariedPayExample: false,
    payCountsPartTime: true,
    fundKind: "fund",
    fundIsPastReturn: true,
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "other",
    showsTermInLoanAt: true,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  PRT: {
    startCity: "Lisbon",
    rateRange: [1, 8],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 250_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "prt_imt",
    loanCapMode: "deposit_share",
    amortization: "standard",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: false,
    hasStudentLoans: false,
    loanYearChoices: [20, 25, 30, 35, 40],
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "new_leases",
    priceSourceKind: "typical",
    salariedPayExample: false,
    fundKind: "fund",
    fundIsPastReturn: true,
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "other",
    showsTermInLoanAt: true,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  CAN: {
    startCity: "Toronto",
    rateRange: [2, 10],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 500_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "can_ltt",
    loanCapMode: "deposit_share",
    amortization: "standard",
    countedCostMode: "can_stress_test",
    fixedRateForever: false,
    hasStudentLoans: false,
    loanYearChoices: [20, 25, 30],
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "two_bed_cma",
    priceSourceKind: "owners",
    salariedPayExample: false,
    fundKind: "fund",
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "other",
    showsTermInLoanAt: true,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  AUT: {
    startCity: "Vienna",
    rateRange: [1, 8],
    priceStep: 1_000,
    tidyStep: 100,
    hintFallback: { small: 500, large: 25_000 },
    priceErrorFallback: 350_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "aut_shares",
    loanCapMode: "deposit_share",
    amortization: "standard",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: false,
    hasStudentLoans: false,
    loanYearChoices: [20, 25, 30, 35],
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "net_stock",
    priceSourceKind: "typical",
    salariedPayExample: false,
    fundKind: "fund",
    fundIsPastReturn: true,
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "other",
    showsTermInLoanAt: true,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  POL: {
    startCity: "Warsaw",
    rateRange: [2, 12],
    priceStep: 5_000,
    tidyStep: 500,
    hintFallback: { small: 2_000, large: 100_000 },
    priceErrorFallback: 900_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "pol_shares",
    loanCapMode: "deposit_share",
    amortization: "standard",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: false,
    hasStudentLoans: false,
    // The bank must test the loan over at most 25 years (Polish Financial Supervision Authority, Recommendation S), whatever the contract says.
    loanYearChoices: [15, 20, 25],
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "yours",
    priceSourceKind: "typical",
    salariedPayExample: false,
    fundKind: "fund",
    fundIsPastReturn: true,
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "other",
    showsTermInLoanAt: true,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
  SWE: {
    startCity: "Stockholm",
    rateRange: [1, 8],
    priceStep: 10_000,
    tidyStep: 1_000,
    hintFallback: { small: 5_000, large: 250_000 },
    priceErrorFallback: 3_000_000,
    indianGrouping: false,
    distanceUnit: "km",
    taxMode: "points",
    loanLimitKind: "payment_share",
    buyingCostsMode: "swe_flat",
    loanCapMode: "deposit_share",
    amortization: "swedish_linear",
    countedCostMode: "payment_plus_city_costs",
    fixedRateForever: false,
    hasStudentLoans: false,
    rentScaleMode: "unscaled",
    rentBenchmarkKey: "yours",
    priceSourceKind: "typical",
    salariedPayExample: false,
    priceCoversArea: true,
    fundKind: "fund",
    loanLabelKey: "other",
    includesCityTaxAndInsurance: false,
    ukAfterCostsWording: false,
    usaMetroHouseholdWording: false,
    rateSaidKey: "national",
    rateFromKey: "other",
    scoreKind: "other",
    showsTermInLoanAt: false,
    showsStampInCashFigure: false,
    showsBuyerTaxSourceRow: false,
  },
};

/**
 * Own-currency mode: every other country of the site. The payment is measured against take-home pay (OECD Taxing Wages, or
 * the law), the loan is repaid in equal monthly amounts, and taxes and fees are a share of the price (home_rules.csv).
 */
const OWN_BASE: HomeCountryProfile = {
  ...HOME_PROFILES.DEU,
  startCity: "",
  rateRange: [0.5, 9],
  buyingCostsMode: "own_share",
  amortization: "standard",
  repayShareChoices: undefined,
  loanYearChoices: [15, 20, 25, 30, 35],
  rentScaleMode: "scaled_with_price",
  rentBenchmarkKey: "yours",
  scoreKind: "none",
  showsTermInLoanAt: true,
};
const OWN_PROFILES: Record<string, Partial<HomeCountryProfile>> = {
  // The Dutch and Irish rents are what a city's renters pay on average, not a rent per m2: never scaled to a price.
  NLD: { startCity: "Amsterdam", rentBenchmarkKey: "renters_pay", rentScaleMode: "city_average" },
  FRA: { startCity: "Paris", rentBenchmarkKey: "asking_same_size" },
  // As in the UK, the bank caps the loan, not the payment: the card shows the loan needed.
  IRL: { startCity: "Dublin", rentBenchmarkKey: "new_tenancies", rentScaleMode: "city_average", loanLimitKind: "income_multiple", countedCostMode: "loan_amount", loanLabelKey: "gbp" },
  BRA: { rateRange: [5, 20], priceErrorFallback: 500_000 },
  CHN: { rateRange: [1, 8], priceErrorFallback: 2_000_000 },
  JPN: { rateRange: [0.2, 6], priceStep: 100_000, tidyStep: 10_000, hintFallback: { small: 50_000, large: 2_500_000 }, priceErrorFallback: 40_000_000 },
};
const ownProfile = (iso: string): HomeCountryProfile => ({ ...OWN_BASE, ...OWN_PROFILES[iso] });

export const profileOf = (iso: string): HomeCountryProfile => HOME_PROFILES[iso as ProfiledIso] ?? ownProfile(iso);
/** True for a country with no open city price: the whole country is one place, priced by the reader. */
export const wholeCountry = (c: Country) => c.cities.length === 1 && !!c.cities[0].whole_country;

/** A UK student loan repayment plan. */
export type Plan = "plan2" | "plan4" | "plan5";
export const PLANS: Plan[] = ["plan2", "plan4", "plan5"];
/** Whose pay a US or UK city starts from: everyone in the city, or young adults in the whole country. */
export type PayChoice = "city" | "young";

/** The pay a month the box starts from: the city's own where published, unless the national young-adult figure is chosen. */
export const startPay = (c: Country, city: City, choice: PayChoice = "city") => (choice === "city" && city.pay ? round(city.pay.value / 12) : c.typical_pay.value);

/**
 * What the boxes hold until the reader types: a typical pay from official figures, and made-up savings that follow one rule in
 * every country (example.ts): a year of take-home pay saved, a fifth of it put aside each month. Both follow a typed pay.
 */
export function exampleBuyer(L: Lang, c: Country, from: { typedPay?: number | null; city?: City; choice?: PayChoice; plan?: Plan } = {}) {
  const profile = profileOf(c.iso3);
  const text = (v: number) => typed(L, c.iso3, v);
  const city = from.city ?? c.cities.find((x) => x.name === profile.startCity) ?? c.cities[0];
  const pay = startPay(c, city, from.choice);
  const net = takeHome(c, from.typedPay ?? pay, { city, plan: from.plan });
  const tidy = profile.tidyStep;
  return {
    city: city.name,
    pay: text(pay),
    savings: text(round((net * SAVED_MONTHS) / tidy) * tidy),
    monthly: text(round((net * ASIDE_SHARE) / 1_000) * 10),
  };
}

/** A number as it stands in a box or on a line: rupees are grouped the Indian way. */
export const typed = (L: Lang, iso: string, v: number) => (profileOf(iso)?.indianGrouping ? L.f.indian(v) : L.f.west(v));

/** Tax on the part above each step, for steps sorted from low to high. */
function banded(bands: { over: number; rate: number }[], amount: number): number {
  return bands.reduce((sum, b, i) => sum + (Math.max(0, Math.min(amount, bands[i + 1]?.over ?? Infinity) - b.over) * b.rate) / 100, 0);
}
const bandsOf = (c: Country, kind: string, region?: string) =>
  c.tax_bands.filter((b) => b.kind === kind && (b.region || undefined) === region).sort((a, b) => a.over - b.over);

/**
 * Which of the take-home points apply in a city: the city's own where it taxes pay itself, else its state's or canton's (the
 * first, where the area spans several), else the whole country's ("").
 */
export function takeHomeRegion(c: Country, city?: City): string {
  if (!city) return "";
  const state = city.region.split("-")[0];
  const parent = state.split("/")[0];
  return [`${state}/${city.name}`, state, parent].find((r) => c.take_home.some((l) => l.region === r)) ?? "";
}

/** Scotland has its own income tax bands; National Insurance is the same across the United Kingdom. */
export const taxRegion = (c: Country, city?: City) => (city?.region === "SCT" && c.tax_bands.some((b) => b.kind === "income_tax" && b.region === "SCT") ? "SCT" : undefined);

/**
 * A month's pay after income tax, employee contributions and any student loan repayment, for a single person without
 * children. The United Kingdom and India: from the tax bands. Elsewhere: a straight line between pay levels worked from the
 * tax rules, so it is an estimate.
 */
export function takeHome(c: Country, month: number, at: { city?: City; plan?: Plan } = {}): number {
  const year = month * 12;
  if (year <= 0) return 0;
  const { taxMode } = profileOf(c.iso3);
  if (taxMode === "uk_bands") {
    const loan = at.plan ? banded(bandsOf(c, "student_loan", at.plan), year) : 0;
    return (year - banded(bandsOf(c, "income_tax", taxRegion(c, at.city)), year) - banded(bandsOf(c, "national_insurance"), year) - loan) / 12;
  }
  if (taxMode === "india_regime") {
    const taxed = Math.max(0, year - rule(c, "tax_deduction"));
    const free = rule(c, "tax_free_limit");
    // Just above the tax-free limit the tax never takes more than the income over it.
    const bands = bandsOf(c, "income_tax");
    let tax = taxed <= free ? 0 : Math.min(banded(bands, taxed), taxed - free);
    // A high income pays a surcharge on the tax itself. Marginal relief: going over a line never costs more than the
    // income over it.
    const lines = bandsOf(c, "surcharge");
    const i = lines.filter((s) => taxed > s.over).length - 1;
    if (i >= 0) tax = Math.min(tax * (1 + lines[i].rate / 100), banded(bands, lines[i].over) * (1 + (i ? lines[i - 1].rate : 0) / 100) + taxed - lines[i].over);
    return (year - tax * (1 + rule(c, "tax_cess") / 100)) / 12;
  }
  const region = takeHomeRegion(c, at.city);
  const given = c.take_home.filter((l) => (l.region || "") === region).sort((a, b) => a.gross - b.gross);
  const points = given[0].gross > 0 ? [{ gross: 0, net: 0 }, ...given] : given;
  const above = points.findIndex((l) => year <= l.gross);
  const i = above < 0 ? points.length - 1 : Math.max(1, above);
  const [low, high] = [points[i - 1], points[i]];
  const slope = (high.net - low.net) / (high.gross - low.gross);
  // Above the top point the last slope goes on: never a tax of over 100% on the next coin, nor under none.
  const net = above < 0 ? high.net + (year - high.gross) * Math.min(1, Math.max(0, slope)) : low.net + (year - low.gross) * slope;
  return Math.min(year, net) / 12;
}

/**
 * The pay before tax that leaves this take-home pay: the lowest whole amount a month whose take-home reaches it. Take-home
 * rises with pay except at a few reviewed tax cliffs (data/manual/reviewed_data_faults.json), so a coarse walk finds the
 * first step that reaches it and halving narrows it down. Null where no pay leaves that much.
 */
export function grossFor(c: Country, net: number, at: { city?: City; plan?: Plan } = {}): number | null {
  if (net <= 0) return 0;
  const reaches = (gross: number) => takeHome(c, gross, at) >= net;
  let top = net;
  while (!reaches(top)) {
    top *= 2;
    if (top > net * 1e3) return null;
  }
  const step = Math.max(1, top / 512);
  let low = 0;
  while (low + step < top && !reaches(low + step)) low += step;
  let high = Math.min(top, low + step);
  while (high - low > 0.5) {
    const mid = (low + high) / 2;
    if (reaches(mid)) high = mid;
    else low = mid;
  }
  const whole = Math.ceil(high);
  return reaches(whole - 1) ? whole - 1 : whole;
}

/** The home the price box starts from. Where a city's price is per m² or sq ft we pick a flat of this size. */
const START_SIZE: Record<keyof Lang["t"]["buy"]["home"], number> = {
  eur_per_sqm: 75,
  chf_per_sqm: 75,
  jpy_per_sqm: 60, // Japan: pre-owned flats sold in the big cities have a median of 50 to 75 m², 35 to 40 m² in Tokyo
  pln_per_sqm: 75,
  inr_per_sqft_carpet: 600,
  usd_typical_home: 1,
  gbp_first_home: 1,
  cad_median_home: 1,
  sek_typical_home: 1,
  eur_first_home: 1,
  eur_average_home: 1,
  own_typed: 1,
};
/** Where the source gives the size of the flats sold behind a price per m², the box starts from that size. */
const sizeOf = (city: City) => {
  const start = START_SIZE[city.unit as keyof typeof START_SIZE];
  return start > 1 && city.typical_size_sqm ? city.typical_size_sqm : start;
};
/** A city's home size in full: the source, kind and period of a size sent once per country are filled in from the first city that carries them. */
export function homeSize(c: Country, city: City): Required<Pick<HomeSize, "kind" | "period_label" | "source_id">> & HomeSize | null {
  const z = city.size;
  if (!z) return null;
  if (z.source_id && z.kind && z.period_label) return z as Required<Pick<HomeSize, "kind" | "period_label" | "source_id">> & HomeSize;
  const first = c.cities.find((x) => x.size?.source_id)?.size;
  if (!first?.kind || !first.period_label || !first.source_id) return null;
  return { ...z, kind: first.kind, period_label: first.period_label, source_id: first.source_id };
}

/** The example size where no official one is published. */
export const exampleSize = (city: City) => START_SIZE[city.unit as keyof typeof START_SIZE];
/** What a typical price is rounded to: ₹10,000 in India, ¥100,000 in Japan, 1,000 of the currency elsewhere. */
const priceStepOf = (city: City) => (city.unit === "inr_per_sqft_carpet" ? 10_000 : city.unit.startsWith("jpy_") ? 100_000 : 1_000);
/** False where there is no official price we may show. */
export const hasPrice = (city: City) => city.value != null;
/** True where the data prices a whole home, so there is no size to pick. */
export const wholeHome = (city: City) => sizeOf(city) === 1;

/** The m² (or sq ft) of the home the price box starts from; 1 where the data prices a whole home. */
export const startSize = (city: City) => sizeOf(city);

/** What the city sets: the typical price and rent of one home. The price is 0 and the rent null where no source was found. */
export function cityStart(city: City) {
  const size = sizeOf(city);
  const step = priceStepOf(city);
  const rent = city.rent ? city.rent.value * (city.rent.unit.endsWith("_per_sqm") || city.rent.unit.endsWith("_per_sqft") ? size : 1) : null;
  return { price: hasPrice(city) ? round((city.value! * size) / step) * step : 0, rent };
}

/**
 * The rent of a home at this price: the city's typical rent, scaled by how much dearer or cheaper the home is. Null only
 * where the city has no rent: a known rent is never 0, however small the home.
 */
export function typicalRent(city: City, price: number): number | null {
  const start = cityStart(city);
  if (start.rent === null || !start.price) return null;
  const rent = (start.rent * price) / start.price;
  return rent < 100 ? Math.max(1, round(rent)) : round(rent / 10) * 10;
}

/**
 * What a home like the reader's would cost in another city: their price, scaled by the two cities' typical prices. An
 * estimate. Rounded like a typical price, or to three figures where it is small, and never to nothing.
 */
export function scaledPrice(price: number, from: City, to: City): number {
  // By the price per m² where prices are per m²: the typical sizes of the two cities may differ, the home does not.
  const v = startSize(from) === startSize(to) ? (price * cityStart(to).price) / cityStart(from).price : (price * to.value!) / from.value!;
  const usual = priceStepOf(to);
  const step = Math.max(1, Math.min(usual, 10 ** (Math.floor(Math.log10(v)) - 2)));
  return Math.max(1, round(v / step) * step);
}

/** How large a flat this price buys in the city; null in the US and the UK, where only whole-home prices are published. */
export function sizeFor(L: Lang, city: City, price: number): string | null {
  const size = wholeHome(city) || !hasPrice(city) ? 0 : round(price / city.value!);
  const { units } = L.t;
  return size ? (city.unit === "inr_per_sqft_carpet" ? units.squareFeet : units.squareMetres)(L.f.num(size)) : null;
}

/** A billion or more (in rupees, and in Hindi, 1,000 crore or more) in words, so a huge figure still fits its place. */
function inWords(L: Lang, iso: string, v: number): string | null {
  // Lakh and crore for rupees only; other currencies are told in millions, in Hindi too.
  const indian = Boolean(profileOf(iso)?.indianGrouping);
  if (Math.abs(v) < (indian ? 1e10 : 1e9)) return null;
  const { units } = L.t;
  const sizes: [number, (text: string) => string][] = indian ? [[1e12, units.lakhCrore], [1e7, units.crore]] : [[1e12, units.trillion], [1e9, units.billion]];
  // What rounds up to the larger word takes it: never "1,000 billion".
  const [size, word] = Math.round(Math.abs(v) / (sizes[0][0] / 10)) >= 10 ? sizes[0] : sizes[1];
  return word(typed(L, iso, Math.round((10 * v) / size) / 10));
}

export function cash(L: Lang, iso: string, v: number): string {
  return L.f.withSign(currencyPrefix(iso).prefix, inWords(L, iso, v) ?? typed(L, iso, round(v)));
}

export function countryOf(data: HomeFile, iso: string): Country {
  return data.countries.find((c) => c.iso3 === iso)!;
}

export function rule(c: Country, name: string, region?: string): number {
  const r = c.rules.find((x) => x.rule === name && (region === undefined || x.region === region));
  if (!r) throw new Error(`No ${name} rule for ${c.name} ${region ?? ""}`);
  return r.value;
}

/** The same country with the reader's own loan length or repayment in place of the usual one. */
export function withTerms(c: Country, terms: Partial<Record<"loan_years" | "initial_repayment_share", number | null>>): Country {
  return { ...c, rules: c.rules.map((r) => ({ ...r, value: terms[r.rule as "loan_years"] ?? r.value })) };
}

/** How each country's banks measure pay. `share` is the comfortable limit, `most` the stretch, in percent of pay. */
export function payRule(c: Country) {
  const find = (name: string) => c.rules.find((r) => r.rule === name)?.value;
  if (profileOf(c.iso3).loanLimitKind === "income_multiple") {
    return { beforeTax: true, times: rule(c, "max_loan_income_multiple"), share: 0, most: 0, debts: 0 };
  }
  const net = find("max_payment_share_net");
  const share = net ?? rule(c, "max_payment_share_gross");
  // Where only one limit is published, comfortable and stretched are the same.
  const most = find("stretched_payment_share_net") ?? find("stretched_payment_share_gross") ?? share;
  // The US has a second limit for all debts together; elsewhere other debts use up part of the one limit.
  return { beforeTax: !net, times: 0, share, most, debts: find("max_debt_share_gross") ?? 0 };
}

/**
 * The most the bank accepts: a monthly cost, or in the United Kingdom a loan. Other debts come off first.
 */
export function bankLimit(c: Country, gross: number, net: number, debts: number): { limit: number; most: number } {
  const r = payRule(c);
  if (r.times) {
    const loan = Math.max(0, gross - debts) * 12 * r.times;
    return { limit: loan, most: loan };
  }
  const pay = r.beforeTax ? gross : net;
  const cap = (share: number) => Math.max(0, r.debts ? Math.min((pay * share) / 100, (pay * r.debts) / 100 - debts) : (pay * share) / 100 - debts);
  return { limit: cap(r.share), most: cap(r.most) };
}

/** Rates the slider can start from. An average older than a rate rise names its month and year. */
export function rateMarks(L: Lang, c: Country, going = c.rate?.value ?? NaN): { label: string; rate: number }[] {
  // Japan: no average may be shown, so there is nothing to start from but the reader's own rate.
  if (!c.rate) return [];
  // "October 2026 average, provisional": the mark follows the name (sayPaid puts it after the period).
  const [period, ...marks] = c.rate.period_label.split(", ");
  return [
    { label: [L.t.buy.average(period), ...marks].join(", "), rate: going },
    ...(c.rate.value_2019 ? [{ label: "2019", rate: c.rate.value_2019 }] : []),
  ];
}
export const rateRange = (iso: string): [number, number] => profileOf(iso).rateRange;

/** The going rate for a loan of this size. In the United Kingdom a smaller deposit costs more; elsewhere there is one average. */
export function rateFor(c: Country, loan: number, price: number): number {
  if (!c.rate) return NaN; // Japan: the reader types the rate (assess is only called with one)
  const share = price > 0 ? (100 * loan) / price : 0;
  return (c.rate.steps.find((s) => share <= s.loan_share + 1e-9) ?? c.rate.steps.at(-1) ?? c.rate).value;
}

/** Portugal's property transfer tax on a main home: by slices up to a price, then one rate on the whole price above it. */
function portugalTransferTax(c: Country, price: number): number {
  const flat = bandsOf(c, "stamp_duty_flat").filter((b) => b.over < price).at(-1);
  return flat ? (price * flat.rate) / 100 : banded(bandsOf(c, "stamp_duty"), price);
}

/** Taxes and fees on top of the price. United Kingdom: as a first-time buyer. */
export function buyingCosts(c: Country, region: string, price: number): number {
  const pct = (v: number) => (price * v) / 100;
  const { buyingCostsMode } = profileOf(c.iso3);
  if (buyingCostsMode === "deu_shares" || buyingCostsMode === "esp_shares") {
    return pct(rule(c, "land_tax_share", region) + rule(c, "notary_registry_share") + rule(c, "agent_share"));
  }
  if (buyingCostsMode === "prt_imt") return portugalTransferTax(c, price) + pct(rule(c, "stamp_duty_share")) + rule(c, "buying_fees");
  if (buyingCostsMode === "can_ltt") return banded(bandsOf(c, "stamp_duty", region), price) + rule(c, "buying_fees");
  if (buyingCostsMode === "aut_shares") {
    // The lien fee is on the loan, not the price: counted on the largest loan the usual deposit allows, so never understated.
    const lien = (largestLoan(c, price) * rule(c, "mortgage_lien_share")) / 100;
    return pct(rule(c, "land_tax_share") + rule(c, "registry_share") + rule(c, "notary_share") + rule(c, "agent_share")) + lien;
  }
  if (buyingCostsMode === "pol_shares") return pct(rule(c, "land_tax_share") + rule(c, "notary_registry_share"));
  if (buyingCostsMode === "swe_flat") return rule(c, "buying_fees");
  if (buyingCostsMode === "usa_closing") return pct(rule(c, "closing_cost_share"));
  if (buyingCostsMode === "own_share") {
    // A share of the price, plus a transfer tax where the country sets one. Dutch starters under 35 pay none up to a limit.
    const land = c.rules.find((r) => r.rule === "land_tax_share")?.value ?? 0;
    const starter = c.rules.find((r) => r.rule === "starter_price_limit")?.value ?? 0;
    return pct(rule(c, "buying_cost_share") + (price <= starter ? 0 : land));
  }
  if (buyingCostsMode === "gbr_stamp") {
    const top = bandsOf(c, "stamp_first_limit", region)[0]?.over ?? Infinity;
    const first = bandsOf(c, "stamp_duty_first", region);
    return banded(first.length && price <= top ? first : bandsOf(c, "stamp_duty", region), price) + rule(c, "buying_fees");
  }
  if (buyingCostsMode === "ind_stamp") {
    // A state's stamp duty and registration fee: the rate of the highest step reached, on the whole price.
    return ["stamp_duty", "registration"].reduce((sum, kind) => {
      const step = bandsOf(c, kind, region).filter((b) => b.over < price).at(-1);
      return sum + (step ? Math.min(pct(step.rate), step.cap ?? Infinity) : 0);
    }, 0);
  }
  const free = c.rules.find((r) => r.rule === "land_tax_free_amount" && r.region === region)?.value ?? 0;
  return pct(rule(c, "notary_registry_share")) + (Math.max(0, price - free) * rule(c, "land_tax_share", region)) / 100;
}

/** The largest loan the usual rules allow on this price. */
export function largestLoan(c: Country, price: number): number {
  if (profileOf(c.iso3).loanCapMode !== "rbi_tiers") return price * (1 - rule(c, "deposit_share") / 100);
  // The Reserve Bank caps the share by the size of the loan: up to 30 lakh, up to 75 lakh, above.
  return Math.max(
    Math.min((price * rule(c, "max_loan_share_upto_30l")) / 100, 3_000_000),
    Math.min((price * rule(c, "max_loan_share_30l_75l")) / 100, 7_500_000),
    (price * rule(c, "max_loan_share_over_75l")) / 100,
  );
}

const swissYearlyRepayment = (c: Country, price: number, loan: number) =>
  Math.max(0, loan - (price * rule(c, "repay_down_to_share")) / 100) / rule(c, "repay_down_years");

/** What the borrower pays the bank each month today. */
export function monthlyPayment(c: Country, price: number, loan: number, percent: number): number {
  const rate = percent / 100;
  const { amortization } = profileOf(c.iso3);
  if (amortization === "german_tilgung" || amortization === "swedish_linear") return (loan * (rate + rule(c, "initial_repayment_share") / 100)) / 12;
  if (amortization === "swiss_two_thirds") return (loan * rate + swissYearlyRepayment(c, price, loan)) / 12;
  const i = rate / 12;
  return (loan * i) / (1 - (1 + i) ** (-12 * rule(c, "loan_years")));
}

/** Property tax and insurance, a month. Only the US has figures by city. */
const taxAndInsurance = (city: City, price: number) => (city.costs ? ((price * city.costs.property_tax_share) / 100 + city.costs.insurance_year) / 12 : 0);

/** What a home costs a month besides the loan: upkeep, and in the US property tax and insurance. */
export function runningCosts(c: Country, city: City, price: number): number {
  return (price * rule(c, "upkeep_share")) / 1200 + taxAndInsurance(city, price);
}

/** The usual running cost, to the nearest ten: what the box shows, and what every sum uses until the reader types their own. */
export const usualRunning = (c: Country, city: City, price: number) => Math.round(runningCosts(c, city, price) / 10) * 10;

/**
 * What the bank measures. Swiss banks test a higher rate and add upkeep; the US limit also covers property tax and
 * insurance; British lenders look at the loan itself; elsewhere it is the payment.
 */
export function countedCost(c: Country, city: City, price: number, loan: number, percent: number): number {
  const { countedCostMode } = profileOf(c.iso3);
  if (countedCostMode === "loan_amount") return loan;
  if (countedCostMode === "can_stress_test") return monthlyPayment(c, price, loan, Math.max(rule(c, "test_rate"), percent + rule(c, "test_rate_buffer")));
  if (countedCostMode !== "swiss_stress_test") return monthlyPayment(c, price, loan, percent) + taxAndInsurance(city, price);
  return ((loan * Math.max(rule(c, "test_rate"), percent)) / 100 + swissYearlyRepayment(c, price, loan) + (price * rule(c, "upkeep_share")) / 100) / 12;
}

export interface HomeInput {
  city: City;
  price: number;
  /** A month, before tax. */
  pay: number;
  /** A second person's pay, taxed on its own. */
  second?: number;
  /** Other loans and debts paid each month. */
  debts?: number;
  savings: number;
  /** Saved each month; null when left empty. */
  monthly: number | null;
  /** Loan rate in percent; the going rate for this deposit when left out. */
  rate?: number;
  /** Running costs a month; our estimate when left out. */
  running?: number;
  /** The first earner's student loan plan (United Kingdom). */
  plan?: Plan;
}

/** Less than one coin left to pay is no loan. */
const borrow = (amount: number) => (amount < 1 ? 0 : amount);

/** Whole money, so the figures shown add up exactly. The loan is rounded down, so it never crosses a rate step. */
const costsOf = (c: Country, region: string, price: number) => round(buyingCosts(c, region, price));
const loanCap = (c: Country, price: number) => Math.floor(largestLoan(c, price) + 1e-6);

/** The loan on the day the reader can buy: once the deposit and fees are saved, any savings beyond them shrink it further. */
function loanFor(c: Country, region: string, price: number, savings: number): number {
  return borrow(Math.min(loanCap(c, price), price + costsOf(c, region, price) - savings));
}

/** The highest value for which `ok` holds, when it holds below some point and not above. */
function highest(top: number, ok: (v: number) => boolean): number {
  let [low, high] = [0, top];
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (ok(mid)) low = mid;
    else high = mid;
  }
  return low;
}

export function assess(c: Country, input: HomeInput) {
  const { city, price, pay, second = 0, debts = 0, savings, monthly, plan } = input;
  const region = city.region;
  const costs = costsOf(c, region, price);
  const deposit = price - loanCap(c, price);
  const need = deposit + costs;
  const loan = loanFor(c, region, price, savings);
  const rateAt = (l: number, p: number) => input.rate ?? rateFor(c, l, p);
  const rate = rateAt(loan, price);
  const counted = countedCost(c, city, price, loan, rate);
  const gross = pay + second;
  const own = (g: number) => takeHome(c, g, { city, plan });
  const net = own(pay) + takeHome(c, second, { city });
  const { limit, most } = bankLimit(c, gross, net, debts);
  // No loan, no bank test.
  const payOk = loan === 0 || counted <= limit;
  const level: "ok" | "tight" | "over" = payOk ? "ok" : counted <= most ? "tight" : "over";
  const gap = need - savings;
  const short = gap >= 1 ? gap : 0;
  const payment = monthlyPayment(c, price, loan, rate);
  const running = input.running ?? usualRunning(c, city, price);
  // Each line is rounded before the last one is worked out, so the sum on the page adds up.
  const left = round(net) - round(payment) - round(running) - round(debts);

  // The dearest home the bank would carry, rounded down so it is never overstated.
  const within = (cap: number) => (p: number) => {
    const l = loanFor(c, region, p, savings);
    if (l === 0) return true;
    const r = rateAt(l, p);
    // A home the bank would lend on, but that costs more than the reader takes home, is not one they can pay.
    return countedCost(c, city, p, l, r) <= cap && round(net) - round(monthlyPayment(c, p, l, r)) - round(input.running ?? usualRunning(c, city, p)) - round(debts) >= 0;
  };
  const top = (price + gross + savings) * 1000;
  const step = profileOf(c.iso3).priceStep;
  const down = (v: number) => Math.floor(v / step) * step;
  const dearest = down(highest(top, within(limit)));
  const furthest = down(highest(top, within(most)));
  const dearestOnCash = down(highest(top, (p) => p - loanCap(c, p) + costsOf(c, region, p) - savings < 1));
  // Rounded up, so pay called enough is enough.
  const enough = highest(top, (g) => counted > bankLimit(c, g + second, own(g) + takeHome(c, second, { city }), debts).limit);
  return {
    costs,
    deposit,
    /** What really goes into the home: more than the smallest deposit when savings allow it. */
    paidIn: price - loan,
    need,
    loan,
    rate,
    counted,
    limit,
    payment,
    running,
    net,
    debts,
    /** What the loan, the home and other debts leave of take-home pay each month. */
    left,
    payNeeded: Math.ceil(enough / (step / 10) - 1e-6) * (step / 10),
    payOk,
    level,
    cashOk: short === 0,
    short,
    months: short && monthly ? Math.ceil(short / monthly) : null,
    dearest,
    dearestOnCash,
    /** Both together: the most expensive home that passes the bank and the cash test today. */
    most: Math.min(dearest, dearestOnCash),
    /** The same at the edge of what banks accept; equal to `most` where only one limit exists or savings run out first. */
    stretch: Math.min(furthest, dearestOnCash),
  };
}

export type Assessment = ReturnType<typeof assess>;

/** Points added to the loan rate in the "what if" below. */
export const RISE = 2;

/**
 * The payment if the rate is two points higher when the fixed years end, on what is still owed by then and over the years
 * that remain. Null where the rate never changes or there is no loan. India's rate can move at any time, so it starts at once.
 */
export function afterRise(c: Country, price: number, a: Assessment): { years: number; payment: number; more: number; left: number } | null {
  const profile = profileOf(c.iso3);
  const years = rule(c, "fix_years");
  if (a.loan === 0 || profile.fixedRateForever) return null;
  const own = ownership(c, price, a.loan, a.rate);
  const owed = own.owed(years);
  if (owed < 1) return null;
  let payment: number;
  if (profile.amortization === "swiss_two_thirds") payment = (owed * (a.rate + RISE)) / 1200 + (years < rule(c, "repay_down_years") ? swissYearlyRepayment(c, price, a.loan) / 12 : 0);
  // Sweden: the same share of the first loan is still repaid each year; only the interest on what is owed goes up.
  else if (profile.amortization === "swedish_linear") payment = (owed * (a.rate + RISE) + a.loan * rule(c, "initial_repayment_share")) / 1200;
  else {
    const i = (a.rate + RISE) / 1200;
    payment = (owed * i) / (1 - (1 + i) ** (years * 12 - own.months!));
  }
  const more = round(payment) - round(a.payment);
  return { years, payment, more, left: a.left - more };
}

const EARTH_KM = 6371;
function kilometres(a: City, b: City): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const [la, lo, lb, mb] = [a.lat ?? 0, a.lon ?? 0, b.lat ?? 0, b.lon ?? 0];
  const h = Math.sin(rad(lb - la) / 2) ** 2 + Math.cos(rad(la)) * Math.cos(rad(lb)) * Math.sin(rad(mb - lo) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

/**
 * The nearest cities on the list where a home costs less than in the chosen city, and passes the bank and the cash test,
 * or failing that only the bank's. The home is each city's typical one; with a typed `price`, it is that home's equal in
 * each city (see `scaledPrice`), so every figure speaks of the same home. `there` changes what is still the example in
 * each city (its own pay and taxes). None where the chosen city has no price.
 */
export function nearbyCities(L: Lang, c: Country, input: Omit<HomeInput, "price" | "running"> & { price?: number }, count = 3, there?: (city: City) => Partial<HomeInput>) {
  const miles = profileOf(c.iso3).distanceUnit === "miles";
  const typed = input.price;
  const all = c.cities
    // Untyped, each city's typical home; typed, the same home everywhere, so cheaper by the price per m².
    .filter((x) => x.name !== input.city.name && hasPrice(x) && hasPrice(input.city) && (typed === undefined ? cityStart(x).price < cityStart(input.city).price : x.value! < input.city.value!))
    .map((city) => ({ city, price: typed === undefined ? cityStart(city).price : scaledPrice(typed, input.city, city) }))
    .filter((x) => typed === undefined || x.price < typed)
    .map(({ city, price }) => {
      const a = assess(c, { ...input, ...there?.(city), city, price });
      const km = kilometres(input.city, city);
      const away = L.f.num(Math.max(10, round((miles ? km / 1.609 : km) / 10) * 10));
      return { name: city.name, price, away: (miles ? L.t.units.miles : L.t.units.kilometres)(away), km, pay: a.payOk && a.left >= 0, cash: a.cashOk };
    })
    .sort((a, b) => a.km - b.km);
  const now = all.filter((x) => x.pay && x.cash);
  return { now: now.length > 0, cities: (now.length ? now : all.filter((x) => x.pay)).slice(0, count) };
}

/** The sum as printed: price + taxes and fees − savings − still to save = loan. The same whole figures as the answer above it. */
export function receipt({ costs, loan, short }: Assessment, price: number, savings: number) {
  const total = price + costs;
  return { price, costs, total, savings, short, loan, left: loan === 0 ? Math.max(0, savings - total) : 0 };
}

/**
 * The answer on buying in one short sentence. Renting has its own answer. `example` says that pay and savings are still the
 * example ones (average pay, a year of take-home pay saved), so the sentence says whose they are.
 */
export function verdict(L: Lang, iso: string, a: Assessment, example = false): { tone: Tone; title: string } {
  // India's example is salaried pay in a big city, well above what most people there earn.
  const salaried = profileOf(iso).salariedPayExample;
  const short = a.cashOk ? null : cash(L, iso, a.short);
  const say = L.t.buy.verdict;
  const worse = (title: string) => ({ tone: "worse" as Tone, title });
  const better = (title: string) => ({ tone: "better" as Tone, title });
  if (a.level === "over") return worse(say.tooBig({ example, salaried, short }));
  if (a.loan === 0) return better(a.left < 0 ? say.noLoanNoUpkeep({ example, salaried }) : say.noLoan(example));
  if (a.left < 0) return worse(say.tooDear(example));
  if (a.level === "tight") return worse(say.stretch({ example, salaried, short }));
  if (!a.cashOk) return worse(say.notYet({ example, salaried, short: short! }));
  return better(say.yes({ example, salaried }));
}

/** What the renter's savings can go into: a fund (India: the provident fund) or a savings account. */
export type Earn = "fund" | "account";
export const savingsOf = (c: Country, kind: Earn = "fund") => c.savings_returns.find((r) => r.kind === kind) ?? c.savings_returns[0];
/** What the renter's savings may go into here: France, Ireland and the Netherlands have an account rate only. */
export const earnKinds = (c: Country): Earn[] => (["fund", "account"] as const).filter((k) => c.savings_returns.some((r) => r.kind === k));
/** What long-run savings are assumed to earn, percent a year. */
export const savingsReturn = (c: Country, kind: Earn = "fund") => savingsOf(c, kind).rate;

/** Years a rent-or-buy sum looks ahead. */
export const HORIZON = 30;

/**
 * Two people start with the same cash and spend the same each month. One buys; the other rents and saves whatever is left.
 * Returns the first year in which the buyer, after selling, has at least as much as the renter; null if that never happens.
 * `growth` is the yearly rise of the home's price; rents and upkeep follow the country's assumption either way.
 */
export function yearsToWin(c: Country, price: number, a: Assessment, rent: number, growth?: number, kind: Earn = "fund"): number | null {
  const usual = rule(c, "price_rent_growth") / 100;
  const g = growth === undefined ? usual : growth / 100;
  const earn = (1 + savingsReturn(c, kind) / 100) ** (1 / 12) - 1;
  const running = a.running * 12;
  const i = a.rate / 1200;
  const swiss = profileOf(c.iso3).amortization === "swiss_two_thirds";
  const repay = swiss ? swissYearlyRepayment(c, price, a.loan) : 0;
  let owed = a.loan;
  let renter = a.paidIn + a.costs;
  for (let year = 1; year <= HORIZON; year++) {
    const rise = (1 + usual) ** (year - 1);
    for (let m = 0; m < 12; m++) {
      const interest = owed * i;
      const pay = swiss ? interest + (year <= rule(c, "repay_down_years") ? repay / 12 : 0) : Math.min(a.payment, owed + interest);
      owed = Math.max(0, owed + interest - pay);
      renter = renter * (1 + earn) + pay + ((running - 12 * rent) * rise) / 12;
    }
    const buyer = price * (1 + g) ** year * (1 - rule(c, "selling_cost_share") / 100) - owed;
    if (buyer >= renter) return year;
  }
  return null;
}

/** Forecast amounts, to the nearest thousand (ten thousand rupees): the graph is not exact to the last coin. */
export function roughly(L: Lang, iso: string, v: number): string {
  const step = profileOf(iso).priceStep;
  return cash(L, iso, round(v / step) * step);
}

/** "12 yrs 4 mo", or a plain ceiling when the wait is longer than a working life. */
export function waiting(L: Lang, months: number): string {
  return months > 600 ? L.t.common.moreThan(L.t.buy.yearsOption(50, L.f.num(50))) : yearsMonths(L, months);
}

/** The reader's share of the price, year by year, if the price and the loan rate never change. */
export function ownership(c: Country, price: number, loan: number, percent: number) {
  const pay = monthlyPayment(c, price, loan, percent);
  const i = percent / 1200;
  const { amortization } = profileOf(c.iso3);
  const swiss = amortization === "swiss_two_thirds";
  // Sweden: a fixed share of the first loan is repaid each year (2% of it takes 50 years), not an equal monthly payment.
  const linear = amortization === "swedish_linear" ? (loan * rule(c, "initial_repayment_share")) / 100 : 0;
  const months = loan === 0 ? 0 : swiss ? null : linear ? (loan / linear) * 12 : Math.log(pay / (pay - loan * i)) / Math.log(1 + i);
  const owed = (year: number) => {
    if (swiss) return loan - swissYearlyRepayment(c, price, loan) * Math.min(year, rule(c, "repay_down_years"));
    if (linear) return Math.max(0, loan - linear * year);
    const n = year * 12;
    return Math.max(0, loan * (1 + i) ** n - (pay * ((1 + i) ** n - 1)) / i);
  };
  // A loan that also pays the fees can be larger than the price: then nothing is owned yet.
  const share = (year: number) => Math.max(0, 1 - owed(year) / price);
  const done = months === null ? null : Math.ceil(months / 12 - 1e-6);
  const span = done === null ? 25 : Math.max(1, done);
  const half = share(0) >= 0.5 ? 0 : Array.from({ length: span + 1 }, (_, y) => y).find((y) => share(y) >= 0.5) ?? null;
  return { owed, share, done, half, span, months };
}

/** "HM Land Registry, Bank of England, OECD": the publishers of the figures used for this country and these cities, each once. */
export function homePublishers(L: Lang, c: Country, cities: City[], plan?: Plan): string {
  const taxes = new Set<string | undefined>(cities.map((x) => taxRegion(c, x)));
  const points = new Set(cities.map((x) => takeHomeRegion(c, x)));
  const ids = [
    ...cities.flatMap((x) => [x.source_id, homeSize(c, x)?.source_id, x.rent?.source_id, x.costs?.source_id, x.pay?.source_id]),
    c.rate?.source_id, c.typical_pay.source_id,
    ...c.tax_bands
      .filter((b) => (b.kind === "student_loan" ? b.region === plan : b.kind === "income_tax" ? taxes.has(b.region || undefined) : !b.region || cities.some((x) => x.region === b.region)))
      .map((b) => b.source_id),
    ...c.take_home.filter((h) => points.has(h.region || "")).map((h) => h.source_id),
  ];
  return [...new Set(ids.filter((id): id is string => !!id).map((id) => publisher(L, id)))].join(", ");
}

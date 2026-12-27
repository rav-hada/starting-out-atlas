/** "Can I buy?" done again from the raw file: our own take-home, fees, loan, payment and rent-or-buy sums. */
import { RAW, annuity, half } from "./oracle";

export const HOME = RAW.home.countries as any[];
export const rules = (c: any, name: string, region?: string): number => c.rules.find((r: any) => r.rule === name && (region === undefined || r.region === region))?.value;
const steps = (c: any, kind: string, region?: string | null) => c.tax_bands.filter((b: any) => b.kind === kind && (b.region || null) === (region ?? null)).sort((a: any, b: any) => a.over - b.over);
/** Tax on each slice above its threshold: each step adds its rate change on everything over it. */
const slices = (bands: any[], v: number) => bands.reduce((sum, b, i) => sum + (Math.max(0, v - b.over) * (b.rate - (bands[i - 1]?.rate ?? 0))) / 100, 0);

export function region(c: any, city: any): string {
  const state = city.region.split("-")[0];
  const has = (r: string) => c.take_home.some((p: any) => p.region === r);
  return has(`${state}/${city.name}`) ? `${state}/${city.name}` : has(state) ? state : "";
}

/** A month's take-home pay. */
export function net(c: any, month: number, city: any, plan?: string): number {
  const year = 12 * month;
  if (year <= 0) return 0;
  if (c.iso3 === "GBR") {
    const income = slices(steps(c, "income_tax", city.region === "SCT" ? "SCT" : null), year);
    return (year - income - slices(steps(c, "national_insurance"), year) - (plan ? slices(steps(c, "student_loan", plan), year) : 0)) / 12;
  }
  if (c.iso3 === "IND") {
    const taxable = Math.max(0, year - rules(c, "tax_deduction"));
    const free = rules(c, "tax_free_limit");
    let tax = taxable > free ? Math.min(slices(steps(c, "income_tax"), taxable), taxable - free) : 0;
    const lines = steps(c, "surcharge");
    const crossed = lines.filter((s: any) => taxable > s.over);
    if (crossed.length) {
      const line = crossed[crossed.length - 1];
      const before = crossed.length > 1 ? crossed[crossed.length - 2].rate : 0;
      const atLine = slices(steps(c, "income_tax"), line.over) * (1 + before / 100);
      tax = Math.min(tax * (1 + line.rate / 100), atLine + (taxable - line.over));
    }
    return (year - tax * (1 + rules(c, "tax_cess") / 100)) / 12;
  }
  const at = region(c, city);
  const points = c.take_home.filter((p: any) => (p.region || "") === at).sort((a: any, b: any) => a.gross - b.gross);
  if (points[0].gross > 0) points.unshift({ gross: 0, net: 0 });
  let i = points.findIndex((p: any) => p.gross >= year);
  i = i < 0 ? points.length - 1 : Math.max(i, 1);
  const [a, b] = [points[i - 1], points[i]];
  let slope = (b.net - a.net) / (b.gross - a.gross);
  if (year > points.at(-1).gross) slope = Math.min(1, Math.max(0, slope));
  const from = year > points.at(-1).gross ? b : a;
  return Math.min(year, from.net + (year - from.gross) * slope) / 12;
}

export function typicalPrice(city: any): number {
  if (city.value == null) return 0;
  const size = city.unit === "eur_per_sqm" || city.unit === "chf_per_sqm" ? 75 : city.unit === "inr_per_sqft_carpet" ? 600 : 1;
  const step = city.unit === "inr_per_sqft_carpet" ? 10_000 : 1_000;
  return half((city.value * size) / step) * step;
}

export function fees(c: any, at: string, price: number): number {
  const pct = (v: number) => (price * v) / 100;
  if (c.iso3 === "DEU") return pct(rules(c, "land_tax_share", at) + rules(c, "notary_registry_share") + rules(c, "agent_share"));
  if (c.iso3 === "USA") return pct(rules(c, "closing_cost_share"));
  if (c.iso3 === "GBR") {
    const limit = steps(c, "stamp_first_limit", at)[0]?.over ?? Infinity;
    const first = steps(c, "stamp_duty_first", at);
    return slices(first.length && price <= limit ? first : steps(c, "stamp_duty", at), price) + rules(c, "buying_fees");
  }
  if (c.iso3 === "IND") {
    return ["stamp_duty", "registration"].reduce((sum, kind) => {
      const step = steps(c, kind, at).filter((b: any) => b.over < price).at(-1);
      return sum + (step ? Math.min(pct(step.rate), step.cap ?? Infinity) : 0);
    }, 0);
  }
  const free = c.rules.find((r: any) => r.rule === "land_tax_free_amount" && r.region === at)?.value ?? 0;
  return pct(rules(c, "notary_registry_share")) + (Math.max(0, price - free) * rules(c, "land_tax_share", at)) / 100;
}

export function largest(c: any, price: number): number {
  if (c.iso3 !== "IND") return Math.floor(price * (1 - rules(c, "deposit_share") / 100) + 1e-6);
  const up = (share: string, cap: number) => Math.min((price * rules(c, share)) / 100, cap);
  return Math.floor(Math.max(up("max_loan_share_upto_30l", 3e6), up("max_loan_share_30l_75l", 75e5), up("max_loan_share_over_75l", Infinity)) + 1e-6);
}

const swissRepay = (c: any, price: number, loan: number) => Math.max(0, loan - (price * rules(c, "repay_down_to_share")) / 100) / rules(c, "repay_down_years");

export function loanRate(c: any, loan: number, price: number): number {
  if (!c.rate.steps.length) return c.rate.value;
  const share = price ? (100 * loan) / price : 0;
  return (c.rate.steps.find((s: any) => share <= s.loan_share + 1e-9) ?? c.rate.steps.at(-1)).value;
}

export function payment(c: any, price: number, loan: number, rate: number): number {
  if (c.iso3 === "DEU") return (loan * (rate + rules(c, "initial_repayment_share"))) / 1200;
  if (c.iso3 === "CHE") return ((loan * rate) / 100 + swissRepay(c, price, loan)) / 12;
  return loan ? annuity(loan, rate, rules(c, "loan_years")) : 0;
}

const propertyCosts = (city: any, price: number) => (city.costs ? ((price * city.costs.property_tax_share) / 100 + city.costs.insurance_year) / 12 : 0);

export interface In { city: any; price: number; pay: number; second: number; debts: number; savings: number; plan?: string }

/** Every figure of one answer. */
export function answer(c: any, x: In) {
  const { city, price, pay, second, debts, savings, plan } = x;
  const costs = half(fees(c, city.region, price));
  const cap = largest(c, price);
  const deposit = price - cap;
  const gap = deposit + costs - savings;
  let loan = Math.min(cap, price + costs - savings);
  if (loan < 1) loan = 0;
  const rate = loanRate(c, loan, price);
  const monthly = payment(c, price, loan, rate);
  const running = Math.round(((price * rules(c, "upkeep_share")) / 1200 + propertyCosts(city, price)) / 10) * 10;
  const take = net(c, pay, city, plan) + net(c, second, city);
  const gross = pay + second;
  const counted = c.iso3 === "GBR" ? loan
    : c.iso3 === "CHE" ? ((loan * Math.max(rules(c, "test_rate"), rate)) / 100 + swissRepay(c, price, loan) + (price * rules(c, "upkeep_share")) / 100) / 12
    : monthly + propertyCosts(city, price);
  const share = (s: number) => {
    if (c.iso3 === "USA") return Math.max(0, Math.min((gross * s) / 100, (gross * rules(c, "max_debt_share_gross")) / 100 - debts));
    return Math.max(0, ((c.iso3 === "CHE" ? gross : take) * s) / 100 - debts);
  };
  const usual = rules(c, "max_payment_share_net") ?? rules(c, "max_payment_share_gross");
  const stretched = rules(c, "stretched_payment_share_net") ?? rules(c, "stretched_payment_share_gross") ?? usual;
  const loanByPay = Math.max(0, gross - debts) * 12 * rules(c, "max_loan_income_multiple");
  const [limit, most] = c.iso3 === "GBR" ? [loanByPay, loanByPay] : [share(usual), share(stretched)];
  return {
    costs, deposit, need: deposit + costs, loan, paidIn: price - loan, rate, payment: monthly, running, net: take, counted, limit,
    short: gap >= 1 ? gap : 0,
    level: loan === 0 || counted <= limit ? "ok" : counted <= most ? "tight" : "over",
    left: half(take) - half(monthly) - half(running) - half(debts),
  };
}

/** First year the buyer, having sold, holds as much as the renter who saved the difference. Month by month. */
export function firstYearToWin(c: any, price: number, a: ReturnType<typeof answer>, rent: number, fund: "fund" | "account"): number | null {
  const up = rules(c, "price_rent_growth") / 100;
  const earns = c.savings_returns.find((r: any) => r.kind === fund).rate / 100;
  const perMonth = Math.pow(1 + earns, 1 / 12);
  let owed = a.loan;
  let saved = a.paidIn + a.costs;
  for (let month = 0; month < 360; month++) {
    const year = Math.floor(month / 12);
    const interest = (owed * a.rate) / 1200;
    let toBank: number;
    if (c.iso3 === "CHE") toBank = interest + (year < rules(c, "repay_down_years") ? swissRepay(c, price, a.loan) / 12 : 0);
    else toBank = Math.min(a.payment, owed + interest);
    owed = Math.max(0, owed + interest - toBank);
    saved = saved * perMonth + toBank + (a.running - rent) * Math.pow(1 + up, year);
    if (month % 12 === 11 && price * Math.pow(1 + up, year + 1) * (1 - rules(c, "selling_cost_share") / 100) - owed >= saved) return year + 1;
  }
  return null;
}

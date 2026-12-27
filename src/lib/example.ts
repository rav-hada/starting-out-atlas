/**
 * The one example person, and the sentence each tab opens with. Every made-up amount on the site is defined here and
 * nowhere else, so two tabs can never tell different stories. The rule for new tabs: docs/page-template.md.
 */
import type { Lang } from "../i18n/lang";

/** 1,000 a month before tax in 2019, all of it needed to live, 30% on rent, a home priced at five years of pay,
 * and a new home loan that took 30% of pay. No currency: it is each country's own. */
export const PERSON = { year: 2019, pay: 1_000, rentShare: 30, payShare: 30, homeYears: 5 } as const;
export const RENT = (PERSON.pay * PERSON.rentShare) / 100;
export const HOME_MONTHS = PERSON.homeYears * 12;
export const HOME = PERSON.pay * HOME_MONTHS;

/**
 * Real homes have real prices, so "Can I buy?" starts from each country's typical pay, from official figures in
 * public/data/home-affordability.json. Only the savings are made up, by one rule: a year of take-home pay, a fifth put aside.
 */
export const SAVED_MONTHS = 12;
export const ASIDE_SHARE = 20;

/** The one line under each title: that it is an example, unit, scope and baseline. "Can I buy?" writes its own, because its amounts change with the country. */
export const setup = ({ t, f }: Lang) => ({
  pay: () => t.setup.pay(f.num(PERSON.pay), PERSON.year),
  rent: () => t.setup.rent(f.num(RENT), f.num(PERSON.pay), PERSON.year),
  buy: () => t.setup.buy(f.num(PERSON.homeYears), f.percentOf(f.num(PERSON.payShare)), PERSON.year),
  /** `last` is the period the average raise runs to. */
  own: (from: number, last: string) => t.setup.own(f.num(PERSON.pay), from, last),
});

# Take-home pay, Scotland, student loans and savings (tax year 2026)

Code: `pipeline/sources/take_home.py`, `uk_more_tax.py`, `savings_returns.py`, `pipeline/adapters/take_home.py`.
Hand-read inputs: `data/manual/us_state_tax.json`, `che_estv_take_home.json`, `savings_assumptions.json`.
Tests and official answers: `tests/pipeline/test_take_home.py`, `tests/pipeline/fixtures/v2/tax/`.

## To connect it (files this work did not touch)
1. Add `take_home` to `pipeline/adapters/catalogue.py`.
2. `pipeline/adapters/home.py` still declares `home_take_home` as (iso3, year, level_pct, ...). One table cannot have two
   shapes: move it to (iso3, region, year, gross, net, source_id). `pipeline/home.py` reads `level_pct` for the typical
   pay; keep the OECD average-pay figure for that in its own place.
3. `home_tax_bands` rate range must allow 67.5 (Scotland, 100,000 to 125,140); `home.py` allows 60.
4. `src/lib/home.ts` must pick by region. Today it would join every region's points and mix Scotland into all UK bands:
   - take-home points: `"<state>/<city>"` if present, else the state code, else `""`;
   - tax bands: region `SCT` for income tax in Scottish cities, else `""`; student loan only when the reader has one;
   - US cities carry `state` like `NC-SC`: use the first.
5. Add the licences below to `data/manual/source_licences.json`, the credits to the site's source list, and replace the
   assumed `savings_return` rule with `savings_returns`.

## Who the figure is for
One employee, no children, about 30, no church tax, only pay. Germany: statutory insurance with the average extra rate,
not in Saxony. United States: the earned income credit for ages 25 to 64 is included. Points are within 0.2% of the
worked-out figure (tested at 0.3%); a law that starts a charge all at once gives a small step down, listed in the tests.

## Regions
- `DEU`: `""` only (no Saxon city on the site).
- `USA`: `""` = federal and payroll tax only; 19 state codes; `NY/New York`, `PA/Philadelphia`, `PA/Pittsburgh`,
  `MI/Detroit`, `CO/Denver`, `OR/Portland` for people living inside the city. `MD` includes the 3.20% county tax.
- `CHE`: `ZH`, `GE` (city), `""` = Zurich.

## When the hand-entered rules fall due
`data/refresh_schedule.json` gives each a month (`yearly`) and the day it was last read (`checked`): Germany, the United
States, Switzerland and the lending rules from January; UK and Indian taxes and stamp duty from April. Past that month the
weekly run lists the entry as due and opens an issue, until `checked` is moved on.

## Checks
- **Germany, Finance Ministry's calculator (PAP 2026):** income tax and surcharge equal at all nine incomes from 25,000 to
  400,000, to the cent. The interface is allowed for testing programs only; it feeds nothing.
- **OECD Taxing Wages 2025** (a year older than these rules), difference in take-home as a share of gross at 67, 100 and
  167% of average pay: Germany +0.1, +0.1, -0.3 points. United States with Michigan and Detroit (the place OECD uses)
  +0.1, +0.4, +0.3. Zurich -0.3, -0.6, -0.9. All within 2 points.
- **Above 2 points, explained:** US `""` is 6 to 7 points over OECD because it has no state or city tax. Geneva is 3 to 5
  points under OECD because Geneva taxes more than Zurich, the place OECD uses.
- **Switzerland:** contributions checked at 5.3% and 1.1%; points within 0.3% of the calculator at 30,000 to 100,000.

## Not verified on a page read in full
- **Arizona:** 2.5% read from a search excerpt; 15,750 standard deduction is the 2025 statute figure.
- **Colorado (and Denver):** 4.4% and the 0.44% family leave share from search excerpts.
- **Massachusetts:** all values from search excerpts; the 8,000 and 14,000 low-income thresholds not re-read.
- **Michigan (and Detroit):** from search excerpts; Detroit still matches OECD within 0.4 points.
- Smaller items: Illinois exemption limit, Maryland exemption steps, Minnesota paid leave, New York disability share,
  Pittsburgh's 12,000 exemption, Tennessee and Texas "no tax" statements (see `read` in the manual file).
- Germany: the low-pay band factor 0.6619 and the average extra rate 2.9% were read from secondary pages and search
  results that name the official notices, not from the Federal Gazette itself. Pension 18.6%, unemployment 2.6%, care
  3.6% + 0.6% likewise. The ceilings are from the Federal Government's page; tax tariff and surcharge from the law.

## Known simplifications
- Germany: a minijob is taken as opted out of the pension share (otherwise 3.6% comes off). Private insurance, church tax
  and Saxony's care split are left out. Health insurance deduction follows the wage-tax method (7.0% + half extra rate).
- United States: no state or city earned income credits (they matter below about 20,000 to 25,000), no DC credit, no New
  York or New York City household credit, no Pennsylvania tax forgiveness, no California renter's credit or CalEITC, no
  high-income phase-out of the California exemption credit or Colorado's deduction add-back. Tax is exact on brackets,
  not the printed tax tables. City rows assume the reader lives and works in the city.
- Switzerland: as OECD counts it, the occupational pension and non-work accident premiums are not taken off, so a payslip
  is about 3 to 7% lower. The calculator deducts them when working out tax. Health premiums are not a tax.
- Student loans: yearly thresholds; postgraduate loans and Plan 1 are left out.

## Savings: what money not spent on a home earns
Nominal, percent a year, before tax.

| Country | Savings account | Source and month | Share fund | Source |
|---|---|---|---|---|
| Germany | 2.63 | ECB, household term deposits, 2026-10 | 5.0 | Finance Ministry example (7.0 after costs in its children's pension material) |
| United Kingdom | 4.47 | Bank of England, one-year bond, 2026-11 | 5.0 | Financial Conduct Authority's ceiling for tax-free accounts |
| United States | 1.84 | FDIC, 12-month deposit, 2026-12 | 7.0 | Philadelphia Fed forecasters, S&P 500, 10 years |
| Switzerland | 0.52 | National Bank, two-year deposit, 2026-10 | 5.0 | Tax Administration's estimate for fund units (7.0 for shares) |
| India | 5.82 | Reserve Bank, fresh term deposits, 2026-10 | 8.25 | Provident fund rate, recommended for 2025-26; not a share fund |

Quotes and addresses: `data/manual/savings_assumptions.json`.

**Recommended default:** the share fund (India: provident fund). Reason for a young renter: this sum runs up to 30 years,
and money left that long is usually invested, while money needed soon belongs in savings. Show the savings account as
the second choice. Neither figure takes off tax or fund costs, which favours renting.

**What it does to the break-even year** (price 400,000, rent 1,400, loan 4%, the site's usual deposit and costs, the
same numbers in each country's own currency; "never" = not within 30 years):

| Country (city rules) | Today's assumption | Default | Savings account |
|---|---|---|---|
| Germany (Berlin) | 3%: year 11 | 5%: never | 2.63%: year 10 |
| United Kingdom (Manchester) | 3%: year 3 | 5%: year 4 | 4.47%: year 4 |
| United States (Chicago) | 3%: never | 7%: never | 1.84%: never |
| Switzerland (Zurich) | 2%: year 6 | 5%: never | 0.52%: year 4 |
| India (Bengaluru) | 5%: year 4 | 8.25%: year 5 | 5.82%: year 4 |

## Sources and routes
- Germany: gesetze-im-internet.de; bundesregierung.de, contribution ceilings 2026; bmf-steuerrechner.de (check only).
- United States: irs.gov Rev. Proc. 2025-32, Publication 15, Topic 751; state pages in the manual file. ssa.gov, mass.gov,
  michigan.gov, tax.colorado.gov and azdor.gov refused scripted downloads.
- Switzerland: swisstaxcalculator.estv.admin.ch, asked by `take_home.refresh_che()`.
- United Kingdom: gov.uk content API.

## Licences (entries for `data/manual/source_licences.json`)
`checked: false` means the licence page was not read for this work.

```json
{
 "de_tax_law_2026": {
  "publisher": "Federal Republic of Germany (Federal Ministry of Justice, Federal Government)",
  "datasets": [
   "EStG sections 9a, 10c, 32a, 39b",
   "SolzG 1995 sections 3 and 4",
   "SGB IV section 20",
   "Contribution ceilings 2026"
  ],
  "licence": "Laws and official notices are free of copyright (section 5 UrhG)",
  "licence_url": "https://www.gesetze-im-internet.de/urhg/__5.html",
  "status": "open",
  "checked": false
 },
 "us_tax_2026": {
  "publisher": "US Internal Revenue Service and state and city revenue departments",
  "datasets": [
   "Rev. Proc. 2025-32",
   "Publication 15",
   "data/manual/us_state_tax.json"
  ],
  "licence": "Federal: public domain. State and city pages: figures quoted with credit",
  "licence_url": "https://www.irs.gov/",
  "status": "quoted_with_credit",
  "checked": false
 },
 "estv_tax_calculator": {
  "publisher": "Swiss Federal Tax Administration",
  "datasets": [
   "Tax calculator, 2026, Zurich and Geneva"
  ],
  "licence": "No open licence found; results quoted with the source",
  "licence_url": "https://www.admin.ch/gov/en/start/terms-and-conditions.html",
  "status": "quoted_with_credit",
  "checked": false,
  "note": "The calculator's JSON service is what its own web page uses; it is not a documented public API."
 },
 "scottish_income_tax": {
  "publisher": "GOV.UK (HM Revenue & Customs)",
  "datasets": [
   "Scottish Income Tax"
  ],
  "licence": "Open Government Licence v3.0",
  "licence_url": "https://www.gov.uk/help/terms-conditions",
  "status": "open",
  "checked": "2026-12-25"
 },
 "uk_student_loans": {
  "publisher": "GOV.UK (Student Loans Company)",
  "datasets": [
   "Repaying your student loan"
  ],
  "licence": "Open Government Licence v3.0",
  "licence_url": "https://www.gov.uk/help/terms-conditions",
  "status": "open",
  "checked": "2026-12-25"
 },
 "ecb_deposit_rates": {
  "publisher": "European Central Bank",
  "datasets": [
   "MIR.M.DE.B.L22.A.R.A.2250.EUR.N"
  ],
  "licence": "ESCB statistics reuse policy: free with the source quoted, statistics not modified",
  "licence_url": "https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html",
  "status": "open",
  "checked": "2026-12-25"
 },
 "boe_deposit_rates": {
  "publisher": "Bank of England",
  "datasets": [
   "IUMWTFA"
  ],
  "licence": "Open Government Licence (Bank of England Database)",
  "licence_url": "https://www.bankofengland.co.uk/legal",
  "status": "open",
  "checked": "2026-12-25"
 },
 "snb_deposit_rates": {
  "publisher": "Swiss National Bank",
  "datasets": [
   "zikrepro D1_5_2"
  ],
  "licence": "SNB terms: use for non-commercial purposes, with reference to the source",
  "licence_url": "https://www.snb.ch/en/srv/disclaimer_copyright",
  "status": "non_commercial",
  "checked": "2026-12-25"
 },
 "rbi_deposit_rates": {
  "publisher": "Reserve Bank of India",
  "datasets": [
   "Lending and Deposit Rates of Scheduled Commercial Banks, Table 4"
  ],
  "licence": "RBI terms: may be reproduced accurately, unmodified, with acknowledgement",
  "licence_url": "https://www.rbi.org.in/Scripts/Disclaimer.aspx",
  "status": "quoted_with_credit",
  "checked": "2026-12-25"
 },
 "fdic_national_rates": {
  "publisher": "US Federal Deposit Insurance Corporation",
  "datasets": [
   "National rates and rate caps"
  ],
  "licence": "Public domain (US federal government)",
  "licence_url": "https://www.fdic.gov/policies",
  "status": "open",
  "checked": false
 },
 "bmf_fund_example": {
  "publisher": "German Federal Ministry of Finance",
  "datasets": [
   "Monatsbericht December 2026"
  ],
  "licence": "One figure quoted with credit",
  "licence_url": "https://www.bundesfinanzministerium.de/Web/DE/Meta/Impressum/impressum.html",
  "status": "quoted_with_credit",
  "checked": false
 },
 "fca_projection_rate": {
  "publisher": "Financial Conduct Authority",
  "datasets": [
   "Handbook Notice 51 (January 2018)"
  ],
  "licence": "One figure quoted with credit",
  "licence_url": "https://www.fca.org.uk/legal",
  "status": "quoted_with_credit",
  "checked": false
 },
 "philadelphia_fed_spf": {
  "publisher": "Federal Reserve Bank of Philadelphia",
  "datasets": [
   "Survey of Professional Forecasters, first quarter 2026"
  ],
  "licence": "One figure quoted with credit",
  "licence_url": "https://www.philadelphiafed.org/about-us/legal-notice",
  "status": "quoted_with_credit",
  "checked": false
 },
 "estv_return_estimate": {
  "publisher": "Swiss Federal Tax Administration",
  "datasets": [
   "Report of the Federal Council, 22 November 2023"
  ],
  "licence": "One figure quoted with credit",
  "licence_url": "https://www.admin.ch/gov/en/start/terms-and-conditions.html",
  "status": "quoted_with_credit",
  "checked": false
 },
 "epfo_interest_rate": {
  "publisher": "Press Information Bureau, Government of India",
  "datasets": [
   "Release 2234502"
  ],
  "licence": "One figure quoted with credit",
  "licence_url": "https://www.pib.gov.in/",
  "status": "quoted_with_credit",
  "checked": false
 }
}
```

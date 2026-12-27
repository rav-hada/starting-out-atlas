# Version 2: work packages

One contract for every source: `pipeline/adapters/__init__.py`. Read it first.

House rules (all packages): `AGENTS.md`. No tool or model names in code, docs or commits. Every number has an official or
openly licensed source (never Zillow, Freddie Mac or a copy of them); record the routes tried in the module's docstring;
add the licence to `data/manual/source_licences.json`. A figure that cannot be found is left out and named, never guessed.

Shared shapes
- `home_rates`: iso3, date (YYYY-MM), rate_pct, product, source_id
- `home_rents`: iso3, city, date, value, unit, source_id
- `home_pay` (replaces home_us_pay): iso3, city ("" = whole country), date, age, value (a year, before tax), unit, who, source_id
- `home_take_home`: iso3, region ("" = whole country), year, gross, net, source_id. Points joined by straight lines
- `home_tax_bands`: iso3, kind, region, over, rate_pct, period, source_id

Payment squeeze (Step 3, Buying): for each country and year
  payment index = 100 x (HPI_y x a(r_y)) / (HPI_2019 x a(r_2019)),  a(r) = monthly payment on 1 over 30 years at rate r
  payment squeeze = 100 x payment index / nominal pay index
The deposit share and the loan length are the same in both years, so the deposit cancels out.

Survey breaks: `spliced` (the publisher links old and new) may be crossed with a note; anything else may never be crossed.

# Decisions for the wiring (25 December 2026)

Design choices: the refresh runs on a schedule and by hand in GitHub Actions and opens a pull request only when every check passes,
never a push to main; one local command validates the few hand-saved files with the same suite. Buying leads with the monthly
payment against pay, with price against pay beside it as the deposit hurdle. India has three layers: open default, optional
local microdata, NHB RESIDEX behind `ENABLE_NHB_RESIDEX`.

## Step 3 data (`public/data/getting-paid.json`)
- New measures in `comparison`: `mortgage_rate` (unit `percent_a_year`), `payment_index_2019`, `payment_squeeze_index_2019`
  (unit `index_2019`), from the clean table `mortgage_rates` and `pipeline/harmonise/payment.py`. Their national definition names
  the loan. No 2019 rate (India) or no open rate (Japan): no payment rows; the page names them.
- Pay: UK 22-29 (ASHE annual median), US 25-34 (CPS), Japan 25-34 (wage structure survey), Sweden 25-34 (if its 2022/23 table
  change is shown to be harmless; otherwise all workers). Spain and the Netherlands stay on all workers: their youth series end in
  2024. Everyone else as before. `age` on each row says which. The UK value is 2025, not the provisional 2026.
- An unspliced break ends a series: no index or ratio based on 2019 exists from the break year on. India's pay therefore ends in 2024.
  `countedCountries` leaves out a country whose pay series ends before the story year.

## Home data (`public/data/home-affordability.json`)
- `typical_pay` = the national young-adult benchmark (`age` added: "22-29", "25-34", "25-54", "up to 29", "all"), a month.
- `cities[].pay` = {value a year, unit, value_2019?, who, age, period_label, source_id, clean_table: home_pay.csv} for US metros and UK cities.
  The page starts from the city's figure and offers the young-adult one beside it; each says whose pay it is.
- `take_home[]` gets `region` (null = whole country) and many points; `tax_bands[]` gets Scotland's income tax (region SCT), kinds
  `student_loan` (region plan2 | plan4 | plan5) and, for India, `stamp_duty` and `registration` by state with `cap`.
- `savings_returns[]` = {kind: "fund" | "account", rate, label, period_label, source_id}; the `savings_return` rule is gone.
- US loan rate: the conventional purchase rate (federal housing finance agency), because the 20% deposit is a conventional loan.
- UK rent: two bedrooms.
- India: a city may have no price (`value`, `period`, `source_id` absent, `unit` kept). The page then asks for the reader's own price
  and meanwhile shows the dearest home their pay and savings allow. No invented price.

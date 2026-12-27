# India (IND)

*Figures as of data built on 27 December 2026. Each is compared with India's own 2019, in Indian rupees.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Up to 2024 (the last year before India's January 2025 labour-survey redesign), 50 out of every 1,000 people aged 15 to 24 had no job and were looking for one (down from 64 in 2019), and average monthly employee pay for ages 25 to 34 rose 35% against 33% consumer-price growth (only 1.7% ahead of prices, while the Economic Survey reports salaried men's pay bought 6% less between 2017–18 and 2023–24). House prices across 10 then 18 large cities rose 21% between 2019 and 2024 (and 28% by the year to June 2026), while India's urban-only housing CPI proxy rose 20% to 2024 and 23% to 2025 before its 2012 base ended. Because of the 2025 survey break, missing 2019 loan rate, and conflicting pay counts, India is kept out of cross-country pay, rent, and buying verdicts.

"Year to September 2026" means the mean of the four quarters ending in September 2026. "2019" means the 2019 annual mean.

## End-to-end data flow

```mermaid
flowchart LR
    subgraph Sources["Official agencies & series"]
        S_ILO["ILOSTAT PLFS BA-14121 jobless, NEET, EAR_EMTA, EAR_EHRA, EDU"]
        S_PLFS_Q["MoSPI PLFS QB-31 PDF -> india_plfs_quarter.json"]
        S_CPI["MoSPI CPI API base 2024 all items & base 2012 urban housing"]
        S_BIS["BIS WS_SPP Q.IN.N.628 10->18 cities via RBI"]
        S_RBI["RBI Table 9 manual xlsx rbi_lending_rates_2026-11.xlsx"]
        S_HOME["data/manual/india_stamp_duty.json, india_tax.py, GeoNames & EPFO"]
        S_MAN["data/manual/price_checks.json Economic Survey & IMF grade"]
    end

    subgraph Pipeline["Pipeline scripts & clean tables"]
        P_JOB["ilostat_youth.py, mospi_plfs.py -> step1_job.py"]
        P_PAID["mospi_cpi.py, bis_rpp.py, ilostat.py -> step3_paid.py"]
        P_HOME["home_rates.py, india_property.py, india_tax.py, adapters/india.py -> home.py"]
        P_CHK["price_checks.py & ilostat_edu.py"]
        C_CSV["data/clean/comparable_step1..3.csv, pay_checks.csv, home_*.csv, india_stamp_duty.csv"]
    end

    subgraph Views["Published JSON & site views"]
        J_JOB["public/data/getting-a-job.json -> Jobs / stopped at 2024"]
        J_PAID["public/data/getting-paid.json -> Pay, Inflation, Rent, Home prices /getting-paid/"]
        J_CHK["public/data/price-checks.json -> Pay check & CPI notes /getting-paid/"]
        J_DATA["getting-a-real-job.json -> data-only; getting-a-life.json -> 0 series"]
        J_CIB["public/data/home-affordability.json -> Can I buy? /getting-paid/#can-i-buy pending NHB"]
    end

    S_ILO --> P_JOB
    S_PLFS_Q --> P_JOB
    S_CPI --> P_PAID
    S_BIS --> P_PAID
    S_ILO --> P_PAID
    S_RBI --> P_HOME
    S_HOME --> P_HOME
    S_MAN --> P_CHK
    S_ILO --> P_CHK

    P_JOB --> C_CSV
    P_PAID --> C_CSV
    P_HOME --> C_CSV
    P_CHK --> C_CSV

    C_CSV --> J_JOB
    C_CSV --> J_PAID
    C_CSV --> J_CHK
    C_CSV --> J_DATA
    C_CSV --> J_CIB
```

## Metric-by-metric methodology & source rationale

### 1. Jobs

Annual jobless and NEET rows come from India's Periodic Labour Force Survey (PLFS, Ministry of Statistics and Programme Implementation — MoSPI), reworked by the ILO to international definitions under series `BA:14121`. **MoSPI redesigned PLFS in January 2025** (rotating monthly panel, 22,692 sample units vs 12,800, calendar year vs July–June; declared unlinked in `pipeline/adapters/india.py` and `steps.py`). All 2019-based jobs comparisons therefore **stop at 2024** (`coverage: partial, survey_break, until: 2024`).

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> 2024 (latest comparable) |
|---|---|---|---|---|
| Looking for work, 15–24 | [ILOSTAT](https://ilostat.ilo.org/data/) `UNE_TUNE_SEX_AGE_NB_A` / `POP_XWAP_SEX_AGE_NB_A` (`BA:14121`) | 2019 -> 2024 (annual; 2025 kept flagged in CSV only) | `pipeline/sources/ilostat_youth.py`, `pipeline/harmonise/step1_job.py`; `1000 × count / pop` | 63.9/1,000 (13,417,345) -> 50.3/1,000 (10,632,741) |
| Looking for work, 25–34 | ILOSTAT same indicators (`BA:14121`, `AGE_10YRBANDS_Y25-34`) | 2019 -> 2024 (annual; 2025 kept flagged in CSV only) | Same modules | 46.5/1,000 (8,134,338) -> 37.0/1,000 (7,066,774) |
| Newest quarter, 15–29 (standalone) | MoSPI PLFS Quarterly Bulletin QB-31 (Jul–Sep 2026 PDF, hand-copied to `data/manual/india_plfs_quarter.json`) | `2026-Q3` alone (current weekly status, never compared with 2019) | `pipeline/sources/mospi_plfs.py`, `step1_job.py`; `10 × (41.2 − 34.9)` (`comparable: false`, `estimate: true`) | 63.0 per 1,000 aged 15–29 |
| NEET, 15–24 | ILOSTAT `EIP_NEET_SEX_NB_A` / `POP_XWAP_SEX_AGE_NB_A` (`BA:14121`) | 2019 -> 2024 (annual; 2025 kept flagged in CSV only) | `ilostat_youth.py`, `step1_job.py` | 312.0/1,000 -> 241.9/1,000 |
| Looking for 12+ months, 15–24 | Not covered | — | ILOSTAT has 2005 and 2010 only (no youth bands); MoSPI API has no duration indicator ([note](../comparability/step1_job.md)) | — |
| Open jobs, all ages | Not covered | — | No ILOSTAT or OECD `DSD_OLAB@DF_OIALAB_INDIC` vacancy series ([note](../comparability/step1_job.md)) | — |

In `data/clean/comparable_step1_job.csv`, uncomparable 2025 rows remain stored with `comparable=0` and `break_in_series=1`: 55.8/1,000 (11,643,782) at 15–24, 39.9/1,000 (7,490,062) at 25–34, and 255.5/1,000 NEET.

**Why these sources were chosen:** ILOSTAT `BA:14121` applies one international definition across countries; MoSPI's own current-weekly-status rate differs (2024 all ages 15+: ILO 4.2% vs MoSPI 4.9% of the labour force). No other source supplies India youth unemployment or NEET on a per-1,000-of-population basis from 2019. `mospi_plfs.py` copies only QB-31's latest-quarter level because PDF URLs change each quarter and the 2025 redesign breaks continuity.

### 2. Pay

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Primary pay series (25–34, regular salaried + casual employees, mean monthly, gross) | [ILOSTAT](https://ilostat.ilo.org/data/) `EAR_EMTA_SEX_AGE_NB_A` (`AGE_10YRBANDS_Y25-34`, `BA:14121`) | 2019 -> **2024** (annual; ended before Jan 2025 break) | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable: false`, `survey_break`) | Nominal +34.94% (`134.94`); after prices `real_pay_index_2019` = `101.74` (+1.74%) |
| Second pay count (salaried men, **2017–18 to 2023–24**, already real) | Government of India [Economic Survey 2024–25](https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/eschapter/echap12.pdf), chart XII.10 (hand-saved in `data/manual/price_checks.json`) | 2017–18 -> 2023–24 | `pipeline/price_checks.py` | Rs 12,665 -> Rs 11,858 (`real_pay_index` = `93.63`, `-6.37%`) |
| Youth hourly pay (15–24 vs 25+, secondary) | ILOSTAT `EAR_EHRM_SEX_AGE_NB_A` (`youth_pay_index_2019`) and `EAR_EHRA_SEX_AGE_NB_A` (`pay.csv`, PPP) | Index: 2019–2024; ratio/PPP: 2018–2025 | `ilostat.py`, `step3_paid.py` | Index `135.21` (2024, `comparable: true`); ratio 54.7 (2019) -> 57.0 (2024) -> 57.3 (2025, `break_in_series=1`); PPP 2.19 -> 2.26 (2024) -> 2.37 (2025, `break_in_series=1`) |
| Typical city pay (home calculator starting input) | MoSPI [press note on million-plus cities](https://www.mospi.gov.in/uploads/latestReleases/latest_release_1782725204673_8c25a276-1b11-4737-b5b9-82061dad2ff8_Million_+cities-combined_Press_note.pdf) (regular salaried, all ages) | 2025 | `pipeline/home.py` -> `home_rules.csv`, `home-affordability.json` | Rs 28,808/month |

**Agreement / split under `src/lib/verdict.ts` (±1% rule):** Primary real pay (`101.74`, 2024) is above 101 (`"up"`), whereas the Economic Survey check (`93.63`, 2017–18 to 2023–24) is below 99 (`"down"`). Because the second count covers different years (`older = true`), `verdict.ts` displays it on Pay only (never as a bar beside 2024/2025 costs), and because the two counts point different ways, India is **split** and kept out of countries called ahead on pay.

**Why these sources were chosen:** OECD publishes no `AV_AN_WAGE` series for India, so `step3_paid.py` retains ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` (ages 25–34) stopped at 2024 with `comparable: false` (`docs/comparability/step3_paid.md`). The Economic Survey chart replaced a copyrighted press article on 25 December 2026 (`docs/sources.md`).

### 3. Inflation

- **Agency & series ID:** [MoSPI CPI API](https://api.mospi.gov.in/api/cpi/getCPIData) **base 2024** (`series=Current` from Jan 2025 + MoSPI-linked `series=Back` 2013–2024, `state_code=1`, `sector_code=3` combined, `division_code=0`, all items, monthly).
- **Period & windowing:** 2019 annual mean -> 2024: `132.63`; 2025: `135.53`; year to September 2026 (`2026-Q3`): `139.58` (+39.6% vs 2019). Manifest newest month for `in_cpi`: `2026-11`.
- **Pipeline module & transformation:** `pipeline/sources/mospi_cpi.py` (`fetch_all_items_monthly`) -> `pipeline/harmonise/step3_paid.py` (rebased 2019 = 100).
- **Owner-housing treatment & IMF mark (`data/clean/inflation_methods.csv`, `inflation_counts.csv`):** `own_home: rents_in_towns`. Compiles rent and imputed rental equivalent in **urban areas only**; rural housing is not priced; leaves out buying a home, home-loan interest, and health insurance. IMF Data Adequacy Assessment grade: **B** (November 2025 Article IV report, p. 66), noting the basket dated from 2011–12 until February 2026.
- **Why this source was chosen:** MoSPI's base-2024 linked all-items series (released 12 February 2026; linking factor 0.5267 combined) provides monthly updates to late 2026, whereas World Bank `FP.CPI.TOTL` is annual and differed from OECD India CPI (`docs/v2/india.md`). Live OpenSSL 4 connections reset on MoSPI's host and require TLS 1.2 or `curl` (`docs/v2/india.md`).

### 4. Rent

- **Agency & series ID:** [MoSPI CPI API](https://esankhyiki.mospi.gov.in/macroindicators?product=cpi) **base 2012** (`group="Housing"`, `state_code=99` All India, `sector="Urban"`, monthly; `pipeline/sources/mospi_cpi.py` `fetch_rent_monthly`).
- **Period & windowing:** 2019 annual mean -> 2024: `119.62`; **2025: `123.23`** (+23.2% vs 2019; **base 2012 ended December 2025**).
- **Pipeline module & transformation:** `mospi_cpi.py` -> `step3_paid.py` (`rent_index_2019`, `comparable: false`, `coverage: partial/urban_only`). **No `rent_squeeze_index_2019`** is produced because this Housing group is a proxy (includes watchman charges and employer-provided homes), not COICOP 04.1 actual rentals, and excludes rural areas.
- **Why this source was chosen:** Base 2024 publishes COICOP 04.1 actual rentals (including rural rent for the first time) starting only in January 2025, and MoSPI explicitly states only the general all-items index can be linked back (`mospi_cpi.py`). Base 2012 is therefore the only complete 2019–2025 series.
- **City rents:** Not covered. No open official rupee city rent level was found; HCES 2023–24 / PLFS unit-level microdata requires a free portal login and manual download ([note](../v2/india.md#rents)).

### 5. Home prices, mortgages & "Can I buy?"

- **House prices:** [Bank for International Settlements](https://data.bis.org/topics/RPP) `WS_SPP` `Q.IN.N.628` (nominal, **10 cities to `2022-Q1`, 18 cities from `2022-Q2`**, spliced break in 2022, RBI data; API with bulk zip fallback in `pipeline/sources/bis_rpp.py`). 2019 -> 2024: `121.12`; 2025: `125.53`; year to June 2026 (`2026-Q2`): `128.06` (+28.1% vs 2019, `estimate: true`, `coverage: partial/urban_only`). `housing_squeeze_index_2019` (`100 × 121.12 / 134.94`) = `89.75` (2024, `comparable: false`, `estimate: true`, `survey_break`).
- **Home-loan rate:** [Reserve Bank of India](https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080), *Lending and Deposit Rates of Scheduled Commercial Banks*, Table 9 (`Sector-wise Fresh WALR`, Housing column; **hand-saved monthly workbook** `data/manual/rbi_lending_rates_2026-11.xlsx`, `pipeline/sources/home_rates.py`). Starts **April 2020** (`7.89%`, domestic banks only Apr 2020–Apr 2021) -> **October 2026: `7.72%`** (`provisional: true`). **No 2019 rate exists**, so India has **no `payment_index_2019` and no `payment_squeeze_index_2019`**.
- **City house prices (RESIDEX switched off):** [National Housing Bank RESIDEX](https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024) (`nhb_residex` in `pipeline/adapters/india.py`) is **disabled by default behind `ENABLE_NHB_RESIDEX`** because the RESIDEX site disclaimer asks for prior written permission. Even when enabled, the 2024–25 base starts in April 2025 with no 2019 link. `home_cities.csv` and `home_places.csv` list 50 cities with GeoNames coordinates (`cities15000`, CC BY 4.0) with no prices.
- **Lending rules, stamp duty & savings returns (`home_rules.csv`, `india_stamp_duty.csv`, `savings_returns.csv`):**
  - RBI loan-to-value caps (90% ≤ Rs 30 lakh, 80% Rs 30–75 lakh, 75% > Rs 75 lakh; checked against secondary sources per `docs/comparability/home.md`), 20-year loan assumption, 50% net payment cap assumption, floating rate (`fix_years=0`), 4% price/rent growth assumption, 1% upkeep, 2% selling cost.
  - Stamp duty and registration fees across 21 states (49 rows in `data/clean/india_stamp_duty.csv` from `data/manual/india_stamp_duty.json`): **24 of 49 rows are `estimate=1`** (official state portals unreachable or missing). Applies to a man buying a resale home.
  - Savings returns: 8.25% EPFO (2025–26, mostly bonds, not a share fund) and 5.82% RBI new term deposits (October 2026).
- **"Can I buy?" (`/getting-paid/#can-i-buy`):** Included in `public/data/home-affordability.json` with **`coverage.state: "pending_permission"`** (`awaiting_publisher_permission`, source `NHB`). `src/components/CanIBuy.tsx` lets a reader enter home price and rent manually, starting from Rs 28,808/month pay, RBI's 7.72% loan rate, new-regime tax bands, and state stamp duty. (Note: `docs/sources.md` uses older wording stating India is not offered while NHB is off; live JSON and `CanIBuy.tsx` render it in manual-price mode.)
- **Why these sources were chosen:** RBI DBIE city HPI requires session tokens and encrypted requests, PDFs sit behind browser checks, and data.gov.in lists no RESIDEX dataset (`pipeline/sources/india_property.py`). RBI Table 9 Excel downloads also hit a browser check, requiring manual saving into `data/manual/`.

### 6. Tax & take-home pay / data-only steps

- **Tax & take-home pay (`pipeline/sources/india_tax.py`, `data/clean/home_tax_bands.csv`):** New regime for salaried employees, income year **2025–26** (unchanged for 2026–27 per Finance Bill 2026 memorandum): Rs 75,000 standard deduction, zero tax up to Rs 12 lakh taxable income (with marginal relief), 7 tax bands (0% to 30% above Rs 24 lakh), 3 surcharge tiers (10%/15%/25% above Rs 50 lakh / 1 crore / 2 crore), and 4% health & education cess. Excludes provident fund and state profession taxes. Maintained by hand from the [Income Tax Department](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1).
- **Step 2 (`public/data/getting-a-real-job.json`, data-only):**
  - No 25–34 over-qualification series exists openly (needs free MoSPI microdata login; [steps](../v2/india.md#survey-files-to-download-locally)).
  - All ages (15+) graduates in non-degree jobs (`ISCO 4–9`): ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A`, 42.1 per 100 (20,493,197) in 2019 -> 48.6 per 100 (32,864,509) in 2024 -> 49.1 per 100 (34,736,221) in 2025.
  - Graduates aged 25–34 unemployed (% of labour force): ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A`, 17.5 per 100 (2019) -> 14.5 per 100 (2024) -> 15.2 per 100 (2025).
- **Step 4 (`public/data/getting-a-life.json`, data-only):** 0 series. UN Demographic Yearbook table 327 has 0 rows for India, `censusindia.gov.in` refused connections, DHS API has no indicator, and OECD HM1.4 excludes India ([routes tested](../comparability/step4_life.md)).

## How fresh it is

The automated refresh (`.github/workflows/refresh-data.yml`, Mondays at 06:17 UTC) updates API sources and opens a pull request only when all checks pass (never pushing to `main`). Several India inputs require manual updates (`data/refresh_schedule.json`).

| Figure | Publisher release cadence | Updated by | Latest period & why it stops |
|---|---|---|---|
| Jobs, degrees & pay (`ilostat`) | Yearly | Weekly automated refresh | 2025 (2019-based jobless, NEET & pay stop at **2024**) |
| PLFS quarterly bulletin, 15–29 (`mospi_plfs`) | Quarterly (~6 weeks lag) | Hand-saved (`data/manual/india_plfs_quarter.json`) | July to September 2026 (`2026-Q3`) |
| Consumer prices, base 2024 (`mospi_cpi`) | Monthly | Weekly automated refresh | November 2026 in manifest (`2026-Q3` rolling window) |
| Urban housing CPI proxy, base 2012 (`mospi_cpi`) | Ended | Weekly automated refresh | December 2025 (base 2012 discontinued) |
| House prices (`bis_rpp`) | Quarterly | Weekly automated refresh | April to June 2026 (`2026-Q2`) |
| Home-loan rate (`rbi_walr`) | Monthly | Hand-saved (`data/manual/rbi_lending_rates_*.xlsx`) | October 2026 (provisional; site blocks scripts) |
| Second pay count (`price_checks.json`) | Yearly | Hand-saved (`data/manual/price_checks.json`) | 2023–24 (Economic Survey 2024–25) |
| Income tax bands (`india_income_tax`) | Yearly (Union Budget) | Hand-edited (`pipeline/sources/india_tax.py`) | 2025–26 (confirmed unchanged for 2026–27) |
| Stamp duty & registration (`india_stamp_duty`) | When states change rates | Hand-saved (`data/manual/india_stamp_duty.json`) | 21 states; checked Dec 2026 (24/49 rows estimated) |
| NHB RESIDEX city prices (`nhb_residex`) | Quarterly | Switched off (`ENABLE_NHB_RESIDEX=0`) | Not built pending written permission |

**Hand-saved inputs:** RBI Table 9 Excel file monthly, PLFS quarterly bulletin PDF figures quarterly, Economic Survey second pay count and Union Budget tax bands yearly, and stamp duty, lending rules, and CPI basket notes annually.

## Methodological caveats, flags & coverage limits

- **January 2025 PLFS survey break (unspliced):** MoSPI redesigned PLFS in January 2025 and warns 2025 may not be strictly comparable with earlier years. Jobs, NEET, and 25–34 pay comparisons with 2019 stop at **2024**; 2025 rows in CSVs carry `comparable=0` and `break_in_series=1`. **Known gap:** Step 2 graduate rows (`EMP_TEMP_SEX_OCU_EDU_NB_A` and `UNE_DEAP_SEX_AGE_EDU_RT_A`) still show 2025 without the 2025 break warning — read 2024 for pre-break comparisons.
- **Standalone quarterly jobless measure:** QB-31 (`63.0 per 1,000`) covers ages 15–29 on current weekly status, not 15–24 or 25–34 ILO definitions, and is never set against 2019.
- **Survey population undercount:** PLFS 15–24 survey population (210 million in 2019) is well below UN population estimates (257 million); ratios per 1,000 are safer than head counts (`docs/comparability/step1_job.md`).
- **Dual pay-count disagreement & missing self-employed:** ILOSTAT pay leaves out the self-employed (~half of Indian workers) and edges +1.7% above prices to 2024, whereas the Economic Survey finds salaried men's pay fell 6.4% after prices (2017–18 to 2023–24). India is `comparable: false` on pay and housing-to-pay.
- **Urban-only housing CPI proxy (no rent squeeze):** Base 2012 Housing excludes rural areas and includes non-rent items; base 2024 COICOP 04.1 actual rentals start in January 2025 with no official back-link.
- **City-only BIS house prices (10 -> 18 cities):** Spliced break in 2022 (`coverage: partial/urban_only`, `estimate=1`).
- **Manual RBI loan rate & no 2019 baseline:** Starts April 2020 (domestic banks only to April 2021), flagged `provisional=1`, and excludes housing finance companies. No 2019 rate means no payment index or payment squeeze.
- **NHB RESIDEX switched off:** Off behind `ENABLE_NHB_RESIDEX` pending written permission; even when on, starts April 2025 with no 2019 link.
- **Estimated stamp-duty rows & rules:** 24 of 49 `india_stamp_duty.csv` rows carry `estimate=1` (state sites unreachable or missing); RBI LTV caps were checked against secondary sources only (`docs/comparability/home.md`).
- **IMF grade B & basket age:** Basket dated from 2011–12 until February 2026; CPI excludes rural housing, buying a home, loan interest, and health insurance.
- **Optional MoSPI microdata login:** State-level 25–34 pay and urban rents require a free login and manual downloads on MoSPI's portal; see [survey files to download locally](../v2/india.md#survey-files-to-download-locally).
- **Coverage exclusions:** No long-term jobless, no open jobs, no Step 2 ages 25–34 over-qualification, no Step 4 living with parents, and no sourced city rents or city home prices in "Can I buy?".

## How to check it yourself

Run from the repository root (Python 3.13, Node v24.22.1):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and published JSON match
.venv/bin/python -m pytest tests/pipeline/test_india.py tests/pipeline/test_microdata.py
```

Inspect India's rows directly (`IND` is the ISO3 code in the data):

```sh
awk -F, '$1=="IND" && ($3==2019 || $3>=2024)' data/clean/comparable_step3_paid.csv
awk -F, '$1=="IND" && ($3==2019 || $3>=2024)' data/clean/comparable_step1_job.csv
awk -F, '$1=="IND" && ($3==2019 || $3>=2024)' data/clean/comparable_step2_real_job.csv
grep '^IND,India,2024,' data/clean/jobless.csv
grep '^IND,' data/clean/pay_checks.csv
grep '^IND,' data/clean/mortgage_rates.csv | tail -2
grep '^IND,' data/clean/home_rules.csv
grep '^IND,' data/clean/home_tax_bands.csv
grep '^IND,' data/clean/india_stamp_duty.csv
```

To add a manually downloaded India file (RBI workbook or MoSPI survey text files): `npm run refresh:local -- --add FILE`. To refresh all countries: `npm run refresh-data`. Licences are recorded in `data/manual/source_licences.json`.

**Publisher pages:** [ILOSTAT](https://ilostat.ilo.org/data/) · [MoSPI](https://www.mospi.gov.in/) · [MoSPI CPI portal](https://esankhyiki.mospi.gov.in/macroindicators?product=cpi) · [Economic Survey 2024–25](https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/eschapter/echap12.pdf) · [BIS house prices](https://data.bis.org/topics/RPP) · [RBI Table 9 press release](https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080) · [Income Tax Department](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1) · [NHB RESIDEX](https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024) · [GeoNames](https://www.geonames.org/)

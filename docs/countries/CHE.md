# Switzerland (CHE)

*Figures as of data built on 27 December 2026. Each is compared with Switzerland's own 2019, in Swiss francs (CHF).*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in Switzerland, about 61 had no job and were actively looking for work in the year to September 2026, up from 53 out of every 1,000 in 2019 (about 55,000 people, up from 47,000). Two official pay counts for workers of all ages disagree on whether pay beat prices: average yearly pay per full-time job bought about 4% more in 2025 than in 2019, while the Federal Statistical Office's fixed-mix real pay index bought less than 1% more (about 0.6%) in 2025 than in 2019. National house prices rose about 29% between 2019 and the year to September 2026, and for a 30-year loan on a typical home the estimated monthly payment took about 22% more of an average full-time pay packet in 2025 than in 2019; Switzerland is included in the "Can I buy?" calculator for Zurich and Geneva.

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    ILO["ILOSTAT SLFS BA:253 jobless EAR_EHRA EAR_EHRM edu"]
    EST["Eurostat edat_lfse_20 lfsi_neet_q jvs_q_r21 lfsa_eoqgan lfsa_egaed ilc_lvho07a ilc_lvps08 demo_pjangroup"]
    OECDW["OECD DSD_EARNINGS AV_AN_WAGE and AGE_WAGE_GAP"]
    OECDP["OECD DSD_PRICES COICOP 2018 _T and CP041"]
    FSO["Swiss FSO real pay 2026-0493 px-x-0304010000_205 rents T 09.03.03.67"]
    BIS["BIS WS_SPP Q.N.628 Swiss FSO"]
    SNB["SNB zikrepro 10y mortgage and D1_5_2 deposit non-commercial"]
    CITY["Zurich od5157 and Geneva OCSTAT T 05.05.1.4.04"]
    ESTV["ESTV tax calculator 2026 and 2023 fund estimate"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["sources ilostat.py eurostat_youth.py job_openings.py via harmonise step1_job.py"]
    P2["sources eurostat_overqual.py ilostat_edu.py via harmonise step2_real_job.py"]
    P3["sources oecd_wages.py oecd_cpi.py oecd_earnings.py ilostat.py bis_rpp.py mortgage_rates.py eurostat_overburden.py via harmonise step3_paid.py and payment.py"]
    PC["pipeline price_checks.py with data manual price_checks.json"]
    P4["sources eurostat.py via harmonise step4_life.py"]
    PH["sources home_rates.py home_prices.py home_rents.py youth_pay.py take_home.py savings_returns.py geonames.py via pipeline home.py"]
    C1["data clean comparable_step1_job.csv jobless.csv long_jobless.csv neet.csv"]
    C2["data clean comparable_step2_real_job.csv"]
    C3["data clean comparable_step3_paid.csv pay.csv pay_checks.csv mortgage_rates.csv inflation_counts.csv inflation_methods.csv"]
    C4["data clean comparable_step4_life.csv living_with_parents.csv"]
    CH["data clean home_rates.csv home_prices.csv home_rents.csv home_pay.csv home_take_home.csv home_rules.csv savings_returns.csv youth_pay_annual.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["public data getting-a-job.json to Jobs /"]
    J2["public data getting-a-real-job.json data only"]
    J3["public data getting-paid.json and price-checks.json to Pay Inflation Rent Buying /getting-paid/"]
    J4["public data getting-a-life.json data only"]
    JH["public data home-affordability.json to Can I buy /getting-paid/#can-i-buy Zurich and Geneva"]
  end

  ILO --> P1
  EST --> P1
  P1 --> C1 --> J1

  EST --> P2
  ILO --> P2
  P2 --> C2 --> J2

  OECDW --> P3
  OECDP --> P3
  ILO --> P3
  BIS --> P3
  SNB --> P3
  EST --> P3
  FSO --> PC
  P3 --> C3 --> J3
  PC --> C3

  EST --> P4
  P4 --> C4 --> J4

  SNB --> PH
  CITY --> PH
  FSO --> PH
  ESTV --> PH
  PH --> CH --> JH
```

## Metric-by-metric methodology & source rationale

"Year to September 2026" means the unweighted average of the four consecutive quarters ending with 2026-Q3; "2019" means the 2019 annual average.

### 1. Jobs

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Looking for work (15–24) | ILOSTAT (`rplumber.ilo.org`), Swiss LFS `BA:253`: `UNE_TUNE_SEX_AGE_NB_A` / `_Q` and `POP_XWAP_SEX_AGE_NB_A` / `_Q` | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step1_job.py`; thousands → people, divided by same-survey population × 1,000 | 53.2 per 1,000 (47,187 people) | 60.9 per 1,000 (55,341 people) |
| Looking for work (25–34) | Same ILOSTAT / Swiss LFS `BA:253` series | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | Same module & transformation on ages 25–34 | 42.4 per 1,000 (49,128 people) | 53.4 per 1,000 (63,199 people) |
| Looking for 12 months or more (15–24) | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`BA:253`) | 2000–2025; annual only (small quarterly samples) | Same module; divided by same-survey population × 1,000 | 11.06 per 1,000 (9,807 people) | 2025: 9.79 per 1,000 (8,844 people) |
| Not in employment, education or training (15–24) | 2019–2025: Eurostat `edat_lfse_20`; latest: Eurostat `lfsi_neet_q` | 2000–`2026-Q3`; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/eurostat_youth.py`, `pipeline/harmonise/step1_job.py`; percent × 10 to per 1,000 | 62.0 per 1,000 | `2026-Q3`: 91.8 per 1,000 (2025: 86.0) |
| Open jobs & seekers per 100 openings (all ages) | Eurostat `jvs_q_r21` (NACE B–T, NSA, from Swiss Job Statistics) and ILOSTAT `UNE_TUNE_SEX_AGE_NB_Q` (15+) | 2015–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/job_openings.py`, `pipeline/harmonise/step1_job.py`; `100 × jobless_all ÷ openings` | 82,690 openings; 262 seekers per 100 (216,280 seeking) | `2026-Q3`: 95,860 openings; 277 seekers per 100 (265,373 seeking) |

- **Why these sources were chosen over alternatives:**
  - ILOSTAT `BA:253` gives permanent-resident survey counts on the ILO definition rather than registered jobseekers at SECO.
  - Eurostat `edat_lfse_20` / `lfsi_neet_q` replaces ILOSTAT NEET because the ILO series went the opposite way (77 → 70 per 1,000 in 2019–2025) while Eurostat (62 → 86 per 1,000) matched Switzerland's own statistics office (`docs/comparability/step1_job.md`). Because 2019 quarters in `lfsi_neet_q` stay within 2% of 2019 `edat_lfse_20`, the 2019 annual value is kept.
  - Long-term joblessness remains annual because the Swiss sample is only ~9,000 people and quarterly cells are marked unreliable (`docs/comparability/step1_job.md`).

### 2. Pay

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Primary pay (nominal & real index, all ages) | OECD `DSD_EARNINGS@AV_AN_WAGE` (gross mean annual wage per FTE employee, CHF, current prices), deflated by OECD monthly CPI (`_T`) | 2019–2025; annual | `pipeline/sources/oecd_wages.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=0`) | Nominal 100.0; Real 100.0 | 2025: Nominal 110.26 (+10.3%); Real 103.87 (+3.9%) |
| Second pay check | Swiss FSO real pay index, fixed mix of jobs (`news/de/2026-0493`, hand-entered in `data/manual/price_checks.json`) | 2019–2025; annual | `pipeline/price_checks.py`, `data/clean/pay_checks.csv` (`after_inflation=1`) | 319 points (index 100.0) | 2025: 321 points; Real 100.63 (+0.6%) |
| Young pay under 30 (used as "Can I buy?" starting pay) | Swiss FSO Earnings Structure Survey (`px-x-0304010000_205`, median gross monthly pay, full-time equivalent) | 2018, 2020, 2022, 2024; biennial | `pipeline/sources/youth_pay.py` (`bfs_lse`), `data/clean/youth_pay_annual.csv`, `data/clean/home_pay.csv` (×12) | No 2019 (2018: CHF 5,158/mo) | 2024: CHF 5,570/mo (CHF 66,840/yr) |
| Young hourly pay vs older (15–24 vs 25+) | ILOSTAT `EAR_EHRA_SEX_AGE_NB_A` (includes apprentices) | 2000–2025; annual | `pipeline/sources/ilostat.py`, `data/clean/pay.csv` (`comparable=1`) | CHF 20.47 vs CHF 46.61/hr (43.9¢ per CHF 1) | 2025: CHF 22.20 (CHF 20.91 in 2019 prices) vs CHF 51.41/hr (43.2¢ per CHF 1) |
| Youth median hourly pay index (15–24) | ILOSTAT `EAR_EHRM_SEX_AGE_NB_A` | 2019–2025; annual | `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | 100.0 | 2025: 112.74 |
| Full-time youth wage ratio (15–24 vs 25–54) | OECD `DSD_EARNINGS@AGE_WAGE_GAP` (`Y_PA_WP`, mean) | 2000–2024; annual | `pipeline/sources/oecd_earnings.py`; `100 − gap` (`comparable=1`) | No 2019 (2018: 61.0¢ per CHF 1) | 2024: 61.4¢ per CHF 1 |

- **Agreement under `src/lib/verdict.ts` (±1% rule):** The two official pay counts **disagree** (`disagree=true`, `status="split"` on Pay and Rent):
  - **Pay:** Primary OECD real pay is `103.87` (`up`, >1% above 100) while FSO real pay index is `100.63` (`same`, within ±1%); difference `3.24` index points (>2).
  - **Rent-to-pay:** Primary `100.47` (`same`) vs second count implied `103.71` (`up`); difference `3.24` points (>2).
  - **Loan payment-to-pay:** Primary `122.49` (`up`) vs second count implied `126.43` (`up`); both agree (`disagree=false`).
  - Because primary pay covers all ages (`comparable=0`), Switzerland is excluded from cross-country headline counts on Pay, Rent squeeze, and Buying squeeze.
- **Why these sources were chosen over alternatives:**
  - ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` (`BA:253`, 25–34) covers 2019–2025, but crosses the 2021 LFS break, so `_pay_levels` falls back to OECD `AV_AN_WAGE` (`docs/comparability/step3_paid.md`).
  - The FSO quarterly nominal-wage estimate (`dam-api.bfs.admin.ch/hub/api/dam/assets/37022934/master`) was tested on 26 December 2026 and rejected because it publishes year-to-date year-on-year changes only, with gaps in 2020-Q1, 2020-Q2, and later quarters (`docs/sources.md`).
  - FSO Earnings Structure Survey (`bfs_lse`) is biennial with no 2019 figure, so it serves as the "Can I buy?" starting pay only.

### 3. Inflation

- **Official agency & dataset:** OECD monthly national CPI (`OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0`, `_T`, methodology `N`), carrying FSO's national CPI.
- **Period, frequency & window:** Monthly from 2018; 2019 = `100.0`; 2025 = `106.15` (+6.2%); 4-quarter mean ending `2026-Q3` = `106.54` (+6.5%).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`NEW_FLOW`), `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Owner-occupied housing, IMF mark & `inflation_counts`:** `own_home = as_if_rented`. IMF Article IV mark for Prices: **`A`** (September 2026, page 94, [report PDF](https://www.imf.org/-/media/files/publications/cr/2026/english/1cheea2026001.pdf)). `data/clean/inflation_counts.csv` records as **counted**: rent, imputed rent for owners' homes (moving with rents), and supplementary hospital insurance (partial). Recorded as **left out**: buying a home, home-loan interest, and compulsory basic health insurance (`obligatorische Krankenpflegeversicherung`).
- **Why this source was chosen over alternatives:** Monthly OECD CPI enables consistent 4-quarter windowing (`pipeline/sources/oecd_cpi.py`); World Bank annual CPI (`data/clean/cpi.csv`) does not.

### 4. Rent

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| National rent index | OECD `DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL` `CP041` (actual rentals, all tenants) | 2019–`2026-Q3`; monthly, 4-quarter mean | `pipeline/sources/oecd_cpi.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | 100.0 | 2025: 110.78; `2026-Q3`: 111.75 (+11.8%) |
| Rent-to-pay squeeze | `rent_index_2019` ÷ OECD `AV_AN_WAGE` nominal pay index | 2019–2025; matched annual window | `pipeline/harmonise/step3_paid.py` (`pay_index=110.26`, `cost_index=110.78`, `comparable=0`, `estimate=1`) | 100.0 | 2025: 100.47 (+0.5%) |
| City rents (for "Can I buy?") | FSO table `T 09.03.03.67` (`asset/36398555`, 3-room flat, tenant < 2 years, net rent) | 2024; annual | `pipeline/sources/home_rents.py` (`bfs_rents`), `data/clean/home_rents.csv` (75 m² assumed in calculator) | Not in table | 2024: Zurich CHF 2,125/mo; Geneva CHF 1,781/mo |
| Housing cost overburden (20–29) | Eurostat `ilc_lvho07a` (EU-SILC) | 2009–2024; annual | `pipeline/sources/eurostat_overburden.py` (`comparable=1`) | 14.2 per 100 | 2024: 15.1 per 100 |

- **Why these sources were chosen over alternatives:** FSO `T 09.03.03.67` captures tenants of under two years because older sitting leases are much cheaper (`pipeline/sources/home_rents.py`). No alternative Swiss city rent-level source comparison is recorded in the repository.

### 5. Home prices, mortgages & "Can I buy?"

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| National house price index | BIS `WS_SPP`, key `Q.CH.N.628` (nominal, all dwellings, quality-adjusted, loan-financed purchases, FSO) | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/bis_rpp.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | 2025: 125.30; `2026-Q3`: 129.25 (+29.3%) |
| Home price to pay | `house_price_index_2019` ÷ OECD `AV_AN_WAGE` nominal pay index | 2019–2025; matched annual window | `pipeline/harmonise/step3_paid.py` (`pay_index=110.26`, `cost_index=125.30`, `comparable=0`, `estimate=1`) | 100.0 | 2025: 113.64 (+13.6%) |
| Home-loan rate | Swiss National Bank cube `zikrepro` (`dimSel=D0(M),D1(10)`, published 10-year fixed rate, mean of banks) | Jan 2019–Oct 2026; monthly | `pipeline/sources/home_rates.py`, `pipeline/sources/mortgage_rates.py`, `data/clean/home_rates.csv`, `mortgage_rates.csv` (`comparable=0`) | 1.34% (2019 mean) | 2025: 1.88%; `2026-Q3`: 1.97%; Oct 2026: 2.09% |
| Monthly loan payment index | `house_price_index_2019` × 30-year annuity factor at `snb_rates` | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/payment.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | 2025: 135.05; `2026-Q3`: 141.01 (+41.0%) |
| Loan payment to pay | `payment_index_2019` ÷ OECD `AV_AN_WAGE` nominal pay index | 2019–2025; matched annual window | `pipeline/harmonise/step3_paid.py` (`pay_index=110.26`, `cost_index=135.05`, `comparable=0`, `estimate=1`) | 100.0 | 2025: 122.49 (+22.5%) |
| **"Can I buy?" city prices (Zurich & Geneva)** | Statistik Stadt Zürich `od5157` (`BAU515OD5157.csv`, `RaumLang="Ganze Stadt"`) and Geneva OCSTAT `T 05.05.1.4.04` (open-market flats, price-controlled left out) | 2019–2025; annual | `pipeline/sources/home_prices.py`, `pipeline/home.py`, `data/clean/home_prices.csv` | Zurich: CHF 12,622/m² (448 sales); Geneva: CHF 11,102/m² (343 sales) | 2025: Zurich CHF 17,646/m² (720 sales); Geneva CHF 13,446/m² (380 sales) |
| Savings returns (rent-or-buy) | Fund: ESTV 2023 report (`estv_return_estimate`); Deposit: SNB `zikrepro` `D1_5_2` (2-year term deposit) | Fund: 2023; Deposit: Oct 2026 | `pipeline/sources/savings_returns.py`, `data/clean/savings_returns.csv` | — | Fund: 5.0%; Deposit: 0.52% |

- **"Can I buy?" is INCLUDED for Switzerland (Zurich and Geneva).** Lending rules (`data/clean/home_rules.csv`, checked December 2026):
  - **Minimum regulatory rules (`estimate=0`):** at least 10% own cash not from a workplace pension, and amortisation to two-thirds of bank-accepted value within 15 years (Swiss Bankers Association minimum requirements, recognised by FINMA); property transfer tax 0% in Zurich (since 2005) and 3% in Geneva (`LDE art. 33`, Casatax rebate not modelled); 10-year fixed-rate assumption.
  - **Usual bank practice & estimates (`estimate=1`):** 20% deposit (80% LTV); housing costs ≤ 33.3% of gross pay tested at 5% interest plus 1% upkeep (Federal Office for Housing guidance); notary and registry fees ~0.5%; seller agent fee 3%; price/rent growth 1% (under-2% SNB inflation goal).
- **Why these sources were chosen over alternatives:**
  - **City prices:** FSO publishes an index only; Basel, Bern, and Lucerne were excluded because the only city-wide prices found sat in a private report (HoMPA) without free reuse terms, and Basel-Stadt open data lacks a city total (`pipeline/sources/home_prices.py`). Listing portals quote asking prices, not sales.
  - **Savings fund return:** No official forward-looking Swiss share-return assumption was found in BSV projections or compenswiss, so ESTV's 2023 investment-fund estimate (5.0%) is used; the Jordà–Schularick–Taylor series was not used because CC BY-NC-SA 4.0 requires share-alike on adaptations (`pipeline/sources/savings_returns.py`).

### 6. Tax & take-home pay and data-only steps

- **Tax & take-home pay (`data/clean/home_take_home.csv`, `public/data/home-affordability.json`):** Single person, no children, no church tax, tax year 2026, fetched via `pipeline/sources/take_home.py` (`refresh_che()`) from the Swiss Federal Tax Administration calculator (`swisstaxcalculator.estv.admin.ch`) and stored in `data/manual/che_estv_take_home.json` (`ZH`, `GE`, and `""` defaulting to Zurich). Income taxes plus old-age (`AIO`, 5.3%) and unemployment (`ALV`, 1.1%) contributions are deducted; occupational pension, non-work accident insurance, and compulsory health insurance are not deducted. Sample points: CHF 50,000 → ZH **43,507**, GE **42,913**; CHF 70,000 → ZH **59,183**, GE **57,205**; CHF 90,000 → ZH **74,351**, GE **71,194**. Values between saved points are linearly interpolated (within 0.2%). OECD Taxing Wages has only three pay levels, so it is used only as a cross-check (`pipeline/sources/take_home.py`, `docs/v2/tax.md`).
- **Data-only — Step 2 (`public/data/getting-a-real-job.json`, `data/clean/comparable_step2_real_job.csv`):**
  - *Graduates 25–34 in ISCO 4–9:* Eurostat `lfsa_eoqgan` × `lfsa_egaed` (`comparable=1`; head count `estimate=1`). `2019`: **19.1 per 100** (105,203) → `2025`: **15.7 per 100** (84,042).
  - *Graduates all ages (15+) in ISCO 4–9:* ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A` (`comparable=1`). `2019`: **20.1 per 100** (400,542) → `2025`: **17.0 per 100** (361,085).
  - *Graduate unemployment rate (25–34, ISCED 5–8):* ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A` (`comparable=1`). `2019`: **4.0 per 100** → `2025`: **4.1 per 100**.
- **Data-only — Step 4 (`public/data/getting-a-life.json`, `data/clean/comparable_step4_life.csv`):**
  - *Adults living with parents:* Eurostat EU-SILC `ilc_lvps08` × `demo_pjangroup` (`comparable=1`; head count `estimate=1`). Ages 25–34: `2019`: **14.5 per 100** (170,488) → `2024`: **19.9 per 100** (239,590). Ages 18–24: `2019`: **83.0 per 100** → `2024`: **83.8 per 100**.

## How fresh it is

The automated workflow (`.github/workflows/refresh-data.yml`) runs **every Monday at 06:17 UTC** without API keys and opens a pull request only when every check passes. Release cadences from `data/refresh_schedule.json`:

| Figure | Publisher release cadence | Updated by | Latest period & stop reason |
|---|---|---|---|
| Consumer prices & national rent (`oecd_cpi`) | Monthly | Automated Monday refresh | `2026-Q3`: whole quarters only |
| Home-loan rate & savings deposit (`snb_rates`, `snb_deposit_rates`) | Monthly | Automated Monday refresh | Oct 2026: newest published |
| Jobless, NEET, open jobs | Quarterly | Automated Monday refresh | `2026-Q3`: newest published |
| House prices (`bis_rpp`) | Quarterly | Automated Monday refresh (bulk zip fallback) | `2026-Q3`: newest published |
| Long-term jobless (15–24), graduates, `oecd_wages` | Yearly | Automated Monday refresh | 2025: newest published (long-term quarters unreliable) |
| Living with parents & overburden | Yearly | Automated Monday refresh | 2024: newest published |
| Young pay (`bfs_lse`) | Biennial | Automated Monday refresh | 2024: newest published |
| City house prices (`zurich_sales`, `geneva_ocstat`) | Yearly | Automated Monday refresh | 2025: newest published |
| FSO real pay index (`price_checks.json`) | Yearly | Hand-saved file | 2025; check yearly |
| City rents (`bfs_rents`, fixed edition URL) | Yearly | Manual link update in `pipeline/sources/home_rents.py` | 2024: edition-specific URL |
| Take-home pay (`che_estv_take_home.json`), fund return (`savings_assumptions.json`), rules (`home.py`) | Annual / when changed | Hand-saved files (review Jan each year) | Tax year 2026; fund 2023; rules checked Dec 2026 |

On 26 December 2026, Geneva's OCSTAT workbook could not be fetched because the canton temporarily switched off some web pages from 23 December 2026 to 4 January 2027 ([official notice](https://www.ge.ch/document/communique-hebdomadaire-du-conseil-etat-du-23-decembre-2026)); `home_prices.py` keeps the last saved prices (and while Geneva fails, a newer Zurich price is not picked up either).

## Methodological caveats, flags & coverage limits

- **SNB non-commercial licence restriction:** Both `snb_rates` (`zikrepro`) and `snb_deposit_rates` (`zikrepro` `D1_5_2`) carry licence status **`non_commercial`** in `data/manual/source_licences.json`: use is permitted for non-commercial purposes only, with reference to the Swiss National Bank.
- **Pay covers all ages (`comparable=0`) and two official counts disagree:** `nominal_pay_index_2019`, `real_pay_index_2019`, `rent_squeeze_index_2019`, `housing_squeeze_index_2019`, and `payment_squeeze_index_2019` are excluded from cross-country headline counts, and Pay/Rent show `split` under `src/lib/verdict.ts` (`103.87` vs `100.63` on Pay).
- **No `provisional=1` flags** appear on Switzerland's current rows.
- **Estimate flags (`estimate=1`):** `house_price_index_2019`, `payment_index_2019`, `housing_squeeze_index_2019`, `payment_squeeze_index_2019`, `rent_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, `with_parents_people`, and `youth_hourly_pay_ppp`.
- **Survey breaks (`break_in_series=1`, spliced/kept):** Swiss LFS changed in 2003, 2010, and **2021** (affecting `jobless_*`, `long_jobless_*`, `neet_per_1000`, `seekers_per_100_openings`, `grads_*`, and `young_grad_jobless_per_100`; Eurostat `ilc_lvps08` also broke in 2014).
- **Small samples & special definitions:** Long-term joblessness is ~8,800 people (noisy year to year). Youth hourly pay includes apprentices on low pay. Compulsory basic health insurance is excluded from both CPI and take-home tax deductions. Published SNB mortgage rates may exceed negotiated borrower rates. Transfer-tax rules for Geneva (3%) and Zurich (0%) were checked against secondary sources only (`docs/comparability/home.md`).
- **City coverage limit:** "Can I buy?" covers Zurich and Geneva only; Basel, Bern, Lucerne, Lausanne, and St. Gallen have no openly reusable city price in the pipeline.
- **Other licences (`data/manual/source_licences.json`):** `zurich_sales`, `bfs_lse`, `bfs_rents`, `cpi_che`, `eurostat*`, `oecd*`, `ilostat`, and `bis_rpp` are open with attribution; `geneva_ocstat` is open under Geneva law `rsGE B 4 40 art. 21`; `estv_tax_calculator`, `estv_return_estimate`, `bwo_rules`, `pay_che`, and `imf_che` are `quoted_with_credit` (note `estv_tax_calculator` uses the web calculator's undocumented JSON service).

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and public JSONs match
.venv/bin/python -m pytest tests/pipeline/test_home.py tests/pipeline/test_take_home.py \
  tests/pipeline/test_youth_pay.py tests/pipeline/test_mortgage_rates.py tests/pipeline/test_source_fallbacks.py
```

Inspect Switzerland's rows (`CHE`):

```sh
awk -F, '$1=="CHE" && $4=="real_pay_index_2019"' data/clean/comparable_step3_paid.csv | tail -2
awk -F, '$1=="CHE" && $4=="jobless_per_1000"' data/clean/comparable_step1_job.csv | tail -2
awk -F, '$1=="CHE" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="CHE" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2
grep '^CHE,' data/clean/pay_checks.csv
grep '^CHE,' data/clean/mortgage_rates.csv | tail -2
grep -h '^CHE,' data/clean/youth_pay_annual.csv data/clean/home_prices.csv data/clean/home_rents.csv
grep '^CHE,' data/clean/home_rules.csv
grep '^CHE,ZH,' data/clean/home_take_home.csv
grep '^CHE,' data/clean/savings_returns.csv
```

To re-query the ESTV calculator (rewrites `data/manual/che_estv_take_home.json`): `.venv/bin/python -c 'from pipeline.sources.take_home import refresh_che; refresh_che()'`. Full rebuild (~0.9 GB first run): `npm run data`, then `git diff -- data/clean | grep -E '^[+-]CHE,'`.

**Direct publisher links:**
[ILOSTAT](https://ilostat.ilo.org/data/) ·
[Eurostat database](https://ec.europa.eu/eurostat/data/database) ·
[Eurostat `jvs_q_r21`](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) ·
[Eurostat `lfsa_eoqgan`](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan) ·
[OECD `AV_AN_WAGE`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE) ·
[OECD `DSD_PRICES`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) ·
[FSO real pay release](https://www.bfs.admin.ch/news/de/2026-0493) ·
[FSO Earnings Structure Survey](https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0304010000_205/) ·
[FSO city rents](https://statistik.admin.ch/de/asset/36398555) ·
[BIS `WS_SPP`](https://data.bis.org/topics/RPP) ·
[SNB `zikrepro`](https://data.snb.ch/en/topics/ziredev/cube/zikrepro) ·
[Zurich `od5157`](https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157) ·
[Geneva OCSTAT](https://statistique.ge.ch/domaines/05/05_05/tableaux.asp) ·
[ESTV tax calculator](https://swisstaxcalculator.estv.admin.ch/)

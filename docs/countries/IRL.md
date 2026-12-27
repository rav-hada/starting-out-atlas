# Ireland (IRL)

*Figures as of data built on 27 December 2026. Each is compared with Ireland's own 2019, in euros (EUR).*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in Ireland, about 59 had no job and were actively looking for work in the year to September 2026, virtually unchanged from 59 out of every 1,000 in 2019 (about 41,800 people, up from 36,300 as the age group grew). Average hourly pay for workers of all ages bought about 5% more in the year to September 2026 than in 2019 (provisional), and yearly pay per full-time job bought about 3% more in 2025 than in 2019. Rents rose faster than all-age hourly pay, and national house prices rose about 53% since 2019 so the estimated monthly payment on a 30-year loan for a typical home took about 25% more of an hourly pay packet in the year to September 2026 than in 2019 (provisional).

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    ILO["ILOSTAT CSO LFS BA:772 and edu series"]
    EST["Eurostat edat_lfse_20 lfsi_neet_q jvs_q_r21 lfsa_eoqgan lfsa_egaed lc_lci_r2_q prc_hicp_minr earn_ses ilc_lvho07a ilc_lvps08 demo_pjangroup"]
    OECDP["OECD DSD_PRICES COICOP 2018 _T monthly CPI"]
    OECDW["OECD DSD_EARNINGS AV_AN_WAGE and AGE_WAGE_GAP"]
    BIS["BIS WS_SPP Q.N.628 CSO Ireland"]
    ECB["ECB MIR.M.IE.B.A2C.A.R.A.2250.EUR.N"]
    META["CSO CPI method notes and IMF Art. IV Jun 2026"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["sources ilostat.py eurostat_youth.py job_openings.py via harmonise step1_job.py"]
    P2["sources eurostat_overqual.py ilostat_edu.py via harmonise step2_real_job.py"]
    P3["sources eurostat_lci.py oecd_wages.py oecd_cpi.py oecd_earnings.py eurostat.py bis_rpp.py mortgage_rates.py eurostat_overburden.py via harmonise step3_paid.py and payment.py"]
    PC["pipeline price_checks.py with data manual price_checks.json"]
    P4["sources eurostat.py via harmonise step4_life.py"]
    C1["data clean comparable_step1_job.csv jobless.csv long_jobless.csv neet.csv"]
    C2["data clean comparable_step2_real_job.csv"]
    C3["data clean comparable_step3_paid.csv pay.csv pay_checks.csv mortgage_rates.csv inflation_counts.csv inflation_methods.csv"]
    C4["data clean comparable_step4_life.csv living_with_parents.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["public data getting-a-job.json to Jobs /"]
    J2["public data getting-a-real-job.json data only"]
    J3["public data getting-paid.json and price-checks.json to Pay Inflation Rent Buying /getting-paid/"]
    J4["public data getting-a-life.json data only"]
    JH["Can I buy /getting-paid/#can-i-buy not included"]
  end

  ILO --> P1
  EST --> P1
  P1 --> C1 --> J1

  EST --> P2
  ILO --> P2
  P2 --> C2 --> J2

  EST --> P3
  OECDP --> P3
  OECDW --> P3
  BIS --> P3
  ECB --> P3
  OECDW --> PC
  META --> PC
  P3 --> C3 --> J3
  PC --> C3

  EST --> P4
  P4 --> C4 --> J4

  J3 -.-> JH
```

## Metric-by-metric methodology & source rationale

"Year to September 2026" means the unweighted average of the four consecutive quarters ending with 2026-Q3; "2019" means the 2019 annual average.

### 1. Jobs

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Looking for work (15–24) | ILOSTAT (`rplumber.ilo.org`), CSO LFS `BA:772`: `UNE_TUNE_SEX_AGE_NB_A` / `_Q` and `POP_XWAP_SEX_AGE_NB_A` / `_Q` | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step1_job.py`; thousands → people, divided by same-survey population × 1,000 | 58.6 per 1,000 (36,343 people) | `2026-Q3`: 59.1 per 1,000 (41,775 people) |
| Looking for work (25–34) | Same ILOSTAT / CSO LFS `BA:772` series | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | Same module & transformation on ages 25–34 | 43.8 per 1,000 (27,135 people) | `2026-Q3`: 48.9 per 1,000 (33,150 people) |
| Looking for 12 months or more (15–24) | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`BA:772`) | 2000–2025; annual only (quarterly marked unreliable) | Same module; divided by same-survey population × 1,000 | 11.03 per 1,000 (6,838 people) | 2025: 8.65 per 1,000 (6,037 people, unreliable) |
| Not in employment, education or training (15–24) | 2019–2025: Eurostat `edat_lfse_20`; latest: Eurostat `lfsi_neet_q` | 2002–`2026-Q3`; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/eurostat_youth.py`, `pipeline/harmonise/step1_job.py`; percent × 10 to per 1,000 | 101.0 per 1,000 | `2026-Q3`: 66.5 per 1,000 (2025: 64.0) |
| Open jobs & seekers per 100 openings (all ages) | Eurostat `jvs_q_r21` (NACE B–T, NSA; firms with 3+ employees) and ILOSTAT `UNE_TUNE_SEX_AGE_NB_Q` (15+) | 2015–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/job_openings.py`, `pipeline/harmonise/step1_job.py`; **`provisional=1` for `2026-Q3`** | 20,075 openings; 602 seekers per 100 (120,931 seeking) | `2026-Q3`: 29,275 openings; 488 seekers per 100 (142,950 seeking), provisional |

- **Why these sources were chosen over alternatives:** Same European reference setup as Germany, France, Italy, and Switzerland (`docs/comparability/step1_job.md`). `edat_lfse_20` and `lfsi_neet_q` agree within 2% on 2019, so the annual 2019 baseline is kept. Long-term joblessness remains annual because Eurostat/ILOSTAT quarterly cells are marked unreliable (`docs/comparability/step1_job.md`).

### 2. Pay

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Primary pay (nominal & real index, all ages) | Eurostat labour cost index `lc_lci_r2_q` (NACE `B-S`, `D11` wages & salaries per hour, `I20`, calendar adjusted), deflated by OECD monthly CPI (`_T`) | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/eurostat_lci.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=0`, **`provisional=1` for `2026-Q3`**) | Nominal 100.0; Real 100.0 | `2026-Q3`: Nominal 131.13 (+31.1%); Real 104.77 (+4.8%), provisional |
| Second pay check | OECD `DSD_EARNINGS@AV_AN_WAGE` (gross mean annual wage per FTE, all ages, EUR, current prices) | 2019–2025; annual | `pipeline/sources/oecd_wages.py`, `pipeline/price_checks.py` (`OECD_SECOND`), `data/clean/pay_checks.csv`; divided by 2025 CPI (`122.03`) | €50,611.41 (index 100.0) | 2025: €63,379.40; Real 102.62 (+2.6%) |
| Pay under 30 vs all ages (four-yearly) | Eurostat Structure of Earnings Survey `earn_ses18_28` / `earn_ses22_28` (firms 10+, excl. public admin) | 2018, 2022; four-yearly | `pipeline/sources/eurostat.py`, `data/clean/pay.csv` (not comparable across countries) | No 2019 (2018: €30,896 vs €46,871, 66¢) | 2022: €36,983 vs €53,862 (69¢ per €1) |
| Full-time youth wage ratio (15–24 vs 25–54) | OECD `DSD_EARNINGS@AGE_WAGE_GAP` (`Y_PA_WP`, mean) | 2002–2018 (no 2019) | `pipeline/sources/oecd_earnings.py`; `100 − gap` (`comparable=1`) | No 2019 (2010: 59.0¢) | 2018: 53.1¢ per €1 |

- **Agreement under `src/lib/verdict.ts` (±1% rule):** Both official counts agree on direction (>1%, `disagree=false`):
  - Pay: `104.77` (`2026-Q3`, `up`) vs `102.62` (2025, `up`; difference `2.15` points).
  - Rent-to-pay: `105.49` (`2026-Q3`, `up`) vs `106.70` (2025, `up`).
  - Loan payment-to-pay: `125.05` (`2026-Q3`, `up`) vs `127.37` (2025, `up`).
  - Because primary pay covers all ages (`comparable=0`), Ireland is excluded from cross-country headline counts on Pay, Rent squeeze, and Buying squeeze.
- **Why these sources were chosen over alternatives:**
  - ILOSTAT's 25–34 earnings series comes from EU-SILC (`BB:` yearly income survey), so `_pay_levels` rejects it (`docs/comparability/step3_paid.md`).
  - CSO PxStat tables `DEA04` (ages split by sex only) and `DDA11` (25–29 and 30–39 only, stops at 2023) were tested and rejected (`pipeline/sources/youth_pay.py`).
  - Eurostat `lc_lci_r2_q` is used ahead of OECD `AV_AN_WAGE` so primary pay extends to `2026-Q3` (`docs/v2/freshness.md`), with OECD wages as the live second check.

### 3. Inflation

- **Official agency & dataset:** OECD monthly national CPI (`OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0`, `_T`, methodology `N`), carrying CSO Ireland's national CPI.
- **Period, frequency & window:** Monthly from 2018; 2019 = `100.0`; 2025 = `122.03`; 4-quarter mean ending `2026-Q3` = `125.16` (+25.2%).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`NEW_FLOW`), `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Owner-occupied housing, IMF mark & `inflation_counts`:** `own_home = owner_costs` (**includes mortgage interest** via user-cost approach). IMF Article IV mark for Prices: **`A`** (June 2026, page 56, [report PDF](https://www.imf.org/-/media/files/publications/cr/2026/english/1irlea2026001.pdf)). `data/clean/inflation_counts.csv` records as **counted**: rent, owners' real costs including mortgage interest, and private health insurance premiums. Recorded as **left out**: capital cost of buying a home.
- **Why this source was chosen over alternatives:** Monthly OECD national CPI provides consistent 4-quarter windowing through `2026-Q3` (`pipeline/sources/oecd_cpi.py`).

### 4. Rent

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Rent index | Eurostat HICP `prc_hicp_minr` (`coicop18=CP041`, `unit=I15`, actual rentals paid by tenants) | 2019–`2026-Q3`; monthly, 4-quarter mean | `pipeline/sources/eurostat.py` (`RENT_M_GEOS`), `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | 100.0 | 2025: 133.62; `2026-Q3`: 138.33 (+38.3%) |
| Rent-to-pay squeeze | `rent_index_2019` ÷ Eurostat `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=131.13`, `cost_index=138.33`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q3`: 105.49 (+5.5%), provisional |
| Housing cost overburden (20–29) | Eurostat `ilc_lvho07a` (EU-SILC) | 2003–2025; annual | `pipeline/sources/eurostat_overburden.py` (`comparable=1`; breaks 2019, 2020) | 9.3 per 100 | 2025: 6.6 per 100 |
| Typical city rent | Not covered | None | No Irish city rent series is collected | — | — |

- **Why Eurostat HICP was chosen over OECD `CP041`:** Checked against CSO table `CPM18` on 25 December 2026 (`pipeline/sources/eurostat.py`, `docs/comparability/step3_paid.md`): OECD's national `CP041` (`148.6` in 2025, 2019 = 100) actually carries CSO item `041042` (**actual rentals AND mortgage interest**). True actual rentals alone (`CSO 0411`) equal Eurostat HICP `CP041` (`133.6` in 2025). No Irish city rent-level source comparison is recorded in the repository.

### 5. Home prices, mortgages & "Can I buy?"

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| House price index | BIS `WS_SPP`, key `Q.IE.N.628` (nominal, all dwellings, quality-adjusted, CSO Ireland) | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/bis_rpp.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q3`: 153.18 (+53.2%) |
| Home price to pay | `house_price_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=131.13`, `cost_index=153.18`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q3`: 116.82 (+16.8%), provisional |
| New home-loan rate | ECB Data Portal `MIR.M.IE.B.A2C.A.R.A.2250.EUR.N` (annualised agreed rate, new loans, all fixations) | Jan 2019–Oct 2026; monthly | `pipeline/sources/mortgage_rates.py`, `pipeline/adapters/rates.py` (`comparable=1`) | 2.93% (2019 mean) | `2026-Q3`: 3.47%; Oct 2026: 3.43% |
| Monthly loan payment index | `house_price_index_2019` × 30-year annuity factor at `ecb_mir` | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/payment.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q3`: 163.97 (+64.0%) |
| Loan payment to pay | `payment_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=131.13`, `cost_index=163.97`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q3`: 125.05 (+25.1%), provisional |
| City prices, lending rules & "Can I buy?" | **Not included** in `public/data/home-affordability.json` | None | `pipeline/home.py` excludes `IRL` | — | — |

- **Why these sources were chosen over alternatives:** BIS `WS_SPP` provides a unified quarterly index across all 18 economies (with bulk zip fallback), and ECB `MIR.M.IE.B.A2C.A.R.A.2250.EUR.N` aligns Ireland with all 10 euro-area, Swedish, and Polish series (`pipeline/sources/mortgage_rates.py`). Ireland is excluded from "Can I buy?" because no Irish city sale prices, city rents, or lending rules have been collected.

### 6. Tax & take-home pay and data-only steps

- **Tax & take-home pay:** Not covered. All pay figures are before tax. No alternative Irish tax source comparison is recorded in the repository.
- **Data-only — Step 2 (`public/data/getting-a-real-job.json`, `data/clean/comparable_step2_real_job.csv`):**
  - *Graduates 25–34 in ISCO 4–9:* Eurostat `lfsa_eoqgan` × `lfsa_egaed` (`comparable=1`; head count `estimate=1`). `2019`: **31.4 per 100** (90,872) → `2025`: **27.4 per 100** (107,381).
  - *Graduates all ages (15+) in ISCO 4–9:* ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A` (`comparable=1`). `2019`: **30.1 per 100** (330,869) → `2024`: **26.6 per 100** (402,564).
  - *Graduate unemployment rate (25–34, ISCED 5–8):* ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A` (`comparable=1`). `2019`: **3.8 per 100** → `2025`: **4.4 per 100**.
- **Data-only — Step 4 (`public/data/getting-a-life.json`, `data/clean/comparable_step4_life.csv`):**
  - *Adults living with parents:* Eurostat EU-SILC `ilc_lvps08` × `demo_pjangroup` (`comparable=1`; head count `estimate=1`). Ages 25–34: `2019`: **33.2 per 100** (208,158) → `2025`: **38.4 per 100** (258,197), **breaks in 2019 and 2020**. Ages 18–24: `2019`: **89.1 per 100** → `2025`: **94.0 per 100**, **breaks in 2019 and 2020**.

## How fresh it is

The automated workflow (`.github/workflows/refresh-data.yml`) runs **every Monday at 06:17 UTC** without API keys and opens a pull request only when all checks pass. Release cadences from `data/refresh_schedule.json`:

| Figure | Publisher release cadence | Updated by | Latest period & stop reason |
|---|---|---|---|
| Jobless (15–24, 25–34), NEET, open jobs | Quarterly | Automated Monday refresh | `2026-Q3`: newest published (open jobs provisional) |
| Long-term jobless (15–24) | Yearly | Automated Monday refresh | 2025: quarterly figures unreliable |
| Hourly pay (`eurostat_lci`) | Quarterly | Automated Monday refresh | `2026-Q3`: newest published (provisional) |
| Consumer prices (`oecd_cpi`) & rent (`prc_hicp_minr`) | Monthly | Automated Monday refresh | `2026-Q3`: whole quarters only |
| Home-loan rate (`ecb_mir`) | Monthly | Automated Monday refresh | Oct 2026 (`2026-Q3` mean): newest published |
| House prices (`bis_rpp`) | Quarterly | Automated Monday refresh (bulk zip fallback) | `2026-Q3`: newest published |
| Second pay check (`oecd_wages`), graduates, overburden, parents | Yearly | Automated Monday refresh | 2025: newest published |
| Pay under 30 (`earn_ses`) | Every 4 years | Automated Monday refresh | 2022: newest survey |
| OECD youth full-time wage ratio | Yearly | Automated Monday refresh | 2018: last Irish observation |
| Inflation basket notes (`data/manual/price_checks.json`) | Annual manual review | Hand-saved file | Checked Dec 2026; review yearly |

## Methodological caveats, flags & coverage limits

- **Provisional flags (`provisional=1`):** `2026-Q3` `job_openings` and `seekers_per_100_openings` (`eurostat_jvs`); and `2026-Q3` `nominal_pay_index_2019`, `real_pay_index_2019`, `rent_squeeze_index_2019`, `housing_squeeze_index_2019`, and `payment_squeeze_index_2019` (`eurostat_lci` / `ecb_mir`).
- **Pay covers all ages (`comparable=0`):** Pay and all pay-ratio series (`rent_squeeze`, `housing_squeeze`, `payment_squeeze`) are excluded from cross-country headline counts.
- **CPI includes mortgage interest:** Rate rises in 2022–2023 lifted Ireland's national CPI directly (unlike HICP and many peers), affecting cross-border real-pay comparisons.
- **Survey breaks (`break_in_series=1`, spliced/kept):**
  - **2021 and 2024** on CSO LFS / ILOSTAT jobs and graduate unemployment (2021 on Eurostat `lfsa_eoqgan`).
  - **2019 and 2020** on Eurostat EU-SILC `ilc_lvps08` (living with parents, 18–24 and 25–34) and `ilc_lvho07a` (housing-cost overburden). Because 2019 is the baseline year, changes since 2019 are not reliable (`docs/comparability/step4_life.md`).
- **Small sample:** 2025 long-term joblessness (`6,037` people) is marked unreliable by the ILO.
- **Estimate flags (`estimate=1`):** `house_price_index_2019`, `payment_index_2019`, `housing_squeeze_index_2019`, `payment_squeeze_index_2019`, `rent_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, and `with_parents_people`.
- **Other notes:** Open jobs cover firms with 3+ employees. Youth-pay reference figures cover different age bands and years (under 30 vs all in 2022; 15–24 vs 25–54 in 2018) and should not be compared directly.
- **Coverage limits:** No city rents, city house prices, lending rules, or tax/take-home model; excluded from "Can I buy?".
- **Licences (`data/manual/source_licences.json`):** CSO (`cpi_irl`) and ILOSTAT are CC BY 4.0; Eurostat, OECD, ECB MIR, and BIS are open with attribution; IMF Article IV is `quoted_with_credit`.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and public JSONs match
.venv/bin/python -m pytest tests/pipeline/test_ireland.py
```

Inspect Ireland's rows (`IRL`):

```sh
awk -F, '$1=="IRL" && $4=="real_pay_index_2019"' data/clean/comparable_step3_paid.csv | tail -2
awk -F, '$1=="IRL" && $4 ~ /^(nominal_pay|cpi|rent|house_price|payment|rent_squeeze|payment_squeeze)_index_2019$/ && ($3==2019 || $3==2026)' data/clean/comparable_step3_paid.csv
awk -F, '$1=="IRL" && $4=="young_housing_overburden_per_100" && ($3==2019 || $3==2025)' data/clean/comparable_step3_paid.csv
awk -F, '$1=="IRL" && ($3==2019 || $3>=2025)' data/clean/comparable_step1_job.csv
awk -F, '$1=="IRL" && $5=="25-34" && ($3==2019 || $3==2025)' data/clean/comparable_step2_real_job.csv
awk -F, '$1=="IRL" && ($3==2019 || $3==2025)' data/clean/comparable_step4_life.csv
grep '^IRL,' data/clean/pay.csv
grep '^IRL,' data/clean/pay_checks.csv
grep '^IRL,' data/clean/inflation_counts.csv
grep '^IRL,' data/clean/mortgage_rates.csv | tail -2
```

Full rebuild (~0.9 GB first run): `npm run data`, then `git diff -- data/clean | grep -E '^[+-]IRL,'`.

**Direct publisher links:**
[ILOSTAT](https://ilostat.ilo.org/data/) ·
[Eurostat database](https://ec.europa.eu/eurostat/data/database) ·
[Eurostat `lc_lci_r2_q`](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) ·
[Eurostat `prc_hicp_minr`](https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table) ·
[Eurostat `jvs_q_r21`](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) ·
[OECD Data Explorer](https://data-explorer.oecd.org/) ·
[BIS `WS_SPP`](https://data.bis.org/topics/RPP) ·
[ECB `MIR`](https://data.ecb.europa.eu/data/datasets/MIR) ·
[CSO CPI methodology](https://www.cso.ie/en/methods/prices/consumerpriceindex/methodologydocuments/csoconsumerpriceindexmethodology/)

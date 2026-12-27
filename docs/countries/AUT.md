# Austria (AUT)

*Figures as of data built on 27 December 2026. Each is compared with Austria's own 2019, in euros (EUR).*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in Austria, about 65 had no job and were actively looking for work in the year to September 2026, up from 49 out of every 1,000 in 2019 (about 59,100 people, up from 45,600). Average hourly pay for workers of all ages bought about 5% more in the year to September 2026 than in 2019 (provisional), while yearly pay per full-time job bought about 1.5% more in 2025 than in 2019. Rents and national house prices both rose slightly less than all-age hourly pay, yet higher mortgage rates lifted the estimated monthly payment on a 30-year loan for a typical home to about 19% more of an hourly pay packet in the year to September 2026 than in 2019 (provisional).

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    ILO["ILOSTAT Microcensus BA:103 and edu series"]
    EST["Eurostat lfsi_neet_q jvs_q_r21 lfsa_eoqgan lfsa_egaed lc_lci_r2_q prc_hicp_minr earn_ses ilc_lvho07a ilc_lvps08 demo_pjangroup"]
    OECDP["OECD DSD_PRICES DF_PRICES_ALL _T to Dec 2025"]
    STATAT["Statistics Austria OGD_vpi25c18_VPI_2025COICOP18_1 for 2026"]
    OECDW["OECD DSD_EARNINGS AV_AN_WAGE and AGE_WAGE_GAP"]
    BIS["BIS WS_SPP Q.N.628 OeNB"]
    ECB["ECB MIR.M.AT.B.A2C.A.R.A.2250.EUR.N"]
    META["Statistics Austria VPI notes and IMF Art. IV Jul 2026"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["sources ilostat.py eurostat_youth.py job_openings.py via harmonise step1_job.py"]
    P2["sources eurostat_overqual.py ilostat_edu.py via harmonise step2_real_job.py"]
    P3["sources eurostat_lci.py oecd_wages.py oecd_cpi.py national_cpi.py oecd_earnings.py eurostat.py bis_rpp.py mortgage_rates.py eurostat_overburden.py via harmonise step3_paid.py and payment.py"]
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
    JH["Can I buy /getting-paid/#can-i-buy 3 cities"]
  end

  ILO --> P1
  EST --> P1
  P1 --> C1 --> J1

  EST --> P2
  ILO --> P2
  P2 --> C2 --> J2

  EST --> P3
  OECDP --> P3
  STATAT --> P3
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

"Year to September 2026" means the unweighted average of the four consecutive quarters ending with 2026-Q3; "2019" means the 2019 annual average (except NEET, which uses `lfsi_neet_q` quarters for every year).

### 1. Jobs

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Looking for work (15–24) | ILOSTAT (`rplumber.ilo.org`), Statistics Austria Microcensus `BA:103`: `UNE_TUNE_SEX_AGE_NB_A` / `_Q` and `POP_XWAP_SEX_AGE_NB_A` / `_Q` | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step1_job.py`; thousands → people, divided by same-survey population × 1,000 | 48.7 per 1,000 (45,561 people) | `2026-Q3`: 65.0 per 1,000 (59,136 people) |
| Looking for work (25–34) | Same ILOSTAT / Microcensus `BA:103` series | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | Same module & transformation on ages 25–34 | 45.1 per 1,000 (53,516 people) | `2026-Q3`: 65.9 per 1,000 (77,510 people) |
| Looking for 12 months or more (15–24) | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`BA:103`) | 2000–2025; annual only (quarterly samples too small) | Same module; divided by same-survey population × 1,000 | 8.23 per 1,000 (7,690 people) | 2025: 5.86 per 1,000 (5,409 people) |
| Not in employment, education or training (15–24) | Eurostat `lfsi_neet_q` (quarterly LFS main indicator, break-adjusted back to 2009) | 2009–`2026-Q3`; 4-quarter mean for every year | `pipeline/sources/eurostat_youth.py`, `pipeline/harmonise/step1_job.py`; percent × 10 to per 1,000 | 77.5 per 1,000 | `2026-Q3`: 93.0 per 1,000 (2025: 96.8) |
| Open jobs & seekers per 100 openings (all ages) | Eurostat `jvs_q_r21` (NACE B–T, NSA) and ILOSTAT `UNE_TUNE_SEX_AGE_NB_Q` (15+) | 2015–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/job_openings.py`, `pipeline/harmonise/step1_job.py`; `100 × jobless_all ÷ openings` | 140,767 openings; 148 seekers per 100 (208,264 seeking) | `2026-Q3`: 124,496 openings; 229 seekers per 100 (284,921 seeking) |

- **Why these sources were chosen over alternatives:** Uses the international survey definition rather than Austria's AMS registered unemployment count. For NEET, 2019 quarters in `lfsi_neet_q` (`77.5` per 1,000) differ by 9% from unadjusted annual `edat_lfse_20`, exceeding the 2% test, so `lfsi_neet_q` is used for every year including 2019 (`docs/comparability/step1_job.md`). Long-term joblessness remains annual due to small quarterly samples.

### 2. Pay

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Primary pay (nominal & real index, all ages) | Eurostat labour cost index `lc_lci_r2_q` (NACE `B-S`, `D11` wages & salaries per hour, `I20`, calendar adjusted), deflated by chained CPI | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/eurostat_lci.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=0`, **`provisional=1` for `2026-Q3`**) | Nominal 100.0; Real 100.0 | `2026-Q3`: Nominal 140.01 (+40.0%); Real 105.35 (+5.4%), provisional |
| Second pay check | OECD `DSD_EARNINGS@AV_AN_WAGE` (gross mean annual wage per FTE, all ages, EUR, current prices) | 2019–2025; annual | `pipeline/sources/oecd_wages.py`, `pipeline/price_checks.py` (`OECD_SECOND`), `data/clean/pay_checks.csv`; divided by 2025 CPI (`129.94`) | €44,531.31 (index 100.0) | 2025: €58,753.57; Real 101.54 (+1.5%) |
| Pay under 30 vs all ages (four-yearly) | Eurostat Structure of Earnings Survey `earn_ses18_28` / `earn_ses22_28` | 2018, 2022; four-yearly | `pipeline/sources/eurostat.py`, `data/clean/pay.csv` (not comparable) | No 2019 (2018: €32,400 vs €46,506, 70¢) | 2022: €37,371 vs €52,526 (71¢ per €1) |
| Full-time youth wage ratio (15–24 vs 25–54) | OECD `DSD_EARNINGS@AGE_WAGE_GAP` (`Y_PA_WP`, mean) | 2002–2018 (no 2019) | `pipeline/sources/oecd_earnings.py`; `100 − gap` (`comparable=1`) | No 2019 (2010: 64.6¢) | 2018: 67.5¢ per €1 |

- **Agreement under `src/lib/verdict.ts` (±1% rule):** Both official counts agree on direction (>1%, `disagree=false`):
  - Pay: `105.35` (`2026-Q3`, `up`) vs `101.54` (2025, `up`; difference `3.81` points).
  - Rent-to-pay: `94.82` (`2026-Q3`, `down`) vs `97.33` (2025, `down`).
  - Loan payment-to-pay: `119.19` (`2026-Q3`, `up`) vs `122.71` (2025, `up`).
  - Because primary pay covers all ages (`comparable=0`), Austria is excluded from cross-country headline counts on Pay, Rent squeeze, and Buying squeeze.
- **Why these sources were chosen over alternatives:** ILOSTAT's 25–34 earnings series comes from EU-SILC (`BB:` yearly survey), so `_pay_levels` rejects it (`docs/comparability/step3_paid.md`). Eurostat `lc_lci_r2_q` is used ahead of OECD `AV_AN_WAGE` so pay reaches `2026-Q3` (`docs/v2/freshness.md`). National Austrian youth-pay series were not tested (`docs/v2/pay.md`).

### 3. Inflation

- **Official agency & dataset:** OECD monthly national CPI (`OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0`, `_T`, methodology `N`) through December 2025, extended into 2026 using Statistics Austria's open-data VPI 2025 (`OGD_vpi25c18_VPI_2025COICOP18_1.csv`, 12-month change applied to the same month of 2025).
- **Period, frequency & window:** Monthly from 2018; 2019 = `100.0`; 2025 = `129.94`; 4-quarter mean ending `2026-Q3` = `132.89` (+32.9%).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`OLD_FLOW`), `pipeline/sources/national_cpi.py` (`extend`, `parse_at`), `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Owner-occupied housing, IMF mark & `inflation_counts`:** `own_home = not_counted`. IMF Article IV mark for Prices: **`A`** (July 2026, page 57, [report PDF](https://www.imf.org/-/media/files/publications/cr/2026/english/1autea2026002.pdf)). `data/clean/inflation_counts.csv` records as **counted**: pure rent (5.5% weight), a partial cost for owners' homes (included in national VPI though excluded from EU HICP), and private health insurance. Recorded as **left out**: imputed rents for owned flats, home-loan interest (stated for HICP, not among listed VPI differences), and buying a home.
- **Why Statistics Austria was added for 2026:** The OECD's national CPI series for Austria stops at December 2025 (its 2026 rows are EU HICP, a different index), and Statistics Austria rebased the VPI in 2026 (`pipeline/sources/national_cpi.py`).

### 4. Rent

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Rent index | Eurostat HICP `prc_hicp_minr` (`coicop18=CP041`, `unit=I15`, actual rentals, all tenants) | 2019–`2026-Q3`; monthly, 4-quarter mean | `pipeline/sources/eurostat.py` (`RENT_M_GEOS`), `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | 100.0 | 2025: 128.42; `2026-Q3`: 132.75 (+32.8%) |
| Rent-to-pay squeeze | `rent_index_2019` ÷ Eurostat `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=140.01`, `cost_index=132.75`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q3`: 94.82 (−5.2%), provisional |
| Housing cost overburden (20–29) | Eurostat `ilc_lvho07a` (EU-SILC) | 2004–2025; annual | `pipeline/sources/eurostat_overburden.py` (`comparable=1`) | 10.7 per 100 | 2025: 7.9 per 100 |
| Typical city rent | Not covered | None | No Austrian city rent series is collected | — | — |

- **Why Eurostat HICP was chosen over OECD `CP041`:** The OECD national rent series for Austria stops at December 2025, so `prc_hicp_minr` carries actual rentals through `2026-Q3` (`pipeline/sources/eurostat.py`). No Austrian city rent-level source comparison is recorded in the repository.

### 5. Home prices, mortgages & "Can I buy?"

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| House price index | BIS `WS_SPP`, key `Q.AT.N.628` (nominal, all dwellings, Central Bank of Austria / OeNB) | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/bis_rpp.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q3`: 130.87 (+30.9%) |
| Home price to pay | `house_price_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=140.01`, `cost_index=130.87`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q3`: 93.47 (−6.5%), provisional |
| New home-loan rate | ECB Data Portal `MIR.M.AT.B.A2C.A.R.A.2250.EUR.N` (annualised agreed rate, new loans, all fixations) | Jan 2019–Oct 2026; monthly | `pipeline/sources/mortgage_rates.py`, `pipeline/adapters/rates.py` (`comparable=1`) | 1.63% (2019 mean) | `2026-Q3`: 3.48%; Oct 2026: 3.71% |
| Monthly loan payment index | `house_price_index_2019` × 30-year annuity factor at `ecb_mir` | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/payment.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q3`: 166.87 (+66.9%) |
| Loan payment to pay | `payment_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=140.01`, `cost_index=166.87`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q3`: 119.19 (+19.2%), provisional |
| City prices, lending rules & "Can I buy?" | Statistics Austria land-register prices (`statistik_at_prices`, CC BY 4.0); Vienna rent from the Microcensus (`statistik_at_rents`) | 2025, yearly | `pipeline/sources/housing_aut_pol.py` | Vienna €4,217/m², Linz €3,554, Graz €3,000 | 2025: Vienna €5,212/m², Linz €3,749, Graz €3,193; Vienna rent €7.90/m² |

- **Why these sources were chosen over alternatives:** BIS `WS_SPP` provides a unified quarterly index across all 18 economies (bulk zip fallback), and ECB `MIR.M.AT.B.A2C.A.R.A.2250.EUR.N` aligns Austria with the other nine ECB-covered economies (`pipeline/sources/mortgage_rates.py`). **"Can I buy?"** (included 27 Dec 2026, Vienna, Graz, Linz): rules follow the Financial Market Authority's 2025 benchmarks (payments at most 40% of take-home pay, at most 35 years; we assume a 20% deposit), with 3.5% transfer tax, 1.1% registry fee, 1.2% lien fee on the loan, about 2% notary and 3.6% agent fee. The Vienna rent includes council and co-op flats, so it is below private new lets; Graz and Linz have no official city rent, so the reader types one. Typical pay is the OECD all-ages full-time average (€58,754 a year).

### 6. Tax & take-home pay and data-only steps

- **Tax & take-home pay ("Can I buy?" only, `at_tax_law_2026`):** worked out from the 2026 income tax law (with the 13th and 14th salaries) and employee social insurance, including Vienna's housing contribution. At €58,754 a year take-home pay is €40,438 (€40,363 in Vienna). Social insurance starts above €551.10 a month and the unemployment contribution steps up at €2,225, €2,427 and €2,630 a month, so take-home pay drops by a little at those lines (recorded in `data/manual/reviewed_data_faults.json`). Pay in Steps 1 to 4 stays before tax.
- **Data-only — Step 2 (`public/data/getting-a-real-job.json`, `data/clean/comparable_step2_real_job.csv`):**
  - *Graduates 25–34 in ISCO 4–9:* Eurostat `lfsa_eoqgan` × `lfsa_egaed` (`comparable=1`; head count `estimate=1`). `2019`: **28.5 per 100** (120,783) → `2025`: **24.1 per 100** (108,787).
  - *Graduates all ages (15+) in ISCO 4–9:* ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A` — **break in 2022 (`ISCED-97`), `comparable=0` from 2022**: `2019`: `29.1` (453,886); `2021`: `28.5`; `2022`: `16.0` (165,789); `2025`: `15.7` (181,345).
  - *Graduate unemployment rate (25–34):* ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A` — **break in 2022 (`ISCED-97`), `comparable=0` from 2022**: `2019`: `4.0` → `2025`: `5.5`.
- **Data-only — Step 4 (`public/data/getting-a-life.json`, `data/clean/comparable_step4_life.csv`):**
  - *Adults living with parents:* Eurostat EU-SILC `ilc_lvps08` × `demo_pjangroup` (`comparable=1`; head count `estimate=1`). Ages 25–34: `2019`: **19.3 per 100** (232,927) → `2025`: **16.9 per 100** (205,285). Ages 18–24: `2019`: **84.2 per 100** → `2025`: **84.7 per 100**.

## How fresh it is

The automated workflow (`.github/workflows/refresh-data.yml`) runs **every Monday at 06:17 UTC** without API keys and opens a pull request only when all checks pass. Release cadences from `data/refresh_schedule.json`:

| Figure | Publisher release cadence | Updated by | Latest period & stop reason |
|---|---|---|---|
| Jobless (15–24, 25–34), NEET, open jobs | Quarterly | Automated Monday refresh | `2026-Q3`: newest published |
| Long-term jobless (15–24) | Yearly | Automated Monday refresh | 2025: quarterly samples too small |
| Hourly pay (`eurostat_lci`) | Quarterly | Automated Monday refresh | `2026-Q3`: newest published (provisional) |
| Consumer prices (`oecd_cpi` + `statat_vpi`) & rent (`prc_hicp_minr`) | Monthly | Automated Monday refresh | `2026-Q3`: whole quarters only |
| House prices (`bis_rpp`) | Quarterly | Automated Monday refresh (bulk zip fallback) | `2026-Q3`: newest published |
| Home-loan rate (`ecb_mir`) | Monthly | Automated Monday refresh | Oct 2026 (`2026-Q3` mean): newest published |
| Second pay check (`oecd_wages`), graduates, overburden, parents | Yearly | Automated Monday refresh | 2025: newest published |
| Pay under 30 (`earn_ses`) & OECD youth full-time ratio | Every 4 years / yearly | Automated Monday refresh | 2022 / 2018: newest held |
| Inflation basket notes (`data/manual/price_checks.json`) | Annual manual review | Hand-saved file | Checked Dec 2026; review yearly |

## Methodological caveats, flags & coverage limits

- **Provisional flags (`provisional=1`):** `2026-Q3` `nominal_pay_index_2019`, `real_pay_index_2019`, `rent_squeeze_index_2019`, `housing_squeeze_index_2019`, and `payment_squeeze_index_2019` (`eurostat_lci` / `ecb_mir`).
- **Pay covers all ages (`comparable=0`):** Pay and all pay-ratio series are excluded from cross-country headline counts.
- **2022 education-classification break (`comparable=0` from 2022):** ILOSTAT's Austrian source switched from ISCED 2011 to older ISCED-97 classes in 2022, causing `grads_all_ages_in_nongrad_jobs_*` to drop from `28.5` (2021) to `16.0` (2022). Both all-age graduate jobs and 25–34 graduate unemployment (`young_grad_jobless_per_100`) are marked `comparable=0` from 2022 (`docs/comparability/step2_real_job.md`). The 25–34 Eurostat `lfsa_eoqgan` table is unaffected.
- **Survey break (`break_in_series=1`, spliced/kept):** **2021** on Microcensus / EU-LFS job and graduate series.
- **Small sample:** Long-term joblessness fluctuates sharply (`2,837` in 2024 vs `5,409` in 2025); read multi-year moves rather than a single year.
- **Estimate flags (`estimate=1`):** `house_price_index_2019`, `payment_index_2019`, `housing_squeeze_index_2019`, `payment_squeeze_index_2019`, `rent_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, and `with_parents_people`.
- **Basket & definitions:** Austria's national VPI counts partial owner-occupier costs (not purchases or imputed rents), whereas EU HICP leaves them out. Rent covers mostly existing leases. Open jobs cover NACE B–T paid posts actively recruited from outside.
- **Coverage limits:** "Can I buy?" typical pay covers all ages; only Vienna has an official city rent; Austria's high buying costs (about 11% of the price) make buying take longer to pay off than elsewhere.
- **Licences (`data/manual/source_licences.json`):** Statistics Austria (`cpi_aut`, `statat_vpi`), Eurostat, OECD, ECB MIR, and BIS are open with attribution; ILOSTAT is CC BY 4.0; IMF Article IV is `quoted_with_credit`.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and public JSONs match
.venv/bin/python -m pytest tests/pipeline/test_at_prices.py
```

Inspect Austria's rows (`AUT`):

```sh
for m in real_pay_index_2019 nominal_pay_index_2019 cpi_index_2019 rent_index_2019 house_price_index_2019 \
  payment_index_2019 payment_squeeze_index_2019 young_housing_overburden_per_100; do
  awk -F, -v m="$m" '$1=="AUT" && $4==m' data/clean/comparable_step3_paid.csv | tail -1
done
for m in jobless_per_1000 jobless_per_1000_25_34 long_jobless_people neet_per_1000 job_openings seekers_per_100_openings; do
  awk -F, -v m="$m" '$1=="AUT" && $4==m && $3>=2019' data/clean/comparable_step1_job.csv | sed -n '1p;$p'
done
grep '^AUT,.*grads_in_nongrad_jobs' data/clean/comparable_step2_real_job.csv | tail -2
grep '^AUT,.*with_parents' data/clean/comparable_step4_life.csv | tail -3
grep '^AUT,' data/clean/pay_checks.csv
grep '^AUT,' data/clean/pay.csv | tail -2
grep '^AUT,' data/clean/mortgage_rates.csv | tail -2
```

Full rebuild (~0.9 GB first run): `npm run data`, then `git diff -- data/clean | grep -E '^[+-]AUT,'`.

**Direct publisher links:**
[ILOSTAT](https://ilostat.ilo.org/data/) ·
[Eurostat database](https://ec.europa.eu/eurostat/data/database) ·
[Eurostat `jvs_q_r21`](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) ·
[Eurostat `lfsa_eoqgan`](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan) ·
[Eurostat `lc_lci_r2_q`](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) ·
[OECD `AV_AN_WAGE`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE) ·
[OECD `DSD_PRICES`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) ·
[Statistics Austria VPI 2025](https://data.statistik.gv.at/web/meta.jsp?dataset=OGD_vpi25c18_VPI_2025COICOP18_1) ·
[BIS `WS_SPP`](https://data.bis.org/topics/RPP) ·
[ECB `MIR`](https://data.ecb.europa.eu/data/datasets/MIR)

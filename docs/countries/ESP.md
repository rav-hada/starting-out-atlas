# Spain (ESP)

*Figures as of data built on 27 December 2026. Each is compared with Spain's own 2019, in euros.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in Spain, 82 had no job and were looking for one in the year to September 2026, down from 107 in 2019, and out of every 1,000 aged 25 to 34, 96 were looking, down from 140 in 2019. Buying a home has grown much harder: national house prices were 54% higher in the year to June 2026 than in 2019, while all-worker hourly pay rose 24% over the same period, lifting the estimated monthly payment on a new 30-year home loan by 69% (or 37% relative to pay). Rents paid by all tenants rose 12% in the year to September 2026 against 25% hourly pay growth, yet 50 out of every 100 people aged 25 to 34 lived with their parents in 2025 (up from 46 in 2019), and Spain's two official pay counts disagree on whether pay beat consumer prices since 2019.

"Year to September 2026" means the mean of the four quarters ending in September 2026. "2019" means the 2019 annual mean.

## End-to-end data flow

```mermaid
flowchart LR
    subgraph Sources["Official agencies & series"]
        S_ILO["ILOSTAT BA-2244 UNE_TUNE and POP_XWAP A/Q"]
        S_EU_JOB["Eurostat edat_lfse_20, lfsi_neet_q, lfsq_upgal, jvs_q_r21"]
        S_EU_LCI["Eurostat lc_lci_r2_q B-S D11 I20 CA"]
        S_OECD_W["OECD DSD_EARNINGS AV_AN_WAGE"]
        S_INE_Y["INE EAES1588 annual wage survey"]
        S_OECD_P["OECD DSD_PRICES_COICOP2018 _T and CP041"]
        S_BIS["BIS WS_SPP Q.ES.N.628 via Eurostat and INE"]
        S_ECB["ECB MIR.M.ES.B.A2C.A.R.A.2250.EUR.N"]
        S_EU_S24["Eurostat lfsa_eoqgan, lfsa_egaed, ilc_lvho07a, ilc_lvps08, demo_pjangroup"]
        S_MAN["data/manual/price_checks.json CPI notes & IMF grade"]
    end

    subgraph Pipeline["Pipeline scripts & clean tables"]
        P_JOB["ilostat_youth.py, eurostat_youth.py, job_openings.py -> step1_job.py"]
        P_PAID["eurostat_lci.py, oecd_cpi.py, bis_rpp.py, mortgage_rates.py -> step3_paid.py"]
        P_CHK["oecd_wages.py, price_checks.py & youth_pay.py"]
        P_S24["eurostat_overqual.py, ilostat_edu.py, eurostat.py -> step2 & step4"]
        C_CSV["data/clean/comparable_step1..4.csv, pay_checks.csv, mortgage_rates.csv, youth_pay_annual.csv"]
    end

    subgraph Views["Published JSON & site views"]
        J_JOB["public/data/getting-a-job.json -> Jobs /"]
        J_PAID["public/data/getting-paid.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
        J_CHK["public/data/price-checks.json -> Pay check & CPI notes /getting-paid/"]
        J_DATA["getting-a-real-job.json & getting-a-life.json -> data-only"]
        J_CIB["Can I buy? /getting-paid/#can-i-buy -> 6 cities"]
    end

    S_ILO --> P_JOB
    S_EU_JOB --> P_JOB
    S_EU_LCI --> P_PAID
    S_OECD_P --> P_PAID
    S_BIS --> P_PAID
    S_ECB --> P_PAID
    S_OECD_W --> P_CHK
    S_INE_Y --> P_CHK
    S_MAN --> P_CHK
    S_EU_S24 --> P_S24

    P_JOB --> C_CSV
    P_PAID --> C_CSV
    P_CHK --> C_CSV
    P_S24 --> C_CSV

    C_CSV --> J_JOB
    C_CSV --> J_PAID
    C_CSV --> J_CHK
    C_CSV --> J_DATA
    P_PAID -.-> J_CIB
```

## Metric-by-metric methodology & source rationale

### 1. Jobs

All Spain jobless figures come from INE's Economically Active Population Survey (EPA, the Spanish part of the EU Labour Force Survey), using the international survey definition rather than registered unemployment. The ILO survey code kept by the pipeline is `BA:2244`. Rates per 1,000 use everyone in that age group (students included) from the same survey as the denominator, so they are lower than the standard unemployment rate (which divides by the labour force only).

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Looking for work, 15–24 | [ILOSTAT](https://ilostat.ilo.org/data/) `UNE_TUNE_SEX_AGE_NB_A` / `POP_XWAP_SEX_AGE_NB_A` and quarterly twins `_Q` (`BA:2244`) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`, 4-quarter mean) | `pipeline/sources/ilostat_youth.py`, `pipeline/harmonise/step1_job.py`; `1000 × count / pop` | 107.4/1,000 (500,815) -> 81.7/1,000 (448,825) |
| Looking for work, 25–34 | ILOSTAT same indicators (`BA:2244`, `AGE_10YRBANDS_Y25-34`) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`) | Same modules; `1000 × count / pop` | 140.1/1,000 (740,954) -> 96.0/1,000 (544,850) |
| Looking for 12+ months, 15–24 | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`DUR_AGGREGATE_MGE12`, `BA:2244`); quarterly share from [Eurostat](https://ec.europa.eu/eurostat/data/database) `lfsq_upgal` | 2019 annual mean -> year to Sep 2026 (`2026-Q3`) | `pipeline/sources/eurostat_youth.py`, `step1_job.py`; `10 × share × UNE_TUNE_SEX_AGE_NB_Q` (unreliable `"u"` quarters excluded) | 19.87/1,000 (92,659) -> 10.79/1,000 (59,266) |
| Not in work, education or training (NEET), 15–24 | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/edat_lfse_20/default/table) `edat_lfse_20` (2019–2025) and [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsi_neet_q/default/table) `lfsi_neet_q` (quarterly) | 2019 annual -> year to Sep 2026 (`2026-Q3`) | `eurostat_youth.py`, `step1_job.py`; percent × 10 = per 1,000 | 121.0/1,000 -> 102.8/1,000 |
| Open jobs & seekers per 100 openings, all ages | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) `jvs_q_r21` (`JOBVAC`, NACE Rev. 2.1 `B-T`, `TOTAL`, `NSA`); seekers from ILOSTAT 15+ (`BA:2244`) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`, **provisional**) | `pipeline/sources/job_openings.py`, `step1_job.py`; `100,000 × seekers_ths / openings` | 102,867 -> 155,512 open jobs; 3,157 -> 1,651 seekers per 100 openings (3,247,790 -> 2,568,050 seekers) |

**Why these sources were chosen:**
- **ILOSTAT single survey (`BA:2244`)** keeps count and population on the same survey weighting (one survey per country). No alternative source comparison for Spain's jobless counts is recorded in the repository.
- **Eurostat `edat_lfse_20` / `lfsi_neet_q`** replaces ILOSTAT NEET across European countries because ILOSTAT's processing reversed direction since 2019 for France and Switzerland; Spain's 2019 quarterly mean was within 2% of `edat_lfse_20`, so the 2019 annual row is kept and extended with `lfsi_neet_q`.
- **Eurostat `lfsq_upgal` share × ILOSTAT `UNE_TUNE_SEX_AGE_NB_Q`** extends long-term jobless into 2026 because Eurostat suppresses individual duration bands for Spain; the 2019 quarterly mean differed from the 2019 annual figure by `-0.4%` (`docs/comparability/step1_job.md`).
- **Eurostat `jvs_q_r21`** replaced `jvs_q_nace2` (which stops at `2025-Q4`); 2019 means differ by under 1%.

### 2. Pay

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Primary pay series (all ages, hourly, gross) | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) `lc_lci_r2_q` (NACE `B-S`, `D11` wages & salaries, `I20`, calendar-adjusted) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`, **provisional**; year to Jun 2026 for housing/loan ratios) | `pipeline/sources/eurostat_lci.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 | Nominal +24.67% (`124.67`) to Sep 2026 (+23.66% to Jun 2026; +20.90% in 2025); after prices `real_pay_index_2019` = `99.92` (`-0.08%`) |
| Second pay count (all ages, yearly, gross per FTE) | [OECD](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE) `DSD_EARNINGS@AV_AN_WAGE` (`WG`, `PRICE_BASE=V`, EUR) | 2019 -> 2025 (annual) | `pipeline/sources/oecd_wages.py`, `pipeline/price_checks.py`; divided by Spain CPI in same period | €28,014.79 -> €35,121.11; after prices `real_pay_index` = `103.03` (+3.03%) |
| Young adults' pay (25–34, mean gross yearly, separate table) | [INE Annual Wage Structure Survey](https://www.ine.es/jaxiT3/Tabla.htm?t=28201) `EAES1588` | 2019 -> 2024 (annual) | `pipeline/sources/youth_pay.py`, `pipeline/adapters/pay.py` -> `youth_pay_annual.csv`, `home_pay.csv` (not used in `getting-paid.json`) | €19,563.0 -> €25,103.3 (+28.3% before prices, while CPI rose +18.5% to `118.52`) |
| Youth vs older pay ratios (data-only) | Eurostat Structure of Earnings Survey `earn_ses10..22_28` (under 30 vs all); OECD `DSD_EARNINGS@AGE_WAGE_GAP` (15–24 vs 25–54 full-time) | SES: 2010–2022 (every 4 years); OECD: to 2018 | `pipeline/sources/eurostat.py`, `oecd_earnings.py` -> `pay.csv`, `comparable_step3_paid.csv` | SES 2018: €20,748 vs €28,725 (72 cents/€1), 2022: €22,954 vs €31,186 (74 cents/€1); OECD 2018: 65.3 cents/€1 (no 2019) |

**Agreement / split under `src/lib/verdict.ts` (±1% rule):**
- **Pay vs living costs:** Primary pay after prices (`99.92`, year to Sep 2026) sits within ±1% of 100 (`"same"`). The second pay count (`103.03`, 2025) sits above 101 (`"up"`). Because directions differ and `|99.92 − 103.03| = 3.11 > 2`, `verdict.ts` marks Spain **split** (`status: "split"`, neutral grey `tone: "same"`). Do not call pay up or down.
- **Rent vs pay:** `rent_squeeze_index_2019` is `89.99` (`down`, smaller share); using the second pay count in 2025 gives `87.85` (`down`). Both agree.
- **Loan payment vs pay:** `payment_squeeze_index_2019` is `136.81` (`up`, larger share); using the second pay count in 2025 gives `127.21` (`up`). Both agree.
- Because the primary pay series covers all ages rather than ages 25–34, Spain is marked `comparable: false` on pay and every cost-to-pay ratio.

**Why these sources were chosen:** In `pipeline/harmonise/step3_paid.py`, ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` (25–34) is used only when one survey covers 2019 to near-latest without EU-SILC (`BB:`) origin or breaks. For Spain (as for six other added EU countries), the ILO's 25–34 series comes from EU-SILC rather than a labour force survey (`docs/comparability/step3_paid.md`), so the pipeline falls back to Eurostat's quarterly `lc_lci_r2_q` (chosen ahead of yearly OECD `AV_AN_WAGE` so pay reaches the newest quarter), and moves OECD `AV_AN_WAGE` to the second pay check. `INE EAES1588` is stored separately in `youth_pay_annual.csv` and `home_pay.csv` (it stops at 2024 and is not wired into `YOUTH_SERIES` in `step3_paid.py`).

### 3. Inflation

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/) COICOP 2018 flow `OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0` (`ESP.M.N.CPI.IX._T.N._Z`, national CPI, monthly).
- **Period & windowing:** 2019 annual mean -> year to September 2026 (`2026-Q3`, 4-quarter mean): `124.77` (+24.8% vs 2019; 2025 annual mean `121.68`).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`NEW_FLOW`) -> `pipeline/harmonise/step3_paid.py` (`Line.index()`, rebased 2019 = 100).
- **Owner-housing treatment & IMF mark (`data/clean/inflation_methods.csv`, `inflation_counts.csv`):** `own_home: not_counted`. Counts tenant rent and private non-compulsory health insurance; leaves out buying a home and imputed rent (citing [INE Base 2025 methodology](https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf), subclasses PDF, and INE podcast transcript). IMF Data Adequacy Assessment grade: **A** (May 2026 Article IV report, p. 73).
- **Why this source was chosen:** `oecd_cpi.py` reads both OECD monthly dataflows and picks the flow reaching furthest for each country; `DSD_PRICES_COICOP2018` beats the older flow and annual World Bank `FP.CPI.TOTL` for recency (`docs/sources.md`). Annual means for 2019–2025 match World Bank within 0.05%.

### 4. Rent

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/) `DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL` (`CP041`, actual rentals for housing, national, monthly).
- **Period & windowing:** 2019 annual mean -> year to September 2026 (`2026-Q3`): `112.19` (+12.2% vs 2019; 2025: `110.13`). Covers all existing tenants, not new leases alone.
- **Pipeline module & transformation:** `oecd_cpi.py` -> `step3_paid.py` (`rent_index_2019`, `comparable: true`; `rent_squeeze_index_2019 = 100 × rent / nominal_pay` = `89.99`, `estimate: true`, `provisional: true`, `comparable: false`).
- **Companion housing-cost burden:** [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/ilc_lvho07a/default/table) `ilc_lvho07a` (EU-SILC, ages 20–29, all households spending >40% of disposable income on housing, including utilities): 10.7 per 100 in 2019 -> 7.1 per 100 in 2025.
- **City rents ("Can I buy?", `home_rents.csv`):** Ministry of Housing SERPAVI `VDP001_01.csv` (`mivau_serpavi`): median monthly rent of every tax-declared flat lease, old and new, 6 cities, newest 2024 (2019 in brackets): Madrid €868.80 (€750.00), Barcelona €900.00 (€783.40), Valencia €680.80 (€500.00), Seville €668.30 (€560.00), Málaga €718.30 (€550.00), Bilbao €800.00 (from 2024 only). A starting figure the reader can change.
- **Why this source was chosen:** OECD `CP041` equals Eurostat HICP for Spain and provides monthly series back to 2019 (`docs/comparability/step3_paid.md`). SERPAVI is the only official city rent level that scripts can read; the routes that failed are in `docs/sources.md`.

### 5. Home prices, mortgages & "Can I buy?"

- **House prices:** [Bank for International Settlements](https://data.bis.org/topics/RPP) `WS_SPP` `Q.ES.N.628` (nominal residential property prices, national, all dwellings, quality-adjusted, compiled by Eurostat on INE data; API with bulk zip `WS_SPP_csv_flat.zip` fallback in `pipeline/sources/bis_rpp.py`). 2019 -> year to June 2026 (`2026-Q2`): `153.59` (+53.6% vs 2019, `estimate: true`; 2025: `144.82`). `housing_squeeze_index_2019` (`100 × 153.59 / 123.66`) = `124.21` (year to June 2026, `comparable: false`, `estimate: true`, `provisional: true`).
- **Home-loan rate:** [European Central Bank](https://data.ecb.europa.eu/data/datasets/MIR) `MIR.M.ES.B.A2C.A.R.A.2250.EUR.N` (new home loans to households, all fixation periods, annualised agreed rate, monthly; `pipeline/sources/mortgage_rates.py`). 2019 mean: `1.99%` -> year to September 2026 (`2026-Q3`): `2.80%` (2025: `2.71%`; latest single month October 2026: `3.00%`).
- **Payment index & payment squeeze:** `pipeline/harmonise/payment.py` & `step3_paid.py` (`_Payment`). Models a constant-deposit 30-year annuity at the period's mean loan rate times the house price index. `payment_index_2019` = `169.18` (+69.2% vs 2019, year to June 2026, `estimate: true`, `comparable: true`). `payment_squeeze_index_2019` (`100 × 169.18 / 123.66`) = `136.81` (+36.8% more of a pay packet, year to June 2026, `estimate: true`, `provisional: true`, `comparable: false`).
- **City house prices, lending rules & "Can I buy?":** **Included** (27 Dec 2026) for Madrid, Barcelona, Valencia, Seville, Málaga and Bilbao (`pipeline/sources/housing_esp.py`). Prices: Ministry of Transport and Housing `35103500.xls` table 4 (`mivau_valor_tasado`), appraised value of free-market homes per m², April to June 2026 (2019 average in brackets): Madrid €5,418.4 (€3,255.7), Barcelona €4,601.8 (€3,399.2), Valencia €2,972.8 (€1,438.8), Seville €2,652.3 (€1,692.2), Málaga €3,320.5 (€1,713.2), Bilbao €3,529.3 (€2,492.2). These are bank appraisals, not deed prices. Rules: a 20% deposit (estimate), loan payments within 35% of take-home pay (Bank of Spain guidance, estimate), a 25-year loan, about 1.5% notary and registry fees, and the regional transfer tax on resale homes (Madrid 6%, Catalonia 10% to 13% by slices of the price, Valencia 9%, Andalusia 7%, Bizkaia 4%). Savings: the European Central Bank deposit rate for Spain; the share-fund figure is a past EU average (ESMA, 7.6% a year over 2015 to 2024), so the savings account is shown first.
- **Why these sources were chosen:** BIS `WS_SPP` is the single selected series for all 18 economies. ECB `MIR` (`A2C.A`, all fixations) gives one definition across ten European countries (`mortgage_rates.py`); the ECB cost-of-borrowing series (`A2C.AM`) was not used because it covers euro-area countries only. No alternative source comparison for Spanish city home prices or lending rules is recorded in the repository.

### 6. Tax & take-home pay / data-only steps

- **Tax & take-home pay ("Can I buy?" only, `es_tax_law_2026`):** worked out from the 2026 law for a single adult without children: national and regional income tax (Madrid, Catalonia, Valencia, Andalusia, and Bizkaia's own system) plus 6.5% employee social security up to €5,101.20 a month. At €25,103 a year (National Statistics Institute, ages 25 to 34, part-time included, 2024), take-home pay runs from €19,913 (Catalonia) to €20,258 (Bizkaia), within 0.43% of OECD Taxing Wages 2025. Pay in Steps 1 to 4 stays before tax.
- **Step 2 (`public/data/getting-a-real-job.json`, data-only):**
  - Graduates aged 25–34 in non-degree jobs (`ISCO 4–9`): [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan/default/table) `lfsa_eoqgan` (`pipeline/sources/eurostat_overqual.py`), 37.1 per 100 (2019) -> 32.5 per 100 (2025). Head count (`× lfsa_egaed`, `estimate: true`): 717,811 -> 797,810.
  - Graduates all ages (15+) in non-degree jobs: ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A` (`ilostat_edu.py`), 37.3 per 100 (3,210,859) in 2019 -> 35.3 per 100 (3,548,299) in 2024.
  - Graduates aged 25–34 unemployed (% of labour force): ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A`, 11.5 per 100 (2019) -> 7.9 per 100 (2025).
  - No alternative source comparison is recorded in the repository.
- **Step 4 (`public/data/getting-a-life.json`, data-only):**
  - Living with at least one parent (`ilc_lvps08`, EU-SILC; `pipeline/sources/eurostat.py`, `step4_life.py`): ages 25–34, 46.4 per 100 (2019) -> 50.2 per 100 (2025). Head count (`× demo_pjangroup` 1 January population, `estimate: true`): 2,492,545 -> 2,796,972. Ages 18–24: 93.3 per 100 (2019) -> 95.3 per 100 (2025). Dependent students living away are counted as members of the parents' household.
  - No alternative source comparison is recorded in the repository.

## How fresh it is

The automated refresh (`.github/workflows/refresh-data.yml`, Mondays at 06:17 UTC) re-downloads every API source, verifies determinism and schemas, and opens a pull request only when all checks pass (never pushing to `main`). Release cadences and due windows are tracked in `data/refresh_schedule.json`.

| Figure | Publisher release cadence | Updated by | Latest period & why it stops |
|---|---|---|---|
| Home-loan rate (`ecb_mir`) | Monthly | Weekly automated refresh | October 2026 (newest published month; ratio uses year to Sep/Jun 2026) |
| Prices and rents (`oecd_cpi`) | Monthly | Weekly automated refresh | Year to Sep 2026 (`2026-Q3`, whole quarters only) |
| Hourly pay (`eurostat_lci`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`, provisional) |
| Jobs & NEET (`ilostat`, `eurostat`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`) |
| Open jobs (`eurostat_jvs`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`, provisional) |
| House prices (`bis_rpp`) | Quarterly | Weekly automated refresh | April to June 2026 (`2026-Q2`, newest published) |
| Second pay count (`oecd_wages`) | Yearly | Weekly automated refresh | 2025 |
| Graduates, housing overburden, living with parents | Yearly | Weekly automated refresh | 2025 (all-ages ILO graduates: 2024) |
| Young adults' pay (`ine_eaes`) | Yearly | Weekly automated refresh | 2024 (newest published by INE) |
| CPI basket notes & IMF grade | When method changes / yearly | Hand-saved (`data/manual/price_checks.json`) | Reviewed December 2026 |

**Hand-saved inputs:** Only Spain's CPI basket quotes and IMF adequacy mark in `data/manual/price_checks.json` (re-read once a year or after an INE methodology revision).

## Methodological caveats, flags & coverage limits

- **Pay covers all ages, and two official counts split:** `eurostat_lci` (`lc_lci_r2_q`) covers all ages rather than 25–34, and the `2026-Q3` rows carry Eurostat's `provisional` flag (`provisional=1`). Under `src/lib/verdict.ts`, hourly real pay (`99.92`, `same`) and yearly FTE real pay (`103.03`, `up`) disagree by more than 2 points in different directions, so Spain is shown as **split** and marked `comparable: false` on pay, rent-to-pay, house-price-to-pay, and payment-to-pay.
- **2021 EU Labour Force Survey break:** All Spain jobless, long-term jobless, NEET, and graduate measures carry `break_in_series=1` in 2021; part of any change since 2019 may reflect the redesigned survey.
- **Open jobs provisional flag & low vacancy level:** `job_openings` and `seekers_per_100_openings` for `2026-Q3` carry `provisional=1`. Spain reports far fewer open jobs than neighbouring EU countries (1,651 seekers per 100 openings in `2026-Q3`) with no Eurostat `"definition differs"` flag (`docs/comparability/step1_job.md`), so compare the trend since 2019 rather than the level.
- **NEET `"definition differs"` flag & table transition:** Eurostat flags Spain's NEET figures as `"definition differs"` (`docs/comparability/step1_job.md`). In addition, the 2019 annual baseline comes from `edat_lfse_20` while the `2026-Q3` value comes from `lfsi_neet_q`.
- **Survey unemployment vs registered unemployment:** Figures use the ILO survey definition, not Spain's registered unemployment count.
- **Estimates:** `house_price_index_2019`, `housing_squeeze_index_2019`, `rent_squeeze_index_2019`, `payment_index_2019`, `payment_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, and `with_parents_people` all carry `estimate=1`. The 30-year loan payment holds the deposit share constant across both years.
- **CPI leaves out owner-occupied housing:** Neither buying a home nor imputed rent enters Spain's CPI, so real pay ignores rising purchase costs.
- **All-tenant rents:** The rent index reflects existing leases as well as new ones, not market rents facing a newcomer.
- **Young adults' pay (`ine_eaes`) is single-source:** No second official 25–34 pay count checks INE's `EAES1588`, and no upstream method-change check is recorded.
- **Coverage limits:** "Can I buy?" prices are appraisals; city rents mix old and new leases and stop in 2024; the under-35 transfer-tax reductions and Madrid's main-home rebate are not modelled.

## How to check it yourself

Run from the repository root (Python 3.13, Node v24.22.1):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and published JSON match
```

Inspect Spain's rows directly (`ESP` is the ISO3 code in the data):

```sh
# Pay, living costs, rent, home prices and loan payment
awk -F, '$1=="ESP" && ($4=="real_pay_index_2019" || $4=="rent_index_2019" || $4=="house_price_index_2019" || $4=="payment_squeeze_index_2019")' data/clean/comparable_step3_paid.csv | tail -8

# Jobs, graduates, living with parents
awk -F, '$1=="ESP" && $4=="jobless_per_1000"' data/clean/comparable_step1_job.csv | tail -2
awk -F, '$1=="ESP" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="ESP" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2

# Second pay count, young adults' pay, mortgage rate and CPI notes
grep '^ESP,' data/clean/pay_checks.csv
grep '^ESP,' data/clean/youth_pay_annual.csv
grep '^ESP,' data/clean/mortgage_rates.csv | tail -2
grep '^ESP,' data/clean/inflation_counts.csv
```

To rebuild all 18 countries from scratch (about 0.9 GB first download): `npm run data` (there is no Spain-only build). Diff Spain's rows with `git diff -- data/clean | grep -E '^[+-]ESP,'`. Licences are recorded in `data/manual/source_licences.json`.

**Publisher pages:** [Eurostat labour cost index](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [INE Wage Structure Survey](https://www.ine.es/jaxiT3/Tabla.htm?t=28201) · [INE CPI Base 2025 method](https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf) · [ILOSTAT](https://ilostat.ilo.org/data/) · [Eurostat job vacancies](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) · [Eurostat over-qualification](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan/default/table) · [Eurostat living with parents](https://ec.europa.eu/eurostat/databrowser/view/ilc_lvps08/default/table) · [BIS house prices](https://data.bis.org/topics/RPP) · [ECB MIR loan rates](https://data.ecb.europa.eu/data/datasets/MIR)

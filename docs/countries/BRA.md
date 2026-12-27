# Brazil (BRA)

*Figures as of data built on 27 December 2026. Each is compared with Brazil's own 2019, in Brazilian reais (BRL).*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in Brazil, about 70 had no job and were actively looking for work in the year to September 2026, down from 154 out of every 1,000 in 2019 (about 2.11 million people, down from 5.13 million). Average monthly pay for employees aged 25 to 34 bought about 7% more in 2025 than it bought in 2019 after urban consumer prices rose, while a second official count for all jobs (ages 14 and older) bought 12.5% more in the year to September 2026 than in 2019. Rent took about 11% less of a 25-to-34-year-old's pay packet in 2025 than in 2019, but for metropolitan-area homes financed on a 30-year loan, the estimated monthly payment took about 18% more of pay in 2025 than in 2019 (excluding balance indexation).

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    ILO["ILOSTAT PNAD Continua BX:6355 jobless NEET EAR_EMTA EAR_EHRA EAR_EHRM edu"]
    PNAD["IBGE PNAD Continua annual microdata visit 1 and SIDRA 6390"]
    IPCA["IBGE IPCA rent SIDRA 1419 and 7060 item 2101001"]
    OECDP["OECD DSD_PRICES DF_PRICES_ALL _T monthly IPCA"]
    OECDE["OECD DSD_EARNINGS AGE_WAGE_GAP"]
    BIS["BIS WS_SPP Q.N.628 metro areas Central Bank"]
    BCB["Banco Central do Brasil SGS 20774"]
    CENS["IBGE Census SIDRA 1378 2010 and 10186 2022"]
    META["IBGE IPCA docs and IMF Art. IV Jul 2026"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["sources ilostat.py via adapters steps.py and harmonise step1_job.py"]
    P2["sources pnadc.py and ilostat_edu.py via harmonise step2_real_job.py"]
    P3["sources ilostat.py ibge_ipca.py oecd_cpi.py oecd_earnings.py bis_rpp.py mortgage_rates.py via harmonise step3_paid.py and payment.py"]
    PC["sources pay_second.py and pipeline price_checks.py"]
    P4["sources ibge_census.py via harmonise step4_life.py"]
    C1["data clean comparable_step1_job.csv jobless.csv long_jobless.csv neet.csv"]
    C2["data clean comparable_step2_real_job.csv"]
    C3["data clean comparable_step3_paid.csv pay.csv pay_checks.csv mortgage_rates.csv inflation_counts.csv inflation_methods.csv"]
    C4["data clean comparable_step4_life.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["public data getting-a-job.json to Jobs /"]
    J2["public data getting-a-real-job.json data only"]
    J3["public data getting-paid.json and price-checks.json to Pay Inflation Rent Buying /getting-paid/"]
    J4["public data getting-a-life.json data only"]
    JH["Can I buy /getting-paid/#can-i-buy not included"]
  end

  ILO --> P1 --> C1 --> J1

  PNAD --> P2
  ILO --> P2
  P2 --> C2 --> J2

  ILO --> P3
  IPCA --> P3
  OECDP --> P3
  OECDE --> P3
  BIS --> P3
  BCB --> P3
  PNAD --> PC
  META --> PC
  P3 --> C3 --> J3
  PC --> C3

  CENS --> P4 --> C4 --> J4

  J3 -.-> JH
```

## Metric-by-metric methodology & source rationale

"Year to September 2026" means the unweighted average of the four consecutive quarters ending with 2026-Q3; "2019" means the 2019 annual average.

### 1. Jobs

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Looking for work (15–24) | ILOSTAT (`rplumber.ilo.org`), IBGE PNAD Contínua `BX:6355`: `UNE_TUNE_SEX_AGE_NB_A` / `_Q` and `POP_XWAP_SEX_AGE_NB_A` / `_Q` | 2012–2026; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/ilostat.py`, `pipeline/adapters/steps.py`, `pipeline/harmonise/step1_job.py`; thousands converted to people, divided by same-survey population × 1,000 | 154.1 per 1,000 (5,129,829 people) | 70.3 per 1,000 (2,107,103 people) |
| Looking for work (25–34) | Same ILOSTAT / PNAD Contínua `BX:6355` series | 2012–2026; annual to 2025, 4-quarter mean to `2026-Q3` | Same module & transformation on ages 25–34 | 99.0 per 1,000 (3,381,133 people) | 45.4 per 1,000 (1,471,416 people) |
| Looking for 12 months or more (15–24) | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` / `_Q` (`BX:6355`) | 2016–2026; annual to 2025, 4-quarter mean to `2026-Q3` | Same module; divided by same-survey population × 1,000 | 59.66 per 1,000 (1,986,702 people) | 19.06 per 1,000 (571,119 people) |
| Not in employment, education or training (15–24) | ILOSTAT `EIP_NEET_SEX_NB_A` / `_Q` (`BX:6355`) | 2012–2026; annual to 2025, 4-quarter mean to `2026-Q3` | Same module; divided by same-survey population × 1,000 | 239.9 per 1,000 | 183.8 per 1,000 |
| Open jobs & seekers per 100 openings | Not covered | None | Not in `pipeline/sources/job_openings.py` | — | — |
| Usual unemployment rate (15–24, reference table only) | World Bank WDI `SL.UEM.1524.ZS` (`data/clean/jobless.csv`) | Annual, 2019 and 2025 | `pipeline/sources/worldbank.py`; percent of labour force | 27.1% (271 per 1,000 in labour force) | 14.0% (140 per 1,000 in labour force) |

- **Why these sources were chosen over alternatives:**
  - `BX:6355` (PNAD Contínua, asking from age 14 with a 30-day search window) is Brazil's single unbroken ILOSTAT survey series.
  - **Open jobs excluded:** Tested on 22 December 2026 (`pipeline/sources/job_openings.py`): ILOSTAT has no vacancy indicator for Brazil; OECD `DSD_OLAB@DF_OIALAB_INDIC` has no series for Brazil; and the official job register (CAGED) records hires rather than open vacancies.

### 2. Pay

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Primary pay (25–34, nominal & real index) | ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` (`AGE_10YRBANDS_Y25-34`, `BX:6355`, mean gross monthly pay, main job), deflated by OECD monthly IPCA (`_T`) | 2019–2025; annual | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | Nominal 100.0; Real 100.0 | 2025: Nominal 150.06 (+50.1%); Real 107.16 (+7.2%) |
| Second pay check | IBGE SIDRA table `6390` (variable `5929`, usual nominal pay from all jobs, ages 14+) | 2019–`2026-Q3`; rolling quarters filtered to calendar quarters | `pipeline/sources/pay_second.py` (`ibge_pnadc_pay`), `pipeline/price_checks.py`, `data/clean/pay_checks.csv`; divided by `2026-Q3` CPI (`144.62`) | R$2,284.00 (index 100.0) | `2026-Q3`: R$3,715.75; Real 112.50 (+12.5%) |
| Young hourly pay vs older (15–24 vs 25+) | ILOSTAT `EAR_EHRA_SEX_AGE_NB_A` (mean hourly pay, main job) | 2012–2025; annual | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step3_paid.py`, `data/clean/pay.csv` (`comparable=1`) | R$7.89 vs R$15.76/hr (50.0¢ per R$1) | 2025: R$11.97 (R$8.55 in 2019 prices) vs R$22.75/hr (52.6¢ per R$1) |
| Youth median hourly pay index (15–24) | ILOSTAT `EAR_EHRM_SEX_AGE_NB_A` | 2019–2025; annual | `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | 100.0 | 2025: 151.51 |
| Full-time youth wage ratio (15–24 vs 25–54) | OECD `DSD_EARNINGS@AGE_WAGE_GAP` (`Y_PA_WP`, mean) | 2012–2024; annual | `pipeline/sources/oecd_earnings.py`; `100 − gap` (`comparable=1`) | 50.9¢ per R$1 | 2024: 52.0¢ per R$1 |

- **Agreement under `src/lib/verdict.ts` (±1% rule):** Both official counts move in the same direction by more than 1% (`disagree=false`):
  - Pay: `107.16` (2025, ages 25–34, direction `up`) vs `112.50` (`2026-Q3`, ages 14+ all jobs, direction `up`; difference `5.34` points).
  - Rent-to-pay: `89.49` (2025) vs `85.56` (`2026-Q3`, both `down`).
  - Loan payment-to-pay: `118.41` (2025) vs `118.37` (`2026-Q3`, both `up`).
  - Brazil is counted in cross-country headline comparisons for Pay and Rent, but placed in the urban-only group (`group="urban"`) for Buying because BIS house prices cover metropolitan areas only (`cityHomes` in `src/lib/verdict.ts`).
- **Why these sources were chosen over alternatives:** Brazil has an unbroken 2019–2025 ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` series for ages 25–34 with no survey break, so it passes the pipeline's primary pay rule (`_pay_levels` in `pipeline/harmonise/step3_paid.py`). Brazil is not covered by OECD `AV_AN_WAGE`. Quarterly PNAD Contínua tables do not publish a 25–34 age band (`docs/v2/freshness-table.md`), so primary pay stays annual at 2025 while the all-ages SIDRA `6390` check runs to `2026-Q3`.

### 3. Inflation

- **Official agency & dataset:** OECD monthly national CPI (`OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0`, `_T`, methodology `N`), carrying IBGE's IPCA index.
- **Period, frequency & window:** Monthly from 2018; 2019 = `100.0`; 2025 = `140.03` (+40.0%); 4-quarter mean ending `2026-Q3` = `144.62` (+44.6%).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`OLD_FLOW`), `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Owner-occupied housing, IMF mark & `inflation_counts`:** `own_home = not_counted`. IMF Article IV mark for Prices: **`A`** (July 2026, page 86, [report PDF](https://www.imf.org/-/media/files/publications/cr/2026/english/1braea2026001.pdf)). `data/clean/inflation_counts.csv` records as **counted**: rent (`Aluguel`), private health plans (`Plano de saúde`), and yearly car ownership tax (`IPVA`). Recorded as **left out**: buying a home (cash or instalments), imputed rents/transactions for owners' homes, home-loan instalments and interest, and rural areas (IPCA covers urban families in 16 areas earning 1 to 40 minimum wages).
- **Why this source was chosen over alternatives:** Uses monthly OECD national CPI for consistent 4-quarter windowing (`pipeline/sources/oecd_cpi.py`). World Bank `FP.CPI.TOTL` (`data/clean/cpi.csv`) is annual only.

### 4. Rent

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Rent index | IBGE IPCA residential rent (`2101001.Aluguel residencial`, `c315/7448`, `v/63`): SIDRA table `1419` (2019) + table `7060` (Jan 2020 onward) | Jan 2019–`2026-Q3`; monthly percent changes chained without gaps | `pipeline/sources/ibge_ipca.py`, `pipeline/harmonise/step3_paid.py`; chained from Jan 2019, rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | 2025: 134.29; `2026-Q3`: 139.21 (+39.2%) |
| Rent-to-pay squeeze | `rent_index_2019` ÷ ILOSTAT 25–34 nominal pay index | 2019–2025; matched annual window | `pipeline/harmonise/step3_paid.py` (`pay_index=150.06`, `cost_index=134.29`, `comparable=1`, `estimate=1`) | 100.0 | 2025: 89.49 (−10.5%) |
| Typical city rent & overburden | Not covered | None | Not collected | — | — |

- **Why these sources were chosen over alternatives:** OECD `CP041` carries no series for Brazil (`pipeline/sources/oecd_cpi.py`), so the pipeline pulls IBGE's own residential-rent sub-item directly from SIDRA API (`pipeline/sources/ibge_ipca.py`). No Brazilian city rent-level source comparison is recorded in the repository (`docs/comparability/step3_paid.md`).

### 5. Home prices, mortgages & "Can I buy?"

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| House price index (metropolitan areas) | BIS `WS_SPP`, key `Q.BR.N.628` (nominal, new & existing homes in metropolitan areas, Central Bank of Brazil) | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/bis_rpp.py` (API, bulk zip fallback), `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | 2025: 138.23; `2026-Q3`: 144.53 (+44.5%) |
| Home price to pay | `house_price_index_2019` ÷ ILOSTAT 25–34 nominal pay index | 2019–2025; matched annual window | `pipeline/harmonise/step3_paid.py` (`pay_index=150.06`, `cost_index=138.23`, `comparable=1`, `estimate=1`) | 100.0 | 2025: 92.12 (−7.9%) |
| New home-loan rate | Banco Central do Brasil `SGS 20774` (new real-estate loans to households, market & regulated rates, **without** TR/IPCA indexer) | Jan 2019–Oct 2026; monthly | `pipeline/sources/mortgage_rates.py`, `pipeline/adapters/rates.py`, `data/clean/mortgage_rates.csv` (`comparable=0`) | 7.74% (2019 mean) | 2025: 10.57%; `2026-Q3`: 11.02%; Oct 2026: 10.69% |
| Monthly loan payment index | `house_price_index_2019` × 30-year annuity factor at `SGS 20774` | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/payment.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | 2025: 177.68; `2026-Q3`: 192.59 (+92.6%) |
| Loan payment to pay | `payment_index_2019` ÷ ILOSTAT 25–34 nominal pay index | 2019–2025; matched annual window | `pipeline/harmonise/step3_paid.py` (`pay_index=150.06`, `cost_index=177.68`, `comparable=1`, `estimate=1`) | 100.0 | 2025: 118.41 (+18.4%) |
| City prices, lending rules & "Can I buy?" | **Not included** in `public/data/home-affordability.json` | None | `pipeline/home.py` excludes `BRA` | — | — |

- **Why these sources were chosen over alternatives:**
  - BIS offers only one selected series for Brazil, covering metropolitan areas only (`docs/comparability/step3_paid.md`).
  - Banco Central do Brasil `SGS 20774` is an open JSON endpoint under ODbL (`pipeline/sources/mortgage_rates.py`). No alternative Brazilian mortgage-rate series comparison is recorded in the repository.
  - **Why excluded from "Can I buy?":** No Brazilian city-level sale prices, city rents, lending rules, or take-home tax calculation have been collected.

### 6. Tax & take-home pay and data-only steps

- **Tax & take-home pay:** Not covered. Pay figures are before tax. No alternative Brazilian tax source comparison is recorded in the repository.
- **Data-only — Step 2 (`public/data/getting-a-real-job.json`, `data/clean/comparable_step2_real_job.csv`):**
  - *Graduates aged 25–34 in jobs not needing a degree (ISCO 4–9):* IBGE PNAD Contínua annual microdata, visit 1 (`VD3004=7`, `VD4002=1`, first digit of `V4010` COD code, calibrated weight `V1032`; `pipeline/sources/pnadc.py`). `2019`: **30.6 per 100** (1,788,151 people, `estimate=1`) → `2025`: **29.3 per 100** (2,125,045 people, `estimate=1`). COD group 0 also holds military police and firefighters, so they are excluded (`docs/comparability/step2_real_job.md`).
  - *Graduates all ages (15+) in ISCO 4–9:* ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A` (`comparable=1`). `2019`: **29.1 per 100** (5,499,070) → `2025`: **29.3 per 100** (7,267,052).
  - *Graduate unemployment rate (25–34, ISCED 5–8, labour force):* ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A` (`comparable=1`). `2019`: **7.9 per 100** → `2025`: **4.0 per 100**.
  - *Source rationale:* IBGE SIDRA aggregates have no occupation × education × age table, and ILOSTAT does not cross all three dimensions, so the pipeline reads the ~190 MB/year public fixed-width microdata directly (`docs/comparability/step2_real_job.md`, `pipeline/sources/pnadc.py`).
- **Data-only — Step 4 (`public/data/getting-a-life.json`, `data/clean/comparable_step4_life.csv`):**
  - *Adults living with parents:* IBGE Census via SIDRA API (`pipeline/sources/ibge_census.py`): table `1378` (2010 full count, collective single-person households excluded from total) and table `10186` (2022 sample, private households). Child or stepchild of the household head (`Filho(a)` / `Enteado(a)`). Ages 25–34 (`comparable=1`): `2010`: **25.5 per 100** (8,333,426 people) → `2022`: **24.5 per 100** (7,479,559 people). Ages 20–24 (`comparable=0`, wrong age band vs 18–24 reference): `2010`: **51.7 per 100** → `2022`: **50.3 per 100**. No 2019 figure exists.
  - *Source rationale:* No SIDRA table of annual PNAD Contínua crosses relationship to head with age (`docs/comparability/step4_life.md`).

## How fresh it is

The automated workflow (`.github/workflows/refresh-data.yml`) runs **every Monday at 06:17 UTC** without API keys and opens a pull request only if every gate passes. Release cadences from `data/refresh_schedule.json`:

| Figure | Publisher release cadence | Updated by | Latest period & stop reason |
|---|---|---|---|
| Home-loan rate (`bcb_sgs`) | Monthly | Automated Monday refresh | Oct 2026 (`2026-Q3` mean): newest published |
| Consumer prices (`oecd_cpi`) & rent (`ibge_ipca`) | Monthly | Automated Monday refresh | `2026-Q3`: whole quarters only |
| Jobless, long-term jobless, NEET (`ilostat`) | Quarterly | Automated Monday refresh | `2026-Q3`: newest published |
| House prices (`bis_rpp`) | Quarterly | Automated Monday refresh (bulk zip fallback) | `2026-Q3`: newest published |
| Second pay check (`ibge_pnadc_pay`, SIDRA 6390) | Monthly (rolling 3 months) | Automated Monday refresh | `2026-Q3`: calendar quarters only |
| Primary pay (25–34, `ilostat`) | Yearly | Automated Monday refresh | 2025: quarterly tables lack 25–34 |
| Graduates 25–34 (`ibge_pnadc`) | Yearly (May) | Manual year bump in `pipeline/sources/pnadc.py` (`YEARS`), then automated run | 2025: newest year listed |
| Living with parents (`ibge_census`) | Decade (census) | Manual table ID update in `pipeline/sources/ibge_census.py` | 2022: newest census |
| Inflation basket notes (`data/manual/price_checks.json`) | Annual manual review | Hand-saved file | Checked Dec 2026; review yearly |

## Methodological caveats, flags & coverage limits

- **Loan rate is not full borrowing cost (`comparable=0` on `mortgage_rate`):** Banco Central do Brasil `SGS 20774` excludes the reference rate (`TR`) or inflation index (`IPCA`) added to the loan balance ([reporting manual Documento 3050](https://www.bcb.gov.br/content/estabilidadefinanceira/Documents/Leiaute_de_documentos/scrdoc3050/Instrucoes_de_preenchimento_Documento_3050.pdf)). Actual borrower payments are higher than a plain calculation at the reported rate suggests, and the 2019→2025 change may be distorted.
- **Urban-only house prices — excluded from headline Buying count:** BIS `WS_SPP` covers metropolitan areas only (new and existing homes). Although `comparable=1` in CSV, `src/lib/verdict.ts` places Brazil in `group="urban"` so metropolitan prices stay out of the national Buying count.
- **No `provisional=1` flags and no `break_in_series=1` flags from 2018 onward** appear on Brazil's rows in `comparable_step1_job.csv` through `comparable_step4_life.csv`.
- **Estimate flags (`estimate=1`):** `rent_index_2019` (chained monthly changes), `rent_squeeze_index_2019`, `house_price_index_2019`, `housing_squeeze_index_2019`, `payment_index_2019`, `payment_squeeze_index_2019`, `grads_in_nongrad_jobs_per_100` and `_people`, and `youth_hourly_pay_ppp`.
- **Two pay counts differ in magnitude, not direction:** Primary pay covers employees aged 25–34 (main job, 2025: `+7.2%` real); the second count covers all jobs aged 14+ (`2026-Q3`: `+12.5%` real).
- **Urban-only consumer prices & rents:** IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rural households are excluded.
- **Demographic shift:** Head counts fall faster than counts per 1,000 because the 15–24 population shrank after 2019 (`docs/DECISIONS.md`). Compare per 1,000.
- **Census household definition:** `ibge_census` counts children and stepchildren of the household head, missing a young adult who heads a household containing a parent, as well as daughters-in-law and sons-in-law. No 2019 baseline exists.
- **Coverage limits:** No open-jobs count, no city rent levels, no city house prices, no tax/take-home model, excluded from "Can I buy?".
- **Licences (`data/manual/source_licences.json`):** IBGE sources (`cpi_bra`, `ibge_ipca`, `ibge_pnadc`, `ibge_census`, `pay_bra`) are `quoted_with_credit` (no named open licence; Internet Archive copy checked); Banco Central do Brasil `bcb_sgs` is **`share_alike` (ODbL)**; ILOSTAT is CC BY 4.0; OECD and BIS are open with attribution; IMF Article IV is `quoted_with_credit`.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and public JSONs match
.venv/bin/python -m pytest tests/pipeline/test_br.py tests/pipeline/test_mortgage_rates.py \
  tests/pipeline/test_harmonise_step3_paid.py
```

Inspect Brazil's rows (`BRA`):

```sh
awk -F, '$1=="BRA" && $4=="real_pay_index_2019"' data/clean/comparable_step3_paid.csv | tail -2
awk -F, '$1=="BRA" && $4=="rent_squeeze_index_2019"' data/clean/comparable_step3_paid.csv | tail -2
awk -F, '$1=="BRA" && $4=="payment_squeeze_index_2019"' data/clean/comparable_step3_paid.csv | tail -2
awk -F, '$1=="BRA" && $4=="jobless_per_1000"' data/clean/comparable_step1_job.csv | tail -2
awk -F, '$1=="BRA" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="BRA" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2
grep '^BRA,' data/clean/pay.csv | tail -2
grep '^BRA,' data/clean/pay_checks.csv
grep '^BRA,' data/clean/mortgage_rates.csv | tail -2
```

To re-download every source and rebuild (~0.9 GB first run): `npm run data`, then inspect Brazil with `git diff -- data/clean | grep -E '^[+-]BRA,'`.

**Direct publisher links:**
[PNAD Contínua](https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html) ·
[IBGE SIDRA 6390](https://sidra.ibge.gov.br/tabela/6390) ·
[IBGE IPCA 7060](https://sidra.ibge.gov.br/tabela/7060) ·
[IBGE Census](https://sidra.ibge.gov.br/pesquisa/censo-demografico/series-temporais) ·
[Banco Central SGS 20774](https://dadosabertos.bcb.gov.br/dataset/20774-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-direcionados---pessoas-fisicas---fi) ·
[ILOSTAT](https://ilostat.ilo.org/data/) ·
[BIS `WS_SPP`](https://data.bis.org/topics/RPP) ·
[OECD Data Explorer](https://data-explorer.oecd.org/)

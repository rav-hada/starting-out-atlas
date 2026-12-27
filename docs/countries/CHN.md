# China (CHN)

*Figures as of data built on 27 December 2026. Each is compared with China's own 2019, in yuan.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Average yearly pay before tax in China's urban non-private units (state, collective, joint-stock, and foreign-invested units with 5 or more staff) rose 43% between 2019 and 2025 while consumer prices rose 6%, so pay bought 35% more — and urban private-firm pay rose 26% after prices (53,604 yuan in 2019 to 71,590 yuan in 2025). Existing-home prices across 70 large and medium cities fell 17% between 2019 and the year to September 2026, and new personal housing-loan rates fell from 5.59% in 2019 to 3.05% in the year to September 2026, cutting the estimated monthly payment on a 30-year loan by 39% (or 55% against non-private pay in 2025). An international model with no Chinese survey data estimates that 72 out of every 1,000 people aged 15 to 24 were out of work and looking in 2025 (up from 53 in 2019), so China is kept out of cross-country counts for both jobs and pay.

"Year to September 2026" means the mean of the four quarters ending in September 2026. "2019" means the 2019 annual mean.

## End-to-end data flow

```mermaid
flowchart LR
    subgraph Sources["Official agencies & series"]
        S_ILO["ILOSTAT modelled UNE_2UNE, EIP_2EET & UN POP_2WAP"]
        S_NBS["NBS yearly urban non-private wage releases"]
        S_NBS_P["NBS urban private wage press releases in price_checks.json"]
        S_OECD_P["OECD DSD_PRICES _T national CPI monthly"]
        S_BIS["BIS WS_SPP Q.CN.N.628 70 cities existing homes"]
        S_PBOC["PBoC Monetary Policy Report PDFs -> pboc_mortgage_rates.json"]
        S_MAN["data/manual/price_checks.json CPI notes & IMF grade"]
    end

    subgraph Pipeline["Pipeline scripts & clean tables"]
        P_JOB["ilostat_youth.py -> step1_job.py"]
        P_PAID["nbs_wages.py, oecd_cpi.py, bis_rpp.py, mortgage_rates.py -> step3_paid.py"]
        P_CHK["price_checks.py"]
        C_CSV["data/clean/comparable_step1_job.csv, comparable_step3_paid.csv, pay_checks.csv, mortgage_rates.csv, inflation_counts.csv"]
    end

    subgraph Views["Published JSON & site views"]
        J_JOB["public/data/getting-a-job.json -> Jobs / modelled, uncounted"]
        J_PAID["public/data/getting-paid.json -> Pay, Inflation, Buying /getting-paid/ no rent"]
        J_CHK["public/data/price-checks.json -> Pay check & CPI notes /getting-paid/"]
        J_DATA["getting-a-real-job.json & getting-a-life.json -> 0 series"]
        J_CIB["Can I buy? /getting-paid/#can-i-buy -> not included"]
    end

    S_ILO --> P_JOB
    S_NBS --> P_PAID
    S_OECD_P --> P_PAID
    S_BIS --> P_PAID
    S_PBOC --> P_PAID
    S_NBS_P --> P_CHK
    S_MAN --> P_CHK

    P_JOB --> C_CSV
    P_PAID --> C_CSV
    P_CHK --> C_CSV

    C_CSV --> J_JOB
    C_CSV --> J_PAID
    C_CSV --> J_CHK
    P_JOB -.-> J_DATA
    P_PAID -.-> J_CIB
```

## Metric-by-metric methodology & source rationale

### 1. Jobs

China publishes no survey on ILO terms; its official youth jobless rate covers towns only, ages 16–24, excluding students, and is not convertible to per 1,000 of the whole age group ([note](../comparability/step1_job.md)).

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Looking for work, 15–24 | [ILOSTAT](https://ilostat.ilo.org/data/) modelled estimate `UNE_2UNE_SEX_AGE_NB_A` / UN `POP_2WAP_SEX_AGE_NB_A` | 2019 -> 2025 (annual) | `pipeline/sources/ilostat_youth.py`, `pipeline/harmonise/step1_job.py`; `1000 × count / UN pop` (`comparable: false`, `estimate: true`) | 52.6/1,000 (8,675,994) -> 72.4/1,000 (11,839,058) |
| Not in work, education or training (NEET), 15–24 | ILOSTAT modelled estimate `EIP_2EET_SEX_NB_A` / UN `POP_2WAP_SEX_AGE_NB_A` | 2019 -> 2025 (annual) | Same modules (`comparable: false`, `estimate: true`) | 112.9/1,000 -> 114.9/1,000 |
| Looking for work, 25–34 | Not covered | — | No ILOSTAT survey or modelled series | — |
| Looking for 12+ months, 15–24 | Not covered | — | No ILOSTAT duration series; NBS portal `data.stats.gov.cn` returned HTTP 403 | — |
| Open jobs, all ages | Not covered | — | No ILOSTAT or OECD `DSD_OLAB@DF_OIALAB_INDIC` series | — |

**Why these sources were chosen:** The ILO modelled estimate is the only open source covering ages 15–24 back to 2019 on a per-1,000-of-population definition (`docs/comparability/step1_job.md`). NBS monthly English press releases report only all-age urban surveyed unemployment, and `data.stats.gov.cn` returned HTTP 403. Because the ILO states imputed values should not be used to compare countries, both series are marked `comparable: false` and `coverage: partial (modelled_estimate)`.

### 2. Pay

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Primary pay series (all ages, urban **non-private** units, gross yearly mean) | [National Bureau of Statistics](https://www.stats.gov.cn/sj/zxfb/202605/t20260515_1963707.html) yearly press releases (2019, 2021, 2023, 2024, 2025 URLs in `pipeline/sources/nbs_wages.py`) | 2019 -> 2025 (annual; 2020 and 2022 derived from next year's release as `figure − increase`) | `pipeline/sources/nbs_wages.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable: false`, `urban_only`) | Nominal +43.03% (`143.03`); after prices `real_pay_index_2019` = `134.92` (+34.92%) |
| Second pay count (all ages, urban **private** firms, gross yearly mean) | [National Bureau of Statistics](https://www.stats.gov.cn/english/PressRelease/202605/t20260518_1963740.html) private-unit releases (hand-saved in `data/manual/price_checks.json`) | 2019 -> 2025 (annual) | `pipeline/price_checks.py`; divided by China CPI | 53,604 -> 71,590 CNY; after prices `real_pay_index` = `125.98` (+25.98%) |

**Agreement / split under `src/lib/verdict.ts` (±1% rule):** Both non-private (`134.92`, +34.9%) and private (`125.98`, +26.0%) real pay are well above 101 (`"up"`), so they agree on direction — though they differ in magnitude, and **both exclude rural work, the self-employed, and ages-only breakdowns**. For loan payments against pay, `payment_squeeze_index_2019` (`44.81`) and the private-firm check (`48.00`) both show `"down"`. China remains **excluded from cross-country counts** (`comparable: false`, `coverage: partial (urban_only)`).

**Why these sources were chosen:** Neither ILOSTAT (`EAR_EMTA_SEX_AGE_NB_A`) nor OECD (`DSD_EARNINGS@AV_AN_WAGE` or `AGE_WAGE_GAP`) publishes China pay series. The NBS Statistical Yearbook tables (4-7 to 4-13) split by ownership and industry with no age breakdown, and `data.stats.gov.cn` returned HTTP 403 (`docs/comparability/step3_paid.md`). NBS annual press releases answer directly and cross-check overlapping years (2023 and 2024 are verified across adjacent releases in `nbs_wages.py`).

### 3. Inflation

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/) `OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0` (`CHN.M.N.CPI.IX._T.N._Z`, national CPI, monthly).
- **Period & windowing:** 2019 annual mean -> 2025: `106.01` (matched to 2025 NBS pay); newest window `2026-Q3`: `106.73` (+6.7% vs 2019).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`OLD_FLOW`) -> `pipeline/harmonise/step3_paid.py` (rebased 2019 = 100).
- **Owner-housing treatment & IMF mark (`data/clean/inflation_methods.csv`, `inflation_counts.csv`):** `own_home: as_if_rented`. Counts tenant rent and owner-occupied housing services (imputed rent, small weight in China's basket); leaves out buying a home (citing a 2010 UNECE paper by an NBS author). Home-loan interest and health insurance status are unconfirmed. IMF Data Adequacy Assessment grade: **B** (February 2026 Article IV report, p. 92), noting that China does not publish item weights, so outsiders cannot verify the basket.
- **Why this source was chosen:** OECD `OLD_FLOW` reaches `2026-Q3`, ahead of annual World Bank `FP.CPI.TOTL` (`docs/sources.md`).

### 4. Rent

- **Rent index & rent squeeze:** **Not covered.** No open rent index running back to 2019 was found: OECD `CP041` has no China series, `data.stats.gov.cn` returned HTTP 403 to scripts, and NBS press releases give only year-on-year changes, which have not been tested as a chained index ([note](../comparability/step3_paid.md)).
- **City rents:** Not covered. No alternative source comparison for Chinese city rents is recorded in the repository.

### 5. Home prices, mortgages & "Can I buy?"

- **House prices:** [Bank for International Settlements](https://data.bis.org/topics/RPP) `WS_SPP` `Q.CN.N.628` (nominal, **70 large and medium cities, existing homes only**, derived by BIS from NBS city indexes; API with bulk zip fallback in `pipeline/sources/bis_rpp.py`). 2019 -> 2025: `86.37`; year to September 2026 (`2026-Q3`): `82.60` (-17.4% vs 2019, `estimate: true`, `coverage: partial (urban_only)`). `housing_squeeze_index_2019` (`100 × 86.37 / 143.03`) = `60.39` (2025, `comparable: false`, `estimate: true`, `urban_only`).
- **Home-loan rate:** [People's Bank of China, Monetary Policy Report](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html) (weighted average rate on new personal housing loans in the last month of each quarter, PDF only, **copied by hand** into `data/manual/pboc_mortgage_rates.json`, one PDF path recorded per row; `pipeline/sources/mortgage_rates.py`). 2019 mean: `5.59%` -> 2025: `3.08%` -> year to September 2026 (`2026-Q3`): `3.05%` (`comparable: false`).
- **Payment index & payment squeeze:** `pipeline/harmonise/payment.py` & `step3_paid.py` (`_Payment`, 30-year annuity, constant deposit share). `payment_index_2019` = `64.10` (2025) and `61.12` (`2026-Q3`, `estimate: true`; marked `comparable: true` in the CSV table even though the underlying prices are 70 cities only). `payment_squeeze_index_2019` (`100 × 64.10 / 143.03`) = `44.81` (2025, `comparable: false`, `estimate: true`, `urban_only`).
- **City house prices in yuan, lending rules & "Can I buy?":** Not covered. China is **excluded from `/getting-paid/#can-i-buy`**; no search for city yuan prices, lending rules, or buying fees is recorded in the repository.
- **Why these sources were chosen:** BIS `WS_SPP` is the single selected series for all 18 economies; no national (non-70-city) house-price series exists in BIS for China. PBoC Monetary Policy Reports are the official central-bank source for new personal housing-loan rates, though published only as PDFs.

### 6. Tax & take-home pay / data-only steps

- **Tax & take-home pay:** Not covered. Pay is before tax. No search for a China tax source is recorded in the repository.
- **Step 2 (`public/data/getting-a-real-job.json`, data-only):** 0 series. ILOSTAT holds only the 2000 census (dropped because it ends before 2019), NBS 2020 census tables are images without an education × occupation cross-tabulation, and `data.stats.gov.cn` returned HTTP 403 (`docs/comparability/step2_real_job.md`).
- **Step 4 (`public/data/getting-a-life.json`, data-only):** 0 series. UN Demographic Yearbook table 327 has 0 records for China, and NBS 2010/2020 census table lists contain no relationship-to-head × age table (`docs/comparability/step4_life.md`).

## How fresh it is

The automated refresh (`.github/workflows/refresh-data.yml`, Mondays at 06:17 UTC) updates API sources only and opens a pull request when checks pass (never pushing to `main`). China's pay and loan-rate inputs require manual updates (`data/refresh_schedule.json`).

| Figure | Publisher release cadence | Updated by | Latest period & why it stops |
|---|---|---|---|
| Jobs modelled estimates (`ilostat`) | Yearly | Weekly automated refresh | 2025 (newest published) |
| Consumer prices (`oecd_cpi`) | Monthly | Weekly automated refresh | Year to Sep 2026 (`2026-Q3`, whole quarters) |
| House prices (`bis_rpp`, 70 cities) | Quarterly (~3 months lag) | Weekly automated refresh | July to September 2026 (`2026-Q3`) |
| Home-loan rate (`pboc_mpr`) | Quarterly (~6 weeks lag) | Hand-saved (`data/manual/pboc_mortgage_rates.json`) | July to September 2026 (`2026-Q3`) |
| Non-private urban pay (`nbs_wages`) | Yearly (May) | Hand-added URL in `pipeline/sources/nbs_wages.py` | 2025 (2026 release due May 2027) |
| Private-firm urban pay (`pay_checks.csv`) | Yearly (May) | Hand-saved (`data/manual/price_checks.json`) | 2025 (same) |
| CPI basket notes & IMF grade | Yearly / when method changes | Hand-saved (`data/manual/price_checks.json`) | Reviewed December 2026 |

**Hand-saved inputs:** PBoC quarterly mortgage rate (add to `data/manual/pboc_mortgage_rates.json`, or run `npm run refresh:local -- --add <file>`), NBS non-private release URL each May (`pipeline/sources/nbs_wages.py`), NBS private-firm pay each May and CPI notes annually (`data/manual/price_checks.json`).

## Methodological caveats, flags & coverage limits

- **Modelled jobs data without national survey inputs:** ILOSTAT's 15–24 jobless and NEET rows are imputed models (`estimate=1`, `comparable=0`, `coverage: partial/modelled_estimate`). Small year-to-year moves should not be over-interpreted.
- **Urban-only, all-ages pay excluding private firms, self-employed, and rural workers:** Both NBS series cover all ages (no official pay-by-age series was found). Primary non-private pay (`+34.9%` after prices) outpaced private-firm pay (`+26.0%`), and published levels reflect changing surveyed units (NBS also reports slightly different "comparable-basis" growth).
- **70-city existing homes only:** BIS `Q.CN.N.628` covers existing homes in 70 large and medium cities (`coverage: partial/urban_only`), excluding new flats and smaller cities. Note `payment_index_2019` carries `comparable=1` in the CSV even though it builds on those 70 cities; `payment_squeeze_index_2019` and `housing_squeeze_index_2019` are `comparable=0`.
- **Unpublished CPI weights & IMF grade B:** The IMF notes that NBS does not publish item weights; housing carries a small weight and owner-occupied housing enters as imputed rent rather than purchase price.
- **Loan-rate & payment estimates:** PBoC reports quarter-end-month weighted average rates (not full monthly averages); `mortgage_rate` is `comparable=0`. The 30-year annuity calculation ignores deposits, fees, and local lending rules.
- **Major coverage gaps:** Missing rent index, city rents, city prices in yuan, tax/take-home pay, 25–34 jobless, long-term jobless, open jobs, Step 2 graduate over-qualification, Step 4 living with parents, and **not included in "Can I buy?"**.

## How to check it yourself

Run from the repository root (Python 3.13, Node v24.22.1):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and published JSON match
.venv/bin/python -m pytest tests/pipeline/test_china.py tests/pipeline/test_harmonise_step1_job.py \
  tests/pipeline/test_harmonise_step3_paid.py tests/pipeline/test_mortgage_rates.py
```

Inspect China's rows directly (`CHN` is the ISO3 code in the data):

```sh
for m in nominal_pay_index_2019 real_pay_index_2019 cpi_index_2019 house_price_index_2019 \
         mortgage_rate payment_index_2019 payment_squeeze_index_2019; do
  awk -F, -v m="$m" '$1=="CHN" && $4==m' data/clean/comparable_step3_paid.csv | tail -2
done
for m in jobless_people jobless_per_1000 neet_per_1000; do
  awk -F, -v m="$m" '$1=="CHN" && $4==m' data/clean/comparable_step1_job.csv | tail -2
done
grep '^CHN,' data/clean/pay_checks.csv
grep '^CHN,' data/clean/mortgage_rates.csv | tail -2
grep '^CHN,' data/clean/inflation_counts.csv
```

To rebuild all 18 countries from scratch (about 0.9 GB first download): `npm run data` (no China-only build). Diff China's rows with `git diff -- data/clean | grep -E '^[+-]CHN,'`. Licences are recorded in `data/manual/source_licences.json`.

**Publisher pages:** NBS non-private pay ([2019](https://www.stats.gov.cn/sj/zxfb/202302/t20230203_1900727.html), [2021](https://www.stats.gov.cn/sj/zxfb/202302/t20230203_1901472.html), [2023](https://www.stats.gov.cn/sj/zxfb/202405/t20240520_1950434.html), [2024](https://www.stats.gov.cn/sj/zxfb/202505/t20250516_1959826.html), [2025](https://www.stats.gov.cn/sj/zxfb/202605/t20260515_1963707.html)) · NBS private pay ([2019](https://www.stats.gov.cn/english/PressRelease/202005/t20200518_1746099.html), [2025](https://www.stats.gov.cn/english/PressRelease/202605/t20260518_1963740.html)) · [PBoC Monetary Policy Reports](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html) · [BIS house prices](https://data.bis.org/topics/RPP) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [ILOSTAT](https://ilostat.ilo.org/data/)

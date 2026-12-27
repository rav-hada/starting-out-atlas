# United Kingdom (GBR)

*Figures as of data built on 27 December 2026. Each is compared with the United Kingdom's own 2019, in pounds.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In the year to September 2026, 86 out of every 1,000 people aged 15 to 24 in the United Kingdom had no job and were actively looking for one (up from 64 in 2019, an estimate), and 39 out of every 1,000 aged 25 to 34 were looking (up from 29 in 2019); treat smaller shifts cautiously because the Labour Force Survey is less reliable since 2023. Yearly pay before tax for full-time employees aged 22 to 29 in the same job for over a year bought about 3% more after prices in the year to March 2026 than in 2019 (provisional April 2026 pay, matching the all-ages weekly pay check at about 6% more), though the United Kingdom is marked not directly comparable on pay because the age band and job-tenure filter differ. Higher loan rates pushed the estimated monthly payment on a 30-year loan for the same home to take about 24% more of a 22 to 29 year old's pay packet in the year to March 2026 than in 2019, even as all-tenant rents took about 4% less of pay.

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    S1["ONS LFS A05, UNEM01, NEET table 1 (NSA) & Nomis NM_2002_1"]
    S2["ONS Vacancy Survey AP2Y"]
    S3["ONS ASHE table 6 (22-29) & table 8 (24 cities)"]
    S4["ONS KAB9 average weekly earnings (check)"]
    S5["OECD DSD_PRICES CPI _T (CPIH) & ONS D7CE (rent)"]
    S6["BIS WS_SPP Q.N.628 (ONS house prices)"]
    S7["Bank of England IUMZO27, IUMBV42, IUMZO28, IUM5WTL"]
    S8["HM Land Registry UK HPI FTB & ONS PIPR (24 cities)"]
    S9["GOV.UK, gov.wales, Scottish Budget, BoE/FCA PS19/26, EHS"]
    S10["ONS young adults Excel, ILOSTAT & DfE GLMS (England)"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["ons_lfs.py, uk_jobs.py, job_openings.py -> step1_job.py"]
    P2["uk_pay.py, oecd_cpi.py, ons_cpi.py -> step3_paid.py"]
    P3["pay_second.py & price_checks.py (price_checks.json)"]
    P4["bis_rpp.py, mortgage_rates.py, ons_rents.py -> step3_paid.py"]
    P5["uk_home.py, uk_rents_like.py, uk_more_tax.py, home_rates.py, savings_returns.py, home.py"]
    P6["ons_families.py, dfe.py, ilostat_edu.py -> step2_real_job.py, step4_life.py"]
    C1["comparable_step1_job.csv"]
    C2["comparable_step3_paid.csv, youth_pay_annual.csv"]
    C3["pay_checks.csv, inflation_methods.csv, inflation_counts.csv"]
    C4["home_prices.csv, home_rents.csv, home_pay.csv, home_rates.csv, home_rate_steps.csv, home_tax_bands.csv, home_rules.csv, mortgage_rates.csv, savings_returns.csv"]
    C5["comparable_step2_real_job.csv, comparable_step4_life.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["getting-a-job.json -> Jobs /"]
    J2["getting-paid.json & price-checks.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
    J3["home-affordability.json -> Can I buy? /getting-paid/#can-i-buy (24 GB cities)"]
    J4["getting-a-real-job.json & getting-a-life.json (data-only)"]
  end

  S1 --> P1
  S2 --> P1
  P1 --> C1
  C1 --> J1
  S3 --> P2
  S5 --> P2
  S6 --> P4
  S7 --> P4
  P2 --> C2
  P4 --> C2
  S4 --> P3
  P3 --> C3
  C2 --> J2
  C3 --> J2
  S3 --> P5
  S7 --> P5
  S8 --> P5
  S9 --> P5
  P5 --> C4
  C4 --> J3
  S10 --> P6
  P6 --> C5
  C5 --> J4
```

*`sources.json` records licence terms and dataset metadata for every source ID above.*

## Metric-by-metric methodology & source rationale

### 1. Jobs (Step 1: `getting-a-job.json`)

- **Looking for work, aged 15–24 (`jobless_per_1000`, `jobless_people`):** Office for National Statistics (`ons_lfs`), Labour Force Survey table `A05` (not seasonally adjusted, mean of four quarters), with mid-year population aged 15 from Nomis `NM_2002_1` (2025 figure of `835,648` reused for 2026 and counted as zero job seekers, `estimate=1`). Head count (ages 16–24): `495,461` in 2019 and `721,628` in the year to September 2026. Rate per 1,000 aged 15–24: `64.0` in 2019 and `86.3` in the year to September 2026.
- **Looking for work, aged 25–34 (`jobless_per_1000_25_34`, `jobless_people_25_34`):** ONS table `A05`: `254,770` (`28.6` per 1,000) in 2019 and `356,219` (`38.9` per 1,000) in the year to September 2026.
- **Looking for a year or more (`long_jobless_people`, `long_jobless_per_1000`):** ONS table `UNEM01` (NSA), ages 16–24: `69,973` in 2019 (`9.03` per 1,000 aged 15–24, `estimate=1`) and `150,105` in the year to September 2026 (`17.96` per 1,000).
- **Not in work, education or training (`neet_per_1000`):** ONS NEET table 1 (with 15-year-olds added as zero, `estimate=1`): `101.8` per 1,000 aged 15–24 in 2019 and `116.8` in the year to September 2026.
- **Open jobs (`job_openings`, `seekers_per_100_openings`):** ONS Vacancy Survey (`ons_vacancies`, series `AP2Y`, quarterly, seasonally adjusted, excluding agriculture, all ages), paired with ONS `A05` all-ages unemployed (`1.31 million` in 2019; `1.78 million` in the year to September 2026). Openings averaged `824,500` in 2019 and `717,000` in the year to September 2026 (`159` to `248` seekers per 100 openings).
- **Pipeline modules & windowing:** `pipeline/sources/ons_lfs.py`, `pipeline/harmonise/uk_jobs.py`, `pipeline/sources/job_openings.py` → `pipeline/harmonise/step1_job.py` → `data/clean/comparable_step1_job.csv`. "Now" is the four-quarter average ending September 2026 (`2026-Q3`).
- **Why chosen over alternatives:** `ons_lfs` **replaced `ILOSTAT` (`BA:666`) on 26 December 2026** across every year from 2000 because `ILOSTAT`'s 2026 UK counts diverged inexplicably from ONS (`566,000` vs ONS `709,000` unemployed aged 16–24 in April–June 2026; `ILOSTAT`'s 15+ population even fell below ONS's 16+ population, which cannot be correct). The switch raised 2019 jobless from `59` to `64` per 1,000 and lowered 2019 NEET from `123` to `102` per 1,000 (`docs/comparability/step1_job.md`).

### 2. Pay (Step 3: `getting-paid.json` & `price-checks.json`)

- **Primary pay series (`nominal_pay_index_2019`, `real_pay_index_2019`, `comparable=0`):** ONS Annual Survey of Hours and Earnings, table 6 (`ons_ashe6`, `pipeline/sources/uk_pay.py`), **median** gross annual pay of full-time employees aged **22–29** in the **same job for over a year** (April snapshot). **£25,078** in April 2019, **£32,364** in April 2025, and **£33,678** in **April 2026 (provisional)** (`nominal_pay_index_2019 = 134.29`, about 34% higher). Against CPIH over the matched year to March (`130.71`, year to March 2026 vs year to March 2019), real pay is **`102.74`** (about 3% more).
- **Second pay check (`data/clean/pay_checks.csv`):** ONS average weekly earnings (`ons_awe`, series `KAB9`, all ages, quarterly average). Year to September 2026 against 2019: `£537.75` to `£749.83` a week, giving real pay **`106.40`** (about 6% more).
- **Dual-count verdict (`src/lib/verdict.ts`, ±1% rule):** Both counts point the same way on all three measures — Pay **up** (`102.74` / `106.40`), Rent squeeze **down** (`96.20` / `93.87`), Payment squeeze **up** (`123.51` / `126.16`). However, GBR remains `comparable=0` (`broke`) in cross-country comparisons because ASHE table 6 covers ages 22–29 in the same job (not 25–34), carries a spliced 2021 SOC 2020 break, and is provisional for 2026.
- **Other youth-pay references (`comparable_step3_paid.csv`, `pay.csv`):** `ILOSTAT` `EAR_EHRA_SEX_AGE_NB_A` (15–24 vs 25+, **no 2019 figure**): `£13.25/hr` vs `£22.63/hr` (`58.5` pence per pound in 2025). OECD `DSD_EARNINGS@AGE_WAGE_GAP` (full-time 15–24 vs 25–54): `59.9` pence in 2019 to `61.8` in 2021.
- **Pipeline modules:** `pipeline/sources/uk_pay.py`, `pipeline/sources/pay_second.py`, `pipeline/adapters/pay.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** `ILOSTAT` LFS lacked a 2019 UK monthly/hourly pay figure (only Q1 2019 existed), so ASHE table 6 was selected for an unbroken 2019–2026 national series (`docs/comparability/step3_paid.md`). Nomis API for ASHE table 8 lacks an age dimension, so Excel archives are read directly.

### 3. Inflation (Step 3: `getting-paid.json` & `price-checks.json`)

- **Series & endpoint:** OECD `DSD_PRICES` (`oecd_cpi`, UK national monthly index **CPIH**, which includes owner-occupiers' housing costs).
- **Period & windowing:** Matched year to March 2026 vs year to March 2019 for ASHE ratios: `130.71`. Full year 2025: `128.01`. Four quarters to September 2026 (`2026-Q3`): `131.05` (about 31% higher than 2019).
- **Owner-occupied housing, IMF mark & `inflation_counts.csv`:** Counts rent, **imputed rent** (`as_if_rented`, owners' housing costs), and council tax. Leaves out buying a home, home-loan interest, and National Insurance. Note: UK news usually quotes CPI (`D7G7`), which omits owners' housing costs (`3.4%` in 2025 alone). **IMF Data Adequacy mark: A** (Article IV report, July 2026, page 87).
- **Pipeline modules:** `pipeline/sources/oecd_cpi.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** Verified against ONS `L522` (CPIH `128.0`) and `D7BT` (CPI `128.4`) for 2025 (`2019=100`); OECD monthly CPIH replaces World Bank annual CPIH for quarterly and April-matched alignment.

### 4. Rent (Step 3: `getting-paid.json` & `/getting-paid/#can-i-buy`)

- **Rent index (`rent_index_2019`):** ONS CPI 04.1 actual rentals for housing (`ons_cpi`, series `D7CE`, monthly, all tenants, `comparable=1`). Year to March 2026: `129.18`. Full year 2025: `127.48`. Four quarters to September 2026: `130.89` (about 31% higher than 2019).
- **Rent-to-pay squeeze (`rent_squeeze_index_2019`, `comparable=0`):** Year to March 2026 (matched to April ASHE): **`96.20`** (about 4% smaller share of pay than in the year to March 2019, `estimate=1`).
- **Secondary rent-to-pay (`rent_cents_per_young_dollar`, `comparable=0`):** ONS Price Index of Private Rents (`ons_pipr`, **one-bedroom** Table 1, new and ongoing) vs `ILOSTAT` 15–24 hourly pay × 40 hrs/week: **`47.5` pence per pound** in 2025 (no 2019 figure).
- **City rents for "Can I buy?" (`data/clean/home_rents.csv`):** ONS Price Index of Private Rents (`ons_pipr`, `pipeline/sources/uk_rents_like.py`, November 2026, **24 cities in Great Britain**, **two-bedroom** average private rent from `"Rental price two bed"`, matching typical first-time-buyer homes): London `£2,253/mo`, Bristol `£1,570`, Edinburgh `£1,325` (Lothian area), Manchester `£1,250`, Glasgow `£1,092` (Greater Glasgow area), Birmingham `£1,019`.
- **Pipeline modules:** `pipeline/sources/ons_cpi.py`, `pipeline/sources/ons_rents.py`, `pipeline/sources/uk_rents_like.py`, `pipeline/harmonise/step3_paid.py`.
- **Why chosen over alternatives:** `uk_rents_like.py` chooses two-bedroom rents over flat rents or all-sizes rents because first-time-buyer prices sit between flats and terraced houses (`median ratio 1.42` to flats, `0.87` to terraced houses across 24 cities). No alternative source comparison is recorded for `D7CE`.

### 5. Home prices, mortgages & "Can I buy?" (`getting-paid.json` & `home-affordability.json`)

- **House price index (`house_price_index_2019`):** Bank for International Settlements (`bis_rpp`), `WS_SPP Q.N.628` (from ONS, all dwellings, national; `estimate=1`). Full year 2025: `125.70`; year to March 2026: `126.76`; year to September 2026: `127.36` (about 27% above 2019). `housing_squeeze_index_2019` (`comparable=0`, year to March 2026): `94.39`.
- **Home-loan rate (`mortgage_rate`, `mortgage_rates.csv`, `home_rates.csv`, `home_rate_steps.csv`):** Bank of England database (`boe_rates`, quoted household 5-year fixed rates, monthly CSV):
  - Main series **`IUMBV42`** (75% loan-to-value): 2019 mean `1.90%`, 2025 mean `4.20%`, year to September 2026 mean `4.44%`, November 2026 **`5.17%`** (`comparable=0`).
  - Step rates in `home_rate_steps.csv` (November 2026): 60% LTV `IUMZO27` (`5.01%`), 75% `IUMBV42` (`5.17%`), 90% `IUMZO28` (`5.34%`), 95% `IUM5WTL` (`5.73%`).
- **Loan payment squeeze (`payment_index_2019`, `payment_squeeze_index_2019`):** 30-year loan payment applied to BIS house prices (`pipeline/harmonise/payment.py`, `estimate=1`). Year to September 2026 payment index: `175.91` (about 76% higher payment); year to March 2026 payment squeeze (matched to ASHE): **`123.51`** (about 24% more of a 22 to 29 year old's pay packet than in the year to March 2019; `comparable=0`).
- **City house prices & city pay (`home_prices.csv`, `home_pay.csv`, 24 Great Britain cities):**
  - HM Land Registry UK House Price Index (`uk_hpi_ftb`, first-time buyers paid, monthly to October 2026): London 2019 average `£437,632` → 2025 average `£481,190` (Oct 2026 `£458,859`); Manchester `£163,377` → `£233,709` (Oct 2026 `£236,752`); Birmingham `£165,078` → `£210,219` (Oct 2026 `£212,487`); Glasgow `£120,645` → `£168,858` (Oct 2026 `£178,280`).
  - ONS ASHE table 8 (`ons_ashe8`, all-ages full-time median by residence, April 2019 & 2025): London `£36,851` → `£47,000` (`11.9` to `10.2` years of pay); Manchester `£26,629` → `£36,060` (`6.1` to `6.5` years); Birmingham `£27,501` → `£35,699` (`6.0` to `5.9` years); Glasgow `£29,542` → `£37,982` (`4.1` to `4.4` years).
- **Lending rules & savings returns (`home_rules.csv`, `savings_returns.csv`):** `4.5×` gross-pay loan multiple (BoE/FCA `PS19/26`, October 2026, `estimate=1`), `10%` deposit and `30`-year loan (English Housing Survey 2025–26, `estimate=1`), `5`-year fix (`estimate=0`), `£1,540` legal fees (government reform consultation; survey & lender fees omitted), `2%` selling cost, `1%` upkeep. Savings benchmarks: BoE 1-year fixed savings bond (`4.47%`, November 2026) and FCA highest middle projection rate (`5.0%`, 2018).
- **"Can I buy?" inclusion:** **Included** at `/getting-paid/#can-i-buy` for 24 cities in Great Britain (excludes Belfast/Northern Ireland).
- **Why chosen over alternatives:** No alternative source comparison is recorded in the repository for UK HPI, BoE quoted rates, or BIS house prices.

### 6. Tax & take-home pay / Data-only steps

- **Take-home pay (`data/clean/home_tax_bands.csv`):** Fetched dynamically from GOV.UK content API (`uk_income_tax`, `uk_national_insurance`, `uk_stamp_duty`), `gov.wales` (`wales_ltt`, **no first-time-buyer relief**), and Scottish Budget 2026–27 (`scottish_income_tax`, `scotland_lbtt`, `uk_student_loans` Plans 2/4/5) via `pipeline/sources/uk_home.py` and `uk_more_tax.py` (2026–27 tax year, allowance withdrawal above `£100,000` included, pensions/benefits excluded). Verified net pay: `£30,000` → `£25,120` (England/Wales/NI) / `£25,155` (Scotland); `£45,000` → `£35,920` / `£35,524`; `£60,000` → `£45,357` / `£43,607`.
- **Why chosen over alternatives:** `revenue.scot` returned HTTP 429 to scripts, so Scottish LBTT bands are read from the Scottish Budget page on `gov.scot` (`docs/comparability/home.md`).
- **Step 2 — Graduates (`getting-a-real-job.json`, data-only):**
  - *Cross-country (`eurostat_oq` `lfsa_eoqgan`, `comparable=1`):* Ends in **2019** (`25.8` per 100, `1.03 million` aged 25–34).
  - *All-ages (`ILOSTAT` `EMP_TEMP_SEX_OCU_EDU_NB_A`, `comparable=1`):* `22.9` (2019) to `25.8` (2025, `4.44 million`; jumped `22.5` → `24.8` in 2022 with no break flag, cause unchecked). *Graduate unemployment (`ILOSTAT` `UNE_DEAP_SEX_AGE_EDU_RT_A`, 25–34):* `2.2` (2019) to `3.5` (2025).
  - *National measure (`dfe_glms`, `comparable=0`, **England only**, ages 21–30):* Department for Education Graduate Labour Market Statistics (`pipeline/sources/dfe.py`, series stopped after 2024): `33.9` per 100 (2019) to `30.5` (2024).
  - *Why chosen over alternatives:* Nomis Annual Population Survey `NM_17_5` separates occupation and qualification and never crosses them (`docs/comparability/step2_real_job.md`).
- **Step 4 — Living with parents (`getting-a-life.json`, data-only):** ONS "Young adults living with their parents" (`ons_families`, `youngadults2025.xlsx`, `pipeline/sources/ons_families.py`, `comparable=0` — excludes partnered adults/parents and students in term-time halls). Ages 25–34: `15.7` per 100 (`1.41 million`) in 2019 to `16.8` per 100 (`1.54 million`) in 2025. Ages 18–24: `58.0` (2019) to `62.2` (2025). Replaced Eurostat `ilc_lvps08`, which ended in 2018 for the UK.

## How fresh it is

A scheduled GitHub workflow checks sources **every Monday** and opens a pull request only when checks pass. Cadences from `data/refresh_schedule.json` (which also notes a legacy monthly runner metadata field `check_day_of_month: 8`):

| Source / Figure | Publisher cadence | Update route | Latest data & why |
|---|---|---|---|
| `boe_rates` (5-yr fixed rates) | Monthly | Automated API | November 2026 (`2026-11`; year to Sep 2026 in Step 3) |
| `ons_pipr` (24-city rents) | Monthly | Automated file scrape | November 2026 (`2026-11`) |
| `uk_hpi_ftb` (24-city prices) | Monthly (~7 wk lag) | Automated CSV download | October 2026 (`2026-10`) |
| `oecd_cpi`, `ons_cpi`, `ons_vacancies` | Monthly / quarterly | Automated API | Four quarters to September 2026 (`2026-Q3`) |
| `ons_lfs` (jobs) & `ons_awe` (`KAB9` check) | Quarterly (~6 wk lag) | Automated download | Four quarters to September 2026 (`2026-Q3`) |
| `bis_rpp` (house price index) | Quarterly (~3 mo lag) | Automated API (bulk zip fallback) | Four quarters to September 2026 (`2026-Q3`) |
| `ons_ashe6` (22–29 pay) & `ons_ashe8` (city pay) | Yearly (autumn, for April) | Automated Excel scrape | April 2026 (**provisional**) / April 2025 (city pay) |
| `ons_lfs` age-15 pop (Nomis `NM_2002_1`) | Yearly (mid-year) | Automated API | 2025 (reused for 2026) |
| `ons_families` (living with parents) | Yearly (spring) | **Manual URL update** (`youngadultsYYYY.xlsx` — workflow also reads link from page) | 2025 |
| `dfe_glms` (England graduates) | Discontinued | None | 2024 |
| `uk_taxes` (`scottish_income_tax`, LBTT) | Annual (April) | Automated API / **manual** link update for Scottish Budget | 2026–27 |
| `home_rules`, `fca_projection_rate`, `price_checks.json` | When changed / annual | **Manual** | Checked 26 December 2026 (FCA rate from 2018) |

## Methodological caveats, flags & coverage limits

- **ONS LFS reliability warning (2023+) & 2019 reweighting step (`break_in_series=1`):** Every `ons_lfs` row warns that falling survey response rates and 2024 reweighting make estimates from 2023 less reliable; treat small moves cautiously. A reweighting step also sits at **January–March 2019**. Counts are **not seasonally adjusted** (unlike ONS headline monthly bulletins).
- **15-year-old population reuse (`estimate=1`):** Mid-year 2025 age-15 population (`835,648`) is reused for 2026 and counted as zero job seekers.
- **Pay filter, break & provisional 2026:** ASHE table 6 covers **ages 22–29 in the same job for over a year** (excluding job changers, part-time workers, self-employed, and under-22s). **2021** carries a spliced SOC 2020 weighting break (`spliced=True`); 2020–2021 include furloughed staff; **April 2026 is provisional**.
- **Housing/rent gaps:** `uk_hpi_ftb` covers Great Britain only (no Belfast / Northern Ireland). `home_rents.csv` stores **two-bedroom** averages (`rent_cents_per_young_dollar` uses one-bedroom). BoE rates are **advertised** quoted rates, not actual transacted rates.
- **CPIH vs headline CPI:** Shows CPIH (includes imputed owner housing costs); UK news usually cites CPI without owner housing costs.
- **Narrow living-with-parents rule:** Excludes partnered young adults and students in term-time halls; LFS shifted to telephone interviews in March 2020 without a formal break flag.
- **Graduate gaps:** Cross-country 25–34 stops at 2019; DfE series is England only, ages 21–30, discontinued after 2024; `ILOSTAT` all-ages jumps `22.5` → `24.8` in 2022 without a break flag.
- **Tax limits:** Excludes pension contributions, benefits, Plan 1 and postgraduate student loans; Welsh LTT has no first-time-buyer relief.
- **Left out of cross-country comparisons (`comparable=0`):** Nominal/real pay, rent squeeze, housing squeeze, payment squeeze, BoE loan rate level, living with parents, DfE England graduates, `rent_cents_per_young_dollar`, and city prices/rents.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # checks saved clean CSVs match published JSONs
.venv/bin/python -m pytest tests/pipeline tests/invariants
```

Inspect the rows behind this page (`GBR`):

```sh
# Pay, inflation, rent, house prices, loan rate and payment
for m in real_pay_index_2019 nominal_pay_index_2019 cpi_index_2019 rent_index_2019 rent_squeeze_index_2019 house_price_index_2019 mortgage_rate payment_squeeze_index_2019; do
  awk -F, -v m="$m" '$1=="GBR" && $4==m' data/clean/comparable_step3_paid.csv | tail -2
done

# Jobs (ons_lfs), graduates and living with parents
awk -F, '$1=="GBR" && ($4=="jobless_per_1000" || $4=="jobless_per_1000_25_34" || $4=="neet_per_1000" || $4=="seekers_per_100_openings")' data/clean/comparable_step1_job.csv | tail -8
awk -F, '$1=="GBR" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="GBR" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2

# Pay check, ASHE pay, loan rates, city data, tax bands and rules
grep '^GBR,' data/clean/pay_checks.csv
grep '^GBR,' data/clean/youth_pay_annual.csv
grep '^GBR,' data/clean/mortgage_rates.csv | tail -2
grep '^GBR,London,' data/clean/home_rents.csv data/clean/home_prices.csv | tail -4
grep '^GBR,' data/clean/home_tax_bands.csv | head -20
grep '^GBR,' data/clean/home_rules.csv
```

Rebuild all countries from scratch (about 0.9 GB first download): `npm run data` (or `python3 pipeline/build.py --offline`).

**Publisher pages:** [ONS ASHE table 6](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/agegroupashetable6) · [ONS ASHE table 8](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/placeofresidencebylocalauthorityashetable8) · [ONS KAB9](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/timeseries/kab9/emp) · [ONS LFS A05](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa) · [ONS UNEM01](https://www.ons.gov.uk/employmentandlabourmarket/peoplenotinwork/unemployment/datasets/unemploymentbyageanddurationnotseasonallyadjustedunem01nsa) · [ONS NEET table 1](https://www.ons.gov.uk/employmentandlabourmarket/peoplenotinwork/unemployment/datasets/youngpeoplenotineducationemploymentortrainingneettable1) · [Nomis NM_2002_1](https://www.nomisweb.co.uk/) · [ONS AP2Y](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/unem) · [ONS D7CE](https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23) · [ONS PIPR](https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics) · [ONS young adults](https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/youngadultslivingwiththeirparents) · [HM Land Registry UK HPI](https://www.gov.uk/government/collections/uk-house-price-index-reports) · [Bank of England](https://www.bankofengland.co.uk/boeapps/database/) · [BIS property prices](https://data.bis.org/topics/RPP) · [GOV.UK income tax](https://www.gov.uk/income-tax-rates) · [Scottish income tax](https://www.gov.uk/scottish-income-tax)

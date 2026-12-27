# Canada (CAN)

*Figures as of data built on 27 December 2026. Each is compared with Canada's own 2019, in Canadian dollars.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In the year to September 2026, 84 out of every 1,000 Canadians aged 15 to 24 had no job and were actively looking for one (up from 71 in 2019), and 59 out of every 1,000 aged 25 to 34 were looking (up from 50 in 2019). Monthly pay before tax for employees aged 25 to 34 bought about 5% more after prices in 2025 than in 2019 (matching the all-ages employer pay check through September 2026), while rents rose faster than pay, taking about 4% more of a 25 to 34 year old's pay in 2025 than in 2019 (an estimate). On new home loans, higher interest rates pushed the estimated monthly payment on the same home to take about 7% more of a 25 to 34 year old's pay in 2025 than in 2019, though the newer all-ages pay check through September 2026 points the other way after home prices dipped.

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    S1["ILOSTAT UNE_TUNE/POP_XWAP/EIP_NEET (LFS BA:147)"]
    S2["StatCan 14-10-0342-01 (long-term 52+ weeks)"]
    S3["StatCan JVWS 14-10-0441-01 (vacancies)"]
    S4["ILOSTAT EAR_EMTA & EAR_EHRA (LFS BA:147, 25-34 & 15-24)"]
    S5["StatCan SEPH 14-10-0203-01 (weekly pay check)"]
    S6["OECD DSD_PRICES CPI _T (national monthly CPI)"]
    S7["StatCan 18-10-0004-01 v41691052 (CPI rent)"]
    S8["StatCan 46-10-0092-01 (1-bed CMA asking rent)"]
    S9["BIS WS_SPP Q.N.628 (RPPI/MLS HPI)"]
    S10["Bank of Canada A4_RATES_MORTGAGES (V122667781, V122667780, V122667786)"]
    S11["StatCan LFS 71M0001X & Census 98-10-0650-01 / 98-10-0137-01"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["ilostat_youth.py, statcan_duration.py, job_openings.py -> step1_job.py"]
    P2["ilostat.py, oecd_cpi.py, statcan.py -> step3_paid.py"]
    P3["pay_second.py & price_checks.py (price_checks.json)"]
    P4["bis_rpp.py, mortgage_rates.py, home_rates.py -> step3_paid.py"]
    P5["lfs_ca.py, statcan.py -> step2_real_job.py, step4_life.py"]
    C1["comparable_step1_job.csv"]
    C2["comparable_step3_paid.csv, pay.csv, rent.csv"]
    C3["pay_checks.csv, inflation_methods.csv, inflation_counts.csv"]
    C4["mortgage_rates.csv, home_rates.csv, home_rate_steps.csv"]
    C5["comparable_step2_real_job.csv, comparable_step4_life.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["getting-a-job.json -> Jobs /"]
    J2["getting-paid.json & price-checks.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
    J3["Can I buy? /getting-paid/#can-i-buy (5 cities)"]
    J4["getting-a-real-job.json & getting-a-life.json (data-only)"]
  end

  S1 --> P1
  S2 --> P1
  S3 --> P1
  P1 --> C1
  C1 --> J1
  S4 --> P2
  S6 --> P2
  S7 --> P2
  S8 --> P2
  S5 --> P3
  S9 --> P4
  S10 --> P4
  P2 --> C2
  P3 --> C3
  P4 --> C4
  C2 --> J2
  C3 --> J2
  C4 --> J2
  C4 -.-> J3
  S11 --> P5
  P5 --> C5
  C5 --> J4
```

*`sources.json` records licence terms and dataset metadata for every source ID above. "Can I buy?" data for Canada is in `home-affordability.json` (`pipeline/sources/housing_can.py`).*

## Metric-by-metric methodology & source rationale

### 1. Jobs (Step 1: `getting-a-job.json`)

- **Looking for work, aged 15–24 (`jobless_per_1000`, `jobless_people`):** `ILOSTAT` (`ilostat`, Statistics Canada Labour Force Survey `BA:147`), `UNE_TUNE_SEX_AGE_NB_Q / POP_XWAP_SEX_AGE_NB_Q`. Head count: `312,607` in 2019 and `416,657` in the year to September 2026. Rate per 1,000 aged 15–24: `70.5` in 2019 and `83.8` in the year to September 2026.
- **Looking for work, aged 25–34 (`jobless_per_1000_25_34`, `jobless_people_25_34`):** Same `ILOSTAT` `BA:147` series. Head count: `253,444` in 2019 and `357,354` in the year to September 2026. Rate per 1,000 aged 25–34: `49.7` in 2019 and `59.4` in the year to September 2026.
- **Looking for a year or more (`long_jobless_people`, `long_jobless_per_1000`):** Statistics Canada table `14-10-0342-01` (`statcan`, monthly counts of spells of 52 weeks or more averaged over 12 months / 4 quarters, divided by `ILOSTAT` `BA:147` population). Head count: `10,392` in 2019 and `40,400` in the year to September 2026 (`2.34` to `8.12` per 1,000 aged 15–24).
- **Not in work, education or training (`neet_per_1000`):** `ILOSTAT` `EIP_NEET_SEX_NB_Q / POP_XWAP_SEX_AGE_NB_Q` (`BA:147`): `120.2` per 1,000 aged 15–24 in 2019 and `130.5` in the year to September 2026.
- **Open jobs (`job_openings`, `seekers_per_100_openings`):** Statistics Canada Job Vacancy and Wage Survey (`statcan_jvws`, table `14-10-0441-01`, quarterly, payroll employers, all ages), paired with `ILOSTAT` all-ages unemployed (`1.15 million` in 2019; `1.49 million` in the year to September 2026). Openings averaged `542,561` in 2019 and `506,490` in the year to September 2026 (`212` to `295` seekers per 100 openings).
- **Pipeline modules & windowing:** `pipeline/sources/ilostat_youth.py`, `pipeline/sources/statcan_duration.py`, and `pipeline/sources/job_openings.py` feed `pipeline/harmonise/step1_job.py` → `data/clean/comparable_step1_job.csv`. "Now" is the four-quarter average ending September 2026 (`2026-Q3`).
- **Why chosen over alternatives:** `ILOSTAT`'s long-term unemployment series for Canada **omits the 24-months-or-more band**, undercounting long spells dramatically (`4,700` vs StatCan's `10,400` in 2019; `16,900` vs `40,300` in 2025), so StatCan `14-10-0342-01` replaced it (`docs/comparability/step1_job.md`). For vacancies, table `14-10-0325-01` was archived in 2023 and replaced by `14-10-0441-01`.

### 2. Pay (Step 3: `getting-paid.json` & `price-checks.json`)

- **Primary pay series (`nominal_pay_index_2019`, `real_pay_index_2019`):** `ILOSTAT` `EAR_EMTA_SEX_AGE_NB_A` (`BA:147`, Statistics Canada Labour Force Survey), **mean** gross monthly pay of employees aged 25–34 (full- and part-time, annual). 2025 against 2019: nominal pay `126.26` (about 26% higher), CPI `120.74` (about 21% higher), giving real pay **`104.57`** (about 5% more).
- **Second pay check (`data/clean/pay_checks.csv`):** Statistics Canada Survey of Employment, Payrolls and Hours (`statcan_seph`), table `14-10-0203-01` (average weekly earnings from employers, all ages, quarterly average via WDS API). Note: `data/manual/source_licences.json` entry `pay_can` lists `14-10-0204-01`, whereas `pipeline/sources/pay_second.py` and `pay_checks.csv` fetch `14-10-0203-01`. Year to September 2026 against 2019: `C$1,028.04` to `C$1,333.39` a week, giving real pay **`105.28`** (about 5% more).
- **Dual-count verdict (`src/lib/verdict.ts`, ±1% rule):**
  - *Pay vs living costs:* Primary 2025 (`104.57`) and employer check to September 2026 (`105.28`) both sit >1% above 100 → **agree**, pay ahead of prices.
  - *Rent vs pay:* Primary 2025 (`103.51`) and check to September 2026 (`103.36`) both sit >1% above 100 → **agree**, rent took a bigger share of pay.
  - *Loan payment vs pay:* Primary 2025 (`107.10`, payment index `135.22` ÷ pay `126.26`) shows buying got **harder**, whereas the all-ages employer check evaluated against the lower year-to-September-2026 payment index (`126.99`) yields `97.91` (more than 1% easier). Under `verdict.ts`, opposing directions separated by more than 2 points (`|107.10 - 97.91| = 9.19`) trigger a **split** verdict (grey) on Buying.
- **Young workers' hourly pay (`data/clean/pay.csv`, `comparable_step3_paid.csv`):** `ILOSTAT` `EAR_EHRA_SEX_AGE_NB_A` (mean gross hourly wages, 15–24 vs 25+): `C$19.33/hr` in 2019 and `C$23.87/hr` in 2025 (`C$19.77` in 2019 prices), or `57.9` cents per adult dollar in 2019 and `55.6` cents in 2025 (`youth_pay_index_2019 = 125.0` from `EAR_EHRM_SEX_AGE_NB_A`). OECD `DSD_EARNINGS@AGE_WAGE_GAP` (full-time 15–24 vs 25–54): `61.3` cents in 2019 to `60.3` cents in 2025.
- **Pipeline modules:** `pipeline/sources/ilostat.py`, `pipeline/sources/pay_second.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** `ILOSTAT` `BA:147` gives an unbroken, break-free 2019–2025 series for ages 25–34, avoiding fallback to OECD all-ages wages. Statistics Canada monthly table `14-10-0063` was tested for quarterly pay at 25–34 and rejected because it groups ages 25–54 only (`docs/sources.md`).

### 3. Inflation (Step 3: `getting-paid.json` & `price-checks.json`)

- **Series & endpoint:** OECD `DSD_PRICES` (`oecd_cpi`, national monthly Consumer Price Index `_T`, all items, all households, SDMX API `sdmx.oecd.org/public/rest/data/...`).
- **Period & windowing:** Annual 2025 is `120.74` (about 21% higher than 2019); latest four quarters to September 2026 (`2026-Q3`) is `123.20` (about 23% higher than 2019).
- **Owner-occupied housing, IMF mark & `inflation_counts.csv`:** Counts rent and **owners' real costs, including mortgage interest** (`owner_costs`). Leaves out buying a home outright and health insurance (eye and dental care are in; insurance premiums are not). **IMF Data Adequacy mark: A** (Article IV report, January 2026, page 61).
- **Pipeline modules:** `pipeline/sources/oecd_cpi.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** Monthly OECD `DSD_PRICES` replaced annual World Bank CPI in Step 3 so inflation tracks the newest four quarters (`docs/sources.md`). No Canada-specific national monthly CPI alternative comparison beyond OECD vs World Bank is recorded in the repository.

### 4. Rent (Step 3: `getting-paid.json`)

- **Rent index (`rent_index_2019`):** Statistics Canada CPI rent (`statcan`, table `18-10-0004-01`, vector `v41691052`, monthly via WDS `getDataFromVectorsAndLatestNPeriods`, all tenants). Full year 2025: `130.69` (about 31% higher than 2019). Year to September 2026: `134.06` (about 34% higher than 2019).
- **Rent-to-pay squeeze (`rent_squeeze_index_2019`):** `100 × rent_index / nominal_pay_index` (`estimate=1`, `comparable=1`). Stops at **2025** to match 25–34 pay: `103.51` (about 4% bigger share of pay than in 2019).
- **National urban asking rent (`data/clean/rent.csv`, `rent_cents_per_young_dollar`):** Statistics Canada experimental table `46-10-0092-01` (average asking and paid rent for a 1-bedroom apartment, all Census Metropolitan Areas, quarterly via WDS). Asking rent averaged `C$1,342.50/mo` in 2019 and `C$1,740/mo` in the four quarters to September 2026. Compared with 15–24 `ILOSTAT` hourly pay × 40 hrs/week (`estimate=1`, `comparable=0`): `40.1` cents per dollar in 2019 and `43.0` cents in 2025.
- **City rents for "Can I buy?" (`home_rents.csv`):** Statistics Canada and the Canada Mortgage and Housing Corporation, table `34-10-0133-01` (`statcan_cmhc_rents`, Open Licence): average rent of a two-bedroom apartment, 5 metro areas, 2026 (2019 in brackets): Toronto C$2,046 (1,562), Vancouver C$2,419 (1,748), Calgary C$1,913 (1,305), Ottawa–Gatineau C$1,867 (1,236), Montreal C$1,391 (855).
- **Pipeline modules:** `pipeline/sources/statcan.py`, `pipeline/harmonise/step3_paid.py`.
- **Why chosen over alternatives:** No alternative source comparison is recorded in the repository for Canada's rent series.

### 5. Home prices, mortgages & "Can I buy?" (`getting-paid.json`)

- **House price index (`house_price_index_2019`):** Bank for International Settlements (`bis_rpp`), `WS_SPP Q.N.628` (national residential property price index to 2021, linked to the Multiple Listing Service Home Price Index from 2022; `break_in_series=1`, `spliced=True`, `estimate=1`). Full year 2025: `116.48` (about 16% above 2019); year to September 2026: `113.12` (about 13% above 2019). `housing_squeeze_index_2019` (2025 vs 2019): `92.26` (home prices rose less than 25–34 pay).
- **Home-loan rate (`mortgage_rate`, `mortgage_rates.csv`, `home_rates.csv`, `home_rate_steps.csv`):** Bank of Canada Valet API (`boc_rates`, group `A4_RATES_MORTGAGES`, monthly, funds advanced).
  - Step 3 `mortgage_rates.csv` uses **`V122667781`** (new uninsured mortgages, all terms): 2019 average `3.33%`, 2025 average `4.57%`, year to September 2026 average `4.28%`, October 2026 `4.43%` (`comparable=0` in level).
  - Tool tables `home_rates.csv` / `home_rate_steps.csv` collect **`V122667786`** (uninsured, fixed 5 years and over: 2019 average `3.19%`, October 2026 `4.73%`) and **`V122667780`** (insured, fixed 5 years and over: October 2026 `4.29%`).
- **Loan payment squeeze (`payment_index_2019`, `payment_squeeze_index_2019`):** 30-year loan payment applied to the BIS house-price index (`pipeline/harmonise/payment.py`, `estimate=1`). Payment index: `135.22` in 2025 and `126.99` in the year to September 2026 (about 27% higher payment than in 2019). Payment squeeze (stops at **2025** to match 25–34 pay): `107.10` (about 7% more of pay than in 2019).
- **City house prices & lending rules:** Census 2021 table `98-10-0256-01` (`statcan_census_homes`): what owners say their home is worth, median, 5 metro areas: Toronto C$980,000, Vancouver C$1,050,000, Ottawa C$548,000, Calgary C$460,000, Montreal C$416,000 (May 2021, not 2026 sales). Rules: the federal stress test (the higher of your rate plus 2 points or 5.25%), payments at most 39% and all debts at most 44% of gross pay (counted on the loan payment only, without property tax or heating), a 20% deposit without insurance, a 25-year loan, and each province's land transfer tax by slices of the price (Ontario, Toronto's added city tax, British Columbia, Montreal's city schedule, Alberta's registration fee; `home_tax_bands.csv`, `ca_transfer_tax_2026`). Montreal's 2026 bands were read on montreal.ca on 27 Dec 2026. First-time buyer rebates are not subtracted.
- **"Can I buy?" inclusion:** **Included** (27 Dec 2026) for Toronto, Vancouver, Montreal, Calgary and Ottawa. Typical pay is the OECD all-ages full-time average (C$85,588 a year). The rate is the Bank of Canada's uninsured 5-year-and-over fixed rate.
- **Why chosen over alternatives:** Bank of Canada Valet CSV works openly with attribution; no alternative source comparison is recorded in the repository for Canadian mortgage rates, city prices, or BIS house prices.

### 6. Tax & take-home pay / Data-only steps

- **Take-home pay ("Can I buy?" only, `ca_tax_law_2026`):** worked out from the 2026 federal and provincial law (Ontario, British Columbia, Quebec, Alberta) with pension and employment insurance contributions. At C$85,588 a year: C$64,093 in Ontario, C$65,026 in British Columbia, C$61,219 in Quebec, C$64,442 in Alberta; Ontario matches OECD Taxing Wages 2025 within a cent. Pay in Steps 1 to 4 stays before tax.
- **Step 2 — Graduates (`getting-a-real-job.json`, data-only):**
  - *LFS microdata (`grads_in_nongrad_jobs_per_100`, `grads_in_nongrad_jobs_people`, `comparable=0`):* Statistics Canada public-use microdata `71M0001X` (`statcan_lfs`, `pipeline/sources/lfs_ca.py`, 12-month average, `NOC_43` split to ISCO 4–9, `estimate=1`). Ages 25–34, **bachelor's degree or higher**: `26.4` per 100 (`445,836`) in 2019 to `27.5` per 100 (`653,679`) in 2025. Marked not comparable because the microdata merges college diplomas with trades certificates, leaving diplomas out.
  - *All-ages (`grads_all_ages_in_nongrad_jobs_per_100`, `comparable=0`):* `26.2` (2019) to `25.2` (2025). *Graduate unemployment (`young_grad_jobless_per_100`, `comparable=1`):* `ILOSTAT` `UNE_DEAP_SEX_AGE_EDU_RT_A` (25–34): `4.7` in 2019 to `6.2` in 2025.
  - *National census measure (`grads_in_nongrad_jobs_national_per_100`, `comparable=0`):* StatCan table `98-10-0650-01` (job needing high school or less, skill levels C/D, ages 25–34): `19.2` per 100 in 2021 (census years 2011, 2016, 2021 only).
  - *Why chosen over alternatives:* Census table `98-10-0449-01` existed for 2021 only (no 2019 baseline), so LFS microdata `71M0001X` was used (`docs/comparability/step2_real_job.md`).
- **Step 4 — Living with parents (`getting-a-life.json`, data-only):** Statistics Canada census table `98-10-0137-01` (`statcan`, `pipeline/sources/statcan.py`, living with at least one parent, 25–29 + 30–34 summed, `comparable=1`). Ages 25–34: `21.4` per 100 (`978,055`) in 2016 to `23.1` per 100 (`1,130,065`) in 2021 (no 2019 census). Ages 20–24 (`comparable=0`, band mismatch): `63.4` (2016) to `62.0` (2021). Replaced older table `98-10-0134-01` (narrower "children in census families", `20.2` in 2021, still present in `living_with_parents.csv`).

## How fresh it is

A scheduled GitHub workflow checks sources **every Monday** and opens a pull request only when checks pass. Cadences from `data/refresh_schedule.json` (which also notes a legacy monthly runner metadata field `check_day_of_month: 8`):

| Source / Figure | Publisher cadence | Update route | Latest data & why |
|---|---|---|---|
| `boc_rates` (home-loan rates) | Monthly (~6 wk lag) | Automated API | October 2026 (`2026-10`; year to Sep 2026 in Step 3) |
| `oecd_cpi` & `statcan` CPI rent | Monthly | Automated API | July–September 2026 (4-quarter average) |
| `ilostat` jobs & `statcan_jvws` openings | Monthly / quarterly | Automated API | Four quarters to September 2026 (`2026-Q3`) |
| `statcan` `14-10-0342-01` (long-term jobless) | Monthly | Automated API | Four quarters to September 2026 (`2026-Q3`) |
| `statcan_seph` (`14-10-0203-01` pay check) | Monthly / quarterly | Automated API | Four quarters to September 2026 (`2026-Q3`) |
| `statcan` `46-10-0092-01` (asking rent) | Quarterly | Automated API | July–September 2026 (`2026-07`) |
| `bis_rpp` (house price index) | Quarterly (~3 mo lag) | Automated API (bulk zip fallback) | Four quarters to September 2026 (`2026-Q3`) |
| `ilostat` 25–34 & 15–24 pay | Yearly | Automated API | 2025 (monthly payroll data lacks a 25–34 band) |
| `statcan_lfs` `71M0001X` (graduates) | Yearly | Automated file discovery (`lfs_ca.py`) | 2025 |
| `statcan` census (`98-10-0137-01`, `98-10-0650-01`) | Every 5 years | **Manual code update** (new census table IDs) | 2021 census |
| `price_checks.json` (inflation method notes) | Yearly | **Manual** | Checked December 2026 |

## Methodological caveats, flags & coverage limits

- **25–34 pay lags costs by three quarters:** `ILOSTAT` 25–34 pay stops at **2025**, so Step 3 rent squeeze and payment squeeze ratios stop at 2025 even though rents, home prices, and loan rates run to September–October 2026.
- **Split Buying verdict across windows:** Primary 25–34 pay (2025) puts payment squeeze at `107.10` (harder), while all-ages employer pay (to Sep 2026) puts it at `97.91` (easier, after home prices dipped to `113.12`), producing a `split` (grey) verdict in `src/lib/verdict.ts`.
- **Owners' housing costs inside CPI:** Canada's CPI counts mortgage interest and replacement cost, so 2022–2023 rate hikes pushed inflation higher than in countries that exclude mortgage interest, lowering apparent real-pay growth.
- **House price break in 2022 (`spliced=True`):** BIS links the Residential Property Price Index (to 2021) to the MLS Home Price Index (from 2022). Part of the post-2019 change may reflect this compilation change.
- **Loan payment is an estimate:** Assumes a 30-year amortisation in both years and omits deposit, closing fees, insurance, and tax.
- **Experimental city asking rent:** Table `46-10-0092-01` is experimental and measures asking rents for 1-bedroom units in large urban areas (not sitting tenants or rural areas).
- **LFS graduate jump and narrow degree scope:** `71M0001X` covers bachelor's degrees+ only (omitting college diplomas) and jumped from `24.5` (2023) to `27.4` (2024) across several sales/service groups (cause not checked). Do not mix with the 2021 census (`19.2`).
- **Missing 2019 & pandemic-year census:** Living with parents is 2021 vs 2016 (no 2019 value, and 2021 fell during the pandemic).
- **"Can I buy?" limits:** city values are owners' own estimates from May 2021; the payment test leaves out property tax and heating, so the real limit is lower; first-time buyer rebates are not subtracted.
- **Left out of cross-country comparisons (`comparable=0`):** LFS and census graduate measures, mortgage-rate level, `rent_cents_per_young_dollar`, and living with parents aged 20–24.
- **Minor metadata discrepancy:** `data/manual/source_licences.json` lists `14-10-0204-01` under `pay_can`, whereas `pipeline/sources/pay_second.py` and `data/clean/pay_checks.csv` actually pull `14-10-0203-01`.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # checks saved clean CSVs match published JSONs
```

Inspect the rows behind this page (`CAN`):

```sh
# Pay, inflation, rent, house prices, loan rate and payment
for m in real_pay_index_2019 nominal_pay_index_2019 cpi_index_2019 rent_index_2019 rent_squeeze_index_2019 house_price_index_2019 mortgage_rate payment_squeeze_index_2019; do
  awk -F, -v m="$m" '$1=="CAN" && $4==m' data/clean/comparable_step3_paid.csv | tail -2
done

# Jobs, graduates and living with parents
awk -F, '$1=="CAN" && ($4=="jobless_per_1000" || $4=="long_jobless_people" || $4=="seekers_per_100_openings")' data/clean/comparable_step1_job.csv | tail -6
awk -F, '$1=="CAN" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="CAN" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2

# Second pay check, youth hourly pay, asking rent, mortgage rates
grep '^CAN,' data/clean/pay_checks.csv
grep '^CAN,' data/clean/pay.csv | tail -2
grep '^CAN,' data/clean/rent.csv | grep asking | tail -4
grep '^CAN,' data/clean/mortgage_rates.csv | tail -2
grep '^CAN,' data/clean/home_rate_steps.csv | tail -2
```

Rebuild all countries from scratch (about 0.9 GB first download): `npm run data` (or `python3 pipeline/build.py --offline`).

**Publisher pages:** [ILOSTAT](https://ilostat.ilo.org/data/) · [StatCan 14-10-0203-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020301) · [StatCan 14-10-0342-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410034201) · [StatCan JVWS 14-10-0441-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410044101) · [StatCan LFS 71M0001X](https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X) · [StatCan CPI 18-10-0004-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000401) · [StatCan rents 46-10-0092-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=4610009201) · [StatCan census 98-10-0137-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810013701) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [BIS property prices](https://data.bis.org/topics/RPP) · [Bank of Canada rates](https://www.bankofcanada.ca/rates/banking-and-financial-statistics/)

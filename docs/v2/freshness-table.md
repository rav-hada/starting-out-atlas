# Newest period of every series

Written by the pipeline (`pipeline/freshness.py`) from `data/clean/`; do not edit. The rule is in `freshness.md`.

## Step 1, getting a job

| Series | Countries | Newest period | Publisher's rhythm | Why it stops there |
|---|---|---|---|---|
| job_openings | USA CAN DEU GBR FRA CHE IRL AUT NLD ESP POL | 2026-Q3 | quarterly | newest the publisher has |
| job_openings | PRT | 2026-Q1 | quarterly | newest the publisher has |
| job_openings | SWE | 2023 | yearly | the survey changed in 2024 with no link to the old figures, so the series ends before it |
| jobless_people | USA CAN DEU JPN GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE | 2026-Q3 | quarterly | newest the publisher has |
| jobless_people | CHN | 2025 | yearly | newest the publisher has |
| jobless_people | IND | 2024 | yearly | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| jobless_people | POL | 2026-Q2 | quarterly | source changed in Q3 |
| jobless_people, new survey level | IND | 2025 | yearly | new survey, shown on its own: not comparable with 2019 |
| jobless_people_25_34 | USA CAN DEU JPN GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE | 2026-Q3 | quarterly | newest the publisher has |
| jobless_people_25_34 | IND | 2024 | yearly | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| jobless_people_25_34 | POL | 2026-Q2 | quarterly | source changed in Q3 |
| jobless_people_25_34, new survey level | IND | 2025 | yearly | new survey, shown on its own: not comparable with 2019 |
| jobless_people_all_ages | USA CAN DEU GBR FRA CHE IRL AUT NLD ESP PRT SWE | 2026-Q3 | quarterly | newest the publisher has |
| jobless_people_all_ages | POL | 2026-Q2 | quarterly | source changed in Q3 |
| jobless_per_1000 | USA CAN DEU JPN GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE | 2026-Q3 | quarterly | newest the publisher has |
| jobless_per_1000 | CHN | 2025 | yearly | newest the publisher has |
| jobless_per_1000 | IND | 2024 | yearly | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| jobless_per_1000 | POL | 2026-Q2 | quarterly | source changed in Q3 |
| jobless_per_1000, new survey level | IND | 2026-Q3 | quarterly | one quarter alone; new survey, shown on its own: not comparable with 2019 |
| jobless_per_1000_25_34 | USA CAN DEU JPN GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE | 2026-Q3 | quarterly | newest the publisher has |
| jobless_per_1000_25_34 | IND | 2024 | yearly | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| jobless_per_1000_25_34 | POL | 2026-Q2 | quarterly | source changed in Q3 |
| jobless_per_1000_25_34, new survey level | IND | 2025 | yearly | new survey, shown on its own: not comparable with 2019 |
| long_jobless_people | USA CAN DEU JPN GBR FRA ITA BRA ESP | 2026-Q3 | quarterly | newest the publisher has |
| long_jobless_people | CHE IRL AUT NLD PRT SWE | 2025 | yearly | newest the publisher has |
| long_jobless_people | POL | 2026-Q2 | quarterly | source changed in Q3 |
| long_jobless_per_1000 | USA CAN DEU JPN GBR FRA ITA BRA ESP | 2026-Q3 | quarterly | newest the publisher has |
| long_jobless_per_1000 | CHE IRL AUT NLD PRT SWE | 2025 | yearly | newest the publisher has |
| long_jobless_per_1000 | POL | 2026-Q2 | quarterly | source changed in Q3 |
| neet_per_1000 | USA CAN DEU JPN GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE POL | 2026-Q3 | quarterly | newest the publisher has |
| neet_per_1000 | CHN | 2025 | yearly | newest the publisher has |
| neet_per_1000 | IND | 2024 | yearly | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| neet_per_1000, new survey level | IND | 2025 | yearly | new survey, shown on its own: not comparable with 2019 |
| seekers_per_100_openings | USA CAN DEU JPN GBR FRA CHE IRL AUT NLD ESP | 2026-Q3 | quarterly | newest the publisher has |
| seekers_per_100_openings | PRT | 2026-Q1 | quarterly | newest the publisher has |
| seekers_per_100_openings | SWE | 2023 | yearly | the survey changed in 2024 with no link to the old figures, so the series ends before it |
| seekers_per_100_openings | POL | 2026-Q2 | quarterly | source changed in Q3 |

## Step 3, getting paid

| Series | Countries | Newest period | Publisher's rhythm | Why it stops there |
|---|---|---|---|---|
| cpi_index_2019 | USA | 2026-Q1 to 2026-Q3 | monthly | Q4 2025 was not fully collected, so this is the whole quarters after it against the same quarters of 2019, until four exist |
| cpi_index_2019 | CAN CHN DEU JPN IND GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE POL | 2026-Q3 | monthly | newest the publisher has |
| house_price_index_2019 | USA CAN CHN GBR BRA CHE IRL AUT SWE | 2026-Q3 | quarterly | newest the publisher has |
| house_price_index_2019 | DEU JPN IND FRA ITA NLD ESP PRT POL | 2026-Q2 | quarterly | newest the publisher has |
| housing_squeeze_index_2019 | USA | 2026-Q1 to 2026-Q3 | as its parts | Q4 2025 was not fully collected, so this is the whole quarters after it against the same quarters of 2019, until four exist |
| housing_squeeze_index_2019 | CAN CHN BRA CHE SWE | 2025 | as its parts | waits for pay (newest 2025) |
| housing_squeeze_index_2019 | DEU FRA ITA NLD ESP PRT POL | 2026-Q2 | as its parts | waits for house prices (newest 2026-Q2) |
| housing_squeeze_index_2019 | JPN | 2025-Q2 | as its parts | yearly pay survey; prices and costs run over the year to June |
| housing_squeeze_index_2019 | IND | 2024 | as its parts | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| housing_squeeze_index_2019 | GBR | 2026-Q1 | as its parts | yearly pay survey; prices and costs run over the year to March |
| housing_squeeze_index_2019 | IRL AUT | 2026-Q3 | as its parts | both parts reach this far |
| mortgage_rate | USA | 2026-Q1 | quarterly | newest the publisher has |
| mortgage_rate | CAN DEU GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE POL | 2026-Q3 | monthly | newest the publisher has |
| mortgage_rate | CHN | 2026-Q3 | quarterly | newest the publisher has |
| nominal_pay_index_2019 | USA | 2026-Q1 to 2026-Q3 | quarterly | Q4 2025 was not fully collected, so this is the whole quarters after it against the same quarters of 2019, until four exist |
| nominal_pay_index_2019 | CAN | 2025 | yearly | pay at 25-34 comes yearly; Statistics Canada's monthly wages have no 25-34 group |
| nominal_pay_index_2019 | CHN | 2025 | yearly | yearly releases only |
| nominal_pay_index_2019 | DEU FRA ITA IRL AUT NLD ESP PRT POL | 2026-Q3 | quarterly | newest the publisher has |
| nominal_pay_index_2019 | JPN | 2025-06 | yearly (June) | the June survey is yearly, published the next spring |
| nominal_pay_index_2019 | IND | 2024 | yearly | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| nominal_pay_index_2019 | GBR | 2026-04 | yearly (April) | April survey; the newest April is provisional |
| nominal_pay_index_2019 | BRA | 2025 | yearly | pay at 25-34 comes yearly; the quarterly survey tables have no 25-34 group |
| nominal_pay_index_2019 | CHE | 2025 | yearly | the statistics office's quarterly estimate gives only year-on-year changes for the year so far, with quarters of 2020 left blank, so it makes no quarterly series from 2019 |
| nominal_pay_index_2019 | SWE | 2025 | yearly | pay at 25-34 is yearly |
| payment_index_2019 | USA | 2026-Q1 | as its parts | waits for the loan rate (newest 2026-Q1) |
| payment_index_2019 | CAN CHN GBR BRA CHE IRL AUT SWE | 2026-Q3 | as its parts | both parts reach this far |
| payment_index_2019 | DEU FRA ITA NLD ESP PRT POL | 2026-Q2 | as its parts | waits for house prices (newest 2026-Q2) |
| payment_squeeze_index_2019 | USA | 2025 | as its parts | the loan payment reaches only 2026-Q1, one quarter after the 2025-Q4 gap; two are needed, so it stays 2025 |
| payment_squeeze_index_2019 | CAN CHN BRA CHE SWE | 2025 | as its parts | waits for pay (newest 2025) |
| payment_squeeze_index_2019 | DEU FRA ITA NLD ESP PRT POL | 2026-Q2 | as its parts | waits for the loan payment (newest 2026-Q2) |
| payment_squeeze_index_2019 | GBR | 2026-Q1 | as its parts | yearly pay survey; prices and costs run over the year to March |
| payment_squeeze_index_2019 | IRL AUT | 2026-Q3 | as its parts | both parts reach this far |
| real_pay_index_2019 | USA | 2026-Q1 to 2026-Q3 | as its parts | Q4 2025 was not fully collected, so this is the whole quarters after it against the same quarters of 2019, until four exist |
| real_pay_index_2019 | CAN CHN BRA CHE SWE | 2025 | as its parts | waits for pay (newest 2025) |
| real_pay_index_2019 | DEU FRA ITA IRL AUT NLD ESP PRT POL | 2026-Q3 | as its parts | both parts reach this far |
| real_pay_index_2019 | JPN | 2025-Q2 | as its parts | yearly pay survey; prices and costs run over the year to June |
| real_pay_index_2019 | IND | 2024 | as its parts | the survey changed in 2025 with no link to the old figures, so the series ends before it |
| real_pay_index_2019 | GBR | 2026-Q1 | as its parts | yearly pay survey; prices and costs run over the year to March |
| rent_index_2019 | USA | 2026-Q1 to 2026-Q3 | monthly | Q4 2025 was not fully collected, so this is the whole quarters after it against the same quarters of 2019, until four exist |
| rent_index_2019 | CAN DEU JPN GBR FRA ITA BRA CHE IRL AUT NLD ESP PRT SWE POL | 2026-Q3 | monthly | newest the publisher has |
| rent_index_2019 | IND | 2025 | monthly | the 2012 price base ends in December 2025 and the ministry links no rent series to the new one |
| rent_squeeze_index_2019 | USA | 2026-Q1 to 2026-Q3 | as its parts | Q4 2025 was not fully collected, so this is the whole quarters after it against the same quarters of 2019, until four exist |
| rent_squeeze_index_2019 | CAN BRA CHE SWE | 2025 | as its parts | waits for pay (newest 2025) |
| rent_squeeze_index_2019 | DEU FRA ITA IRL AUT NLD ESP PRT POL | 2026-Q3 | as its parts | both parts reach this far |
| rent_squeeze_index_2019 | JPN | 2025-Q2 | as its parts | yearly pay survey; prices and costs run over the year to June |
| rent_squeeze_index_2019 | GBR | 2026-Q1 | as its parts | yearly pay survey; prices and costs run over the year to March |

## "Can I buy?"

| Series | Countries | Newest period | Publisher's rhythm | Why it stops there |
|---|---|---|---|---|
| city rents (bfs_rents) | CHE | 2024 | yearly | newest the publisher has |
| city rents (carte_loyers) | FRA | 2025 | yearly | newest the publisher has |
| city rents (cbs_housing_costs) | NLD | 2024 | yearly | newest the publisher has |
| city rents (census_acs_homes) | USA | 2025 | yearly | newest the publisher has |
| city rents (cso_rtb_rents) | IRL | 2025-Q4 | quarterly | newest the publisher has |
| city rents (deutschlandatlas_rents) | DEU | 2025 | yearly | newest the publisher has |
| city rents (estat_retail_rent) | JPN | 2026-11 | monthly | newest the publisher has |
| city rents (ine_prt_rents) | PRT | 2026-Q2 | quarterly | newest the publisher has |
| city rents (mivau_serpavi) | ESP | 2024 | yearly | newest the publisher has |
| city rents (omi_rents) | ITA | 2025 | yearly | newest the publisher has |
| city rents (ons_pipr) | GBR | 2026-11 | monthly | newest the publisher has |
| city rents (statcan_cmhc_rents) | CAN | 2026 | yearly | newest the publisher has |
| city rents (statistik_at_rents) | AUT | 2025 | yearly | newest the publisher has |
| home prices (berlin_gaa) | DEU | 2025 | yearly | newest the publisher has |
| home prices (brandenburg_board) | DEU | 2025 | yearly | newest the publisher has |
| home prices (cbs_prices) | NLD | 2025 | yearly | newest the publisher has |
| home prices (census_acs_homes) | USA | 2025 | yearly | newest the publisher has |
| home prices (cso_rppr) | IRL | 2026-10 | monthly | newest the publisher has |
| home prices (dvf_stats) | FRA | 2026-06 | monthly | newest the publisher has |
| home prices (geneva_ocstat) | CHE | 2025 | yearly | newest the publisher has |
| home prices (hamburg_board) | DEU | 2025 | yearly | newest the publisher has |
| home prices (ine_prt_sales) | PRT | 2026-Q2 | quarterly | newest the publisher has |
| home prices (luebeck_board) | DEU | 2025 | yearly | newest the publisher has |
| home prices (mivau_valor_tasado) | ESP | 2026-Q2 | quarterly | newest the publisher has |
| home prices (mlit_reinfolib) | JPN | 2026-Q2 | quarterly | newest the publisher has |
| home prices (nbp_barn) | POL | 2026-Q3 | quarterly | newest the publisher has |
| home prices (nrw_boards) | DEU | 2025 | yearly | newest the publisher has |
| home prices (omi_report) | ITA | 2025 | yearly | newest the publisher has |
| home prices (scb_brf_prices) | SWE | 2025 | yearly | newest the publisher has |
| home prices (statcan_census_homes) | CAN | 2021 | yearly | newest the publisher has |
| home prices (statistik_at_prices) | AUT | 2025 | yearly | newest the publisher has |
| home prices (uk_hpi_ftb) | GBR | 2026-10 | monthly | newest the publisher has |
| home prices (zurich_sales) | CHE | 2025 | yearly | newest the publisher has |
| loan rate (bcb_sgs) | BRA | 2026-10 | monthly | newest the publisher has |
| loan rate (boc_rates) | CAN | 2026-10 | monthly | newest the publisher has |
| loan rate (boe_rates) | GBR | 2026-11 | monthly | newest the publisher has |
| loan rate (ecb_mir) | DEU FRA ITA IRL AUT NLD ESP PRT SWE POL | 2026-10 | monthly | newest the publisher has |
| loan rate (fhfa_nmdb) | USA | 2026-03 | quarterly | newest the publisher has |
| loan rate (pboc_mpr) | CHN | 2026-09 | quarterly | newest the publisher has |
| loan rate (rbi_walr) | IND | 2026-10 | monthly | newest the publisher has |
| loan rate (snb_rates) | CHE | 2026-10 | monthly | newest the publisher has |
| pay in the calculator (ba_entgelt) | DEU | 2025-12 | monthly | newest the publisher has |
| pay in the calculator (bfs_lse) | CHE | 2024 | yearly | newest the publisher has |
| pay in the calculator (bls_cps_earnings) | USA | 2026-Q3 | quarterly | newest the publisher has |
| pay in the calculator (cbs_income) | NLD | 2024 | yearly | newest the publisher has |
| pay in the calculator (census_acs_homes) | USA | 2025 | yearly | newest the publisher has |
| pay in the calculator (estat_bsws) | JPN | 2025 | yearly (June) | newest the publisher has |
| pay in the calculator (ibge_sidra_5437) | BRA | 2026-Q3 | quarterly | newest the publisher has |
| pay in the calculator (ine_eaes) | ESP | 2024 | yearly | newest the publisher has |
| pay in the calculator (nbs_wages) | CHN | 2025 | yearly | newest the publisher has |
| pay in the calculator (oecd_taxing_wages) | FRA ITA IRL | 2025 | yearly | newest the publisher has |
| pay in the calculator (oecd_wages) | CAN AUT PRT POL | 2025 | yearly | newest the publisher has |
| pay in the calculator (ons_ashe6) | GBR | 2026-04 | yearly (April) | newest the publisher has |
| pay in the calculator (ons_ashe8) | GBR | 2025-04 | yearly (April) | newest the publisher has |
| pay in the calculator (scb_salary) | SWE | 2025 | yearly | newest the publisher has |
| property tax and insurance (census_acs_homes) | USA | 2025 | yearly | newest the publisher has |
| savings returns (bmf_fund_example) | DEU | 2026 | when reviewed | newest the publisher has |
| savings returns (boc_deposit_rates) | CAN | 2026-12 | monthly | newest the publisher has |
| savings returns (boe_deposit_rates) | GBR | 2026-11 | monthly | newest the publisher has |
| savings returns (ecb_deposit_rates) | DEU | 2026-10 | monthly | newest the publisher has |
| savings returns (ecb_deposit_rates_aut) | AUT | 2026-10 | monthly | newest the publisher has |
| savings returns (ecb_deposit_rates_es) | ESP | 2026-10 | monthly | newest the publisher has |
| savings returns (ecb_deposit_rates_pol) | POL | 2026-10 | monthly | newest the publisher has |
| savings returns (ecb_deposit_rates_prt) | PRT | 2026-10 | monthly | newest the publisher has |
| savings returns (ecb_deposit_rates_swe) | SWE | 2026-10 | monthly | newest the publisher has |
| savings returns (ecb_deposits_eu_west) | FRA ITA IRL NLD | 2026-10 | monthly | newest the publisher has |
| savings returns (epfo_interest_rate) | IND | 2025-26 | yearly | newest the publisher has |
| savings returns (esma_costs_perf_2025) | AUT ESP PRT POL | 2024 | yearly | newest the publisher has |
| savings returns (estv_return_estimate) | CHE | 2023 | yearly | newest the publisher has |
| savings returns (fca_projection_rate) | GBR | 2018 | when reviewed | newest the publisher has |
| savings returns (fdic_national_rates) | USA | 2026-12 | monthly | newest the publisher has |
| savings returns (ifp_fpcanada_pag) | CAN | 2026 | yearly | newest the publisher has |
| savings returns (philadelphia_fed_spf) | USA | 2026 | yearly | newest the publisher has |
| savings returns (rbi_deposit_rates) | IND | 2026-10 | monthly | newest the publisher has |
| savings returns (snb_deposit_rates) | CHE | 2026-10 | monthly | newest the publisher has |
| savings returns (svensk_forsakring_prognos) | SWE | 2022 | yearly | newest the publisher has |

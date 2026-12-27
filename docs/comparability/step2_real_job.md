# Step 2, getting a real job: what is comparable

Checked 21 Dec 2026. Code: `pipeline/harmonise/step2_real_job.py`. Table: `data/clean/comparable_step2_real_job.csv`.

## Reference definition

Of employed people aged 25-34 with tertiary education (ISCED 2011 levels 5-8), how many per 100 work outside ISCO-08 major groups 1-3 (managers, professionals, technicians)? Armed forces and unclassified jobs are left out. This is the ILO and Eurostat "over-qualification" construction.

It says whether the **job title** is a graduate one. It does not say whether the person uses their degree, or how well the job pays.

| Measure | Unit | Ages | What it is for |
|---|---|---|---|
| `grads_in_nongrad_jobs_per_100`, `grads_in_nongrad_jobs_people` | per 100, people | 25-34 | The reference measure |
| `grads_all_ages_in_nongrad_jobs_per_100`, `..._people` | per 100, people | 15+ (US 16+) | Same line, one ILO source for most countries, including India |
| `young_grad_jobless_per_100` | per 100 in the labour force | 25-34 | Graduates with no job at all (ILOSTAT) |
| `grads_in_nongrad_jobs_national_per_100` | per 100 | varies | National measures. Never comparable across countries |

Only rows with `comparable=1` belong in one cross-country chart.

## Reference measure by country (ages 25-34)

| Country | Source and dataset | National definition | Adjustment | Comparable | Years | 2019 → latest, per 100 |
|---|---|---|---|---|---|---|
| United States | Census CPS basic monthly public-use files | Associate degree or higher, employed; Census occupation codes | Counted from person records (Feb, May, Aug, Nov average); job codes split at the ISCO 3/4 line by this project | 1 (estimate) | 2019-2025; 2020 break (new job codes) | 29.1 → 28.7 |
| Canada | Statistics Canada LFS public microdata 71M0001X | Bachelor's or higher; NOC 2021 in 43 groups | Counted from person records (12 months); 43 groups split at the ISCO 3/4 line | **0**: college diplomas are not counted (the file mixes them with trades certificates) | 2019-2025 | 26.4 → 27.5 |
| Germany | Eurostat `lfsa_eoqgan`, head count × `lfsa_egaed` | The reference definition | Rate none; head count is an estimate | 1 | 2000-2025; many breaks, incl. 2020, 2021 | 17.9 → 18.3 |
| France | same | same | same | 1 | 2000-2025; breaks 2021, 2024 | 23.8 → 20.6 |
| Italy | same | same | same | 1 | 2000-2025; breaks 2018, 2021 | 26.8 → 23.7 |
| Switzerland | same (Eurostat code CH) | same | same | 1 | 2000-2025; breaks 2005, 2010, 2014, 2021 | 19.1 → 15.7 |
| United Kingdom | same (UK data in Eurostat) | same | same | 1 | 2000-**2019** only | 25.8 (2019) |
| Brazil | IBGE PNAD Contínua annual microdata, visit 1 | Completed higher education; COD occupation (ISCO-08 based) | Counted from person records; first digit of COD is the ISCO group | 1 (estimate). COD group 0 also holds military police and firefighters, so they are left out | 2019, 2025 | 30.6 → 29.3 |
| Japan | Employment Status Survey table 15 (e-Stat) | Finished specialised college (2+ years), junior or technical college, university or graduate school; job outside "managers" and "professional and engineering" | Added two age bands and the education groups | **0**: many graduates start as general office staff, coded clerical, so the figure is far higher than elsewhere | 2017, 2022 | 65.4 (2017) → 62.9 (2022) |
| China | none | | | | | no route, below |
| India | none for ages 25-34 | | | | | all-ages only, below |

## All ages (same line, ILO mapping)

ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A`, advanced education, ISCO skill levels 1-2 divided by 1-4. No age split is published.

| Country | Years | Comparable | 2019 → latest, per 100 |
|---|---|---|---|
| United States (16+) | 2003-2025; breaks 2020, 2025 | 1 | 28.3 → 26.6 |
| Germany | 2000-2024 | 1 | 18.7 → 19.4 (2024) |
| France | 2000-2025 | 1 | 21.9 → 20.5 |
| Italy | 2000-2024 (2025 is a different survey, not mixed in) | 1 | 19.8 → 20.7 (2024) |
| United Kingdom | 2001-2025 | 1 | 22.9 → 25.8. Jumps 22.5 → 24.8 in 2022 with no ILO break flag; cause not checked |
| India | 2018-2025 | 1 | 42.1 → 49.1 |
| Brazil | 2012-2025 | 1 | 29.1 → 29.3 |
| Canada (from LFS microdata, bachelor's+) | 2019-2025 | 0 | 26.2 → 25.2 |
| Japan (from the Employment Status Survey) | 2017, 2022 | 0 | 66.2 (2017) → 65.4 (2022) |
| China | none (ILOSTAT has only the 2000 census; dropped because it stops before 2019) | | |

## Graduates with no job (ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A`, 25-34, advanced education)

All comparable=1. USA, CAN, DEU, GBR, FRA, ITA 2000-2025; BRA 2012-2025; IND 2018-2025. Japan stops in 2015 and China in 2000, so both are left out.

## National measures (all comparable=0)

| Country | Source | Definition | Ages | Years |
|---|---|---|---|---|
| United States | NY Fed underemployment (December of the 12-month average) | Job typically does not need a degree (O*NET) | 22-27 | 2000-2025 |
| Canada | StatCan 98-10-0650-01 census | Job needs high school or less (skill levels C, D) | 25-34 | 2011, 2016, 2021 |
| England only (filed under GBR) | DfE Graduate labour market statistics | First-degree graduates not in SOC 2020 groups 1-3; derived from two employment rates | 21-30 | 2007-2024 (DfE has stopped it) |

## How the job lines were drawn, and how far to trust them

- **United States.** Census codes below 3600 count as graduate jobs except teaching assistants; from 3600 up only a listed set does (`US_GRADUATE_FROM_3600`). The same split applied to all ages is 0.4 to 1.3 per 100 above the ILO's own mapping of the same survey, and head counts match it. The gap is sales and service jobs; the split follows ISCO-08 rules and was not tuned to close it.
- **Secretaries** are one code up to 2019 and four from 2020 (three count as graduate jobs). Part of the 2020 break.
- **Canada.** Groups such as retail sales supervisors and police officers count as non-graduate. The 25-34 figure rises from 24.5 (2023) to 27.4 (2024), spread over several sales and service groups; cause not checked.
- **Europe.** Rebuilding Eurostat's published 20-64 rate from occupation counts (`lfsa_egised`) gives the same figure within 0.2 for DEU, FRA, ITA (2019, 2025). `lfsa_egised` itself has no 25-34 band.

## Checks against publishers' figures (in the tests)

| Figure | Publisher's page |
|---|---|
| Japan persons in work 67.06 million (2022), 66.21 million (2017) | [Statistics Bureau summary](https://www.stat.go.jp/data/shugyou/2022/pdf/kyouyaku.pdf) |
| Canada employed degree holders 6,049,600 (2019), 7,940,500 (2025) | [StatCan 14-10-0020-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410002001) |
| US employed tertiary-educated 25-34: 19.30 million (2019), 20.45 million (2025) | [ILOSTAT](https://ilostat.ilo.org/data/) `EMP_TEMP_SEX_AGE_EDU_NB_A` |
| Brazil employed with higher education, 2019 quarters | [IBGE SIDRA 4095](https://sidra.ibge.gov.br/tabela/4095) |

## Routes tested

| Country or need | Route | Result |
|---|---|---|
| All countries, age × education × occupation | ILOSTAT catalogue | Publishes age×education, age×occupation and occupation×education, never all three |
| All countries | OECD SDMX dataflow list (1,576 flows searched for mismatch, qualification, occupation) | Nothing usable |
| China | ILOSTAT | Only the 2000 census, all ages |
| China | NBS 2020 census tables (`stats.gov.cn/sj/pcsj/rkpc/7rp`) | Occupation by age, and education by age; no education by occupation. Tables are images |
| China | `data.stats.gov.cn` query service | HTTP 403 to a script |
| India | ILOSTAT | All ages only |
| India | MoSPI microdata portal (PLFS unit-level files) | Free, but download asks for a login or a free account. **Not tried: no account created.** This is the open route to a 25-34 figure |
| India | PLFS annual report PDF | Not opened; a web search showed no age × education × occupation table |
| US | BLS ISCO-SOC crosswalk and CPS tables by script | HTTP 403 |
| US | Census ACS microdata | Not used: far larger than CPS |
| Canada | StatCan census 98-10-0449-01 (unit groups by education and age) | Exists for 2021 only, so no 2019 baseline; LFS microdata used |
| Brazil | IBGE SIDRA aggregates | No table with occupation × education × age |
| Japan | e-Stat API | Needs an application id; the file download does not and works |
| UK after 2019 | NOMIS Annual Population Survey (`NM_17_5`, 2,073 variables) | Occupation and qualification separately; no variable crosses them |
| UK after 2019 | Eurostat; DfE England statistics | Eurostat ends in 2019; DfE has ages 21-30, England only (used as the national measure). ONS microdata was not tried |

## Cost of rebuilding

The first online build downloads about 900 MB (US 290 MB, Canada 210 MB, Brazil 380 MB). Published survey files do not change, so a copy in `data/raw/` is reused; delete it to fetch again. To add the US or Canada for 2026, extend `YEARS` in `pipeline/sources/cps.py` or `lfs_ca.py`.

## Ireland, Austria, the Netherlands, Spain, Portugal, Sweden and Poland (added 25 Dec 2026)

Reference measure from Eurostat `lfsa_eoqgan`, as for Germany; all comparable. All flag a break in 2021; the
Netherlands and Poland also in 2019. 2019 to 2025, per 100: Ireland 31.4 to 27.4, Austria 28.5 to 24.1, Netherlands
16.9 to 12.4, Spain 37.1 to 32.5, Portugal 20.4 to 19.1, Sweden 16.6 to 14.5, Poland 24.2 to 21.8.

Austria, all ages (ILOSTAT): the figure falls from 28.5 (2021) to 16.0 (2022) per 100. From 2022 the ILO's
source for Austria uses the older education classes (ISCED-97) instead of ISCED 2011, so other people are counted as
graduates. The pipeline marks 2022 as a break and the rows from 2022 as not comparable.

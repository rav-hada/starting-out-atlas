# Step 1, getting a job: what each country's figure means

Code: `pipeline/harmonise/step1_job.py`. Table: `data/clean/comparable_step1_job.csv`. Checked 21 Dec 2026.

## Reference definitions

| Measure | Definition |
|---|---|
| `long_jobless_per_1000` | Aged 15–24, without work, available, looking for **12 months or more**, per 1,000 people aged 15–24 |
| `long_jobless_people` | The same as a head count (persons) |
| `jobless_people` | The same as a head count (persons) |
| `jobless_people_25_34` | Aged 25–34, without work, available, looked in the past four weeks, head count. Same national surveys as 15–24. China has no ILOSTAT 25–34 series, modelled or national |
| `jobless_per_1000` | Aged 15–24, without work, available, looked in the past four weeks (any duration), per 1,000 aged 15–24 |
| `jobless_per_1000_25_34` | Aged 25–34, the same count per 1,000 aged 25–34, from the same survey's population (`POP_XWAP_SEX_AGE_NB_A`, 25–34). 17 economies; China has no 25–34 series |
| `neet_per_1000` | Aged 15–24, not in employment, education or training, per 1,000 aged 15–24 |
| `jobless_people_all_ages` | Aged 15 and over (16 in the US), without work, available, looked in the past four weeks, head count. Same national surveys as 15–24 |
| `job_openings` | Unfilled jobs employers are actively recruiting for, from the national vacancy survey; yearly mean of the months or quarters, a year only when all are published. **All ages: no country splits openings by age or experience** |
| `seekers_per_100_openings` | `jobless_people_all_ages` ÷ `job_openings` × 100: people out of work and looking for every 100 openings |

Per 1,000 of **all** young people, not of the labour force, so countries with many students compare. The
count and the population come from the same survey, so differences in survey weighting cancel.

`estimate=1` means we or the ILO had to assume something (US age re-banding, Japan NEET, China). A plain
division of a survey count by that survey's population is not marked as an estimate.

## Countries

| Country | Source and dataset | National definition and age | What we adjusted | Comparable | Years |
|---|---|---|---|---|---|
| USA | ILOSTAT, Current Population Survey `BA:453` | Looked in 4 weeks, or temporary layoff. **Surveys start at 16**, civilians outside institutions | Per 1,000: 15-year-olds added to the population (a fifth of the UN's 15–19 band) and counted as zero; `estimate=1`. Head count stays 16–24 and says so | Yes | 2000–2025; breaks 2020, 2025 |
| Canada | Jobless and NEET: ILOSTAT, Labour Force Survey `BA:147`. Long-term: **Statistics Canada 14-10-0342-01** | Looked in 4 weeks, temporary layoff or job about to start; 15+ | Long-term = mean of 12 monthly counts of "52 weeks or more" | Yes | 2000–2025 |
| China | ILO modelled estimates `UNE_2UNE`, `EIP_2EET` over UN population `POP_2WAP` | No survey published on ILO terms | Modelled count ÷ UN population | **No**: imputed with no national data; the ILO says imputed values should not be used to compare countries | Jobless 2000–2025, NEET 2005–2025, **no long-term** |
| Germany | ILOSTAT, EU Labour Force Survey `BA:2242`. Not in work or school: **Eurostat `edat_lfse_20`** | ILO definition; not the registered unemployed of the Federal Employment Agency | Eurostat break flags added. Several years marked unreliable by the ILO | Yes | 2000–2025; many breaks, incl. 2020, 2021, 2024 |
| Japan | 2000–2017: ILOSTAT `BA:259`. From 2018: **Statistics Bureau, detailed tabulation III-3 and I-5** (e-Stat), ages 15-24 and 25-34 | Before 2018 "completely unemployed" = looked **during the survey week**; from 2018 the ILO basis (past month) | From 2018: long-term = "1 to <2 years" + "2 years or more"; NEET is our count (unemployed or outside the labour force, and not attending school). Published in units of 10,000 | 2018+ yes; **before 2018 no** | Jobless 2000–2025; long-term 2002–2025 (no 2011); NEET 2018–2025; break 2018 |
| India | ILOSTAT, Periodic Labour Force Survey `BA:14121` | ILO reworks the survey records to its own definition | None beyond per 1,000 | Yes | 2018–2025 (**site: to 2024**); break 2025; **no long-term** |
| United Kingdom | **Office for National Statistics**, Labour Force Survey tables A05, UNEM01 and NEET table 1 (not seasonally adjusted) | ILO definition. Job questions start at 16: head counts are ages 16-24, and per 1,000 the 15-year-olds are added to the base from the ONS mid-year estimate (Nomis `NM_2002_1`), counted as not looking. The newest estimate is reused for a year not yet published. ONS warns that LFS estimates from 2023 are less reliable | Every year is the mean of four calendar quarters; `estimate=1` on the 15-24 rates | Yes | 2000 to the newest quarter (NEET from 2002); step at 2019 (reweighting) |
| France | ILOSTAT, Employment Survey `BA:148`. Not in work or school: **Eurostat `edat_lfse_20`** | ILO definition, private households | Eurostat break flags added | Yes (see cross-checks) | 2000–2025; breaks incl. 2013, 2014, 2021, 2024 |
| Italy | ILOSTAT, EU Labour Force Survey `BA:2238`. Not in work or school: **Eurostat `edat_lfse_20`** | ILO definition, private households | Eurostat break flags added. ILO footnotes 2025 as "no job and seeking" only; the 2025 count (271,700) matches Eurostat's ILO-definition figure (272,000), so kept comparable with a note | Yes | 2000–2025; breaks 2004, 2006, 2018, 2021 |
| Switzerland | ILOSTAT, Swiss Labour Force Survey `BA:253`. Not in work or school: **Eurostat `edat_lfse_20`** | ILO definition, permanent residents | None; Eurostat break flags added | Yes | 2000–2025; breaks 2003, 2010, 2021. Small country: the long-term count is about 9,000 people |
| Brazil | ILOSTAT, PNAD Contínua `BX:6355` | Looked in 30 days and available; surveys 14+ | None | Yes | Jobless and NEET 2012–2025 (break 2012); long-term 2016–2025 |

## Survey changes that end a series

A break declared on a jobs input in `pipeline/adapters/steps.py` that the publisher does not link ends that
country's series from the same source the year before, in `public/data/getting-a-job.json`. The clean table keeps
the later rows, flagged. The page names the country in its own group and leaves it out of the counts.

| Country | What changed | Measures | Shown to |
|---|---|---|---|
| India | Labour force survey redesigned, January 2025 | All jobless measures and not in work, education or training | 2024 |
| Sweden | New job openings survey from the second quarter of 2024 (Statistics Sweden; Eurostat flags the break) | Job openings and job seekers per 100 openings only | 2023 |

Breaks a publisher only flags on its figures (for example the EU survey in 2021) are not cut; the page footer names
them. The other declared breaks sit on pay, graduate or education inputs and do not touch this file.

## Findings the lead should know

1. **The ILO's long-term series for Canada is wrong for our purpose.** It has no "24 months or more"
   band: its "12 months or more" equals "12 to 24 months", and longer spells sit under "duration unknown".
   Youth long-term jobless in 2019: ILO 4,700, Statistics Canada 10,400; 2025: 16,900 against 40,300.
   `data/clean/long_jobless.csv`, `public/data/getting-a-job.json` and the 21 Dec note in
   `docs/DECISIONS.md` still carry the ILO figures. Every other country's ILO series has both bands.
2. **The ILO's NEET for Japan is about half** what the Statistics Bureau's tables give (31 against 59 per
   1,000 in 2019). Young people keeping house are the likely omission (unverified). We drop the ILO series.
3. **Japan's jobless rise at 2018 is partly definitional** (search window), hence the break flag.

## Cross-checks and differences left in

| What | Ours (ILO) | Other publisher | Reading |
|---|---|---|---|
| US unemployed and population 16–24, 2019 | 1,770,000; 37.7m | BLS LNU03000012+36, LNU00000012+36: the same | Exact |
| US jobless per 1,000 on 15–24, 2019 | 42.2 | ILO modelled estimate 42.6 | Re-banding holds |
| Italy long-term, 2019 | 199,800 | Eurostat `lfsa_ugad`: 199,800 | Exact |
| Germany, France long-term, 2019 | 52,100; 126,200 | Eurostat `lfsa_ugad`: 50,700; 136,700 | France 8% lower |
| UK unemployed aged 16-24: why not the ILO | ONS tables | ILOSTAT `BA:666`: 450,000 / 684,000 / 566,000 (2019 / 2025 / April-June 2026) against ONS 495,000 / 677,000 / 709,000 | ILO's 2026 population aged 15+ is below the ONS's aged 16+, which cannot be; cause unknown. Replaced 26 Dec 2026 |
| NEET per 1,000: Germany, France, Italy, Switzerland | Eurostat `edat_lfse_20` itself since 23 Dec 2026 | ILO gave France 126 → 107 and Switzerland 77 → 70 (2019 → 2025) | Eurostat gives 106 → 110 and 62 → 86. Switzerland's statistics office put 2018 at about 6%, as Eurostat does (ILO 7.9%). Cause in the ILO's processing unverified |
| NEET per 1,000, 2019: UK | 102 (ONS, 15-year-olds in the base) | Eurostat `edat_lfse_20`: 105; ILOSTAT: 123 | ONS and Eurostat agree |
| Switzerland long-term per 1,000, 2019 → 2025 | 11.1 → 9.8 | Eurostat shares: about 9.2 → 8.7 | Same direction, level differs |
| India jobless, 15+, 2024 | ILO rate 4.2% of the labour force | MoSPI current weekly status 4.9% | The ILO's definition is not India's |

India: the PLFS survey population for ages 15–24 (210m in 2019) is well below the UN's (257m). Ratios are
unaffected; do not use Indian survey head counts as national totals. How ILO years map to the July–June
survey rounds before 2025 is unverified. The 2025 break is from the MoSPI press note "Changes in PLFS from
2025" (14 May 2025): new sample design.

France's long-term fall (126,000 in 2019 to 56,000 in 2025) spans the 2021 survey redesign; read with care.

## Routes tested where data are missing or replaced

| Need | Route | Result |
|---|---|---|
| China, long-term | ILOSTAT duration indicator | No rows for China |
| | ILOSTAT national series | Census only: unemployed 2000; population 2000, 2010, 2020 |
| | ILO modelled estimates | No duration series |
| | National Bureau of Statistics API `data.stats.gov.cn/english/easyquery.htm` | HTTP 403 |
| | NBS English monthly release (Nov 2026) | All-age urban surveyed rate only |
| China, youth jobless on national terms | NBS urban 16–24 rate, students excluded since Dec 2023 (per the task brief; not fetched) | A share of the urban labour force; cannot be turned into people per 1,000 of the age group |
| India, long-term | ILOSTAT duration indicator | Only 2005 and 2010, no youth ages |
| | MoSPI API `api.mospi.gov.in/api/plfs/getIndicatorList` | No duration indicator |
| | ILO modelled estimates | No duration series |
| | Survey microdata | Not tested (needs registration) |
| Japan, long-term after 2017 | ILOSTAT | Ends 2017 |
| | e-Stat long-run tables `lt56`, `lt57` | Duration by all ages only |
| | e-Stat yearly detailed tabulation III-3 | **Used** |
| | e-Stat API | Needs an application id; not used |
| Canada, long-term | ILOSTAT | Missing the 24-month-plus band (above) |
| | Statistics Canada WDS | **Used** |

## Upkeep

- Japan: e-Stat gives every year's table a new file id. Add one line to `FILES` in
  `pipeline/sources/estat_japan.py` each February.
- The Japanese Excel fixtures are whole files (about 5 MB together); they cannot be cut without an
  Excel writer.

## Job seekers for every 100 job openings (added 22 Dec 2026)

Answers "more young people are looking, but are there fewer jobs?". All ages on both sides, because no
country publishes openings by age. Code: `pipeline/sources/job_openings.py`, rows in `step1_job.py`.

| Country | Openings source | Coverage | Comparable | 2019 → 2025 |
|---|---|---|---|---|
| USA | BLS JOLTS `JTS000000000000000JOL`, monthly, seasonally adjusted | Nonfarm employers; job seekers from the survey that changed in 2020 and 2025 | Yes | 84 → 103 |
| Canada | Statistics Canada JVWS 14-10-0441-01, quarterly | Payroll employers; 2020 Q2–Q3 not collected, so no 2020 | Yes | 212 → 305 |
| Germany | Eurostat `jvs_q_r21`, B–T, all sizes, not adjusted | Industry, construction, services | Yes | 102 → 151 |
| United Kingdom | ONS AP2Y, quarterly, seasonally adjusted | Excludes agriculture | Yes | 151 → 236 |
| Switzerland | Eurostat `jvs_q_r21`, B–T, all sizes, not adjusted (Swiss Job Statistics) | Industry, construction, services; no "definition differs" flag | Yes | 259 → 275 |
| France | Eurostat `jvs_q_r21` | Eurostat flags "definition differs" on every French quarter; no 2020 (a quarter missing) | **No** | 631 → 518 |
| Japan | MHLW active openings-to-applicants ratio at public job centres, e-Stat 00450222, long time-series table 1 | Registered applicants and openings at Hello Work only; new graduates excluded, part-time included. 100 ÷ ratio | **No** | 62 → 82 |
| China, India, Italy, Brazil | none | | no comparable data | |

Job seekers come from ILOSTAT `UNE_TUNE_SEX_AGE_NB_A`, ages 15+, the same survey per country as the youth
counts. France's level is far higher than the others; its vacancy
survey covers fewer posts (unverified which), so read only its own trend, and with care.

Routes tested where there is no count (22 Dec 2026):

| Country | Route | Result |
|---|---|---|
| Italy | Eurostat `jvs_q_r21` | Vacancy rate only; counts confidential |
| | Istat SDMX `534_1038_DF_DCSC_POSTIVAC_2_1` | Vacancy rate only |
| China, India, Brazil | ILOSTAT indicator catalogue | No vacancy indicator |
| | OECD `DSD_OLAB@DF_OIALAB_INDIC` (registered unemployment and vacancies) | No series for these countries |
| Brazil | CAGED | Records hires, not openings |
| Japan | MHLW press releases; the JILPT copy of the series | PDF only; the JILPT terms ban copying (replaced on 25 Dec 2026 by the ministry's table on e-Stat) |
| Canada | 14-10-0325-01 | Archived in 2023; replaced by 14-10-0441-01 |

## Ireland, Austria, the Netherlands, Spain, Portugal, Sweden and Poland (added 25 Dec 2026)

Same definitions and rules as Germany, France, Italy and Switzerland: the national part of the EU Labour Force Survey
as the ILO publishes it, Eurostat `edat_lfse_20` for people not in work, education or training, and Eurostat
`jvs_q_r21` (industry, construction and services) for openings.

| Country | ILOSTAT survey | Survey changes from 2019 |
|---|---|---|
| Ireland | `BA:772` | 2021, 2024 |
| Austria | `BA:103` | 2021 |
| Netherlands | `BA:2236` | 2021 |
| Spain | `BA:2244` | 2021 |
| Portugal | `BA:2252` | 2021 |
| Sweden | `BA:2519` | 2021 |
| Poland | `BA:432` | **2019, the base year**, and 2021 |

- Unreliable (small sample) values carry the ILO's mark in the row's adjustment note.
- Sweden's vacancy series has a Eurostat break in 2024, carried on its openings rows.
- Spain (1,712 job seekers per 100 openings in 2025) and Portugal (602) count far fewer vacancies than their
  neighbours. Eurostat flags no definition difference; read the level with care.
- Ireland's vacancy survey covers firms with three or more employees.
- Provisional at Eurostat on 25 Dec 2026: vacancies for Ireland and Spain, last quarter of 2025.
- Eurostat marks Spain's figures for people not in work, education or training "definition differs".
- Small samples, read with care: Sweden 2000, Portugal 2000-2003, Poland 2000, Austria 2004 and 2008-2011.

## Up to the newest quarter (added 26 Dec 2026)

Rule: `docs/v2/freshness.md`. Yearly figures stay as they were; "now" is the newest four quarters in a row, from the
quarterly twin of the same source, with `through` naming the last quarter. Code: `_newest` in `step1_job.py`.

| Figure | Quarterly source | Where it stays yearly, and why |
|---|---|---|
| Jobless counts and per 1,000, all ages | ILOSTAT `UNE_TUNE_SEX_AGE_NB_Q`, `POP_XWAP_SEX_AGE_NB_Q`, same survey | China (modelled) |
| Japan, ages 15-24 and 25-34 | Statistics Bureau detailed tabulation by quarter, tables I-2 and III-3 (ILO basis) | none. 2019 quarters against the 2019 year: jobless 282,500 / 280,000; population 12.16m / 12.16m; not in work or education 717,500 / 720,000; long-term 50,000 / 50,000 |
| Long-term jobless | `UNE_TUNE_SEX_AGE_DUR_NB_Q`; Canada: Statistics Canada monthly; Italy: Eurostat `lfsq_ugad` (four duration bands); Germany, Spain, France, Portugal: Eurostat `lfsq_upgal` share times the same survey's ILOSTAT jobless count | Austria, Switzerland, Ireland, Netherlands: quarters marked unreliable. Poland: 2019 quarters unreliable. Sweden: no 2019 quarters. Portugal: 2026-Q1 unreliable, so no complete window after 2025 |
| Not in work, education or training | `EIP_NEET_SEX_NB_Q`; European countries: Eurostat `lfsi_neet_q` | China |
| Job openings | JOLTS months, Statistics Canada and ONS quarters, Eurostat `jvs_q_r21`, MHLW months | none |

Long-term jobless 2019 quarters against the 2019 year (2% test): Italy 0.0%, Germany +0.2%, Spain -0.4%, Portugal
-0.1%, France +6.1%, so France's long-term series is quarterly throughout.

**Not in work, education or training: two Eurostat datasets.** The yearly figures were `edat_lfse_20` (detailed survey
results, not corrected for breaks). The quarters are `lfsi_neet_q`, one of Eurostat's "LFS main indicators", which are
corrected for the breaks in the survey back to 2009 (metadata `lfsi_esms`; Germany 2019: 6.5 there, 5.7 in
`edat_lfse_20`). Where the quarterly series replaces the yearly one (Germany, Italy, Austria, Netherlands, Sweden),
2019 and "now" both come from `lfsi_neet_q`, ages 15-24, not seasonally adjusted, share of all people that age. In the
other European countries the 2019 year from `edat_lfse_20` is kept; it is within 2% of the quarters.

**Japan, ages 25-34** (jobless count and per 1,000) use the same detailed tabulation as 15-24: table I-5 by year
from 2018, table I-2 by quarter. ILOSTAT's Japanese series matches the basic tabulation (looking in the survey week
only; 2019: 359,000 against 400,000), so it is used only before 2018, marked not comparable. Seekers per 100 openings
for Japan come from the ministry's openings ratio and use no survey count.

- Where the quarters of 2019 miss the published 2019 year by more than 2% (Germany, Italy, Austria, the Netherlands and
  Sweden for NEET; the Netherlands for jobless aged 25-34), the whole series is quarterly and each row says so.
- `jvs_q_r21` (NACE Rev. 2.1, B-T) replaced `jvs_q_nace2`, which stops at 2025-Q4. Their 2019 means differ by under 1%.
- The US survey was not run in October 2025. Windows that include that quarter say so on the row.
- Poland's counts stop at 2026-Q2: the quarter after comes from another ILOSTAT source and is not mixed in.
- India: the survey was redesigned in 2025. Its newest level is stored apart (`new_survey` in the step file), marked not
  comparable. For jobless per 1,000 it is MoSPI's July-September 2026 bulletin: ages 15-29, current weekly status,
  labour force 41.2 less working 34.9 of every 100 (`data/manual/india_plfs_quarter.json`, copied by hand).

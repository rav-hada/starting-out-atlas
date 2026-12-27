# Step 3 — Getting paid: what each country's figure means

**Question:** did pay keep up with prices and with homes since 2019? Rows: `data/clean/comparable_step3_paid.csv`. Code: `pipeline/harmonise/step3_paid.py`. Live source audit 22 Dec 2026. No keys.

## The Step 3 story (approved spec, 22 Dec 2026)

Five indexes, all 2019 = 100, all in local currency. No salary is converted into dollars or euros: each index divides one country's money by the same country's money.

| Measure | Formula | Above 100 means |
|---|---|---|
| `nominal_pay_index_2019` | 100 × pay(t) ÷ pay(2019) | pay rose |
| `cpi_index_2019` | 100 × CPI(t) ÷ CPI(2019), national monthly index (see "Up to the newest quarter") | prices rose |
| `real_pay_index_2019` (lead) | 100 × pay index ÷ CPI index | pay outpaced prices |
| `housing_squeeze_index_2019` | 100 × BIS house price index ÷ pay index | home prices outran pay |
| `rent_squeeze_index_2019` | 100 × rent index ÷ pay index | rents outran pay |

**Pay rule, applied in code (`_pay_levels`):** ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` (mean monthly earnings) at 25–34 when one survey covers 2019 to within one year of the newest ILO year, with no gap and no survey break (ILO break flags, the Step 1 known breaks and Eurostat LFS break flags; the one-year slack stops a single early publisher from flipping the others); otherwise the OECD average annual wage (`DSD_EARNINGS@AV_AN_WAGE`, source id `oecd_wages`, national currency, current prices, all workers per full-time equivalent); China, which neither covers, from the NBS yearly wage release. If none of these fits, the ILO series is kept, `comparable = 0`, with its breaks on the rows, so no economy is dropped; if there is no series at all the build fails. Fallback rows carry `age = all workers`, `comparable = 0` and the reason. Every pay series is a mean, never a median.

| Economy | Pay series used | Ages | Gross or net · mean or median · who | Why |
|---|---|---|---|---|
| USA | OECD average annual wage | all | gross · mean · per FTE employee | ILO 25–34 (CPS) has break flags in 2020 and 2025. Also, from the fixtures: the ILO all-ages monthly mean (`AGE_YTHADULT_YGE15`) rises 48% 2019–2025 against 33% on the OECD wage |
| CAN | ILOSTAT, Labour Force Survey BA:147 | 25–34 | gross · mean · employees, full- and part-time | clean 2019–2025 |
| CHN | NBS, urban non-private units | all | gross · mean · state, collective, joint-stock and foreign-invested units of 5+ staff in towns | no ILO or OECD series. Private firms, the self-employed and rural work are out. Private-unit pay is published separately and is much lower (not parsed by the pipeline) |
| DEU | OECD average annual wage | all | gross · mean · per FTE | ILO series (EU-SILC BB:5863) jumps 47% in 2020 and stops in 2022 |
| JPN | OECD average annual wage | all | gross · mean · per FTE | no ILO series; the wage-structure survey (BSWS) changed method in 2020 and covers private firms of 10+ only |
| IND | ILOSTAT, PLFS BA:14121 | 25–34 | mean · employees (regular salaried and casual) | **kept, `comparable = 0`**: the PLFS changed in 2025 (Step 1 known break) and there is no OECD series to fall back on; the self-employed, about half of workers, are out |
| GBR | OECD average annual wage | all | gross · mean · per FTE | ILO LFS has no 2019 figure |
| FRA | OECD average annual wage | all | gross · mean · per FTE | the ILO 25–34 series (Employment Survey, net pay) crosses Eurostat LFS breaks in 2021 and 2024 |
| ITA | OECD average annual wage | all | gross · mean · per FTE | ILO LFS series ends 2020; from 2021 only EU-SILC (another survey) |
| CHE | OECD average annual wage | all | gross · mean · per FTE | ILO LFS series (`BA:253`, 25–34, 2019–2025) exists, but the survey changed in 2021 |
| BRA | ILOSTAT, PNAD Contínua BX:6355 | 25–34 | gross · mean · employees, main job | clean 2019–2025 |

**China in detail.** NBS releases one press release a year. Used: 2019, 2021, 2023, 2024 and 2025 releases on www.stats.gov.cn (URLs in `pipeline/sources/nbs_wages.py`). 2020 = 2021 figure − its stated increase (97,379); 2022 = 2023 figure − its increase (114,029); both match the figures NBS published in those years. Where a year is read two ways (2023, 2024), the code checks they agree. NBS states growth "on a comparable basis" (the 2024 release: 2.8% nominal against 2.6% comparable, as units enter and leave the frame); the index uses the published levels, so frame changes are inside it.

**Prices.** World Bank CPI for all 18, 2019–2025, except the USA, whose World Bank series stops in 2024: 2025 is carried forward with BLS CPI-U (the same index), so US CPI and real-pay rows for 2025 are `estimate = 1`. The OECD CPI was tested as the one source and rejected: it stops in 2020 for Japan and 2024 for the USA. Basket notes on each row: owners' housing is in the US (owners' equivalent rent), Canadian (mortgage interest and replacement cost), German national, Japanese and Chinese CPIs; it is out of the French, Italian and Brazilian CPIs. For the UK the World Bank carries CPIH, not CPI (checked 24 Dec 2026 against ONS `L522` and `D7BT`: 128.0 and 128.4 for 2025, 2019 = 100), so owners' costs are in; the note said the opposite until then. India's CPI prices housing (rents) in towns only; rural housing is not priced. India: the World Bank and OECD India CPIs differ (seen in the 22 Dec audit; the OECD series is not in the pipeline).

**Homes.** BIS selected residential property prices (`WS_SPP Q.N.628`), nominal, annual mean of four quarters, all 18. Coverage per BIS documentation (`pp_selected_documentation.pdf`): national for USA (existing dwellings, per dwelling, SA), CAN, DEU, JPN, GBR, FRA, ITA, CHE (all dwellings, quality-adjusted, loan-financed purchases); **China 70 cities** (existing homes); **India 10 cities to 2022 Q1, 18 cities after** (break 2022); **Brazil metropolitan areas**; **Canada changed compilation in 2022** (RPPI to MLS HPI, break). National vs city: BIS offers one selected series per economy; no cleaner national series exists in the same source for China, India or Brazil.

**Rent (companion).** Only a true rent index feeds `rent_squeeze_index_2019`: 16 economies. China: no rent index back to 2019 in the routes tested (OECD CP041 has no CHN; the NBS data portal answered 403; NBS publishes rent only as year-on-year change in releases, not tested as a chained index). India: MOSPI urban CPI Housing is a proxy, not COICOP 04.1 rent, so its rent squeeze is `no comparable data` (the rent index row stays in the table, `comparable = 0`).

**Routes tested in this audit:** ILOSTAT `EAR_EHRA_SEX_AGE_NB_A` (hourly; no 25–34 band); ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` (**used**); ILOSTAT `EAR_4MTH_*` (retired id); OECD `AV_AN_WAGE` (**used**); OECD CPI `DF_PRICES_ALL _T` (gaps above); World Bank CPI (**used**); NBS data portal (403 from this host) and NBS releases (**used**); BLS weekly earnings by age (keyless daily limit reached; flat files 403); FRED copies of BLS series (no reply from this host).

## What each inflation figure counts (24 Dec 2026)

Facts, sentences and links: `data/clean/inflation_counts.csv`. Weaker evidence: Germany on home-loan interest is an article of 2004;
China on buying a home is a 2010 paper by an author at its statistics office; Canada on health insurance rests on the item list having no such line;
income tax and savings in Italy, India and China follow from "consumption only", not from a sentence naming them. India's links go to archive copies
because the price site did not load.
Every row was checked against its source by a second reader or by a text search of the source (24 Dec 2026). That check removed a Chinese row on social
insurance (its source was the household survey, not inflation), corrected Italy to accident insurance, and gave France a source that names mutual insurers. The UK row describes CPIH, the index the site uses.

The IMF's grades run from A (adequate for its work) through B (some shortcomings, broadly adequate) to D: [2024 framework](https://www.imf.org/-/media/files/publications/pp/2024/english/ppea2024002.pdf), read as an excerpt.
Not found: loan interest for Italy and China; health insurance for China and the United Kingdom. The page says "Not confirmed".

## United States against the Fed's public data (24 Dec 2026)

2019 to 2025: living costs +25.9% and rent +31.3%, the same as ours (same agency); home prices +56.9% on Case-Shiller, ours +52.8% (BIS);
pay +30.2% an hour and +31.3% a week, ours +32.8%. Job-seekers for 100 openings in 2025: 102.8, ours 103. Pay beats prices on all three pay counts.
FRED's file download works from this host again, without a key.

## Independent check of every series against outside publishers (24 Dec 2026)

64 comparisons: 41 agree, 17 differ for a known reason, 5 conflict, 1 not found (UK ages 25–34). 1,476 figures on screen were compared
with the data files: 1,472 match, 4 are rounding (for example Germany, 15–34: 759,000 is the sum of the two rounded rows, 760,000 unrounded).
Where another source would change a chart:

Zillow and immowelt, named below as outside checks, were replaced on 25 Dec 2026 and feed no figure.

| Topic | Ours | Other source | What the page does |
|---|---|---|---|
| UK, German and Indian pay against prices | −0.7%, +2.9%, +5.8% | ONS +5.7%, Destatis −0.5%, Economic Survey −6.4% (2017 to 2024) | Shows both, under "It depends whose pay you count" |
| Rent | All tenants: Germany +11.3%, United States +31.3% | New leases rise faster: Zillow United States +36.6%; BBSR, German asking rents 43% above sitting ones (read as an excerpt) | "Not shown: new leases, which often cost more" |
| Indian home prices | +25.5%, BIS, many cities, break in 2022 | Anarock +59% in the seven biggest cities, 2021 to 2025 (read as an excerpt) | Both pay counts shown for India |
| Berlin rent | €14.21 per m², immowelt, model flat from the 1990s | about €19 on the open market (read as an excerpt) | Names the 1990s building; the reader can type a rent |

The headline "rent rose faster than pay in only 1 of 9" holds for all tenants. On new leases alone it would be about 3 of 9.

## Checked against other official counts and the news (24 Dec 2026)

Table: `data/clean/pay_checks.csv` (read by hand into `data/manual/price_checks.json`, code `pipeline/price_checks.py`).

| Country | Pay after prices, 2019 to 2025, on the site | Another official count | Same direction |
|---|---|---|---|
| USA | +5.4% | +3.4% (BLS hourly pay) | yes |
| Canada | +4.6% | +5.0% (StatCan employer survey) | yes |
| China (not counted) | +34.9% | +26.0% (NBS private units) | yes |
| **Germany** | **+2.9%** | **−0.5%** (Destatis real pay index) | **no** |
| Japan | −1.1% | −3.2% (MHLW real pay index) | yes |
| **India** | **+5.8%** | **−6.4%** (Economic Survey, salaried men, 2017-18 to 2023-24) | **no** |
| **UK** | **−0.7%** | **+5.7%** (ONS average weekly earnings) | **no** |
| France | +0.3% | +1.1% (Insee) | about level |
| Italy | −4.3% | −8.6% (Istat, contract pay, end of 2025) | yes |
| Brazil | +7.2% | +11.1% (IBGE) | yes |
| Switzerland | +3.9% | +0.6% (FSO real pay index) | yes, but near level |

Rule since then: the page calls a country ahead or behind only when both counts agree, each by more than 1%. Before, "6 of 10
countries" rested on one count and included Germany and India. The site's figures did not change.

Also checked: yearly inflation 2022 to 2025 matches the national offices for every country except the UK label above; youth
unemployment rates in `jobless.csv` match Eurostat and ONS within about half a point, except the US 2025 rate (9.3 against 9.95 from
the BLS, eleven months; the rate is not shown on the site). The head count shown for the US matches the BLS exactly.
German asking rents (news) rise much faster than the all-tenant rent index used here.

## The same answer on "My pay" (25 Dec 2026)

Code: `rises()` in `src/lib/step3.ts`. Figures are compared unrounded; percentages are rounded only to be printed.

- **Living costs:** pay and costs within 1% of each other are even (the Pay tab's rule).
- **Rent and homes:** the rule of Renting and Buying: the same printed share or years, or about 1%, is no change.
- **Two counts:** while the pay is the country's average and the comparison starts in 2019, each thing is judged by both
  official pay counts and is coloured only when both give the same colour. Otherwise it is grey.
- Where the verdict shows two official pay figures, the chart shows both pay bars. The second is
  living costs × the other count's real pay.
- India's second count covers 2017–18 to 2023–24, not 2019 to now. The site says what that count found ("pay bought 6%
  less") with its years, and gives no amount, percent or bar beside 2025 costs. It still keeps India out of the
  countries called ahead, because the two official counts point different ways.

## Young pay from national offices, and the loan payment (25 Dec 2026)

- Pay of young workers comes from the national office where it publishes a long series: UK 22 to 29 (not comparable
  across countries: a different age band), US, Japan and Sweden 25 to 34. Sweden's table changed in 2023 (upper age
  limit 66 to 68, per Statistics Sweden's quality declaration); ages 25 to 34 are unaffected, so the two tables are read
  as one series.
- Japan changed its estimation method with the 2020 survey. 2019 is the ministry's own re-working of 2019 on the new
  method, by age (all-age scheduled pay 306.0 thousand yen against 307.7 first published), in every series set against
  2019. With it, Japan's pay after prices is −0.4% in 2025 (it was −1.4% on the first published 2019).
- A break the publisher does not link ends the 2019-based series: India's pay stops in 2024, so India has no real pay,
  squeeze or rent squeeze for 2025. A break the publisher links stays, flagged in the row.
- `mortgage_rate`: yearly mean of the rate on new home loans. `payment_index_2019`: monthly payment on a 30-year loan
  for a home at the house-price index, at that year's rate, 2019 = 100 (**estimate**). `payment_squeeze_index_2019`: the
  same against nominal pay. No rows without a 2019 rate (Japan, India).
- India's rent index stays on the 2012 base: the 2024 base has actual rentals from January 2025 only, with no official
  link, so it holds no 2019.

## Up to the newest quarter (26 Dec 2026)

- **Periods.** Each full year, and in place of the year it ends in, the newest four quarters in a row (`through`, for
  example 2026-Q3). A ratio averages both parts over the same period and stops with the earlier one.
- **One-month surveys.** United Kingdom (April) and Japan (June): prices, rent, home prices and loan payment are the year to
  March (United Kingdom) or June (Japan), in the survey's year and in 2019. Ratio rows carry `pay_index`, `cost_index` and
  `base_through`.
- **Prices.** OECD `DSD_PRICES`, national, monthly; BLS `CUUR0000SA0` (USA); MoSPI base 2024, linked back (India);
  Statistics Austria and Statistics Poland carry their OECD series into 2026.
- **Rent.** Monthly: BLS, Statistics Canada, ONS, Japan, IBGE, OECD 04.1, Eurostat (Italy, Austria, Poland, Ireland),
  MoSPI (India, 2012 base, ends December 2025).
- **Pay.** Quarterly Eurostat labour cost index (`lc_lci_r2_q`, wages per hour, all ages, not comparable with 25 to
  34) for France, Italy, Spain, Portugal, the Netherlands, Austria, Ireland and Poland. Yearly elsewhere, because no
  quarterly series of the same definition covers 2019 to now.
- **Germany.** Destatis nominal wage index, quarterly, from the report's .xlsx (GENESIS needs an account: both
  interfaces answer 401 to the guest login). Joined over 2022 by the office; 2022 flagged.
- **Gaps.** United States: October 2025 was not collected, so 2026 is January to September against the same months of
  2019 (`since`); loan payment against pay stays 2025 (one quarter of loan rates). India's pay stops in 2024.

## Reference definitions (older youth-pay measures, kept in the clean table)

| Measure | Unit | Ages | Definition |
|---|---|---|---|
| `youth_pay_cents_per_adult_dollar` | cents per dollar | 15–24 vs 25+ | **Mean** gross hourly pay of employees, full-time and part-time, without annual or one-off bonuses |
| `youth_fulltime_pay_cents_per_adult_dollar` | cents per dollar | 15–24 vs 25–54 | OECD: mean gross earnings of **full-time** employees |
| `youth_hourly_pay_ppp` | PPP dollars an hour | 15–24 | Mean youth hourly pay, 2021 prices |
| `rent_cents_per_young_dollar` | cents per dollar | 15–24 | Monthly rent of one home against a full-time month of youth pay |
| `young_housing_overburden_per_100` | per 100 | 20–29 | People whose household spends over 40% of disposable income on housing |

**Why these.** Mean, not median: the mean exists for every country used here; the OECD has no UK median. Hourly, so that part-time work does not count as low pay. The second, full-time measure is added because it is one harmonised source for eight countries, including Germany and Japan; it is the check on the first. The older group is 25+ (not 25–54) because that is what the ILO publishes.

**Formulas**
- Cents = 100 × youth mean ÷ older mean.
- PPP pay = youth hourly pay × (CPI 2021 ÷ CPI of the pay year) ÷ PPP factor 2021. PPP factor: World Bank `PA.NUS.PRVT.PP` (household consumption; 2021 is the latest price benchmark). CPI: World Bank `FP.CPI.TOTL`; USA 2025 carried forward with BLS CPI-U; Germany uses OECD monthly April CPI, because its pay surveys are April and 2026 has no annual figure.
- Rent cents = 100 × year-average monthly rent ÷ (youth hourly pay × 40 × 52 ÷ 12). The 40 hours is our assumption, the same everywhere.

## Hourly pay ratio and PPP pay, by country

`comparable` is for the ratio; PPP level differs only where said.

| Country | Source and dataset | National definition | Ages | What was adjusted | Comparable | Years |
|---|---|---|---|---|---|---|
| USA | ILOSTAT `EAR_EHRA_SEX_AGE_NB_A` | Current Population Survey, usual gross pay, per hour by the ILO | 16–24 | Ratio; PPP | Yes. 15-year-olds are not surveyed | 2000–2025 (survey breaks 2020, 2025; 2025 is 11 months) |
| CAN | ILOSTAT, same | Labour Force Survey, gross hourly wages | 15–24 | Ratio; PPP | Yes | 2000–2025 |
| GBR | ILOSTAT, same | Labour Force Survey, gross pay (asks about work from 16) | 15–24 | Ratio; PPP | Yes | 2000–2025, **no 2004 or 2019** |
| FRA | ILOSTAT, same | INSEE Employment Survey, monthly **net** pay | 15–24 | Ratio; PPP | Ratio yes (net pay lifts it a little). **PPP level no** | 2005–2025 |
| ITA | ILOSTAT, same | Istat Labour Force Survey, monthly **net** pay | 15–24 | Ratio; PPP | Ratio yes. **PPP level no** | 2008–2020 |
| CHE | ILOSTAT, same | Swiss Labour Force Survey | 15–24 | Ratio; PPP | Yes | 2000–2025; break 2021 |
| IND | ILOSTAT, same | Periodic Labour Force Survey | 15–24 | Ratio; PPP | Yes. Survey coverage of casual workers not checked | 2018–2025 |
| BRA | ILOSTAT, same | Continuous PNAD household survey, main job | 15–24 | Ratio; PPP | Yes | 2012–2025 |
| DEU | Destatis GENESIS `62111-0005` + `62111-0003` (2018); `62361-0047` + `62361-0045` (2026) | April hourly pay without special payments, all employees including part-time, firms of 10+, no public administration | under 25 | 25+ mean = all-ages mean with the under-25 share of jobs taken out (**estimate**) | Yes | 2018, 2026 (new survey: break) |
| JPN | MHLW Basic Survey on Wage Structure, e-Stat table 1, general and short-time workers | June scheduled pay, no overtime or annual bonus, private workplaces of 10+ | up to 24 | General workers: pay ÷ hours; combined with short-time hourly pay by head count (**estimate**) | Yes | 2019–2025 (2020: new estimation method) |
| CHN | none | — | — | — | No data | — |

**Read these with the number**
- **Germany** replaces the old Eurostat row (yearly pay, under 30 against everyone), which was not comparable. Cross-check done by hand, not in the pipeline: the 2018 survey's full table (all sectors and firm sizes, Fachserie 16 Heft 1, table 3.1.1) gives 52.6 cents against 52.1 here.
- **Germany's job shares** leave apprentices out while the pay figures include them. Counting them would move the ratio by about one cent at most (hand calculation).
- **Germany's table `62361-0031`** also has pay by age (19.86 euros under 25 in April 2026) but covers full-time staff only, so it is not used. Do not mix it in.
- **Japan's bonuses are large.** Adding them for general workers gives about 60 cents for 2025 instead of 67 (`hourly_by_group(..., with_bonus=True)`).
- **Italy** after 2020: the ILO has only monthly EU-SILC pay, which mixes in hours worked. Not spliced on.
- **UK 2019:** the ILO's quarterly series has only Q1 for 2019, so no year is made up. The full-time measure does have 2019.

## Full-time ratio (OECD)

`sdmx.oecd.org`, `OECD.ELS.SAE,DSD_EARNINGS@AGE_WAGE_GAP`, youth to prime-age gap, mean, both sexes. Cents = 100 − gap. Comparable = yes within the OECD definition ("gross earnings of full-time dependent employees unless otherwise indicated"). The national survey, pay period and full-time cut-off behind each country were **not checked**.

| Country | Years |
|---|---|
| USA, CAN | 2000–2025 |
| DEU | 2000–2023 (jumps of several cents between years) |
| JPN | 2000–2022 |
| GBR | 2000–2021 |
| FRA, ITA | 2002, 2006, 2010, 2014 and 2018 only (no 2019 baseline) |
| BRA | 2012–2024 |
| IND, CHN | not covered |

## Rent and housing-cost indexes since 2019

The headline is no longer a rent-to-pay ratio for three countries. Each country with a 2019 rent or housing series is rebased to 2019 = 100. China has no open 2019 rent index (`no comparable data`). India uses Urban CPI Housing, which is not COICOP 04.1, so those rows are not comparable.

| Measure | What it is | Coverage |
|---|---|---|
| `rent_index_2019` | Official rent or closest housing-rent index, 2019 = 100 | 17 economies: all but China |
| `house_price_index_2019` | BIS selected residential property prices, 2019 = 100 | All 18 |
| `youth_pay_index_2019` | Youth hourly pay, 2019 = 100; median preferred | Countries with a 2019 youth-pay year |

Routes tested for IMF COICOP 04.1: SDMX 3.0 `USA.CPI.04.1.IX.A` is rejected (the dot splits the key); wildcard COICOP for the USA returns only CP01–CP12 and `_T`. OECD CP041 works for seven economies and is used for DEU, FRA and ITA. FRED republishes BLS `CUUR0000SEHA` but the CSV endpoint reset on this host; BLS itself answered.

## Rent levels (kept as a secondary series)

No open source publishes one rent level on one definition for these countries, so every rent-level row is `comparable=0`, `estimate=1`.

| Country | Rent used | Difference that matters | Years |
|---|---|---|---|
| USA | Census Housing Vacancy Survey, Table 11A (Zillow replaced on 25 Dec 2026) | Median asking rent of **vacant** homes for rent; youth pay is 16–24 | 2015–2025 |
| CAN | Statistics Canada `46-10-0092`, asking rent | One-bedroom apartment, metropolitan areas only, experimental | 2019–2025 |
| GBR | ONS Price Index of Private Rents, one bedroom | Rent **paid** by all private tenants, new and old | 2015–2025, no 2019 (no youth pay) |
| Others | none | Youth pay without a rent level on a usable definition | — |

This is not the existing `rent_share_us.csv`, which divides by a recent **graduate's** median pay (36 and 37 cents); youth hourly pay is much lower (48 cents).

## Housing overburden (the comparable rent-pressure measure)

Eurostat `ilc_lvho07a`, age `Y20-29`, total. It counts all housing costs (rent or mortgage, utilities), so it is **not** a rent share. Comparable = yes among EU-SILC countries.

| Country | Years |
|---|---|
| DEU | 2010–2025 (2020: survey moved into the microcensus, break) |
| FRA | 2004–2025, no 2021 |
| ITA | 2004–2025 |
| CHE | 2009–2024 |
| GBR | 2005–2018 (left EU-SILC) |

Ages 20–29 were chosen over 15–29, which is mostly children living at home. USA, CAN, JPN, IND, BRA, CHN: no row.

## Routes tested for gaps

| Gap | Routes tried | Result |
|---|---|---|
| China, pay by age | ILOSTAT `EAR_EHRA_…` and `EAR_EMTA_…` for CHN; OECD age wage gap; NBS China Statistical Yearbook 2025 chapter 4; NBS data portal | ILO returns no rows; OECD has no CHN; yearbook wage tables (4-7 to 4-13) are by ownership type and industry, no age; portal answered 403. Household microdata needing registration were not tried |
| Germany, pay by age | ILOSTAT hourly (none); ILOSTAT monthly EU-SILC (2005–2022, monthly only); Eurostat `earn_ses_hourly`, `earn_ses22_13` (ages under 30, 20–29: no 15–24); Destatis GENESIS web service (needs an account); GENESIS CSV downloads (**used**) | Solved for 2018 and 2026. 2014 and 2022–2025 not found as open files |
| Japan, pay by age | ILOSTAT (none); OECD gap (full-time only); e-Stat API (needs an appId); e-Stat file downloads (**used**) | Solved for 2019–2025 |
| Italy after 2020 | ILOSTAT hourly, annual and quarterly; ILOSTAT monthly | Hourly ends 2020 |
| UK 2019 | ILOSTAT annual, quarterly, median | Only Q1 2019 |
| India, rent and overburden | not searched beyond ILOSTAT and OECD | Open |
| Rent levels elsewhere | ONS (**used**), US Census (**used**), Statistics Canada (**used**) | German, French, Italian, Japanese, Brazilian, Indian and Chinese rent levels were **not tested**; do not read this as "no source exists" |

## Refresh notes

- **Japan:** each March, add the new year's two e-Stat file ids to `FILES` in `pipeline/sources/estat_bsws.py`.
- **Germany:** the GENESIS downloads hold only the latest April. When April 2027 replaces 2026, the 2026 row goes unless the file is kept.
- **UK:** the newest ONS workbook is found from the dataset page (about 19 MB).
- **BLS** allows very few keyless requests a day; the module reuses the build's own download.

## Facts checked on the publishers' pages (in the tests)

- [Destatis, 16 Dec 2026](https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/12/PD26_438_621.html): April 2026, women 23.80 euros an hour, men 27.92.
- [Japan MHLW, 2025 summary, table 11](https://www.mhlw.go.jp/toukei/itiran/roudou/chingin/kouzou/z2025/dl/12.pdf): short-time workers aged 20–24, 1,287 yen an hour.
- [UK ONS private rent bulletin](https://www.ons.gov.uk/economy/inflationandpriceindices/bulletins/privaterentandhousepricesuk/latest): November 2026, one bedroom, £1,147 a month.

## Ireland, Austria, the Netherlands, Spain, Portugal, Sweden and Poland (added 25 Dec 2026)

**Pay.** All seven use the OECD average annual wage: for six of them the ILO's 25-34
figures come from a yearly income survey (EU-SILC), some of them in euros; Portugal's labour force survey changed in 2021.
All workers, so marked not comparable, as Germany is. France, Italy and Portugal report net (take-home) hourly pay to the
ILO; those rows say so and are not comparable in level.

**Homes.** BIS, national. Poland covers flats only.

**Rent.** OECD CP041, which equals the Eurostat HICP for six of them. **Ireland is the exception** (checked 25 Dec
2026 against CSO table `CPM18`):

| Series, 2025 with 2019 = 100 | Value |
|---|---|
| OECD CP041, national CPI | 148.6 |
| CSO item 041042, actual rentals for housing **and mortgage interest** | 148.6 |
| CSO item 0411, actual rentals paid by tenants | 133.6 |
| Eurostat HICP CP041 (`prc_hicp_ainr`) | 133.6 |

The OECD series carries the combined CSO item, so Ireland's rent rows use the Eurostat HICP.

**What each CPI does with owner-occupied homes** (read 25 Dec 2026):

| Country | The office's own words | Page |
|---|---|---|
| Ireland | "The use of mortgage interest in the CPI reflects a user-cost approach to measuring owner-occupied housing." | https://www.cso.ie/en/methods/surveybackgroundnotes/consumerpriceindex/ |
| Austria | "Das eigentümergenutzte Wohnen ist derzeit aus dem HVPI ausgeschlossen, im VPI jedoch teilweise enthalten (Der Ankauf ist auch im VPI nicht enthalten.)." | https://www.statistik.at/fileadmin/pages/214/VPI_HVPI_Revision_2025_2026.pdf |
| Netherlands | "Housing prices are measured in the CPI for both rental homes and owner-occupied homes on the basis of changes to property rents." | https://www.cbs.nl/en-gb/news/2026/03/inflation-rate-3-3-percent-in-2025 |
| Spain | "no se consideran los gastos en bienes de inversión, los autoconsumos y autosuministros, ni los alquileres imputados" | https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf |
| Portugal | "Adopção do conceito de despesa monetária para a determinação dos ponderadores (exclusão de autolocação e autoconsumo)." (2008 methodology, the latest that could be opened) | https://www.ine.pt/publicacoes/DOCMET_PDF_246_1_0.pdf |
| Sweden | "Den metod som används för egnahem i KPI bygger istället på en användarkostnadsmetod." | https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf |
| Poland | No sentence found on a Statistics Poland page. The IMF's metadata says owner-occupied housing is not included (seen in a search excerpt only). | https://dsbb.imf.org/Pages/SDDS/DQAFBase.aspx?ctycode=POL&catcode=CPI00 |

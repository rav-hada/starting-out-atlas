# Step 4, "Getting a life": living with parents

Code: `pipeline/harmonise/step4_life.py`. Table: `data/clean/comparable_step4_life.csv`. Checked 21 Dec 2026.

## Reference definition

| Measure | Meaning | Unit |
|---|---|---|
| `with_parents_per_100` | People aged 25–34 living in the same private household as at least one parent, **with or without a partner or child of their own**, per 100 people aged 25–34 | per 100 |
| `with_parents_people` | The same people as a head count | persons |
| `with_parents_18_24_per_100` | The same share for ages 18–24. Students living away who still belong to the parents' household count as living there | per 100 |

Countries follow one of two concepts, which are close but not identical:

- **Any parent in the household** (Canada, Germany, France, Italy, Switzerland): the reference itself.
- **Child of the household head** (United States, Japan, Brazil): misses a young adult who is the head while a parent lives with them, and one living with parents in a grandparent's home. The size of this gap is **not measured**. These rows are marked comparable.

A third concept, **child with no partner or child of their own** (United Kingdom, and Canada's older "children in census families"), is narrower. In Canada it misses about 3 per 100 at ages 25–34 (2021: 20.2 against 23.1 from the same census). It is marked **not comparable**.

## Countries

| Country | Source and dataset | National definition | Age | What we did | Comparable | Years |
|---|---|---|---|---|---|---|
| United States | Census Bureau Table AD-1 (CPS ASEC, `ad1.xls`) | Child of householder; dorm students count as at home | 25–34, 18–24 | Men + women added | Yes (child-of-head) | 2000–2026 |
| Canada | Statistics Canada census table 98-10-0137-01 | Living with at least one parent; students recorded at the parents' home if they return to it | 25–34; 20–24 | 25–29 + 30–34 added | Yes. The 20–24 row is not (band) | 2011, 2016, 2021 |
| Germany | Eurostat `ilc_lvps08` (EU-SILC) × `demo_pjangroup` | Any parent in the household; dependent students living away are members | 25–34, 18–24 | Head count = share × population on 1 January (**estimate**) | Yes | 2005–2025; break 2020 |
| France | Same | Same | 25–34, 18–24 | Same | Yes | 2004–2025; breaks 2020, 2022 |
| Italy | Same | Same | 25–34, 18–24 | Same | Yes | 2004–2025 |
| Switzerland | Same (Eurostat code CH) | Same | 25–34, 18–24 | Same | Yes | 2007–2024; break 2014 |
| United Kingdom | ONS "Young adults living with their parents" (Labour Force Survey, `youngadults2025.xlsx`) | No partner or child of their own; students in term-time halls are not counted; "parent" may be a step-parent or grandparent | 25–34, 18–24 | Single years of age added | **No** (narrower) | 2000–2025 |
| Japan | Population Census: table 13-2 (2020), table 14-2 (2015, 2010), e-Stat files | Relationship to head is "child" (子); child's spouse not counted; students living away counted where they live | 25–34; 20–24 | 25–29 + 30–34 added; unknown ages left out | Yes (child-of-head). The 20–24 row is not | 2010, 2015, 2020 |
| Brazil | IBGE Census via SIDRA tables 1378 (2010) and 10186 (2022, sample) | Child or stepchild of the person responsible for the household; children-in-law not counted | 25–34; 20–24 | Kinds of child added; 25–29 + 30–34 added; 2010 total excludes people alone in collective households | Yes (child-of-head). The 20–24 row is not | 2010, 2022 |
| China | **None** | — | — | — | — | — |
| India | **None** | — | — | — | — | — |

## Reading the figures with care

- **Germany 2020** falls from 16.6 to 12.0 per 100 because the survey changed (Eurostat flag `b`). Do not compare 2019 with later years.
- **France** has flagged breaks in 2020 and 2022, and an unflagged drop in 2024.
- **United States 2025 and 2026** use new population controls (AD-1 note `t`).
- **United Kingdom:** the Labour Force Survey moved from face-to-face to telephone interviews in March 2020 (noted in the workbook); it flags no break, so none is set.
- **European head counts** multiply a private-household share by the whole resident population, so they run slightly high.
- **Canada differs from `living_with_parents.csv`.** That older table uses 98-10-0134 (children in census families: 20.2 per 100 in 2021). This one uses 98-10-0137 (23.1), which matches the reference. The site should use one of them; we recommend this one.

## Cross-checks

| Check | Result |
|---|---|
| Statistics Canada, [The Daily, 13 July 2022](https://www150.statcan.gc.ca/n1/daily-quotidien/220713/dq220713a-eng.htm): 35% of 20–34 live with a parent | 98-10-0137 gives 35.1% for 2016 and 2021 (tested) |
| ONS [Families and households 2025](https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/bulletins/familiesandhouseholds/2025): 28.7% of 20–34; 7.2 million aged 15–34 | Workbook reproduces both (tested) |
| UN Demographic Yearbook, [table of household relationship by age](http://data.un.org/Data.aspx?d=POP&f=tableCode%3a327%3bcountryCode%3a392%3brefYear%3a2020): Japan 2020, ages 25–29 | 2,123,951 children of 5,989,236, same as e-Stat (tested) |
| UK narrow definition against EU-SILC "any parent" (`ilc_lvps08` covers the UK to 2018), ages 25–34 | ONS vs Eurostat: 14.0 vs 14.3 (2016), 14.7 vs 14.9 (2017), 14.9 vs 16.2 (2018). Different surveys |
| OECD Affordable Housing Database [HM1.4.2](https://webfs.oecd.org/Els-com/Affordable_Housing_Database/HM1-4-Living-arrangements-age-groups.xlsx) | Ages **20–29** only, partnered people excluded, no Japan or Brazil. Not loaded |

## Routes tested

| Country | Route | Result |
|---|---|---|
| China | UN Demographic Yearbook table 327 (data.un.org, country 156) | 0 records |
| China | National Bureau of Statistics census yearbooks, [2020](https://www.stats.gov.cn/sj/pcsj/rkpc/7rp/indexch.htm) and [2010](https://www.stats.gov.cn/sj/pcsj/rkpc/6rp/indexch.htm), table lists | No table title crosses relationship to the head with age (the tables themselves were not all opened) |
| India | UN Demographic Yearbook table 327 (country 356) | 0 records |
| India | Census of India catalogue (censusindia.gov.in) | Connection refused from this machine. A web search surfaced only HH-06, which covers household heads |
| India | DHS Program API, all 3,191 India indicators | None on young adults living with parents |
| India, China | OECD HM1.4 | Not covered |
| United Kingdom | Eurostat `ilc_lvps08` | Ends 2018, so ONS is used for the whole series |
| Japan | e-Stat API | Needs an application ID (a key); the table files download without one |
| Brazil | SIDRA tables of the annual household survey (PNAD Contínua) | No table found that crosses relationship with the person's age. Yearly figures would need the microdata (not downloaded) |
| All | data.un.org CSV download | Returns 404; only the web pages work |

**Still untested:** survey microdata for China and India (for example NFHS), which need registration. An India or China figure would have to come from there or from a census office's custom table.

## Refresh notes

- The ONS file name carries the year (`youngadults2025.xlsx`); change `URL` in `pipeline/sources/ons_families.py` each April. ONS rate-limits repeat downloads (HTTP 429); the cache then keeps the saved copy.
- The Japan 2020 file is about 30 MB. The 2025 census relationship tables are not yet in the pipeline.

## Ireland, Austria, the Netherlands, Spain, Portugal, Sweden and Poland (added 25 Dec 2026)

Eurostat `ilc_lvps08` and `demo_pjangroup`, as for Germany; all comparable. Ireland has breaks in 2019 and 2020, so
its change since 2019 is not reliable.

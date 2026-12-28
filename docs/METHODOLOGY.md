# Methodology and data sources: a guide for editors, journalists and researchers

**Live site:** [atlas.gauravhada.com](https://atlas.gauravhada.com) · **Code:** [rav-hada/starting-out-atlas](https://github.com/rav-hada/starting-out-atlas)

Starting Out Atlas asks one question: **is starting adult life harder today than before 2019?** It answers with
official figures for 18 economies, each compared with **its own 2019**, in its own currency. This page explains,
in plain words, where the numbers come from, what each one means, what they cannot tell you, and how to cite them.

The full technical record (every dataset code, coverage table and route tested) is in [sources.md](sources.md),
[the comparability notes](comparability/) and [the country guides](countries/README.md).

## 1. The short version

| Question | Answer |
|---|---|
| What is compared? | Each country now against the same country in 2019. Countries are not ranked against each other on money. |
| Where do figures come from? | Statistics offices, international bodies, central banks and public registers only. No listing sites, no private indexes. |
| Are any figures typed in by hand? | No statistic is typed into a page. A few official files that cannot be downloaded by script are saved by hand and go through the same checks. |
| How current? | Sources are re-downloaded every week; each figure shows its own period ("as of" month, quarter or year). |
| What about gaps? | A missing figure stays missing. Estimates and provisional figures are labelled on the page. |

## 2. The 18 economies and 6 languages

United States, Canada, China, Germany, Japan, India, United Kingdom, France, Italy, Brazil, Switzerland, Ireland,
Austria, Netherlands, Spain, Portugal, Sweden and Poland. Why each is in, and what is missing for each, is in
[Which countries are in, and why](countries/INCLUSION_PRINCIPLES.md).

The site is published in English, German, Spanish, French, Italian and Hindi. Every language shows the same figures.

## 3. Official sources, by agency

Acronyms on the site are written out here.

| Agency (full name) | What it supplies |
|---|---|
| International Labour Organization, ILOSTAT database (ILO) | Young people looking for work, pay for some countries |
| Eurostat, the statistical office of the European Union | Looking for work and not in work or school (EU countries), job vacancies, hourly labour costs, living with parents |
| Organisation for Economic Co-operation and Development (OECD) | Average annual wages, rents and housing-cost indexes |
| World Bank | Consumer price index (living costs) |
| Bank for International Settlements (BIS) | Residential property prices |
| US Bureau of Labor Statistics (BLS) | Open jobs (JOLTS survey), consumer prices, pay of 25 to 34 year olds |
| US Census Bureau, American Community Survey (ACS) | City home values, rents, pay, property tax; living with parents |
| US Federal Housing Finance Agency (FHFA) | US home-loan rate |
| Federal Reserve Bank of New York | Graduates in jobs that do not need a degree |
| Statistics Canada; Bank of Canada | Open jobs, pay, living with parents; Canadian loan rates |
| UK Office for National Statistics (ONS) | Open jobs, pay by age and city, private rents |
| HM Land Registry, UK House Price Index | First-time-buyer prices in British cities |
| Bank of England | UK home-loan rates by deposit size |
| GOV.UK, gov.wales, Scottish Government | UK income tax, National Insurance, stamp duty and its Welsh and Scottish equivalents |
| Federal Statistical Office of Germany (Destatis); Federal Employment Agency (Bundesagentur für Arbeit) | German statistics; German pay by age |
| German valuation boards (Gutachterausschüsse); Deutschlandatlas of the Federal Government | German city flat prices; asking rents |
| European Central Bank (ECB); Deutsche Bundesbank | German home-loan rate |
| Swiss Federal Statistical Office; Swiss National Bank; Zurich city statistics; Geneva cantonal statistics office (OCSTAT) | Swiss pay, rents, loan rates and city flat prices |
| Japan Ministry of Health, Labour and Welfare | Japanese open jobs and pay structure |
| National Bureau of Statistics of China | Chinese urban pay |
| Brazilian Institute of Geography and Statistics (IBGE) | Brazilian labour survey |
| India Ministry of Statistics and Programme Implementation (MoSPI); Reserve Bank of India (RBI); Income Tax Department; National Housing Bank (RESIDEX) | Indian pay, home-loan rate, income tax; city price index (off by default, see limits) |
| Statistics Sweden; Statistics Netherlands (CBS); Spain's National Statistics Institute (INE) | National pay checks |
| GeoNames | City coordinates for "nearest cheaper city" distances |

The exact dataset behind every series, its coverage and refresh rhythm: [sources.md](sources.md). The licence of
every source (169 recorded): [`data/manual/source_licences.json`](../data/manual/source_licences.json) and
[CREDITS.md](../CREDITS.md).

## 4. What each number means

### The comparison: "since 2019"
- Every change is **the latest figure against the same country's 2019**. Where 2019 is missing, the nearest earlier
  year back to 2010 is used and the page names that year.
- Indexes are written **2019 = 100**: 112 means 12% higher than in 2019.
- "About the same" has one rule everywhere: two figures **within 1%** of each other are treated as no change and shown
  in grey.
- A survey change between the two years (for example the 2021 EU labour force survey redesign, or US survey changes
  in 2020 and 2025) is recorded, and the trend is flagged as less reliable.

### Periods, estimates and provisional figures
- Each figure carries its own period: a year, a quarter, several quarters, or a month. A quarter is never called a year.
  "Year to Q3 2026" means the four quarters ending then.
- **Estimate:** a figure the project worked out (for example take-home pay from tax rules) or a typical bank rule, not
  a number an agency published. Labelled "estimate" on the page.
- **Provisional:** an official figure the agency may still revise. Labelled "provisional".

### Getting a job
- **Looking for work** is counted **per 1,000 of all young people aged 15 to 24** (and 25 to 34), not as a share of
  the labour force, so countries with many students compare fairly.
- **Open jobs** is how many people are looking for work for every 10 vacancies.

### Getting paid
- **Pay is gross** (before tax and social contributions) and mostly **average (mean) pay per full-time job**, for all
  ages, because the youth-only series break or stop in many countries. Which series each country uses, and why, is in
  [the pay notes](comparability/step3_paid.md).
- **Real pay** = pay index ÷ consumer price index, both 2019 = 100. Above 100: pay beat prices.
- **Rent and home price against pay** use the same 2019 = 100 indexes. Home prices are national indexes from the
  Bank for International Settlements.
- **No salary is converted** into another currency to rank countries.
- Where an example person appears, their starting amounts are round, made-up numbers in local currency. Only the
  changes applied to them are official.

### Buying since 1995
On Buying → Home price, a switch shows the long view: a home's price against average pay since 1995, from the Bank for
International Settlements (home prices) and the OECD (average yearly wage, all ages). Only countries whose two series both
reach back to 1995 get a figure (14); the others are named with the year their series starts. No pay series for young
people goes back that far, so the pay is everyone's average. Details: [the long view](comparability/long_view.md).

### The "Can I buy?" calculator
Covers all 18 countries, each in its own currency. Germany, the United Kingdom, the United States, Switzerland, Spain,
Portugal, Canada, Austria, Poland, Sweden, the Netherlands, France and Ireland have city prices; India has its cities once
the reader types a price; Italy, Brazil, China and Japan open as the whole country, with a typed price (and, in Japan, a
typed loan rate) and a labelled assumption for the lending rules (`pipeline/own_currency.py`). It answers three things:
can the bank lend it, is the cash there, and what is left each month.

| Assumption | Germany | United Kingdom | United States | Switzerland | India |
|---|---|---|---|---|---|
| Pay typed | Monthly, before tax | Monthly, before tax | Monthly, before tax | Monthly, before tax | Monthly, before tax |
| Take-home pay | From tax law, single, no children (estimate) | GOV.UK income tax and National Insurance bands; optional student loan | Federal, state and city tax rules (estimate) | Swiss federal tax calculator (estimate) | New-regime income tax bands |
| Bank's limit | Payment at most 35% of take-home pay; 35–40% shown as "stretched" (estimate) | Loan at most 4.5 times yearly pay before tax | Payment with property tax and insurance at most 28% of pay before tax, all debts 36%; 28–35% "stretched" | Housing costs at a 5% test rate, plus 1% upkeep, at most a third of pay before tax | Payments at most 50% of take-home pay (estimate); Reserve Bank loan-to-value caps of 90, 80 or 75% |
| Own money | 20% of the price plus all buying costs (estimate) | 10% deposit plus about £1,540 legal costs and purchase tax | 20% down plus 3% closing costs (estimate) | 20% expected, at least 10% in cash | Loan-to-value gap plus stamp duty and registration |
| Buying costs | State land transfer tax 3.5–6.5%, notary about 2%, agent 3.57% | Stamp duty (England), Land Transaction Tax (Wales), LBTT (Scotland), first-time-buyer rates | Closing costs 3% | Canton transfer tax (Zurich 0%, Geneva 3%), notary about 0.5% | State stamp duty and registration (many are estimates) |
| Loan rate | ECB average on new loans fixed over 10 years | Bank of England quoted 5-year fix, by deposit size | FHFA average conventional home-purchase rate | Swiss National Bank posted 10-year fix | RBI average new housing loan (floating) |
| Repayment | 2% of the loan in year one, plus interest | 30 years | 30 years, fixed rate | Down to two thirds of value within 15 years | 20 years |
| City prices | Valuation boards, € per m² of flat | Land Registry first-time-buyer average | Census: owners' own estimate of home value | Zurich and Geneva median CHF per m² | None by default: reader types a price |

| Assumption | Spain | Portugal | Canada | Austria | Poland | Sweden |
|---|---|---|---|---|---|---|
| Take-home pay | 2026 law, national and regional (estimate) | 2026 law (estimate) | 2026 federal and provincial law (estimate) | 2026 law, with the 13th and 14th salaries (estimate) | 2026 law, aged 26 or over (estimate) | 2026 law, average municipal tax (estimate) |
| Typical pay | Ages 25–34, part-time included | All ages, full-time (OECD) | All ages, full-time (OECD) | All ages, full-time (OECD) | All ages, full-time (OECD) | Ages 25–34, full-time |
| Bank's limit | Payment at most 35% of take-home pay (Bank of Spain guidance, estimate) | Payment at most 45% of take-home pay (Banco de Portugal, from August 2026) | Stress test at your rate plus 2 points or 5.25%; payment at most 39% of pay before tax, counted without property tax or heating | Payment at most 40% of take-home pay (Financial Market Authority benchmark) | Payment at most 40% of take-home pay (estimate), loan tested over at most 25 years | Payment at most 40% of take-home pay (estimate) |
| Own money | 20% (estimate) plus buying costs | 10% plus buying costs | 20% without mortgage insurance | 20% (estimate) plus buying costs | 20% plus buying costs | 10% plus fees |
| Buying costs | Regional transfer tax 4–13%, notary and registry about 1.5% | Property transfer tax by slices of the price, 0.8% stamp duty, €700 deed fee | Provincial land transfer tax by slices (Toronto and Montreal add their own), about C$1,500 legal costs | 3.5% transfer tax, 1.1% registry, 1.2% lien fee on the loan, notary about 2%, agent 3.6% | 2% transfer tax on resale homes, notary about 0.5% | About SEK 2,072 association fees; no stamp duty on tenant-owned flats |
| Loan rate | European Central Bank average on new loans, all fixations | Same | Bank of Canada uninsured, fixed 5 years and over | European Central Bank average | Same | Same |
| Repayment | Up to 30 years | Up to 40 years | 25 years | Up to 35 years | Up to 25 years | 2% of the first loan a year (50 years) |
| City prices | Bank appraisals, € per m² (housing ministry) | Median sale price, € per m², past 12 months | Census 2021: owners' own estimate | Land-register median, € per m² | Central bank, average resale flat price per m² | Median tenant-owned flat price, metro area or county |
| City rent | All tax-declared leases (2024) | New leases, € per m² | Two-bedroom average | Vienna only, all rentals | Reader types it | Reader types it |

**Split in two** counts a second person who earns and saves what you do, or the second pay you type; the bank tests both
pays together, and the card adds what each of you pays a month and puts in. **Move check** sets the same pay before tax
against two cities of one country: take-home pay from each city's tax rules (an estimate) less the city's official monthly
rent of a whole home. Countries whose official city rents are per square metre, or are what all renters pay after housing
benefit (the Netherlands), say so instead. A **Test your city** link carries the country, city, any typed price, solo or
split and the colour of the verdict, never your pay or savings.

Every figure in the answer is tagged **official**, **market** or **estimate**, with its date. The calculator also shows
the payment if the rate rises 2 points after the fixed years. Full detail and the source of each rule:
[the calculator notes](comparability/home.md).

## 5. Known limits, in plain language

- **Pay is mostly all-ages average pay**, not young people's pay. Youth-only series exist for few countries and many
  break in 2020 to 2021.
- **Some countries miss some measures.** China and India have no comparable youth jobless-duration or living-with-parents
  series; China has no rent index. Coverage per measure is in [sources.md](sources.md).
- **Definitions differ.** Where a country measures something differently, it is marked "not comparable" rather than
  forced into line ([definitions by step](comparability/)).
- **US home values are what owners say** their home is worth, not sale prices. US rents include utilities and are what
  current tenants pay, not new-lease asking rents. Several US metro areas changed boundaries between 2019 and 2025.
- **German city prices** come from valuation boards that publish a city-wide figure; many large cities (Munich,
  Frankfurt, Stuttgart and others) publish none and are not offered.
- **India's city price index** (National Housing Bank RESIDEX) needs written permission to reuse, so it is off by
  default; Indian readers type their own price. India's loan-to-value caps are checked against secondary sources only.
- **Spain, Portugal, Canada, Austria, Poland and Sweden** (added 27 Dec 2026): Spanish prices are bank appraisals;
  Canadian prices are owners' estimates from the 2021 census; Swedish prices cover the metro area; Poland and Sweden have
  no city rent; first-time and young-buyer tax reliefs are not modelled in any of them.
- **Rules of thumb are estimates.** Bank affordability limits, closing costs and agent fees are typical values, labelled
  as estimates.
- **Official revisions happen.** A refreshed figure can differ from one you quoted earlier; quote the period shown.

## 6. How to cite and reuse

**Suggested citation**

> Hada, Gaurav (2026). *Starting Out Atlas: The Open Data Atlas of Starting Out*. https://atlas.gauravhada.com
> (accessed *day month year*). Data from the official sources named on each page.

Short credit line for charts and articles:

```
Source: Starting Out Atlas (atlas.gauravhada.com), from official statistics. © 2026 Gaurav Hada, CC BY-NC 4.0.
```

**What you may reuse**

| What | Terms |
|---|---|
| The project's text, charts and compiled datasets | [CC BY-NC 4.0](../LICENSE-CONTENT): free for non-commercial use with credit |
| Program code | [PolyForm Noncommercial 1.0.0](../LICENSE) |
| Source data | Each publisher's own terms ([CREDITS.md](../CREDITS.md)); a few allow non-commercial use only |

Please name the original agency alongside the atlas when you quote a figure, and quote the period it covers. For
commercial use, or to check a figure before publication, open an issue on the
[repository](https://github.com/rav-hada/starting-out-atlas/issues/new/choose). Found a wrong or outdated figure?
Use the **Data error** form there.

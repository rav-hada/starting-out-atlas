# Home-affordability tool: what each number means

The tool asks: can you buy this home? It covers Germany, the United Kingdom, the United States, Switzerland, India,
Spain, Portugal, Canada, Austria, Poland and Sweden. It needs pay, a price, an interest rate and the rules banks apply.
Every sourced figure below is rebuilt by `pipeline/home.py` into `data/clean/home_*.csv` and
`public/data/home-affordability.json`. Checked 24 Dec 2026; sources replaced on 25 Dec 2026 (official open data only);
Spain, Portugal, Canada, Austria, Poland and Sweden added on 27 Dec 2026.

The Netherlands, France and Ireland are not in the tool. Japan is deferred: MLIT Reinfolib requires an API key (HTTP
401), the e-Stat API requires an application ID (`STATUS: 100`), Bank of Japan `IR04` has no housing-loan series, and
JHF Flat 35 terms prohibit reproduction without permission. A country is offered only with a sourced loan rate, price and
lending limit. Single-quarter price and rent snapshots record `period_type="quarter"` and pass their quarter label as
the period baseline rather than blending quarters into a year.

## What the reader enters and gets

- In view: home price, country and city, monthly pay **before tax** and savings. The rest is folded under "Change…":
  monthly saving, a second person's pay, other loans, running costs, loan rate, the UK student loan, and (UK, India) years
  to repay or (Germany) the first-year repayment.
- Three answers: can the bank lend it, is the cash there, what is left to live on each month.
- The most expensive home both tests allow, and up to three nearest cities where the usual home works (straight-line
  distance from GeoNames coordinates).
- The payment if the rate is 2 points higher after the fixed years (India: at once, as its rates float; United States:
  no change, the rate is fixed for the whole loan).
- Each figure behind the answer is tagged **official** (public office or central bank), **market** (company or private body) or
  **estimate** (usual bank rule or our own sum), with its date. A rule's date is when it was last checked.

**Cheaper cities with a typed price.** Each other city shows the typed price multiplied by (that city's typical price ÷ the
chosen city's), so every row speaks of the same kind of home. It is an **estimate**: typical prices can be from different
quarters or years (the page then shows the year), and cities do not price every size alike. Rounded to 1,000 (rupee cities:
10,000), or to three figures for small amounts. Choosing a listed city carries that figure into the price box.

## Pay and take-home pay

**Where the pay box starts.** A grey figure until the reader types; a typed pay always wins and no choice stays selected.

| Country | Starting pay, before tax, a month | Other choice |
|---|---|---|
| US, UK | The chosen city's full-time median, **all ages**, a twelfth of the yearly figure (US Census Bureau; ONS) | National young adults: US 25 to 34 (BLS), UK 22 to 29 (ONS) |
| Germany, Switzerland | National typical pay: Germany 25 to 54 (Federal Employment Agency), Switzerland under 30 (Federal Statistical Office) | None |
| Spain, Sweden | National young-adult pay, ages 25 to 34: Spain mean yearly earnings incl. part-time/part-year (INE `ine_eaes`, 2024: €25,103/yr); Sweden mean full-time salary × 12 (SCB `scb_salary`, 2025: 464,400 SEK/yr) | None |
| Portugal, Canada, Austria, Poland | National full-time equivalent average annual wage, **all ages**, gross (OECD `oecd_wages`, 2025: PRT €25,826, CAN CAD 85,588, AUT €58,754, POL PLN 101,248) | None |
| India | Average salaried job in cities of over a million, all ages (MoSPI) | None |

Each choice names whose pay, which place and which year. City and national figures are different groups of people, so the
two choices are not a young-against-old comparison for one city. Example savings are made up: a year of take-home pay, a
fifth of it put aside each month.

**Take-home pay** is for a single person without children; a second person is taxed on their own.

| Country | How | Left out or limited |
|---|---|---|
| US, Germany, Switzerland | A straight line between pay levels worked from the tax rules for the city ("state/city"), else its state or canton (the first one where a metro area spans two), else the whole country. Above the highest level the last slope goes on; take-home is never above pay. An **estimate** | See `docs/v2/tax.md` |
| United Kingdom | GOV.UK income tax and National Insurance bands. Scottish cities use Scotland's income tax bands with UK National Insurance. The withdrawal of the tax-free allowance above £100,000 is in both sets of bands | Before pension payments |
| India | New-regime bands, standard deduction, tax-free limit, surcharge above Rs 50 lakh with marginal relief, and cess on tax and surcharge ([Income Tax Department](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1); unchanged for tax year 2026-27 per the [Finance Bill 2026 memorandum](https://www.indiabudget.gov.in/doc/memo.pdf)) | Before provident fund payments; salary only |
| Spain | 2026 IRPF general national + regional scales (`MD`, `CT`, `VC`, `AN`, and `PV`/Bizkaia foral) + 6.50% employee social security to €5,101.20/mo + solidarity surcharge (`BOE-A-2026-7296`) | Standard single adult without children; cross-checked with OECD Taxing Wages 2025 within 0.43% |
| Portugal | 2026 IRS brackets (Decreto-Lei n. 212/2026, retroactive to 1 Jan 2026), Art. 68-A solidarity surcharge, Art. 25 deduction, Art. 70 minimum-existence abatement, and 11% uncapped Segurança Social | Standard adult scale; IRS Jovem and receipt-dependent Art. 78-B €250 credit excluded |
| Canada | 2026 federal (Bill C-4) and provincial (`ON`, `BC`, `QC`, `AB`) brackets + CPP/QPP + EI | Single adult without children; Ontario cross-check matches OECD Taxing Wages 2025 within CAD 0.01 |
| Austria | 2026 EStG §33/§67 brackets + employee social insurance (18.07%, or 18.32% in Vienna incl. +0.25% housing contribution `WBF`) | Standard adult without children; 13th/14th salary taxed under §67 |
| Poland | 2026 PIT (12%/32%, PLN 30,000 tax-free) + ZUS employee (~13.71%) + 9% NFZ health contribution | Standard adult aged 26+; under-26 zero-PIT exemption excluded |
| Sweden | 2026 Inkomstskattelag (1999:1229, per Lag 2025:1376): average municipal rate 32.38%, state tax 20% above taxable SEK 643,000, `grundavdrag`, and `jobbskatteavdrag` | Average municipal rate; excludes church, funeral and public-service fees |

**UK student loan.** None by default; Plan 2, Plan 5 or Plan 4 (`home_tax_bands.csv`). Repayment comes out of the first
person's pay only, never a second person's. It lowers take-home pay, so it changes what is left to live on, the verdict
and the ticket. It is not counted as a debt against the 4.5 times pay loan limit.

**India has no official city price in the tool.** No price is invented and no verdict shown until the reader types one.
Before that the page says the dearest home this pay and these savings allow today, under the same rules as the verdict.
State stamp duty and registration rates are from `home_tax_bands.csv` and are marked estimates where the row is. They are
for a man buying a resale home; women pay less in several states, and reduced rates for some new low-priced flats are not
counted.
The cheaper-cities view is hidden. Without a typed rent, buy or rent asks for one.

## Interest rates (`home_rates.csv`)

| Country | What it is | Source | Example |
|---|---|---|---|
| Germany | Average rate on new housing loans to households with the rate fixed for over 10 years, monthly | ECB MIR `M.DE.B.A2C.P.R.A.2250.EUR.N`; same series at the Bundesbank (`BBIM1`, SUD119) as fallback | October 2026: 4.30% (2019 average 1.54%) |
| United States | Average contract rate on new conventional home-purchase loans, all terms, quarterly | US Federal Housing Finance Agency, National Mortgage Database | January to March 2026: 6.00% (2019 average 4.33%) |
| Switzerland | Mean of the rates banks publish for a new mortgage fixed for 10 years, monthly. Posted rates: what a borrower agrees can be lower | Swiss National Bank data portal, cube `zikrepro` | October 2026: 2.09% (2019 average 1.34%) |
| United Kingdom | Quoted rate, fixed for 5 years, by the share of the price borrowed (60, 75, 90, 95%), monthly. The tool picks the step for the reader's deposit | [Bank of England database](https://www.bankofengland.co.uk/boeapps/database/) | November 2026: 5.17% at 75% (2019 average 1.90%), 5.73% at 95% |
| Canada | New loans, fixed 5 years and over, uninsured and insured, monthly | [Bank of Canada](https://www.bankofcanada.ca/rates/banking-and-financial-statistics/) | October 2026: 4.73% uninsured, 4.29% insured |
| Spain, Portugal, Austria, Poland, Sweden | Average rate on new housing loans to households, all fixation periods, monthly | ECB MIR `M.{ES,PT,AT,PL,SE}.B.A2C.A.R.A.2250.{EUR,PLN,SEK}.N` | October 2026: ESP 3.00%, PRT 3.12%, AUT 3.71%, POL 6.01%, SWE 2.86% |
| France, Ireland, Italy, Netherlands | Average rate on new housing loans to households, all fixation periods, monthly | ECB MIR `M.{FR,IE,IT,NL}.B.A2C.A.R.A.2250.EUR.N` | October 2026: FRA 3.23%, IRL 3.43%, ITA 3.70%, NLD 3.99% |
| Japan | None: no official average rate on new home loans is published, so the reader types their bank's rate and the tool gives no answer until then | — | — |
| India | Weighted average rate on new rupee housing loans, scheduled commercial banks (domestic banks only from April 2020 to April 2021), monthly, provisional; housing finance companies are not in it. The table starts in April 2020, so there is no 2019 rate | [RBI "Lending and Deposit Rates of Scheduled Commercial Banks"](https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080), Table 9, Housing | October 2026: 7.72% |

## City prices (`home_prices.csv`)

| Country | What it is | Source | Example |
|---|---|---|---|
| United States | Median value of owned homes, as their owners report it, 30 metro areas; 2019 and 2021 to 2025 (2020 was experimental) | US Census Bureau, American Community Survey 1-year, `B25077` | New York metro, 2025: $691,700 (2019: $482,900) |
| Germany | Mean sale price per square metre of flats sold, 7 cities with Berlin (next row): resales for most, all flats for Cologne and Hamburg. Every figure is one the board prints for the whole city | Official valuation boards: reports of Cologne, Münster and Wuppertal, Hamburg, Brandenburg, Lübeck | Hamburg, 2025: €6,345/m² (2019: €5,310) |
| Germany, Berlin | Arithmetic mean sale price per square metre of all flats sold in the year (package sales left out); no 2019 figure in this table | Gutachterausschuss Berlin, Immobilienmarktbericht (summary page) | 2025: €5,511/m² |
| Switzerland, Zurich | Median sale price per m² of living space, all flats sold on the open market in the year (720 in 2025) | Statistik Stadt Zürich open data, od5157, whole city | 2025: CHF 17,646/m² (2019: 12,622) |
| Switzerland, Geneva | Median sale price per m², open-market flats in the city (380 in 2025); flats with controlled prices left out. The file labels the total row "Canton", but the sheet covers the city's sectors and the count is their sum | OCSTAT T 05.05.1.4.04 | 2025: CHF 13,446/m² (2019: 11,102) |
| United Kingdom | Average price first-time buyers paid, whole home, monthly, 24 cities in Great Britain (no Northern Ireland, so no Belfast) | [HM Land Registry, UK House Price Index](https://www.gov.uk/government/collections/uk-house-price-index-reports), first-time-buyer file | London, October 2026: £458,859 (2019 average £437,632) |
| India | Composite price of flats of all sizes, rupees per sq ft of carpet area, quarterly. **Off by default**: the RESIDEX site asks for written permission, so it is built only with `ENABLE_NHB_RESIDEX=1`. Without it the committed files list the cities with no price | [National Housing Bank RESIDEX](https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024), HPI@Assessment Prices | — |
| Spain | Official appraised value (`valor tasado`) of free-market dwellings per m², quarterly, 6 cities (Madrid, Barcelona, Valencia, Seville, Málaga, Bilbao); **not** deed sale prices | MIVAU `35103500.xls`, Tabla 4 (Ley 37/2007 / RD 1495/2011) | April–June 2026: Madrid €5,418.4/m² (2019 avg €3,255.7) |
| Portugal | Median sale price per m² of family dwellings, rolling 12 months ending quarter, 5 cities (Lisbon, Porto, Braga, Coimbra, Faro) | Statistics Portugal `0012234` (CC BY 4.0) | April–June 2026: Lisbon €5,192/m² (2019-Q4 €3,286) |
| Canada | Median owner-estimated dwelling value, whole home, 5 metro areas (Toronto, Vancouver, Montreal, Calgary, Ottawa); Census 2021 (CHSP rejected: missing QC and 2016-frozen ON assessments) | Statistics Canada Census 2021 `98-10-0256-01` (Open Licence) | 2021: Toronto CAD 980,000; Vancouver CAD 1,050,000 |
| Austria | Median sale price per m² of flat living space, land register, yearly, 3 cities (Vienna, Graz, Linz) | Statistik Austria `SonderauswertungImmobilienDurchschnittspreise.ods` + press PDF Tabelle 2 (CC BY 4.0) | 2025: Vienna €5,212/m² (2019 €4,217) |
| Poland | Mean transaction price per m² on the **secondary (existing-stock) market**, quarterly, 3 cities (Warsaw, Kraków, Wrocław) | National Bank of Poland BaRN `ceny_mieszkan.xlsx` (quoted with credit) | July–September 2026: Warsaw PLN 17,089/m² (2019-Q4 PLN 9,732) |
| Sweden | Median sale price of tenant-owned flats (*bostadsrätter*), whole flat, yearly, 4 metro/county areas (Greater Stockholm, Gothenburg, Malmö; Uppsala county). Excludes association debt and monthly fee | Statistics Sweden `BO0501C/FastprisBRFRegionAr` (CC0) | 2025: Stockholm SEK 3,500,000 (2019 SEK 2,950,000) |
| Netherlands | Average sale price of existing homes, whole home, yearly, 5 cities (Amsterdam, Rotterdam, The Hague, Utrecht, Eindhoven) | Statistics Netherlands StatLine `83625NED` (CC BY 4.0) | 2025: Amsterdam €630,621 |
| France | Median sale price per m² of flats, last 24 months with sales in every city, 6 cities; Marseille is the sales-weighted mean of its arrondissements (**estimate**). The register keeps 5 years, so there is no 2019 | DVF open sales register statistics `stats_dvf.csv` (Licence Ouverte 2.0) | To June 2026: Lyon €4,444/m² |
| Ireland | Rolling 12-month median price paid by first-time buyers, whole home, monthly, 4 cities (Dublin, Cork City, Galway City, Limerick City) | Central Statistics Office Ireland `HPM07` (CC BY 4.0) | October 2026: Dublin €484,821 |
| Italy | Value of all homes sold in the year ÷ their floor area, per m², 8 cities; an **estimate** (the observatory's quoted values times sales, not prices paid) | Revenue Agency property market observatory (OMI), yearly residential report | 2025: Milan €5,461/m² |
| Japan | Median price per m² of pre-owned condominiums sold, quarterly, 9 cities; the newest quarter is provisional and the tool marks it | Ministry of Land, Infrastructure, Transport and Tourism, Real Estate Information Library | April–June 2026: Tokyo ¥1,200,000/m² |

There is no 2019 price for India: the bank's earlier series (base 2017-18) is not linked to the current one.

Not the same measure across countries: the US and UK figures are whole-home prices, the German figures are per square
metre (the tool divides the price typed by it, to say how large a flat that buys). The tool never compares cities across
countries; it starts a person's own calculation.

Limits. Potsdam's published average rests on 287 sales, and it has no 2019 figure: the 2019 report prints a median. The county make-up of the
New York, Chicago, Houston, Washington, Atlanta, Pittsburgh and Nashville metro areas changed between 2019 and 2025.

Gaps: no reusable city-wide price for Chemnitz, Dresden, Erfurt, Frankfurt, Karlsruhe, Leipzig, Munich, Stuttgart or
Wiesbaden. North Rhine-Westphalia's state table `we.csv` was used until 25 December 2026 and dropped: Dortmund's
number of sales is a price in the wrong column, and Düsseldorf, Essen, Duisburg and Bochum leave out many sales. Their
reports print no city-wide mean; Mönchengladbach's is only a drawing. Bonn's and Bielefeld's figures rest on too few sales. Switzerland has Zurich and Geneva only (Basel, Bern and
Lucerne are left out; Lausanne and St. Gallen have no sourced price).

## Home sizes (size columns of `home_prices.csv`, added 27 Dec 2026)

One line under each city price says what that price buys, in its source's own words. Each source describes a different
set of homes, so sizes are never compared across countries. Routes tried: `pipeline/sources/home_sizes.py`.

| Country | What it is | Source | Example |
|---|---|---|---|
| United States | Rooms (kitchen counted) and bedrooms of the middle owner-occupied home, metro area | US Census Bureau, ACS 1-year `B25021`, `B25042` | Atlanta 7.2 rooms, 3 bedrooms, 2025 |
| Canada | Bedrooms of the middle owner household's home, metro area | Statistics Canada, Census 2021 `98-10-0256-01` | 3 bedrooms, 2021 |
| Ireland | Mean floor area of every energy-rated home, and of apartments alone, by county or city; not only first-time buyers' homes | Central Statistics Office Ireland `EBQ03` | Dublin 116 m², apartments 76 m², July–September 2026 |
| Germany, Berlin | Mean living area of flats sold in the year | Berlin valuation board, property market report | 70.92 m², 2025 |
| France | Median floor area of flats sold alone (not in a package of several) | Etalab geo-DVF register of property sales | Lyon 61 m², 2025 |
| United Kingdom | Mean floor area of owner-occupied homes, England only; Wales and Scotland have none | English Housing Survey, Annex Table 1.6 | 108 m², 2025 |
| Netherlands | Floor-area class holding the middle home, all homes, not only those sold | Statistics Netherlands `83704NED` | Amsterdam 50–75 m², 2026 |
| Sweden | Rooms of flats in multi-dwelling buildings, city itself (the price covers the metro region) | Statistics Sweden `BO0104T09` | Stockholm 2 rooms and a kitchen, 2025 |
| Italy | Floor area of all homes sold ÷ their number: every dwelling sold, so the tool says "home", not "flat" | Revenue Agency observatory, yearly residential report | Milan 80.5 m², 2025 |
| Japan | Median floor area of pre-owned condominiums sold in the quarter | Ministry of Land, Infrastructure, Transport and Tourism, Real Estate Information Library | Tokyo 35 m², April–June 2026 |
| Spain, Portugal, Austria, Poland, Switzerland | None found: the tool says so and uses its example size | — | — |

## Rules (`home_rules.csv`)

Each row names where it is set down and whether it is set in law or regulation (`estimate=0`, for example the German
land transfer tax by state and the Reserve Bank's loan-to-value caps) or a typical value (`estimate=1`, for
example 35% of take-home pay for German banks, the US 28% rule of thumb, 3% US closing costs, the 30-year
US loan, the German agent fee of 3.57%). The Swiss 10% own cash and
the repayment to two thirds in 15 years come from the Swiss Bankers Association's minimum requirements; the 5% test
rate, 1% upkeep and one-third limit are bank practice. Transfer taxes for Bern, Basel-Stadt and Lucerne are from the
cantons' laws; Geneva's 3% and Zurich's zero are checked against secondary sources only.
India's loan-to-value caps are checked against secondary sources only
(unverified in the Reserve Bank's current circular). India's 7% for stamp duty and registration is the top of NITI Aayog's 5-7% range (December 2025).

**US property tax and insurance** are per metro area, from the American Community Survey 2025, and count towards the 28%.
They replaced a state-level tax rate and a flat $2,400 insurance. Table `B25103` gives the median property tax owners paid (it stops at $10,000, meaning "or more");
divided by the median home value (`B25077`) it becomes a share of the price. Table `B25141` is not an amount: it counts
homes by yearly insurance cost band, so the middle home with a mortgage is interpolated inside its band, and the figure is
an **estimate**. Example: Chicago, tax 1.9% of the home's value a year, insurance $1,363 a year.

**United Kingdom.** Loan at most 4.5 times yearly pay before tax (Bank of England and FCA, PS19/26: a loan at or above
that counts as high), 10% deposit, 30-year loan (English Housing Survey 2025-26), £1,540 for legal work (a survey and lender fees are not included: no official figure found).
Purchase tax is for a first-time buyer: stamp duty (England, GOV.UK), Land Transaction Tax (Wales, gov.wales, which has
**no first-time-buyer relief**), Land and Buildings Transaction Tax (Scotland, Scottish Budget 2026 to 2027).

**Added wave 1b lending rules and buying costs (27 Dec 2026):**
- **Spain:** Banco de España 35% net-income prudence guideline (estimate), 20% deposit (RD 716/2009 80% LTV), 25-year term (INE average), 1.5% buyer notary/registry/gestoría (Law 5/2019), 0% buyer agent, regional resale ITP (`MD` 6%, `CT` 10%, `VC` 9% from 1 Jun 2026, `AN` 7%, `PV`/Bizkaia 4%; standard rates, under-35 reductions noted only).
- **Portugal:** Banco de Portugal Recommendation n. 1/2026 (effective 1 Aug 2026): **90% LTV max** (10% deposit), **45% DSTI max** (lowered from 50%), **40-year max term for age ≤35 / 35-year max for age >35** (30-year average target). Mainland 2026 standard primary-residence IMT (Lei n. 73-A/2025) + 0.8% acquisition stamp duty + €700 Casa Pronta fee; **IMT Jovem** (≤35 exempt up to €330,539) is noted, not modelled.
- **Canada:** OSFI Guideline B-20 stress test (`max(contract rate + 2%, 5.25%)`), CMHC GDS 39% / TDS 44% gross-income limits, 20% uninsured deposit (insured tiers 5% to CAD 500k, 10% CAD 500k–1.5M since 15 Dec 2024), 25-year standard amortization (30 yr insured FTB/new builds), CAD 1,500 legal/closing estimate, effective non-FTB transfer-tax shares at 2021 Census medians (`ON` Ottawa 1.36%, `ON/Toronto` 3.28%, `BC` 1.81%, `QC` Montreal 1.05%, `AB` 0.20% Land Titles fees).
- **Austria:** KIM-V expired 30 Jun 2025; FMA Circular 02/2025 (`WIK-Rundschreiben`) sets soft-law benchmarks (40% net DSTI, 35-year max term, 90% LTV; tool assumes 20% buyer deposit). Costs: 3.5% GrEStG + 1.1% land registry (temporary exemption expired 30 Jun 2026) + 1.2% mortgage lien + 2.0% notary (est.) + 3.6% buyer agent (3% + 20% VAT).
- **Poland:** KNF Recommendation S (Res. 242/2023): 20% deposit (10% only with extra collateral/insurance), 40% net DSTI estimate, 25-year creditworthiness-test cap. Costs: 2.0% PCC secondary-market tax (first-home exemption since 31 Aug 2023 noted, not applied) + 0.5% notary/registry estimate; inflation target 2.5%.
- **Sweden:** Lag (2026:226) in force 1 Apr 2026 (replacing FI's FFFS 2016:16): **90% LTV max** (10% deposit, raised from 85%), **≥2%/yr linear repayment above 70% LTV** (1% at 50–70%; former extra 1% DTI surcharge repealed), 40% net-income test estimate (no statutory cap), SEK 2,072 tenant-owned flat association fees (transfer 2.5% + pledge 1.0% of price base amount). Freehold house stamp duties (`lagfart` 1.5%, `pantbrev` 2.0%) are stored separately and not charged on flats.

## Loan-rate marks, credit scores, stretched budgets, rent or buy (added 23 Dec 2026)

- **Replaced on 25 Dec 2026.** Single bank offers and rates by credit score are gone: no official figure exists for them.
  SCHUFA's score classes are linked only (Germany), with no rate attached.
- **Stretched.** Germany 35 to 40% of take-home pay, US 28 to 35% of pay before tax. Switzerland and India have one published limit,
  so the page shows no "stretch" there. The UK has one limit on the loan and no stretch either. Swiss banks' test uses the reader's rate when it is above 5%.
- **The loan** is price plus taxes and fees minus all savings, even when they do not cover the deposit; the page then says "not yet" and how much is missing. The verdict on pay uses the loan left once the deposit is saved, so a reader is not told "too much for this pay" for a gap that saving will close.
- **Rent or buy.** Two people start with the same cash and spend the same each month; one buys, one rents and saves the rest. The answer
  is the first year the buyer, after selling, has as much. Prices and rents rise with the central bank's goal, savings earn the rate chosen
  below, upkeep 1%, selling costs per country (UK 2%). Left out: income tax, house fees, moving costs. A second answer with flat prices shows
  how far it depends on the guess.
- **Could not be read:** SBI's and Bank of Baroda's rates by score, myFICO's calculator, the New York Times calculator.

**What the renter's savings earn** (added 25 Dec 2026; expanded 27 Dec 2026). The reader picks one of two rates from
`savings_returns.csv`, each shown with what it is and its date, before tax: a share fund (default) or a savings account.
The fund rates are official assumptions, historical 10-year averages or standards, not guaranteed returns, and are not
alike across countries. India's "fund" is the Employees' Provident Fund rate: mostly bonds, not shares, and the page says
so. For **Spain, Portugal, Austria and Poland**, no national regulator publishes a forward-looking nominal equity
return, so the tool cites ESMA's historical EU27 10-year retail equity UCITS geometric mean after ongoing costs
(2015–2024: **7.6%**). **Canada** cites the 2026 IFP/FP Canada Projection Assumption Guidelines for Canadian equities
(**6.3%** before fees). **Sweden** cites the 2022 Svensk Försäkring / Pensionsmyndigheten standard for global equities
(**6.5%** nominal before fees and tax). Deposit accounts use ECB MIR household term deposits (`ESP` 2.35%, `PRT` 2.00%,
`AUT` 2.60%, `POL` up to 1 yr 2.98%, `SWE` up to 1 yr 1.96%, all Oct 2026) and Bank of Canada 1-yr GIC `V80691339`
(`CAN` 2.45%, Dec 2026).

**US loan rate.** One national average for new conventional home-purchase loans is used for every US city; the page names
the months.

## City rents (`home_rents.csv`, added 23 Dec 2026)

A starting figure the reader types over, not a statistic to compare across countries.

| Country | What it is | Weak point |
|---|---|---|
| United States | Census ACS `B25031`: median gross rent of a 3-bedroom home in the metro area | What all current tenants pay, utilities included, not the asking rent of a new lease |
| Germany | Deutschlandatlas `preis_miet`: asking rent before heating per m², re-letting, unfurnished, 2025 | Listings, not signed leases; data basis BBSR |
| Switzerland | Federal Statistical Office, 2024: average net rent of a 3-room flat, tenant there under two years | The table gives no size: 75 m² is our assumption |
| United Kingdom | ONS Price Index of Private Rents: average private rent of a **two-bedroom** home, shown as it is (not scaled to a typed price). Scotland by rent area (Edinburgh stands on Lothian, Glasgow on Greater Glasgow) | A first-time buyer's home is often bigger, so this is more likely too low than too high; the page says to type the rent of a like home |
| India | No official rent in rupees was found: the reader types one | — |
| Spain | MIVAU SERPAVI `VDP001_01.csv`: median monthly rent on tax returns, `COLECTIVA`/`PRECIO`/`MEDIANA` (2024; Bilbao starts 2024 with no 2019 baseline) | All existing and new leases mixed together; lags to annual 2024 |
| Portugal | Statistics Portugal `0014696`: median rent per m² on **new** lease contracts, rolling 12 months ending quarter (2020-Q1 to 2026-Q2) | No 2019 under the 2026 methodology |
| Canada | Statistics Canada / CMHC `34-10-0133-01`: average monthly rent of a 2-bedroom apartment in the metro area (2019–2026) | Combined Ottawa–Gatineau CMA is lower than the Ontario side alone |
| Austria | Statistik Austria Mikrozensus `Wohnkosten` ODS (`Tabelle_3`): average net rent per m² excl. operating costs (2019–2025, 2021 series break), **Vienna only** | Includes municipal (*Gemeindewohnung*) and co-op housing, so lower than private new leases. Separate official rents for Graz and Linz are not published |
| Poland | No openly reachable machine-readable market rent was found: the reader types one | — |
| Sweden | None: Statistics Sweden publishes rent only per m², and its flat prices give no flat size, so the reader types a rent | Routes kept for later: `BO0406E/BO0406Tab01` (regulated rent per m², CC0) |
| Netherlands | Statistics Netherlands `85950NED`: median net housing cost of renting households (2024) | All landlords; most are social tenants, so below market rents |
| France | Rent map 2025 (ecology ministry, ANIL, Housing and Planning Directorate): modelled rent per m² of a flat | A model of listings, one year only, no 2019 |
| Ireland | Central Statistics Office Ireland `RIQ02`: Residential Tenancies Board average rent of new tenancies, quarterly | Lags: newest quarter October–December 2025 |
| Italy | Revenue Agency observatory open data, table 013: new ordinary long-term leases (ORD_L), yearly rent ÷ floor area ÷ 12 (2019 and 2025) | Genoa's 2019 figure is an outlier in the source (see `pipeline/sources/housing_ita.py`), so its rise since 2019 is likely overstated |
| Japan | Statistics Bureau of Japan, Retail Price Survey, item 3001: average private rent per 3.3 m² ÷ 3.3, monthly | A city average of all private rentals, not new leases; no 2019 baseline read |

The page starts from the mean size of flats sold where the source gives it (Berlin, 71 m² in 2025) or the middle flat
sold in each French city (geo-DVF, 42 to 61 m² in 2025), the average flat sold in each Italian city (Revenue Agency
observatory) and the middle flat sold in each Japanese city (land ministry transaction library), else 75 m² (the other German cities, Switzerland, Spain,
Portugal, Austria, Poland), 600 sq ft inside the walls (India, our choice), the typical home (US, Canada), the typical
first home (UK) or typical flat (Sweden). One line under the price says what it buys, from `pipeline/sources/home_sizes.py`:
rooms and bedrooms of owners' homes (US, Census ACS B25021 and B25042; Canada, bedrooms, Census 2021), the mean floor
area of all energy-rated homes (Ireland, CSO EBQ03, not only first-time buyers'), owners' homes across England (English
Housing Survey Annex Table 1.6, not split for first-time buyers), the floor-area class of the middle home of all homes
(Netherlands, CBS 83704NED) and the rooms of the middle flat in the city itself (Sweden, SCB BO0104T09). Where nothing
official was found the line says so. Cheaper cities compares each city's typical home; a typed price is carried to
other cities by the price per m², so it stays the same home. When the reader types a price, the
rent moves in proportion only where the source scales with size (not UK, Spain, Portugal, Canada or Austria, which
show the stated benchmark rent).

## Routes tested

| Need | Worked | Failed |
|---|---|---|
| German rate | ECB Data Portal CSV; Bundesbank SDMX CSV | — |
| UK rate | Bank of England database CSV | — |
| Canada rate | Bank of Canada Valet CSV | — |
| UK prices and rents | Land Registry monthly file; ONS rents workbook | — |
| UK and Scottish tax | gov.uk content API; gov.wales page; Scottish Budget on gov.scot | revenue.scot (429 to scripts) |
| Take-home pay | Each country's tax law and the Swiss federal calculator | OECD Taxing Wages (three pay levels only) |
| US property tax and insurance | Census bulk table files, no key | Census API (needs a key) |
| City coordinates | GeoNames `cities15000` | — |
| US rate | FHFA National Mortgage Database, quarterly | HUD FHA snapshot (insured loans only); CFPB/FFIEC HMDA; Freddie Mac (private terms; the copy on FRED keeps them) |
| India rate | RBI spreadsheet saved by hand in `data/manual/`; replace it monthly | The same spreadsheet by script (browser check); SBI rate page (table rendered in the browser) |
| Swiss rate | Swiss National Bank `zikrepro` CSV | — |
| Swiss prices | Zurich open data CSV; OCSTAT workbook (a file-type check keeps the last good figures) | Federal Statistical Office (index only); Basel-Stadt open data (no city total); private reports and listing portals (not reusable) |
| US prices, rents, pay | Census bulk table files, no key | HUD Fair Market Rents (page blocks scripts); FHFA metro index (no dollar level) |
| German prices | Valuation boards' open data and reports; Berlin report PDF | GREIX (no open licence); Destatis and BBSR (land prices, no flat prices) |
| German rents | Deutschlandatlas data file | Zensus 2022 (existing leases); private portals |
| India prices | RESIDEX (switched off by default), the address its "Export Excel" button calls. The export saved by hand on 23 Dec 2026 gives the same figure for all 50 cities | The Oct-Dec 2019 booklet (index only, no rupees); dataful.in (index only) |

For the wave 1b routes tested across Spain, Portugal, Canada, Austria, Poland, Sweden and deferred Japan (27 Dec 2026),
including exact HTTP codes and rejected alternatives, see [docs/sources.md](../sources.md#home-affordability-wave-1b-routes-tested-27-dec-2026).

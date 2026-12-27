# Home-affordability tool: what each number means

The tool asks: can you buy this home? It covers Germany, the United Kingdom, the United States, Switzerland and
India. It needs pay, a price, an interest rate and the rules banks apply. Every sourced figure below is rebuilt by
`pipeline/home.py` into `data/clean/home_*.csv` and `public/data/home-affordability.json`. Checked 24 Dec 2026; sources replaced on 25 Dec 2026 (official open data only).

Canada's loan rates are collected, but Canada is not offered: there is no sourced city price. A country is offered only
with a sourced loan rate, price and lending limit. The Netherlands is not in the tool.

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
| Canada (collected, not shown) | New loans, fixed 5 years and over, uninsured and insured, monthly | [Bank of Canada](https://www.bankofcanada.ca/rates/banking-and-financial-statistics/) | October 2026: 4.73% uninsured |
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

**What the renter's savings earn** (added 25 Dec 2026). The reader picks one of two rates from `savings_returns.csv`, each
shown with what it is and its date, before tax: a share fund (default) or a savings account. The fund rates are official
assumptions or forecasts, not measured returns, and are not alike across countries. India's "fund" is the Employees'
Provident Fund rate: mostly bonds, not shares, and the page says so.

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

The page starts from 75 m² (Germany, Switzerland), 600 sq ft inside the walls (India, our choice), the typical home (US)
or the typical first home (UK). When the reader types a price, the rent moves in proportion
(not in the United Kingdom, whose rent is for a stated size).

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

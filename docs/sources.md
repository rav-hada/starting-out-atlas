# Sources

## Comparing countries
Each step file has two parts. `series` is national detail for the reader countries (mainly the US). `comparison` puts every country on one reference definition, from `data/clean/comparable_<step>.csv`, which `pipeline/harmonise/<step>.py` builds. Every row there records the national definition, the adjustment made, and a `comparable` flag. The definitions, the country-by-country notes and the routes tested are in:

| Step | Lead measure | Notes |
|---|---|---|
| Getting a job | People aged 15–24 looking for work, plus the same count at 25–34, with a 2019 = 100 index | `docs/comparability/step1_job.md` |
| Getting a real job | Graduates aged 25–34 per 100 in jobs that do not need a degree (ISCO 4–9) | `docs/comparability/step2_real_job.md` |
| Getting paid | Real pay, 2019 = 100 (pay index ÷ CPI index); home price and rent against pay | `docs/comparability/step3_paid.md` |
| Getting a life | Adults aged 25–34 per 100 living with their parents | `docs/comparability/step4_life.md` |

Coverage of the lead measures, latest year, of 18 economies: getting a job 16 (no youth duration series for China or India); getting a real job 16 (none for China or India; Japan and Canada are flagged not comparable); getting paid 18 on real pay and home price to pay, 16 on rent to pay (none for China; India's CPI housing is not a rent index); getting a life 16 (none for China or India; the UK is flagged not comparable).

**Now against before:** `compared` sets each country's latest figure against 2019, or the nearest earlier year from 2010. It lists every survey change after that year (`breaks_since_baseline`) and gives plain `caveats`: a survey change inside the window, no figure after 2019, a latest figure from 2020, or more than 8 years between the two figures. `trend_reliable` is true only when none of these apply. Many EU figures carry the 2021 EU labour force survey redesign, and the US carries the 2020 and 2025 survey changes.

The rest of this page covers the national series.

Every series the pipeline uses: where it comes from, the exact dataset, which countries it covers, how often it changes, and which routes were tested. All routes need no key. Checked on 21 Dec 2026.

Rebuild: `python3 pipeline/build.py` (downloads into `data/raw/`), or `--offline` to rebuild from what is already saved. Code for each source is in `pipeline/sources/<name>.py`.

## Home-affordability tool

"Can I buy?" covers all 18 countries, each in its own currency (27 Dec 2026). City prices: Germany, the United Kingdom,
the United States, Switzerland, India (with `ENABLE_NHB_RESIDEX`), Spain, Portugal, Canada, Austria, Poland, Sweden,
the Netherlands, France and Ireland. Every other country (Italy, Brazil, China, Japan) opens as the whole country: the
reader types a price, and the verdict uses that country's pay, tax, loan rate and rules (`pipeline/own_currency.py`).
Japan has no official home-loan rate that may be reproduced, so the reader types the rate too.
What the home behind each price is like (size, rooms or bedrooms) comes from one source per country, named with the
homes it describes in `pipeline/sources/home_sizes.py` (routes tried there) and `docs/comparability/home.md`.
Only official statistics, central banks, public registers and open data are used (27 Dec 2026). Licences, one entry per
source: `data/manual/source_licences.json`. Definitions, examples and routes tested: `docs/comparability/home.md`.

| Series | Source and dataset | Clean table | Coverage | Refresh |
|---|---|---|---|---|
| New home-loan rate | ECB MIR `M.{DE,ES,PT,AT,PL,SE}.B.A2C.{P,A}.R.A.2250.{EUR,PLN,SEK}.N` (DEU, ESP, PRT, AUT, POL, SWE; Bundesbank fallback for DEU); US Federal Housing Finance Agency, National Mortgage Database, conventional home-purchase loans, quarterly (USA); Swiss National Bank `zikrepro`, 10-year fixed (CHE); Reserve Bank of India, Table 9, Housing (IND); Bank of England quoted 5-year fix, loan up to 75% (GBR); Bank of Canada uninsured, fixed 5 years and over (CAN) | `home_rates.csv` | 2019-01 to latest month; IND from 2020-04 | Monthly; IND when a new file is saved in `data/manual/` |
| Rate by size of deposit | Bank of England `IUMZO27`, `IUMBV42`, `IUMZO28`, `IUM5WTL` (loan 60, 75, 90, 95% of price); Bank of Canada `V122667780` insured and `V122667786` uninsured, group `A4_RATES_MORTGAGES` | `home_rate_steps.csv` | GBR, CAN from 2019-01 | Monthly |
| Big-city home prices | US Census Bureau, ACS 1-year `B25077` median home value, 30 metro areas (USA); official valuation boards, EUR per m² (DEU: 13 cities); Zurich open data od5157 and Geneva OCSTAT T 05.05.1.4.04 (CHE); National Housing Bank RESIDEX, ₹ per sq ft of carpet area (IND, only with `ENABLE_NHB_RESIDEX=1`; off in committed files); HM Land Registry, UK House Price Index, first-time buyers, 24 cities (GBR); MIVAU `35103500.xls` Tabla 4 appraised value, EUR per m², 6 cities (ESP); Statistics Portugal `0012234` median sales, EUR per m², 5 cities (PRT, CC BY 4.0); Statistics Canada Census 2021 `98-10-0256-01` owner-estimated median value, CAD, 5 metro areas (CAN); Statistik Austria `SonderauswertungImmobilienDurchschnittspreise.ods` + press PDF Tabelle 2, EUR per m², 3 cities (AUT, CC BY 4.0); National Bank of Poland BaRN `ceny_mieszkan.xlsx` secondary-market mean transaction price, PLN per m², 3 cities (POL, quoted with credit); Statistics Sweden `BO0501C/FastprisBRFRegionAr` median tenant-owned flat price, SEK, 4 metro/county areas (SWE, CC0) | `home_prices.csv` | 2019 to latest year, month or quarter; USA without 2020; CAN 2021 census | Yearly (USA, DEU, CHE, AUT, SWE), monthly (GBR), quarterly (IND, ESP, PRT, POL), five-yearly (CAN) |
| City rents, a starting figure | ACS `B25031` median gross rent of a 3-bedroom home (USA); Deutschlandatlas `preis_miet`, asking rents (DEU); Federal Statistical Office T 09.03.03.67, tenants of under two years (CHE); ONS Price Index of Private Rents (GBR, 24 cities); MIVAU SERPAVI `VDP001_01.csv` median of all tax-declared leases, 6 cities (ESP); Statistics Portugal `0014696` median new-lease rent per m², 5 cities (PRT, CC BY 4.0); Statistics Canada / CMHC `34-10-0133-01` average 2-bedroom apartment rent, 5 metro areas (CAN); Statistik Austria Mikrozensus `ergebnisse_im_ueberblick_wohnkosten_Mikrozensus.ods` Tabelle_3 net rent per m², Vienna only (AUT, CC BY 4.0; Graz and Linz omitted). No official rent found in machine-readable form for IND or POL; Sweden's rents are per m² only and its flat prices give no size, so the reader types a rent (SWE) | `home_rents.csv` | USA 2019, 2021–2025; GBR monthly; ESP 2019–2024 (Bilbao 2024); PRT 2020-Q1–2026-Q2; CAN 2019–2026; AUT 2019–2025 | Yearly; GBR monthly; PRT quarterly |
| Pay by age | ONS ASHE table 6, 22–29 (GBR); BLS Current Population Survey, 25–34 (USA); Federal Employment Agency, 25–54 (DEU); Swiss Earnings Structure Survey, under 30 (CHE); INE Annual Wage Structure Survey, 25–34 (ESP); Statistics Sweden, 25–34 (SWE); OECD full-time equivalent average annual wage, all ages (PRT, CAN, AUT, POL); Japan BSWS, CBS | `youth_pay_annual.csv`, `home_pay.csv` | 2019 to latest year (ESP 2024; PRT, CAN, AUT, POL, SWE 2025; India: cities over a million, all ages) | Yearly |
| City pay | ACS `B24021`, full-time, year-round workers, all ages (USA); ONS ASHE table 8, full-time, by place of residence (GBR) | `home_pay.csv` | 30 US metros, 24 British cities, 2019 and the latest year | Yearly |
| Savings returns | Central banks (ECB MIR deposit series for DEU, ESP, PRT, AUT, POL, SWE; BoE, SNB, RBI, BoC `V80691339`) and the US deposit insurer (accounts); finance ministry, regulators, ESMA Costs and Performance 2025, IFP/FP Canada 2026, Svensk Försäkring 2022, and forecasters (long-run fund assumptions, read by hand) | `savings_returns.csv` | DEU, GBR, USA, CHE, IND, ESP, PRT, CAN, AUT, POL, SWE | Accounts monthly (CAN weekly); assumptions yearly |
| India buying costs and cities | State registration departments (stamp duty, registration fee; many rates are estimates); city list with GeoNames coordinates | `india_stamp_duty.csv`, `home_cities.csv` | 50 cities and their states | When a state changes them |
| Pay before and after tax | Calculated from each country's 2026 tax law (DEU, USA, ESP incl. Bizkaia foral, PRT DL 212/2026, CAN federal + ON/BC/QC/AB, AUT incl. Vienna housing fee, POL age 26+, SWE Lag 2025:1376) and the Swiss federal tax calculator (CHE), single person without children | `home_take_home.csv` | DEU, USA, ESP, CAN, AUT with regions/states/cities; CHE with Zurich and Geneva; PRT, POL, SWE national | Each tax year |
| Income tax, National Insurance, purchase tax | GOV.UK (income tax, National Insurance, stamp duty), gov.wales (Land Transaction Tax), Scottish Budget 2026 to 2027 (LBTT), Scottish income tax and student loan repayment; Income Tax Department of India, new regime 2025-26 (read by a person, in `pipeline/sources/india_tax.py`) | `home_tax_bands.csv` | GBR, IND | Each tax year; India by hand |
| US property tax and home insurance | US Census Bureau, ACS 1-year table files `B25103`, `B25077`, `B25141` | `home_us_costs.csv` | USA, 30 metros, 2025. Insurance is an estimate; property tax stops at $10,000 ("or more") | Yearly (`YEAR` in `census_homes.py`) |
| City coordinates | GeoNames `cities15000` (CC BY 4.0) | `home_places.csv` | Every city of the tool | Downloaded once; delete the saved file to refresh |
| Lending rules and buying costs | Named per row in `pipeline/home.py` and `pipeline/sources/housing_*.py` | `home_rules.csv` | DEU, GBR, USA, IND, CHE, ESP, PRT, CAN, AUT, POL, SWE; NLD, FRA, IRL and a labelled assumption for the rest (`pipeline/own_currency.py`) | When a law or guideline changes |
| Own-currency countries: loan rate | ECB MIR `M.{CC}.B.A2C.A.R.A.2250.{currency}.N` new home loans to households, all fixation periods (FRA, IRL, ITA, NLD); Banco Central do Brasil SGS (BRA, without the TR or IPCA indexation); People's Bank of China monetary policy report (CHN); none for JPN | `home_rates.csv` | Latest month or quarter | Monthly |
| Own-currency countries: pay and take-home | OECD Taxing Wages 2025, gross and net at 50% to 250% of the average wage, single, no children (FRA, IRL, ITA, JPN, NLD; CC BY 4.0); computed from the 2026 law for BRA (INSS, IRPF, Lei 15.270) and CHN (social contributions, individual income tax), labelled estimates. Pay: OECD average wage, all ages, unless a young-adult series exists; IBGE SIDRA 5437, 25–39 (BRA); NBS urban non-private units (CHN) | `home_take_home.csv`, `home_pay.csv` | 2025 or newest | Yearly |
| Netherlands city prices and rents | CBS StatLine 83625NED average sale price by municipality (Amsterdam, Rotterdam, The Hague, Utrecht, Eindhoven); 85950NED median net housing cost of renting households (all landlords, most are social tenants), CC BY 4.0 | `home_prices.csv`, `home_rents.csv` | 2019 to 2025 | Yearly |
| France city prices and rents | DVF open sales register statistics (`stats_dvf.csv`, Licence Ouverte 2.0): median apartment € per m², last 24 months with data in every city; Marseille is the sales-weighted mean of its arrondissements (estimate). Carte des loyers 2025 (ecology ministry, ANIL, DHUP), modelled rent € per m² of a flat | `home_prices.csv`, `home_rents.csv` | Prices 2021 to 2026 (DVF keeps 5 years, so no 2019); rents 2025 | Twice a year; rent map yearly |
| Ireland city prices and rents | CSO HPM07, rolling 12-month median price paid by first-time buyers (Dublin, Cork City, Galway City, Limerick City); CSO RIQ02, Residential Tenancies Board average rent of new tenancies, CC BY 4.0. RIQ02 lags: newest quarter Oct–Dec 2025 in Dec 2026 | `home_prices.csv`, `home_rents.csv` | 2019 to latest month or quarter | Monthly; rents quarterly |
| Italy city prices and rents | Revenue Agency property market observatory (Agenzia delle Entrate, OMI): yearly residential report (Rapporto Immobiliare, with the Italian Banking Association), value of homes sold ÷ their floor area, EUR per m², 8 cities, an **estimate** (the observatory's quoted values times sales, not prices paid); open-data catalogue table 013, new ordinary long-term leases (ORD_L), yearly rent ÷ floor area ÷ 12, CC BY 4.0 | `home_prices.csv`, `home_rents.csv` | 2019 and 2025 | Yearly (report in May) |
| Japan city prices and rents | Ministry of Land, Infrastructure, Transport and Tourism, Real Estate Information Library: median price per m² of pre-owned condominiums sold, 9 cities, quarterly; newest quarter marked provisional (Public Data License 1.0). Statistics Bureau of Japan, Retail Price Survey, item 3001 private rent per 3.3 m², ÷ 3.3 (e-Stat terms). No average loan rate is published: the reader types one | `home_prices.csv`, `home_rents.csv` | Prices 2019 and the newest four quarters; rents newest month | Quarterly; rents monthly |
| Size of the home behind each city price | US Census Bureau ACS `B25021`, `B25042` (USA, owner homes' rooms and bedrooms); Statistics Canada Census 2021 `98-10-0256-01` (CAN, owner homes' bedrooms); Central Statistics Office Ireland `EBQ03` (IRL, mean floor area of energy-rated homes, and of apartments); Berlin valuation board report (DEU Berlin, flats sold); Etalab geo-DVF (FRA, median flat sold); English Housing Survey Annex Table 1.6 (GBR, England's owner homes); Statistics Netherlands `83704NED` (NLD, floor-area class of all homes); Statistics Sweden `BO0104T09` (SWE, rooms of flats); the Italian observatory report (ITA, homes sold); the Japanese ministry library (JPN, median condominium sold). None found for ESP, PRT, AUT, POL, CHE: the tool says so | `home_prices.csv` (size columns) | Each city's newest price | With each source |

**Limits of the US and German figures.**
- The US rate is for conventional loans, published by quarter and 6 to 9 months old.
  closing, so it lags. It is not a 30-year-only market average.
- ACS home values are what owners say their homes are worth, not sale prices. The 3-bedroom gross rent is what all
  current tenants pay, utilities included, not the asking rent of a new lease.
- The county make-up of the New York, Chicago, Houston, Washington, Atlanta, Pittsburgh and Nashville metro areas
  changed between 2019 and 2025, so their change is not like for like.
- German averages are resales for most cities and all flats sold for Cologne and Hamburg. Every figure is
  one the board prints for the whole city. Potsdam's rests on 287 sales.

## Step 1 — Getting a job

| Series | Source and dataset | Clean table | Coverage | Refresh |
|---|---|---|---|---|
| Young people (15–24) jobless 12 months or more | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A`, classif2 `DUR_AGGREGATE_MGE12` | `long_jobless.csv` | USA, CAN, DEU, FRA, ITA, CHE 2000–2025; GBR 2000–2025 (no 2004); BRA 2016–2025; JPN 2002–2017 with no 2011 (left out of the step file: ends before 2019). No series for CHN or IND. | Yearly, ILO updates through the year |
| Young people (15–24) jobless, any duration | ILOSTAT `UNE_TUNE_SEX_AGE_NB_A` (head count); World Bank `SL.UEM.1524.ZS` and `SL.UEM.TOTL.ZS` (rates, kept in the table, not shown) | `jobless.csv` | Rates: all 18 countries, to 2025. Head counts: USA, CAN, DEU, JPN, FRA, ITA, CHE 2000–2025; GBR 2000–2025 (no 2004); BRA 2012–2025; IND 2018–2025; none for CHN | Yearly |
| Young people (15–24) not in work, education or training | Eurostat `edat_lfse_20` (DEU, FRA, ITA, CHE); ILOSTAT `EIP_NEET_SEX_NB_A` (others, head count); World Bank `SL.UEM.NEET.ZS` (share) | `neet.csv` | USA, CAN, DEU, FRA, ITA, CHE 2000–2025; GBR 2000–2025 (no 2004); BRA 2012–2025; IND 2018–2025; JPN 2009–2019; CHN 2000 only (dropped from the step file) | Yearly |
| United Kingdom, every job count in the step file (26 Dec 2026) | ONS Labour Force Survey, not seasonally adjusted: [A05](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa), [UNEM01](https://www.ons.gov.uk/employmentandlabourmarket/peoplenotinwork/unemployment/datasets/unemploymentbyageanddurationnotseasonallyadjustedunem01nsa), [NEET table 1](https://www.ons.gov.uk/employmentandlabourmarket/peoplenotinwork/unemployment/datasets/youngpeoplenotineducationemploymentortrainingneettable1); mid-year population aged 15 from [Nomis](https://www.nomisweb.co.uk/) `NM_2002_1`. Replaces ILOSTAT, whose 2026 UK figures do not match the ONS | `comparable_step1_job.csv` (source `ons_lfs`) | GBR 2000 to the newest quarter; NEET from 2002 | Quarterly |
| Job seekers for every 100 job openings (all ages) | ILOSTAT `UNE_TUNE_SEX_AGE_NB_A` ages 15+ (United Kingdom: ONS table A05, ages 16+) over openings from BLS JOLTS `JTS000000000000000JOL` (USA), Statistics Canada 14-10-0441-01 (CAN), ONS AP2Y (GBR), Eurostat `jvs_q_r21` (European countries); Japan from the MHLW openings-to-applicants ratio, e-Stat 00450222 table 1 | `comparable_step1_job.csv` | No count for CHN, IND, ITA, BRA; France and Japan are flagged as measured differently. Notes and routes: `docs/comparability/step1_job.md` | Monthly or quarterly |

**Newest quarter:** these rows are carried on with the quarterly or monthly set of the same source (`docs/comparability/step1_job.md`, "Up to the newest quarter").
**Ages:** ILOSTAT labels these 15–24, but the US survey starts at 16 (ILO note C6:1058); the step files say 16 to 24 for the US.
**Breaks in series:** the ILO flags a survey change for the US in 2020 and 2025 (`obs_status` B). The pipeline keeps the flag (`break_in_series` in `long_jobless.csv`) and writes it as a note on that year in the step file, so the 2019→2025 headline carries the caveat. Series that end before 2019 (Japan jobless over a year, China NEET) are left out of the step files.

**One survey per country:** ILOSTAT often has several surveys for one country. The pipeline keeps the survey with the most observations and records it in `long_jobless.csv` (`ilo_source`): USA `BA:453` (Current Population Survey), CAN `BA:147` (Labour Force Survey), DEU `BA:2242`, FRA `BA:148`, ITA `BA:2238`, CHE `BA:253`, GBR `BA:666` (in these clean tables only), JPN `BA:259`, BRA `BX:6355`.

## Step 2 — Getting a real job

| Series | Source and dataset | Clean table | Coverage | Refresh |
|---|---|---|---|---|
| Recent graduates (22–27) per 100 in a job that does not need a degree; same for all graduates (22–65) | NY Fed `college-labor-underemployment-data.csv` | `grads_us_monthly.csv` | USA, monthly Jan 1990–Sep 2026 | Quarterly (Feb, May, Aug, Nov) |
| Recent graduates per 100 jobless; young workers; all workers | NY Fed `college-labor-unemployment-data.csv` | `grads_us_monthly.csv` | USA, monthly Jan 1990–Sep 2026 | Quarterly |
| Degree holders per 100 in a job that needs high school or less (overqualification, skill levels C and D) | Statistics Canada table 98-10-0650-01, by age 25–29, 25–34, 25–64 | `overqualification_ca.csv` | CAN, census years 2011, 2016, 2021 | Every five years (census) |

NY Fed rates are already 12-month moving averages, so the step file takes each year's December value (the calendar-year average) and, for a part year, its latest month with a note ("12 months to September 2026"). They are not averaged a second time.

## Step 3 — Getting paid

| Series | Source and dataset | Clean table | Coverage | Refresh |
|---|---|---|---|---|
| Cents a young worker (15–24; 16–24 in the US) earns an hour for every 1.00 an older worker (25+) earns | ILOSTAT `EAR_EHRA_SEX_AGE_NB_A` (mean hourly earnings) | `pay.csv` | USA, CAN, GBR, FRA, IND, ITA, BRA, CHE | Yearly |
| Same, under 30 vs all, Germany only | Eurostat Structure of Earnings Survey `earn_ses10_28`, `earn_ses14_28`, `earn_ses18_28`, `earn_ses22_28` | `pay.csv` | DEU 2010, 2014, 2018, 2022 (ILOSTAT has no German pay by age). Yearly pay, under 30 against all workers: labelled separately, not comparable with the hourly figures | Every four years |
| Median pay of a recent graduate, constant dollars | NY Fed `college-labor-wages-data.csv` | `grad_wages_us.csv` | USA 1990–2025 | Yearly (February) |
| Typical asking rent | US Census Bureau, Housing Vacancy Survey, Table 11A: median asking rent of vacant homes for rent | `rent.csv` | USA, quarterly from 2015. Vacant units only; no October 2025 collection | Quarterly |
| Average asking and paid rent, 1-bedroom apartment, all census metropolitan areas | Statistics Canada table 46-10-0092-01 (experimental) | `rent.csv` | CAN, quarterly 2019 Q1–2026 Q3; yearly averages need four quarters, otherwise noted | Quarterly |
| Rent as cents of each dollar of recent-graduate pay (**estimate**) | Derived: HVS asking rent, yearly, × 12, moved into the wage table's dollars with BLS CPI-U `CUUR0000SA0`, divided by the NY Fed median | `rent_share_us.csv`, `us_cpi.csv` | USA 2015–2025 | Yearly |
| Rent index, 2019 = 100 | BLS `CUUR0000SEHA` (USA); StatCan CPI rent v41691052 (CAN); ONS D7CE (GBR); OECD CP041 (DEU, FRA, ITA, CHE, AUT, NLD, ESP, PRT, SWE, POL); Eurostat `prc_hicp_ainr` CP041 (IRL); Japan CPI 家賃; IBGE IPCA aluguel (BRA); MOSPI CPI Housing Urban (IND) | `comparable_step3_paid.csv` | 17 economies (India not comparable); China: no comparable data | Monthly / yearly |
| Nominal pay index, 2019 = 100 | ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` at 25–34 (CAN, IND, BRA; India marked not comparable, and ending in 2024 because the 2025 survey is not linked); ONS ASHE 22–29 (GBR), BLS 25–34 (USA), BSWS 25–34 (JPN), Statistics Sweden 25–34 (SWE); OECD `DSD_EARNINGS@AV_AN_WAGE`, national currency, current prices (DEU, FRA, ITA, CHE, IRL, AUT, NLD, ESP, PRT, POL); NBS yearly wage releases, urban non-private units (CHN) | `comparable_step3_paid.csv` | All 18 economies, 2019–2025 (India to 2024) | Yearly |
| New home-loan rate, loan payment and payment against pay (2019 = 100) | ECB MIR, Bank of England, FHFA, Bank of Canada, Swiss National Bank, Banco Central do Brasil, People's Bank of China (read by hand) | `mortgage_rates.csv`, `comparable_step3_paid.csv` | Countries with a 2019 rate (not Japan or India); payment is an **estimate**: a 25-year loan on the house-price index | Monthly to quarterly |
| Second official count of pay after prices | One national office per country, read by hand from the linked pages | `pay_checks.csv` (`data/manual/price_checks.json`) | All 18, 2019 to 2025; India salaried men 2017-18 to 2023-24, from the Economic Survey. Seven added countries: Eurostat `lc_lci_r2_a` | Once a year, by hand |
| How inflation is made | National offices; IMF Article IV reports, "Prices" mark in the Data Adequacy Assessment | `inflation_methods.csv` (same file) | All 18, reports of Nov 2025 to Sep 2026 | Once a year, by hand |
| What inflation counts and leaves out | National statistics offices: method papers, handbooks, questions and answers; each fact with its sentence and link | `inflation_counts.csv` (`data/manual/price_checks.json`) | All 18. Not found: home-loan interest for Italy and China | Once a year, by hand |
| CPI index, 2019 = 100 | National monthly CPI: OECD `DSD_PRICES`; BLS `CUUR0000SA0` (USA); MoSPI base 2024 (IND); Statistics Austria and GUS for 2026 (AUT, POL) | `comparable_step3_paid.csv` | All 18 economies, 2019 to the newest quarter; USA to 2025 | Monthly |
| House-price index, 2019 = 100 | BIS WS_SPP selected residential property prices, nominal (API; bulk zip of the same dataset when the API fails) | `comparable_step3_paid.csv` | All 18 economies | Quarterly |
| Youth pay index, 2019 = 100 | ILOSTAT median hourly pay `EAR_EHRM_SEX_AGE_NB_A` at 15–24 where 2019 exists; Japan BSWS; Germany has no 2019 figure | `comparable_step3_paid.csv` | Not China; UK and Germany lack a 2019 youth-pay year | Yearly |
| Long view on Buying: home price against average pay since 1995 | BIS WS_SPP selected residential property prices from 1995 (API; bulk zip when it fails) and OECD `DSD_EARNINGS@AV_AN_WAGE` from 1995, national currency, current prices | `home_long_view.csv` | 14 economies from 1995; China, India, Brazil and Poland start later (`docs/comparability/long_view.md`) | Quarterly / yearly |
| Consumer prices (kept for real-pay calculations) | World Bank `FP.CPI.TOTL` | `cpi.csv` | All 18 countries; USA ends 2024 | Yearly |

The NY Fed wage file has no unit column. The pipeline reads its values as constant dollars of the latest year (2025). This is inferred, not confirmed: it is the only reading under which the derived rent share matches the 36 and 37 cents recorded in the project's decision log. Unverified against an NY Fed methods note. The World Bank CPI has no 2025 value for the USA, which is why BLS CPI-U is used for this one calculation. BLS did not collect October 2025 prices (federal shutdown); the pipeline uses the BLS published annual average for 2025.

## Step 4 — Getting a life

| Series | Source and dataset | Clean table | Coverage | Refresh |
|---|---|---|---|---|
| Adults 25–34 living with their parents (head count and per 100) | US Census Bureau Table AD-1 (`ad1.xls`, CPS ASEC), "child of householder" | `living_with_parents.csv` | USA 1960, 1970, 1980, 1983–2026 | Yearly (November) |
| Same | Statistics Canada table 98-10-0134-01, "children in census families", ages 25–34 | `living_with_parents.csv` | CAN 2011, 2016, 2021 | Every five years (census) |
| Same (**estimate** for the head count) | Eurostat `ilc_lvps08` (share, ages 25–34) × Eurostat `demo_pjangroup` (population 25–29 plus 30–34 on 1 January) | `living_with_parents.csv` | DEU, FRA, ITA 2004/2005–2025 | Yearly |

Eurostat flags breaks in `ilc_lvps08` (status `b`, for example Germany 2020, when the survey changed); AD-1 flags 2025 and 2026 (`t`, new population controls). Both are carried into `living_with_parents.csv` (`break_in_series`) and the step file notes. AD-1 repeats a year when it is revised (2021r, then 2021); the pipeline keeps the revised row. AD-1 counts students in dormitories as living at home. Statistics Canada's "children in census families" also counts a person living with one parent.

## Newest quarters (tested 26 Dec 2026)

| Series | Route used | Also tried | Result |
|---|---|---|---|
| Consumer prices and rents, monthly | OECD `DSD_PRICES` (two dataflows), national offices, Eurostat `prc_hicp_minr` | World Bank yearly | Newest months to October or November 2026. |
| Wages per hour, quarterly | Eurostat `lc_lci_r2_q` | OECD yearly pay | To 2026-Q3. |
| Germany wage index, quarterly | Destatis report `.xlsx`, linked from the topic page | GENESIS `rest/2020` and web service (401 without an account) | To 2026-Q3. |
| Japan monthly pay after prices | e-Stat CSV, statInfId 000032189777 | Typed yearly figure | To 2026-Q3. |
| Second pay counts | FRED `CES0500000003`, Statistics Canada 14-10-0203, ONS KAB9, IBGE SIDRA 6390 | Typed press figures | Work by address. |
| Switzerland quarterly pay | Yearly OECD wage kept | [FSO quarterly estimate of nominal wages](https://dam-api.bfs.admin.ch/hub/api/dam/assets/37022934/master) | Year-on-year changes only, each for the year so far; 2020-Q1 and Q2 and several later quarters left blank. No quarterly series from 2019. |
| Pay at 25 to 34, quarterly | BLS (USA) | Statistics Canada 14-10-0063 (ages 25 to 54 only), IBGE quarterly tables (no 25 to 34) | Only the USA publishes it. |

The newest period of every series is in [freshness-table.md](v2/freshness-table.md). The yearly US Census, US and
Canadian survey files find a new year by themselves.

## Keeping the data current

The scheduled refresh (`.github/workflows/refresh-data.yml`, every Monday) re-downloads every source
that publishes through an API or a fixed link, and the UK young-adults workbook, whose link it reads from
the ONS dataset page. It cannot discover a new year of the large survey microdata files, which are
listed by year in the code. Once a year, after each release, add the new year by hand (also India's tax bands in `pipeline/sources/india_tax.py`):

| Source | Where the years are listed | Usually published |
|---|---|---|
| Brazil PNAD Contínua | `pipeline/sources/pnadc.py`, `YEARS` | May |
| Japan e-Stat tables | `pipeline/sources/estat_jp.py`, `estat_census.py` (table ids) | survey years only |
| Censuses (Brazil, Japan) | `pipeline/sources/ibge_census.py`, `estat_census.py` | once a decade or five years |

Every change arrives as a pull request. A large move or a country dropping out marks it "needs review"; a
failed source or a failed run opens a GitHub issue (limits and steps: [how the refresh behaves](development.md#how-the-refresh-behaves)).

## Routes tested

| Source | Route used | Other routes tested | Result |
|---|---|---|---|
| ILOSTAT | `rplumber.ilo.org/data/indicator/?id=…&format=.csv` with `classif1` filter | — | Works. The duration file is cut to two age groups to keep it under 0.5 MB. |
| World Bank | `api.worldbank.org/v2/country/…/indicator/…?format=json` | — | Works. |
| Eurostat | Dissemination API JSON-stat, `…/statistics/1.0/data/<dataset>` | `yth_demo_030` with an `age` filter | API works. Python 3.14 from uv failed the TLS check on this host; the cache uses certifi's CA bundle. `yth_demo_030` rejects an `age` filter (400, "Dimension AGE is not defined"); `demo_pjangroup` used instead. |
| NY Fed | `newyorkfed.org/medialibrary/research/interactives/data/college-labor-market/college-labor-{underemployment,unemployment,wages}-data.csv` | — | Works. |
| US Census AD-1 | `www2.census.gov/…/families/time-series/adults/ad1.xls` | Census API (`api.census.gov/data/2023/acs/acs1`) | Excel file works (read with `xlrd`). The API answers 302 without a key, so it is not used. |
| Statistics Canada | WDS `getDataFromCubePidCoordAndLatestNPeriods` (POST, coordinates) | WDS `getCubeMetadata`; full-table CSV zip `n1/tbl/csv/<pid>-eng.zip` | All three tables work through WDS. Full CSV zips also answer (98100134 ≈3 MB, 98100650 ≈109 MB, 46100092 ≈0.1 MB); WDS is used because it fetches only the cells needed. |
| BIS property prices | API `stats.bis.org/api/v2/data/dataflow/BIS/WS_SPP/…` | Bulk zip `data.bis.org/static/bulk/WS_SPP_csv_flat.zip` (300 KB, rebuilt daily) | On 24 Dec 2026 the API answered 503 all day and the zip worked. Order: API, zip, saved copy. The zip may carry tiny revisions against the saved API rows. |
| BLS CPI-U | Public API v1 POST, 10 years per call | FRED `fredgraph.csv?id=CPIAUCSL` | BLS works. FRED timed out on this host (HTTP/2 reset, then timeout on HTTP/1.1). |

### Replaced on 25 Dec 2026: official open data only

| Need | Used now | Tested and not used |
|---|---|---|
| US home-loan rate | FHFA National Mortgage Database, quarterly | HUD FHA snapshot (insured loans only, not the calculator's loan); CFPB/FFIEC HMDA (large reporters only); private surveys (private terms) |
| US city prices, rents, pay | Census ACS 1-year files | HUD Fair Market Rents (the page blocks scripts); FHFA metro price index (no dollar level); Zillow (private terms) |
| US national asking rent | Census Housing Vacancy Survey | Zillow (private terms) |
| US rate by credit score | dropped | no official average rate by score band found |
| German city prices | valuation boards under open licences | GREIX (no open licence). NRW state table `we.csv`: wrong or missing sales for Dortmund, Düsseldorf, Essen, Duisburg, Bochum, Mönchengladbach (dropped). No reusable city-wide price for 9 cities: Chemnitz, Dresden, Erfurt, Frankfurt, Karlsruhe, Leipzig, Munich, Stuttgart, Wiesbaden. Bonn's report rests on 159 sales |
| German city rents | Deutschlandatlas | immowelt (private); Zensus 2022 (rents of existing leases); INKAR (data call returned nothing) |
| Swiss city prices | Zurich, Geneva | Basel, Bern and Lucerne left out: the only city figures are in a private report; Basel-Stadt open data has no city total |
| Japan openings ratio | MHLW table on e-Stat | the JILPT copy (its terms ban copying) |
| Indian city rents | none; the reader types one | listing portals (private terms) |
| India second pay count | Economic Survey 2024-25, chart XII.10 | a press article (all rights reserved) |

### Countries tested on 25 Dec 2026

Added: Ireland, Austria, the Netherlands, Spain, Portugal, Sweden, Poland. Not added:

| Country | Why |
|---|---|
| Denmark | break in series in 2025, the latest year; no job vacancies; the two pay counts conflict |
| Belgium | no 2025 second pay count; the two counts differ in sign |
| Finland | the year-or-more jobless figure is unreliable at both ends |
| Czechia | gap in 2022; the two pay counts conflict |
| Norway, Korea | the year-or-more jobless series is suppressed; Korea also has no ILO count of those not in work or study |
| New Zealand | no 2025 figure for the year-or-more jobless |
| Australia | no 2025 annual rent index in the routes tested |

### Home-affordability wave 1b routes tested (27 Dec 2026)

Added to "Can I buy?": Spain, Portugal, Canada, Austria, Poland and Sweden. Deferred: **Japan** (MLIT Reinfolib API returns HTTP 401 requiring a personal subscription key; e-Stat API returns `STATUS: 100` requiring an application ID; Bank of Japan `IR04` has 66 series and 0 housing-loan series; JHF Flat 35 terms forbid reproduction without permission).

| Country | Worked | Failed / rejected |
|---|---|---|
| Spain (`ESP`) | MIVAU `cdn.transportes.gob.es/.../35103500.xls` (appraised values); MIVAU SERPAVI `cdn.mivau.gob.es/.../VDP001_01.csv`; ECB MIR `M.ES.B.L22.A.R.A.2250.EUR.N`; BOE legal texts; ESMA PDF | `www.mivau.gob.es` / `www.transportes.gob.es` (CloudFront 404); `apps.fomento.gob.es` (503); `cdn.mitma.gob.es` (404); `datos.gob.es/apidata` (900 maintenance) and catalogue HTML (Incapsula challenge); `opendata.registradores.org` (WAF rejected); `serpavi.mivau.gob.es` (reCAPTCHA SPA); `bde.es/.../be_15_1.csv` (404); `comunidad.madrid` guessed ITP slugs (404) |
| Portugal (`PRT`) | INE `pindica.jsp` `0012234` and `0014696` (CC BY 4.0); ECB MIR `M.PT.B.L22.A.R.A.2250.EUR.N`; `info.portaldasfinancas.gov.pt` statutory codes | INE `pindica.jsp` bursts (429), `Dim3=H.1` rejected (use `H1`); `0014706`/`0014704`/`0014702` omit Faro; `0009817` old 2021 methodology not mixed; `bportugal.pt` (403 to scripts); `todoscontam.pt` (403); `justica.gov.pt/Servicos/Casa-pronta` (connection error); `www2.gov.pt/servicos/casa-pronta` (502); `diariodarepublica.pt` (JS shell) |
| Canada (`CAN`) | StatCan WDS `98-10-0256-01` (Census 2021) and `34-10-0133-01` (CMHC rents); BoC Valet `V80691339` (1-yr GIC); OSFI, CMHC, ON/Toronto/BC/AB/QC official pages; IFP/FP Canada 2026 PDF | CHSP `46-10-0093-01`/`0094-01` (`0053`/`0054`) omit Montreal/QC and use 2016-frozen ON MPAC assessments; `cmhc-schl.gc.ca` guessed absorbed-price URLs (404); CREA MLS HPI terms forbid redistribution; `bankofcanada.ca/terms/` (403 to script); `montreal.ca/en/topics/transfer-duties` and `alberta.ca/land-titles-fees` (404) |
| Austria (`AUT`) | Statistik Austria `SonderauswertungImmobilienDurchschnittspreise.ods`, press PDF Tabelle 2, Mikrozensus `Wohnkosten` ODS (`Tabelle_3`); ECB MIR `M.AT.B.L22.A.R.A.2250.EUR.N`; RIS laws (`10004570`, `10004531`, `10002667`) | `data.statistik.gv.at` / `data.gv.at` lack `Immobilien-Durchschnittspreise`; old `bmf.gv.at` and `oesterreich.gv.at/Seite.600300.html` (404); `fma.gv.at` (403 to curl); RIS `10004523` (404). No separate municipal official rent for Graz or Linz |
| Poland (`POL`) | NBP BaRN `static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx` (secondary market); ECB MIR `M.PL.B.L22.F.R.A.2250.PLN.N` (up to 1 yr); `podatki.gov.pl` | `nbp.pl` HTML and `wp-content/uploads` (JS challenge, not bypassed); 30+ rent filenames on `static.nbp.pl` (404); `MIR.M.PL.B.L22.A.R.A.2250.PLN.N` (404); `static.nbp.pl/dane/stopy/stopy_proc_pl_srdW.xlsx` (404); `api.dane.gov.pl/1.4/datasets` (timeout) |
| Sweden (`SWE`) | SCB PxWeb `BO0501C/FastprisBRFRegionAr` and `BO0406E/BO0406Tab01` (CC0); ECB MIR `M.SE.B.L22.F.R.A.2250.SEK.N` (up to 1 yr); `riksdagen.se` statutory texts; Svensk Försäkring 2022 PDF | `MIR.M.SE.B.L22.A.R.A.2250.SEK.N` (404); OECD Taxing Wages SDMX (403 to script); `skv_jba_2026` (WAF rejected script) |
| Japan (`JPN`, deferred) | e-Stat file listing (`00200522`, 2023 five-yearly survey only) | MLIT Reinfolib `XIT001` (HTTP 401, subscription key required); e-Stat API (`STATUS: 100`, app ID required); BoJ `IR04` metadata (0 housing-loan series); JHF Flat 35 terms (reproduction prohibited without permission) |

## Not yet included

- Eurostat overqualification of graduates and the Eurostat Structure of Earnings by age beyond Germany (Phase 1 comparison chapters).
- Statistics Canada rent for recent graduates' pay (no Canadian recent-graduate wage series yet), so the rent-to-pay estimate is US only.

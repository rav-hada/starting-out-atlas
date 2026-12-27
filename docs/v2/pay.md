# Pay of young adults, city pay and like-for-like rents

Checked 25 December 2026. Code: `pipeline/sources/{uk_pay,youth_pay,uk_rents_like}.py`, `pipeline/adapters/pay.py`.
Tables: `youth_pay_annual` (publisher's own unit) and `home_pay` (a year, before tax; weekly times 52, monthly times 12).

## Index, 2019 = 100, nominal

"Site now" is `nominal_pay_index_2019` in `data/clean/comparable_step3_paid.csv` (all workers, OECD), same year.

| Country | Series (age) | 2019 | Latest | Index | Site now, same year |
|---|---|---|---|---|---|
| United Kingdom | ASHE, full-time, median a year (22-29) | £25,078 | £33,678 (2026, provisional) | 134.3; 2025: 129.1 | 2025: 127.13 |
| United States | CPS, full-time, median a week (25-34) | $846 | $1,143 (2025) | 135.1 | 132.78 |
| Germany | Pay statistics, full-time, median a month (25-54) | €3,450 | €4,286 (2025) | 124.2 | 125.58 |
| Germany | Same, under 25 | €2,494 | €3,202 (2025) | 128.4 | 125.58 |
| Switzerland | Earnings survey, median a month (under 30) | none (2018: CHF 5,158) | CHF 5,570 (2024) | 2018 = 100: 108.0; 2020 = 100: 106.0 | 2024: 109.58 (2019 = 100) |
| Japan | Wage structure survey, full-time, mean a year (25-34) | ¥4,275,827 (re-worked) | ¥4,765,003 (2025) | 111.4 | 110.70 |
| Netherlands | CBS, median yearly wage, part-time included (25-34) | €31,500 | €41,900 (2024, provisional) | 133.0 | 2024: 122.28 |
| Sweden | SCB, mean monthly salary at full time (25-34) | SEK 31,600 | SEK 38,700 (2025) | 122.5 | 123.26 |
| Spain | INE, mean yearly earnings, part-time included (25-34) | €19,563 | €25,103 (2024) | 128.3 | 2024: 120.53 |

Recommended: GBR, USA, JPN, SWE, ESP as they stand. NLD with "part-time included" written beside it. Germany: keep the
all-worker index for growth and use these only as levels (25-54 is not young; under 25 is mostly first jobs).
Switzerland: levels only (no 2019). Ages differ by country, so levels are not comparable across countries.

## Series, addresses, coverage, breaks

- **GBR** ASHE table 6, `ons.gov.uk/.../datasets/agegroupashetable6`, UK, 2019-2025 revised and 2026 provisional.
  Annual pay is the tax year ending April, people in the same job over a year. Weekly (April pay period) is read too:
  £494.60 (2019), £647.90 (2025), £676.80 (2026), index 136.8. ASHE has no 25-34 band. Breaks: 2021 SOC 2020 (published
  on both bases); 2020 and 2021 include furloughed staff.
- **USA** `api.bls.gov`, series LEU0252888500, annual averages. 2025 leaves out October (federal shutdown).
- **DEU** Federal Employment Agency, `entgelt-dwolk-0-<year>12-xlsx.xlsx`, sheet 3.2, 31 December, 2018-2025.
- **CHE** FSO STAT-TAB `px-x-0304010000_205`, ages up to 29, 2018, 2020, 2022, 2024.
- **JPN** e-Stat 00450091, general workers, 25-29 and 30-34 weighted by head count. Private firms of 10 or more.
  2020: new estimation method. 2019 is read from the ministry's re-working of 2019 on it (e-Stat 00450091, 参考掲載
  "令和２年調査と同じ推計方法を用いた過去分の集計", files 000032110590 general and 000032105578 short-time, published
  10 August 2021).
- **NLD** CBS 84494NED, item "wage from employment", age 25 up to 35. Part-time and part-year pay count, so hours
  worked move the figure. Published to one decimal in thousands of euros.
- **SWE** SCB tables `LonYrkeAlder4A` (to 2022) and `LonYrkeAlder4AN` (from 2023), all sectors. The quality
  declaration (section 5.1,
  [2024 edition](https://www.scb.se/contentassets/866428f1e4c346ccabe0c37ec2f33170/am0110_kd_2024_250617.pdf)) names one
  change for 2023: ages 18-68 instead of 18-66. It does not touch 25-34, so the tables are joined and 2023 is flagged.
  No year is published in both tables.
- **ESP** INE series EAES1588, 2019-2024. Under-25 and 25-34 pay rose sharply in 2022; no break note was checked.

## Cities

**UK (ASHE table 8, place of residence, full-time, all ages, median a year, 2019 and 2026 provisional).** All 24 cities
have both years; none suppressed. Residence, not workplace, because it is where the home is bought or rented. Pay by age
is not published for local authorities, so these are labelled all ages. Sheffield's 2019 code is E08000019 (boundary
change 2025). Single-city changes are sample estimates: York 151.9, Reading 125.3; Oxford 2019 had a 17% coefficient
of variation.

**US metros (ACS B24021, all ages 16+, full-time year-round, 2019 and 2025).** From `census_homes.fetch_pay`.

## UK rent to set beside the first-time buyer price

`uk_rents_like` gives two-bedroom, flat or maisonette and all-sizes rent per city, latest month. **Use two bedrooms.**
The first-time buyer average price (HM Land Registry, October 2026) is a median 1.42 times the flat price of the same
city and 0.87 times the terraced-house price, so the home bought is bigger than a typical flat. All sizes includes rooms
of any count and shifts with each city's stock. London, latest month: two bed £2,253, flat £2,072, all sizes £2,351.
The reader is not yet wired to a table: `home_rents(rows)` returns the `home_rents` shape for the rent owner to use.

## Tried and not used

| Country | Routes tried | Result |
|---|---|---|
| USA | bls.gov news release and CPS table 37, download.bls.gov, FRED | 403, 403, 403, timeout; the API works |
| Germany | Agency annual workbook (`entgelt-d-...xlsm`), saved Destatis low-pay table | no finer age band; no annual 25-34 series since 2019 found |
| Ireland | CSO PxStat DEA04, DDA11 | DEA04: ages by sex only; DDA11: 25-29 and 30-39, ends 2023 |
| Netherlands | CBS 86355NED, 83931NED, 86162NED | no age on hourly pay; 84494NED used |
| France, Italy, Austria, Portugal, Poland | Eurostat `earn_ses_annual`, `earn_ses_monthly` | under-30 pay only for 2018 and 2022. National office series were **not tested** |
| India | not tested here (survey break handled separately) | site keeps ILOSTAT 25-34 |

## Licence entries

For `data/manual/source_licences.json` (`estat_bsws` and `census_acs_homes` are already there).

```json
{
  "ons_ashe6": {"publisher": "Office for National Statistics", "datasets": ["Annual Survey of Hours and Earnings, table 6"], "licence": "Open Government Licence v3.0", "licence_url": "https://www.ons.gov.uk/help/termsandconditions", "status": "open", "checked": "2026-12-25"},
  "ons_ashe8": {"publisher": "Office for National Statistics", "datasets": ["Annual Survey of Hours and Earnings, table 8"], "licence": "Open Government Licence v3.0", "licence_url": "https://www.ons.gov.uk/help/termsandconditions", "status": "open", "checked": "2026-12-25"},
  "bls_cps_earnings": {"publisher": "US Bureau of Labor Statistics", "datasets": ["LEU0252888500"], "licence": "Public domain (US federal government)", "licence_url": "https://www.bls.gov/opub/copyright-information.htm", "status": "open", "checked": false},
  "ba_entgelt": {"publisher": "Statistics of the Federal Employment Agency, Germany", "datasets": ["Gross monthly pay (yearly figures), entgelt-dwolk"], "licence": "Free use and redistribution with the source named; contents not altered, own calculations marked", "licence_url": "https://statistik.arbeitsagentur.de/DE/Home/Service/Impressum/impressum_node.html", "status": "open", "checked": "2026-12-25"},
  "bfs_lse": {"publisher": "Federal Statistical Office (FSO), Switzerland", "datasets": ["px-x-0304010000_205"], "licence": "OPEN-BY: free use, source must be given", "licence_url": "https://opendata.swiss/en/terms-of-use", "status": "open", "checked": false},
  "cbs_income": {"publisher": "Statistics Netherlands (CBS)", "datasets": ["84494NED"], "licence": "CC BY 4.0", "licence_url": "https://www.cbs.nl/en-gb/about-us/website/copyright", "status": "open", "checked": "2026-12-25"},
  "scb_salary": {"publisher": "Statistics Sweden", "datasets": ["AM0110 LonYrkeAlder4A, LonYrkeAlder4AN"], "licence": "CC0", "licence_url": "https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/", "status": "open", "checked": "2026-12-25"},
  "ine_eaes": {"publisher": "Instituto Nacional de Estadística, Spain", "datasets": ["Annual Wage Structure Survey, series EAES1588"], "licence": "CC BY 4.0", "licence_url": "https://www.ine.es/dyngs/AYU/index.htm?cid=125", "status": "open", "checked": "2026-12-25"}
}
```

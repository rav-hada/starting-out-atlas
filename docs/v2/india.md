# India: prices, pay, rents and buying costs (checked 25 December 2026)

## Switch NHB RESIDEX on
1. Get the National Housing Bank's written permission (the RESIDEX site's notice requires it).
2. Set `ENABLE_NHB_RESIDEX=1` for the build.
3. Build: city prices appear from April to June 2025 only; no 2019 price and no change since 2019 is ever produced.

## Consumer prices (MoSPI)
API `https://api.mospi.gov.in/api/cpi/getCPIData`, no key. `base_year=2012|2024`, `series=Current|Back`, `state_code`
(99 in base 2012, 1 in base 2024 for All India), `sector_code` 1 rural, 2 urban, 3 combined, `year`, `limit` 10 to 100,
`page`; base 2024 also `division_code`, `group_code`.

- Base 2024 was released 12 February 2026 with January 2026
  ([press release](https://www.mospi.gov.in/uploads/latestReleases/latest_release_1770891893893_6b458c0a-c327-4fef-a554-41131ea67273_Press_Relase_of_CPI_for_Jan26.pdf)).
- Current series from January 2025. Back series: all items only, 2013 to 2024, linking factor = 2025 new / 2025 old
  (rural 0.5222, urban 0.5320, combined 0.5267). The release says the series "can be directly linked only for general
  index level".
- COICOP 2018 divisions. 04.1 actual rentals is now published; rural rent is included for the first time;
  employer-provided homes are dropped.

| Annual mean | 2019 | 2025 | change |
|---|---|---|---|
| All items, combined, base 2024 | 75.817 | 102.754 | +35.5% |
| All items, urban, base 2024 | 75.975 | 102.728 | +35.2% |
| World Bank FP.CPI.TOTL (used now), 2010 = 100 | 171.62 | 233.06 | +35.8% |
| Housing (house rent), urban, base 2012 | 150.675 | 185.675 | +23.2% |

04.1 actual rentals, urban, base 2024, 2025: 101.334. It exists for the same 12 months as the old series and is not
chained to it. For 2019 to 2025 the old series alone is complete.

Live fetch problem in some environments: the MoSPI server resets Python's (OpenSSL 4) connection; curl and TLS 1.2 work.
`pipeline/cache.py` would need a TLS 1.2 ceiling for this host.

## House prices
- National trend: BIS `Q.IN.N.628` (nominal), already read by `bis_rpp.py`.
- RBI House Price Index, base 2022-23, 18 cities, from 2022-23 Q1
  ([release](https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=61397)). City series are on
  `data.rbi.org.in/DBIE`, whose service needs a session token and encrypted requests; release pages hold no city table;
  release PDFs answer a script with a browser check. The Handbook of Statistics lists no house price table. No reader
  written. No linking factor to the 2010-11 base was found in the releases read, and the new base does not cover 2019.
- City price level: no open official one found. data.gov.in's catalogue has no title with RESIDEX. State circle,
  guidance and ready reckoner values are tax floors by locality, not market prices.
- NHB: the [main site policy](https://www.nhb.org.in/copyright-policy/) allows reproduction with acknowledgement; the
  [RESIDEX notice](https://web.archive.org/web/20250208100358/https://residex.nhbonline.org.in/Disclaimer.aspx) asks for
  prior written permission. The narrower one is followed.
- With the switch off: table `home_cities` (iso3, city, state), 50 rows. Coordinates come from GeoNames through the
  existing `home_places` step. The reader types the price.

## Labour force survey (PLFS) break
- From January 2025: rotating monthly panel in rural and urban areas, 22,692 sample units (was 12,800), 12 households
  each (was 8), calendar year (was July to June). Announced 14 May 2025
  ([PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2128662)); first monthly bulletin (April 2025) on 15 May 2025.
- The [2025 annual press note](https://www.mospi.gov.in/uploads/latestReleases/latest_release_1774607827733_3e8964a9-268b-4cc9-ad65-cfc8a9e32f08_Press_note_AR_PLFS_2025_23032025_V2.1_26032026_final.pdf)
  says 2025 may not be strictly comparable with earlier reports or with its own 2022 to 2024 calendar figures.
- Latest before the break: 2024, regular salaried, monthly: men Rs 22,891, women Rs 17,126 (same note).
- ILOSTAT (BA:14121): 2018 to 2024 before, 2025 after; no break flag on 2025. Age 25-34, mean monthly: 2019 Rs 15,232,
  2024 Rs 20,555, 2025 Rs 21,877.
- A 2019 to 2024 change may be shown (+34.9% nominal). A 2019 to 2025 change may not be blended silently: not spliced.

## Stamp duty and registration
`data/manual/india_stamp_duty.json`, 21 states; a row may be for one city ("MH/Pune"), which then takes its state's rows
for any kind it lacks. Re-read 26 December 2026:
- Delhi: 6% for a man on the revenue department's page; 7% above Rs 25 lakh from a press report of the July 2023 rise.
- Maharashtra: 5% (Stamp Act) plus 1% surcharge. Pune, Pimpri Chinchwad, Nagpur and Thane add the 1% urban transport
  surcharge ([Act, 149A and 149B](https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021039910564.pdf)); its notification for them was not read.
- Karnataka: 5% plus surcharge and cess from an archived copy (March 2024) of the department's page. Tamil Nadu: 7% from
  an archived copy (February 2022). Uttarakhand: registration ceiling Rs 50,000 from the department's list of orders.
- Not opened: the Gujarat, Andhra Pradesh, Jharkhand, Assam and Maharashtra registration sites (no answer), the
  Chhattisgarh fee file (404). Those rows stay estimates.
 A row's rate applies to the whole price; take the row with the largest
`over` below it. `estimate: true` rows were not read on an official page; `reason` says why. Several official pages were
read from Internet Archive copies or from files with no date; some state sites have expired certificates.

## Rents
No open official city rent level was found (one search; HCES 2023-24 reports give consumption per person, the 76th round
housing report was not opened). City figures could be worked out from HCES or PLFS unit data, which needs the free
microdata login; sample sizes by city are untested.

## Survey files to download locally
Free, after logging in to the government's microdata portal. No files are committed in the repository. Download the text data
files (not the CSV conversions); the names do not matter, each file is recognised by what is inside it.

1. [Labour Force Survey, calendar year 2024](https://microdata.gov.in/NADA/index.php/catalog/254): the person file.
2. [Labour Force Survey 2025](https://microdata.gov.in/NADA/index.php/catalog/284): the person file, first visit.
3. [Household Consumption Expenditure Survey 2023-24](https://microdata.gov.in/NADA/index.php/catalog/237): level 03
   (household characteristics) and level 09 (rent and other items). Both are needed for rents.

Then, with the paths of the downloaded files, one command:

```sh
npm run refresh:local -- --add PERSON_2024.TXT PERSON_2025.TXT LEVEL_03.TXT LEVEL_09.TXT
```

It checks each file, keeps a copy in `data/microdata/` (never committed), writes one summary file per survey to
`data/manual/mospi_summary/<survey>-<version>.json` (medians, sample sizes, script version and the digests of the files
used; never a record) and rebuilds the data. Commit the summary files and the rebuilt data. The scheduled refresh has no
login and reads only the summaries; with none it carries on without these figures. Pay for 2025 is not compared with
2024 (the survey was redesigned).

## Licences (shape of `data/manual/source_licences.json`)
```json
{
 "mospi_cpi": {"publisher": "Ministry of Statistics and Programme Implementation, Government of India",
  "datasets": ["CPI 2012, Housing, Urban, All India", "CPI 2024, general index and 04.1 actual rentals, All India"],
  "licence": "MoSPI copyright policy: Category A data may be reused, commercially or not, with attribution",
  "licence_url": "https://www.mospi.gov.in/CopyrightPolicy", "status": "open",
  "note": "The page is in Hindi and only its Category A datasets are covered.", "checked": "2026-12-25"},
 "india_stamp_duty": {"publisher": "State governments of India (registration departments)",
  "datasets": ["Stamp duty and registration fee rates, 21 states, read by hand"],
  "licence": "Rates set by law, quoted with a link; each site's own terms were not checked",
  "licence_url": "https://registration.telangana.gov.in/", "status": "quoted_with_credit", "checked": false},
 "india_cities": {"publisher": "GeoNames", "datasets": ["cities15000 (coordinates)"],
  "licence": "CC BY 4.0", "licence_url": "https://creativecommons.org/licenses/by/4.0/", "status": "open",
  "checked": false}
}
```

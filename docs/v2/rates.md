# Mortgage rates for the payment squeeze

One rate a country on new home loans, from 2019, in the `mortgage_rates` table (17 countries; Japan left out).
Code: `pipeline/sources/mortgage_rates.py`, `pipeline/adapters/rates.py`, `pipeline/harmonise/payment.py`.
Checked live on 25 December 2026.

## Results, 2025 against 2019 (2019 = 100)

Payment index: monthly payment for the same home (house price index and rate). Squeeze: payment index against pay.
Latest mean is the latest complete year, 2025. Pay is the all-workers or 25-34 series in
`comparable_step3_paid.csv` (measure `nominal_pay_index_2019`).

| Country | 2019 mean % | 2025 mean % | Latest month % | Payment index 2025 | Squeeze 2025 | Comparable rate? |
|---|---|---|---|---|---|---|
| United States | 4.33 | 6.42 | 6.00 (2026-03) | 192.9 | 145.3 | conventional, all terms |
| Canada | 3.33 | 4.57 | 4.43 (2026-10) | 135.2 | 107.1 | uninsured, all terms |
| China | 5.59 | 3.08 | 3.05 (2026-09) | 64.1 | 44.8 | quarterly points; prices 70 cities, pay not comparable |
| Germany | 1.52 | 3.67 | 4.26 (2026-10) | 157.2 | 125.2 | ECB, like for like |
| Japan | - | - | - | - | - | no open series |
| India | none | 8.08 | 7.72 (2026-10) | - | - | starts April 2020 |
| United Kingdom | 1.90 | 4.20 | 5.17 (2026-11) | 168.8 | 132.7 | quoted 5-year fix, 75 % |
| France | 1.36 | 3.02 | 3.23 (2026-10) | 143.2 | 123.1 | ECB, like for like |
| Italy | 1.69 | 3.23 | 3.70 (2026-10) | 144.6 | 126.7 | ECB, like for like |
| Brazil | 7.74 | 10.57 | 10.69 (2026-10) | 177.7 | 118.4 | includes regulated rates |
| Switzerland | 1.34 | 1.88 | 2.09 (2026-10) | 135.1 | 122.5 | published 10-year fix |
| Ireland | 2.93 | 3.60 | 3.43 (2026-10) | 159.5 | 127.4 | ECB, like for like |
| Austria | 1.63 | 3.40 | 3.71 (2026-10) | 161.9 | 122.7 | ECB, like for like |
| Netherlands | 2.27 | 3.41 | 3.99 (2026-10) | 186.8 | 146.4 | ECB, like for like |
| Spain | 1.99 | 2.71 | 3.00 (2026-10) | 159.5 | 127.2 | ECB, like for like |
| Portugal | 1.26 | 2.97 | 3.12 (2026-10) | 233.9 | 167.0 | ECB, like for like |
| Sweden | 1.52 | 2.93 | 2.86 (2026-10) | 137.5 | 111.5 | ECB, like for like |
| Poland | 4.32 | 6.91 | 6.01 (2026-10) | 235.3 | 136.2 | ECB, like for like |

## Germany, Canada, Sweden: the claim of "+25 to +48 %"

Change since 2019, payment / payment against pay:

| Year | Germany | Canada | Sweden |
|---|---|---|---|
| 2022 | +46 / +36 | +37 / +19 | +35 / +22 |
| 2023 | +61 / +41 | +63 / +36 | +63 / +42 |
| 2024 | +55 / +29 | +55 / +26 | +59 / +34 |
| 2025 | +57 / +25 | +35 / +7 | +37 / +12 |

The claim does not hold for 2025 on either measure: the payment rose 35 to 57 %, the payment against pay 7 to 25 %.

## Series

| Country | Series | URL | Coverage |
|---|---|---|---|
| DE FR IT IE AT NL ES PT | `MIR.M.{CC}.B.A2C.A.R.A.2250.EUR.N` | https://data.ecb.europa.eu/data/datasets/MIR | 2019-01 to 2026-10, monthly |
| SWE, POL | same key, `SEK` / `PLN` | https://data.ecb.europa.eu/data/datasets/MIR | 2019-01 to 2026-10 |
| USA | NMDB `AVE_INTRATE`, "Conventional Market (Home Purchase)", VALUE1 | https://www.fhfa.gov/data/nmdb | 2019 Q1 to 2026 Q1 (published back to 1998), rounded to 0.1 |
| CAN | `V122667781` | https://www.bankofcanada.ca/rates/banking-and-financial-statistics/ | 2019-01 to 2026-10 |
| GBR | `IUMBV42` | https://www.bankofengland.co.uk/boeapps/database/ | 2019-01 to 2026-11 |
| CHE | `zikrepro`, 10 years | https://data.snb.ch/en/topics/ziredev/cube/zikrepro | 2019-01 to 2026-10 |
| IND | RBI Table 9, Housing (file in `data/manual/`) | https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080 | 2020-04 to 2026-10 |
| BRA | SGS `20774` | https://api.bcb.gov.br/dados/serie/bcdata.sgs.20774/dados?formato=json | 2019-01 to 2026-10 |
| CHN | Monetary Policy Report tables, one PDF a quarter (links in the module) | https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html | 2019 Q1 to 2026 Q3 |

Licences are in the JSON block below.

## Routes tried and failed

- Euro area: `A2C.AM` (cost of borrowing) works but has no Swedish or Polish series. `A2CC.AM` returns 404.
- Sweden: `M.SE...A2C.AM` 404. Statistics Sweden (`FM5001C/RantaT04N`) works: 1.66 (2019), 3.00 (2025);
  with it the payment index is about 136 and the squeeze about 110, against 137.5 and 111.5.
- Poland: `M.PL...A2C.AM` 404. NBP `stopy_proc_pl_srdW.xlsx` agrees within 0.2 points (4.34 in 2019, 6.93 in 2025).
- United States: the FHA rate (HUD) is 4.47 (2019) and 6.17 (2025), giving 184.6 / 139.0. It is above the
  conventional rate in 2019 and below it in 2025. NMDB monthly works but is 1 GB unpacked. HMDA not used.
  Private weekly surveys and their copies: not allowed.
- Canada: the 5-year-and-over fix used by the calculator reader gives 134.6 / 106.6.
- Japan: Bank of Japan `IR04` has no housing split. Flat 35 history exists but may not be reproduced without
  permission (https://www.flat35.com/policy/index.html).
- India: no official 2019 average for new home loans found (RBI bulletins and annual report: changes, or
  outstanding loans; National Housing Bank: no 2019 average). No 2019 base, so no payment index.
- China: no machine-readable series; the PDF values are typed in.

## Declared break

India, 2021-05: April 2020 to April 2021 covers domestic banks only.

## FRED (optional second route)

`pipeline/sources/fred.py`, key only from `FRED_API_KEY`, three federal series. Not run live: no key.

## Licence entries

`checked: false` means the licence text was not read on the publisher's own page.

```json
{
 "ecb_mir": {
  "publisher": "European Central Bank",
  "datasets": [
   "MIR.M.DE.B.A2C.P.R.A.2250.EUR.N",
   "MIR.M.DE.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.FR.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.IT.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.IE.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.AT.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.NL.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.ES.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.PT.B.A2C.A.R.A.2250.EUR.N",
   "MIR.M.SE.B.A2C.A.R.A.2250.SEK.N",
   "MIR.M.PL.B.A2C.A.R.A.2250.PLN.N"
  ],
  "licence": "ESCB statistics reuse policy: free with the source quoted, statistics not modified",
  "licence_url": "https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html",
  "status": "open",
  "checked": "2026-12-25"
 },
 "fhfa_nmdb": {
  "publisher": "US Federal Housing Finance Agency",
  "datasets": [
   "National Mortgage Database aggregate statistics: new mortgages, national, quarterly, AVE_INTRATE"
  ],
  "licence": "Public domain (US federal government)",
  "licence_url": "https://www.fhfa.gov/about/fhfa-policies/website-privacy-policy",
  "status": "open",
  "checked": false
 },
 "bcb_sgs": {
  "publisher": "Banco Central do Brasil",
  "datasets": [
   "SGS 20774"
  ],
  "licence": "Open Data Commons Open Database License (ODbL)",
  "licence_url": "http://www.opendefinition.org/licenses/odc-odbl",
  "status": "share_alike",
  "checked": "2026-12-25"
 },
 "pboc_mpr": {
  "publisher": "People's Bank of China",
  "datasets": [
   "China Monetary Policy Report: weighted average rate on new personal housing loans"
  ],
  "licence": "No open licence found; figures quoted with credit",
  "licence_url": "https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html",
  "status": "quoted_with_credit",
  "checked": false
 },
 "boc_rates": {
  "publisher": "Bank of Canada",
  "datasets": [
   "A4_RATES_MORTGAGES: V122667780, V122667781, V122667786"
  ],
  "licence": "Bank of Canada terms: free use and distribution with attribution",
  "licence_url": "https://www.bankofcanada.ca/terms/",
  "status": "open",
  "checked": "2026-12-25"
 },
 "fred_federal": {
  "publisher": "US Bureau of Labor Statistics, via FRED (Federal Reserve Bank of St. Louis)",
  "datasets": [
   "CPIAUCNS",
   "CUUR0000SEHA",
   "JTSJOL"
  ],
  "licence": "Public domain (US federal government); FRED terms of use apply to the access",
  "licence_url": "https://fred.stlouisfed.org/legal/",
  "status": "open",
  "checked": false
 }
}
```

# Country-by-country methodology and data flows

Starting Out Atlas builds and verifies figures for 18 economies from official agencies, central banks, public registers, and open data. Each economy is compared against its own 2019 in local currency, with definitions, breaks, licences, and caveats recorded in its own guide below.

See also: [Inclusion principles](INCLUSION_PRINCIPLES.md) · [Country template](_TEMPLATE.md) · [Architecture](../../ARCHITECTURE.md) · [Sources](../sources.md) · [Comparability notes](../comparability/)

## End-to-end data flow

```mermaid
flowchart LR
  subgraph IN["1. Official inputs"]
    A1["Official agency APIs and bulk files"]
    A2["Hand-saved official files (data/manual/)"]
  end

  subgraph FETCH["2. Fetch, cache and fallback"]
    B1["Fetchers and adapters (pipeline/sources/*.py, pipeline/adapters/*.py)"]
    B2["Download cache and fallback (pipeline/cache.py, pipeline/fallback.py)"]
    B3["Raw downloads (data/raw/)"]
  end

  subgraph NORM["3. Normalise and harmonise"]
    C1["Clean tables (pipeline/tables.py)"]
    C2["Harmonisers (pipeline/harmonise/step1_job.py, step2_real_job.py, step3_paid.py, step4_life.py, payment.py)"]
    C3["Home tool and price checks (pipeline/home.py, pipeline/price_checks.py)"]
    C4["Clean CSVs and manifest (data/clean/*.csv, data/clean/manifest.json)"]
  end

  subgraph GATE["4. Schemas and verification gates"]
    D1["JSON Schemas (pipeline/schemas.py to schemas/*.schema.json)"]
    D2["Data-truth gate (npm run verify:data, pipeline/build.py --verify, scripts/verify-data.mjs, scripts/verify/gate.tsx)"]
    D3["Single verdict engine (src/lib/verdict.ts, +/-1% rule)"]
    D4["Country audit table (reports/country-audit-table.md)"]
  end

  subgraph PUB["5. Published JSON (public/data/)"]
    E1["Site files: getting-a-job.json, getting-paid.json, home-affordability.json, price-checks.json"]
    E2["Reference and data-only files: getting-a-real-job.json, getting-a-life.json, sources.json, glossary.json"]
  end

  subgraph SITE["6. Astro static build"]
    F1["Zod validation and slimming (src/lib/data.ts, src/lib/slim.ts)"]
    F2["Six languages (src/i18n/en.ts, de.ts, es.ts, fr.ts, it.ts, hi.ts)"]
    F3["Static output in dist/: HTML, hreflang, JSON-LD, sitemap.xml, robots.txt, rss.xml, _headers"]
  end

  A1 --> B1
  A2 --> B1
  B1 --> B2
  B2 --> B3
  B3 --> C1
  C1 --> C2
  C1 --> C3
  C2 --> C4
  C3 --> C4
  C4 --> D1
  C4 --> D2
  D3 --> D2
  D2 --> D4
  C4 --> E1
  C4 --> E2
  D1 --> F1
  E1 --> F1
  E2 --> F1
  F1 --> F3
  F2 --> F3
```

## 18-country summary matrix

All rows reflect the data built on 27 December 2026 (`public/data/*.json`). Pay agreement uses the ±1% tolerance in `src/lib/verdict.ts` (within 1% either way is "same"; opposing categories across primary and second pay counts are "split").

| Country | Currency | Jobs source (15–24 / 25–34) | Primary pay (age) & second count (agreement) | Inflation (CPI) | Rent source & comparability | Home prices & loan rate | "Can I buy?" | Key caveats / flags |
|---|---|---|---|---|---|---|---|---|
| [United States](USA.md) | USD | ILOSTAT (15–24, 25–34; age 15 UN est.); BLS JOLTS (16+) | BLS CPS earnings (25–34) vs BLS private hourly pay — agree (up) | BLS CPI-U (all households; IMF A; owner as-if-rented) | BLS CPI rent (comparable) | BIS RPPI; FHFA conventional (`2026-Q1` 4-qtr 6.25%, `2026-03` 6.00%) | Live (30 metros) | Oct 2025 shutdown gap (`2026-Q1/Q3`); rent squeeze splits vs 2nd pay check; optional `BLS_API_KEY` |
| [Canada](CAN.md) | CAD | ILOSTAT (15–24, 25–34); StatCan JVWS (15+) | ILOSTAT (25–34) vs StatCan employer weekly pay — agree (up) | OECD CPI (all households; IMF A; owner costs) | StatCan CPI rent (comparable) | BIS RPPI (2022 RPPI–MLS splice); BoC mortgage rates (`V122667781`) | Live (5 metro areas) | Payment squeeze splits vs 2nd pay check; `source_licences.json` vs `pay_checks.csv` StatCan table ID mismatch |
| [Germany](DEU.md) | EUR | ILOSTAT (15–24, 25–34); Eurostat JVS (15+) | Destatis `62361` (all workers, `cmp=0`) vs OECD annual wages — split (same vs up) | OECD CPI (all households; IMF A; owner as-if-rented) | OECD CPI rent (comparable) | BIS RPPI; ECB MIR (`2026-10` 4.30%, provisional) | Live (7 cities) | Primary real pay `101.00` (exact ±1% boundary); 2022 spliced break in Destatis index; Bundesbank 2025 citation pre-Nov-2026 |
| [Japan](JPN.md) | JPY | Statistics Bureau + ILOSTAT (15–24, 25–34); MHLW referrals (`cmp=0`) | MHLW BSWS (25–34) vs MHLW monthly real wage index — split (same vs down) | OECD CPI (all households; IMF A; owner as-if-rented) | Statistics Bureau CPI rent (comparable) | BIS RPPI; no open mortgage rate | Whole country (reader types price and rate) | 2020 BSWS re-working of 2019 (spliced); no payment squeeze; 2025 Census 25–34 with parents (no 2019 census) |
| [United Kingdom](GBR.md) | GBP | ONS LFS + Nomis age 15 (15–24, 25–34); ONS vacancies (16+) | ONS ASHE table 6 (22–29, `cmp=0`, Apr 2026 prov.) vs ONS weekly pay — agree (up) | OECD CPI (CPIH; IMF A; owner as-if-rented) | ONS CPI D7CE (comparable); `home_rents.csv` two-bed | BIS RPPI; Bank of England `IUMBV42` | Live (24 GB cities, no Belfast) | ONS LFS 2023+ reliability warning; 2019 reweighting step; 2025 age-15 pop reused for 2026; ASHE same job >1 yr |
| [France](FRA.md) | EUR | ILOSTAT (15–24, 25–34); Eurostat JVS (`cmp=0`, diff. def.) | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`, prov.) vs OECD annual wages — agree (same) | OECD CPI (all households; IMF A; owner not counted) | OECD CPI rent (comparable) | BIS RPPI; ECB MIR | Live (6 cities) | Quarterly `lfsq_upgal` (6% gap vs 2019 annual); ILO youth pay net of contributions; EU-SILC 2020/2022 breaks & 2024 drop |
| [Italy](ITA.md) | EUR | ILOSTAT (15–24, 25–34); no open-jobs count | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`) vs OECD annual wages — agree (down) | OECD CPI (all households; IMF A; owner not counted) | Eurostat HICP `prc_hicp_minr` (comparable) | BIS RPPI; ECB MIR | Whole country (reader types price) | 2019 `with_parents_people` break from `demo_pjangroup`; `price_checks.py` uses live OECD wages; open jobs omitted (rates only) |
| [Brazil](BRA.md) | BRL | ILOSTAT (15–24, 25–34); no open-jobs count | ILOSTAT (25–34) vs IBGE usual nominal pay — agree (up) | OECD CPI (all households; IMF A; owner not counted) | IBGE IPCA residential rent (comparable) | BIS RPPI (metro only, urban); BCB SGS 20774 (`cmp=0`, ODbL) | Whole country (reader types price) | Metro-only home prices excluded from national Buying count; BCB rate excludes TR/IPCA indexation; IBGE `quoted_with_credit` |
| [Switzerland](CHE.md) | CHF | ILOSTAT (15–24, 25–34); Eurostat JVS (15+) | OECD annual wages (all workers, `cmp=0`) vs FSO real pay index — split (up vs same) | OECD CPI (all households; IMF A; owner as-if-rented) | OECD CPI rent (comparable) | BIS RPPI; SNB `zikrepro` (`cmp=0`, non-commercial) | Live (Zurich, Geneva) | Pay & rent split under `verdict.ts`; SNB non-commercial licence; Geneva OCSTAT outage notice (23 Dec 2026–4 Jan 2027); no 2019 wage gap |
| [Ireland](IRL.md) | EUR | ILOSTAT (15–24, 25–34); Eurostat JVS (15+, prov.) | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`, prov.) vs OECD annual wages — agree (up) | OECD CPI (all households; IMF A; owner costs) | Eurostat HICP `prc_hicp_minr` (comparable) | BIS RPPI; ECB MIR | Live (4 cities) | OECD CP041 blends mortgage interest so Eurostat HICP used for rent; 2019/2020 EU-SILC breaks; 2025 long-term jobless unreliable |
| [Austria](AUT.md) | EUR | ILOSTAT (15–24, 25–34); Eurostat JVS (15+) | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`, prov.) vs OECD annual wages — agree (up) | OECD CPI + Stat. Austria VPI 2025 (2026 YoY; IMF A; owner not counted) | Eurostat HICP `prc_hicp_minr` (comparable) | BIS RPPI; ECB MIR | Live (3 cities; rent for Vienna only) | 2026-Q3 pay & squeeze provisional; 2022 ISCED-97 break marks grad-job/unemp `cmp=0` |
| [Netherlands](NLD.md) | EUR | ILOSTAT (15–24, 25–34); Eurostat JVS (15+) | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`, prov.) vs OECD annual wages — split (up vs same) | OECD CPI (all households; IMF A; owner as-if-rented) | OECD CPI rent (comparable) | BIS RPPI; ECB MIR | Live (5 cities) | 2025 & 2026 pay/squeeze provisional; 2021 NEET break (29% gap vs annual); 2019 quarterly baselines |
| [Spain](ESP.md) | EUR | ILOSTAT (15–24, 25–34); Eurostat JVS (15+, prov.) | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`, prov.) vs OECD annual wages — split (same vs up) | OECD CPI (all households; IMF A; owner not counted) | OECD CPI rent (comparable) | BIS RPPI; ECB MIR | Live (6 cities) | Primary pay `99.92` vs OECD `103.03` splits; NEET "definition differs" + table transition; open jobs provisional & low count |
| [Portugal](PRT.md) | EUR | ILOSTAT (15–24, 25–34); Eurostat JVS (15+, `2026-Q1`) | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`, prov.) vs OECD annual wages — agree (up) | OECD CPI (all households; IMF A; owner not counted) | OECD CPI rent (comparable) | BIS RPPI; ECB MIR | Live (5 cities) | Long-term jobless stops at 2025 (2026-Q1 unreliable); 2022 `demo_pjangroup` break; ILO hourly pay net (`cmp=0`); 2008 INE PDF archived |
| [Sweden](SWE.md) | SEK | ILOSTAT (15–24, 25–34); Eurostat JVS (`cut@2024`) | Statistics Sweden `AM0110` (25–34) vs Eurostat LCI (`lc_lci_r2_q`) — agree (down) | OECD CPI (all households; IMF A; owner costs incl. mortgage interest) | OECD CPI rent (comparable) | BIS RPPI; ECB MIR | Live (4 metro areas; reader types rent) | 2024 vacancy survey break ends open jobs at 2023; 2025 long-term jobless unreliable; rent squeeze vs 2nd count neutral (`level`) |
| [Poland](POL.md) | PLN | ILOSTAT (15–24, 25–34; `2026-Q2`); Eurostat JVS (`2026-Q2`) | Eurostat LCI (`lc_lci_r2_q`, all workers, `cmp=0`) vs OECD annual wages — agree (up) | OECD CPI + GUS monthly CPI (2026 YoY; IMF A; owner not counted) | Eurostat HICP `prc_hicp_minr` (comparable) | BIS RPPI (flats only); ECB MIR | Live (3 cities; reader types rent) | 2019 & 2021 breaks; ILOSTAT stops at `2026-Q2` (source change in `2026-Q3`) |
| [China](CHN.md) | CNY | ILOSTAT modelled est. (15–24, `cmp=0`); no 25–34, long-term, or open jobs | NBS urban non-private (all workers, `cmp=0`) vs NBS urban private — agree (up) | OECD CPI (all households; IMF B; owner as-if-rented) | None (no comparable official 2019 series) | BIS 70-city existing homes (urban); manual PBoC MPR (`cmp=0`) | Whole country (reader types price) | Modelled jobs & urban-only wages excluded from counts; no rent index; IMF B (weights not published) |
| [India](IND.md) | INR | ILOSTAT PLFS (15–24, 25–34; `cut@2025`); QB-31 standalone; no open jobs | ILOSTAT PLFS (25–34, `cmp=0`, ends 2024) vs Economic Survey `2017-18→2023-24` — split (up vs down) | MoSPI base-2024 linked all-items CPI (IMF B; owner rents-in-towns) | MoSPI base-2012 urban housing proxy (`cmp=0`, no rent squeeze) | BIS RPPI (urban); manual RBI Table 9 (starts Apr 2020, no 2019) | `pending_permission` (50 cities, manual price) | Jan 2025 PLFS break ends jobs/NEET/pay at 2024; 24/49 stamp duty rows estimated; NHB RESIDEX behind `ENABLE_NHB_RESIDEX` |

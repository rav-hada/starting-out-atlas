"""Portugal ("PRT") housing prices, rents, 2026 take-home pay, deposit rate and buying rules.

All city prices and rents come from Statistics Portugal (INE, ine.pt) under Creative Commons CC BY 4.0:
  https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en
  "all data made available on this website is free of charge and can be used and reused by the users in
  accordance with the Creative Commons CC BY Attribuition 4.0 license provided that the source is acknowledged"

Routes tested (27 December 2026), AGENTS.md rule 6:
- City home prices (Lisbon, Porto, Braga, Coimbra, Faro; EUR/m2, rolling 12 months, quarterly):
  1. INE JSON API varcd=0012234 (Methodology 2022, NUTS 2024, Category H1 = Total family dwellings,
     Dim1=T, Dim2=1A01106,11A1312,1120303,1920603,1500805, Dim3=H1): HTTP 200, 27 quarters 2019-Q4 to 2026-Q2,
     updated 2026-10-23. Cross-checked exact euro match with:
     - INE varcd=0012255 (Annual, Methodology 2022, NUTS 2024): 2019 == 0012234 2019-Q4 and
       2025 == 0012234 2025-Q4 for all 5 municipalities.
     - INE varcd=0014763 (Quarterly, Methodology 2022, NUTS 2024 geography 2025, 2026-Q1..2026-Q2):
       2026-Q2 == 0012234 2026-Q2 for all 5 municipalities.
  2. dados.gov.pt catalogue API (https://dados.gov.pt/api/1/datasets/?q=...): HTTP 200, confirmed all varcd
     codes and pindica.jsp endpoints above.
  Note: INE pindica.jsp rate-limits rapid bursts with HTTP 429; using one filtered request per indicator
  stays well within limits. Also note Dim3=H.1 fails with INE error Cod 4; the valid API code is H1.
- City rents (Lisbon, Porto, Braga, Coimbra, Faro; EUR/m2, new lease contracts, rolling 12 months, quarterly):
  1. INE JSON API varcd=0014696 (2026 Methodology, NUTS 2024, Dim1=T, Dim2=5 municipalities): HTTP 200,
     26 quarters 2020-Q1 to 2026-Q2, updated 2026-09-29. All 5 cities present (including Faro).
     No 2019 exists under the 2026 Methodology; older 2021 Methodology (varcd=0009817, semi-annual,
     NUTS 2013, 2017H2-2023H2) is intentionally not mixed in (one definition per series).
  2. INE varcd=0014706 / 0014704 / 0014702 (Municipalities >100k inhabitants): HTTP 200, but omit Faro.
  3. INE varcd=0014771 (geography 2025): HTTP 200, only 2026-Q1..2026-Q2.
- Mortgage rates: already covered by pipeline/sources/mortgage_rates.py (ECB MIR.M.PT.B.A2C.A.R.A.2250.EUR.N).
- Deposit rate: ECB Data Portal MIR.M.PT.B.L22.A.R.A.2250.EUR.N (CSV, no key): HTTP 200.
- Share-fund long-run assumption: no Portuguese regulator (CMVM, ASF, Banco de Portugal) publishes an official
  forward-looking nominal expected return for equity/share funds.
  - todoscontam.pt/simulador-da-poupanca: HTTP 403 to scripts; calculator takes user-entered TANB only.
  - CMVM investor portal states historical performance only, no forward-looking rate.
  - OECD Pensions at a Glance 2025 (2.5% real net return + 2.0% inflation): landing page HTTP 200 once then
    HTTP 403; chapter/DOI URLs HTTP 403.
  - Proposal: reuse EU Member State government illustration already verified in
    data/manual/savings_assumptions.json (bmf_fund_example, 5.0% nominal before costs and tax, HTTP 200),
    explicitly labelled as a German Finance Ministry illustrative figure rather than a Portuguese rule.
- Tax and legal rules (2026), verified directly on Autoridade Tributaria (info.portaldasfinancas.gov.pt):
  - CIRS Art. 68 (IRS 2026 brackets, amended by Decreto-Lei n. 212/2026, 4 Nov 2026, retroactive to 1 Jan 2026): HTTP 200.
  - CIRS Art. 68-A (solidarity surcharge 2.5% / 5%): HTTP 200.
  - CIRS Art. 25 (specific deduction 8.54 * IAS or actual compulsory SS): HTTP 200.
  - CIRS Art. 70 (minimo de existencia, ref 12,880 EUR = 14 * 920 EUR SMN 2026): HTTP 200.
  - Portaria n. 480-A/2025/1 (IAS 2026 = 537.13 EUR): verified via Diário da República search result
    (diariodarepublica.pt SPA shell returns HTTP 200, 2,346 bytes, JS-rendered).
  - Seguranca Social employee contribution rate 11% (general regime): verified via gov.pt/seg-social.pt
    (seg-social.pt/taxa-contributiva returns HTTP 307).
  - Cross-check vs OECD Taxing Wages 2025 (SDMX DSD_TAX_WAGES_COU@DF_TW_COU v2.1, HTTP 200):
    single childless employee at AW67 (16,250.17), AW100 (24,253.98) and AW167 (40,504.15) match
    to 0.00 EUR net (tax diff 0.00, 0.00, 0.01 EUR) when applying the same statutory formula without
    the receipt-dependent 250 EUR Art. 78-B general-expenses credit.
  - CIMT Art. 17 (IMT 2026 mainland HPP standard & IMT Jovem brackets, Lei n. 73-A/2025, 30 Dec 2025): HTTP 200.
  - Imposto do Selo Verba 1.1 (0.8% acquisition stamp duty; exempt up to 330,539 EUR under IMT Jovem):
    info.portaldasfinancas.gov.pt/selo/Pages/{selo,codselo,tabela_geral,selo_tabela,tab_geral}.aspx return HTTP 404;
    selo18.aspx returns SharePoint shell; verified via Lei n. 150/99 (DRE consolidated legislation).
  - Casa Pronta (IRN) fees (375 EUR purchase only; 700 EUR purchase + mortgage):
    justica.gov.pt/Servicos/Casa-pronta failed connection; www2.gov.pt/servicos/casa-pronta returned HTTP 502.
  - Banco de Portugal Recomendacao Macroprudencial n. 1/2026 (effective 1 Aug 2026: LTV 90% HPP,
    DSTI 45% lowered from 50% with 10% semiannual exception quota, max maturity 40 yr for age <=35 and
    35 yr for age >35, average maturity convergence toward 30 yr): bportugal.pt returns HTTP 403 to scripts
    (HTML pages and PDF), verified via official BdP search citations.
"""
from __future__ import annotations

import csv
import io
import json
import re

from . import take_home

ISO3 = "PRT"
INE_LICENCE_URL = "https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en"

# INE NUTS-2024 municipality codes -> site city names (English for Lisbon, matching GeoNames/site convention)
CITIES: dict[str, str] = {
    "1A01106": "Lisbon",
    "11A1312": "Porto",
    "1120303": "Braga",
    "1920603": "Coimbra",
    "1500805": "Faro",
}
_CITY_CODES = ",".join(CITIES)

SALES_VARCD = "0012234"
RENTS_VARCD = "0014696"
SALES_URL = (
    f"https://www.ine.pt/ine/json_indicador/pindica.jsp?op=2&varcd={SALES_VARCD}"
    f"&Dim1=T&Dim2={_CITY_CODES}&Dim3=H1&lang=EN"
)
RENTS_URL = (
    f"https://www.ine.pt/ine/json_indicador/pindica.jsp?op=2&varcd={RENTS_VARCD}"
    f"&Dim1=T&Dim2={_CITY_CODES}&lang=EN"
)
SALES_CACHE = "ine_prt_sales_0012234.json"
RENTS_CACHE = "ine_prt_rents_0014696.json"

ECB_DEPOSIT_URL = (
    "https://data-api.ecb.europa.eu/service/data/MIR/M.PT.B.L22.A.R.A.2250.EUR.N"
    "?format=csvdata&lastNObservations=12"
)
ECB_DEPOSIT_CACHE = "savings_ecb_prt.csv"

# Both INE series are medians of the 12 months up to each quarter, not of that quarter alone.
ROLLING_12M = {"ine_prt_sales", "ine_prt_rents"}

SOURCES = [
    {
        "id": "ine_prt_sales",
        "name": "Statistics Portugal (INE), median sale price per m2 of family dwellings, last 12 months (0012234)",
        "url": f"https://www.ine.pt/xurl/indx/{SALES_VARCD}/EN",
    },
    {
        "id": "ine_prt_rents",
        "name": "Statistics Portugal (INE), median rent per m2 of new lease contracts, last 12 months (0014696)",
        "url": f"https://www.ine.pt/xurl/indx/{RENTS_VARCD}/EN",
    },
    {
        "id": "pt_tax_law_2026",
        "name": "Portuguese personal income tax (CIRS, Decreto-Lei n. 212/2026) and Social Security law, 2026",
        "url": "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx",
    },
    {
        "id": "ecb_deposit_rates_prt",
        "name": "European Central Bank, bank interest rates on household term deposits, Portugal",
        "url": "https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.L22.A.R.A.2250.EUR.N",
    },
    {
        "id": "pt_cimt_2026",
        "name": "Autoridade Tributaria, IMT Code Art. 17 (mainland HPP and IMT Jovem, Lei n. 73-A/2025)",
        "url": "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx",
    },
]

RULE_SOURCES = [
    {
        "id": "bdp_macroprudential_2026",
        "name": "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (LTV, DSTI and maturity limits)",
        "url": "https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf",
    },
    {
        "id": "pt_imposto_selo",
        "name": "Stamp Duty Code (Lei n. 150/99, TGIS Verba 1.1: 0.8% acquisition duty)",
        "url": "https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777",
    },
    {
        "id": "pt_imt_jovem",
        "name": "Decreto-Lei n. 48-A/2024, IMT and Stamp Duty exemption for first-home buyers aged 35 or under",
        "url": "https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024",
    },
    {
        "id": "pt_casa_pronta",
        "name": "Ministry of Justice / IRN, Casa Pronta one-stop property deed and registration service",
        "url": "https://justica.gov.pt/Servicos/Casa-pronta",
    },
]

LICENCES = {
    "ine_prt_sales": {
        "publisher": "Instituto Nacional de Estatistica (Statistics Portugal)",
        "datasets": ["0012234 (Median value of dwellings sales in the last 12 months, Methodology 2022, EUR/m2, NUTS 2024)"],
        "licence": "CC BY 4.0",
        "licence_url": INE_LICENCE_URL,
        "status": "open",
        "checked": "2026-12-27",
    },
    "ine_prt_rents": {
        "publisher": "Instituto Nacional de Estatistica (Statistics Portugal)",
        "datasets": ["0014696 (Median house rental value of new lease agreements in the last 12 months, 2026 Methodology, EUR/m2, NUTS 2024)"],
        "licence": "CC BY 4.0",
        "licence_url": INE_LICENCE_URL,
        "status": "open",
        "checked": "2026-12-27",
    },
    "pt_tax_law_2026": {
        "publisher": "Portuguese Republic (Autoridade Tributaria e Aduaneira; Seguranca Social)",
        "datasets": [
            "CIRS Art. 68 (Decreto-Lei n. 212/2026)",
            "CIRS Art. 68-A",
            "CIRS Art. 25",
            "CIRS Art. 70",
            "Portaria n. 480-A/2025/1 (IAS 2026)",
            "Seguranca Social employee contribution 11%",
        ],
        "licence": "Portuguese official legislation and administrative codes (free public access, source cited)",
        "licence_url": "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx",
        "status": "open",
        "checked": "2026-12-27",
    },
    "ecb_deposit_rates_prt": {
        "publisher": "European Central Bank",
        "datasets": ["MIR.M.PT.B.L22.A.R.A.2250.EUR.N"],
        "licence": "ESCB statistics reuse policy: free with the source quoted, statistics not modified",
        "licence_url": "https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html",
        "status": "open",
        "checked": "2026-12-27",
    },
    "bdp_macroprudential_2026": {
        "publisher": "Banco de Portugal",
        "datasets": ["Recomendacao Macroprudencial n. 1/2026"],
        "licence": "Quoted with credit (official supervisory recommendation; bportugal.pt blocked HTTP 403 to scripts)",
        "licence_url": "https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf",
        "status": "quoted_with_credit",
        "checked": False,
    },
    "pt_cimt_2026": {
        "publisher": "Autoridade Tributaria e Aduaneira",
        "datasets": ["CIMT Art. 17 (Lei n. 73-A/2025)"],
        "licence": "Portuguese official legislation and administrative codes (free public access, source cited)",
        "licence_url": "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx",
        "status": "open",
        "checked": "2026-12-27",
    },
    "pt_imposto_selo": {
        "publisher": "Portuguese Republic (Diario da Republica)",
        "datasets": ["Codigo do Imposto do Selo (Lei n. 150/99), TGIS Verba 1.1"],
        "licence": "Portuguese official legislation (free public access, source cited)",
        "licence_url": "https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777",
        "status": "open",
        "checked": "2026-12-27",
    },
    "pt_imt_jovem": {
        "publisher": "Portuguese Republic (Diario da Republica)",
        "datasets": ["Decreto-Lei n. 48-A/2024 (updated by Lei n. 73-A/2025)"],
        "licence": "Portuguese official legislation (free public access, source cited)",
        "licence_url": "https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024",
        "status": "open",
        "checked": "2026-12-27",
    },
    "pt_casa_pronta": {
        "publisher": "Instituto dos Registos e do Notariado (IRN), Ministry of Justice",
        "datasets": ["Casa Pronta statutory fee schedule (Decreto-Lei n. 263-A/2007, as amended)"],
        "licence": "Quoted with credit (official service fee; site unreachable to script)",
        "licence_url": "https://justica.gov.pt/Servicos/Casa-pronta",
        "status": "quoted_with_credit",
        "checked": False,
    },
}

# Reuses the verified EU Member State (German Finance Ministry, Dec 2026) illustrative rate already in
# data/manual/savings_assumptions.json because no Portuguese regulator publishes a forward-looking equity return.
SHARE_FUND_PROPOSAL = {
    "iso3": ISO3,
    "kind": "share_fund",
    "rate_pct": 5.0,
    "period": "2026",
    "label": "Euro-area government illustration (German Finance Ministry), before costs and tax",
    "source_id": "bmf_fund_example",
    "url": "https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2026/12/Inhalte/Kapitel-2-Analysen/2-2-finanzbildung-fuer-alle-lebensphasen.html",
    "quote": "Bei einer rein rechnerisch angenommenen jährlichen Wertentwicklung von 3 Prozent würden daraus rund 46.000 Euro, bei 5 Prozent rund 76.000 Euro – vor Kosten und Steuern und ohne Aussage über künftige Renditen.",
    "read": "official page (German Finance Ministry; no Portuguese regulator publishes an official expected equity return)",
}

# ---- Statutory 2026 Portugal lending rules & buying costs ----

# IMT 2026 mainland Portugal (Continente), HPP standard table (CIMT Art. 17(1)(a), Lei n. 73-A/2025).
# Tuples: (lower_bound_eur, marginal_rate_pct, flat_rate_if_above_eur_or_None)
IMT_2026_STANDARD = (
    (0, 0.0, None),
    (106_346, 2.0, None),
    (145_470, 5.0, None),
    (198_347, 7.0, None),
    (330_539, 8.0, None),
    (660_982, None, 6.0),
    (1_150_853, None, 7.5),
)
# IMT Jovem 2026 mainland Portugal (first HPP, age <= 35, not IRS dependent; CIMT Art. 17(1)(b), DL 48-A/2024 + Lei 73-A/2025).
IMT_2026_JOVEM = (
    (0, 0.0, None),
    (330_539, 8.0, None),
    (660_982, None, 6.0),
    (1_150_853, None, 7.5),
)
IMT_JOVEM_FULL_EXEMPT_CAP = 330_539
IMT_JOVEM_PARTIAL_CAP = 660_982
IMPOSTO_SELO_ACQ_PCT = 0.8  # TGIS Verba 1.1; exempt on value up to IMT_JOVEM_FULL_EXEMPT_CAP for IMT Jovem buyers
CASA_PRONTA_PURCHASE_ONLY_EUR = 375
CASA_PRONTA_WITH_MORTGAGE_EUR = 700

RULES = [
    ("PRT", "max_payment_share_net", "", 45, "percent", 0,
     "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (effective 1 August 2026): limit on "
     "debt payments lowered from 50% to 45% of net monthly income, with up to 10% of new lending volume "
     "per half-year permitted above the limit as documented exceptions"),
    ("PRT", "deposit_share", "", 10, "percent", 0,
     "Banco de Portugal, Macroprudential Recommendation n. 1/2026: loans of at most 90% of the home's "
     "value for a main residence (80% for other purposes), measured on the lower of purchase price and "
     "bank valuation"),
    ("PRT", "loan_years", "", 30, "years", 1,
     "Banco de Portugal macroprudential guideline: average new-loan maturity convergence target of 30 years. "
     "Maximum allowed maturity is 40 years for borrowers aged 35 or under and 35 years for borrowers over 35 "
     "(Recommendation n. 1/2026)"),
    ("PRT", "max_loan_years_upto_35", "", 40, "years", 0,
     "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 40 years where the oldest "
     "borrower is aged 35 or under"),
    ("PRT", "max_loan_years_over_35", "", 35, "years", 0,
     "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 35 years where the oldest "
     "borrower is over 35"),
    ("PRT", "fix_years", "", 0, "years", 1,
     "Portuguese mortgages are predominantly variable or mixed-rate; the European Central Bank rate shown "
     "covers all fixation periods"),
    ("PRT", "stamp_duty_share", "", 0.8, "percent", 0,
     "Stamp duty (Imposto do Selo, General Stamp Duty Table item 1.1): 0.8% on acquisition price (or the "
     "property's tax value if higher). Exempt up to EUR 330,539 for eligible first-home buyers aged 35 or "
     "under under the young buyers' relief (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). "
     "Separate 0.6% stamp duty on mortgage principal (>5 yr) is not included in the acquisition share"),
    ("PRT", "buying_fees", "", CASA_PRONTA_WITH_MORTGAGE_EUR, "eur", 0,
     "Casa Pronta one-stop deed service (Institute of Registries and Notary) statutory fee: EUR 700 for "
     "purchase plus mortgage registration (EUR 375 for purchase only), single property; does not include "
     "bank appraisal or mortgage arrangement fees"),
    ("PRT", "price_rent_growth", "", 2, "percent", 1,
     "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)"),
    ("PRT", "upkeep_share", "", 1, "percent", 1,
     "Assumption: upkeep costs 1% of the price a year"),
    ("PRT", "selling_cost_share", "", 5, "percent", 1,
     "Assumption: typical estate-agent fee paid by the seller when selling (no statutory rate)"),
]


def imt_band_rows() -> list[dict]:
    """The standard main-home IMT table as tax bands: `stamp_duty` rows tax the part above `over`; a `stamp_duty_flat`
    row taxes the whole price once the price is above its `over`."""
    return [{"iso3": ISO3, "kind": "stamp_duty_flat" if flat is not None else "stamp_duty", "region": "", "over": over,
             "rate_pct": flat if flat is not None else rate, "period": "2026", "source_id": "pt_cimt_2026"}
            for over, rate, flat in IMT_2026_STANDARD]


def _progressive_with_flat(table, price: float) -> float:
    """Compute IMT from (lower_bound, marginal_pct, flat_pct) brackets."""
    if price <= 0:
        return 0.0
    for over, _, flat in reversed(table):
        if flat is not None and price > over:
            return price * flat / 100
    brackets = [[over, rate] for over, rate, flat in table if flat is None]
    return take_home.progressive(brackets, price)


def imt_2026(price: float, *, jovem: bool = False) -> float:
    """Mainland Portugal 2026 IMT (EUR) for a main permanent residence (HPP).

    Standard table: CIMT Art. 17(1)(a). IMT Jovem (first HPP, age <= 35, not IRS dependent): CIMT Art. 17(1)(b),
    exempt up to EUR 330,539 and 8% marginal on the slice to EUR 660,982; standard flat rates above EUR 660,982.
    """
    return round(_progressive_with_flat(IMT_2026_JOVEM if jovem else IMT_2026_STANDARD, price), 2)


def buying_costs_2026(price: float, *, jovem: bool = False, with_mortgage: bool = True) -> dict[str, float]:
    """Breakdown of mainland Portugal 2026 statutory buyer transaction costs (EUR)."""
    imt = imt_2026(price, jovem=jovem)
    if jovem and price <= IMT_JOVEM_FULL_EXEMPT_CAP:
        stamp = 0.0
    elif jovem and price <= IMT_JOVEM_PARTIAL_CAP:
        stamp = round((price - IMT_JOVEM_FULL_EXEMPT_CAP) * IMPOSTO_SELO_ACQ_PCT / 100, 2)
    else:
        stamp = round(price * IMPOSTO_SELO_ACQ_PCT / 100, 2)
    fees = float(CASA_PRONTA_WITH_MORTGAGE_EUR if with_mortgage else CASA_PRONTA_PURCHASE_ONLY_EUR)
    return {
        "imt": imt,
        "imposto_selo": stamp,
        "casa_pronta": fees,
        "total": round(imt + stamp + fees, 2),
        "total_pct": round(100 * (imt + stamp + fees) / price, 2) if price > 0 else 0.0,
    }


# ---- INE Portugal (prices & rents) ----

_QUARTER_RE = re.compile(r"^([1-4])(?:st|nd|rd|th) Quarter (\d{4})$")


def _quarter_date(label: str) -> str:
    m = _QUARTER_RE.fullmatch(label.strip())
    if not m:
        raise ValueError(f"INE Portugal: unexpected period label {label!r}")
    return f"{m.group(2)}-Q{m.group(1)}"


def _check_ine_json(body: bytes, *, varcd: str) -> None:
    doc = json.loads(body)
    if not isinstance(doc, list) or not doc:
        raise ValueError(f"INE {varcd}: reply is not a non-empty list")
    item = doc[0]
    if "Verdadeiro" not in item.get("Sucesso", {}):
        raise ValueError(f"INE {varcd}: API error {item.get('Sucesso')}")
    if item.get("IndicadorCod") not in (None, varcd):
        raise ValueError(f"INE {varcd}: unexpected indicator {item.get('IndicadorCod')!r}")
    if not item.get("Dados"):
        raise ValueError(f"INE {varcd}: empty Dados payload")


def _parse_ine_series(text: str, *, varcd: str, source_id: str, is_price: bool) -> list[dict]:
    _check_ine_json(text.encode("utf-8"), varcd=varcd)
    dados = json.loads(text)[0]["Dados"]
    out = []
    for period_label, entries in dados.items():
        date_str = _quarter_date(period_label)
        seen_cities = set()
        for entry in entries:
            geo = entry.get("geocod", "")
            if geo not in CITIES:
                continue
            if is_price and entry.get("dim_3") not in (None, "H1"):
                continue
            raw_val = entry.get("valor")
            if raw_val in (None, "", "null"):
                continue
            city = CITIES[geo]
            if city in seen_cities:
                raise ValueError(f"INE {varcd}: duplicate city {city} in {date_str}")
            seen_cities.add(city)
            val = round(float(raw_val)) if is_price else round(float(raw_val), 2)
            row = {
                "iso3": ISO3,
                "city": city,
                "date": date_str,
                "value": val,
                "unit": "eur_per_sqm",
                "source_id": source_id,
                "period_type": "four_quarters",  # a 12-month median up to the quarter
                "is_estimate": False,
                "is_provisional": False,
            }
            if is_price:
                row.update({"state": "", "avg_size": None, "sales": None, "estimate": 0})
            out.append(row)
        missing = set(CITIES.values()) - seen_cities
        if missing:
            raise ValueError(f"INE {varcd} ({date_str}): missing cities {sorted(missing)}")
    if not out:
        raise ValueError(f"INE {varcd}: no observations parsed")
    return sorted(out, key=lambda r: (r["city"], r["date"]))


def parse_prices(text: str) -> list[dict]:
    return _parse_ine_series(text, varcd=SALES_VARCD, source_id="ine_prt_sales", is_price=True)


def parse_rents(text: str) -> list[dict]:
    return _parse_ine_series(text, varcd=RENTS_VARCD, source_id="ine_prt_rents", is_price=False)


def fetch_prices(cache) -> list[dict]:
    """Quarterly rolling-12-month median sale price (EUR/m2) for Lisbon, Porto, Braga, Coimbra, Faro (2019-Q4+)."""
    text = cache.text(SALES_URL, SALES_CACHE, check=lambda b: _check_ine_json(b, varcd=SALES_VARCD))
    return parse_prices(text)


def fetch_rents(cache) -> list[dict]:
    """Quarterly rolling-12-month median rent (EUR/m2) of new leases for Lisbon, Porto, Braga, Coimbra, Faro (2020-Q1+)."""
    text = cache.text(RENTS_URL, RENTS_CACHE, check=lambda b: _check_ine_json(b, varcd=RENTS_VARCD))
    return parse_rents(text)


# ---- ECB MIR deposit rate ----

def parse_ecb_deposit(text: str) -> dict:
    """Latest monthly household term-deposit rate (new business, EUR), Portugal."""
    want = "MIR.M.PT.B.L22.A.R.A.2250.EUR.N"
    rows = list(csv.DictReader(io.StringIO(text)))
    if not rows or {r.get("KEY") for r in rows} != {want}:
        raise ValueError(f"ECB MIR deposit: expected series {want}")
    seen = sorted((r["TIME_PERIOD"], r["OBS_VALUE"]) for r in rows if r.get("OBS_VALUE"))
    if not seen:
        raise ValueError(f"ECB MIR deposit: no observations in {want}")
    period, rate = seen[-1]
    return {
        "iso3": ISO3,
        "kind": "savings_account",
        "rate_pct": round(float(rate), 2),
        "period": period,
        "label": "new term deposits of households, average",
        "source_id": "ecb_deposit_rates_prt",
    }


def fetch_deposits(cache) -> list[dict]:
    """Single-element list containing Portugal's latest ECB MIR household term deposit rate."""
    return [parse_ecb_deposit(cache.text(ECB_DEPOSIT_URL, ECB_DEPOSIT_CACHE))]


# ---- Statutory 2026 Portuguese take-home pay ----

IRS_2026_YEAR = 2026
PT_IAS_2026 = 537.13  # Portaria n. 480-A/2025/1, 30 Dec 2025
PT_SMN_2026_MONTHLY = 920.0
PT_MIN_EXISTENCE_REF_2026 = 14 * PT_SMN_2026_MONTHLY  # 12,880.00 EUR (higher than 1.5 * 14 * 537.13 = 11,279.73)
PT_SPECIFIC_DEDUCTION_FLOOR_2026 = round(8.54 * PT_IAS_2026, 2)  # 4,587.09 EUR (CIRS Art. 25)
PT_SS_EMPLOYEE_PCT = 11.0  # General dependent-worker regime, uncapped
PT_DGF_CREDIT_LIMIT = 250.0  # CIRS Art. 78-B limit (used in Art. 70 L threshold only; receipt credit omitted)

# CIRS Art. 68(1), Decreto-Lei n. 212/2026 (4 Nov 2026, retroactive to 1 Jan 2026): [[over_eur, rate_pct], ...]
IRS_2026_BRACKETS = (
    (0, 12.20),
    (8_342, 15.20),
    (12_587, 20.70),
    (17_838, 23.60),
    (23_089, 30.60),
    (29_397, 34.60),
    (43_090, 43.10),
    (46_566, 44.60),
    (86_634, 48.00),
)
# CIRS Art. 68-A additional solidarity surcharge on taxable income
IRS_2026_SOLIDARITY = (
    (80_000, 2.50),
    (250_000, 5.00),
)
_PT_TOP_GROSS = 200_000


def _min_existence_abatimento(gross: float, specific_ded: float) -> float:
    """CIRS Art. 70(2)-(3) statutory abatement to taxable income for a single employee."""
    ref = PT_MIN_EXISTENCE_REF_2026
    lim1 = float(IRS_2026_BRACKETS[1][0])  # 8,342 EUR
    t1 = IRS_2026_BRACKETS[0][1] / 100  # 0.122
    dgf_equiv = PT_DGF_CREDIT_LIMIT / t1
    cap_l = ref - (dgf_equiv / 3.60) + (lim1 / 3.60)  # 14,628.01 EUR
    if gross <= ref:
        abat = ref - (specific_ded + dgf_equiv)
    elif gross <= cap_l:
        abat = ref - 2.60 * (gross - ref) - (specific_ded + dgf_equiv)
    else:
        abat = cap_l - lim1 - 1.35 * (gross - cap_l) - specific_ded
    return min(max(0.0, abat), max(0.0, gross - specific_ded))


def pt_net(gross: float) -> float:
    """Annual net take-home pay (EUR) of a single childless employee in mainland Portugal, tax year 2026.

    Applies CIRS Art. 25 (specific deduction = max(8.54 * IAS, 11% SS)), Art. 70 (minimo de existencia
    abatimento), Art. 68 (Decreto-Lei n. 212/2026), Art. 68-A (solidarity surcharge), and 11% employee
    Seguranca Social. Omits receipt-based Art. 78-B (max EUR 250) and IRS Jovem, matching OECD Taxing Wages
    standard tax relief methodology (verified to 0.00 EUR net on 2025 AW67/AW100/AW167).
    """
    if gross <= 0:
        return 0.0
    ssc = gross * PT_SS_EMPLOYEE_PCT / 100
    specific_ded = max(PT_SPECIFIC_DEDUCTION_FLOOR_2026, ssc)
    abat = _min_existence_abatimento(gross, specific_ded)
    taxable = max(0.0, gross - specific_ded - abat)
    irs = take_home.progressive(IRS_2026_BRACKETS, taxable)
    solidarity = sum(
        max(0.0, min(taxable, hi) - lo) * rate / 100
        for (lo, rate), hi in zip(IRS_2026_SOLIDARITY, (250_000, float("inf")))
    )
    return max(0.0, gross - ssc - irs - solidarity)


def _pt_kinks() -> list[float]:
    ded = PT_SPECIFIC_DEDUCTION_FLOOR_2026
    lim1 = float(IRS_2026_BRACKETS[1][0])
    dgf_equiv = PT_DGF_CREDIT_LIMIT / (IRS_2026_BRACKETS[0][1] / 100)
    cap_l = PT_MIN_EXISTENCE_REF_2026 - (dgf_equiv / 3.60) + (lim1 / 3.60)
    kinks = [
        PT_MIN_EXISTENCE_REF_2026,
        cap_l,
        cap_l + (cap_l - lim1 - ded) / 1.35,  # where Art. 70 abatement reaches zero (~15,886 EUR)
        ded / (PT_SS_EMPLOYEE_PCT / 100),  # where 11% SS overtakes 8.54 * IAS (~41,701 EUR)
    ]
    for over, _ in (*IRS_2026_BRACKETS[1:], *IRS_2026_SOLIDARITY):
        # Bracket edges in taxable income map to gross = over + ded (if <= 41,701) or over / 0.89 (if above)
        g_floor = over + ded
        kinks.append(g_floor if g_floor <= ded / 0.11 else over / 0.89)
    return kinks


def take_home_rows() -> list[dict]:
    """Rows for data/clean/home_take_home.csv (single childless employee, mainland Portugal, 2026)."""
    return [
        {"iso3": ISO3, "region": "", "year": IRS_2026_YEAR, "gross": g, "net": n, "source_id": "pt_tax_law_2026"}
        for g, n in take_home.points(pt_net, _PT_TOP_GROSS, _pt_kinks(), start_step=2_500)
    ]

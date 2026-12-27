"""Canada ("CAN") housing prices, rents, 2026 take-home pay, deposit rate, share-fund assumption and rules.

Routes tested (27 December 2026), AGENTS.md rule 6:
- Mortgage rates: Bank of Canada Valet group A4_RATES_MORTGAGES (already wired in pipeline/sources/home_rates.py as
  `boc_rates`, kept in data/clean/home_rates.csv and home_rate_steps.csv through 2026-10: uninsured 5yr+ fixed 4.73%,
  insured 5yr+ fixed 4.29%). Not duplicated here.
- City home prices (Toronto, Vancouver, Montreal, Calgary, Ottawa):
  * Route 1 (StatCan CHSP, WDS getCubeMetadata / getDataFromCubePidCoordAndLatestNPeriods):
    - 46-10-0093-01 (2022-2024, current) and 46-10-0094-01 (2022-2024, current): HTTP 200, Statistics Canada Open
      Licence, median assessment value in CAD. REJECTED as primary series for two fatal reasons: (1) Quebec / Montreal
      is absent entirely; (2) Ontario's MPAC property assessments are frozen at January 1, 2016 values, so 2024 values
      read $580,000 for Toronto and $360,000 for Ottawa (vs. $980,000 and $548,000 in the May 2021 Census). Calgary
      ($528,000) and Vancouver ($1,230,000) update annually, making the table non-comparable across cities.
    - 46-10-0053-01 / 46-10-0054-01 (2018-2022, archived): same 4 CMAs, no Montreal.
    - 46-10-0030-01 (2018-2024, current): province-level only (no CMAs, no Quebec).
    - 46-10-0099-01 (2021-2023, current): Vancouver only among the five target CMAs.
    - 46-10-0057-01 (2018 only): single stale year.
  * Route 2 (StatCan Census 2021, table 98-10-0256-01 via WDS): HTTP 200, Statistics Canada Open Licence.
    Covers ALL FIVE CMAs uniformly (Toronto, Vancouver, Montreal, Calgary, Ottawa-Gatineau) with median owner-estimated
    dwelling value in May 2021 CAD (`cad_median_home`, period "2021"). CHOSEN because it is official, openly licensed,
    uniform across all five CMAs including Montreal, and free of Ontario's 2016 assessment freeze. Caveat: May 2021
    owner-estimated value, not current sale prices. (Tables 98-10-0254-01 / 98-10-0255-01 hold shelter costs and
    shelter-cost-to-income ratios, not dwelling values.)
  * Route 3 (CMHC Housing Market Information Portal / open.canada.ca CKAN):
    - open.canada.ca CKAN API (HTTP 200): CMHC publishes starts/completions/unoccupied counts, no bulk CMA resale price
      CSV/API.
    - cmhc-schl.gc.ca absorbed-unit-prices guessed URLs: HTTP 404.
    - www03.cmhc-schl.gc.ca/hmip-pimh/en: HTTP 200 HTML/JS interactive portal only; no direct bulk CSV endpoint.
  * Commercial benchmark checked for licence only: CREA MLS HPI terms forbid redistribution/publication without prior
    written consent (https://www.crea.ca/terms/). Not used.
- City rents (Toronto, Vancouver, Montreal, Calgary, Ottawa):
  * StatCan / CMHC Rental Market Survey table 34-10-0133-01 via WDS: HTTP 200, Statistics Canada Open Licence.
    Annual average monthly rent (2019-2026) for 2-bedroom apartment structures of 3+ units in all five CMAs, including
    Ottawa-Gatineau (Ontario/Quebec) CMA to match Census 2021 geography. (ON part alone in 2026 is CAD 2,040 vs.
    CAD 1,867 combined CMA.)
  * Secondary table 46-10-0092-01 (quarterly asking/paid rent, 2019-Q1 to 2026-Q3) is marked experimental by StatCan
    and is already used nationally in pipeline/sources/statcan.py; 34-10-0133-01 is used here as the official survey.
- Deposit/GIC rate: Bank of Canada Valet API CSV for V80691339 (1-year GIC, chartered banks, weekly): HTTP 200,
  cached as `savings_boc.csv`. Latest verified: 2026-12-09, 2.45%.
- Share-fund assumption: Institute of Financial Planning & FP Canada, 2026 Projection Assumption Guidelines
  (https://institutpf.org/en/projection-assumption-guidelines, HTTP 200; PDF:
  https://institutpf.org/assets/Documents/Normes-projection/InstituteFP-PAG2026.pdf). Nominal Canadian equities return
  6.30% a year before administrative and investment management fees (10+ year horizon). Note: professional
  financial-planning standards body guideline, not a government statute or central-bank forecast.
- Take-home pay (2026 statutory, single employee, no dependants): worked out from CRA 2026 federal brackets (Bill C-4,
  14.0% lowest bracket), CPP/CPP2, EI, provincial brackets/credits/reductions (ON incl. surtax and Ontario Health
  Premium; BC incl. Budget 2026 tax reduction; QC incl. 16.5% federal abatement, QPP/QPP2, QPIP, workers' deduction;
  AB). Note: canada.ca pages timed out for scripts on 27 Dec 2026; provincial pages returned HTTP 200 on
  revenuquebec.ca, www2.gov.bc.ca, and alberta.ca. Cross-checked against OECD Taxing Wages 2025 SDMX API (CAN, S_C0,
  AW67/100/167 in Ontario).
- 25-34 annual wage check: StatCan table 11-10-0239-01 (Canadian Income Survey, 2024, Canada, ages 25-34) reports
  mean CAD 56,900 / median CAD 49,400 employment income and mean CAD 57,200 / median CAD 50,300 wages, salaries and
  commissions (excl. zeros). Because CIS mixes part-time, part-year and student earners and lags in constant 2024 CAD,
  it is NOT a substitute for full-time-equivalent gross pay. Use `oecd_wages` (age="all", 2025 CAD 85,588 FTE gross)
  for `home_pay`.
- Official rules URLs tested 27 Dec 2026:
  * HTTP 200: osfi-bsif.gc.ca MQR page, cmhc-schl.gc.ca affordability calculator, ontario.ca/document/land-transfer-tax,
    toronto.ca MLTT page, www2.gov.bc.ca PTT page, alberta.ca/land-titles-overview, alberta.ca/land-titles,
    institutpf.org/en/projection-assumption-guidelines.
  * HTTP 404: montreal.ca/en/topics/transfer-duties, alberta.ca/land-titles-fees,
    osfi-bsif.gc.ca/.../guideline-b-20-2017.
  * Script timeout: canada.ca FCA down-payment / qualifying-rate / CRA FAQ pages (and bankofcanada.ca/terms/ 403).
"""
from __future__ import annotations

import csv
import io
import json

from . import take_home

WDS = "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromCubePidCoordAndLatestNPeriods"

SOURCES = [
    {"id": "statcan_census_homes",
     "name": "Statistics Canada, Census 2021: owner-estimated value of dwelling (table 98-10-0256-01)",
     "url": "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810025601"},
    {"id": "statcan_cmhc_rents",
     "name": "Statistics Canada / CMHC, Rental Market Survey: average rents (table 34-10-0133-01)",
     "url": "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410013301"},
    {"id": "ca_tax_law_2026",
     "name": "CRA, Revenu Québec, and provincial income tax law, 2026 (ON, BC, QC, AB)",
     "url": "https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/"},
    {"id": "boc_deposit_rates",
     "name": "Bank of Canada, chartered bank 1-year GIC posted rate (V80691339)",
     "url": "https://www.bankofcanada.ca/valet/observations/V80691339/csv"},
    {"id": "ifp_fpcanada_pag",
     "name": "Institute of Financial Planning & FP Canada, 2026 Projection Assumption Guidelines",
     "url": "https://institutpf.org/en/projection-assumption-guidelines"},
    # Transfer tax schedules: their slices are tax bands (ltt_band_rows).
    {"id": "on_ltt", "name": "Ontario Ministry of Finance, Land Transfer Tax",
     "url": "https://www.ontario.ca/document/land-transfer-tax"},
    {"id": "toronto_mltt", "name": "City of Toronto, Municipal Land Transfer Tax (MLTT) rates and fees",
     "url": "https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/"},
    {"id": "bc_ptt", "name": "Province of British Columbia, Property Transfer Tax",
     "url": "https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax"},
    {"id": "montreal_mutation", "name": "City of Montreal, how property transfer duties are calculated (2026 brackets)",
     "url": "https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279"},
    {"id": "ab_land_titles", "name": "Government of Alberta, Land Titles fees and procedures",
     "url": "https://www.alberta.ca/land-titles-overview"},
]

LICENCES = {
    "statcan_census_homes": {
        "publisher": "Statistics Canada",
        "datasets": ["98-10-0256-01"],
        "licence": "Statistics Canada Open Licence",
        "licence_url": "https://www.statcan.gc.ca/en/reference/licence",
        "status": "open",
        "checked": "2026-12-27",
    },
    "statcan_cmhc_rents": {
        "publisher": "Statistics Canada / Canada Mortgage and Housing Corporation",
        "datasets": ["34-10-0133-01"],
        "licence": "Statistics Canada Open Licence",
        "licence_url": "https://www.statcan.gc.ca/en/reference/licence",
        "status": "open",
        "checked": "2026-12-27",
    },
    "ca_tax_law_2026": {
        "publisher": "Canada Revenue Agency, Revenu Québec, and provincial finance ministries (ON, BC, AB)",
        "datasets": ["Income Tax Act (Bill C-4), CPP/EI 2026, Taxation Act (QC), QPP/QPIP 2026, provincial statutes"],
        "licence": "Statutory public law (parameters transcribed from published schedules)",
        "licence_url": "https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/",
        "status": "open",
        "checked": "2026-12-27",
    },
    "boc_deposit_rates": {
        "publisher": "Bank of Canada",
        "datasets": ["V80691339 (Guaranteed investment certificates, 1-year, weekly)"],
        "licence": "Bank of Canada terms: free use and distribution with attribution",
        "licence_url": "https://www.bankofcanada.ca/terms/",
        "status": "open",
        "checked": "2026-12-27",
    },
    "ifp_fpcanada_pag": {
        "publisher": "Institute of Financial Planning and FP Canada",
        "datasets": ["2026 Projection Assumption Guidelines"],
        "licence": "Quoted single benchmark rate with attribution to published guideline",
        "licence_url": "https://institutpf.org/en/projection-assumption-guidelines",
        "status": "quoted_with_credit",
        "checked": "2026-12-27",
    },
}

# Rule 19 typed metadata for downstream home.py / flip-card wiring.
PRICE_META = {
    "unit": "cad_median_home",
    "period_type": "year",
    "is_estimate": False,
    "is_provisional": False,
    "measure": "median owner-estimated value of occupied private dwellings, Census Metropolitan Area (May 2021 Census)",
}
RENT_META = {
    "unit": "cad_per_month",
    "period_type": "year",
    "is_estimate": False,
    "is_provisional": False,
    "measure": "average monthly rent, 2-bedroom apartment in structures of 3+ units, Census Metropolitan Area (CMHC RMS)",
}
DEPOSIT_META = {
    "kind": "savings_account",
    "period_type": "month",
    "is_estimate": False,
    "is_provisional": False,
    "label": "one-year guaranteed investment certificate (GIC), chartered bank posted rate",
}

FIRST_YEAR = 2019
YEAR = 2026


def _coord(*members: int) -> str:
    return ".".join(str(m) for m in list(members) + [0] * (10 - len(members)))


def _points(text: str):
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        o = item["object"]
        members = [int(x) for x in o["coordinate"].split(".")]
        for p in o["vectorDataPoint"]:
            if p.get("value") is not None:
                yield members, p


# ---- City home prices: StatCan Census 2021 (98-10-0256-01) ----
# Geo memberId -> (display name, province region code).
# Ottawa uses Ottawa-Gatineau CMA (Ont./Que.) to match CMHC rent table 34-10-0133-01 member 105.
PRICE_CITIES = {
    94: ("Toronto", "ON"),
    158: ("Vancouver", "BC"),
    35: ("Montreal", "QC"),
    117: ("Calgary", "AB"),
    81: ("Ottawa", "ON"),
}
# Dimensions: Geo, Condo status (1=total), Age of maintainer (1=total), Mortgage presence (1=total),
# Bedrooms (1=total), Statistics (1=value), Value (16=median dwelling value $), Structural type (1=total).
PRICES_REQ = [{"productId": 98100256, "coordinate": _coord(g, 1, 1, 1, 1, 1, 16, 1), "latestN": 1}
              for g in PRICE_CITIES]


def parse_prices(text: str) -> list[dict]:
    """Median owner-estimated value of all occupied dwellings, May 2021 Census, CAD."""
    out = []
    for m, p in _points(text):
        city, state = PRICE_CITIES[m[0]]
        out.append({
            "iso3": "CAN", "city": city, "state": state, "date": p["refPer"][:4],
            "value": round(float(p["value"])), "unit": "cad_median_home",
            "avg_size_sqm": "", "sales": "", "source_id": "statcan_census_homes", "estimate": 0,
        })
    missing = {c[0] for c in PRICE_CITIES.values()} - {r["city"] for r in out}
    if missing:
        raise ValueError(f"StatCan 98-10-0256: missing cities {', '.join(sorted(missing))}")
    order = [c[0] for c in PRICE_CITIES.values()]
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


def fetch_prices(cache) -> list[dict]:
    return parse_prices(cache.text(WDS, "statcan_98100256.json", post_json=PRICES_REQ))


# ---- City rents: StatCan / CMHC Rental Market Survey (34-10-0133-01) ----
# Geo memberId -> display name (Ottawa-Gatineau, Ontario/Quebec combined CMA matches Census 2021).
RENT_CITIES = {
    125: "Toronto",
    184: "Vancouver",
    46: "Montreal",
    146: "Calgary",
    105: "Ottawa",
}
# Dimensions: Geo, Type of structure (1=apartment structures of 3+ units), Type of unit (3=two-bedroom units).
RENTS_REQ = [{"productId": 34100133, "coordinate": _coord(g, 1, 3), "latestN": 12} for g in RENT_CITIES]


def parse_rents(text: str) -> list[dict]:
    """Average monthly rent of a 2-bedroom apartment (structures of 3+ units), CAD, from 2019."""
    out = []
    for m, p in _points(text):
        year = p["refPer"][:4]
        if int(year) < FIRST_YEAR:
            continue
        out.append({
            "iso3": "CAN", "city": RENT_CITIES[m[0]], "date": year,
            "value": round(float(p["value"])), "unit": "cad_per_month",
            "source_id": "statcan_cmhc_rents",
        })
    missing = set(RENT_CITIES.values()) - {r["city"] for r in out}
    if missing:
        raise ValueError(f"StatCan 34-10-0133: missing cities {', '.join(sorted(missing))}")
    order = list(RENT_CITIES.values())
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


def fetch_rents(cache) -> list[dict]:
    return parse_rents(cache.text(WDS, "statcan_34100133.json", post_json=RENTS_REQ))


# ---- Bank of Canada Valet deposit/GIC rate (V80691339: 1-year GIC, weekly) ----
BOC_GIC_SERIES = "V80691339"
BOC_GIC_URL = f"https://www.bankofcanada.ca/valet/observations/{BOC_GIC_SERIES}/csv?start_date=2025-01-01"


def parse_deposit(text: str) -> dict:
    """Latest chartered-bank 1-year GIC posted rate from Bank of Canada Valet CSV."""
    lines = list(csv.reader(io.StringIO(text)))
    meta = {r[0]: r[1] for r in lines if len(r) >= 2 and r[0] == BOC_GIC_SERIES}
    if "Guaranteed investment certificates, 1-year" not in meta.get(BOC_GIC_SERIES, ""):
        raise ValueError(f"Bank of Canada: {BOC_GIC_SERIES} is no longer the 1-year GIC series")
    head = next(i for i, r in enumerate(lines) if r and r[0] == "date")
    col = lines[head].index(BOC_GIC_SERIES)
    seen = sorted((r[0], float(r[col])) for r in lines[head + 1:] if len(r) > col and r[col].strip())
    if not seen:
        raise ValueError(f"Bank of Canada: no observations for {BOC_GIC_SERIES}")
    day, rate = seen[-1]
    return {
        "iso3": "CAN", "kind": "savings_account", "rate_pct": round(rate, 2), "period": day[:7],
        "label": "one-year guaranteed investment certificate, chartered banks' posted rate",
        "source_id": "boc_deposit_rates",
    }


def fetch_deposit(cache) -> dict:
    return parse_deposit(cache.text(BOC_GIC_URL, "savings_boc.csv"))


# Ready to append to data/manual/savings_assumptions.json["rows"]
SHARE_FUND = {
    "iso3": "CAN",
    "kind": "share_fund",
    "rate_pct": 6.3,
    "period": "2026",
    "label": "Institute of Financial Planning & FP Canada 2026 guideline for Canadian equities, before fees",
    "source_id": "ifp_fpcanada_pag",
    "url": "https://institutpf.org/en/projection-assumption-guidelines",
    "pdf_url": "https://institutpf.org/assets/Documents/Normes-projection/InstituteFP-PAG2026.pdf",
    "quote": ("The Projection Assumption Guidelines for 2026 are the following (before any adjustments for "
              "administrative and investment management fees): ... Canadian equities 6,30%"),
    "read": "official page",
}


# ---- Statutory 2026 Canadian take-home pay (single, no dependants) ----
FED = {
    "brackets": [[0, 14.0], [58_523, 20.5], [117_045, 26.0], [181_440, 29.0], [258_482, 33.0]],
    "bpa_max": 16_452, "bpa_min": 14_829, "bpa_start": 181_440, "bpa_end": 258_482,
    "employment_amount": 1_501,
    "credit_rate": 14.0,
    "qc_abatement": 0.165,
    "cpp_ybe": 3_500, "cpp_ympe": 74_600, "cpp_yampe": 85_000,
    "cpp_base_rate": 0.0495, "cpp_enh1_rate": 0.01, "cpp2_rate": 0.04,
    "qpp_base_rate": 0.053, "qpp_enh1_rate": 0.01, "qpp2_rate": 0.04,
    "ei_mie": 68_900, "ei_rate": 0.0163, "ei_qc_rate": 0.0130,
    "qpip_mie": 103_000, "qpip_rate": 0.00430,
}

PROVINCES = {
    "ON": {
        "brackets": [[0, 5.05], [53_891, 9.15], [107_785, 11.16], [150_000, 12.16], [220_000, 13.16]],
        "bpa": 12_989, "credit_rate": 5.05,
        "reduction_basic": 300, "surtax_t1": 5_818, "surtax_t2": 7_446,
    },
    "BC": {
        "brackets": [[0, 5.60], [50_363, 7.70], [100_728, 10.50], [115_648, 12.29], [140_430, 14.70],
                     [190_405, 16.80], [265_545, 20.50]],
        "bpa": 13_216, "credit_rate": 5.60,
        "reduction_max": 690, "reduction_start": 25_570, "reduction_rate": 0.0356,
    },
    "QC": {
        "brackets": [[0, 14.0], [54_345, 19.0], [108_680, 24.0], [132_245, 25.75]],
        "bpa": 18_952, "credit_rate": 14.0,
        "workers_ded_rate": 0.06, "workers_ded_max": 1_450,
    },
    "AB": {
        "brackets": [[0, 8.0], [61_200, 10.0], [154_259, 12.0], [185_111, 13.0], [246_813, 14.0], [370_220, 15.0]],
        "bpa": 22_769, "credit_rate": 8.0,
    },
}


def _bpa_federal(gross: float, p: dict = FED) -> float:
    if gross <= p["bpa_start"]:
        return p["bpa_max"]
    if gross >= p["bpa_end"]:
        return p["bpa_min"]
    share = (gross - p["bpa_start"]) / (p["bpa_end"] - p["bpa_start"])
    return p["bpa_max"] - (p["bpa_max"] - p["bpa_min"]) * share


def _ontario_health_premium(taxable: float) -> float:
    if taxable <= 20_000:
        return 0.0
    if taxable <= 25_000:
        return (taxable - 20_000) * 0.06
    if taxable <= 36_000:
        return 300.0
    if taxable <= 38_500:
        return 300.0 + (taxable - 36_000) * 0.06
    if taxable <= 48_000:
        return 450.0
    if taxable <= 48_600:
        return 450.0 + (taxable - 48_000) * 0.25
    if taxable <= 72_000:
        return 600.0
    if taxable <= 72_600:
        return 600.0 + (taxable - 72_000) * 0.25
    if taxable <= 200_000:
        return 750.0
    if taxable <= 200_600:
        return 750.0 + (taxable - 200_000) * 0.25
    return 900.0


def payroll_contributions(gross: float, region: str = "ON", fed: dict = FED) -> dict[str, float]:
    """Employee CPP/QPP (base, enhanced 1, tier 2), EI and QPIP (QC only)."""
    pensionable = max(0.0, min(gross, fed["cpp_ympe"]) - fed["cpp_ybe"])
    tier2 = max(0.0, min(gross, fed["cpp_yampe"]) - fed["cpp_ympe"])
    if region == "QC":
        base = pensionable * fed["qpp_base_rate"]
        enh1 = pensionable * fed["qpp_enh1_rate"]
        t2 = tier2 * fed["qpp2_rate"]
        ei = min(gross, fed["ei_mie"]) * fed["ei_qc_rate"]
        qpip = min(gross, fed["qpip_mie"]) * fed["qpip_rate"]
    else:
        base = pensionable * fed["cpp_base_rate"]
        enh1 = pensionable * fed["cpp_enh1_rate"]
        t2 = tier2 * fed["cpp2_rate"]
        ei = min(gross, fed["ei_mie"]) * fed["ei_rate"]
        qpip = 0.0
    return {"pension_base": base, "pension_enh": enh1 + t2, "ei": ei, "qpip": qpip}


def can_net(gross: float, region: str = "", fed: dict = FED, provinces: dict = PROVINCES) -> float:
    """Net annual take-home pay (CAD) of a single employee without dependants.
    Region "" uses Ontario (matching OECD Taxing Wages' reference province for Canada)."""
    if gross <= 0:
        return 0.0
    prov_code = region or "ON"
    prov = provinces[prov_code]
    pay = payroll_contributions(gross, prov_code, fed)
    fed_taxable = max(0.0, gross - pay["pension_enh"])
    fed_credits = (_bpa_federal(fed_taxable, fed) + min(gross, fed["employment_amount"])
                   + pay["pension_base"] + pay["ei"] + pay["qpip"]) * fed["credit_rate"] / 100
    fed_tax = max(0.0, take_home.progressive(fed["brackets"], fed_taxable) - fed_credits)
    if prov_code == "QC":
        fed_tax *= (1.0 - fed["qc_abatement"])
        workers = min(gross * prov["workers_ded_rate"], prov["workers_ded_max"])
        qc_taxable = max(0.0, gross - workers - pay["pension_base"] - pay["pension_enh"] - pay["qpip"])
        qc_credits = prov["bpa"] * prov["credit_rate"] / 100
        prov_tax = max(0.0, take_home.progressive(prov["brackets"], qc_taxable) - qc_credits)
    else:
        prov_taxable = fed_taxable
        prov_credits = (prov["bpa"] + pay["pension_base"] + pay["ei"]) * prov["credit_rate"] / 100
        basic = max(0.0, take_home.progressive(prov["brackets"], prov_taxable) - prov_credits)
        if prov_code == "ON":
            reduction = max(0.0, 2 * prov["reduction_basic"] - basic)
            after_red = max(0.0, basic - reduction)
            surtax = (0.20 * max(0.0, after_red - prov["surtax_t1"])
                      + 0.36 * max(0.0, after_red - prov["surtax_t2"]))
            prov_tax = after_red + surtax + _ontario_health_premium(prov_taxable)
        elif prov_code == "BC":
            reduction = max(0.0, prov["reduction_max"]
                            - prov["reduction_rate"] * max(0.0, prov_taxable - prov["reduction_start"]))
            prov_tax = max(0.0, basic - reduction)
        else:
            prov_tax = basic
    return gross - fed_tax - prov_tax - sum(pay.values())


def _kinks(region: str) -> list[float]:
    prov = PROVINCES[region or "ON"]
    k = [FED["cpp_ybe"], FED["ei_mie"], FED["cpp_ympe"], FED["cpp_yampe"], FED["employment_amount"],
         FED["bpa_start"], FED["bpa_end"], *(over for over, _ in FED["brackets"]),
         *(over for over, _ in prov["brackets"])]
    if (region or "ON") == "QC":
        k += [FED["qpip_mie"], 1_450 / 0.06]
    if (region or "ON") == "ON":
        k += [20_000, 25_000, 36_000, 38_500, 48_000, 48_600, 72_000, 72_600, 200_000, 200_600, 94_907, 111_814]
    if (region or "ON") == "BC":
        k += [25_570, 25_570 + 690 / 0.0356]
    return k


def take_home_rows() -> list[dict]:
    """home_take_home rows for Canada: '' (ON reference), ON, BC, QC, AB, tax year 2026."""
    out = []
    for region in ("", "ON", "BC", "QC", "AB"):
        pts = take_home.points(lambda x, r=region: can_net(x, r), 600_000, _kinks(region), start_step=5_000)
        out += [{"iso3": "CAN", "region": region, "year": YEAR, "gross": g, "net": n, "source_id": "ca_tax_law_2026"}
                for g, n in pts]
    return out


# ---- Land transfer tax / registration fees (standard non-first-time-buyer) ----
LTT_BRACKETS = {
    "ON": [(0, 0.5), (55_000, 1.0), (250_000, 1.5), (400_000, 2.0), (2_000_000, 2.5)],
    "TORONTO_MLTT": [(0, 0.5), (55_000, 1.0), (250_000, 1.5), (400_000, 2.0), (2_000_000, 2.5),
                     (3_000_000, 4.4), (4_000_000, 5.45), (5_000_000, 6.5), (10_000_000, 7.55), (20_000_000, 8.6)],
    "BC": [(0, 1.0), (200_000, 2.0), (2_000_000, 3.0), (3_000_000, 5.0)],
    "QC_BASE": [(0, 0.5), (62_900, 1.0), (315_000, 1.5)],
    "MONTREAL": [(0, 0.5), (62_900, 1.0), (315_000, 1.5), (552_300, 2.0), (1_104_700, 2.5),
                 (2_136_500, 3.5), (3_113_000, 4.0)],
}


def ltt_amount(price: float, region: str) -> float:
    """Statutory purchase transfer tax / registration fee (CAD), excluding first-time buyer rebates."""
    if region == "ON":
        return take_home.progressive(LTT_BRACKETS["ON"], price)
    if region == "ON/Toronto":
        return take_home.progressive(LTT_BRACKETS["ON"], price) + take_home.progressive(LTT_BRACKETS["TORONTO_MLTT"], price)
    if region == "BC":
        return take_home.progressive(LTT_BRACKETS["BC"], price)
    if region == "QC":
        return take_home.progressive(LTT_BRACKETS["MONTREAL"], price)
    if region == "AB":
        # No land transfer tax. Land Titles fee: $50 + $5 per $5,000 (or part) of property value,
        # plus mortgage registration fee ($50 + $5 per $5,000 of an assumed 80% mortgage).
        import math
        transfer_fee = 50.0 + 5.0 * math.ceil(price / 5_000)
        mortgage_fee = 50.0 + 5.0 * math.ceil((price * 0.8) / 5_000)
        return transfer_fee + mortgage_fee
    raise ValueError(f"Unknown Canadian LTT region: {region!r}")


def ltt_share_at(price: float, region: str) -> float:
    return round(ltt_amount(price, region) / price * 100, 2)


def _summed(*schedules) -> list[tuple[float, float]]:
    """Two marginal schedules on the same price as one: at each threshold, the rates in force added up."""
    overs = sorted({over for sched in schedules for over, _ in sched})
    return [(o, round(sum(next(r for over, r in reversed(sched) if over <= o) for sched in schedules), 2)) for o in overs]


# Alberta has no transfer tax: the Land Titles fees are CAD 5 per CAD 5,000 of the price (0.1%) and of the loan, here an
# 80% loan (0.08% of the price). The two fixed CAD 50 parts are left out.
LTT_BANDS = {
    "ON": (LTT_BRACKETS["ON"], "on_ltt"),
    "ON/Toronto": (_summed(LTT_BRACKETS["ON"], LTT_BRACKETS["TORONTO_MLTT"]), "toronto_mltt"),
    "BC": (LTT_BRACKETS["BC"], "bc_ptt"),
    "QC": (LTT_BRACKETS["MONTREAL"], "montreal_mutation"),
    "AB": ([(0, 0.18)], "ab_land_titles"),
}


def ltt_band_rows() -> list[dict]:
    """Each province's (Toronto: province plus city) transfer tax by price slices, before first-time buyer rebates."""
    return [{"iso3": "CAN", "kind": "stamp_duty", "region": region, "over": over, "rate_pct": rate, "period": "2026",
             "source_id": sid} for region, (bands, sid) in LTT_BANDS.items() for over, rate in bands]


# ---- Lending rules and buying costs (ready for pipeline/home.py RULES & RULE_SOURCES) ----
RULE_SOURCES = [
    {"id": "osfi_b20", "name": "OSFI, minimum qualifying rate for uninsured mortgages (Guideline B-20)",
     "url": "https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages"},
    {"id": "cmhc_debt_ratios", "name": "CMHC, mortgage debt service ratios (GDS 39%, TDS 44%) and affordability",
     "url": "https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator"},
    {"id": "ca_mortgage_reforms_2024", "name": "Department of Finance Canada, insured mortgage rules (effective Dec 15, 2024)",
     "url": "https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html"},
]

RULES = [
    # iso3, rule, region, value, unit, estimate, source
    ("CAN", "max_payment_share_gross", "", 39, "percent", 0,
     "Canada Mortgage and Housing Corporation insured-mortgage limit: gross debt service (principal, "
     "interest at the qualifying rate, property tax, heating and 50% of condo fees) at most 39% of gross "
     "household income. We count only the loan payment at the test rate, so with property tax and heating "
     "the real limit is lower"),
    ("CAN", "max_debt_share_gross", "", 44, "percent", 0,
     "Canada Mortgage and Housing Corporation insured-mortgage limit: total debt service (housing costs "
     "plus all other debts) at most 44% of gross household income"),
    ("CAN", "test_rate", "", 5.25, "percent", 0,
     "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate "
     "(stress test): the greater of the mortgage contract rate plus 2% or the 5.25% floor"),
    ("CAN", "test_rate_buffer", "", 2.0, "percent", 0,
     "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate "
     "(stress test): 2 percentage points added to the contract rate when contract rate + 2% exceeds 5.25%"),
    ("CAN", "deposit_share", "", 20, "percent", 1,
     "Standard uninsured conventional mortgage down payment of 20%. With mortgage insurance from the "
     "Canada Mortgage and Housing Corporation (homes up to CAD 1.5M since Dec 15, 2024): 5% on the first "
     "CAD 500,000 and 10% on CAD 500,000 to 1,500,000"),
    ("CAN", "min_deposit_low_tier_share", "", 5, "percent", 0,
     "Minimum insured down payment on the first CAD 500,000 of the purchase price (Canada Mortgage and "
     "Housing Corporation and federal rules)"),
    ("CAN", "min_deposit_mid_tier_share", "", 10, "percent", 0,
     "Minimum insured down payment on the portion from CAD 500,000 to CAD 1,500,000 (effective Dec 15, 2024)"),
    ("CAN", "insured_price_cap", "", 1_500_000, "cad", 0,
     "Federal insured-mortgage purchase price cap (raised from CAD 1.0M to CAD 1.5M effective Dec 15, 2024)"),
    ("CAN", "loan_years", "", 25, "years", 1,
     "Standard 25-year amortization for uninsured/conventional loans; 30 years is available for first-time buyers "
     "and new builds on insured mortgages since Dec 15, 2024"),
    ("CAN", "fix_years", "", 5, "years", 0,
     "Bank of Canada rate shown is for residential mortgages fixed for 5 years and over"),
    ("CAN", "buying_fees", "", 1_500, "cad", 1,
     "Assumption: typical legal, title insurance and closing disbursements (about CAD 1,500)"),
    ("CAN", "price_rent_growth", "", 2, "percent", 1,
     "Assumption: prices and rents rise with the Bank of Canada's 2% inflation-control target midpoint"),
    ("CAN", "upkeep_share", "", 1, "percent", 1,
     "Assumption: upkeep costs 1% of the price a year"),
    ("CAN", "selling_cost_share", "", 5, "percent", 1,
     "Assumption: typical Canadian seller brokerage commission and legal costs, about 5% of the price"),
]

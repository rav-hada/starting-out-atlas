"""Inputs of "Can I buy?" in its own-currency mode: every country of the site without its own home-price adapter opens in
its own currency, with its own loan rate, pay and take-home pay. No figure here is converted between currencies.

Take-home pay, a single employee without children:
- OECD members: OECD Taxing Wages 2026 edition (tax year 2025), dataset DSD_TAX_WAGES_DECOMP@DF_TW_DECOMP, gross
  wage earnings (GWE) and net wage earnings (NWE, after income tax and the employee's social contributions) in the
  national currency, at 50% to 250% of the average wage. OECD data are CC BY 4.0. Works: SDMX REST, CSV, no key.
- Brazil (not covered by Taxing Wages): worked out here from the law. Social security: Portaria Interministerial MPS/MF
  no. 13 of 9 January 2026 (7.5%, 9%, 12%, 14% by band, ceiling R$ 8,475.55). Income tax: the monthly table of the
  Receita Federal for 2026 with the reduction of Lei 15.270/2025 (no tax up to R$ 5,000 a month, tapering to R$ 7,350),
  the simplified monthly discount of R$ 607.20 where it beats the contribution. The 13th salary is left out.
- China (not covered): worked out here from the law. Individual Income Tax Law (2018), art. 3 and 6: 60,000 yuan a year
  free, then 3% to 45%. Employee contributions taken before tax: pension 8%, health 2%, unemployment 0.5% (State
  Council rules) and the lowest housing fund rate, 5% (Regulations on the Management of Housing Provident Funds,
  art. 18). City caps and floors on the contribution base are not modelled, so the result is an estimate.

Starting pay (a month, before tax), where no young-adult series is already in home_pay.csv:
- OECD Taxing Wages: the average full-time wage, all ages (AW, tax year 2025). Used for AUT, CAN, FRA, IRL, ITA,
  POL, PRT. A young person usually earns less: the reader types their own.
- Brazil: IBGE SIDRA table 5437, variable 5932, ages 25 to 39: average usual monthly earnings from the main job,
  newest quarter. Works: JSON, no key.
- China: National Bureau of Statistics, average wage in urban non-private units (nbs_wages.py), all ages.

Routes tested (27 December 2026), AGENTS.md rule 6: the OECD answers for all OECD members; "NoRecordsFound" for BRA and
CHN. OECD Taxing Wages in Latin America has no SDMX table on the OECD data portal. Japan has no loan-rate series that may
be shown (see mortgage_rates.py): there the reader types the rate.
"""
from __future__ import annotations

import csv
import io
import json

from .take_home import points, progressive

YEAR = 2025  # the tax year of the newest Taxing Wages edition
OECD = ("AUT", "CAN", "ESP", "FRA", "IRL", "ITA", "JPN", "NLD", "POL", "PRT", "SWE")
OECD_URL = ("https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_TAX_WAGES_DECOMP@DF_TW_DECOMP,/"
            "{iso}.GWE+NWE.XDC.S_C0....?startPeriod={year}&endPeriod={year}&format=csv")
LEVELS = (50, 67, 75, 100, 125, 150, 167, 200, 250)  # percent of the average wage

SOURCES = {
    "oecd_taxing_wages": {"id": "oecd_taxing_wages", "name": "OECD, Taxing Wages 2026: take-home pay and average wage "
                          "(CC BY 4.0)", "url": "https://www.oecd.org/en/publications/taxing-wages-2026_cfd5b1a4-en.html"},
    "br_tax_law_2026": {"id": "br_tax_law_2026", "name": "Brazil: Receita Federal income tax table 2026 and INSS "
                        "contribution table 2026", "url": "https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026"},
    "cn_tax_law": {"id": "cn_tax_law", "name": "China: Individual Income Tax Law and employee social contribution rates",
                   "url": "https://www.chinatax.gov.cn/chinatax/n810341/n810755/c3967308/content.html"},
    "ibge_sidra_5437": {"id": "ibge_sidra_5437", "name": "IBGE, PNAD Contínua table 5437: average usual monthly earnings "
                        "by age", "url": "https://sidra.ibge.gov.br/tabela/5437"},
}


# ---- OECD Taxing Wages ----

def parse_oecd(text: str, iso: str) -> dict[int, tuple[float, float]]:
    """{percent of the average wage: (gross a year, net a year)} of a single person without children."""
    got: dict[int, dict[str, float]] = {}
    for r in csv.DictReader(io.StringIO(text)):
        if r["REF_AREA"] != iso or r["HOUSEHOLD_TYPE"] != "S_C0" or r["UNIT_MEASURE"] != "XDC" or r["TIME_PERIOD"] != str(YEAR):
            continue
        level = r["INCOME_PRINCIPAL"]
        if level.startswith("AW") and level[2:].isdigit() and r["OBS_VALUE"]:
            got.setdefault(int(level[2:]), {})[r["MEASURE"]] = float(r["OBS_VALUE"])
    out = {k: (v["GWE"], v["NWE"]) for k, v in got.items() if "GWE" in v and "NWE" in v and k in LEVELS}
    if 100 not in out or len(out) < 5:
        raise ValueError(f"OECD Taxing Wages: {iso} {YEAR} has too few pay levels ({sorted(out)})")
    for k, (g, n) in out.items():
        if not 0.4 * g < n <= g:
            raise ValueError(f"OECD Taxing Wages: {iso} at {k}% keeps {n} of {g}")
    return out


def oecd(cache, iso: str) -> dict[int, tuple[float, float]]:
    return parse_oecd(cache.text(OECD_URL.format(iso=iso, year=YEAR), f"oecd_taxing_wages_{iso}_{YEAR}.csv"), iso)


def oecd_take_home(cache, iso: str) -> list[dict]:
    levels = oecd(cache, iso)
    pts = [(0, 0)] + [(round(g), round(n)) for _, (g, n) in sorted(levels.items())]
    return [{"iso3": iso, "region": "", "year": YEAR, "gross": g, "net": n, "source_id": "oecd_taxing_wages"} for g, n in pts]


def oecd_pay(cache, iso: str) -> dict:
    gross = oecd(cache, iso)[100][0]
    return {"iso3": iso, "city": "", "date": str(YEAR), "age": "all", "value": round(gross),
            "unit": f"{CURRENCY[iso].lower()}_per_year", "who": "average full-time wage, all ages",
            "source_id": "oecd_taxing_wages", "provisional": 0}


# ---- Brazil and China, from the law ----

BR_INSS = [[0, 7.5], [1621.00, 9], [2902.84, 12], [4354.27, 14]]
BR_INSS_CEILING = 8475.55
BR_IR = [[0, 0], [2428.80, 7.5], [2826.65, 15], [3751.05, 22.5], [4664.68, 27.5]]
BR_SIMPLIFIED = 607.20


def br_net_month(gross: float) -> float:
    inss = progressive(BR_INSS, min(gross, BR_INSS_CEILING))
    base = max(0.0, gross - max(inss, BR_SIMPLIFIED))
    tax = progressive(BR_IR, base)
    # Lei 15.270/2025: the reduction is on taxable pay, never more than the tax.
    cut = tax if gross <= 5000 else max(0.0, 978.62 - 0.133145 * gross) if gross <= 7350 else 0.0
    return gross - inss - max(0.0, tax - cut)


CN_RATES = 8 + 2 + 0.5 + 5  # pension, health, unemployment, housing fund (lowest rate), percent of pay
CN_IIT = [[0, 3], [36_000, 10], [144_000, 20], [300_000, 25], [420_000, 30], [660_000, 35], [960_000, 45]]


def cn_net(year: float) -> float:
    own = year * CN_RATES / 100
    return year - own - progressive(CN_IIT, max(0.0, year - own - 60_000))


def br_rows() -> list[dict]:
    kinks = [12 * x for x in (1621.00, 2902.84, 4354.27, BR_INSS_CEILING, 5000, 7350)]
    return [{"iso3": "BRA", "region": "", "year": 2026, "gross": g, "net": n, "source_id": "br_tax_law_2026"}
            for g, n in points(lambda y: 12 * br_net_month(y / 12), 1_000_000, kinks, start_step=6_000)]


def cn_rows() -> list[dict]:
    kinks = [60_000 / (1 - CN_RATES / 100) + k / (1 - CN_RATES / 100) for k, _ in CN_IIT]
    return [{"iso3": "CHN", "region": "", "year": 2026, "gross": g, "net": n, "source_id": "cn_tax_law"}
            for g, n in points(cn_net, 2_000_000, kinks, start_step=12_000)]


# ---- Brazil's pay ----

SIDRA_URL = "https://apisidra.ibge.gov.br/values/t/5437/n1/all/v/5932/p/last%204/c58/108875"


def parse_sidra(text: str) -> dict:
    rows = [r for r in json.loads(text)[1:] if r.get("V", "").replace(".", "").isdigit()]
    if not rows or any(r["D4C"] != "108875" or r["D2C"] != "5932" for r in rows):
        raise ValueError("IBGE SIDRA 5437: the reply is not usual earnings of people aged 25 to 39")
    last = max(rows, key=lambda r: r["D3C"])
    year, quarter = last["D3C"][:4], int(last["D3C"][4:])
    return {"iso3": "BRA", "city": "", "date": f"{year}-Q{quarter}", "age": "25-39", "value": round(float(last["V"]) * 12),
            "unit": "brl_per_year", "who": "people aged 25 to 39 with work, average usual monthly earnings from the main "
            "job, times 12", "source_id": "ibge_sidra_5437", "provisional": 0}


def br_pay(cache) -> list[dict]:
    return [parse_sidra(cache.text(SIDRA_URL, "ibge_sidra_5437_25_39.json"))]


def cn_pay(cache) -> list[dict]:
    from . import nbs_wages
    years = nbs_wages.fetch(cache)
    year = max(years)
    return [{"iso3": "CHN", "city": "", "date": str(year), "age": "all", "value": round(years[year][0]),
             "unit": "cny_per_year", "who": "average wage in urban non-private units (state and large firms in towns), "
             "all ages", "source_id": "nbs_wages", "provisional": 0}]


CURRENCY = {"AUT": "EUR", "CAN": "CAD", "ESP": "EUR", "FRA": "EUR", "IRL": "EUR", "ITA": "EUR", "JPN": "JPY",
            "NLD": "EUR", "POL": "PLN", "PRT": "EUR", "SWE": "SEK", "BRA": "BRL", "CHN": "CNY"}

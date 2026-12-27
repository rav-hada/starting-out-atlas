"""Eurostat labour cost index, wages and salaries, quarterly (lc_lci_r2_q; JSON-stat, no key)."""
from .eurostat import API, decode

# Labour cost index, wages and salaries, industry, construction and services, calendar adjusted, quarterly.
SOURCE = {"id": "eurostat_lci", "name": "Eurostat, labour cost index, wages and salaries (lc_lci_r2_q)",
              "url": "https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table"}
GEOS = {"DEU": "DE", "FRA": "FR", "ITA": "IT", "ESP": "ES", "PRT": "PT", "NLD": "NL", "AUT": "AT", "IRL": "IE",
            "SWE": "SE", "POL": "PL"}
URL = (f"{API}/lc_lci_r2_q?format=JSON&lang=EN&{'&'.join('geo=' + g for g in GEOS.values())}"
           "&nace_r2=B-S&lcstruct=D11&unit=I20&s_adj=CA&sinceTimePeriod=2019-Q1")


def parse(text: str) -> tuple[dict[str, dict[str, float]], set[tuple[str, str]], dict[str, set[str]]]:
    """({iso3: {"YYYY-Qn": index}}, {(iso3, quarter) flagged by Eurostat as a break in the series},
    {iso3: {quarters flagged as provisional}})."""
    iso = {geo: iso3 for iso3, geo in GEOS.items()}
    out: dict[str, dict[str, float]] = {}
    broken = set()
    early: dict[str, set[str]] = {}
    for p in decode(text):
        out.setdefault(iso[p["geo"]], {})[p["time"]] = p["value"]
        if "b" in p["status"]:
            broken.add((iso[p["geo"]], p["time"]))
        if "p" in p["status"]:
            early.setdefault(iso[p["geo"]], set()).add(p["time"])
    return out, broken, early


def fetch(cache):
    return parse(cache.text(URL, "eurostat_lci_wages_q.json"))

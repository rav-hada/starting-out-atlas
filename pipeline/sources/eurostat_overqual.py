"""Eurostat over-qualification rate and tertiary employment, ages 25-34 (Labour Force Survey).

lfsa_eoqgan: employed people with tertiary education (ISCED 5-8) working in ISCO 4-9, per 100
employed with tertiary education in ISCO 1-9. lfsa_egaed: employed people by education, in
thousands; 25-29 plus 30-34. Flag 'b' is a break in series.
"""
from ..config import EU2
from .eurostat import API, decode

SOURCE = {"id": "eurostat_oq", "name": "Eurostat, over-qualification rate (EU Labour Force Survey)",
          "url": "https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan"}
GEO = {**EU2, "GBR": "UK"}  # the UK stops in 2019
_GEO_QUERY = "&".join(f"geo={g}" for g in GEO.values())
RATE_URL = f"{API}/lfsa_eoqgan?format=JSON&lang=EN&{_GEO_QUERY}&sex=T&age=Y25-34&citizen=TOTAL"
EMPLOYED_URL = (f"{API}/lfsa_egaed?format=JSON&lang=EN&{_GEO_QUERY}&sex=T&age=Y25-29&age=Y30-34"
                "&isced11=ED5-8&unit=THS_PER")


def parse_rate(text: str) -> dict[tuple[str, int], tuple[float, bool]]:
    """{(geo, year): (per 100, break_in_series)}."""
    return {(p["geo"], int(p["time"])): (p["value"], "b" in p["status"]) for p in decode(text)}


def parse_employed(text: str) -> dict[tuple[str, int], float]:
    """Employed people aged 25-34 with tertiary education: {(geo, year): people}."""
    out: dict[tuple[str, int], float] = {}
    ages: dict[tuple[str, int], set] = {}
    for p in decode(text):
        k = (p["geo"], int(p["time"]))
        out[k] = out.get(k, 0.0) + p["value"] * 1000
        ages.setdefault(k, set()).add(p["age"])
    return {k: v for k, v in out.items() if ages[k] == {"Y25-29", "Y30-34"}}


def fetch_rate(cache):
    return parse_rate(cache.text(RATE_URL, "eurostat_lfsa_eoqgan.json"))


def fetch_employed(cache):
    return parse_employed(cache.text(EMPLOYED_URL, "eurostat_lfsa_egaed.json"))

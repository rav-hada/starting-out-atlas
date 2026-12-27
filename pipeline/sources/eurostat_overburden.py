"""Eurostat ilc_lvho07a (EU-SILC): housing cost overburden rate by age (JSON-stat, no key).

Share of people living in a household where housing costs, net of housing allowances, take more
than 40% of disposable income (also net of allowances)."""
from __future__ import annotations

from ..config import EU2
from . import eurostat

SOURCE = eurostat.SOURCE
GEO = {**{iso: geo for iso, geo in EU2.items()}, "GBR": "UK"}  # UK left EU-SILC after 2018
AGE = "Y20-29"
URL = (f"{eurostat.API}/ilc_lvho07a?format=JSON&lang=EN&{'&'.join(f'geo={g}' for g in GEO.values())}"
       f"&sex=T&age={AGE}&rskpovth=TOTAL")


def parse(text: str) -> dict[tuple[str, int], tuple[float, bool]]:
    """{(iso3, year): (percent of people aged 20-29 overburdened, break_in_series)}."""
    iso = {geo: k for k, geo in GEO.items()}
    return {(iso[p["geo"]], int(p["time"])): (p["value"], "b" in p["status"]) for p in eurostat.decode(text)
            if p["age"] == AGE and p["geo"] in iso}


def fetch(cache):
    return parse(cache.text(URL, "step3_eurostat_ilc_lvho07a.json"))

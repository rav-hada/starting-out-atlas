"""World Bank World Development Indicators (API v2, no key)."""
import json

from ..config import COUNTRIES, FIRST_YEAR

SOURCE = {"id": "worldbank", "name": "World Bank, World Development Indicators",
          "url": "https://data.worldbank.org/indicator"}
INDICATORS = {
    "youth_rate": "SL.UEM.1524.ZS",  # unemployment, % of labour force 15-24 (modelled ILO estimate)
    "all_rate": "SL.UEM.TOTL.ZS",    # unemployment, % of total labour force
    "neet_share": "SL.UEM.NEET.ZS",  # share of youth not in education, employment or training
    "cpi": "FP.CPI.TOTL",            # consumer price index, 2010 = 100
}


def url(indicator: str) -> str:
    iso = ";".join(COUNTRIES)
    return (f"https://api.worldbank.org/v2/country/{iso}/indicator/{indicator}"
            f"?format=json&date={FIRST_YEAR}:2030&per_page=5000")


def parse(text: str) -> dict[tuple[str, int], float]:
    data = json.loads(text)
    out = {}
    for x in (data[1] if len(data) > 1 else None) or []:
        if x["value"] is not None:
            out[(x["countryiso3code"], int(x["date"]))] = float(x["value"])
    return out


def fetch(cache, key: str) -> dict[tuple[str, int], float]:
    ind = INDICATORS[key]
    return parse(cache.text(url(ind), f"wb_{ind}.json"))

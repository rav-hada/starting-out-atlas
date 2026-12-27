"""World Bank purchasing power parity factor for private consumption (API v2, no key).

PA.NUS.PRVT.PP: local currency units per international dollar, household consumption."""
from __future__ import annotations

from datetime import date

from ..config import COUNTRIES
from . import worldbank

SOURCE = worldbank.SOURCE
INDICATOR = "PA.NUS.PRVT.PP"


def url() -> str:
    return (f"https://api.worldbank.org/v2/country/{';'.join(COUNTRIES)}/indicator/{INDICATOR}"
            f"?format=json&date=2017:{date.today().year}&per_page=500")


def fetch(cache) -> dict[tuple[str, int], float]:
    """{(iso3, year): local currency per PPP dollar}."""
    return worldbank.parse(cache.text(url(), f"step3_wb_{INDICATOR}.json"))

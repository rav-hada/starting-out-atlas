"""Adapters for the `mortgage_rates` table: the rate on new home loans, one series a country.
Japan has no open series (see pipeline/sources/mortgage_rates.py); India starts in April 2020."""
from __future__ import annotations

from ..sources import mortgage_rates
from . import Adapter, Break, Table

TABLE = Table("mortgage_rates", ("iso3", "date", "rate_pct", "product", "source_id"), ("iso3", "date"),
              ranges={"rate_pct": (0.0, 30.0)})

# Months the newest figure may be old: the usual publication delay plus a margin.
MAX_AGE = {"USA": 12, "CHN": 8, "IND": 5, "CHE": 4, "GBR": 3}
DEFAULT_AGE = 4
BREAKS = {
    "IND": (Break("IND", "2021-05", "April 2020 to April 2021 covers domestic banks only; all scheduled commercial "
                                    "banks otherwise"),),
}


def _fetch(iso3: str):
    def fetch(cache, done):
        source_id, product = mortgage_rates.SERIES[iso3]
        return [{"iso3": iso3, "date": r["date"], "rate_pct": round(r["rate"], 2), "product": product,
                 "source_id": source_id} for r in mortgage_rates.fetch(cache, iso3)]
    return fetch


ADAPTERS = tuple(
    Adapter(id=f"{source_id}:mortgage_{iso3.lower()}", table=TABLE, countries=(iso3,),
            sources=(mortgage_rates.SOURCES[source_id],), fetch=_fetch(iso3),
            max_age_months=MAX_AGE.get(iso3, DEFAULT_AGE), breaks=BREAKS.get(iso3, ()))
    for iso3, (source_id, _) in sorted(mortgage_rates.SERIES.items()))

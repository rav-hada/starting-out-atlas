"""The long view on Buying: a home's price against average pay since 1995, where both official series go back that far.

Two published series, nothing spliced by us: the Bank for International Settlements' selected residential property
prices (nominal index) and the OECD's average annual wage (national currency, current prices, all ages, full-time
equivalent). Each country's rows start at its own first full year; the page shows 1995 only for a country whose two
series both have 1995, and says plainly when a country starts later. No 1995 pay series for young people is made up:
the pay here is everyone's average, and the page says so. Comparability: docs/comparability/long_view.md.
"""
from __future__ import annotations

from ..config import COUNTRIES
from ..sources import bis_rpp, oecd_wages
from . import Adapter, Table

TABLE = Table("home_long_view", ("iso3", "measure", "year", "value", "unit", "source_id"), ("iso3", "measure", "year"),
              period="year", ranges={"value": (0.001, 1e9)})


def _homes(cache, done):
    return [{"iso3": iso, "measure": "house_price_index", "year": year, "value": round(v, 4), "unit": "index_2010",
             "source_id": bis_rpp.SOURCE["id"]}
            for (iso, year), v in sorted(bis_rpp.fetch_long(cache).items()) if year >= bis_rpp.LONG_FROM]


def _pay(cache, done):
    return [{"iso3": iso, "measure": "average_wage", "year": year, "value": round(v, 2), "unit": currency.lower(),
             "source_id": oecd_wages.SOURCE["id"]}
            for (iso, year), (v, currency) in sorted(oecd_wages.fetch_long(cache).items())
            if year >= oecd_wages.LONG_FROM and iso in COUNTRIES]


ADAPTERS = (
    Adapter("bis_rpp:long_view", TABLE, tuple(bis_rpp.ISO2), (bis_rpp.SOURCE,), _homes, max_age_months=20),
    Adapter("oecd_wages:long_view", TABLE, tuple(c for c in COUNTRIES if c not in ("CHN", "IND", "BRA")),
            (oecd_wages.SOURCE,), _pay, max_age_months=20),
)

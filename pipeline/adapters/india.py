"""India without permission: city names and stamp duty by default; NHB RESIDEX city prices only when switched on.

`BREAKS` lists the changes in India's surveys and price indexes that no adapter here feeds (pay: ILOSTAT; CPI: MOSPI),
for whoever compares years of those series. None is linked by its publisher except the all items CPI.
"""
from __future__ import annotations

from ..sources import home_prices, home_sizes, india_property
from . import Adapter, Break, Switch, Table
from .home import PRICES

CITIES = Table("home_cities", ("iso3", "city", "state"), ("iso3", "city"), period="")
STAMP = Table("india_stamp_duty", ("iso3", "state", "kind", "over", "rate_pct", "cap_inr", "period", "estimate", "url",
                                   "source_id"), ("iso3", "state", "kind", "over"), period="",
              ranges={"over": (0, 1_000_000_000), "rate_pct": (0, 15), "cap_inr": (0, 1_000_000)})

SWITCH = Switch("ENABLE_NHB_RESIDEX", False,
                "the RESIDEX site's notice asks for the National Housing Bank's written permission before reproduction")

BREAKS = (
    Break("IND", "2025", "Periodic Labour Force Survey redesigned from January 2025 (rotating monthly panel in towns and "
                         "villages, 22,692 sample units instead of 12,800, calendar year instead of July to June). The "
                         "statistics ministry says 2025 may not be strictly comparable with earlier years.", False),
    Break("IND", "2025", "Consumer price index, all items: base 2024 = 100, linked back to 2013 by the statistics "
                         "ministry's factor from the 2025 overlap.", True),
    Break("IND", "2026", "Consumer prices, rents: the 2012 base ends in December 2025; 04.1 actual rentals on base 2024 "
                         "starts in January 2025, with rural rent added. No official link for rents.", False),
)

ADAPTERS = (
    Adapter("nhb_residex", PRICES, ("IND",), tuple(s for s in home_prices.SOURCES if s["id"] == "nhb_residex"),
            lambda cache, done: [{**r, **home_sizes.BLANK} for r in india_property.residex_prices(cache)], 9,
            breaks=(Break("IND", "2025-Q2", "RESIDEX starts a new base (2024-25). The bank's 2017-18 base, which holds "
                                            "2019, is not linked to it.", False),),
            switch=SWITCH, optional=True),
    Adapter("india_cities", CITIES, ("IND",), (india_property.CITY_SOURCE,),
            lambda cache, done: india_property.cities()),
    Adapter("india_stamp_duty", STAMP, ("IND",), (india_property.DUTY_SOURCE,),
            lambda cache, done: india_property.stamp_duty()),
)

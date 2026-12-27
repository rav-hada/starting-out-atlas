"""India, layer 2: figures worked out from unit-level files a person downloaded (see pipeline/sources/microdata_in.py).
Without the files these adapters add nothing and keep the rows last built with them.

Tables
- home_pay: the whole country, all areas, ages 25 to 34, a year (the national young-adult benchmark).
- home_pay_region: the same for urban areas and for each state, with the number of answers behind each figure.
- home_rents_region: what urban renters pay a month, nation (region "") and states. A table of its own because
  home_rents is read city by city, and a state is not a city.
"""
from __future__ import annotations

from ..sources import microdata_in as micro
from . import Adapter, Break, Table
from .pay import HOME_PAY

PAY_REGION = Table("home_pay_region", ("iso3", "region", "area", "date", "age", "value", "unit", "who", "sample",
                                       "source_id"), ("iso3", "region", "area", "date", "age"),
                   ranges={"value": (1_000, 20_000_000), "sample": (micro.MIN_SAMPLE, 10_000_000)})
RENTS_REGION = Table("home_rents_region", ("iso3", "region", "area", "date", "value", "unit", "sample", "source_id"),
                     ("iso3", "region", "area", "date"),
                     ranges={"value": (100, 500_000), "sample": (micro.MIN_SAMPLE, 10_000_000)})

WHO = "regular wage and salaried workers aged 25 to 34, {where}: median monthly earnings times 12"
AREAS = {"all": "all areas", "urban": "urban areas"}
REDESIGN = Break("IND", "2025", "the labour force survey was redesigned in January 2025 (new sample, monthly "
                                "rounds): 2025 is not compared with 2024 or earlier")


def _pay(year: str, national_only: bool):
    def fetch(cache, done) -> list[dict]:
        source_id = f"mospi_plfs_{year}"
        out = []
        for r in micro.medians(f"plfs_{year}"):
            row = {"iso3": "IND", "date": year, "age": micro.AGE, "value": round(r["median"] * 12),
                   "unit": "inr_per_year", "who": WHO.format(where=AREAS[r["area"]]), "source_id": source_id}
            if not national_only:
                out.append({**row, "region": r["region"], "area": r["area"], "sample": r["sample"]})
            elif not r["region"] and r["area"] == "all":
                out.append({**row, "city": "", "provisional": 0})
        return out
    return fetch


def _rents(cache, done) -> list[dict]:
    return [{"iso3": "IND", "region": r["region"], "area": r["area"], "date": "2023-24", "value": round(r["median"]),
             "unit": "inr_per_month", "sample": r["sample"], "source_id": "mospi_hces_2023"}
            for r in micro.medians("hces_2023")]


def _adapter(source_id: str, survey: str, table: Table, fetch, breaks=()) -> Adapter:
    return Adapter(f"{source_id}:{table.name}", table, ("IND",), (micro.SOURCES[source_id],), fetch, breaks=breaks,
                   optional=True, local=lambda: micro.available(survey))


ADAPTERS = (
    *(_adapter(f"mospi_plfs_{year}", f"plfs_{year}", table, _pay(year, table is HOME_PAY),
               (REDESIGN,) if year == "2025" else ())
      for year in ("2024", "2025") for table in (HOME_PAY, PAY_REGION)),
    _adapter("mospi_hces_2023", "hces_2023", RENTS_REGION, _rents),
)

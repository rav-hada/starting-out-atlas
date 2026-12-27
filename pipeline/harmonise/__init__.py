"""Comparable tables: one row format for every country, so the four steps compare like with like.

Each country publishes its own way: different age bands, survey definitions, currencies, units
(thousands or persons, percent or per 1,000) and breaks. A harmonise module turns its sources into
rows of the same shape, states the national definition in plain words, records every adjustment
made, and says whether the figure is comparable with the reference definition of its measure.

Contract for a harmonise module (pipeline/harmonise/<step>.py):
  MEASURES: dict[measure id -> Measure]      the reference definitions this step uses
  build(cache) -> list[dict]                 rows that pass `check_rows`
The build writes them to data/clean/comparable_<step>.csv.
"""
from __future__ import annotations

from dataclasses import dataclass

from ..config import COUNTRIES

UNITS = {
    "people",            # head count, persons (not thousands)
    "per_1000",          # people per 1,000 in the reference age group
    "per_100",           # people per 100 in the group named by the measure
    "cents_per_dollar",  # ratio of two amounts in the same currency, x100
    "ppp_usd_per_year", "ppp_usd_per_month", "ppp_usd_per_hour",  # money at purchasing power parity
    "index_2019",        # a level rebased so that 2019 = 100
    "percent_a_year",    # an interest rate
    "jobs",              # unfilled job openings (vacancies), a count
    "per_100_openings",   # people for every 100 unfilled job openings
    "years", "months", "hours",
}
COLUMNS = ["iso3", "country", "year", "measure", "age", "value", "unit", "source_id", "dataset",
           "national_definition", "adjustment", "comparable", "estimate", "break_in_series", "through",
           "since", "pay_index", "cost_index", "base_through", "provisional"]


@dataclass(frozen=True)
class Measure:
    id: str
    unit: str
    age: str                 # reference age band, for example "15-24" or "25-34"
    definition: str          # the reference definition every country is compared against

    def __post_init__(self):
        assert self.unit in UNITS, self.unit


def row(measure: Measure, iso3: str, year: int, value: float, *, source_id: str, dataset: str,
        national_definition: str, adjustment: str = "", comparable: bool = True, estimate: bool = False,
        break_in_series: bool = False, age: str | None = None, through: str | None = None, since: str = "",
        pay_index: float | str = "", cost_index: float | str = "", base_through: str = "",
        provisional: bool = False) -> dict:
    """One comparable row. `age` defaults to the measure's reference band; give it when it differs
    (then set comparable=False or explain the adjustment). `through` is the last period the figure covers ("2026-Q3",
    "2026-04"); a calendar year when not given (docs/v2/freshness.md). A ratio of pay and a cost also carries the
    two figures it divides, each against 2019, and the end of the 2019 window. `provisional`: the publisher marks any part
    of the figure as provisional."""
    return {"iso3": iso3, "country": COUNTRIES[iso3], "year": int(year), "measure": measure.id,
            "age": age or measure.age, "value": value, "unit": measure.unit, "source_id": source_id,
            "dataset": dataset, "national_definition": national_definition, "adjustment": adjustment,
            "comparable": int(comparable), "estimate": int(estimate), "break_in_series": int(break_in_series),
            "through": through or str(int(year)), "since": since, "pay_index": pay_index,
            "cost_index": cost_index, "base_through": base_through, "provisional": int(provisional)}


def check_rows(rows: list[dict], measures: dict[str, Measure]) -> list[dict]:
    """Raise on any row that breaks the contract; return rows sorted for a stable CSV."""
    seen = set()
    for r in rows:
        assert list(r) == COLUMNS, f"columns {list(r)}"
        m = measures.get(r["measure"])
        assert m, f"unknown measure {r['measure']}"
        assert r["iso3"] in COUNTRIES, r["iso3"]
        assert r["unit"] == m.unit, f"{r['measure']}: unit {r['unit']} != {m.unit}"
        assert isinstance(r["value"], (int, float)) and r["value"] >= 0, f"{r}"
        assert r["national_definition"].strip(), f"{r['iso3']} {r['measure']}: say how the country defines it"
        if r["age"] != m.age or r["estimate"]:
            assert r["adjustment"].strip() or not r["comparable"], \
                f"{r['iso3']} {r['measure']} {r['year']}: age or estimate differs, explain the adjustment"
        key = (r["iso3"], r["year"], r["measure"])
        assert key not in seen, f"duplicate {key}: keep one source per series"
        seen.add(key)
    order = list(COUNTRIES)
    return sorted(rows, key=lambda r: (r["measure"], order.index(r["iso3"]), r["year"]))

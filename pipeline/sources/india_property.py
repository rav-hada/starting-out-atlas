"""India: what a home costs to buy, without RESIDEX prices, and with them behind a switch.

Three readers:
- `cities`: the 50 big cities, name and state only, so a reader can type their own price. No NHB figure.
- `stamp_duty`: stamp duty and registration fee per state, read by hand into data/manual/india_stamp_duty.json.
- `residex_prices`: Rs per sq ft of carpet area from NHB RESIDEX, current base (2024-25) only, from April 2025.
  The bank's 2017-18 base (which holds 2019) is another, unlinked series and is never returned.

Duty rows: the rate applies to the whole price; with several rows for one state and kind, take the one with the largest
`over` (rupees) below the price. For an ordinary man buying a home in a city; concessions and taxes on top that were
not read are named in the row's quote or reason (the JSON file). `estimate` rows were not read on an official page.

Routes tried (25 December 2026), AGENTS.md rule 6:
- City price level, open: none found. data.gov.in's catalogue lists no dataset titled RESIDEX. RBI publishes indexes
  only. State guidance, circle and ready reckoner values are tax floors by locality, not market prices, and no state
  publishes a city average. NHB's main site allows reproduction with acknowledgement, but the RESIDEX site's own
  notice asks for prior written permission, so RESIDEX stays off.
- RBI house price index, 18 cities, base 2022-23: series are on data.rbi.org.in/DBIE, whose service wants a session
  token and encrypted requests; press release pages carry no city table and their PDFs answer a script with a browser
  check. No reader is written. It starts in 2022-23, so it cannot give 2019 anyway; the national trend since 2019 is
  BIS Q.IN.N.628 (bis_rpp.py).
- RESIDEX export: answered 503 to a script on 25 December 2026; the saved reply in data/raw is used then.
"""
from __future__ import annotations

import json
from pathlib import Path

from ..config import MANUAL
from . import home_prices

STAMP_DUTY = MANUAL / "india_stamp_duty.json"
DUTY_SOURCE = {"id": "india_stamp_duty", "name": "State registration departments and laws, stamp duty and registration fees",
               "url": "https://igr.karnataka.gov.in/"}
CITY_SOURCE = {"id": "india_cities", "name": "Cities of the home tool, names and states", "url": "https://www.geonames.org/"}
SOURCES = (DUTY_SOURCE, CITY_SOURCE)
KINDS = ("stamp_duty", "registration")


def cities() -> list[dict]:
    return [{"iso3": "IND", "city": home_prices.RESIDEX_NAMES.get(name, name), "state": state}
            for name, state in home_prices.RESIDEX_STATE.items()]


def stamp_duty(path: Path = STAMP_DUTY) -> list[dict]:
    out = []
    for r in json.loads(path.read_text(encoding="utf-8")):
        if r["kind"] not in KINDS:
            raise ValueError(f"India stamp duty: unknown kind {r['kind']!r}")
        if not r.get("estimate") and not r["quote"]:
            raise ValueError(f"India stamp duty: {r['state']} {r['kind']} has no quote and is not marked as an estimate")
        if r.get("estimate") and not r.get("reason"):
            raise ValueError(f"India stamp duty: {r['state']} {r['kind']} is an estimate without a reason")
        out.append({"iso3": "IND", "state": r["state"], "kind": r["kind"], "over": r["over"], "rate_pct": r["rate_pct"],
                    "cap_inr": "" if r["cap_inr"] is None else r["cap_inr"], "period": r["period"],
                    "estimate": int(bool(r.get("estimate"))), "url": r["url"], "source_id": DUTY_SOURCE["id"]})
    return out


def residex_prices(cache) -> list[dict]:
    """The current series only (from April 2025): the older one, which holds 2019, is not linked to it."""
    return [{"iso3": "IND", "city": r["city"], "state": r["state"], "date": r["date"], "value": r["value"],
             "unit": "inr_per_sqft_carpet", "avg_size_sqm": "", "sales": "", "source_id": r["source_id"], "estimate": 0,
             "provisional": 0}
            for r in home_prices.fetch_in(cache)]

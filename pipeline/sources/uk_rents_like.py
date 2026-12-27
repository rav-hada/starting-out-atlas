"""UK private rents for a home like the one a first-time buyer buys: two bedrooms, or a flat, beside all sizes.
Same workbook as the rent chart (ONS Price Index of Private Rents), latest month, by each city's rent area.

Which to set against the first-time buyer's price: two bedrooms. The price of the homes first-time buyers bought
(HM Land Registry, UK HPI, October 2026) sits between the flat and the terraced-house price of the same city, nearer
the terraced one (median ratio across the 24 cities 1.42 to flats, 0.87 to terraced houses), so a flat rent would set
a smaller home against it. A rent for all sizes mixes rooms and large houses and differs with each city's stock.
Two bedrooms is one stated size; if it errs, it is towards too low a rent for the home bought.
"""
from __future__ import annotations

from datetime import date, timedelta

from . import ons_rents, xlsx_read
from .uk_home import CITIES

COLUMNS = {"all_sizes": "Rental price", "two_bed": "Rental price two bed", "flat": "Rental price flat maisonette"}


def parse_rows(rows) -> list[dict]:
    """[{'city', 'date', 'all_sizes', 'two_bed', 'flat'}] in pounds a month; None where ONS gives no figure."""
    areas = {code for _, _, code in CITIES.values()}
    head: dict[str, int] = {}
    latest: dict[str, tuple[float, dict]] = {}
    for row in rows:
        if not head:
            names = {v: k for k, v in row.items() if isinstance(v, str)}
            head = names if COLUMNS["two_bed"] in names else {}
            continue
        code, serial = row.get(head["Area code"]), row.get(head["Time period"])
        if code in areas and isinstance(serial, float) and serial >= latest.get(code, (0,))[0]:
            latest[code] = (serial, {k: row.get(head[c]) for k, c in COLUMNS.items()})
    if set(latest) != areas:
        raise ValueError(f"ONS PIPR: no rent for {', '.join(sorted(areas - set(latest)))}")
    out = []
    for city, _, code in CITIES.values():
        serial, values = latest[code]
        out.append({"city": city, "date": f"{date(1899, 12, 30) + timedelta(days=int(serial)):%Y-%m}",
                    **{k: round(v) if isinstance(v, float) else None for k, v in values.items()}})
    return out


def parse(data: bytes) -> list[dict]:
    return parse_rows(xlsx_read.rows(data, ons_rents.SHEET))


def home_rents(rows: list[dict], measure: str = "two_bed") -> list[dict]:
    """The same figures in the shape of the `home_rents` table; a city without one is left out."""
    return [{"iso3": "GBR", "city": r["city"], "date": r["date"], "value": r[measure], "unit": "gbp_per_month",
             "source_id": "ons_pipr"} for r in rows if r[measure] is not None]


def fetch(cache) -> list[dict]:
    url = ons_rents.latest_url(cache.text(ons_rents.SOURCE["url"], "step3_ons_pipr_page.html"))
    return parse(cache.get(url, "step3_ons_pipr.xlsx"))

"""What a home in each city rents for, for the "rent or buy" part of the home-affordability tool.

Routes tested (December 2026), AGENTS.md rule 6:
- United States: Census Bureau, median rent of a three-bedroom home, the same metro areas and survey as the home
  values (census_homes.py).
- Germany: the federal Deutschlandatlas, asking rents by district (deutschlandatlas.py).
- United Kingdom: ONS, in uk_home.py.
- Switzerland: Federal Statistical Office, table T 09.03.03.67: average net rent by number of rooms and by how long the
  tenant has lived there, for five big cities: works. Tenants of under two years are used, as older leases are far cheaper.
- India: no official rent per city in rupees was found (the price index gives an index, the spending survey a share), so
  Indian cities have no rent and the reader types one. The listing portals' reports may not be republished.
"""
from __future__ import annotations

from . import xlsx_read

SOURCES = [
    {"id": "bfs_rents", "name": "Swiss Federal Statistical Office, rents by rooms and length of stay in the largest cities",
     "url": "https://statistik.admin.ch/de/asset/36398555"},
]
BFS_URL = "https://dam-api.bfs.admin.ch/hub/api/dam/assets/36398555/master"
SWISS = {"Zürich": "Zurich", "Genf": "Geneva"}  # the cities with an openly published price


def _row(iso3, city, date, value, unit, source_id) -> dict:
    return {"iso3": iso3, "city": city, "date": date, "value": value, "unit": unit, "source_id": source_id}


def parse_bfs(data: bytes) -> list[dict]:
    """Average net rent of a 3-room flat whose tenant moved in less than two years ago."""
    rows = [list(r.values()) for r in xlsx_read.rows(data)]
    if "Neubezug (weniger als 2 Jahre)" not in str(rows):
        raise ValueError("BFS T 09.03.03.67: no column for tenants of under two years")
    year = str(int(next(r[0] for r in rows if r and isinstance(r[0], float))))
    out, city = [], None
    for r in rows:
        if r and isinstance(r[0], str):
            name = r[0].strip()
            if name == "3 Zimmer" and city in SWISS:
                out.append(_row("CHE", SWISS[city], year, round(r[3]), "chf_3_rooms", "bfs_rents"))
            elif "Zimmer" not in name:
                city = name
    if len(out) != len(SWISS):
        raise ValueError("BFS T 09.03.03.67: a city is missing; the table changed")
    return out


def fetch_ch(cache) -> list[dict]:
    return parse_bfs(cache.get(BFS_URL, "bfs_T_09_03_03_67.xlsx"))

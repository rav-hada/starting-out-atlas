"""India consumer prices, MOSPI (no key): urban rents, and all items.

Two bases, read from api.mospi.gov.in/api/cpi/getCPIData (parameters checked 25 December 2026).

Base 2012 (`fetch`, what the site uses): group "Housing", Urban, All India, monthly to December 2025; nothing for 2026.
It is house rent (and building watchman charges), employer-provided homes included; rural rent is not priced. So
2019 to 2025 is one series with no join inside it. The API caps a page at 100 rows, so each year is walked until
12 urban months are in hand.

Base 2024 (released 12 February 2026; January 2026 press release):
- Divisions follow COICOP 2018. 04 is "Housing, water, electricity, gas and other fuels"; 04.1 "Actual rental payments
  made for housing" is published for urban and, for the first time, rural homes. Employer-provided homes are dropped.
- Current series: monthly from January 2025, all levels. Back series: the general (all items) index only, January 2013
  to December 2024, made by MOSPI with a linking factor = new 2025 average / old 2025 average (geometric means):
  Rural 0.5222, Urban 0.5320, Combined 0.5267.
- MOSPI says the two series "can be directly linked only for general index level". So `fetch_all_items` is a publisher-
  linked series from 2013, and rents are NOT joined: `fetch` stays base 2012 to 2025, `fetch_rent_2024` starts at 2025.
  Both exist for every month of 2025; nothing is chained here.

The World Bank series the site uses for India (FP.CPI.TOTL, 2010 = 100) tracks the Combined all-items index; the
comparison is in docs/v2/india.md.
"""
from __future__ import annotations

import json
from datetime import date

from ..cache import MissingRaw

SOURCE = {"id": "mospi_cpi", "name": "India, Ministry of Statistics and Programme Implementation, CPI Housing",
          "url": "https://esankhyiki.mospi.gov.in/macroindicators?product=cpi"}
URL = ("https://api.mospi.gov.in/api/cpi/getCPIData?base_year=2012&limit=100&page={page}"
       "&series=Current&state_code=99&level=Group&year={year}")
FIRST = 2018
LAST_2012 = 2025  # base 2012 ends in December 2025: an empty reply for a later year is expected

URL_2024 = "https://api.mospi.gov.in/api/cpi/getCPIData?base_year=2024&limit=100&page={page}&state_code=1&{query}"
FIRST_CURRENT_2024 = 2025  # first year of the base 2024 current series
SECTORS = {"rural": 1, "urban": 2, "combined": 3}


def parse_page(text: str) -> tuple[list[dict], int]:
    doc = json.loads(text)
    if doc.get("error"):
        raise ValueError(f"MOSPI CPI: {doc['error']}")
    pages = int((doc.get("meta_data") or {}).get("totalPages") or 1)
    return list(doc.get("data") or []), pages


def _check(published: bool):
    """Refuse an error reply, and an empty one for a year already published: neither may replace a saved copy."""
    def check(body: bytes) -> None:
        rows, _ = parse_page(body.decode())
        if published and not rows:
            raise ValueError("MOSPI CPI: no rows for a period that was published")
    return check


def urban_housing_months(rows: list[dict], year: int) -> list[float]:
    vals = []
    for r in rows:
        if (r.get("group") == "Housing" and r.get("state") == "All India"
                and r.get("sector") == "Urban" and int(r.get("year") or 0) == year
                and r.get("index") not in (None, "")):
            vals.append(float(r["index"]))
    return vals


def annual_housing(rows: list[dict]) -> dict[int, float]:
    years = sorted({int(r["year"]) for r in rows if r.get("year")})
    out = {}
    for year in years:
        vals = urban_housing_months(rows, year)
        if len(vals) == 12:
            out[year] = sum(vals) / 12
    return out


def fetch_year(cache, year: int) -> list[dict]:
    page, pages = 1, 1
    rows: list[dict] = []
    while page <= pages and page <= 20:
        chunk, pages = parse_page(cache.text(URL.format(page=page, year=year), f"mospi_cpi_housing_{year}_p{page}.json",
                                             check=_check(year <= LAST_2012)))
        rows.extend(chunk)
        if len(urban_housing_months(rows, year)) >= 12:
            break
        page += 1
    return rows


def fetch(cache) -> dict[int, float]:
    rows: list[dict] = []
    this_year = date.today().year
    for year in range(FIRST, this_year + 1):
        try:
            rows.extend(fetch_year(cache, year))
        except MissingRaw:  # offline: only the year now running may not have been saved yet
            if not rows or year < this_year:
                raise
        except Exception as exc:
            if year != this_year:
                raise
            cache.note("mospi_cpi", f"{year} is not available yet ({exc}); only full years are used")
    out = annual_housing(rows)
    if 2019 not in out:
        raise ValueError("MOSPI CPI: no 2019 Urban Housing index for All India")
    return out


def months_2024(rows: list[dict], code: str | None) -> dict[int, dict[str, float]]:
    """{year: {month: index}} for one code of the base 2024 reply; code None is the general (all items) index."""
    out: dict[int, dict[str, float]] = {}
    for r in rows:
        if r.get("code") == code and r.get("state") == "All India" and r.get("index") not in (None, ""):
            out.setdefault(int(r["year"]), {})[r["month"]] = float(r["index"])
    return out


def full_years(months: dict[int, dict[str, float]]) -> dict[int, float]:
    return {y: sum(m.values()) / 12 for y, m in sorted(months.items()) if len(m) == 12}


def _pages_2024(cache, query: str, name: str, published: bool = True) -> list[dict]:
    page, pages = 1, 1
    rows: list[dict] = []
    while page <= pages and page <= 20:
        chunk, pages = parse_page(cache.text(URL_2024.format(page=page, query=query), f"{name}_p{page}.json",
                                             check=_check(published)))
        rows.extend(chunk)
        page += 1
    return rows


def _current_2024(cache, query: str, name: str) -> list[dict]:
    rows: list[dict] = []
    this_year = date.today().year
    for year in range(FIRST_CURRENT_2024, this_year + 1):
        try:
            rows.extend(_pages_2024(cache, f"series=Current&{query}&year={year}", f"{name}_{year}",
                                    published=year < this_year))
        except MissingRaw:  # offline: only the year now running may not have been saved yet
            if year < this_year:
                raise
    return rows


def fetch_all_items(cache, sector: str = "combined") -> dict[int, float]:
    """All items, base 2024 = 100: MOSPI's linked back series to 2024, then the current series. Full years only."""
    code = SECTORS[sector]
    rows = _pages_2024(cache, f"series=Back&sector_code={code}", f"mospi_cpi2024_back_s{code}")
    rows += _current_2024(cache, f"sector_code={code}&division_code=0", f"mospi_cpi2024_all_s{code}")
    out = full_years(months_2024(rows, None))
    if 2019 not in out:
        raise ValueError("MOSPI CPI base 2024: no full 2019 in the all items back series")
    return out


def fetch_rent_2024(cache, sector: str = "urban") -> dict[int, float]:
    """04.1 actual rentals, base 2024 = 100, from 2025. No 2019: MOSPI publishes no linked rent series."""
    code = SECTORS[sector]
    rows = _current_2024(cache, f"sector_code={code}&division_code=4&group_code=8", f"mospi_cpi2024_rent_s{code}")
    out = full_years(months_2024(rows, "04.1"))
    if FIRST_CURRENT_2024 not in out:
        raise ValueError("MOSPI CPI base 2024: no full 2025 for 04.1 actual rentals")
    return out


MONTHS = ("january", "february", "march", "april", "may", "june", "july", "august", "september", "october",
          "november", "december")


def _month(name: str) -> int:
    return MONTHS.index(str(name).strip().lower()) + 1


def fetch_rent_monthly(cache) -> dict[str, float]:
    """Urban Housing, base 2012, month by month to where the base ends (December 2025)."""
    rows: list[dict] = []
    this_year = date.today().year
    for year in range(FIRST, this_year + 1):
        try:
            rows.extend(fetch_year(cache, year))
        except MissingRaw:
            if not rows or year < this_year:
                raise
        except Exception as exc:
            if year != this_year:
                raise
            cache.note("mospi_cpi", f"{year} is not available yet ({exc})")
    return {f"{int(r['year'])}-{_month(r['month']):02d}": float(r["index"]) for r in rows
            if r.get("group") == "Housing" and r.get("state") == "All India" and r.get("sector") == "Urban"
            and r.get("index") not in (None, "")}


def fetch_all_items_monthly(cache) -> dict[str, float]:
    """All items, combined, base 2024: MOSPI's own linked back series and then the current one."""
    code = SECTORS["combined"]
    rows = _pages_2024(cache, f"series=Back&sector_code={code}", f"mospi_cpi2024_back_s{code}")
    rows += _current_2024(cache, f"sector_code={code}&division_code=0", f"mospi_cpi2024_all_s{code}")
    return {f"{year}-{_month(m):02d}": v for year, months in months_2024(rows, None).items() for m, v in months.items()}

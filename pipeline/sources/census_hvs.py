"""US Census Bureau, Housing Vacancies and Homeownership: national median asking rent, quarterly (Table 11A).

Routes tested (December 2026), AGENTS.md rule 6:
- histtab11.xlsx on census.gov (no key): works. One sheet with two blocks, asking rent (11A) first and asking sale
  price (11B) below; only the first is read, and its title is checked.
- ACS rent tables: yearly and about a year behind; they are rents paid, not rents asked.
Vacant-for-rent homes only, from a sample survey, so quarters jump. October 2025 was not collected (funding lapse),
so the last quarter of 2025 rests on two months.
"""
from __future__ import annotations

import re

from . import xlsx_read

SOURCE = {"id": "census_hvs", "name": "US Census Bureau, Housing Vacancy Survey: median asking rent (Table 11A)",
          "url": "https://www.census.gov/housing/hvs/data/histtabs.html",
          "publisher": "US Census Bureau",
          "license": "Open data, free for use and re-use by the public",
          "license_url": "https://www.census.gov/about/policies/open-gov.html",
          "datasets": ["histtab11.xlsx Table 11A"]}
URL = "https://www.census.gov/housing/hvs/data/histtab11.xlsx"
FIRST_YEAR = 2015


def parse(data: bytes) -> list[dict]:
    """[{'date': 'YYYY-MM' (the quarter's first month), 'rent': USD a month}] for the United States."""
    title, header, year, revised = [], False, None, False
    found: dict[tuple[int, int], tuple[bool, float]] = {}
    for row in xlsx_read.rows(data):
        first = row.get(0, "")
        text = str(int(first)) if isinstance(first, float) else first.strip()
        if not header:
            if text == "Year and Quarter":
                if not any("Table 11A" in t and "Median Asking Rent" in t for t in title) or row.get(1) != "U.S.":
                    raise ValueError("HVS 11: the first block is not the U.S. asking rent table; the layout changed")
                header = True
            else:
                title.append(text)
            continue
        if text == "Year and Quarter" or text.startswith("Table "):
            break  # the sale price block
        if m := re.fullmatch(r"((?:19|20)\d\d)\s*(r\d*)?\s*\*?", text):
            year, revised = int(m[1]), bool(m[2])
        elif (q := re.match(r"([1-4])(st|nd|rd|th)", text)) and year and year >= FIRST_YEAR:
            rent = row.get(1)
            if rent is None:
                continue
            if not isinstance(rent, float) or not 200 <= rent <= 10_000:
                raise ValueError(f"HVS 11A: {rent!r} is not a monthly rent")
            key = (year, int(q[1]))
            if key not in found or revised or not found[key][0]:
                found[key] = (revised, rent)
    if (FIRST_YEAR, 1) not in found:
        raise ValueError("HVS 11A: no quarters found; the layout changed")
    return [{"date": f"{y}-{3 * q - 2:02d}", "rent": rent} for (y, q), (_, rent) in sorted(found.items())]


def fetch(cache) -> list[dict]:
    return parse(cache.get(URL, "census_hvs_histtab11.xlsx"))

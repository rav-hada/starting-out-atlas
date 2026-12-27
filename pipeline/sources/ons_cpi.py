"""UK CPI 04.1 actual rentals for housing, ONS series D7CE (no key)."""
from __future__ import annotations

import csv
import io
import re

SOURCE = {"id": "ons_cpi", "name": "UK Office for National Statistics, CPI 04.1 actual rentals for housing",
          "url": "https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23"}
URL = "https://www.ons.gov.uk/generator?format=csv&uri=/economy/inflationandpriceindices/timeseries/d7ce/mm23"


def parse(text: str) -> dict[int, float]:
    """Annual index values from the ONS CSV (rows like 2019, 103.9)."""
    out = {}
    for row in csv.reader(io.StringIO(text)):
        if len(row) >= 2 and re.fullmatch(r"\d{4}", row[0].strip()) and row[1].strip():
            out[int(row[0])] = float(row[1])
    if 2019 not in out:
        raise ValueError("ONS D7CE: no 2019 annual index; the file layout changed")
    return out


def fetch(cache) -> dict[int, float]:
    return parse(cache.text(URL, "ons_d7ce.csv"))


MONTH_NAMES = ("JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC")


def parse_monthly(text: str) -> dict[str, float]:
    """{"YYYY-MM": index} from rows like "2026 NOV", "139.7"."""
    out = {}
    for row in csv.reader(io.StringIO(text)):
        if len(row) >= 2 and (m := re.fullmatch(r"(\d{4}) ([A-Z]{3})", row[0].strip())) and row[1].strip():
            out[f"{m[1]}-{MONTH_NAMES.index(m[2]) + 1:02d}"] = float(row[1])
    if not out:
        raise ValueError("ONS D7CE: no monthly rows; the file layout changed")
    return out


def fetch_monthly(cache) -> dict[str, float]:
    return parse_monthly(cache.text(URL, "ons_d7ce.csv"))

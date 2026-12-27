"""UK Office for National Statistics, Price Index of Private Rents (PIPR), monthly workbook (no key).

Average monthly rent paid in private tenancies (new and ongoing), by number of bedrooms, from
January 2015. ONS puts each release at a dated address, so the dataset page is read first and the
newest workbook on it is downloaded."""
from __future__ import annotations

import re
from datetime import date, timedelta

from . import xlsx_read

SOURCE = {"id": "ons_pipr", "name": "UK Office for National Statistics, Price Index of Private Rents",
          "url": "https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/"
                 "priceindexofprivaterentsukmonthlypricestatistics"}
UK_CODE = "K02000001"
SHEET = "Table 1"
COLUMN = "Rental price one bed"


def latest_url(page: str) -> str:
    """The first workbook link on the dataset page is the newest release."""
    m = re.search(r'href="(/file\?uri=[^"]+\.xlsx)"', page)
    if not m:
        raise ValueError("ONS PIPR: no workbook link on the dataset page; the page layout changed")
    return "https://www.ons.gov.uk" + m.group(1)


def parse(data: bytes) -> list[dict]:
    """[{'date': 'YYYY-MM', 'rent': GBP per month}] for a one-bedroom home, United Kingdom."""
    header: dict[str, int] = {}
    out = []
    for row in xlsx_read.rows(data, SHEET):
        if not header:
            names = {v: k for k, v in row.items() if isinstance(v, str)}
            if COLUMN in names:
                header = names
            continue
        if row.get(header["Area code"]) != UK_CODE:
            continue
        rent, serial = row.get(header[COLUMN]), row.get(header["Time period"])
        if isinstance(rent, float) and isinstance(serial, float):  # serial: Excel day number
            out.append({"date": (date(1899, 12, 30) + timedelta(days=int(serial))).strftime("%Y-%m"),
                        "rent": rent})
    if not out:
        raise ValueError("ONS PIPR: no United Kingdom rows; the workbook layout changed")
    return sorted(out, key=lambda r: r["date"])


def fetch(cache) -> list[dict]:
    url = latest_url(cache.text(SOURCE["url"], "step3_ons_pipr_page.html"))
    return parse(cache.get(url, "step3_ons_pipr.xlsx"))

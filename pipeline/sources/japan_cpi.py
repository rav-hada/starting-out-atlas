"""Japan Statistics Bureau CPI, national rent (家賃), monthly CSV (no key).

The 2015-base file covers 2019; the 2020-base file covers 2020 onward. Annual means are spliced
on the overlap year 2020 so the series can be rebased to 2019 = 100.
https://www.stat.go.jp/data/cpi/
"""
from __future__ import annotations

import csv
import io

SOURCE = {"id": "japan_cpi", "name": "Statistics Bureau of Japan, Consumer Price Index (rent)",
          "url": "https://www.stat.go.jp/english/data/cpi/index.html"}
URL_2015 = "https://www.stat.go.jp/data/cpi/2015/csv/zmi2015aa.csv"
URL_2020 = "https://www.stat.go.jp/data/cpi/2020/csv/zmi2020aa.csv"
RENT_HEADERS = ("家賃", "Rent")


def parse(data: bytes) -> dict[int, float]:
    """Annual mean of the national rent index. Needs 12 months."""
    text = data.decode("cp932")
    rows = list(csv.reader(io.StringIO(text)))
    header = rows[0]
    try:
        col = next(i for i, h in enumerate(header) if h in RENT_HEADERS)
    except StopIteration as exc:
        raise ValueError("Japan CPI: no rent column; the file layout changed") from exc
    months: dict[int, list[float]] = {}
    for r in rows:
        if r and r[0].isdigit() and len(r[0]) == 6 and r[col]:
            months.setdefault(int(r[0][:4]), []).append(float(r[col]))
    return {y: sum(v) / 12 for y, v in months.items() if len(v) == 12}


def splice(base_2015: dict[int, float], base_2020: dict[int, float]) -> dict[int, float]:
    """Put the 2020-base years onto the 2015-base scale using the overlap in 2020."""
    if 2019 not in base_2015 or 2020 not in base_2015 or 2020 not in base_2020:
        raise ValueError("Japan CPI: missing 2019 or 2020 overlap for the base-year splice")
    factor = base_2015[2020] / base_2020[2020]
    out = dict(base_2015)
    for year, value in base_2020.items():
        if year >= 2020:
            out[year] = value * factor
    return out


def fetch(cache) -> dict[int, float]:
    a = parse(cache.get(URL_2015, "japan_cpi_zmi2015aa.csv"))
    b = parse(cache.get(URL_2020, "japan_cpi_zmi2020aa.csv"))
    return splice(a, b)


def parse_monthly(data: bytes) -> dict[str, float]:
    rows = list(csv.reader(io.StringIO(data.decode("cp932"))))
    try:
        col = next(i for i, h in enumerate(rows[0]) if h in RENT_HEADERS)
    except StopIteration as exc:
        raise ValueError("Japan CPI: no rent column; the file layout changed") from exc
    return {f"{r[0][:4]}-{r[0][4:]}": float(r[col]) for r in rows
            if r and r[0].isdigit() and len(r[0]) == 6 and r[col]}


def fetch_monthly(cache) -> dict[str, float]:
    """Monthly rent on the 2015-base scale: the newer file from 2020, times the ratio of the two over 2020."""
    a = cache.get(URL_2015, "japan_cpi_zmi2015aa.csv")
    b = cache.get(URL_2020, "japan_cpi_zmi2020aa.csv")
    factor = parse(a)[2020] / parse(b)[2020]
    old, new = parse_monthly(a), parse_monthly(b)
    return {**{m: v for m, v in old.items() if m < "2020-01"},
            **{m: v * factor for m, v in new.items() if m >= "2020-01"}}

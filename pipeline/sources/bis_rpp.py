"""BIS selected residential property prices (WS_SPP, no key).

Nominal index, 2010 = 100, quarterly. Coverage checked 21 Dec 2026: all 18 economies (the seven added later checked 25 Dec 2026).
https://data.bis.org/topics/RPP

Two live routes, checked 24 Dec 2026: the API answered 503 all day; the bulk zip of the same dataset (300 KB, rebuilt
daily) worked. So: API, then zip, then the saved copy. The zip is cut down to the API's own rows before it is saved.
"""
from __future__ import annotations

import csv
import io
import zipfile

SOURCE = {"id": "bis_rpp", "name": "Bank for International Settlements, residential property prices",
          "url": "https://data.bis.org/topics/RPP"}
# BIS uses ISO2. Selected series, nominal, index 2010=100.
ISO2 = {"USA": "US", "CAN": "CA", "CHN": "CN", "DEU": "DE", "JPN": "JP",
        "IND": "IN", "GBR": "GB", "FRA": "FR", "ITA": "IT", "BRA": "BR", "CHE": "CH",
        "IRL": "IE", "AUT": "AT", "NLD": "NL", "ESP": "ES", "PRT": "PT", "SWE": "SE", "POL": "PL"}
ISO3 = {v: k for k, v in ISO2.items()}
URL = ("https://stats.bis.org/api/v2/data/dataflow/BIS/WS_SPP/1.0/"
       f"Q.{'+'.join(ISO2.values())}.N.628?format=csv&startPeriod=2018")

BULK_URL = "https://data.bis.org/static/bulk/WS_SPP_csv_flat.zip"
NAME = "bis_ws_spp.csv"
COLUMNS = ("FREQ", "REF_AREA", "VALUE", "UNIT_MEASURE", "TIME_PERIOD", "OBS_VALUE")


def from_bulk(data: bytes, since: str = "2018") -> str:
    """The bulk file writes 'REF_AREA:Reference area' and 'DE: Germany'; return the API's plain rows from `since`."""
    out = io.StringIO()
    w = csv.DictWriter(out, COLUMNS, lineterminator="\n")
    w.writeheader()
    n = 0
    with zipfile.ZipFile(io.BytesIO(data)) as z, z.open(z.namelist()[0]) as f, io.TextIOWrapper(f, "utf-8-sig") as text:
        for raw in csv.DictReader(text):
            r = {k.split(":")[0]: v.split(":")[0].strip() for k, v in raw.items() if k and v is not None}
            if (r["FREQ"], r["VALUE"], r["UNIT_MEASURE"]) == ("Q", "N", "628") and r["REF_AREA"] in ISO3 and r["TIME_PERIOD"] >= since:
                w.writerow({k: r[k] for k in COLUMNS})
                n += 1
    if n < 28 * len(ISO2):  # seven years of quarters for every country
        raise ValueError("BIS bulk file: rows missing; the layout changed")
    return out.getvalue()


def parse(text: str) -> dict[tuple[str, str], float]:
    """{(iso3, 'YYYY-Qn'): nominal index}."""
    out = {}
    for r in csv.DictReader(io.StringIO(text)):
        iso = ISO3.get(r.get("REF_AREA", ""))
        if iso and r.get("OBS_VALUE") and r.get("UNIT_MEASURE") == "628" and r.get("VALUE") == "N":
            out[(iso, r["TIME_PERIOD"])] = float(r["OBS_VALUE"])
    return out


def annual_means(points: dict[tuple[str, str], float]) -> dict[tuple[str, int], float]:
    """Year average of the four quarters; a year with fewer than four quarters is dropped."""
    buckets: dict[tuple[str, int], list[float]] = {}
    for (iso, period), value in points.items():
        year = int(period[:4])
        buckets.setdefault((iso, year), []).append(value)
    return {k: sum(v) / len(v) for k, v in buckets.items() if len(v) == 4}


def fetch(cache) -> dict[tuple[str, int], float]:
    if cache.offline:
        return annual_means(parse(cache.text(URL, NAME)))
    try:
        text = cache.text(URL, NAME, saved_ok=False)
    except Exception as api:  # second route: the bulk file
        cache.note("bis_rpp", f"the API did not answer ({api}); trying the bulk file")
        try:
            text = from_bulk(cache.get(BULK_URL, "bis_ws_spp_bulk.zip"))
            cache.discard("bis_ws_spp_bulk.zip")  # only the rows we use are kept
            cache.put(NAME, text.encode())
        except Exception as bulk:  # last resort: the saved API reply
            cache.note("bis_rpp", f"the bulk file failed too ({bulk}); using the saved copy of the API reply")
            text = cache.text(URL, NAME)
    return annual_means(parse(text))


def fetch_quarterly(cache) -> dict[str, dict[str, float]]:
    """{iso3: {"YYYY-Qn": index}}: the same file as `fetch`, not averaged to years."""
    fetch(cache)  # the routes and the fallbacks
    out: dict[str, dict[str, float]] = {}
    for (iso, quarter), value in parse(cache.text(URL, NAME)).items():
        out.setdefault(iso, {})[quarter] = value
    return out


# The long view (since 1995): the same selected series, read from 1995. A separate saved file, so the 2019 tables above
# keep their own reply. The bulk file is the second route, as above.
LONG_FROM = 1995
LONG_URL = URL.replace("startPeriod=2018", f"startPeriod={LONG_FROM}")
LONG_NAME = "bis_ws_spp_1995.csv"


def fetch_long(cache) -> dict[tuple[str, int], float]:
    """{(iso3, year): average of the four quarters} from 1995, or from a country's first full year where BIS starts later."""
    if cache.offline:
        return annual_means(parse(cache.text(LONG_URL, LONG_NAME)))
    try:
        text = cache.text(LONG_URL, LONG_NAME, saved_ok=False)
    except Exception as api:
        cache.note("bis_rpp", f"the API did not answer ({api}); reading the long view from the bulk file")
        try:
            text = from_bulk(cache.get(BULK_URL, "bis_ws_spp_bulk.zip"), since=str(LONG_FROM))
            cache.discard("bis_ws_spp_bulk.zip")
            cache.put(LONG_NAME, text.encode())
        except Exception as bulk:
            cache.note("bis_rpp", f"the bulk file failed too ({bulk}); using the saved long-view copy")
            text = cache.text(LONG_URL, LONG_NAME)
    return annual_means(parse(text))

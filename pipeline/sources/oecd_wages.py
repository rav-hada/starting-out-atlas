"""OECD average annual wages (SDMX, no key): DSD_EARNINGS@AV_AN_WAGE.

National-accounts wage bill per full-time-equivalent dependent employee, gross, mean, all ages and
sectors. Used in Step 3 as the all-worker pay fallback in national currency at current prices.
Coverage checked 22 Dec 2026: USA, CAN, DEU, JPN, GBR, FRA, ITA, CHE, 2015-2025; 25 Dec 2026: IRL, AUT, NLD,
ESP, PRT, SWE, POL. No CHN, IND or BRA.
"""
from __future__ import annotations

import csv
import io

from ..config import COUNTRIES

SOURCE = {"id": "oecd_wages", "name": "OECD, Average annual wages",
          "url": "https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ"
                 "&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE"}
URL = ("https://sdmx.oecd.org/public/rest/data/OECD.ELS.SAE,DSD_EARNINGS@AV_AN_WAGE,1.0/"
       f"{'+'.join(COUNTRIES)}.......?startPeriod=2015&dimensionAtObservation=AllDimensions&format=csvfile")


def parse(text: str) -> dict[tuple[str, int], tuple[float, str]]:
    """{(iso3, year): (average annual wage, currency)} in national currency at current prices."""
    out = {}
    for r in csv.DictReader(io.StringIO(text)):
        if (r.get("MEASURE") == "WG" and r.get("PRICE_BASE") == "V" and r.get("UNIT_MEASURE") != "USD_PPP"
                and r.get("OBS_VALUE")):
            out[(r["REF_AREA"], int(r["TIME_PERIOD"]))] = (float(r["OBS_VALUE"]), r["UNIT_MEASURE"])
    if not out:
        raise ValueError("OECD AV_AN_WAGE: no current-price national-currency rows; the layout changed")
    return out


def fetch(cache):
    return parse(cache.text(URL, "step3_oecd_av_an_wage.csv"))


# The long view (since 1995): the same series from 1995, in its own saved file. Coverage checked 28 Dec 2026: every OECD
# country above has 1995 (Germany from 1991, Poland and Portugal from 1995); China, India and Brazil have none.
LONG_FROM = 1995
LONG_URL = URL.replace("startPeriod=2015", f"startPeriod={LONG_FROM}")


def fetch_long(cache):
    return parse(cache.text(LONG_URL, "step3_oecd_av_an_wage_1995.csv"))

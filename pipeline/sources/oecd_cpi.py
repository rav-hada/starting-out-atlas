"""OECD CPI, COICOP 04.1 actual rentals for housing (SDMX, no key).

Used as the international rent index where the OECD publishes CP041. Coverage checked 21 Dec 2026:
USA, CAN, DEU, JPN, GBR, FRA, ITA, CHE, and (25 Dec 2026) IRL, AUT, NLD, ESP,
PRT, SWE, POL. No CP041 for CHN, IND or BRA. Japan annual CP041 stops in 2020.
"""
from __future__ import annotations

import csv
import io

from ..config import COUNTRIES, FIRST_YEAR

SOURCE = {"id": "oecd_cpi", "name": "OECD, Consumer Price Indices (all items, and COICOP 04.1 actual rentals)",
          "url": "https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ"
                 "&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS"}
API = "https://sdmx.oecd.org/public/rest/data"
URL = (f"{API}/OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0/"
       f"{'+'.join(COUNTRIES)}.A.N.CPI.IX.CP041.N._Z"
       f"?startPeriod={FIRST_YEAR}&dimensionAtObservation=AllDimensions&format=csvfile")


def parse(text: str) -> dict[tuple[str, int], float]:
    """{(iso3, year): index} for annual CP041."""
    out = {}
    for r in csv.DictReader(io.StringIO(text)):
        if r.get("EXPENDITURE") == "CP041" and r.get("OBS_VALUE") and r.get("FREQ") == "A":
            out[(r["REF_AREA"], int(r["TIME_PERIOD"]))] = float(r["OBS_VALUE"])
    return out


def fetch(cache) -> dict[tuple[str, int], float]:
    return parse(cache.text(URL, "oecd_cpi_cp041.csv"))


# --- monthly national CPI and rents -----------------------------------------------------------------------------
# Two dataflows hold the same national indexes (methodology N): the newer COICOP 2018 one and the older one. Each
# reaches different countries furthest (26 December 2026), so both are read and, for each country, the one with the
# later month is taken. Annual means of 2019 to 2025 agree with the World Bank series within 0.05% (India differs and
# comes from MOSPI instead).
NEW_FLOW = ("CAN", "CHE", "ESP", "FRA", "IRL", "ITA", "JPN", "NLD", "PRT", "SWE")
OLD_FLOW = ("AUT", "BRA", "CHN", "DEU", "GBR", "POL")
_QUERY = ".M.N.CPI.IX._T+CP041.N._Z?startPeriod=2018-01&dimensionAtObservation=AllDimensions&format=csvfile"
MONTHLY_URLS = {
    "oecd_cpi_monthly_c2018.csv":
        f"{API}/OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0/{'+'.join(NEW_FLOW)}{_QUERY}",
    "oecd_cpi_monthly_c1999.csv":
        f"{API}/OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0/{'+'.join(OLD_FLOW)}{_QUERY}",
}


def parse_monthly(text: str, expenditure: str) -> dict[str, dict[str, float]]:
    """{iso3: {"YYYY-MM": index}} of one expenditure group, national indexes only."""
    out: dict[str, dict[str, float]] = {}
    for r in csv.DictReader(io.StringIO(text)):
        if (r.get("FREQ"), r.get("METHODOLOGY"), r.get("EXPENDITURE")) == ("M", "N", expenditure) and r.get("OBS_VALUE"):
            out.setdefault(r["REF_AREA"], {})[r["TIME_PERIOD"]] = float(r["OBS_VALUE"])
    return out


def _monthly(cache, expenditure: str) -> dict[str, dict[str, float]]:
    out: dict[str, dict[str, float]] = {}
    for name, url in MONTHLY_URLS.items():
        for iso, series in parse_monthly(cache.text(url, name), expenditure).items():
            if iso not in out or max(series) > max(out[iso]):
                out[iso] = series
    if not out:
        raise ValueError(f"OECD monthly CPI: no {expenditure} rows; the layout changed")
    return out


def fetch_cpi_monthly(cache) -> dict[str, dict[str, float]]:
    return _monthly(cache, "_T")


def fetch_rent_monthly(cache) -> dict[str, dict[str, float]]:
    return _monthly(cache, "CP041")

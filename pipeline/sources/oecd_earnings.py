"""OECD SDMX API (sdmx.oecd.org, no key): youth wage gap and consumer prices.

The wage gap is (mean pay at 25-54 minus mean pay at 15-24) as a percentage of pay at 25-54, gross
earnings of full-time dependent employees unless otherwise indicated."""
from __future__ import annotations

import csv
import io

from ..config import COUNTRIES, FIRST_YEAR

SOURCE = {"id": "oecd_earnings", "name": "OECD, Employment database (wage gap by age)",
          "url": "https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ"
                 "&df[id]=DSD_EARNINGS%40AGE_WAGE_GAP&df[ag]=OECD.ELS.SAE"}
API = "https://sdmx.oecd.org/public/rest/data"
GAP_URL = (f"{API}/OECD.ELS.SAE,DSD_EARNINGS@AGE_WAGE_GAP,1.0/{'+'.join(COUNTRIES)}.Y_PA_WP....MEAN._T"
           f"?startPeriod={FIRST_YEAR}&dimensionAtObservation=AllDimensions&format=csvfile")
# Germany only: the April pay surveys need April prices, and annual data has no current year yet.
CPI_DE_URL = (f"{API}/OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0/DEU.A+M.N.CPI.IX._T.N._Z"
              "?startPeriod=2018&dimensionAtObservation=AllDimensions&format=csvfile")


def parse_wage_gap(text: str) -> dict[tuple[str, int], float]:
    """{(iso3, year): youth to prime-age gap in percent}, mean pay, both sexes."""
    return {(r["REF_AREA"], int(r["TIME_PERIOD"])): float(r["OBS_VALUE"])
            for r in csv.DictReader(io.StringIO(text))
            if r["MEASURE"] == "Y_PA_WP" and r["AGGREGATION_OPERATION"] == "MEAN" and r["SEX"] == "_T"
            and r["OBS_VALUE"]}


def parse_cpi(text: str) -> dict[str, float]:
    """{'2021': annual index, '2026-04': monthly index} for one country."""
    return {r["TIME_PERIOD"]: float(r["OBS_VALUE"]) for r in csv.DictReader(io.StringIO(text)) if r["OBS_VALUE"]}


def fetch_wage_gap(cache):
    return parse_wage_gap(cache.text(GAP_URL, "step3_oecd_age_wage_gap.csv"))


def fetch_cpi_de(cache):
    return parse_cpi(cache.text(CPI_DE_URL, "step3_oecd_cpi_deu.csv"))

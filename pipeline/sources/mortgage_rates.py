"""Mortgage rates on new home loans, monthly (quarterly for the United States and China), from 2019, for the
payment-squeeze figures. One series a country; docs/v2/rates.md lists licences and coverage.

Routes tested (December 2026), AGENTS.md rule 6:
- Euro area (8 countries), Sweden, Poland: ECB Data Portal, MFI interest rate statistics
  `MIR.M.{CC}.B.A2C.A.R.A.2250.{CUR}.N` (annualised agreed rate, new business, loans to households for house
  purchase, all fixations): works for all ten, CSV, no key. The ECB's "cost of borrowing" variant
  (`A2C.AM`) exists only for euro countries, so it was not used: one definition covers ten countries.
  Germany's over-10-years series for the calculator stays in home_rates.py.
  Cross-checks: Statistics Sweden table FM5001C/RantaT04N (works; 2019 mean 1.66 against 1.52 here);
  Narodowy Bank Polski `stopy_proc_pl_srdW.xlsx`, sheet "4 OPN2PLN" (works; within 0.2 points a year).
- United States: FHFA National Mortgage Database aggregate statistics, new mortgages, national, quarterly: average
  contract rate, conventional home-purchase loans, count-weighted (VALUE1): works, public domain, no key. It
  matches the calculator's 20 % deposit conventional loan.
  The monthly file is 80 MB zipped (1 GB as CSV), so the quarterly one (21 MB) is read. HMDA: a median from large
  reporters through an undocumented website file. The private weekly surveys and their copies may not be republished.
- Canada: Bank of Canada Valet, funds advanced, uninsured, all terms (V122667781): works, CSV, no key.
- United Kingdom and Switzerland: the readers in home_rates.py (5-year fix at 75 %; 10-year fix, banks' published
  rates). Neither is an all-fixations average.
- India: the Reserve Bank file read by home_rates.py starts in April 2020. No official 2019 average for new home
  loans was found (RBI bulletins and annual report give changes, or rates on outstanding loans; NHB's reports give
  no 2019 average), so India has no 2019 base.
- Brazil: Banco Central do Brasil SGS series 20774 (households, real-estate financing, total: market and regulated
  rates, new operations, % a year): works, JSON, no key.
- China: the People's Bank of China's quarterly Monetary Policy Reports give the weighted average rate on new
  personal housing loans (in the month the quarter ends). PDF only: the values are read by hand into data/manual/pboc_mortgage_rates.json;
  add one line a quarter.
- Japan: left out. The Bank of Japan's average contract rates (database IR04) have no housing-loan split; the Japan
  Housing Finance Agency's Flat 35 history may not be reproduced without its permission
  (https://www.jhf.go.jp/terms/index.html).
"""
from __future__ import annotations

import csv
import io
import json
import zipfile
from datetime import date
from pathlib import Path

from . import home_rates

FIRST = "2019-01"
# April pay is set against the year to March, from the year to March 2019 (docs/v2/freshness.md).
GBR_FIRST = "2018-04"
EURO = {"DEU": "DE", "FRA": "FR", "ITA": "IT", "IRL": "IE", "AUT": "AT", "NLD": "NL", "ESP": "ES", "PRT": "PT"}
ECB_AREAS = {**{k: (v, "EUR") for k, v in EURO.items()}, "SWE": ("SE", "SEK"), "POL": ("PL", "PLN")}
BCB_URL = ("https://api.bcb.gov.br/dados/serie/bcdata.sgs.20774/dados?formato=json&dataInicial=01/01/2019"
           "&dataFinal=31/12/{year}")
NMDB_URL = ("https://www.fhfa.gov/document/d/nmdb/"
            "nmdb-new-mortgage-statistics-national-census-areas-quarterly.zip")
NMDB_MARKET = "Conventional Market (Home Purchase)"
BOC_SERIES = "V122667781"
PBOC_BASE = "https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/"

_REUSED = {s["id"]: s for s in home_rates.SOURCES}
SOURCES = {
    **{k: _REUSED[k] for k in ("ecb_mir", "boc_rates", "boe_rates", "snb_rates", "rbi_walr")},
    "fhfa_nmdb": {"id": "fhfa_nmdb", "name": "US Federal Housing Finance Agency, National Mortgage Database aggregate "
                  "statistics", "url": "https://www.fhfa.gov/data/nmdb"},
    "bcb_sgs": {"id": "bcb_sgs", "name": "Banco Central do Brasil, time series 20774",
                "url": "https://dadosabertos.bcb.gov.br/dataset/20774-taxa-media-de-juros-das-operacoes-de-credito-com-"
                       "recursos-direcionados---pessoas-fisicas---fi"},
    "pboc_mpr": {"id": "pboc_mpr", "name": "People's Bank of China, China Monetary Policy Report",
                 "url": PBOC_BASE + "index.html"},
}

_MIR = "new home loans to households, all fixation periods (annualised agreed rate)"
# iso3 -> (source id, what the rate is)
SERIES = {
    **{k: ("ecb_mir", _MIR) for k in ECB_AREAS},
    "USA": ("fhfa_nmdb", "new conventional home-purchase loans, all terms (average contract rate, quarterly)"),
    "CAN": ("boc_rates", "new uninsured home loans, all terms (funds advanced)"),
    "GBR": ("boe_rates", "quoted rate, fixed for 5 years, 75% of the price borrowed"),
    "CHE": ("snb_rates", "banks' published rate, fixed for 10 years"),
    "IND": ("rbi_walr", "new housing loans, scheduled commercial banks"),
    # The central bank's average leaves out the indexer (TR, IPCA and others) that is added to what is owed: reporting
    # manual Documento 3050, average, minimum and maximum rates.
    "BRA": ("bcb_sgs", "new real-estate loans to households, market and regulated rates, without the inflation or "
            "reference-rate adjustment added to the balance"),
    "CHN": ("pboc_mpr", "new personal housing loans (weighted average, quarter's last month)"),
}

CHINA_FILE = Path(__file__).resolve().parents[2] / "data" / "manual" / "pboc_mortgage_rates.json"


def _clean(rows: list[dict], who: str, first: str = FIRST) -> list[dict]:
    out = sorted((r for r in rows if r["date"] >= first), key=lambda r: r["date"])
    if not out:
        raise ValueError(f"{who}: no rows from {first}")
    return out


def ecb_url(iso3: str) -> str:
    area, currency = ECB_AREAS[iso3]
    return (f"https://data-api.ecb.europa.eu/service/data/MIR/M.{area}.B.A2C.A.R.A.2250.{currency}.N"
            "?format=csvdata&startPeriod=2019-01")


def parse_ecb(text: str, iso3: str) -> list[dict]:
    rows = home_rates.parse_ecb(text)
    area, currency = ECB_AREAS[iso3]
    want = f"MIR.M.{area}.B.A2C.A.R.A.2250.{currency}.N"
    if {r.get("KEY") for r in csv.DictReader(io.StringIO(text))} != {want}:
        raise ValueError(f"ECB MIR: the reply is not the series {want}")
    return _clean(rows, want)


def parse_bcb(text: str) -> list[dict]:
    """[{"data": "01/10/2026", "valor": "10.69"}, ...]"""
    return _clean([{"date": f"{r['data'][6:]}-{r['data'][3:5]}", "rate": float(r["valor"])}
                   for r in json.loads(text) if r.get("valor")], "BCB SGS 20774")


def parse_nmdb(source) -> list[dict]:
    """The zip (a path or a file object) of the quarterly national file, read line by line: it is 350 MB inside."""
    with zipfile.ZipFile(source) as z, z.open(z.namelist()[0]) as raw:
        lines = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
        header = next(csv.reader([lines.readline()]))
        need = {"GEOID", "MARKET", "YEAR", "MONTH", "SUPPRESSED", "SERIESID", "VALUE1"}
        if not need <= set(header):
            raise ValueError("FHFA NMDB: expected columns missing; the file layout changed")
        out = []
        for values in csv.reader(line for line in lines if ",USA," in line and ",AVE_INTRATE," in line):
            r = dict(zip(header, values))
            if r["GEOID"] == "USA" and r["MARKET"] == NMDB_MARKET and r["SERIESID"] == "AVE_INTRATE" \
                    and r["SUPPRESSED"] == "0" and r["VALUE1"]:
                out.append({"date": f"{int(r['YEAR'])}-{int(r['MONTH']):02d}", "rate": float(r["VALUE1"])})
    return _clean(out, "FHFA NMDB")


def parse_boc_total(text: str) -> list[dict]:
    """Bank of Canada: all uninsured funds advanced, whatever the term."""
    lines = list(csv.reader(io.StringIO(text)))
    about = {r[0]: (r[1], r[2]) for r in lines if len(r) == 4 and r[0] == BOC_SERIES}
    if about.get(BOC_SERIES) != ("Residential mortgages, uninsured, Total", "Mortgages - Funds advanced"):
        raise ValueError(f"Bank of Canada: {BOC_SERIES} is no longer all uninsured new mortgages")
    head = next(i for i, r in enumerate(lines) if r and r[0] == "date")
    col = lines[head].index(BOC_SERIES)
    return _clean([{"date": r[0][:7], "rate": float(r[col])} for r in lines[head + 1:]
                   if len(r) == len(lines[head]) and r[col]], "Bank of Canada")


def china() -> list[dict]:
    return [{"date": r["date"], "rate": r["rate"]} for r in json.loads(CHINA_FILE.read_text())["rates"]]


def fetch(cache, iso3: str) -> list[dict]:
    """[{"date": "YYYY-MM", "rate": percent}] from 2019 (GBR from April 2018), sorted."""
    if iso3 in ECB_AREAS:
        return parse_ecb(cache.text(ecb_url(iso3), f"ecb_mir_new_{ECB_AREAS[iso3][0]}.csv"), iso3)
    if iso3 == "USA":
        return parse_nmdb(cache.file(NMDB_URL, "fhfa_nmdb_new_quarterly.zip"))
    if iso3 == "CAN":  # the same download as home_rates.fetch_ca
        return parse_boc_total(cache.text(home_rates.BOC_URL, "boc_mortgage_rates.csv"))
    if iso3 == "GBR":
        rows = home_rates.fetch_gb(cache, GBR_FIRST)
        return _clean([r for r in rows if r["loan_share"] == home_rates.BOE_MAIN], "BoE", GBR_FIRST)
    if iso3 == "CHE":
        return home_rates.fetch_ch(cache)
    if iso3 == "IND":
        return home_rates.fetch_in()
    if iso3 == "BRA":
        return parse_bcb(cache.text(BCB_URL.format(year=date.today().year), "bcb_sgs_20774.json"))
    if iso3 == "CHN":
        return china()
    raise ValueError(f"no mortgage-rate source for {iso3}")

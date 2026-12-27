"""What money not spent on a home earns: two published figures per country, nominal, percent a year.

savings_account: the current average rate on new household term deposits.
  DEU ECB MFI interest rate statistics; GBR Bank of England (one-year fixed-rate bond); USA FDIC national rate
  (12-month certificate of deposit); CHE Swiss National Bank (two-year term deposit, mean of the rates banks publish); IND Reserve Bank of India, weighted average rate on fresh rupee term deposits.
share_fund: a long-run assumption set by a government, regulator or central bank, read by hand into
  data/manual/savings_assumptions.json. India has no official share assumption; its provident fund rate stands in.

Routes tested (25 December 2026): ECB data API, BoE database (CSV), SNB data portal, the RBI workbook already in
data/manual work. fdic.gov refuses scripts (403) and FRED did not answer. For Switzerland no official forward-looking
share return was found (BSV projections and compenswiss give none); the Tax Administration's own estimate for fund
units is used. The Jorda-Schularick-Taylor long-run series was not used: its licence (CC BY-NC-SA 4.0) asks for the
same licence on adaptations.
"""
from __future__ import annotations

import csv
import io
import json
from datetime import date, datetime, timedelta

from ..config import MANUAL
from . import (housing_aut_pol, housing_can, housing_esp, housing_prt, housing_stretch, xlsx_read)

SOURCES = [
    {"id": "ecb_deposit_rates", "name": "European Central Bank, bank interest rates on household term deposits, Germany",
     "url": "https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.DE.B.L22.A.R.A.2250.EUR.N"},
    {"id": "boe_deposit_rates", "name": "Bank of England, one-year fixed-rate bond deposits from households",
     "url": "https://www.bankofengland.co.uk/boeapps/database/"},
    {"id": "snb_deposit_rates", "name": "Swiss National Bank, published interest rates: two-year term deposits",
     "url": "https://data.snb.ch/en/topics/ziredev/cube/zikrepro"},
    {"id": "rbi_deposit_rates", "name": "Reserve Bank of India, weighted average rate on fresh rupee term deposits",
     "url": "https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx"},
    {"id": "fdic_national_rates", "name": "US Federal Deposit Insurance Corporation, national deposit rates",
     "url": "https://www.fdic.gov/national-rates-and-rate-caps"},
    {"id": "bmf_fund_example", "name": "German Finance Ministry, monthly report December 2026",
     "url": "https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2026/12/Inhalte/Kapitel-2-Analysen/2-2-finanzbildung-fuer-alle-lebensphasen.html"},
    {"id": "fca_projection_rate", "name": "Financial Conduct Authority, Handbook Notice 51: projection rates",
     "url": "https://www.fca.org.uk/publication/handbook/handbook-notice-51.pdf"},
    {"id": "philadelphia_fed_spf", "name": "Federal Reserve Bank of Philadelphia, Survey of Professional Forecasters",
     "url": "https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/spf-q1-2026"},
    {"id": "estv_return_estimate", "name": "Swiss Federal Tax Administration, report on capital and wealth taxes, 2023",
     "url": "https://www.estv2.admin.ch/stp/berichte/stp-berichte-2023-20231122-de.pdf"},
    {"id": "epfo_interest_rate", "name": "Press Information Bureau, India: Employees' Provident Fund interest rate",
     "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2234502&reg=48&lang=2"},
    *(s for s in (*housing_esp.SOURCES, *housing_prt.SOURCES, *housing_can.SOURCES, *housing_aut_pol.SOURCES,
                    *housing_stretch.SOURCES)
      if s["id"].startswith(("ecb_deposit_rates_", "boc_deposit_rates"))
      or s["id"] in ("esma_costs_perf_2025", "ifp_fpcanada_pag", "svensk_forsakring_prognos")),
]
ECB_URL = ("https://data-api.ecb.europa.eu/service/data/MIR/M.DE.B.L22.A.R.A.2250.EUR.N"
           "?format=csvdata&lastNObservations=12")
BOE_CODE = "IUMWTFA"
BOE_URL = ("https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=01/Jan/2025"
           f"&Dateto=now&SeriesCodes={BOE_CODE}&CSVF=TT&UsingCodes=Y&VPD=Y&VFD=N")
SNB_CODE = "D1_5_2"
SNB_URL = f"https://data.snb.ch/api/cube/zikrepro/data/csv/en?dimSel=D0(M),D1({SNB_CODE})&fromDate=2025-01"
ASSUMPTIONS = MANUAL / "savings_assumptions.json"
RBI_GLOB = "rbi_lending_rates_*.xlsx"
RBI_SHEET = "Fresh Rupee Term Deposits"


def _row(iso3, kind, rate, period, label, source_id) -> dict:
    return {"iso3": iso3, "kind": kind, "rate_pct": round(float(rate), 2), "period": period, "label": label,
            "source_id": source_id}


def parse_ecb(text: str) -> dict:
    seen = sorted((r["TIME_PERIOD"], r["OBS_VALUE"]) for r in csv.DictReader(io.StringIO(text)) if r["OBS_VALUE"])
    period, rate = seen[-1]
    return _row("DEU", "savings_account", rate, period, "new term deposits of households, average", "ecb_deposit_rates")


def parse_boe(text: str) -> dict:
    lines = [r for r in csv.reader(io.StringIO(text)) if r]
    if not any(r[0] == BOE_CODE and len(r) == 2 and "one year fixed rate bond" in r[1] for r in lines):
        raise ValueError(f"Bank of England: {BOE_CODE} is no longer the one-year fixed-rate bond")
    head = next(i for i, r in enumerate(lines) if r[0] == "DATE")
    seen = sorted((datetime.strptime(r[0], "%d %b %Y"), r[1]) for r in lines[head + 1:] if r[1].strip() not in ("", ".."))
    when, rate = seen[-1]
    return _row("GBR", "savings_account", rate, f"{when:%Y-%m}", "one-year fixed-rate savings bond, average",
                "boe_deposit_rates")


def parse_snb(text: str) -> dict:
    seen = sorted((r[0], r[3]) for r in csv.reader(io.StringIO(text), delimiter=";")
                  if len(r) == 4 and r[2] == SNB_CODE and r[3])
    period, rate = seen[-1]
    return _row("CHE", "savings_account", rate, period, "two-year term deposit, average of banks' published rates",
                "snb_deposit_rates")


def parse_rbi(data: bytes) -> dict:
    """Column 5 is all scheduled commercial banks; column 1 is the month as a spreadsheet day number."""
    rows = list(xlsx_read.rows(data, RBI_SHEET))
    if not any("Scheduled Commercial Banks" in str(r.get(5, "")) for r in rows):
        raise ValueError("RBI workbook: the all-banks column moved")
    serial, rate = max((r[1], r[5]) for r in rows if isinstance(r.get(1), float) and isinstance(r.get(5), float))
    month = f"{date(1899, 12, 30) + timedelta(days=int(serial)):%Y-%m}"
    return _row("IND", "savings_account", rate, month, "new term deposits, average", "rbi_deposit_rates")


def manual_rows(path=ASSUMPTIONS) -> list[dict]:
    saved = json.loads(path.read_text(encoding="utf-8"))["rows"]
    return [_row(r["iso3"], r["kind"], r["rate_pct"], r["period"], r["label"], r["source_id"]) for r in saved]


def fetch_deposits(cache) -> list[dict]:
    workbook = sorted(MANUAL.glob(RBI_GLOB))[-1]
    return [parse_ecb(cache.text(ECB_URL, "savings_ecb.csv")), parse_boe(cache.text(BOE_URL, "savings_boe.csv")),
            parse_snb(cache.text(SNB_URL, "savings_snb.csv")), parse_rbi(workbook.read_bytes()),
            housing_esp.fetch_deposit(cache), *housing_prt.fetch_deposits(cache),
            housing_can.fetch_deposit(cache), housing_aut_pol.fetch_aut_deposit(cache),
            housing_aut_pol.fetch_pol_deposit(cache), housing_stretch.fetch_deposit(cache),
            *(r for r in manual_rows() if r["kind"] == "savings_account")]


def fetch_funds(cache=None) -> list[dict]:
    return [r for r in manual_rows() if r["kind"] == "share_fund"]

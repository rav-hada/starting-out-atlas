"""Mortgage interest rates for the home-affordability tool: what a new home loan costs today.

Routes tested (December 2026), AGENTS.md rule 6:
- Germany: ECB Data Portal, MFI interest rate statistics `MIR.M.DE.B.A2C.P.R.A.2250.EUR.N` (new housing loans
  to households, rate fixed for over 10 years): works, CSV, no key. The Bundesbank publishes the same series
  as `BBIM1.M.DE.B.A2C.P.R.A.2250.EUR.N` (SUD119): works; used when the ECB is down.
- United States: in mortgage_rates.py (FHFA, conventional purchase loans). The best-known weekly survey is private and may not be republished; the copy
  of it on FRED keeps the same terms.
- Switzerland: Swiss National Bank data portal, cube `zikrepro` (interest rates banks publish for new business),
  fixed-rate mortgage of 10 years, mean of the banks: works, CSV, no key.
- India: the Reserve Bank's monthly "Lending and Deposit Rates" spreadsheet, Table 9, column Housing (average rate on
  new housing loans, scheduled commercial banks; domestic banks only from April 2020 to April 2021). The press release answers scripts, but the spreadsheet sits behind a browser check;
  SBI's rate page renders its table in the browser only. So the file is saved by hand as
  data/manual/rbi_lending_rates_YYYY-MM.xlsx; the newest one is read. The table starts in April 2020: no 2019 rate.
- United Kingdom: Bank of England database, quoted household rates, fixed for 5 years, by the share of the price borrowed
  (60, 75, 90 and 95%), monthly: works, CSV, no key. The series are named in the file, and the names are checked.
- Canada: Bank of Canada Valet, group A4_RATES_MORTGAGES, funds advanced, fixed for 5 years and over, uninsured and
  insured: works, CSV, no key. Kept in the clean tables; the tool does not offer Canada yet.
"""
from __future__ import annotations

import csv
import io
from datetime import date, datetime, timedelta
from pathlib import Path

from ..config import MANUAL
from . import xlsx_read

SOURCES = [
    {"id": "ecb_mir", "name": "European Central Bank, MFI interest rate statistics",
     "url": "https://data.ecb.europa.eu/data/datasets/MIR"},
    {"id": "bundesbank", "name": "Deutsche Bundesbank, MFI interest rate statistics",
     "url": "https://www.bundesbank.de/en/statistics/money-and-capital-markets/interest-rates-and-yields"},
    {"id": "snb_rates", "name": "Swiss National Bank, published interest rates for new business",
     "url": "https://data.snb.ch/en/topics/ziredev/cube/zikrepro"},
    # update the release number with each new file in data/manual/
    {"id": "rbi_walr", "name": "Reserve Bank of India, Lending and Deposit Rates of Scheduled Commercial Banks (Table 9)",
     "url": "https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080"},
    {"id": "boe_rates", "name": "Bank of England, quoted household interest rates",
     "url": "https://www.bankofengland.co.uk/boeapps/database/"},
    {"id": "boc_rates", "name": "Bank of Canada, interest rates charged by chartered banks: mortgages",
     "url": "https://www.bankofcanada.ca/rates/banking-and-financial-statistics/"},
]
ECB_KEY = "M.DE.B.A2C.P.R.A.2250.EUR.N"
ECB_URL = f"https://data-api.ecb.europa.eu/service/data/MIR/{ECB_KEY}?format=csvdata&startPeriod=2018-01"
BBK_URL = f"https://api.statistiken.bundesbank.de/rest/data/BBIM1/{ECB_KEY}?format=csv&lang=en"
SNB_URL = "https://data.snb.ch/api/cube/zikrepro/data/csv/en?dimSel=D0(M),D1(10)&fromDate=2019-01"
FIRST = "2019-01"
# Most of the price the loan covers -> Bank of England series, rate fixed for 5 years
BOE = {60: "IUMZO27", 75: "IUMBV42", 90: "IUMZO28", 95: "IUM5WTL"}
BOE_MAIN = 75  # the series with an unbroken record since 2019
BOE_URL = ("https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=01/Jan/2018"
           f"&Dateto=now&SeriesCodes={','.join(BOE.values())}&CSVF=TT&UsingCodes=Y&VPD=Y&VFD=N")
BOC_URL = "https://www.bankofcanada.ca/valet/observations/group/A4_RATES_MORTGAGES/csv"
BOC = {"uninsured": "V122667786", "insured": "V122667780"}


def parse_ecb(text: str) -> list[dict]:
    """ECB csvdata: one row per month. -> [{'date': 'YYYY-MM', 'rate': 3.61}]; the ECB's status "P"
    marks a provisional month."""
    rows = list(csv.DictReader(io.StringIO(text)))
    if not rows or "OBS_VALUE" not in rows[0]:
        raise ValueError("ECB MIR: no OBS_VALUE column; the reply is not data")
    out = [{"date": r["TIME_PERIOD"], "rate": float(r["OBS_VALUE"]), "provisional": r.get("OBS_STATUS") == "P"}
           for r in rows if r.get("OBS_VALUE")]
    return [r for r in out if r["date"] >= FIRST]


def parse_bbk(text: str) -> list[dict]:
    """Bundesbank csv: header lines, then 'YYYY-MM,value,flag'."""
    out = []
    for line in csv.reader(io.StringIO(text)):
        if len(line) >= 2 and len(line[0]) == 7 and line[0][4] == "-" and line[1] not in ("", "."):
            out.append({"date": line[0], "rate": float(line[1])})
    if not out:
        raise ValueError("Bundesbank: no monthly rows")
    return [r for r in out if r["date"] >= FIRST]


def parse_snb(text: str) -> list[dict]:
    """SNB cube csv (';', a few header lines): mean 10-year fixed mortgage rate per month."""
    out = [{"date": r[0], "rate": round(float(r[3]), 2)} for r in csv.reader(io.StringIO(text), delimiter=";")
           if len(r) == 4 and r[1:3] == ["M", "10"] and r[3]]
    if not out:
        raise ValueError("SNB zikrepro: no 10-year fixed mortgage rows; the cube changed")
    return sorted((r for r in out if r["date"] >= FIRST), key=lambda r: r["date"])


def fetch_ch(cache) -> list[dict]:
    return parse_snb(cache.text(SNB_URL, "snb_zikrepro_10y.csv"))


def fetch_de(cache) -> tuple[list[dict], str]:
    """Germany's rate, ECB first, Bundesbank second. Returns rows and the source id used."""
    try:
        return parse_ecb(cache.text(ECB_URL, "ecb_mir_de_housing.csv")), "ecb_mir"
    except Exception as exc:  # any fault in the first route: try the second, and say so
        cache.note("ecb_mir", f"the ECB did not answer ({exc}); used the Bundesbank copy of the series")
        return parse_bbk(cache.text(BBK_URL, "bbk_sud119.csv")), "bundesbank"


def parse_rbi(data: bytes) -> list[dict]:
    """RBI Table 9: weighted average rate on fresh rupee loans; the Housing column, one row per month end."""
    rows = [[r.get(k) for k in sorted(r)] for r in xlsx_read.rows(data, "Sector-wise Fresh WALR")]
    head = next((r for r in rows if any(str(c).strip() == "Housing" for c in r)), None)
    if head is None or not any("Fresh Rupee Loans" in str(c) for r in rows[:4] for c in r):
        raise ValueError("RBI Table 9: no Housing column for fresh loans; the layout changed")
    col = next(i for i, c in enumerate(head) if str(c).strip() == "Housing")
    early = any("data are provisional" in str(c).lower() for r in rows for c in r)  # said once, under the table
    out = []
    for r in rows[rows.index(head) + 1:]:
        if len(r) > col and isinstance(r[0], float) and isinstance(r[col], float):
            day = date(1899, 12, 30) + timedelta(days=int(r[0]))  # Excel's day count
            out.append({"date": f"{day:%Y-%m}", "rate": round(r[col], 2), "provisional": early})
    if not out:
        raise ValueError("RBI Table 9: no monthly rows")
    return sorted(out, key=lambda r: r["date"])


def fetch_in(folder: Path = MANUAL) -> list[dict]:
    files = sorted(folder.glob("rbi_lending_rates_*.xlsx"))
    if not files:
        raise ValueError("no rbi_lending_rates_YYYY-MM.xlsx in data/manual/")
    return parse_rbi(files[-1].read_bytes())


def parse_boe(text: str, first: str = FIRST) -> list[dict]:
    """Names first, then one row per month end: [{'date','loan_share','rate'}]."""
    lines = list(csv.reader(io.StringIO(text)))
    names = {r[0]: r[1] for r in lines if len(r) == 2 and r[0] in BOE.values()}
    for share, code in BOE.items():
        if f"5 year ({share}% LTV) fixed rate mortgage" not in names.get(code, ""):
            raise ValueError(f"Bank of England: {code} is no longer the 5-year fix at {share}%")
    head = next(i for i, r in enumerate(lines) if r and r[0] == "DATE")
    out = []
    for r in lines[head + 1:]:
        if len(r) != len(lines[head]):
            continue
        month = datetime.strptime(r[0], "%d %b %Y").strftime("%Y-%m")
        out += [{"date": month, "loan_share": share, "rate": float(r[lines[head].index(code)])}
                for share, code in BOE.items() if r[lines[head].index(code)].strip() not in ("", "..", "n/a")]
    if not any(r["loan_share"] == BOE_MAIN for r in out):
        raise ValueError("Bank of England: no monthly rows")
    return [r for r in out if r["date"] >= first]


def fetch_gb(cache, first: str = FIRST) -> list[dict]:
    return parse_boe(cache.text(BOE_URL, "boe_mortgage_rates.csv"), first)


def parse_boc(text: str) -> list[dict]:
    """Bank of Canada: [{'date','kind','rate'}] for new five-year-and-over fixed loans, insured and not."""
    lines = list(csv.reader(io.StringIO(text)))
    about = {r[0]: r[1:3] for r in lines if len(r) == 4 and r[0] in BOC.values()}
    for kind, code in BOC.items():
        label, group = about.get(code, ("", ""))
        if label != "Fixed rate, 5 years and over" or f"Funds advanced - Residential mortgages, {kind}," not in group:
            raise ValueError(f"Bank of Canada: {code} is no longer the {kind} 5-year fix on new loans")
    head = next(i for i, r in enumerate(lines) if r and r[0] == "date")
    out = [{"date": r[0][:7], "kind": kind, "rate": float(r[lines[head].index(code)])}
           for r in lines[head + 1:] if len(r) == len(lines[head]) and r[0][:7] >= FIRST
           for kind, code in BOC.items() if r[lines[head].index(code)]]
    if not out:
        raise ValueError("Bank of Canada: no monthly rows")
    return out


def fetch_ca(cache) -> list[dict]:
    return parse_boc(cache.text(BOC_URL, "boc_mortgage_rates.csv"))

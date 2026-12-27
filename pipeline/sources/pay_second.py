"""The second official count of pay, by API where the office gives one (pipeline/price_checks.py).

Keyless, tested 26 December 2026:
- United States: average hourly earnings in private firms (CES0500000003), monthly, read from FRED's public CSV of the
  Bureau of Labor Statistics series; the bureau's keyless API had used up its daily allowance.
- Canada: average weekly earnings from employers (SEPH, table 14-10-0203), monthly, StatCan WDS.
- United Kingdom: average weekly earnings (KAB9), monthly, ONS time series.
- Brazil: nominal usual earnings from all jobs (PNAD Contínua, SIDRA table 6390). The table gives moving quarters;
  only those that are calendar quarters are read.
- Japan: the labour ministry's monthly labour survey, real wage index of total cash earnings, all industries, firms of
  5 or more (e-Stat long series, statInfId 000032189777, CSV). Already after inflation.
Returns {"YYYY-MM" or "YYYY-Qn": money} in each office's own unit."""
from __future__ import annotations

import csv
import io
import json

from .ons_cpi import parse_monthly as parse_ons

SOURCES = {
    "USA": {"id": "bls_ces", "who": "Hourly pay in private firms",
            "name": "US Bureau of Labor Statistics, average hourly pay in private firms",
            "url": "https://data.bls.gov/timeseries/CES0500000003"},
    "CAN": {"id": "statcan_seph", "who": "Weekly pay, all ages",
            "name": "Statistics Canada, average weekly pay from employers",
            "url": "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020301"},
    "GBR": {"id": "ons_awe", "who": "Average weekly pay",
            "name": "Office for National Statistics, average weekly pay",
            "url": "https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/timeseries/"
                   "kab9/emp"},
    "BRA": {"id": "ibge_pnadc_pay", "who": "Pay from all jobs", "name": "IBGE, usual nominal pay from all jobs",
            "url": "https://sidra.ibge.gov.br/tabela/6390"},
    "JPN": {"id": "mhlw_wages", "who": "Pay after prices, all ages",
            "name": "Japan's labour ministry, monthly labour survey, real wage index",
            "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450071&tstat=000001011791"},
}
AFTER_INFLATION = {"JPN"}  # the office's own real index: not divided by a price index again
JP_URL = "https://www.e-stat.go.jp/stat-search/file-download?statInfId=000032189777&fileKind=1"
JP_REAL = "実質賃金指数（現金給与総額）"
US_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=CES0500000003&cosd=2019-01-01"
CA_URL = "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromCubePidCoordAndLatestNPeriods"
CA_REQUEST = [{"productId": 14100203, "coordinate": "1.1.1.2.0.0.0.0.0.0", "latestN": 240}]
GB_URL = ("https://www.ons.gov.uk/generator?format=csv&uri=/employmentandlabourmarket/peopleinwork/"
          "earningsandworkinghours/timeseries/kab9/emp")
BR_URL = "https://apisidra.ibge.gov.br/values/t/6390/n1/all/v/5929/p/all?formato=json"


def parse_us(text: str) -> dict[str, float]:
    out = {r["observation_date"][:7]: float(r["CES0500000003"]) for r in csv.DictReader(io.StringIO(text))
           if r["CES0500000003"] not in ("", ".")}
    if "2019-01" not in out:
        raise ValueError("US average hourly pay: no 2019; the file layout changed")
    return out


def parse_ca(text: str) -> dict[str, float]:
    out = {}
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        out |= {p["refPer"][:7]: float(p["value"]) for p in item["object"]["vectorDataPoint"]
                if p.get("value") is not None}
    return out


def parse_br(text: str) -> dict[str, float]:
    out = {}
    for r in json.loads(text)[1:]:
        code, value = r.get("D3C", ""), r.get("V")
        if len(code) == 6 and int(code[4:]) % 3 == 0 and value not in (None, "", "..", "...", "-"):
            out[f"{code[:4]}-Q{int(code[4:]) // 3}"] = float(value)
    if "2019-Q1" not in out:
        raise ValueError("IBGE PNAD pay: no 2019 quarter; the table layout changed")
    return out


def parse_jp(body: bytes) -> dict[str, float]:
    rows = csv.reader(io.StringIO(body.decode("cp932")))
    head = next(rows)
    at = head.index(JP_REAL)
    out = {f"{r[1]}-{r[2].strip()}": float(r[at]) for r in rows
           if r[0] == "指数" and r[3].strip() == "TL" and r[4].strip() == "T" and r[5].strip() == "0"
           and r[2].strip().isdigit() and r[1] >= "2019" and r[at].strip() not in ("", "-")}
    if "2019-01" not in out:
        raise ValueError("Japan monthly labour survey: no 2019; the file layout changed")
    return out


def fetch(cache, iso3: str) -> dict[str, float]:
    if iso3 == "JPN":
        return parse_jp(cache.get(JP_URL, "mhlw_wage_index.csv", check=parse_jp))
    if iso3 == "USA":
        return parse_us(cache.text(US_URL, "fred_ces0500000003.csv", check=lambda b: parse_us(b.decode())))
    if iso3 == "CAN":
        return parse_ca(cache.text(CA_URL, "statcan_seph_14100203.json", post_json=CA_REQUEST,
                                   check=lambda b: parse_ca(b.decode())))
    if iso3 == "GBR":
        return parse_ons(cache.text(GB_URL, "ons_kab9.csv", check=lambda b: parse_ons(b.decode())))
    return parse_br(cache.text(BR_URL, "ibge_pnadc_pay_6390.json", check=lambda b: parse_br(b.decode("utf-8-sig"))))

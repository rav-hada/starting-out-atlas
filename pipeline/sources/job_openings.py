"""Job openings (vacancies) for step 1, from each country's official vacancy survey. No keys.

Every series counts unfilled jobs that employers are actively recruiting for, at all ages; none is
split by age or experience. Yearly figures are the mean of the year's months or quarters, and a year
counts only when every month or quarter is published. The months or quarters themselves are returned too,
for the newest four quarters (pipeline/windows.py).

  USA  BLS Job Openings and Labor Turnover Survey, total nonfarm openings, JTS000000000000000JOL (monthly,
       seasonally adjusted; the unadjusted 2019 mean differs by 0.04%)
  CAN  Statistics Canada Job Vacancy and Wage Survey, table 14-10-0441-01, Canada, job vacancies (quarterly)
  GBR  ONS Vacancy Survey, AP2Y, total vacancies, thousands (quarterly, seasonally adjusted)
  DEU, FRA, CHE, IRL, AUT, NLD, ESP, PRT, SWE, POL
       Eurostat jvs_q_r21, industry, construction and services (NACE Rev. 2.1 B-T), all firm sizes (quarterly,
       back-cast by Eurostat to 2015). It replaced jvs_q_nace2, which ends at 2025-Q4; their 2019 means differ
       by less than 1% (checked 26 Dec 2026).
  JPN  Ministry of Health, Labour and Welfare, active openings per active applicant at public job centres
       (Hello Work), calendar years, from the ministry's Employment Referrals statistics (一般職業紹介状況),
       long time-series table 1 on e-Stat: all general workers, part-time in, new graduates out. A ratio, not
       a count. e-Stat gives each month's release a new file id, read from its list page. e-Stat's terms allow
       free reuse with the source named, compatible with CC BY 4.0.

Routes tested where there is no count (22 Dec 2026):
  ITA  Eurostat jvs_q_nace2: vacancy rate only, counts confidential. Istat SDMX
       534_1038_DF_DCSC_POSTIVAC_2_1: vacancy rate only.
  CHN, IND, BRA  ILOSTAT: no vacancy indicator in its catalogue. OECD infra-annual registered
       unemployment and job vacancies (DSD_OLAB@DF_OIALAB_INDIC): no series for these countries.
       Brazil's CAGED records hires, not openings.
  JPN  MHLW press releases: PDF only. The JILPT copy of the series is not used: its terms ban copying.
"""
from __future__ import annotations

import json
import re
from datetime import date

from ..cache import MissingRaw
from ..config import EU2
from . import bls, eurostat, xlsx_read

SOURCES = {
    "bls_jolts": {"id": "bls_jolts", "name": "US Bureau of Labor Statistics, Job Openings and Labor Turnover Survey",
                  "url": "https://www.bls.gov/jlt/"},
    "statcan_jvws": {"id": "statcan_jvws", "name": "Statistics Canada, Job Vacancy and Wage Survey",
                     "url": "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410044101"},
    "ons_vacancies": {"id": "ons_vacancies", "name": "Office for National Statistics, Vacancy Survey",
                      "url": "https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms"},
    "eurostat_jvs": {"id": "eurostat_jvs", "name": "Eurostat, job vacancy statistics",
                     "url": "https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table"},
    "mhlw_openings": {"id": "mhlw_openings",
                      "name": "Japan's Ministry of Health, Labour and Welfare, Employment Referrals statistics",
                      "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450222",
                      "publisher": "Ministry of Health, Labour and Welfare, Japan",
                      "license": "e-Stat terms of use: free reuse with the source named (compatible with CC BY 4.0)",
                      "license_url": "https://www.e-stat.go.jp/terms-of-use",
                      "datasets": ["e-Stat 00450222, long time-series table 1"]},
}
SOURCE = SOURCES["bls_jolts"]

JOLTS_SERIES = "JTS000000000000000JOL"
STATCAN_URL = "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromCubePidCoordAndLatestNPeriods"
STATCAN_REQ = [{"productId": 14100441, "coordinate": "1.1.0.0.0.0.0.0.0.0", "latestN": 60}]
ONS_URL = ("https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/"
           "timeseries/ap2y/lms/data")
JVS_GEO = {iso: geo for iso, geo in EU2.items() if iso != "ITA"}  # Italy publishes rates only
JVS_URL = (f"{eurostat.API}/jvs_q_r21?format=JSON&lang=EN&{'&'.join(f'geo={g}' for g in JVS_GEO.values())}"
           "&indic_em=JOBVAC&nace_r2_1=B-T"
           "&sizeclas=TOTAL&s_adj=NSA&sinceTimePeriod=2015-Q1")
MHLW_LIST = ("https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&toukei=00450222"
             "&tstat=000001020327&cycle=1&tclass1=000001251977&tclass2val=0")
MHLW_FILE = "https://www.e-stat.go.jp/stat-search/file-download?statInfId={}&fileKind=0"
FIRST = 2015


def _full_years(periods: dict[int, list[float]], need: int) -> dict[int, float]:
    return {y: sum(v) / len(v) for y, v in sorted(periods.items()) if len(v) == need and y >= FIRST}


def parse_jolts(texts: list[str]) -> dict[int, float]:
    """Yearly mean of monthly openings, in jobs (BLS publishes thousands)."""
    return {y: v * 1000 for y, v in bls.parse(texts).items() if y >= FIRST}


def jolts_months(texts: list[str]) -> dict[str, float]:
    """{"2026-10": openings, in jobs}."""
    out: dict[str, float] = {}
    for text in texts:
        d = json.loads(text)
        if d.get("status") != "REQUEST_SUCCEEDED":
            raise ValueError(f"BLS JOLTS: {d.get('status')}")
        for p in d["Results"]["series"][0]["data"]:
            if re.fullmatch(r"M(0[1-9]|1[0-2])", p["period"]) and p["value"] not in ("", "-"):
                out[f"{p['year']}-{p['period'][1:]}"] = float(p["value"]) * 1000
    return dict(sorted(out.items()))


def statcan_quarters(text: str) -> dict[str, float]:
    """{"2026-Q3": openings}."""
    out: dict[str, float] = {}
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        for p in item["object"]["vectorDataPoint"]:
            if p.get("value") is not None:
                out[f"{p['refPer'][:4]}-Q{(int(p['refPer'][5:7]) + 2) // 3}"] = float(p["value"])
    return out


def _years(quarters: dict[str, float]) -> dict[int, float]:
    q: dict[int, list[float]] = {}
    for period, value in quarters.items():
        q.setdefault(int(period[:4]), []).append(value)
    return _full_years(q, 4)


def parse_statcan(text: str) -> dict[int, float]:
    """Yearly mean of four quarters; 2020 Q2 and Q3 were not collected, so 2020 is left out."""
    return _years(statcan_quarters(text))


def ons_quarters(text: str) -> dict[str, float]:
    d = json.loads(text)
    if d.get("description", {}).get("cdid") != "AP2Y":
        raise ValueError("ONS: not the AP2Y vacancies series")
    return {f"{p['year']}-{p['date'].split()[-1]}": float(p["value"]) * 1000
            for p in d["quarters"] if p["value"].strip()}


def parse_ons(text: str) -> dict[int, float]:
    return _years(ons_quarters(text))


def jvs_quarters(text: str) -> dict[str, dict[str, float]]:
    """{geo: {"2026-Q3": openings}}."""
    out: dict[str, dict[str, float]] = {}
    for p in eurostat.decode(text):
        if p.get("sizeclas", "TOTAL") == "TOTAL" and p.get("s_adj", "NSA") == "NSA":
            out.setdefault(p["geo"], {})[p["time"]] = p["value"]
    return out


def jvs_provisional(text: str) -> dict[str, set[str]]:
    """{geo: {quarters Eurostat marks as provisional (flag 'p')}}."""
    out: dict[str, set[str]] = {}
    for p in eurostat.decode(text):
        if p.get("sizeclas", "TOTAL") == "TOTAL" and p.get("s_adj", "NSA") == "NSA" and "p" in p["status"]:
            out.setdefault(p["geo"], set()).add(p["time"])
    return out


def parse_jvs(text: str) -> dict[str, dict[int, tuple[float, bool]]]:
    """{geo: {year: (openings, definition_differs)}}; Eurostat flag 'd' = definition differs."""
    q: dict[tuple[str, int], list[float]] = {}
    flagged: dict[tuple[str, int], bool] = {}
    for p in eurostat.decode(text):
        if p.get("sizeclas", "TOTAL") != "TOTAL" or p.get("s_adj", "NSA") != "NSA":
            continue
        k = (p["geo"], int(p["time"][:4]))
        q.setdefault(k, []).append(p["value"])
        flagged[k] = flagged.get(k, False) or "d" in p["status"]
    out: dict[str, dict[int, tuple[float, bool]]] = {}
    for (geo, year), v in sorted(q.items()):
        if len(v) == 4 and year >= FIRST:
            out.setdefault(geo, {})[year] = (sum(v) / 4, flagged[(geo, year)])
    return out


def mhlw_file_url(page: str) -> str:
    """The newest release of long time-series table 1, from e-Stat's list page."""
    m = re.search(r"労働市場関係指標.{0,2000}?statInfId=(\d+)&(?:amp;)?fileKind=0", page, re.S)
    if not m:
        raise ValueError("e-Stat 00450222: table 1 is not on the list page")
    return MHLW_FILE.format(m[1])


def parse_mhlw(content: bytes) -> dict[int, float]:
    """Calendar-year active openings per active applicant (有効求人倍率), Japan. The first column of that name
    holds the actual figures (the second is seasonally adjusted); rows for fiscal years (年度), quarters and
    months are left out."""
    column, out = None, {}
    for r in xlsx_read.rows(content):
        if column is None:
            column = next((k for k in sorted(r) if r[k] == "有効求人倍率"), None)
            continue
        m = re.fullmatch(r"(\d{4})年", str(r.get(0, "")).strip())
        if m and not str(r.get(2, "")).strip() and isinstance(r.get(column), float):
            out[int(m[1])] = r[column]
    if not out:
        raise ValueError("MHLW table 1: jobs-to-applicants column not found")
    return {y: v for y, v in out.items() if y >= FIRST}


def mhlw_months(content: bytes) -> dict[str, float]:
    """{"2026-11": active openings per active applicant}, the monthly rows of the same column, unadjusted."""
    column, out = None, {}
    for r in xlsx_read.rows(content):
        if column is None:
            column = next((k for k in sorted(r) if r[k] == "有効求人倍率"), None)
            continue
        year = re.fullmatch(r"(\d{4})年", str(r.get(0, "")).strip())
        month = re.fullmatch(r"(\d{1,2})月", str(r.get(2, "")).strip())  # \d takes the full-width digits too
        if year and month and isinstance(r.get(column), float):
            out[f"{year[1]}-{int(month[1]):02d}"] = r[column]
    return out


def fetch(cache) -> dict:
    jolts = []
    for start in range(FIRST, date.today().year + 1, 10):  # the API gives at most 10 years at a time
        body = bls.request(start, start + 9, JOLTS_SERIES)
        try:
            jolts.append(cache.text(bls.api_url(), f"bls_jolts_{start}_{start + 9}.json", post_json=body,
                                    check=lambda b: bls.parse([b.decode()])))
        except MissingRaw:  # offline: only a block starting this year may not have been saved yet
            if start == FIRST or start < date.today().year:
                raise
    canada = cache.text(STATCAN_URL, "statcan_14100441.json", post_json=STATCAN_REQ)
    uk = cache.text(ONS_URL, "ons_ap2y.json")
    jvs = cache.text(JVS_URL, "eurostat_jvs_q_r21.json")
    japan = cache.get(mhlw_file_url(cache.text(MHLW_LIST, "mhlw_openings_list.html")), "mhlw_openings_table1.xlsx")
    return {
        "USA": parse_jolts(jolts),
        "CAN": parse_statcan(canada),
        "GBR": parse_ons(uk),
        "jvs": parse_jvs(jvs),
        "JPN_ratio": parse_mhlw(japan),
        # The months and quarters behind the yearly means.
        "periods": {"USA": jolts_months(jolts), "CAN": statcan_quarters(canada), "GBR": ons_quarters(uk),
                    **{iso: jvs_quarters(jvs).get(geo, {}) for iso, geo in JVS_GEO.items()},
                    "JPN_ratio": mhlw_months(japan)},
        "provisional": {iso: jvs_provisional(jvs).get(geo, set()) for iso, geo in JVS_GEO.items()},
    }

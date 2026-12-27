"""Young adults' pay, national, from each country's own statistics. One reader per source, each returning
[{'year', 'age', 'value', 'unit', 'statistic'}]. Levels are in the publisher's own unit. No keys.

Routes tested (December 2026), AGENTS.md rule 6:
- USA: BLS public API, CPS series LEU0252888500 (median usual weekly earnings, full-time wage and salary workers,
  25 to 34), annual averages: works. bls.gov news release, CPS table 37 and download.bls.gov answer 403; FRED timed out.
- Germany: Federal Employment Agency, pay statistics workbook (time series since 2018): works. Its age bands are under
  25, 25 to 54, 55 and over only. Destatis earnings survey by age is comparable only from 2022; Eurostat SES is 2018
  and 2022. No annual official 25 to 34 series since 2019 was found.
- Switzerland: FSO Earnings Structure Survey, STAT-TAB cube 205: works; every second year (2018 to 2024), so no 2019.
- Japan: Basic Survey on Wage Structure, e-Stat files already read by estat_bsws: works.
- Netherlands: CBS StatLine 84494NED (wage from employment, people of 25 up to 35, part-time included): works.
  86355NED (hourly pay) has no age.
- Sweden: SCB API, salary structure by age (tables LonYrkeAlder4A and 4AN): works. The split at 2023: the quality
  declaration (section 5.1, scb.se/contentassets/866428f1e4c346ccabe0c37ec2f33170/am0110_kd_2024_250617.pdf) names one
  change for 2023, the upper age limit from 66 to 68. Ages 25 to 34 are not touched, so the two tables are joined.
- Spain: INE API, annual wage structure survey, series EAES1588: works.
- Ireland: CSO PxStat DEA04 gives ages only by sex, DDA11 only 25 to 29 and 30 to 39 to 2023: not used.
- Eurostat earn_ses (FRA, ITA, AUT, PRT, POL and the rest): survey years 2018 and 2022 only: not used.
"""
from __future__ import annotations

import json
import os
import re
from datetime import date

from . import bls, estat_bsws, xlsx_read
from .uk_pay import clean
from ..cache import not_published

FIRST = 2019

SOURCES = {
    "USA": {"id": "bls_cps_earnings", "name": "US Bureau of Labor Statistics, Current Population Survey, usual weekly "
            "earnings (LEU0252888500)", "url": "https://www.bls.gov/cps/earnings.htm"},
    "DEU": {"id": "ba_entgelt", "name": "Statistics of the Federal Employment Agency, Germany: gross monthly pay",
            "url": "https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html"
                   "?topic_f=beschaeftigung-entgelt-entgelt"},
    "CHE": {"id": "bfs_lse", "name": "Federal Statistical Office, Swiss Earnings Structure Survey",
            "url": "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0304010000_205/"},
    "JPN": estat_bsws.SOURCE,
    "NLD": {"id": "cbs_income", "name": "Statistics Netherlands (CBS), StatLine 84494NED",
            "url": "https://opendata.cbs.nl/statline/#/CBS/nl/dataset/84494NED/table"},
    "SWE": {"id": "scb_salary", "name": "Statistics Sweden, salary structure statistics by age",
            "url": "https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/"},
    "ESP": {"id": "ine_eaes", "name": "Spain, INE, Annual Wage Structure Survey",
            "url": "https://www.ine.es/jaxiT3/Tabla.htm?t=28201"},
}


def _row(year: int, age: str, value: float, unit: str, statistic: str) -> dict:
    return {"year": year, "age": age, "value": round(value, 1), "unit": unit, "statistic": statistic}


def _need(rows: list[dict], who: str) -> list[dict]:
    if not rows:
        raise ValueError(f"{who}: no figures; the reply changed")
    return sorted(rows, key=lambda r: (r["age"], r["year"]))


# ---- USA ----
BLS_SERIES = "LEU0252888500"


def parse_bls(text: str) -> list[dict]:
    d = json.loads(text)
    if d.get("status") != "REQUEST_SUCCEEDED":
        why = f"BLS: {d.get('message')}"
        if key := os.environ.get("BLS_API_KEY"):
            why = why.replace(key, "***")  # a refusal may quote the key; errors are logged
        raise ValueError(why)
    data = d["Results"]["series"][0]["data"]
    return _need([_row(int(x["year"]), "25-34", float(x["value"]), "usd_per_week", "median")
                  for x in data if x["period"] == "Q05" and int(x["year"]) >= FIRST], "BLS")


def fetch_usa(cache) -> list[dict]:
    """With BLS_API_KEY set, the keyed API, as for consumer prices; the keyless one allows very few requests a day."""
    body = bls.request(FIRST, date.today().year, BLS_SERIES)
    return parse_bls(cache.text(bls.api_url(), "bls_cps_pay_25_34.json", post_json=body,
                                check=lambda reply: parse_bls(reply.decode())))


def parse_bls_quarters(text: str) -> list[dict]:
    """The newest quarter's median weekly pay, as one row with `quarter`. October to December 2025 was not published."""
    data = json.loads(text)["Results"]["series"][0]["data"]
    found = {f"{x['year']}-Q{int(x['period'][1:])}": float(x["value"]) for x in data
             if x["period"] in ("Q01", "Q02", "Q03", "Q04") and x["value"] not in ("", "-")}
    if not found:
        raise ValueError("BLS: no quarterly pay")
    newest = max(found)
    return [{"quarter": newest, "age": "25-34", "value": found[newest], "unit": "usd_per_week", "statistic": "median"}]


def fetch_usa_series(cache) -> dict[str, float]:
    """{"2026-Q3": median weekly pay at 25-34}, every quarter from 2019."""
    fetch_usa(cache)  # the same reply
    data = json.loads(cache.text(bls.api_url(), "bls_cps_pay_25_34.json"))["Results"]["series"][0]["data"]
    return {f"{x['year']}-Q{int(x['period'][1:])}": float(x["value"]) for x in data
            if x["period"] in ("Q01", "Q02", "Q03", "Q04") and x["value"] not in ("", "-")}


def fetch_usa_quarter(cache) -> list[dict]:
    fetch_usa(cache)  # the same reply
    return parse_bls_quarters(cache.text(bls.api_url(), "bls_cps_pay_25_34.json"))


# ---- Germany ----
BA_URL = ("https://statistik.arbeitsagentur.de/Statistikdaten/Detail/{year}12/iiia6/beschaeftigung-entgelt-entgelt/"
          "entgelt-dwolk-0-{year}12-xlsx.xlsx?__blob=publicationFile")
BA_AGES = {"unter 25 Jahre": "under 25", "25 bis unter 55 Jahre": "25-54"}


def parse_ba(rows: list[dict]) -> list[dict]:
    """Sheet 3.2: a row of 31 December dates (Excel day numbers) over median gross monthly pay, full-time."""
    years: dict[int, int] = {}
    out = []
    for r in rows:
        numbers = {k: v for k, v in r.items() if k and isinstance(v, float)}
        if not years:
            if numbers and all(40000 < v < 60000 for v in numbers.values()):
                years = {k: date.fromordinal(date(1899, 12, 30).toordinal() + int(v)).year for k, v in numbers.items()}
            continue
        age = BA_AGES.get(str(r.get(0, "")).strip())
        if age:
            out += [_row(years[k], age, v, "eur_per_month", "median") for k, v in numbers.items() if years[k] >= FIRST]
    if {r["age"] for r in out} != set(BA_AGES.values()):
        raise ValueError("BA pay: an age row is missing; the workbook layout changed")
    return _need(out, "BA pay")


def fetch_deu(cache) -> list[dict]:
    """One workbook holds the whole series; the newest year published is taken."""
    if cache.offline:
        saved = sorted(cache.raw_dir.glob("ba_entgelt_*.xlsx"))
        if not saved:
            raise ValueError("no ba_entgelt_YYYY.xlsx in data/raw")
        return parse_ba(list(xlsx_read.rows(clean(saved[-1].read_bytes()), "3.2")))
    for year in range(date.today().year - 1, date.today().year - 4, -1):
        try:
            data = cache.get(BA_URL.format(year=year), f"ba_entgelt_{year}.xlsx")
        except Exception as exc:
            if not not_published(exc):
                raise
            continue
        return parse_ba(list(xlsx_read.rows(clean(data), "3.2")))
    raise ValueError("BA pay: no workbook for the last three years")


# ---- Switzerland ----
BFS_URL = "https://www.pxweb.bfs.admin.ch/api/v1/de/px-x-0304010000_205/px-x-0304010000_205.px"
BFS_QUERY = {"query": [{"code": c, "selection": {"filter": "item", "values": [v]}} for c, v in
                       (("Grossregion", "-1"), ("Berufsgruppe", "-1"), ("Lebensalter", "1"), ("Geschlecht", "-1"),
                        ("Zentralwert und andere Perzentile", "1"))], "response": {"format": "json"}}


def parse_bfs(text: str) -> list[dict]:
    """Median monthly gross pay, made comparable to full time, ages up to 29."""
    return _need([_row(int(d["key"][0]), "under 30", float(d["values"][0]), "chf_per_month", "median")
                  for d in json.loads(text)["data"] if int(d["key"][0]) >= 2018], "FSO")


def fetch_che(cache) -> list[dict]:
    return parse_bfs(cache.text(BFS_URL, "bfs_lse_pay_under30.json", post_json=BFS_QUERY))


# ---- Japan ----
def parse_japan(years: dict[int, dict]) -> list[dict]:
    """{year: the general-worker table of estat_bsws}. Mean yearly pay of full-time employees 25 to 34: June contract
    pay times 12 plus the past year's bonuses, weighted by head count. Amounts there are thousands of yen."""
    out = []
    for year, table in years.items():
        bands = [table[a] for a in ("25~29", "30~34")]
        people = sum(b["workers"] for b in bands)
        if not people or not all(b["cash"] for b in bands):
            raise ValueError(f"BSWS {year}: no pay for ages 25 to 34")
        total = sum(b["workers"] * (12 * b["cash"] + b["bonus"]) for b in bands)
        out.append(_row(year, "25-34", 1000 * total / people, "jpy_per_year", "mean"))
    return _need(out, "BSWS")


def fetch_jpn(cache) -> list[dict]:
    b = estat_bsws
    return parse_japan({year: b.parse(cache.get(b.URL.format(id=files[0][0], kind=files[0][1]),
                                                b._name(year, "general")), "general")
                        for year, files in b.FILES.items()})


# ---- Netherlands ----
CBS_URL = ("https://opendata.cbs.nl/ODataApi/odata/84494NED/TypedDataSet?$format=json&$filter="
           "Geslacht%20eq%20'T001038'%20and%20Inkomensbestanddelen%20eq%20'A047878'%20and%20"
           "KenmerkenVanPersonen%20eq%20'53500%20%20'")
CBS_PERIODS_URL = "https://opendata.cbs.nl/ODataApi/odata/84494NED/Perioden?$format=json"


def parse_cbs(text: str, periods: str) -> list[dict]:
    """Median yearly wage of people aged 25 up to 35 who had a wage; thousands of euros. A year the office has not
    yet made final (its status in `periods` is not "Definitief") says provisional."""
    status = {p["Key"]: p["Status"] for p in json.loads(periods)["value"]}
    return _need([_row(int(x["Perioden"][:4]), "25-34", 1000 * x["MediaanInkomen_5"], "eur_per_year",
                       "median" if status[x["Perioden"]] == "Definitief" else "median, provisional")
                  for x in json.loads(text)["value"]
                  if int(x["Perioden"][:4]) >= FIRST and x["MediaanInkomen_5"] is not None], "CBS")


def fetch_nld(cache) -> list[dict]:
    return parse_cbs(cache.text(CBS_URL, "cbs_84494_wage_25_35.json"),
                     cache.text(CBS_PERIODS_URL, "cbs_84494_periods.json"))


# ---- Sweden ----
SCB_URL = "https://api.scb.se/OV0104/v1/doris/en/ssd/AM/AM0110/AM0110A/{}"
SCB_TABLES = (("LonYrkeAlder4A", "000000C4"), ("LonYrkeAlder4AN", "000007BN"))  # (table, "Monthly salary")


def scb_query(content: str) -> dict:
    picks = (("Sektor", "0"), ("Yrke2012", "0000"), ("Kon", "1+2"), ("Alder", "25-34"), ("ContentsCode", content))
    return {"query": [{"code": c, "selection": {"filter": "item", "values": [v]}} for c, v in picks],
            "response": {"format": "json"}}


def parse_scb(texts: list[str]) -> list[dict]:
    """Average monthly salary (full-time equivalent), all sectors, ages 25 to 34.

    The series is two tables joined, so either one answering with nothing would quietly cut it short: each must
    give figures, and together every year from the first with none twice."""
    tables = [[_row(int(d["key"][-1]), "25-34", float(d["values"][0]), "sek_per_month", "mean")
               for d in json.loads(text)["data"] if int(d["key"][-1]) >= FIRST] for text in texts]
    if not all(tables):
        raise ValueError("SCB: a table gave no figures; the reply changed")
    out = _need([row for table in tables for row in table], "SCB")
    years = [row["year"] for row in out]
    if years != list(range(FIRST, years[-1] + 1)):
        raise ValueError(f"SCB: years missing or repeated: {years}")
    return out


def fetch_swe(cache) -> list[dict]:
    return parse_scb([cache.text(SCB_URL.format(table), f"scb_{table}.json", post_json=scb_query(content))
                      for table, content in SCB_TABLES])


# ---- Spain ----
INE_URL = "https://servicios.ine.es/wstempus/js/EN/DATOS_SERIE/EAES1588?date=20190101:"


def parse_ine(text: str) -> list[dict]:
    """Average gross yearly earnings per worker, both sexes, 25 to 34."""
    d = json.loads(text)
    if not re.search(r"Both genders.*25 to 34.*National Total.*gross", d["Nombre"]):
        raise ValueError(f"INE: series EAES1588 is now {d['Nombre']!r}")
    return _need([_row(x["Anyo"], "25-34", x["Valor"], "eur_per_year", "mean") for x in d["Data"]
                  if x["Anyo"] >= FIRST and x["Valor"] and x["Valor"] > 0], "INE")


def fetch_esp(cache) -> list[dict]:
    return parse_ine(cache.text(INE_URL, "ine_eaes1588.json"))


FETCH = {"USA": fetch_usa, "DEU": fetch_deu, "CHE": fetch_che, "JPN": fetch_jpn, "NLD": fetch_nld,
         "SWE": fetch_swe, "ESP": fetch_esp}

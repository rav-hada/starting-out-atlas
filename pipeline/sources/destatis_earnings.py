"""Destatis (German Federal Statistical Office), hourly pay by age (GENESIS table downloads, no login).

The GENESIS web service needs an account, but each published table is also a plain CSV download.
Each download holds the latest reference month only.

  62111-0005  Structure of Earnings Survey, April 2018: mean gross hourly pay by age
  62111-0003  Structure of Earnings Survey, April 2018: number of jobs by age (without apprentices)
  62361-0047  Earnings Survey, latest April: mean gross hourly pay by age (gender pay gap definition)
  62361-0045  Earnings Survey, latest April: number of jobs by age

Pay tables use the Eurostat gender pay gap definition: all employees including part-time, without
special payments, firms with 10 or more employees, all sectors except public administration.
Table 62361-0031 also has pay by age but covers full-time employees only, so it is not used."""
from __future__ import annotations

SOURCE = {"id": "destatis_earnings", "name": "Destatis, Earnings Survey and Structure of Earnings Survey",
          "url": "https://www.destatis.de/EN/Themes/Labour/Earnings/_node.html"}
URL = "https://genesis.destatis.de/genesisWS/downloads/00/tables/{table}_00.csv"
PAY_TABLES = ("62111-0005", "62361-0047")
JOB_TABLES = ("62111-0003", "62361-0045")
UNDER_25 = "unter 25 Jahre"


def _number(text: str) -> float:
    return float(text.replace(".", "").replace(",", "."))


def _period(cell: str) -> int | None:
    """'2018' or '04/2026' to the year."""
    tail = cell.split("/")[-1].strip()
    return int(tail) if len(tail) == 4 and tail.isdigit() else None


def parse_pay(text: str) -> dict[int, dict[str, float]]:
    """{year: {'under25': mean hourly EUR, 'all': mean hourly EUR}} (both sexes)."""
    out: dict[int, dict[str, float]] = {}
    for line in text.splitlines():
        cells = line.split(";")
        year = _period(cells[0]) if len(cells) > 2 else None
        if year is None:
            continue
        key = {UNDER_25: "under25", "Insgesamt": "all"}.get(cells[1])
        if key:
            out.setdefault(year, {})[key] = _number(cells[2])
    if not out or any(set(v) != {"under25", "all"} for v in out.values()):
        raise ValueError("Destatis pay table: age rows missing; the layout changed")
    return out


def parse_jobs(text: str) -> dict[int, dict[str, float]]:
    """{year: {'under25': jobs, 'all': jobs}} in thousands, from the all-industries row.

    The first column of the age block is 'under 25 years, jobs'; the last block is the total."""
    ages: list[str] = []
    for line in text.splitlines():
        cells = line.split(";")
        if UNDER_25 in cells:
            ages = cells
        year = _period(cells[0]) if len(cells) > 3 else None
        if year is not None and cells[1] == "" and cells[2] == "Insgesamt":
            if not ages or ages[3] != UNDER_25 or ages[-3] != "Insgesamt":
                raise ValueError("Destatis job table: age header changed")
            return {year: {"under25": _number(cells[3]), "all": _number(cells[-3])}}
    raise ValueError("Destatis job table: no all-industries row; the layout changed")


def _fetch(cache, table: str) -> str:
    return cache.get(URL.format(table=table), f"step3_destatis_{table}.csv").decode("latin-1")


def fetch_pay(cache) -> dict[int, dict]:
    """{year: {'under25', 'all', 'jobs_under25', 'jobs_all', 'tables'}} for both surveys."""
    out = {}
    for pay_table, job_table in zip(PAY_TABLES, JOB_TABLES):
        pay, jobs = parse_pay(_fetch(cache, pay_table)), parse_jobs(_fetch(cache, job_table))
        for year, p in pay.items():
            if year not in jobs:
                raise ValueError(f"Destatis {pay_table} is for {year} but {job_table} is not")
            out[year] = {**p, "jobs_under25": jobs[year]["under25"], "jobs_all": jobs[year]["all"],
                         "tables": f"{pay_table} + {job_table}"}
    return out


def adult_mean(mean_all: float, mean_young: float, young_share: float) -> float:
    """Mean of everyone else: the all-ages mean with the young group taken out."""
    return (mean_all - young_share * mean_young) / (1 - young_share)

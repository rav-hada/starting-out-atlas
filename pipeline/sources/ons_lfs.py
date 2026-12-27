"""UK Office for National Statistics, Labour Force Survey counts of people out of work (no key).

Three ONS workbooks, all not seasonally adjusted, rolling three-month periods (only calendar quarters are read):
  A05 NSA       employment, unemployment and inactivity by age group (ages 16-17, 18-24, 25-34, 16 and over)
  UNEM01 NSA    unemployment by age and duration (12 months or more, ages 16-17 and 18-24)
  NEET table 1  young people not in education, employment or training, ages 16-24, sheet "People - NSA"
and, from Nomis (the ONS), the mid-year population aged 15: the survey starts at 16, so 15-year-olds are added to
the 15-24 population from it. Each workbook's address changes with every release, so the dataset page is read first.
Counts in the workbooks are people, not thousands.

Used instead of ILOSTAT (same survey): from January 2026 the ILO's UK figures no longer match the ONS's, and its
population aged 15 and over is below the ONS's aged 16 and over. See docs/countries/GBR.md."""
from __future__ import annotations

import csv
import io
import re

import xlrd

from . import xlsx_read

_SITE = "https://www.ons.gov.uk"
_DATASETS = _SITE + "/employmentandlabourmarket/"
PAGES = {
    "a05": _DATASETS + "peopleinwork/employmentandemployeetypes/datasets/"
                       "employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa",
    "unem01": _DATASETS + "peoplenotinwork/unemployment/datasets/"
                          "unemploymentbyageanddurationnotseasonallyadjustedunem01nsa",
    "neet": _DATASETS + "peoplenotinwork/unemployment/datasets/"
                        "youngpeoplenotineducationemploymentortrainingneettable1",
}
SOURCE = {"id": "ons_lfs", "name": "UK Office for National Statistics, Labour Force Survey", "url": PAGES["a05"]}
# United Kingdom, all people, age 15, every mid-year estimate there is.
POPULATION_URL = ("https://www.nomisweb.co.uk/api/v01/dataset/NM_2002_1.data.csv?geography=2092957697&gender=0"
                  "&c_age=116&measures=20100&select=date_name,obs_value")
_PERIOD = re.compile(r"(Jan-Mar|Apr-Jun|Jul-Sep|Oct-Dec) (\d{4})")  # a footnote number may follow
_QUARTER = {"Jan-Mar": 1, "Apr-Jun": 2, "Jul-Sep": 3, "Oct-Dec": 4}


def file_url(page: str) -> str:
    m = re.search(r'href="(/file\?uri=[^"]+/current/[^"/]+\.xlsx?)"', page)
    if not m:
        raise ValueError("ONS: no current workbook on the dataset page; the page layout changed")
    return _SITE + m.group(1)


def _clean(text) -> str:
    return " ".join(str(text).split())


def _quarter(label) -> str | None:
    m = _PERIOD.match(_clean(label))
    return f"{m[2]}-Q{_QUARTER[m[1]]}" if m else None


def _sheet(content: bytes) -> tuple[list[list], dict[str, tuple[int, int]], list]:
    """The People sheet, {age group heading: (first column, next group's)} and the row of column titles."""
    sheet = xlrd.open_workbook(file_contents=content).sheet_by_name("People")
    rows = [sheet.row_values(n) for n in range(sheet.nrows)]
    n = next((i for i, r in enumerate(rows[:12]) if "18-24" in " ".join(map(_clean, r))), None)
    if n is None:
        raise ValueError("ONS LFS: no row of age groups; the workbook layout changed")
    starts = [(i, _clean(v)) for i, v in enumerate(rows[n]) if _clean(v)]
    groups = {name: (i, starts[k + 1][0] if k + 1 < len(starts) else len(rows[n]))
              for k, (i, name) in enumerate(starts)}
    return rows, groups, [_clean(v) for v in rows[n + 1]]


def _column(groups, titles, group: str, title: str) -> int:
    if group not in groups:
        raise ValueError(f"ONS LFS: no age group '{group}'; the workbook layout changed")
    start, end = groups[group]
    for i in range(start, end):
        if titles[i] == title:
            return i
    raise ValueError(f"ONS LFS: no column '{title}' for '{group}'; the workbook layout changed")


def _series(rows: list[list], columns: list[int]) -> dict[str, float]:
    """{quarter: sum of the columns}; a quarter with any of them suppressed or missing is left out."""
    out = {}
    for r in rows:
        quarter = _quarter(r[0])
        if quarter and all(isinstance(r[c], float) for c in columns):
            out[quarter] = sum(r[c] for c in columns)
    return out


def parse_a05(content: bytes) -> dict[str, dict[str, float]]:
    rows, groups, titles = _sheet(content)
    young = ("Aged 16-17", "Aged 18-24")

    def cols(title, names):
        return [_column(groups, titles, g, title) for g in names]

    def people(names):  # population: the active and the inactive
        return _series(rows, cols("Activity", names) + cols("Inactivity", names))

    return {"unemployed": _series(rows, cols("Unemployment", young)),
            "population": people(young),
            "unemployed_25_34": _series(rows, cols("Unemployment", ("Aged 25-34",))),
            "population_25_34": people(("Aged 25-34",)),
            "unemployed_all": _series(rows, cols("Unemployment", ("Aged 16 and over",)))}


def parse_unem01(content: bytes) -> dict[str, float]:
    rows, groups, titles = _sheet(content)
    return _series(rows, [_column(groups, titles, g, "All over 12 months") for g in ("16-17", "18-24")])


def parse_neet(content: bytes) -> dict[str, float]:
    column, out = None, {}
    for row in xlsx_read.rows(content, "People - NSA"):
        if column is None:
            column = next((i for i, v in row.items() if _clean(v) == "Aged 16-24"), None)
            continue
        quarter = _quarter(row.get(0, ""))
        if quarter and isinstance(row.get(column), float):
            out[quarter] = row[column]
    if not out:
        raise ValueError("ONS NEET table 1: no figures for ages 16-24; the workbook layout changed")
    return out


def parse_population(text: str) -> dict[int, float]:
    """{year: people aged 15 at mid-year}."""
    out = {int(r["DATE_NAME"]): float(r["OBS_VALUE"]) for r in csv.DictReader(io.StringIO(text)) if r["OBS_VALUE"]}
    if 2019 not in out:
        raise ValueError("Nomis: no population aged 15 for 2019")
    return out


def fetch(cache) -> dict:
    books = {}
    for name, url in PAGES.items():
        address = file_url(cache.text(url, f"ons_lfs_{name}_page.html"))
        books[name] = cache.get(address, f"ons_lfs_{name}.{'xlsx' if name == 'neet' else 'xls'}")
    return {**parse_a05(books["a05"]), "long_term": parse_unem01(books["unem01"]), "neet": parse_neet(books["neet"]),
            "age_15": parse_population(cache.text(POPULATION_URL, "nomis_uk_age_15.csv"))}

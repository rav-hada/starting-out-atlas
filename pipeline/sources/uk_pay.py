"""UK Office for National Statistics, Annual Survey of Hours and Earnings (ASHE): pay by age (table 6, United
Kingdom) and by the local authority people live in (table 8). No key.

Routes tested (December 2026), AGENTS.md rule 6:
- ONS dataset pages for tables 6 and 8: one zip per year and edition (provisional, revised): work. The newest edition
  of each year is used; 2019 to 2022 are .xls, later ones .xlsx.
- Nomis API (ASHE by place of residence): answers without a key, but has no age dimension, so it cannot give youth pay.
- Pay by age for a local authority: not in table 8 (sex and full or part time only), not on Nomis. City pay is all ages.

Table 6, ages 22 to 29, full-time employees: annual pay is for the tax year ending in April of the survey year and
covers people in the same job for more than a year; weekly pay is one April pay period. 2020 and 2021 include
furloughed staff. 2021 moved to a new occupation classification (used in weighting); ONS published 2021 on both.
Table 8 is by where people live, the right match for what a home costs there; table 7 (workplace) would count
commuters who buy elsewhere.
"""
from __future__ import annotations

import io
import re
import zipfile

from . import xlsx_read
from .uk_home import CITIES

PAGE = ("https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/{}")
SOURCE_AGE = {"id": "ons_ashe6", "name": "UK Office for National Statistics, Annual Survey of Hours and Earnings, "
              "table 6 (age group)", "url": PAGE.format("agegroupashetable6")}
SOURCE_CITY = {"id": "ons_ashe8", "name": "UK Office for National Statistics, Annual Survey of Hours and Earnings, "
               "table 8 (place of residence)", "url": PAGE.format("placeofresidencebylocalauthorityashetable8")}
SOURCES = (SOURCE_AGE, SOURCE_CITY)
FIRST = 2019
AGE = "22-29"
OLD_CODES = {"E08000019": "E08000039"}  # Sheffield, code before the 2025 boundary change


def editions(page: str) -> dict[int, tuple[str, str]]:
    """{year: (edition, address)} from a dataset page; a revised edition wins over a provisional one."""
    out: dict[int, tuple[str, str]] = {}
    for href, year, edition in re.findall(r'href="(/file\?uri=[^"]*/(20\d\d)(revised|provisional)/[^"]*\.zip)"', page):
        y = int(year)
        if y >= FIRST and (y not in out or edition == "revised"):
            out[y] = (edition, "https://www.ons.gov.uk" + href)
    if FIRST not in out:
        raise ValueError("ONS ASHE: no 2019 file on the dataset page; the page changed")
    return out


def clean(data: bytes) -> bytes:
    """ONS workbooks hold empty inline-string cells, which the small reader cannot take: drop them."""
    out = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(data)) as src, zipfile.ZipFile(out, "w") as dst:
        for name in src.namelist():
            body = src.read(name)
            if "worksheets/sheet" in name:
                body = re.sub(rb'<c [^<>]*t="inlineStr"[^<>]*?(?:/>|></c>)', b"", body)
            dst.writestr(name, body)
    return out.getvalue()


def sheet_rows(archive: bytes, member: str, sheet: str = "Full-Time") -> list[dict]:
    """Rows of one sheet of the workbook whose name holds `member` ('.7a': annual pay; '.1a': weekly pay)."""
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        names = [n for n in z.namelist() if re.search(re.escape(member) + r"\s", n)]
        if len(names) != 1:
            raise ValueError(f"ONS ASHE: expected one workbook {member}, found {len(names)}")
        data, name = z.read(names[0]), names[0]
    if name.endswith(".xlsx"):
        return list(xlsx_read.rows(clean(data), sheet))
    import xlrd
    s = xlrd.open_workbook(file_contents=data).sheet_by_name(sheet)
    return [{i: v for i, v in enumerate(s.row_values(r)) if v != ""} for r in range(s.nrows)]


def _check_title(rows: list[dict], what: str) -> None:
    title = str(rows[0].get(0, ""))
    if what not in title:  # the sheet asked for is "Full-Time"; the 2022 files say no more than the pay measure
        raise ValueError(f"ONS ASHE: unexpected table {title[:80]!r}")
    if not any(r.get(3) == "Median" for r in rows[:8]):
        raise ValueError("ONS ASHE: the median is not in the fourth column any more")


def parse_age(rows: list[dict], what: str) -> float:
    """Median pay of full-time employees aged 22 to 29 (`what`: 'Annual pay - Gross' or 'Weekly pay - Gross')."""
    _check_title(rows, what)
    for r in rows:
        if str(r.get(0, "")).strip() == AGE and isinstance(r.get(3), float):
            return r[3]
    raise ValueError(f"ONS ASHE table 6: no median for ages {AGE}")


def parse_city(rows: list[dict]) -> tuple[dict[str, float], list[str]]:
    """({city: median annual pay}, [cities whose figure ONS leaves out])."""
    _check_title(rows, "Annual pay - Gross")
    found: dict[str, object] = {}
    for r in rows:
        code = str(r.get(1, "")).strip(" '")
        code = OLD_CODES.get(code, code)
        if code in CITIES:
            found[CITIES[code][0]] = r.get(3)
    missing = [c[0] for c in CITIES.values() if c[0] not in found]
    if missing:
        raise ValueError(f"ONS ASHE table 8: no row for {', '.join(missing)}; codes changed")
    values = {city: v for city, v in found.items() if isinstance(v, float)}
    return values, [city for city in found if city not in values]


def _archives(cache, table: int, source: dict, years=None):
    found = editions(cache.text(source["url"], f"ons_ashe{table}_page.html"))
    for year in sorted(years(found) if years else found):
        edition, url = found[year]
        yield year, edition, cache.get(url, f"ons_ashe{table}_{year}_{edition}.zip")


def fetch_age(cache) -> list[dict]:
    """[{'year', 'annual', 'weekly', 'edition'}], United Kingdom, 2019 to the newest year."""
    return [{"year": year, "edition": edition,
             "annual": parse_age(sheet_rows(data, ".7a"), "Annual pay - Gross"),
             "weekly": parse_age(sheet_rows(data, ".1a"), "Weekly pay - Gross")}
            for year, edition, data in _archives(cache, 6, SOURCE_AGE)]


def fetch_city(cache) -> tuple[list[dict], dict[int, list[str]]]:
    """([{'city', 'year', 'annual'}], {year: cities left out}) for 2019 and the newest revised year, all ages."""
    out, left = [], {}
    def revised(f):
        return {FIRST, max(y for y, (edition, _) in f.items() if edition != "provisional")}
    for year, _, data in _archives(cache, 8, SOURCE_CITY, years=revised):
        values, left[year] = parse_city(sheet_rows(data, ".7a"))
        if left[year]:
            cache.note(SOURCE_CITY["id"], f"{year}: ONS suppresses {', '.join(left[year])}")
        out += [{"city": city, "year": year, "annual": values[city]} for city, _, _ in CITIES.values()
                if city in values]
    return out, left

"""Japan, Labour Force Survey detailed tabulation, yearly averages (e-Stat file downloads, no key).

Two Excel tables per year, both on the ILO definition of unemployment (from 2018):
  III-3  unemployed by age and duration of unemployment
  I-5    population by age, school attendance and labour force status
Counts are published in units of 10,000 people, so small cells carry about +/-10,000.

The same detailed tabulation is published each quarter, on the same definition: table I-2 (population by labour
force status, age and school attendance) and table III-3 (duration by age). The quarters of 2019 and from the
newest yearly table on are listed in QUARTERS; later quarters are found on e-Stat's list page for that quarter,
so a new one needs no edit. e-Stat keeps 2019-2021 in the "old criteria: 2015 Census-based benchmark" set, the
one the yearly 2019 file is from.

e-Stat gives each year's table its own file id, listed below. A new year needs one new line: find it at
https://www.e-stat.go.jp/en/stat-search/files?toukei=00200531 (Labour force survey, detailed
tabulation, yearly). Years up to 2021 are in the "old criteria: 2015 Census-based benchmark" set.
"""
import datetime as dt
import html
import re

import xlrd

from ..cache import MissingRaw

SOURCE = {"id": "estat_japan", "name": "Statistics Bureau of Japan, Labour Force Survey",
          "url": "https://www.stat.go.jp/english/data/roudou/index.html"}
DOWNLOAD = "https://www.e-stat.go.jp/en/stat-search/file-download?statInfId={id}&fileKind={kind}"
# year -> (III-3 file id, I-5 file id, e-Stat file kind)
FILES = {
    2018: ("000031797746", "000031797725", 0),
    2019: ("000031910760", "000031910739", 0),
    2020: ("000032049209", "000032049188", 4),
    2021: ("000032167724", "000032167703", 4),
    2022: ("000040015551", "000040015530", 4),
    2023: ("000040141490", "000040141469", 4),
    2024: ("000040248551", "000040248470", 4),
    2025: ("000040411356", "000040411335", 4),
}
# (year, quarter) -> (I-2 file id, III-3 file id, e-Stat file kind)
QUARTERS = {
    (2019, 1): ("000031825867", "000031825890", 0),
    (2019, 2): ("000031849980", "000031850003", 0),
    (2019, 3): ("000031877647", "000031877670", 0),
    (2019, 4): ("000031910691", "000031910714", 0),
    (2025, 1): ("000040276811", "000040276854", 4),
    (2025, 2): ("000040306186", "000040306209", 4),
    (2025, 3): ("000040367698", "000040367721", 4),
    (2025, 4): ("000040411158", "000040411181", 4),
    (2026, 1): ("000040455484", "000040455507", 4),
    (2026, 2): ("000040483988", "000040484011", 4),
    (2026, 3): ("000040525536", "000040525559", 4),
}
# One quarter's list of detailed tabulation tables (current benchmark).
LIST = ("https://www.e-stat.go.jp/en/stat-search/files?layout=datalist&toukei=00200531&tstat=000001226583&cycle=2"
        "&tclass1=000001226584&tclass2=000001226627&tclass3val=0&year={year}0&month={month}&page=1")
LIST_MONTHS = {1: "11010300", 2: "12040600", 3: "23070900", 4: "24101200"}
QUARTER_NAMES = {1: "Jan.-Mar.", 2: "Apr.-June", 3: "July-Sept.", 4: "Oct.-Dec."}
ILO = "Unemployed person (ILO 2013)"
UNIT = 10_000
AGE = "15 to 24 years old"
AGE_25_34 = "25 to 34 years old"


def _text(x) -> str:
    return " ".join(str(x).split())


def _sheet(content: bytes, table: str, year: int) -> list[list]:
    """First sheet (both sexes) as rows, after checking it is the table and year we asked for."""
    sheet = xlrd.open_workbook(file_contents=content).sheet_by_index(0)
    rows = [sheet.row_values(n) for n in range(sheet.nrows)]
    head = {_text(c) for r in rows[:20] for c in r}
    for want in (f"Table {table}", f"{year} Annual Average", "Both sexes"):
        if want not in head:
            raise ValueError(f"e-Stat {table} {year}: '{want}' not found; wrong file or layout changed")
    if not any("Unemployed person (ILO 2013)" in h for h in head):
        raise ValueError(f"e-Stat {table} {year}: not on the ILO definition of unemployment")
    return rows


def _columns(rows, *titles: str) -> list[int]:
    """Column numbers in the header row that holds every title. The table's own name, higher up, starts
    with the same words as the population column, so match whole cells on one row."""
    for r in rows[:20]:
        cells = [_text(c) for c in r]
        if all(t in cells for t in titles):
            return [cells.index(t) for t in titles]
    raise ValueError(f"e-Stat: columns {titles} not found; layout changed")


def _row(rows, label: str, start: int = 0) -> int:
    for n in range(start, len(rows)):
        if any(_text(c) == label for c in rows[n]):
            return n
    raise ValueError(f"e-Stat: row '{label}' not found; layout changed")


def _people(cell) -> float:
    return 0.0 if _text(cell) == "-" else float(cell) * UNIT


def parse_duration(content: bytes, year: int) -> dict[str, float]:
    """{'unemployed', 'unemployed_12m_plus'} for ages 15-24, people."""
    rows = _sheet(content, "III-3", year)
    head = rows[_row(rows, "2 years or more")]
    col = {_text(c): i for i, c in reversed(list(enumerate(head)))}  # first column wins
    age = rows[_row(rows, AGE)]
    return {"unemployed": _people(age[col["Total"]]),
            "unemployed_12m_plus": _people(age[col["1 to less than 2 years"]]) + _people(age[col["2 years or more"]])}


def parse_status(content: bytes, year: int) -> dict[str, float]:
    """{'population', 'unemployed', 'neet'} for ages 15-24, plus 'population_25_34' and 'unemployed_25_34', people.

    NEET (our derivation) = unemployed or outside the labour force, and not attending school."""
    rows = _sheet(content, "I-5", year)
    pop, unemployed, outside = _columns(rows, "Population aged 15 years old and over",
                                        "Unemployed person (ILO 2013)", "Not in labour force")
    n = _row(rows, AGE)
    age, school = rows[n], rows[_row(rows, "of which attending school", n)]
    neet = (_people(age[unemployed]) - _people(school[unemployed])) + (_people(age[outside]) - _people(school[outside]))
    older = rows[_row(rows, AGE_25_34)]
    return {"population": _people(age[pop]), "unemployed": _people(age[unemployed]), "neet": neet,
            "population_25_34": _people(older[pop]), "unemployed_25_34": _people(older[unemployed])}


def listed_ids(page: str) -> tuple[str, str, int] | None:
    """(I-2 id, III-3 id, file kind) from a quarter's list page; None while the quarter is not published."""
    text = re.sub(r"<script.*?</script>", "", page, flags=re.S)
    text = re.sub(r'<a [^>]*href="[^"]*statInfId=(\d+)&(?:amp;)?fileKind=(\d)"[^>]*>', r" [[\1 \2]] ", text)
    text = html.unescape(re.sub(r"<[^>]+>", " ", text))
    found = {}
    for chunk in re.split(r"(?=Table number)", " ".join(text.split()))[1:]:
        name, file = re.match(r"Table number (\S+)", chunk), re.search(r"\[\[(\d+) (\d)\]\]", chunk)
        if name and file and name[1] in ("I-2", "III-3"):
            found.setdefault(name[1], (file[1], int(file[2])))
    if len(found) < 2:
        return None
    return found["I-2"][0], found["III-3"][0], found["I-2"][1]


def _quarter_sheet(content: bytes, table: str, year: int, quarter: int) -> list[list]:
    sheet = xlrd.open_workbook(file_contents=content).sheet_by_index(0)
    rows = [sheet.row_values(n) for n in range(sheet.nrows)]
    head = {_text(c) for r in rows[:12] for c in r}
    for want in (f"Table {table}", f"{QUARTER_NAMES[quarter]} {year}", "Both sexes", "(Ten thousand persons)"):
        if want not in head:
            raise ValueError(f"e-Stat {table} {year} Q{quarter}: '{want}' not found; wrong file or layout changed")
    if not any(ILO in _text(c) for r in rows for c in r):
        raise ValueError(f"e-Stat {table} {year} Q{quarter}: not on the ILO definition of unemployment")
    return rows


def _column(rows, title: str) -> int:
    for r in rows[:12]:
        cells = [_text(c) for c in r]
        if title in cells:
            return cells.index(title)
    raise ValueError(f"e-Stat: column '{title}' not found; layout changed")


def parse_quarter_status(content: bytes, year: int, quarter: int) -> dict[str, float]:
    """The same figures as parse_status, from the quarterly table."""
    rows = _quarter_sheet(content, "I-2", year, quarter)
    total, school = _column(rows, "Total"), _column(rows, "Attending school")
    population = rows[_row(rows, AGE)]
    unemployed = rows[_row(rows, AGE, _row(rows, ILO))]
    outside = rows[_row(rows, AGE, _row(rows, "Not in labour force"))]
    neet = sum(_people(r[total]) - _people(r[school]) for r in (unemployed, outside))
    older = rows[_row(rows, AGE_25_34)]
    older_unemployed = rows[_row(rows, AGE_25_34, _row(rows, ILO))]
    return {"population": _people(population[total]), "unemployed": _people(unemployed[total]), "neet": neet,
            "population_25_34": _people(older[total]), "unemployed_25_34": _people(older_unemployed[total])}


def parse_quarter_duration(content: bytes, year: int, quarter: int) -> dict[str, float]:
    """{'unemployed', 'unemployed_12m_plus'} for ages 15-24, people."""
    rows = _quarter_sheet(content, "III-3", year, quarter)
    head = rows[_row(rows, "2 years or more")]
    col = {_text(c): i for i, c in reversed(list(enumerate(head)))}
    age = rows[_row(rows, AGE)]
    return {"unemployed": _people(age[col["Total"]]),
            "unemployed_12m_plus": _people(age[col["1 to less than 2 years"]]) + _people(age[col["2 years or more"]])}


def _quarter(cache, year: int, quarter: int, ids: tuple[str, str, int]) -> dict[str, float]:
    status_id, duration_id, kind = ids
    status = parse_quarter_status(cache.get(DOWNLOAD.format(id=status_id, kind=kind),
                                            f"estat_jp_q_i2_{year}q{quarter}.xls"), year, quarter)
    duration = parse_quarter_duration(cache.get(DOWNLOAD.format(id=duration_id, kind=kind),
                                                f"estat_jp_q_iii3_{year}q{quarter}.xls"), year, quarter)
    if duration["unemployed"] != status["unemployed"]:
        raise ValueError(f"e-Stat {year} Q{quarter}: tables I-2 and III-3 disagree on unemployed 15-24")
    return status | duration


def fetch_quarters(cache, today: dt.date | None = None) -> dict[str, dict[str, float]]:
    """{"2026-Q3": {'population', 'unemployed', 'unemployed_12m_plus', 'neet'}} for ages 15-24."""
    today = today or dt.date.today()
    out = {f"{y}-Q{q}": _quarter(cache, y, q, ids) for (y, q), ids in QUARTERS.items()}
    year, quarter = max(QUARTERS)
    while True:
        year, quarter = (year + 1, 1) if quarter == 4 else (year, quarter + 1)
        if (year, quarter) >= (today.year, (today.month + 2) // 3):
            return out  # this quarter is not over yet
        try:
            page = cache.text(LIST.format(year=year, month=LIST_MONTHS[quarter]), f"estat_jp_q_list_{year}q{quarter}.html")
        except MissingRaw:  # offline, and not published when the files were saved
            return out
        ids = listed_ids(page)
        if ids is None:
            return out
        out[f"{year}-Q{quarter}"] = _quarter(cache, year, quarter, ids)


def fetch(cache) -> dict[int, dict[str, float]]:
    """{year: {'population', 'unemployed', 'unemployed_12m_plus', 'neet'}} for ages 15-24."""
    out = {}
    for year, (duration_id, status_id, kind) in FILES.items():
        duration = parse_duration(cache.get(DOWNLOAD.format(id=duration_id, kind=kind),
                                            f"estat_jp_iii3_{year}.xls"), year)
        status = parse_status(cache.get(DOWNLOAD.format(id=status_id, kind=kind),
                                        f"estat_jp_i5_{year}.xls"), year)
        if duration["unemployed"] != status["unemployed"]:
            raise ValueError(f"e-Stat {year}: tables III-3 and I-5 disagree on unemployed 15-24")
        out[year] = status | duration
    return out

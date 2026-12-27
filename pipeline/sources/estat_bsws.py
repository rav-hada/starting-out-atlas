"""Japan, Basic Survey on Wage Structure (MHLW), file downloads from e-Stat (no key, no appId).

Two workbooks a year, both "all industries", private workplaces with 10 or more employees, June pay:
  general workers  (一般労働者) table 1: scheduled hours, scheduled cash pay, head count by age
  short-time workers (短時間労働者) table 1: hourly scheduled pay, head count by age
Scheduled pay leaves out overtime and annual bonuses. Head counts are in tens of people.

The estimation method changed with the 2020 survey. 2019 is read from the ministry's own re-working of that year on the
new method ("令和２年と同じ推計方法による集計", published 10 August 2021, under 参考掲載 in the same statistics code), by
age for both workbooks, not from the first published 2019 files (000031919751, 000031919914). Its all-age scheduled pay
is 306.0 thousand yen against 307.7 first published.

e-Stat gives each file a fixed id. A new survey year (published each March) needs its two ids added
to FILES; find them under e-Stat statistics code 00450091."""
from __future__ import annotations

import re
import unicodedata

from . import xlsx_read

SOURCE = {"id": "estat_bsws", "name": "Japan MHLW, Basic Survey on Wage Structure (e-Stat)",
          "url": "https://www.e-stat.go.jp/en/stat-search/files?toukei=00450091&tstat=000001011429"}
URL = "https://www.e-stat.go.jp/stat-search/file-download?statInfId={id}&fileKind={kind}"
# year: ((general file id, fileKind), (short-time file id, fileKind)); kind 0 = .xls, 4 = .xlsx
FILES = {
    2019: (("000032110590", 4), ("000032105578", 4)),  # re-worked on the 2020 method
    2020: (("000032069350", 0), ("000032069536", 0)),
    2021: (("000032182871", 4), ("000032183067", 4)),
    2022: (("000040029100", 4), ("000040029296", 4)),
    2023: (("000040163660", 4), ("000040163856", 4)),
    2024: (("000040247773", 4), ("000040247969", 4)),
    2025: (("000040420843", 4), ("000040421212", 4)),
}
AGES = ("~19", "20~24", "25~29", "30~34", "35~39", "40~44", "45~49", "50~54", "55~59", "60~64",
        "65~69", "70~")
YOUTH = ("~19", "20~24")
# Values to the right of the age label, in order.
GENERAL = ("age", "tenure", "hours", "overtime_hours", "cash", "scheduled_pay", "bonus", "workers")
SHORT = ("age", "tenure", "days", "hours_per_day", "hourly_pay", "bonus", "workers")


def _age_label(cell) -> str | None:
    if not isinstance(cell, str):
        return None
    s = re.sub(r"\s", "", unicodedata.normalize("NFKC", cell))
    m = re.fullmatch(r"(~19|\d\d~\d\d)歳|(70)歳~", s)
    return None if not m else (m.group(1) or "70~")


def _sheet_rows(data: bytes):
    if data[:2] == b"PK":
        yield from xlsx_read.rows(data)
    else:
        import xlrd
        sheet = xlrd.open_workbook(file_contents=data).sheet_by_index(0)
        for i in range(sheet.nrows):
            yield dict(enumerate(sheet.row_values(i)))


def parse(data: bytes, kind: str) -> dict[str, dict[str, float]]:
    """{age band: {column: value}} for both sexes and all education levels.

    That block comes first in the sheet, so the first row found for each age is the one wanted."""
    names = GENERAL if kind == "general" else SHORT
    out: dict[str, dict[str, float]] = {}
    for row in _sheet_rows(data):
        for col, cell in row.items():
            age = _age_label(cell)
            if age and age not in out:
                values = [row.get(col + 1 + i) for i in range(len(names))]
                out[age] = {n: (v if isinstance(v, float) else 0.0) for n, v in zip(names, values)}
    if set(out) != set(AGES):
        raise ValueError(f"BSWS {kind}: age rows {sorted(out)}; the workbook layout changed")
    return out


def hourly_by_group(general: dict, short: dict, with_bonus: bool = False) -> dict[str, tuple[float, float]]:
    """{'youth'|'adult': (mean hourly yen, head count)} for all employees, full-time and short-time.

    A general worker's hourly pay is monthly scheduled pay over monthly scheduled hours (age-band
    means); short-time pay is published per hour. The mean weights each worker equally.
    `with_bonus` adds the annual bonus to general workers, spread over a year of scheduled hours."""
    out = {}
    for group, ages in (("youth", YOUTH), ("adult", tuple(a for a in AGES if a not in YOUTH))):
        total = people = 0.0
        for age in ages:
            g, s = general[age], short[age]
            if g["workers"] and g["hours"]:
                monthly = g["scheduled_pay"] + (g["bonus"] / 12 if with_bonus else 0)  # thousand yen
                total += g["workers"] * 1000 * monthly / g["hours"]
                people += g["workers"]
            if s["workers"] and s["hourly_pay"]:
                total += s["workers"] * s["hourly_pay"]
                people += s["workers"]
        out[group] = (total / people, people * 10)
    return out


def _name(year: int, kind: str) -> str:
    # the re-worked 2019 has its own name, so a saved copy of the first published files is never read for it
    return f"step3_estat_bsws_{kind}_{year}{'_reworked' if year == 2019 else ''}.bin"


def fetch(cache) -> dict[int, dict]:
    """{year: {'general': {...}, 'short': {...}, 'ids': (general id, short id)}}."""
    out = {}
    for year, files in FILES.items():
        item = {"ids": tuple(f[0] for f in files)}
        for kind, (file_id, file_kind) in zip(("general", "short"), files):
            item[kind] = parse(cache.get(URL.format(id=file_id, kind=file_kind), _name(year, kind)), kind)
        out[year] = item
    return out

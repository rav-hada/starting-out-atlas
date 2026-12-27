"""US Census Bureau, table AD-1: young adults living at home (CPS ASEC, Excel file, no key)."""
import re

import xlrd

SOURCE = {"id": "census_ad1", "name": "US Census Bureau, Table AD-1 (Current Population Survey)",
          "url": "https://www.census.gov/data/tables/time-series/demo/families/adults.html"}
URL = "https://www2.census.gov/programs-surveys/demo/tables/families/time-series/adults/ad1.xls"
SECTIONS = {".18 to 24 years": "18-24", ".25 to 34 years": "25-34"}


def parse(content: bytes) -> list[dict]:
    """Rows of {year, age, men_total, men_at_home, women_total, women_at_home, note} in thousands.

    The table runs newest first and repeats a year when it was revised (for example 2021r then 2021);
    the first row for a year is kept, which is the revised one."""
    sheet = xlrd.open_workbook(file_contents=content).sheet_by_index(0)
    title = str(sheet.cell_value(1, 0))
    if "AD-1" not in title or "Living At Home" not in title:
        raise ValueError(f"AD-1 layout changed: title is {title!r}")
    out, age, seen = [], None, set()
    for i in range(sheet.nrows):
        row = sheet.row_values(i)
        label = str(row[0]).strip()
        if label in SECTIONS:
            age = SECTIONS[label]
            continue
        if label.startswith(".") and not label.startswith(".."):
            age = None  # another section we do not use
            continue
        m = re.match(r"^\.\.(\d{4})\s*([a-z]*)", label)
        if not (age and m):
            continue
        year, note = int(m.group(1)), m.group(2)
        if (year, age) in seen or not all(isinstance(row[c], float) for c in (1, 2, 5, 6)):
            continue
        seen.add((year, age))
        out.append({"year": year, "age": age, "men_total": row[1], "men_at_home": row[2],
                    "women_total": row[5], "women_at_home": row[6], "note": note})
    return out


def fetch(cache) -> list[dict]:
    return parse(cache.get(URL, "census_ad1.xls"))

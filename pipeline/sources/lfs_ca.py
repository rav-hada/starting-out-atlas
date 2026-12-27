"""Statistics Canada Labour Force Survey public use microdata file (PUMF, 71M0001X, no key).

One zip per year holding 12 monthly CSV files. NOC_43 is the occupation at the main job (NOC 2021,
43 groups; codebook inside the zip). EDUC 5 is a bachelor's degree and 6 above it; code 4 mixes
college diplomas with trades certificates, so it is not counted. AGE_12 03 is 25-29 and 04 is 30-34.
"""
import csv
import io
import re
import zipfile
from pathlib import Path

from .archive import archive
from .newest import completed_years

SOURCE = {"id": "statcan_lfs", "name": "Statistics Canada, Labour Force Survey public use microdata",
          "url": "https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X"}
FIRST = 2019


COLUMNS = ("SURVYEAR", "SURVMNTH", "LFSSTAT", "EDUC", "AGE_12", "NOC_43", "FINALWT")


def url(year: int) -> str:
    return f"https://www150.statcan.gc.ca/n1/pub/71m0001x/2021001/hist/{year}-CSV.zip"


def name(year: int) -> str:
    return f"lfs_pumf_{year}.zip"


def parse(data: bytes | Path, year: int) -> dict[tuple[str, int], float]:
    """Employed people with a bachelor's degree or higher: {(age group, NOC_43 code): people},
    the average of the twelve months. Age group is "25-34" or "other"."""
    out: dict[tuple[str, int], float] = {}
    months = set()
    with zipfile.ZipFile(data if isinstance(data, Path) else io.BytesIO(data)) as z:
        for member in z.namelist():
            if not re.search(r"(^|/)pub\d{4}\.csv$", member):
                continue
            with z.open(member) as f:
                rows = csv.reader(io.TextIOWrapper(f, encoding="utf-8-sig"))
                head = next(rows)
                yr, month, status, edu, age, noc, weight = (head.index(c) for c in COLUMNS)
                wanted_year = str(year)
                for r in rows:
                    if r[yr] != wanted_year:
                        raise ValueError(f"LFS {name(year)}: {member} holds {r[yr]}")
                    months.add(r[month])
                    if r[status] not in ("1", "2") or r[edu] not in ("5", "6"):
                        continue
                    key = ("25-34" if r[age] in ("03", "04") else "other", int(r[noc]))
                    out[key] = out.get(key, 0.0) + float(r[weight])
    if len(months) != 12 or not out:
        raise ValueError(f"LFS {name(year)}: {len(months)} months; expected 12")
    return {k: v / 12 for k, v in out.items()}


def fetch(cache) -> dict[int, dict[tuple[str, int], float]]:
    return completed_years(FIRST, lambda y: parse(archive(cache, url(y), name(y)), y))

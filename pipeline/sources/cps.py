"""US Current Population Survey, basic monthly public-use files (Census Bureau, no key).

Fixed-width records in a zip, one file per month. Positions below are from the Census record layout
(https://www2.census.gov/programs-surveys/cps/datasets/2025/basic/2025_Basic_CPS_Public_Use_Record_Layout_plus_IO_Code_list.txt);
they are the same for 2019-2025. Occupation codes are Census codes: the 2010 list up to 2019, the
2018 list from 2020.

An annual figure is the average of four months (February, May, August, November): their samples
barely overlap (households rotate 4 months in, 8 out), and October 2025 was never collected.
"""
import io
import zipfile
from pathlib import Path

from .archive import archive
from .newest import completed_years

SOURCE = {"id": "census_cps", "name": "US Census Bureau and BLS, Current Population Survey public-use files",
          "url": "https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html"}
BASE = "https://www2.census.gov/programs-surveys/cps/datasets"
MONTHS = {2: "feb", 5: "may", 8: "aug", 11: "nov"}
FIRST = 2019

# 0-based slices of a record
MONTH, YEAR, AGE, EDUCATION, LABOUR, OCCUPATION, WEIGHT = (
    slice(15, 17), slice(17, 21), slice(121, 123), slice(136, 138), slice(179, 181), slice(859, 863),
    slice(845, 855))  # PWCMPWGT, the weight BLS publishes with, 4 implied decimals
TERTIARY = 41  # PEEDUCA 41 and over: associate degree or higher (ISCED 5-8)


def url(year: int, month: int) -> str:
    return f"{BASE}/{year}/basic/{MONTHS[month]}{year % 100:02d}pub.zip"


def name(year: int, month: int) -> str:
    return f"cps_basic_{MONTHS[month]}{year % 100:02d}.zip"


def parse(data: bytes | Path, year: int, month: int) -> dict[tuple[str, int], float]:
    """Employed people with tertiary education: {(age group, Census occupation code): people}.

    Age group is "25-34" or "other" (all other employed ages, 16 and over)."""
    out: dict[tuple[str, int], float] = {}
    with zipfile.ZipFile(data if isinstance(data, Path) else io.BytesIO(data)) as z:
        with z.open(z.namelist()[0]) as f:
            for line in f:
                if len(line) < OCCUPATION.stop or line[LABOUR].strip() not in (b"1", b"2"):
                    continue  # employed only (at work, or absent from work)
                if int(line[EDUCATION]) < TERTIARY:
                    continue
                if (int(line[YEAR]), int(line[MONTH])) != (year, month):
                    raise ValueError(f"CPS {name(year, month)}: holds {line[YEAR]!r}-{line[MONTH]!r}")
                key = ("25-34" if 25 <= int(line[AGE]) <= 34 else "other", int(line[OCCUPATION]))
                out[key] = out.get(key, 0.0) + int(line[WEIGHT]) / 10_000
    if not out:
        raise ValueError(f"CPS {name(year, month)}: no records; the file layout changed")
    return out


def fetch(cache) -> dict[int, dict[tuple[str, int], float]]:
    """{year: {(age group, occupation code): people}}, the average of the four months."""
    def year_of(year: int) -> dict:
        total: dict[tuple[str, int], float] = {}
        for month in MONTHS:
            for k, v in parse(archive(cache, url(year, month), name(year, month)), year, month).items():
                total[k] = total.get(k, 0.0) + v / len(MONTHS)
        return total

    return completed_years(FIRST, year_of)

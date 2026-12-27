"""India's unit-level survey files, read from a folder a person filled. A script cannot fetch them: the government's
data portal (microdata.gov.in) gives them away free of charge, but only after a login.

What the scheduled refresh reads: it has no login, so scripts/refresh_local.py writes one small summary file per survey
(medians, sample sizes and the digests of the files used, never records) to data/manual/mospi_summary/, and that file
is read wherever the survey files themselves are absent.

Folder: MOSPI_MICRODATA_DIR, else data/microdata/ (never committed; the portal does not allow passing the files on).
Every file in it is recognised by what is inside it, not by its name, so the publisher's names can stay.

What is worked out
- Periodic Labour Force Survey, person file, calendar year 2024 and the redesigned 2025 (first visit): weighted median
  monthly earnings of regular wage and salaried workers aged 25 to 34, urban and all areas, nation and each state.
  The redesign is a break: 2025 is never compared with 2024.
- Household Consumption Expenditure Survey 2023-24, levels 03 and 09: weighted median monthly house and garage rent
  actually paid by urban households that rent their home, nation and each state. Imputed rent is never counted.
A figure with fewer than MIN_SAMPLE unweighted answers is left out.

Layouts (checked December 2026 against the files on each study's "related materials" page):
- microdata.gov.in/NADA/index.php/catalog/254: Data_LayoutPLFS_Calendar_2024.xlsx, README_Calendar_2024.docx
  (weights), Instruction manual PLFS Vol I (status codes 31, 71, 72; earnings of the last calendar month).
- .../catalog/284: FV_Data_LayoutPLFS_2025.xlsx, README2025.docx (weights).
- .../catalog/237: Layout_HCES 2023-24.xlsx, Readme_HCES2023.docx (weights, household key),
  HCES2023-24_Vol_II-2.pdf (question 4.17 dwelling "hired" = 2; item 520 "house rent, garage rent (actual)", 539
  imputed), tabulation_state_code.xlsx (state codes).
Confirmed from those documents: record lengths, byte positions, weights, codes. Not confirmed, because no login was
used: that a downloaded file is byte for byte what the layout says. The checks below refuse it if it is not.
The portal's program converts these text files to CSV; only the text files the layouts describe are read here.

Terms (microdata.gov.in/NADA/index.php/terms-of-use): the data "shall not be redistributed or sold to other
individuals, institutions, or organizations", is "used for statistical and scientific research purposes only" and
"solely for generating and perhaps reporting, aggregated information". The page does not name the Government Open Data
Licence (GODL-India), so it is not assumed. Only medians and sample sizes leave this module.
"""
from __future__ import annotations

import hashlib
import json
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from ..config import ROOT, write_text

ENV = "MOSPI_MICRODATA_DIR"
SUMMARY_ENV = "MOSPI_SUMMARY_DIR"
SUMMARY_VERSION = 1  # raise it when the way a median is worked out changes
MIN_SAMPLE = 100  # unweighted answers behind any median
AGE_LOW, AGE_HIGH, AGE = 25, 34, "25-34"
SALARIED = {"31", "71", "72"}  # current weekly status: worked as, or held, a regular wage or salaried job
URBAN = "2"  # sector: 1 rural, 2 urban
HIRED = "2"  # HCES question 4.17: the dwelling is rented
RENT_ITEM = "520"  # house rent, garage rent (actual), last 30 days

PORTAL = "https://microdata.gov.in/NADA/index.php/catalog/"
SOURCES = {
    "mospi_plfs_2024": {"id": "mospi_plfs_2024", "name": "India's statistics office, Periodic Labour Force Survey 2024, "
                        "unit-level data", "url": PORTAL + "254"},
    "mospi_plfs_2025": {"id": "mospi_plfs_2025", "name": "India's statistics office, Periodic Labour Force Survey 2025, "
                        "unit-level data", "url": PORTAL + "284"},
    "mospi_hces_2023": {"id": "mospi_hces_2023", "name": "India's statistics office, Household Consumption Expenditure "
                        "Survey 2023-24, unit-level data", "url": PORTAL + "237"},
}
# The survey's own two-digit codes (tabulation_state_code.xlsx, column "st").
STATES = {
    "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand",
    "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim",
    "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya",
    "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh",
    "24": "Gujarat", "25": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "28": "Andhra Pradesh",
    "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry",
    "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Ladakh",
}


class UnknownLayout(ValueError):
    """The file is not one of the layouts below, or is damaged."""


@dataclass(frozen=True)
class Layout:
    """One fixed-width file. Positions are the publisher's: first and last byte, counted from 1."""
    name: str
    title: str
    length: int                                  # bytes in every record, without the line ending
    constants: tuple[tuple[int, int, frozenset], ...]  # (from, to, allowed values): what proves it is this file
    fields: dict[str, tuple[int, int]]
    saved_as: str                                # the name scripts/refresh_local.py gives it

    def cut(self, line: bytes, name: str) -> str:
        a, b = self.fields[name]
        return line[a - 1:b].decode("ascii").strip()


def _v(*values: str) -> frozenset:
    return frozenset(values)


LAYOUTS = {layout.name: layout for layout in (
    Layout("plfs_2024", "labour force survey 2024, person file", 333,
           ((8, 10, _v("104")), (11, 12, _v("Q3", "Q4", "Q5", "Q6")), (15, 15, _v("1", "2"))),
           {"sector": (15, 15), "state": (16, 17), "age": (45, 47), "status": (294, 295), "earnings": (301, 308),
            "nss": (317, 319), "nsc": (320, 322), "mult": (323, 332), "quarters": (333, 333)},
           "plfs_person_2024.txt"),
    Layout("plfs_2025", "labour force survey 2025, person file", 371,
           ((6, 8, _v("104")), (9, 10, _v("Q1", "Q2", "Q3", "Q4")), (15, 15, _v("1", "2"))),
           {"sector": (15, 15), "state": (16, 17), "age": (49, 51), "status": (315, 316), "earnings": (322, 329),
            "mult": (341, 350)},
           "plfs_person_2025.txt"),
    Layout("hces_2023_dwelling", "consumption survey 2023-24, level 03 (household characteristics)", 93,
           ((1, 4, _v("HCES")), (40, 41, _v("03")), (14, 14, _v("1", "2"))),
           {"fsu": (9, 13), "stratum2": (36, 36), "household": (37, 38), "sector": (14, 14), "state": (17, 18),
            "dwelling": (72, 72), "mult": (79, 93)},
           "hces_level_03.txt"),
    Layout("hces_2023_items", "consumption survey 2023-24, level 09 (rent and other items)", 68,
           ((1, 4, _v("HCES")), (40, 41, _v("09")), (14, 14, _v("1", "2"))),
           {"fsu": (9, 13), "stratum2": (36, 36), "household": (37, 38), "sector": (14, 14), "item": (42, 44),
            "value": (45, 52), "mult": (53, 67)},
           "hces_level_09.txt"),
)}
# What each adapter needs before it can run.
NEEDS = {"plfs_2024": ("plfs_2024",), "plfs_2025": ("plfs_2025",),
         "hces_2023": ("hces_2023_dwelling", "hces_2023_items")}


def folder() -> Path:
    return Path(os.environ.get(ENV) or ROOT / "data" / "microdata")


def identify(path: Path) -> Layout:
    """Which layout a file has, from its first record."""
    with open(path, "rb") as f:
        first = f.readline(1000).rstrip(b"\r\n")
    for layout in LAYOUTS.values():
        if len(first) == layout.length and all(first[a - 1:b].decode("ascii", "replace") in ok
                                               for a, b, ok in layout.constants):
            return layout
    raise UnknownLayout(f"{path.name} is not a file this pipeline knows: it reads the text files of the labour force "
                        "survey 2024 and 2025 (person file) and of the consumption survey 2023-24 (levels 03 and 09)")


def records(path: Path, layout: Layout):
    """Every record; a line of another length or a different file marker stops the run."""
    checks = [(a - 1, b, {v.encode() for v in ok}) for a, b, ok in layout.constants]
    with open(path, "rb") as f:
        for n, line in enumerate(f, 1):
            line = line.rstrip(b"\r\n")
            if not line.strip(b"\x1a "):  # a DOS end-of-file mark or a closing blank line
                continue
            if len(line) != layout.length or any(line[a:b] not in ok for a, b, ok in checks):
                raise UnknownLayout(f"{path.name}: record {n:,} does not fit the {layout.title} layout "
                                    f"({layout.length} bytes); the file is damaged or the layout changed")
            yield line


def files() -> dict[str, Path]:
    """{layout name: file} for every recognised file in the folder. Unrecognised files are ignored here (the portal
    ships documents too); two files of one layout are an error."""
    found: dict[str, Path] = {}
    base = folder()
    for path in sorted(base.rglob("*")) if base.is_dir() else []:
        if not path.is_file() or path.suffix.lower() != ".txt":
            continue
        try:
            layout = identify(path)
        except UnknownLayout:
            continue
        if layout.name in found:
            raise UnknownLayout(f"two files hold the {layout.title}: {found[layout.name].name} and {path.name}")
        found[layout.name] = path
    return found


def summary_path(survey: str) -> Path:
    base = Path(os.environ.get(SUMMARY_ENV) or ROOT / "data" / "manual" / "mospi_summary")
    return base / f"{survey}-{SUMMARY_VERSION}.json"


def available(survey: str) -> bool:
    try:
        have = files()
    except UnknownLayout:
        return True  # let the fetch fail and say why
    return all(name in have for name in NEEDS[survey]) or summary_path(survey).is_file()


def weighted_median(pairs: list[tuple[float, float]]) -> float:
    """The value at which half the weight is reached; the mean of the two middle values when it falls between them."""
    pairs = sorted(pairs)
    half = sum(w for _, w in pairs) / 2
    seen = 0.0
    for i, (value, weight) in enumerate(pairs):
        seen += weight
        if abs(seen - half) <= half * 1e-12 and i + 1 < len(pairs):
            return (value + pairs[i + 1][0]) / 2
        if seen > half:
            return value
    raise ValueError("no weight")


def _medians(groups: dict[tuple[str, str], list[tuple[float, float]]]) -> list[dict]:
    """{(region, area): [(value, weight)]} -> rows for every group with enough answers. Region "" is the country."""
    return [{"region": region, "area": area, "median": weighted_median(pairs), "sample": len(pairs)}
            for (region, area), pairs in sorted(groups.items()) if len(pairs) >= MIN_SAMPLE]


def parse_plfs(path: Path, layout: Layout) -> list[dict]:
    """Monthly earnings. 2024 weight: MULT / (quarters x 100), or x 200 where the two half-samples were pooled
    (NSS differs from NSC). 2025 weight: MULT / 100."""
    groups: dict[tuple[str, str], list] = {}
    pooled = "quarters" in layout.fields
    status_at = layout.fields["status"]
    wanted = {s.encode() for s in SALARIED}
    for line in records(path, layout):
        if line[status_at[0] - 1:status_at[1]] not in wanted:
            continue
        age, earned = layout.cut(line, "age"), layout.cut(line, "earnings")
        if not age or not AGE_LOW <= int(age) <= AGE_HIGH or not earned or int(earned) <= 0:
            continue
        if pooled:
            halves = 100 if int(layout.cut(line, "nss")) == int(layout.cut(line, "nsc")) else 200
            weight = int(layout.cut(line, "mult")) / (int(layout.cut(line, "quarters")) * halves)
        else:
            weight = int(layout.cut(line, "mult")) / 100
        state, sector = layout.cut(line, "state"), layout.cut(line, "sector")
        if state not in STATES:
            raise UnknownLayout(f"{path.name}: unknown state code {state!r}")
        for region in ("", STATES[state]):
            groups.setdefault((region, "all"), []).append((int(earned), weight))
            if sector == URBAN:
                groups.setdefault((region, "urban"), []).append((int(earned), weight))
    return _medians(groups)


def parse_hces(dwelling: Path, items: Path) -> list[dict]:
    """Monthly rent of urban renting households: level 03 says who rents, level 09 what they paid. Weight MLT / 100."""
    home, paid = LAYOUTS["hces_2023_dwelling"], LAYOUTS["hces_2023_items"]
    renters: dict[tuple, tuple[str, float]] = {}
    for line in records(dwelling, home):
        if home.cut(line, "sector") != URBAN or home.cut(line, "dwelling") != HIRED:
            continue
        state = home.cut(line, "state")
        if state not in STATES:
            raise UnknownLayout(f"{dwelling.name}: unknown state code {state!r}")
        key = tuple(home.cut(line, k) for k in ("fsu", "stratum2", "household"))
        renters[key] = (STATES[state], int(home.cut(line, "mult")) / 100)
    groups: dict[tuple[str, str], list] = {}
    item_at, sector_at = paid.fields["item"], paid.fields["sector"]
    for line in records(items, paid):
        if line[item_at[0] - 1:item_at[1]] != RENT_ITEM.encode() or line[sector_at[0] - 1:sector_at[1]] != b"2":
            continue
        key = tuple(paid.cut(line, k) for k in ("fsu", "stratum2", "household"))
        value = paid.cut(line, "value")
        if key not in renters or not value or int(value) <= 0:
            continue
        state, weight = renters.pop(key)  # one rent line a household
        for region in ("", state):
            groups.setdefault((region, "urban"), []).append((int(value), weight))
    return _medians(groups)


@lru_cache(maxsize=8)
def _cached(survey: str, stamp: tuple) -> tuple[dict, ...]:
    paths = [Path(p) for p, *_ in stamp]
    if survey == "hces_2023":
        return tuple(parse_hces(*paths))
    return tuple(parse_plfs(paths[0], LAYOUTS[survey]))


def _summary(survey: str) -> list[dict]:
    from ..schemas import MicrodataSummary  # the schemas import the harmonisers, which import the sources

    doc = MicrodataSummary.model_validate_json(summary_path(survey).read_bytes())
    if doc.survey != survey or doc.script_version != SUMMARY_VERSION:
        raise ValueError(f"{summary_path(survey).name} is for another survey or script version")
    return [r.model_dump() for r in doc.rows]


def medians(survey: str) -> list[dict]:
    """[{"region", "area", "median", "sample"}], monthly rupees. From the survey files where they are, else from
    the summary file made from them. One read of the big files per run."""
    have = files()
    if not all(n in have for n in NEEDS[survey]):
        return _summary(survey)
    stamp = tuple((str(have[n]), have[n].stat().st_mtime_ns, have[n].stat().st_size) for n in NEEDS[survey])
    rows = [dict(r) for r in _cached(survey, stamp)]
    if not rows:
        raise ValueError(f"{survey}: no group reaches {MIN_SAMPLE} answers; is this the whole file?")
    return rows


def write_summaries() -> list[Path]:
    """Write the summary file of every survey whose files are in the folder."""
    from ..schemas import MicrodataSummary

    have, written = files(), []
    for survey, needs in NEEDS.items():
        if not all(n in have for n in needs):
            continue
        used = []
        for name in needs:
            with open(have[name], "rb") as f:
                digest = hashlib.file_digest(f, "sha256").hexdigest()
            used.append({"layout": name, "sha256": digest, "bytes": have[name].stat().st_size})
        doc = MicrodataSummary(survey=survey, script_version=SUMMARY_VERSION, files=used, rows=medians(survey))
        path = summary_path(survey)
        path.parent.mkdir(parents=True, exist_ok=True)
        write_text(path, json.dumps(doc.model_dump(), indent=1, sort_keys=True) + "\n")
        written.append(path)
    return written


if __name__ == "__main__":
    for p in write_summaries():
        print(f"wrote {p}")

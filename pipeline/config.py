"""Shared settings: countries, base year and folders. Standard library only."""
import datetime as dt
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# Downloads. RAW_DIR points a run at another folder (scripts/auto_refresh.py --discard-raw uses a temporary one).
RAW = Path(os.environ.get("RAW_DIR") or ROOT / "data" / "raw")
MANUAL = ROOT / "data" / "manual"  # published files a script cannot fetch, saved by hand and kept in git
CLEAN = ROOT / "data" / "clean"
PUBLIC = ROOT / "public" / "data"
SCHEMAS = ROOT / "schemas"

# All 18 economies are first-class. Order is the story order, not a ranking.
COUNTRIES = {
    "USA": "United States", "CAN": "Canada", "CHN": "China", "DEU": "Germany", "JPN": "Japan",
    "IND": "India", "GBR": "United Kingdom", "FRA": "France", "ITA": "Italy", "BRA": "Brazil",
    "CHE": "Switzerland", "IRL": "Ireland", "AUT": "Austria", "NLD": "Netherlands", "ESP": "Spain",
    "PRT": "Portugal", "SWE": "Sweden", "POL": "Poland",
}
# ISO3 -> Eurostat geo code (Switzerland takes part)
EU2 = {"DEU": "DE", "FRA": "FR", "ITA": "IT", "CHE": "CH", "IRL": "IE", "AUT": "AT", "NLD": "NL", "ESP": "ES",
       "PRT": "PT", "SWE": "SE", "POL": "PL"}
BASE_YEAR = 2019  # last full year before the pandemic
FIRST_YEAR = 2000
USER_AGENT = "starting-out-atlas/0.2 (open data research)"


def period_end(value: str) -> dt.date | None:
    """Last day of the period a value describes: 2025, 2026-11, 2026-11-01, 2026-Q3, 2023-24."""
    v = value.strip().replace("\u2013", "-")
    if m := re.fullmatch(r"(\d{4})", v):
        return dt.date(int(m[1]), 12, 31)
    if m := re.fullmatch(r"(\d{4})-(\d{2})(?:-(\d{2}))?", v):
        y, mo = int(m[1]), int(m[2])
        if mo > 12:  # a fiscal year written 2023-24 ends in March of the later year
            return dt.date(y + 1, 3, 31) if mo == (y + 1) % 100 else None
        return dt.date(y + (mo == 12), mo % 12 + 1, 1) - dt.timedelta(days=1)
    if m := re.fullmatch(r"(\d{4})-Q([1-4])", v):
        y, mo = int(m[1]), int(m[2]) * 3
        return dt.date(y + (mo == 12), mo % 12 + 1, 1) - dt.timedelta(days=1)
    return None


def write_bytes(path: Path, data: bytes) -> None:
    """Replace a file in one step: temporary file in the same folder, flushed to disk, then os.replace.
    A run that stops at any moment leaves either the old file or the new one, never half of one."""
    tmp = path.with_name(f".{path.name}.{os.getpid()}.tmp")
    try:
        with open(tmp, "wb") as f:
            f.write(data)
        install(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def write_text(path: Path, text: str) -> None:
    write_bytes(path, text.encode("utf-8"))


def sync(path: Path) -> None:
    """Ask the system to put a file (or a folder's list of names) on the disk."""
    fd = os.open(path, os.O_RDONLY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def install(tmp: Path, path: Path) -> None:
    """Move a finished temporary file over `path`, durably."""
    sync(tmp)
    os.replace(tmp, path)
    sync(path.parent)

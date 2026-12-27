"""Per-source fallback: one failed download must not crash the whole rebuild.

When a source still fails after retries and has no saved raw copy, the tables that depend on it
are taken from the last-good clean CSVs and a structured warning is recorded.
"""
from __future__ import annotations

import csv
from pathlib import Path

def read_csv(path: Path) -> list[dict]:
    with open(path, newline="") as f:
        return list(csv.DictReader(f))


def last_good_tables(clean_dir: Path, names: tuple[str, ...] | list[str]) -> dict[str, list[dict]]:
    """Load last-good clean tables. Missing files are skipped."""
    out = {}
    for name in names:
        path = Path(clean_dir) / f"{name}.csv"
        if path.exists():
            out[name] = read_csv(path)
    return out


def warning(source: str, reason: str, tables: tuple[str, ...] | list[str]) -> dict:
    return {
        "source": source,
        "reason": reason,
        "fallback": "data/clean",
        "tables": list(tables),
    }

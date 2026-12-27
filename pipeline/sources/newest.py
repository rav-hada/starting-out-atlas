"""The years a yearly source holds, without naming the last one: every completed year, where only the newest may still be
missing because it is not published yet (or, offline, not saved yet)."""
from __future__ import annotations

from datetime import date

from ..cache import not_published


def completed_years(first: int, read) -> dict:
    """{year: read(year)} from `first` to last year."""
    out = {}
    last = date.today().year - 1
    for year in range(first, last + 1):
        try:
            out[year] = read(year)
        except Exception as exc:
            if year < last or not not_published(exc):
                raise
    return out

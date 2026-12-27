"""The newest four quarters in a row of a quarterly or monthly series (docs/v2/freshness.md).

A series is {period: value} with periods "2026-Q3" or "2026-09". Months are cut to whole quarters first: a quarter
with a month missing does not exist. A window is `n` consecutive quarters, so each season is in it once; a gap means
the newest complete run before or after it. Nothing is filled in.
"""
from __future__ import annotations

import re

_QUARTER = re.compile(r"(\d{4})-Q([1-4])")
_MONTH = re.compile(r"(\d{4})-(0[1-9]|1[0-2])")


def _index(quarter: str) -> int:
    m = _QUARTER.fullmatch(quarter)
    if not m:
        raise ValueError(f"not a quarter: {quarter!r}")
    return int(m[1]) * 4 + int(m[2]) - 1


def _name(index: int) -> str:
    return f"{index // 4}-Q{index % 4 + 1}"


def quarters(series: dict) -> dict[str, float]:
    """{"2026-Q3": value} from a quarterly series, or the mean of the three months of each complete quarter of a
    monthly one. Missing values (None) are no figure. The two forms may not be mixed."""
    present = {str(k): v for k, v in series.items() if v is not None}
    if all(_QUARTER.fullmatch(k) for k in present):
        return present
    months: dict[str, list[float]] = {}
    for period, value in sorted(present.items()):
        m = _MONTH.fullmatch(period)
        if not m:
            raise ValueError(f"not a month (quarters and months are not mixed): {period!r}")
        months.setdefault(f"{m[1]}-Q{(int(m[2]) + 2) // 3}", []).append(value)
    return {q: sum(v) / 3 for q, v in months.items() if len(v) == 3}


def window_quarters(through: str, n: int = 4) -> list[str]:
    """The `n` quarters ending at `through`, oldest first."""
    last = _index(through)
    return [_name(i) for i in range(last - n + 1, last + 1)]


def window_mean(series: dict, through: str, n: int = 4) -> float | None:
    """Mean of the `n` quarters ending at `through`; None when any of them is missing."""
    have = quarters(series)
    wanted = window_quarters(through, n)
    if any(q not in have for q in wanted):
        return None
    return sum(have[q] for q in wanted) / n


def latest_window(series: dict, n: int = 4) -> tuple[float, str] | None:
    """(mean, last quarter) of the newest `n` quarters in a row; None when the series has no such run."""
    have = quarters(series)
    for through in sorted(have, key=_index, reverse=True):
        value = window_mean(have, through, n)
        if value is not None:
            return value, through
    return None


# Periods nobody collected: {iso3: the quarter they fall in}. A declared hole, not a late release.
NOT_COLLECTED = {"USA": "2025-Q4"}  # October 2025: US government shutdown


def quarter_after(quarter: str, n: int = 1) -> str:
    return _name(_index(quarter) + n)


def span(since: str, through: str) -> list[str]:
    """The quarters from `since` to `through`, both included."""
    return [_name(i) for i in range(_index(since), _index(through) + 1)]


def span_mean(series: dict, since: str, through: str) -> float | None:
    """Mean of the quarters from `since` to `through`; None when any is missing or there are none."""
    have, wanted = quarters(series), span(since, through)
    if not wanted or any(q not in have for q in wanted):
        return None
    return sum(have[q] for q in wanted) / len(wanted)


def same_quarters(since: str, through: str, year: int) -> tuple[str, str]:
    """The same quarters of another year: ("2026-Q1", "2026-Q3", 2019) -> ("2019-Q1", "2019-Q3")."""
    return f"{year}{since[4:]}", f"{year}{through[4:]}"


def after_gap(series: dict, gap: str) -> tuple[str, str] | None:
    """(since, through) of the whole quarters in a row after `gap`: at least two, and fewer than four (four make an
    ordinary window again)."""
    have = quarters(series)
    since = through = quarter_after(gap)
    if since not in have:
        return None
    while quarter_after(through) in have:
        through = quarter_after(through)
    return (since, through) if 2 <= len(span(since, through)) < 4 else None

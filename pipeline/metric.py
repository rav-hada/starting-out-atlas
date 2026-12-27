"""What a figure must say about itself before it may be shown: its period, its flags, its unit and where its axis starts.

Every series of the public files carries this block for its newest figure, and the site draws the period, the "estimate"
and "provisional" marks and the bars from it (src/lib/metric.ts). A field left out stops the build (pipeline/schemas.py)."""
from __future__ import annotations

import re

from .config import BASE_YEAR
from .windows import span

SHORT = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
MONTHS = ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November",
          "December")
PERIOD_TYPES = ("year", "four_quarters", "quarters", "quarter", "month")


def period(through: str, since: str = "") -> tuple[str, str]:
    """(kind of period, its English name) of a figure whose last period is `through` (docs/v2/freshness.md)."""
    if quarter := re.fullmatch(r"(\d{4})-Q([1-4])", through):
        year, q = quarter[1], int(quarter[2])
        end = f"{SHORT[3 * q - 1]} {year}"
        if not since and q == 4:
            return "year", year
        if not since:
            return "four_quarters", f"year to {end}"
        if len(span(since, through)) > 4 or since > through:
            raise ValueError(f"a figure from {since} to {through} is not part of one year")
        start = SHORT[3 * int(since[-1]) - 3]
        start += f" {since[:4]}" if since[:4] != year else ""
        return ("quarter" if since == through else "quarters"), f"{start}–{end}"
    if month := re.fullmatch(r"(\d{4})-(0[1-9]|1[0-2])", through):
        return "month", f"{MONTHS[int(month[2]) - 1]} {month[1]}"
    if re.fullmatch(r"\d{4}|\d{4}-(1[3-9]|[2-9]\d)", through):  # "2023-24": a survey year
        return "year", through
    raise ValueError(f"not a period: {through!r}")


def metric(*, unit: str, through: str, since: str = "", estimate: bool, provisional: bool) -> dict:
    """The block of one figure. An index against 2019 is drawn from 100, everything else from 0."""
    kind, label = period(through, since)
    return {"period_type": kind, "period_label": label, "is_estimate": bool(estimate), "is_provisional": bool(provisional),
            "unit": unit, "axis_baseline": 100 if unit == f"index_{BASE_YEAR}" else 0}

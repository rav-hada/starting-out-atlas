"""Lines of figures that run to their own newest date, and ratios of two of them over one and the same period
(docs/v2/freshness.md).

A line holds its calendar years and, when the publisher gives months or quarters, those too. `points()` is what a step
file shows: each full calendar year, and the newest four quarters in a row in place of the year they end in."""
from __future__ import annotations

import datetime as dt
import re

from ..config import BASE_YEAR, period_end
from ..windows import (after_gap, latest_window, quarter_after, quarters, same_quarters, span, span_mean,
                       window_mean, window_quarters)

_QUARTER = re.compile(r"\d{4}-Q[1-4]")
_MONTH = re.compile(r"\d{4}-\d\d")


def calendar_years(sub: dict) -> dict[int, float]:
    """{year: mean} of the years that have all four quarters (all twelve months of a monthly series)."""
    have: dict[int, list[float]] = {}
    for quarter, value in sorted(quarters(sub).items()):
        have.setdefault(int(quarter[:4]), []).append(value)
    return {y: sum(v) / 4 for y, v in have.items() if len(v) == 4}


def quarter_before(month: str) -> str:
    """The last quarter finished by the end of a month: March for a survey of April, June for one of June."""
    year, m = int(month[:4]), int(month[5:7])
    q = m // 3
    return f"{year}-Q{q}" if q else f"{year - 1}-Q4"


class Line:
    """One series of one country.

    sub:     {"2026-09" or "2026-Q3": value}; empty for a yearly series.
    annual:  {year: value} the publisher gives for a calendar year (or the survey of that year). It wins over the mean
             of the parts: a bureau's own annual average may cover a month it never published.
    labels:  {year: "2026-04"} where a yearly figure names a month rather than the year.
    month:   the month a yearly survey is taken in (4: April). A ratio then moves its costs from the same point of
             the year in 2019 to the same point of the figure's year (`ratio_parts`).
    gap:     the quarter nobody collected (windows.NOT_COLLECTED). Until four quarters follow it, the newest figure is
             the whole quarters after it, set against the same quarters of 2019; `since` then names the first.
    provisional: the quarters ("2026-Q3"), or the years of a yearly series ("2026"), the publisher marks as provisional."""

    def __init__(self, sub: dict | None = None, annual: dict[int, float] | None = None,
                 labels: dict[int, str] | None = None, gap: str | None = None, month: int | None = None,
                 provisional=()):
        self.sub = dict(sub or {})
        self.cal = (calendar_years(self.sub) if self.sub else {}) | dict(annual or {})
        self.labels = dict(labels or {})
        self.gap = gap
        self.month = month
        self.provisional = frozenset(provisional)

    def early(self, year: int, through: str, since: str = "") -> bool:
        """Whether any part of the figure of `year`, up to `through`, is provisional."""
        if _QUARTER.fullmatch(through):
            parts = span(since, through) if since else window_quarters(through)
        else:
            parts = window_quarters(f"{year}-Q4")
        return not self.provisional.isdisjoint({str(year), *parts})

    def until(self, year: int | None) -> "Line":
        """Without anything from `year` on: a series ends before an unlinked break."""
        if year is None:
            return self
        out = Line(gap=self.gap, month=self.month, provisional=self.provisional)
        out.sub = {p: v for p, v in self.sub.items() if int(p[:4]) < year}
        out.cal = {y: v for y, v in self.cal.items() if y < year}
        out.labels = {y: v for y, v in self.labels.items() if y < year}
        return out

    def window(self) -> tuple[float, str] | None:
        return latest_window(self.sub) if self.sub else None

    def at(self, quarter: str) -> float | None:
        """The mean of the four quarters ending at `quarter`."""
        return window_mean(self.sub, quarter) if self.sub else None

    def between(self, since: str, through: str) -> float | None:
        """The mean of the quarters from `since` to `through`."""
        return span_mean(self.sub, since, through) if self.sub else None

    def part_year(self) -> tuple[str, str] | None:
        """(since, through) of the quarters after the gap, when they reach further than any four in a row."""
        found = after_gap(self.sub, self.gap) if self.gap and self.sub else None
        if not found:
            return None
        newest = self.window()
        if found[1] <= max(newest[1] if newest else "", f"{max(self.cal, default=0)}-Q4"):
            return None
        return found

    def since(self, year: int) -> str:
        """The first quarter of `year`'s figure where it covers only the quarters after the gap, else ""."""
        found = self.part_year()
        return found[0] if found and int(found[1][:4]) == year else ""

    def points(self) -> dict[int, tuple[float, str]]:
        """{year: (value, through)}."""
        out = {y: (v, self.labels.get(y, str(y))) for y, v in self.cal.items()}
        newest = self.window()
        if newest:
            value, through = newest
            year = int(through[:4])
            if through > f"{max(self.cal, default=0)}-Q4":
                out[year] = (value, through)
        if part := self.part_year():
            out[int(part[1][:4])] = (self.between(*part), part[1])
        return out

    def index(self) -> dict[int, tuple[float, str]]:
        """`points()` from 2019 as 2019 = 100; {} without a 2019 figure."""
        base = self.cal.get(BASE_YEAR)
        if not base:
            return {}
        out = {y: (100 * v / base, t) for y, (v, t) in sorted(self.points().items()) if y >= BASE_YEAR}
        if part := self.part_year():
            value = self.against_base(*part)
            out.pop(int(part[1][:4]), None)
            if value is not None:
                out[int(part[1][:4])] = (value, part[1])
        return dict(sorted(out.items()))

    def against_base(self, since: str, through: str) -> float | None:
        """100 x the quarters from `since` to `through` / the same quarters of 2019."""
        now, then = self.between(since, through), self.between(*same_quarters(since, through, BASE_YEAR))
        return None if now is None or not then else 100 * now / then


def _end(through: str) -> dt.date:
    return period_end(through) or dt.date.min


def over(line: Line, year: int, through: str) -> tuple[float, str] | None:
    """(index value of `line` for the period another figure of `year` covers, that period as a ratio names it)."""
    base = line.cal.get(BASE_YEAR)
    if not base:
        return None
    if _QUARTER.fullmatch(through):
        value = line.at(through)
    elif _MONTH.fullmatch(through) and line.sub:
        through = quarter_before(through)
        value = line.at(through)
    else:
        value = line.cal.get(year)
    return None if value is None else (100 * value / base, through)


def ratio_since(num: Line, den: Line, year: int) -> str:
    """`since` of ratio(num, den)'s figure for `year`: set where either part, or the period both are taken over, has to
    start after a quarter nobody collected. A part with the full year does not undo that for the other."""
    if found := num.since(year) or den.since(year):
        return found
    gap = num.gap or den.gap
    if not gap or num.month or den.month:
        return ""
    ends = [line.index().get(year) for line in (num, den)]
    if not all(ends):
        return ""
    through = min((end[1] for end in ends), key=_end)
    inside = _QUARTER.fullmatch(through) and gap < through < quarter_after(gap, 4)
    return quarter_after(gap) if inside else ""


def _against_survey(survey: Line, other: Line) -> dict[int, tuple[float, str, float, float, str]]:
    """{year: (survey index, through, other index, survey index, base_through)} for a survey taken in one month.
    The other part is the four quarters up to the last quarter finished by the end of that month, in the figure's
    year and in 2019: the year to March for an April survey, the year to June for a June one. Both parts so cover
    the same number of years, from the same point of the year."""
    base, q = survey.cal.get(BASE_YEAR), survey.month // 3
    out = {}
    for year, value in sorted(survey.cal.items()):
        through, base_through = f"{year}-Q{q}", f"{BASE_YEAR}-Q{q}"
        now, then = other.at(through), other.at(base_through)
        if base and year >= BASE_YEAR and now is not None and then:
            out[year] = (100 * value / base, through, 100 * now / then)
    return out


def ratio_parts(num: Line, den: Line) -> dict[int, tuple[str, float, float, str]]:
    """{year: (through, num index, den index, base_through)} from 2019: the two figures a ratio divides, each against
    2019 over the period the ratio names. `through` is the earlier of the two parts: this year's rent is never set
    against last year's pay. `base_through` is "2019" for the calendar year, or the last quarter of the 2019 window."""
    if num.month:
        return {y: (t, mine, other, f"{BASE_YEAR}{t[4:]}")
                for y, (mine, t, other) in _against_survey(num, den).items()}
    if den.month:
        return {y: (t, other, mine, f"{BASE_YEAR}{t[4:]}")
                for y, (mine, t, other) in _against_survey(den, num).items()}
    a, b = num.index(), den.index()
    out = {}
    for year in sorted(set(a) & set(b)):
        first, second = a[year][1], b[year][1]
        since = ratio_since(num, den, year)
        if since:  # both parts over the same quarters of both years, at least two of them
            through = min(first, second, key=_end)  # by date: a full year "2026" sorts before "2026-Q3" as text
            if through == str(year):
                through = f"{year}-Q4"
            if _QUARTER.fullmatch(through) and len(span(since, through)) >= 2:
                parts = num.against_base(since, through), den.against_base(since, through)
                if all(parts):
                    out[year] = (through, *parts, f"{BASE_YEAR}{through[4:]}")
            continue
        if first == second:
            out[year] = (first, a[year][0], b[year][0], str(BASE_YEAR))
            continue
        early_line, early, late_line = ((num, first, den) if _end(first) <= _end(second) else (den, second, num))
        mine = (a if early_line is num else b)[year][0]
        if _MONTH.fullmatch(early) and late_line.sub:  # a month: the four quarters up to it
            other = over(late_line, year, early)
        elif _QUARTER.fullmatch(early):
            other = over(late_line, year, early)
        elif early == str(year):
            other = over(late_line, year, early)
        else:
            continue
        if other is None:
            continue
        value, through = other
        out[year] = (through, *((mine, value) if early_line is num else (value, mine)), str(BASE_YEAR))
    return out


def ratio(num: Line, den: Line) -> dict[int, tuple[float, str]]:
    """{year: (100 x num index / den index, through)}; the parts are `ratio_parts`."""
    return {year: (100 * first / second, through)
            for year, (through, first, second, _) in ratio_parts(num, den).items()}

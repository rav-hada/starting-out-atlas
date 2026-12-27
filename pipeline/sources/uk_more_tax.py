"""United Kingdom, the two parts of take-home pay that uk_home.py leaves out: Scotland's income tax and student loans.

Both come from the gov.uk content API (no key), read 25 December 2026:
  https://www.gov.uk/api/content/scottish-income-tax
  https://www.gov.uk/api/content/repaying-your-student-loan
Rows go into home_tax_bands. Scotland's rows are region "SCT" and replace the region "" income tax for people living
there; National Insurance is the same everywhere. Student loan rows are region plan2, plan4 (Scotland) or plan5.
"""
from __future__ import annotations

import json
import re

from .uk_home import _band, _part, _percent, _pounds, _tables, _tax_year, _text

SOURCES = [
    {"id": "scottish_income_tax", "name": "GOV.UK, Scottish Income Tax",
     "url": "https://www.gov.uk/scottish-income-tax"},
    {"id": "uk_student_loans", "name": "GOV.UK, Repaying your student loan",
     "url": "https://www.gov.uk/repaying-your-student-loan"},
]
SCOTLAND_URL = "https://www.gov.uk/api/content/scottish-income-tax"
LOANS_URL = "https://www.gov.uk/api/content/repaying-your-student-loan"
TAPER_FROM = 100_000  # the allowance shrinks by 1 pound for every 2 above this, in Scotland too (gov.uk/income-tax-rates)
PLANS = {"Plan 2": "plan2", "Plan 4": "plan4", "Plan 5": "plan5"}


def parse_scotland(body: str) -> list[dict]:
    """Seven rates above the Personal Allowance. From 100,000 to where the allowance is gone, each extra pound is taxed
    one and a half times at the rate in force there."""
    part = _part(body, "Current rates")
    m = re.search(r"The table shows the (\d{4}) to (\d{4}) Scottish Income Tax rates", _text(part))
    if not m:
        raise ValueError("gov.uk Scotland: no tax year on the page")
    period = f"{m[1]}-{m[2][2:]}"
    rows = [r for r in _tables(part)[0] if len(r) == 3 and r[0]]
    names = [r[0] for r in rows]
    if names != ["Personal Allowance", "Starter rate", "Basic rate", "Intermediate rate", "Higher rate",
                 "Advanced rate", "Top rate"]:
        raise ValueError(f"gov.uk Scotland: the bands changed: {names}")
    free = _pounds(rows[0][1])[-1]
    bands = [(0.0, 0.0)]
    for name, text, rate in rows[1:]:
        amounts = _pounds(text)
        start = amounts[0] if name == "Top rate" else amounts[0] - 1  # "£12,571 to" means above £12,570
        bands.append((start, _percent(rate)))
    end = bands[-1][0]
    if bands[1][0] != free or abs(TAPER_FROM + 2 * free - end) > 1:
        raise ValueError("gov.uk Scotland: the allowance no longer ends where the top rate starts")
    advanced = bands[-2][1]
    bands = [*bands[:-1], (TAPER_FROM, advanced * 1.5), bands[-1]]
    return [_band("income_tax", "SCT", over, rate, period, "scottish_income_tax") for over, rate in bands]


def parse_student_loans(body: str) -> list[dict]:
    """Yearly pay above the plan's threshold pays 9%. The thresholds change each 6 April."""
    part = _part(body, "How much you repay")
    text = _text(part)
    m = re.search(r"You.ll repay either: (\d+)% of your income over the threshold if you.re on Plan 1, 2, 4 or 5", text)
    if not m:
        raise ValueError("gov.uk student loans: the repayment rate is not where it was")
    rate = float(m[1])
    updated = json.loads(body)["updated_at"]  # the page names no tax year; it shows the one in force
    year, month = int(updated[:4]), int(updated[5:7])
    start = year if month >= 4 else year - 1
    period = _tax_year(f"6 April {start} to 5 April {start + 1}")
    thresholds = {r[0]: _pounds(r[1])[0] for r in _tables(part)[0] if len(r) == 4 and r[0] in PLANS}
    if set(thresholds) != set(PLANS):
        raise ValueError("gov.uk student loans: a plan is missing from the table")
    return [_band("student_loan", PLANS[plan], over, pct, period, "uk_student_loans")
            for plan, threshold in sorted(thresholds.items()) for over, pct in ((0, 0.0), (threshold, rate))]


def fetch(cache) -> list[dict]:
    return (parse_scotland(cache.text(SCOTLAND_URL, "uk_scottish_income_tax.json"))
            + parse_student_loans(cache.text(LOANS_URL, "uk_student_loans.json")))

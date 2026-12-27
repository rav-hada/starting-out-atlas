"""The payment squeeze (docs/v2/plan.md): what a new home loan costs each month against pay, 2019 = 100.

payment index  = 100 x (HPI_y x a(r_y)) / (HPI_2019 x a(r_2019))
payment squeeze = 100 x payment index / nominal pay index
a(r) is the monthly payment on 1 borrowed over 30 years at rate r. Deposit share and loan length are the same in both
years, so the deposit cancels out. Pure functions: nothing is read or written here."""
from __future__ import annotations

from ..config import BASE_YEAR

YEARS = 30
MIN_MONTHS = 9
QUARTER_ENDS = {3, 6, 9, 12}


def monthly_payment(rate_pct: float, years: int = YEARS) -> float:
    """Monthly payment on 1 repaid in equal instalments; `rate_pct` is a yearly rate in percent."""
    n = years * 12
    r = rate_pct / 1200
    if r == 0:
        return 1 / n
    return r / (1 - (1 + r) ** -n)


def annual_means(rows: list[dict]) -> dict[int, float]:
    """{year: mean rate} from [{"date": "YYYY-MM", "rate_pct": x}] of one country.

    A year counts when its observations cover at least 9 months; the latest year in the series counts only when
    complete. A series dated only at quarter ends (March, June, September, December) is quarterly: each observation
    covers 3 months."""
    months: dict[int, dict[int, float]] = {}
    for r in rows:
        if r.get("rate_pct") not in (None, ""):
            months.setdefault(int(r["date"][:4]), {})[int(r["date"][5:7])] = float(r["rate_pct"])
    if not months:
        return {}
    quarterly = all(m in QUARTER_ENDS for year in months.values() for m in year)
    each = 3 if quarterly else 1
    latest = max(months)
    return {y: sum(v.values()) / len(v) for y, v in sorted(months.items())
            if len(v) * each >= (12 if y == latest else MIN_MONTHS)}


def payment_index(hpi_by_year: dict[int, float], rate_by_year: dict[int, float],
                  base: int = BASE_YEAR) -> dict[int, float]:
    """{year: index, base = 100} for years with both a house price and a rate; {} without both in the base year."""
    if base not in hpi_by_year or base not in rate_by_year:
        return {}
    start = hpi_by_year[base] * monthly_payment(rate_by_year[base])
    return {y: 100 * hpi_by_year[y] * monthly_payment(rate_by_year[y]) / start
            for y in sorted(set(hpi_by_year) & set(rate_by_year))}


def payment_squeeze(payment_index_by_year: dict[int, float], pay_index_by_year: dict[int, float]) -> dict[int, float]:
    """{year: index}: above 100 means the monthly payment has outgrown pay since the base year."""
    return {y: 100 * payment_index_by_year[y] / pay_index_by_year[y]
            for y in sorted(set(payment_index_by_year) & set(pay_index_by_year)) if pay_index_by_year[y]}

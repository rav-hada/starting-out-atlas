"""The payment maths of docs/v2/plan.md, with one example worked by hand."""
import pytest

from pipeline.harmonise import payment as p


def months(year, values, step=1):
    return [{"date": f"{year}-{step * (i + 1):02d}", "rate_pct": v} for i, v in enumerate(values)]


def test_monthly_payment_on_one_over_30_years():
    # 3 % a year: r = 0.0025, a = r / (1 - 1.0025**-360) = 0.00421604 (a 100,000 loan costs 421.60 a month)
    assert p.monthly_payment(3) == pytest.approx(0.00421604, abs=1e-8)
    assert p.monthly_payment(6) == pytest.approx(0.00599551, abs=1e-8)
    assert p.monthly_payment(0) == 1 / 360


def test_worked_example():
    # A home of 100,000 in 2019 at 3 % costs 421.60 a month. Later it costs 120,000 at 6 %:
    # 120,000 x 0.00599551 = 719.46, so the payment index is 100 x 719.46 / 421.60 = 170.65.
    # Pay rose by 10 %, so the squeeze is 100 x 170.65 / 110 = 155.13.
    index = p.payment_index({2019: 100, 2025: 120}, {2019: 3, 2025: 6})
    assert index == {2019: pytest.approx(100), 2025: pytest.approx(170.648, abs=1e-3)}
    assert p.payment_squeeze(index, {2019: 100, 2025: 110})[2025] == pytest.approx(155.134, abs=1e-3)


def test_zero_rate_in_either_year():
    assert p.payment_index({2019: 100, 2025: 100}, {2019: 0, 2025: 0})[2025] == pytest.approx(100)
    assert p.payment_index({2019: 100, 2025: 100}, {2019: 0, 2025: 3})[2025] == pytest.approx(151.78, abs=0.01)


def test_no_base_year_no_index():
    assert p.payment_index({2019: 100, 2025: 120}, {2025: 6}) == {}
    assert p.payment_index({2025: 120}, {2019: 3, 2025: 6}) == {}


def test_years_need_nine_months_and_the_latest_must_be_complete():
    rows = months(2019, [2] * 9) + months(2020, [2] * 8) + months(2021, [2] * 12) + months(2022, [2] * 11)
    assert list(p.annual_means(rows)) == [2019, 2021]
    assert list(p.annual_means(rows + [{"date": "2022-12", "rate_pct": 4}])) == [2019, 2021, 2022]


def test_quarterly_series():
    rows = months(2019, [5.68, 5.53, 5.55, 5.62], step=3) + months(2020, [5.6, 5.42, 5.36], step=3)
    assert p.annual_means(rows) == {2019: pytest.approx(5.595)}
    assert p.annual_means([]) == {}

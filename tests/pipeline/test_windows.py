import pytest

from pipeline.windows import latest_window, quarters, window_mean, window_quarters

Q = {"2025-Q3": 1.0, "2025-Q4": 2.0, "2026-Q1": 3.0, "2026-Q2": 4.0, "2026-Q3": 5.0}


def test_newest_four_quarters():
    assert latest_window(Q) == (3.5, "2026-Q3")
    assert window_mean(Q, "2026-Q2") == 2.5
    assert window_quarters("2026-Q1") == ["2025-Q2", "2025-Q3", "2025-Q4", "2026-Q1"]


def test_a_gap_gives_the_newest_complete_run():
    series = {"2025-Q1": 1.0, "2025-Q2": 1.0, **Q, "2025-Q4": None}
    assert latest_window(series) is None
    assert window_mean(series, "2026-Q3") is None
    assert latest_window({"2024-Q4": 1.0, **series}) == (1.0, "2025-Q3")


def test_months_count_only_in_whole_quarters():
    months = {f"2025-{m:02d}": float(m) for m in range(1, 13)}
    months["2026-01"] = 100.0
    assert latest_window(months) == (6.5, "2025-Q4")
    del months["2025-10"]
    assert "2025-Q4" not in quarters(months) and latest_window(months) is None


def test_months_and_quarters_are_not_mixed():
    with pytest.raises(ValueError):
        quarters({"2025-Q1": 1.0, "2025-04": 2.0})


def test_after_a_period_nobody_collected_the_same_quarters_of_2019_are_compared():
    from pipeline.harmonise.periods import Line, ratio

    quarters = {f"{y}-Q{q}": 100.0 * (1 + q / 10) * (2 if y == 2026 else 1)
                for y in (2019, 2025, 2026) for q in (1, 2, 3, 4) if (y, q) not in ((2025, 4), (2026, 4))}
    pay = Line(quarters, annual={2025: 130.0}, gap="2025-Q4")
    assert pay.index()[2026] == (200.0, "2026-Q3") and pay.since(2026) == "2026-Q1"
    flat = Line({k: 1.0 for k in quarters}, annual={2025: 1.0}, gap="2025-Q4")
    assert ratio(pay, flat)[2026] == (200.0, "2026-Q3")
    one = Line({k: v for k, v in quarters.items() if k < "2026-Q2"}, gap="2025-Q4")
    assert not one.since(2026) and 2026 not in one.index()
    four = Line(quarters | {"2026-Q4": 1.0}, gap="2025-Q4")
    assert not four.since(2026)


def test_a_part_that_has_the_full_year_does_not_drop_a_ratio_after_a_gap():
    """United States, early 2027: prices have all of 2026, pay only January to September."""
    from pipeline.harmonise.periods import Line, ratio, ratio_since
    months = {f"{y}-{m:02d}": 100.0 for y in (2019, 2026) for m in range(1, 13)}
    prices = Line(months, gap="2025-Q4")
    pay = Line({f"{y}-Q{q}": 200.0 if y == 2026 else 100.0 for y in (2019, 2026) for q in (1, 2, 3)},
               annual={2019: 100.0}, gap="2025-Q4")
    assert ratio(pay, prices)[2026] == (200.0, "2026-Q3")
    assert ratio(prices, pay)[2026] == (50.0, "2026-Q3")
    other = Line({f"{y}-Q{q}": 100.0 for y in (2019, 2025, 2026) for q in (1, 2, 3, 4) if (y, q) != (2026, 4)})
    assert ratio(other, prices)[2026] == (100.0, "2026-Q3") and ratio_since(other, prices, 2026) == "2026-Q1"

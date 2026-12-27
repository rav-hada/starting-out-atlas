"""Known facts the data must reproduce, on the fixture build and on the committed tables.

Facts checked on 21 Dec 2026 against the publishers' own pages (see docs/DECISIONS.md). The fixture build
must match them exactly; the committed tables, which the scheduled refresh rewrites, within a margin wide
enough for routine revisions and narrow enough to catch a broken source."""

import pytest

from pipeline import build


@pytest.fixture(scope="module")
def built_tables(built):
    return build.read_clean(built[0])


@pytest.fixture(params=["fixtures", "committed"])
def clean(request, built_tables, committed_clean):
    is_committed = request.param == "committed"
    return is_committed, committed_clean if is_committed else built_tables


def near(clean, got, want, margin):
    """Exact on fixtures; within `margin` (a share of the value) on the committed, refreshed tables."""
    if clean[0]:
        assert abs(got - want) <= margin * want, f"{got} is not within {margin:.0%} of {want}"
    else:
        assert round(got) == want


def rows(clean, name, **match):
    return [r for r in clean[1][name] if all(r[k] == v for k, v in match.items())]


def value(clean, name, col, **match):
    found = rows(clean, name, **match)
    assert len(found) == 1, f"{name} {match}: {len(found)} rows"
    return float(found[0][col])


def test_us_youth_joblessness_peaked_around_2010(clean):
    r = [x for x in rows(clean, "jobless", iso3="USA") if x["youth_jobless_thousands"]]
    peak = max(r, key=lambda x: float(x["youth_jobless_thousands"]))
    assert 2009 <= int(peak["year"]) <= 2011


def test_us_25_34_living_with_parents_2026_is_8_25_million(clean):
    near(clean, value(clean, "living_with_parents", "at_home_thousands", iso3="USA", year="2026"), 8245, 0.05)
    near(clean, value(clean, "living_with_parents", "at_home_thousands", iso3="USA", year="2019"), 7580, 0.05)


def test_young_people_jobless_over_a_year(clean):
    us19 = value(clean, "long_jobless", "jobless_12m_plus_thousands", iso3="USA", year="2019")
    us25 = value(clean, "long_jobless", "jobless_12m_plus_thousands", iso3="USA", year="2025")
    near(clean, us19, 140, 0.15)
    near(clean, us25, 231, 0.15)
    assert not rows(clean, "long_jobless", iso3="CAN")  # incomplete in ILOSTAT; see the comparable table


def test_rent_takes_about_27_then_30_cents_of_graduate_pay(clean):
    """2019: $1,005 a month x 12, in 2025 dollars, over $56,675. 2025: $1,490 x 12 over $60,000."""
    near(clean, value(clean, "rent_share_us", "rent_cents_per_grad_dollar", year="2019"), 27, 0.05)
    near(clean, value(clean, "rent_share_us", "rent_cents_per_grad_dollar", year="2025"), 30, 0.05)


def test_long_term_jobless_never_exceeds_all_jobless(clean):
    for r in rows(clean, "long_jobless"):
        if r["jobless_thousands"]:
            assert float(r["jobless_12m_plus_thousands"]) <= float(r["jobless_thousands"])


def test_shares_are_between_0_and_100(clean):
    for r in rows(clean, "living_with_parents"):
        assert 0 < float(r["per_100"]) < 100
        assert float(r["at_home_thousands"]) < float(r["population_thousands"])
    for r in rows(clean, "grads_us_monthly"):
        assert 20 < float(r["recent_grad_underemployed_pct"]) < 60


def test_canada_long_jobless_from_statistics_canada(clean):
    """Statistics Canada 14-10-0342-01 counts all spells of a year or more (ILOSTAT misses 2 years+)."""
    r = {x["year"]: float(x["value"]) for x in rows(clean, "comparable_step1_job", iso3="CAN", measure="long_jobless_people")}
    if clean[0]:
        near(clean, r["2019"], 10400, 0.15)
        near(clean, r["2025"], 40300, 0.15)
    else:
        assert abs(r["2019"] - 10400) < 100 and abs(r["2025"] - 40300) < 100

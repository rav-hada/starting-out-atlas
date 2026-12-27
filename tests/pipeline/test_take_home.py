"""Take-home pay, Scotland's tax, student loans and savings rates. The expected figures were worked out by hand from the
published rules, or come from the official calculators (Germany's and Switzerland's), not from the code under test."""
import csv
import json
from pathlib import Path

import pytest

from pipeline.adapters.take_home import ADAPTERS
from pipeline.config import CLEAN
from pipeline.sources import savings_returns, take_home as th, uk_more_tax

FIXTURES = Path(__file__).parent / "fixtures" / "v2" / "tax"
BMF = {int(k): v for k, v in json.loads((FIXTURES / "bmf_lohnsteuer_2026.json").read_text())["answers"].items()}


def line(points, gross):
    """What the site does: a straight line between the two points around the pay."""
    for (a, low), (b, high) in zip(points, points[1:]):
        if a <= gross <= b:
            return low + (high - low) * (gross - a) / (b - a)
    raise AssertionError(f"{gross} is outside the points")


@pytest.fixture(scope="module")
def rows():
    out = {}
    for r in th.fetch():
        out.setdefault((r["iso3"], r["region"]), []).append((r["gross"], r["net"]))
    return out


# ---- Germany ----

@pytest.mark.parametrize("gross,tax", sorted(BMF.items()))
def test_german_tax_is_the_finance_ministrys(gross, tax):
    assert th.de_tax(gross) == pytest.approx(tax, abs=0.01)


@pytest.mark.parametrize("gross,net", [
    (6_000, 6_000),                      # minijob: nothing is taken
    (12_000, 12_000 - 1_503.99),         # low-pay band, below the tax-free amount: contributions on 854.06 / 568.36 a month
    (30_000, 30_000 - 6_525 - 2_248),    # 9.3 + 1.3 + 8.75 + 2.4 percent, then the ministry's tax
    (66_700, 66_700 - 14_507.25 - 11_255),
    (150_000, 150_000 - 18_525.53 - 46_623.61),  # both ceilings and the surcharge
])
def test_germany_worked_by_hand(gross, net, rows):
    assert th.de_net(gross) == pytest.approx(net, abs=0.5)
    assert line(rows["DEU", ""], gross) == pytest.approx(net, rel=0.003)


# ---- United States ----

@pytest.mark.parametrize("region,gross,net", [
    ("", 5_000, 5_000),                  # the earned income credit returns exactly the payroll tax
    ("", 10_000, 10_000 - 765 + 664),    # below the standard deduction
    ("", 40_000, 40_000 - 2_620 - 3_060),
    ("", 100_000, 100_000 - 13_170 - 7_650),
    ("", 250_000, 250_000 - 51_304 - 15_514),    # wage base and the extra Medicare tax
    ("TX", 12_000, 12_000 - 918 + 576.79),
    ("NY/New York", 50_000, 50_000 - 3_820 - 3_825 - 2_103 - 247.20 - 1_354.83),
    ("PA/Philadelphia", 30_000, 30_000 - 1_420 - 2_295 - 921 - 21 - 1_120.50),
    ("CA", 60_000, 60_000 - 5_020 - 4_590 - 1_573.08 - 780),
])
def test_usa_worked_by_hand(region, gross, net, rows):
    assert th.us_net(gross, region) == pytest.approx(net, abs=2)
    assert line(rows["USA", region], gross) == pytest.approx(net, rel=0.003)


def test_every_state_and_region_of_a_metro_is_covered():
    regions = th.us_regions()
    with open(CLEAN / "home_prices.csv", encoding="utf-8") as f:
        states = {r["state"].split("-")[0] for r in csv.DictReader(f) if r["iso3"] == "USA"}
    assert states <= set(regions)
    for key, entry in regions.items():
        assert entry["sources"] and all(s["url"] and s["quote"] and s["checked"] for s in entry["sources"]), key
        assert entry["verified"] or entry["unverified"], key


# ---- Switzerland ----

CHE = json.loads(th.CHE_FILE.read_text(encoding="utf-8"))["places"]


@pytest.mark.parametrize("canton", ["ZH", "GE"])
@pytest.mark.parametrize("gross", [30_000, 50_000, 67_000, 100_000])
def test_switzerland_follows_the_tax_administrations_calculator(canton, gross, rows):
    answer = CHE[canton]["examples"][str(gross)]
    # Old-age, disability and income-loss insurance 5.3%, unemployment 1.1%.
    assert answer["AIOContribution"] == pytest.approx(gross * 0.053, abs=1)
    assert answer["ALVContribution"] == pytest.approx(gross * 0.011, abs=1)
    net = gross - answer["total_tax"] - gross * 0.064
    assert line(rows["CHE", canton], gross) == pytest.approx(net, rel=0.003)


def test_switzerland_as_a_whole_is_zurich(rows):
    assert rows["CHE", ""] == rows["CHE", "ZH"]


# ---- the points ----

@pytest.mark.parametrize("region", ["", "CA", "NY/New York", "OR/Portland", "MN", "MD"])
def test_the_line_stays_close_to_the_us_rules(region, rows):
    for gross in range(3_000, 450_000, 997):
        assert line(rows["USA", region], gross) == pytest.approx(th.us_net(gross, region), rel=0.003), gross


def test_the_line_stays_close_to_the_german_rules(rows):
    for gross in range(3_000, 450_000, 499):
        assert line(rows["DEU", ""], gross) == pytest.approx(th.de_net(gross), rel=0.003), gross


def test_points_reach_six_times_average_pay_and_rise(rows):
    six_times = {"DEU": 400_200, "USA": 441_120, "CHE": 604_290}
    # A charge that starts all at once lowers take-home pay at that one point; each is in the law.
    cliffs = {("DEU", ""): {7_236}, ("USA", "CO/Denver"): {5_999}, ("USA", "OR"): {100_000},
              ("USA", "OR/Portland"): {100_000}, ("USA", "PA/Pittsburgh"): {11_999},
              # Zurich: the calculator's taxable income jumps where the occupational pension starts (above 22,680).
              ("CHE", ""): {22_680}, ("CHE", "ZH"): {22_680}, ("CHE", "GE"): {22_680}}
    for (iso3, region), points in rows.items():
        assert points[0] == (0, 0) and points[-1][0] >= six_times[iso3], (iso3, region)
        assert all(0 <= net <= gross for gross, net in points), (iso3, region)
        falls = {a for (a, low), (_, high) in zip(points, points[1:]) if high < low}
        assert falls <= cliffs.get((iso3, region), set()), (iso3, region)


# ---- Scotland and student loans ----

def banded(rows, amount):
    brackets = sorted([r["over"], r["rate_pct"]] for r in rows)
    return th.progressive(brackets, amount)


@pytest.fixture(scope="module")
def scotland():
    return uk_more_tax.parse_scotland((FIXTURES / "uk_scottish_income_tax.json").read_text())


@pytest.mark.parametrize("gross,tax", [
    (10_000, 0),
    (30_000, 3_451.07),
    (50_000, 8_982.05),
    (110_000, 37_482.05),     # half the allowance gone: 102,430 is taxable
    (150_000, 59_634.35),     # 37,482.05 at 110,000, then 15,140 at 67.5% and 24,860 at 48%
])
def test_scotlands_income_tax(scotland, gross, tax):
    assert banded(scotland, gross) == pytest.approx(tax, abs=0.01)


@pytest.mark.parametrize("plan,gross,repaid", [
    ("plan2", 25_000, 0), ("plan2", 40_000, 955.35), ("plan4", 30_000, 0), ("plan4", 45_000, 1_008.45),
    ("plan5", 30_000, 450.00),
])
def test_student_loans(plan, gross, repaid):
    loans = uk_more_tax.parse_student_loans((FIXTURES / "uk_student_loans.json").read_text())
    assert {r["period"] for r in loans} == {"2026-27"}
    assert banded([r for r in loans if r["region"] == plan], gross) == pytest.approx(repaid, abs=0.01)


# ---- savings ----

def test_deposit_rates_are_read_from_each_bank():
    ecb = savings_returns.parse_ecb((FIXTURES / "savings_ecb.csv").read_text(encoding="utf-8-sig"))
    boe = savings_returns.parse_boe((FIXTURES / "savings_boe.csv").read_text(encoding="utf-8-sig"))
    snb = savings_returns.parse_snb((FIXTURES / "savings_snb.csv").read_text(encoding="utf-8-sig"))
    assert (ecb["period"], ecb["rate_pct"]) == ("2026-10", 2.63)
    assert (boe["period"], boe["rate_pct"]) == ("2026-11", 4.47)
    assert (snb["period"], snb["rate_pct"]) == ("2026-10", 0.52)
    india = savings_returns.parse_rbi(sorted(savings_returns.MANUAL.glob(savings_returns.RBI_GLOB))[-1].read_bytes())
    assert india["iso3"] == "IND" and 2 < india["rate_pct"] < 12


def test_each_country_has_one_figure_of_each_kind():
    rows = savings_returns.manual_rows()
    funds = [r["iso3"] for r in rows if r["kind"] == "share_fund"]
    assert funds and len(funds) == len(set(funds)), funds


# ---- the adapters ----

def test_adapters_give_rows_their_tables_accept():
    for a in ADAPTERS:
        if a.table.name == "home_take_home" or a.id.endswith("share_fund"):
            rows = a.table.check(a.fetch(None, {}), a.id)
            assert all(a.owns(r) for r in rows), a.id

"""The scheduled refresh review: step files, home-affordability, price-checks, period checks and fallback parsing."""
import copy
import csv
import io
import json
import shutil

import pytest

from pipeline import build, refresh
from pipeline.schemas import FILES

from .conftest import BUILT, FIXTURES

REVIEW_NAMES = (*FILES, "home-affordability", "price-checks")


def _write(d, docs):
    d.mkdir(parents=True)
    for name, doc in docs.items():
        (d / f"{name}.json").write_text(json.dumps(doc))
    return d


def _subset(committed_public, names):
    return {n: committed_public[n] for n in names}


def _review(tmp_path, committed_public, change, names=REVIEW_NAMES, rows=None):
    old = _subset(committed_public, names)
    new = copy.deepcopy(old)
    change(new)
    return refresh.review(_write(tmp_path / "a", old), _write(tmp_path / "b", new), rows)


def _month(period, move):
    """A 'YYYY-MM' period moved by some months, so the tests hold after the data moves on."""
    y, m = map(int, period.split("-"))
    y, m = divmod(y * 12 + m - 1 + move, 12)
    return f"{y}-{m + 1:02d}"


def _country(docs, iso="DEU"):
    return next(c for c in docs["home-affordability"]["countries"] if c["iso3"] == iso)


def test_unchanged_files_pass_quietly(tmp_path, committed_public):
    changes, flags = _review(tmp_path, committed_public, lambda d: None)
    assert changes == [] and flags == []


def test_new_year_passes_and_is_listed(tmp_path, committed_public):
    def bump(new):
        new["getting-a-life"]["compared"][0]["year"] += 1
    changes, flags = _review(tmp_path, committed_public, bump, names=FILES)
    assert not flags and any("new latest year" in line for line in changes)


def test_big_revision_and_lost_country_need_review(tmp_path, committed_public):
    def edit(new):
        new["getting-a-job"]["comparison"][0]["points"][0]["value"] *= 2
        new["getting-paid"]["compared"].pop()
    _, flags = _review(tmp_path, committed_public, edit, names=FILES)
    assert any("revised" in f for f in flags) and any("dropped out" in f for f in flags)
    assert refresh.main([str(tmp_path / "a"), str(tmp_path / "b")]) == 3


def test_new_year_far_from_the_last_needs_review(tmp_path, committed_public):
    def add(new):
        s = new["getting-a-job"]["comparison"][0]
        last = max(s["points"], key=lambda p: p["year"])
        s["points"].append({**last, "year": last["year"] + 1, "value": last["value"] * 1000 + 1})
    assert any("far from" in f for f in _review(tmp_path, committed_public, add, names=FILES)[1])


def test_values_disappearing_or_latest_year_going_back_need_review(tmp_path, committed_public):
    def cut(new):
        new["getting-a-job"]["comparison"][0]["points"].pop()
        new["getting-paid"]["compared"][0]["year"] -= 1
    flags = _review(tmp_path, committed_public, cut, names=FILES)[1]
    assert any("disappeared" in f for f in flags) and any("went back" in f for f in flags)


def test_everything_and_one_series_moving_one_way_need_review(tmp_path, committed_public):
    def shift_all(new):
        for s in new["getting-a-life"]["comparison"]:
            for p in s["points"]:
                p["value"] = round(p["value"] * 1.14 + 1, 1)
    assert any("most values moved up" in f for f in _review(tmp_path / "all", committed_public, shift_all, names=FILES)[1])

    def shift_one(new):
        s = max(new["getting-a-job"]["comparison"], key=lambda s: len(s["points"]))
        for p in s["points"]:
            p["value"] = round(p["value"] * 1.12 + 1, 1)
    assert any("most values moved up" in f for f in _review(tmp_path / "one", committed_public, shift_one, names=FILES)[1])


def test_a_source_failing_run_after_run_needs_review(tmp_path):
    state = tmp_path / "_stale.json"
    for run in range(refresh.STALE_RUNS):
        runs, flags = refresh.stale_runs(["census_hvs_histtab11.xlsx"], state)
        assert bool(flags) == (run == refresh.STALE_RUNS - 1)
    runs, flags = refresh.stale_runs([], state)
    assert runs == {} and not flags


def test_a_long_review_is_cut_to_fit_a_github_issue():
    text = refresh.summary([], [f"value {i} revised" for i in range(3000)], [])
    assert len(text) < 5000 and "and 2,960 more" in text


# --- home-affordability, price-checks, periods and fallback log parsing ---

TOOLS = ("home-affordability", "price-checks")


def test_ordinary_moves_in_rates_and_prices_pass_and_are_listed_with_names(tmp_path, committed_public):
    was = _country(committed_public)["rate"]["period"]
    city = _country(committed_public)["cities"][0]["name"]

    def change(d):
        c = _country(d)
        c["rate"].update(value=c["rate"]["value"] + 0.4, period=_month(was, 1))
        c["cities"][0]["value"] = round(c["cities"][0]["value"] * 1.03)
    rows = []
    changes, flags = _review(tmp_path, committed_public, change, names=TOOLS, rows=rows)
    assert not flags
    assert any(line.startswith("Germany, home-loan rate (%):") and f"{was} → {_month(was, 1)}" in line for line in changes)
    assert any(line.startswith(f"Germany, {city}, home price:") for line in changes)
    text = "\n".join(refresh.table(rows))
    assert "| Germany, home-loan rate (%) |" in text and f"| Germany, {city}, home price |" in text


def test_a_new_month_with_the_same_value_is_listed(tmp_path, committed_public):
    def change(d):
        rate = _country(d, "USA")["rate"]
        rate["period"] = _month(rate["period"], 1)
    rows = []
    changes, flags = _review(tmp_path, committed_public, change, names=TOOLS, rows=rows)
    assert not flags and any(line.startswith("United States, home-loan rate (%):") for line in changes)
    assert "| United States, home-loan rate (%) |" in "\n".join(refresh.table(rows))


@pytest.mark.parametrize("months_later", [0, 1])
def test_a_rate_is_limited_in_points_not_in_percent(tmp_path, committed_public, months_later):
    def change(d):
        c = _country(d)
        c["rate"].update(value=c["rate"]["value"] + 1.6, period=_month(c["rate"]["period"], months_later))
    assert any("more than 1.5 points" in f for f in _review(tmp_path, committed_public, change, names=TOOLS)[1])


def test_a_city_price_revised_for_the_same_period_needs_review(tmp_path, committed_public):
    def change(d):
        _country(d)["cities"][0]["value"] *= 1.2
    assert any("more than 15%" in f for f in _review(tmp_path, committed_public, change, names=TOOLS)[1])


def test_a_new_period_far_from_the_last_needs_review(tmp_path, committed_public):
    def change(d):
        city = _country(d)["cities"][0]
        city.update(value=city["value"] * 1.3, period=f"{int(city['period'][:4]) + 1}-Q1")
    assert any("more than 25%" in f for f in _review(tmp_path, committed_public, change, names=TOOLS)[1])


def test_vanishing_countries_cities_and_rents_are_each_named_once(tmp_path, committed_public):
    gone_city = _country(committed_public)["cities"][0]["name"]
    rent_city = _country(committed_public)["cities"][1]["name"]

    def change(d):
        d["home-affordability"]["countries"] = [c for c in d["home-affordability"]["countries"] if c["iso3"] != "IND"]
        _country(d)["cities"].pop(0)
        del _country(d)["cities"][0]["rent"]
    flags = _review(tmp_path, committed_public, change, names=TOOLS)[1]
    assert "India: disappeared" in flags
    assert f"Germany, {gone_city}: disappeared" in flags
    assert any(f.startswith(f"Germany, {rent_city}, rent: disappeared") for f in flags)
    assert len(flags) == 3, flags


def test_periods_going_backwards_need_review(tmp_path, committed_public):
    def change(d):
        rate = _country(d)["rate"]
        rate["period"] = _month(rate["period"], -1)
        _country(d)["cities"][0]["rent"]["period_label"] = "2019"
    flags = _review(tmp_path, committed_public, change, names=TOOLS)[1]
    assert sum("period went back" in f for f in flags) == 2


def test_price_checks_are_reviewed_too(tmp_path, committed_public):
    def change(d):
        d["price-checks"]["countries"].pop()
        d["price-checks"]["countries"][0]["pay_check"]["real_pay_index"] += 40
    flags = _review(tmp_path, committed_public, change, names=TOOLS)[1]
    assert any(f.endswith(": disappeared") for f in flags)
    assert any("second official count of pay" in f for f in flags)


def test_a_missing_public_file_is_flagged(tmp_path, committed_public):
    _write(tmp_path / "a", _subset(committed_public, TOOLS))
    (tmp_path / "b").mkdir()
    flags = refresh.review(tmp_path / "a", tmp_path / "b")[1]
    assert "home-affordability: file missing after the rebuild" in flags
    assert "price-checks: file missing after the rebuild" in flags


@pytest.mark.parametrize("label, expected", [
    ("2025", (2025, 12)), ("2026-10", (2026, 10)), ("2026-Q3", (2026, 9)), ("2026-27", (2027, 3)),
    ("October 2026", (2026, 10)), ("April to June 2026", (2026, 6)), ("", None),
])
def test_every_period_shape_is_ordered(label, expected):
    assert refresh.when(label) == expected


def test_the_table_is_capped_and_puts_headlines_first():
    rows = []
    for i in range(refresh.MAX_ROWS + 5):
        refresh.row(rows, refresh.PAST, f"past {i}", 100, 101 + i, "2020")
    refresh.row(rows, refresh.HEADLINE, "headline", 100, 101, "2025")
    out = refresh.table(rows)
    assert out[2].startswith("| headline |")
    assert out[3].startswith(f"| past {refresh.MAX_ROWS + 4} |")  # then the largest move
    assert out[-1] == "And 6 smaller changes."


def test_every_kind_of_fallback_in_the_build_log_is_named():
    log = "\n".join([
        "warning: swiss_prices: OCSTAT answered with a news page",
        "warning: reused last-good clean tables for jobless, neet",
        "warning: reused last-good home_prices for CHE",
        "warning: comparable_step3_paid: BIS 503; using last-good /repo/data/clean/comparable_step3_paid.csv",
        "warning: built with saved copies for bls_cpi_2017_2026.json, census_hvs_histtab11.xlsx",
        'warning: {"fallback_warnings": [{"source": "swiss_prices", "reason": "not a zip file", "fallback": '
        '"data/clean", "tables": []}]}',
    ]) + "\n"
    found = refresh.fallbacks(log)
    assert set(found) == {"jobless", "neet", "home_prices CHE", "comparable_step3_paid", "bls_cpi_2017_2026.json",
                          "census_hvs_histtab11.xlsx", "swiss_prices"}
    assert found["swiss_prices"] == "not a zip file"
    assert "BIS 503" in found["comparable_step3_paid"]
    assert set(refresh.stale_sources(log)) == set(found)


@pytest.mark.parametrize("source,column,cut", [("oecd_cpi_monthly_c1999.csv", "TIME_PERIOD", "2026-08"),
                                               ("bis_ws_spp.csv", "TIME_PERIOD", "2026-Q2")])
def test_a_source_that_answers_with_fewer_periods_is_held(built, tmp_path, source, column, cut):
    """The newest months gone: every year is still there, so only how far each figure reaches can show it."""
    raw = tmp_path / "raw"
    raw.mkdir()
    for p in FIXTURES.iterdir():
        if p.name != source:
            (raw / p.name).symlink_to(p)
    reader = csv.DictReader(io.StringIO((FIXTURES / source).read_text(encoding="utf-8-sig")))
    rows = [r for r in reader if r[column] < cut]
    with open(raw / source, "w", newline="") as f:
        writer = csv.DictWriter(f, reader.fieldnames, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    clean, public = tmp_path / "clean", tmp_path / "public"
    shutil.copytree(built[0], clean)
    build.build(raw_dir=raw, clean_dir=clean, public_dir=public, offline=True, built=BUILT, only=("step3_paid",))
    flags = refresh.review(built[1], public)[1]
    assert any("stop earlier than before" in f for f in flags), flags

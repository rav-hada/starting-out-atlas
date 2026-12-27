"""The same inputs give the same bytes, every table has one row per key, and a data run leaves MEMORY.md alone."""
import json
import shutil
from collections import Counter

import pytest

from pipeline import build
from pipeline.config import CLEAN, ROOT

from .conftest import BUILT, FIXTURES

# clean table -> the columns that identify one row
KEYS = {
    **{f"comparable_{s}": ("iso3", "year", "measure") for s in ("step1_job", "step2_real_job", "step3_paid", "step4_life")},
    **{t: ("iso3", "year") for t in ("cpi", "jobless", "neet", "pay", "long_jobless")},
    **{t: ("year",) for t in ("grad_wages_us", "rent_share_us", "us_cpi")},
    "grads_us_monthly": ("date",), "rent": ("iso3", "date", "measure"),
    "living_with_parents": ("iso3", "year", "age"), "overqualification_ca": ("iso3", "census_year", "age"),
    "home_places": ("iso3", "city"), "home_prices": ("iso3", "city", "date"), "home_rents": ("iso3", "city", "date"),
    "home_rates": ("iso3", "date"), "home_rate_steps": ("iso3", "date", "loan_share"),
    "home_rules": ("iso3", "rule", "region"), "home_take_home": ("iso3", "region", "year", "gross"),
    "home_tax_bands": ("iso3", "kind", "region", "over"), "home_us_costs": ("iso3", "city"),
    "home_pay": ("iso3", "city", "date", "age"), "youth_pay_annual": ("iso3", "year", "age"),
    "mortgage_rates": ("iso3", "date"), "savings_returns": ("iso3", "kind"), "home_cities": ("iso3", "city"),
    "india_stamp_duty": ("iso3", "state", "kind", "over"),
    "inflation_counts": ("iso3", "side", "label"), "inflation_methods": ("iso3",), "pay_checks": ("iso3",),
}


def test_every_clean_table_has_a_declared_key_and_no_duplicates(committed_clean):
    assert {p.stem for p in CLEAN.glob("*.csv")} == set(KEYS)
    dupes = {
        table: twice[:5]
        for table, cols in KEYS.items()
        if (twice := [k for k, n in Counter(tuple(r[c] for c in cols) for r in committed_clean[table]).items() if n > 1])
    }
    assert not dupes, dupes


def test_a_second_build_on_another_day_changes_no_byte(built, tmp_path):
    clean, public = tmp_path / "clean", tmp_path / "public"
    shutil.copytree(built[0], clean)
    shutil.copytree(built[1], public)

    def bytes_now():
        return {p.name: p.read_bytes() for p in [*clean.iterdir(), *public.iterdir()]}

    first = bytes_now()
    docs = build.build(raw_dir=FIXTURES, clean_dir=clean, public_dir=public, offline=True, built="2031-01-08")
    assert bytes_now() == first
    assert {d["meta"]["built"] for d in docs.values()} == {BUILT}


def test_the_build_date_moves_when_the_data_does(tmp_path):
    path = tmp_path / "a.json"
    build.write_public(path, {"meta": {"built": "2026-01-01"}, "value": 1})
    build.write_public(path, {"meta": {"built": "2026-02-01"}, "value": 1})
    assert json.loads(path.read_text())["meta"]["built"] == "2026-01-01"
    build.write_public(path, {"meta": {"built": "2026-03-01"}, "value": 2})
    assert json.loads(path.read_text())["meta"]["built"] == "2026-03-01"


def test_a_refresh_tells_the_build_to_leave_the_memory_file_alone(monkeypatch, tmp_path):
    monkeypatch.delenv("MEMORY_DREAM_BIN", raising=False)
    monkeypatch.setattr(build.subprocess, "run", lambda *a, **k: pytest.fail("the memory tool was started"))
    had_memory = (ROOT / "MEMORY.md").exists()  # the public copy has no memory file
    build.dream_memory()
    assert (ROOT / "MEMORY.md").exists() == had_memory

"""The local refresh runner: periods, freshness verdicts, and the schedule file itself."""
import datetime as dt
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("auto_refresh", ROOT / "scripts" / "auto_refresh.py")
ar = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ar)


def test_period_end_reads_every_shape_in_the_tables():
    assert ar.period_end("2025") == dt.date(2025, 12, 31)
    assert ar.period_end("2026-11") == dt.date(2026, 11, 30)
    assert ar.period_end("2026-02-01") == dt.date(2026, 2, 28)
    assert ar.period_end("2026-Q3") == dt.date(2026, 9, 30)
    assert ar.period_end("2023-24") == dt.date(2024, 3, 31)
    assert ar.period_end("") is None


def test_schedule_file_is_complete():
    schedule = json.loads(ar.SCHEDULE.read_text())
    ids = [s["id"] for s in schedule["sources"]]
    assert len(ids) == len(set(ids))
    for s in schedule["sources"]:
        assert s["cadence"] in ar.CADENCE_WORDS, s["id"]
        assert s["fetch"] in {"api", "file", "page", "manual_file", "manual_code"}, s["id"]
        if s["fetch"] == "manual_file":
            assert "manual_glob" in s, s["id"]
        for w in s["watch"]:
            assert (ar.CLEAN / w["table"]).exists(), (s["id"], w["table"])
            assert w["time"] in (ar.CLEAN / w["table"]).read_text().splitlines()[0].split(","), (s["id"], w)


def test_every_watched_source_finds_its_rows():
    schedule = json.loads(ar.SCHEDULE.read_text())
    for s in schedule["sources"]:
        for w in s["watch"]:
            assert ar.latest_periods(w), (s["id"], w)


def test_today_most_sources_are_current_and_manual_files_exist():
    schedule = json.loads(ar.SCHEDULE.read_text())
    fresh = ar.check_freshness(schedule, dt.date(2026, 12, 24))
    assert not [f for f in fresh if f["status"] == "manual_missing"]
    assert sum(f["status"] == "current" for f in fresh) >= len(fresh) - 2


def test_a_late_source_is_called_overdue_and_a_manual_one_manual_due():
    schedule = {"sources": [
        {"id": "z", "name": "Census", "cadence": "monthly", "fetch": "file", "due_months": 6,
         "watch": [{"table": "rent.csv", "time": "date", "where": {"source": "census_hvs"}}]},
        {"id": "m", "name": "India's loan rate", "cadence": "monthly", "fetch": "manual_file",
         "manual_glob": "data/manual/rbi_lending_rates_*.xlsx", "due_months": 6,
         "watch": [{"table": "home_rates.csv", "time": "date", "where": {"source_id": "rbi_walr"}}]},
    ]}
    fresh = ar.check_freshness(schedule, dt.date(2027, 6, 1))
    assert [f["status"] for f in fresh] == ["overdue", "manual_due"]
    fresh = ar.check_freshness(schedule, dt.date(2026, 12, 24))
    assert [f["status"] for f in fresh] == ["current", "current"]



def test_a_hand_copied_quarter_is_flagged_two_months_after_the_next_one_is_due():
    """September 2026 is on file; December's figure is due in mid-February 2027, so April is the time to say so."""
    listed = json.loads(ar.SCHEDULE.read_text())["sources"]
    schedule = {"sources": [s for s in listed if s["id"] in ("mospi_plfs", "pboc_mpr")]}
    before = ar.check_freshness(schedule, dt.date(2027, 3, 1))
    assert [f["status"] for f in before] == ["current", "current"]
    after = ar.check_freshness(schedule, dt.date(2027, 4, 30))
    assert [f["status"] for f in after] == ["manual_due", "manual_due"]


def test_hand_entered_rules_are_due_after_their_yearly_change():
    schedule = {"sources": [{"id": "r", "name": "Rules", "cadence": "annual", "fetch": "manual_code", "watch": [],
                             "yearly": 4, "checked": "2026-12-26"}]}
    assert ar.check_freshness(schedule, dt.date(2027, 3, 31))[0]["status"] == "current"
    due = ar.check_freshness(schedule, dt.date(2027, 4, 1))[0]
    assert (due["status"], due["rules"]) == ("manual_due", True)

"""India's hand-downloaded unit-level files (tested with SYNTHETIC records) and the contract for absent files."""
import json

import pytest

from pipeline import adapters
from pipeline.adapters import microdata
from pipeline.cache import Cache
from pipeline.sources import microdata_in as micro

from . import synthetic_microdata as synthetic


@pytest.fixture
def data(tmp_path, monkeypatch):
    monkeypatch.setenv(micro.ENV, str(tmp_path / "micro"))
    return tmp_path / "micro"


def _run(tmp_path):
    cache = Cache(tmp_path / "raw", offline=True)
    return adapters.run(microdata.ADAPTERS, cache, tmp_path / "clean"), cache


def _save(tmp_path, tables):
    from pipeline import build

    (tmp_path / "clean").mkdir(exist_ok=True)
    for name, rows in tables.items():
        if rows:
            build.write_csv(tmp_path / "clean" / f"{name}.csv", rows)


def test_without_files_nothing_is_added_nothing_warns_and_the_manifest_says_waiting(tmp_path, data, capsys):
    tables, cache = _run(tmp_path)
    assert all(rows == [] for rows in tables.values()) and not cache.warnings
    assert capsys.readouterr().err == ""
    doc = adapters.manifest(microdata.ADAPTERS, tables)
    assert {e["status"] for e in doc["adapters"]} == {"waiting for files"}
    assert doc == adapters.manifest(microdata.ADAPTERS, tables)


def test_medians_are_weighted_and_small_groups_are_left_out(tmp_path, data):
    synthetic.folder(data)
    tables, cache = _run(tmp_path)
    assert not cache.warnings
    pay = {(r["date"], r["city"]): r for r in tables["home_pay"]}
    assert set(pay) == {("2024", ""), ("2025", "")}
    # 310 earners aged 25 to 34, salaried, with pay: 120 rural below, then 190 urban; the middle two are both urban.
    assert pay["2024", ""]["value"] == 23_450 * 12
    regions = {(r["date"], r["region"], r["area"]): r for r in tables["home_pay_region"]}
    assert regions["2025", "Maharashtra", "urban"]["sample"] == 150
    assert regions["2025", "Maharashtra", "urban"]["value"] == 27_450 * 12
    assert ("2025", "Delhi", "urban") not in regions  # 40 answers
    rents = {r["region"]: r for r in tables["home_rents_region"]}
    assert rents[""]["value"] == rents["Maharashtra"]["value"] == 5_595 and rents[""]["sample"] == 120


def test_absent_files_keep_the_rows_and_the_same_manifest(tmp_path, data, capsys, monkeypatch):
    synthetic.folder(data)
    tables, _ = _run(tmp_path)
    _save(tmp_path, tables)
    with_files = adapters.manifest(microdata.ADAPTERS, tables)
    monkeypatch.setenv(micro.ENV, str(tmp_path / "nothing-here"))
    kept, cache = _run(tmp_path)
    assert not cache.warnings and capsys.readouterr().err == ""
    assert adapters.manifest(microdata.ADAPTERS, kept) == with_files


def test_one_year_on_hand_keeps_the_other_years_rows(tmp_path, data):
    synthetic.folder(data)
    _save(tmp_path, _run(tmp_path)[0])
    (data / "calendar 2024" / "CPERV1.TXT").unlink()
    tables, cache = _run(tmp_path)
    assert {r["date"] for r in tables["home_pay"]} == {"2024", "2025"} and not cache.warnings


@pytest.mark.parametrize("damage, why", [
    (lambda lines: lines[:5] + [lines[5][:-3]] + lines[6:], "record 6 does not fit"),
    (lambda lines: lines[:5], "no group reaches"),
])
def test_a_damaged_or_partial_file_keeps_the_last_rows_and_says_why(tmp_path, data, damage, why):
    synthetic.folder(data, years=("2024",), rents=False)
    _save(tmp_path, _run(tmp_path)[0])
    path = data / "calendar 2024" / "CPERV1.TXT"
    synthetic.write(path, damage(path.read_bytes().split(b"\r\n")[:-1]))
    tables, cache = _run(tmp_path)
    assert any(why in w["reason"] for w in cache.warnings) and tables["home_pay"]


def test_an_unknown_layout_is_rejected_in_one_sentence(tmp_path):
    path = tmp_path / "CHHV1.TXT"
    path.write_bytes(b"1" * 129 + b"\n")
    with pytest.raises(micro.UnknownLayout, match="is not a file this pipeline knows"):
        micro.identify(path)


def test_the_redesign_is_an_unspliced_break():
    assert {b.period for a in microdata.ADAPTERS for b in a.breaks if not b.spliced} == {"2025"}


def test_weighted_median():
    assert micro.weighted_median([(1, 1), (2, 1), (3, 1), (4, 1)]) == 2.5
    assert micro.weighted_median([(1, 10), (2, 1), (3, 1)]) == 1


def test_the_summary_file_stands_in_for_the_survey_files_and_holds_no_records(tmp_path, data, monkeypatch):
    monkeypatch.setenv(micro.SUMMARY_ENV, str(tmp_path / "summary"))
    synthetic.folder(data)
    from_files, _ = _run(tmp_path)
    written = micro.write_summaries()
    assert [p.name for p in written] == ["plfs_2024-1.json", "plfs_2025-1.json", "hces_2023-1.json"]
    assert set(json.loads(written[0].read_text())) == {"survey", "script_version", "files", "rows"}
    monkeypatch.setenv(micro.ENV, str(tmp_path / "nothing-here"))
    (tmp_path / "clean2").mkdir()
    tables, cache = _run(tmp_path / "clean2")
    assert not cache.warnings and tables == from_files

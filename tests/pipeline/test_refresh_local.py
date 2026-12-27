"""The local command for hand-saved files: recognised by content, refused in one sentence, nothing changes unless
everything passes. India records are SYNTHETIC and stay in temporary folders."""
import importlib.util
import json
import shutil
import sys

import pytest

from pipeline.config import MANUAL, ROOT

from . import synthetic_microdata as synthetic

sys.path.insert(0, str(ROOT / "scripts"))
spec = importlib.util.spec_from_file_location("refresh_local", ROOT / "scripts" / "refresh_local.py")
rl = importlib.util.module_from_spec(spec)
sys.modules["refresh_local"] = rl
spec.loader.exec_module(rl)

BOOK = next(iter(sorted(MANUAL.glob("rbi_lending_rates_*.xlsx"))))


@pytest.fixture
def repo(tmp_path, monkeypatch):
    root = tmp_path / "project"
    for path, text in {"data/clean/a.csv": "iso3,date,source_id\nIND,2026-10,x\n", "public/data/.keep": "",
                       "schemas/.keep": ""}.items():
        (root / path).parent.mkdir(parents=True, exist_ok=True)
        (root / path).write_text(text)
    (root / "data" / "manual").mkdir()
    for name in [BOOK.name, "us_state_tax.json", "savings_assumptions.json"]:
        shutil.copy(MANUAL / name, root / "data" / "manual" / name)
    monkeypatch.setattr(rl, "ROOT", root)
    monkeypatch.setattr(rl.ar, "ROOT", root)
    monkeypatch.setattr(rl.ar, "OUT", root / "state" / "refresh")
    monkeypatch.setattr(rl.ar, "python_with_packages", lambda: sys.executable)
    monkeypatch.setenv("MOSPI_MICRODATA_DIR", str(root / "data" / "microdata"))
    return root


def _everything(root):
    return {p.relative_to(root).as_posix(): p.read_bytes() for p in sorted(root.rglob("*"))
            if p.is_file() and p.relative_to(root).parts[0] != "state"}


@pytest.mark.parametrize("name, body, why", [
    ("x.xlsx", BOOK.read_bytes()[:5000], "cut off"),
    ("x.pdf", b"%PDF-1.7 nothing here %%EOF", "not a China Monetary Policy Report"),
    ("x.json", b'{"rows": [', "not complete JSON"),
    ("x.json", b'{"hello": 1}', "not one of the hand-read files"),
    ("x.txt", b"some notes\n", "not one of the hand-saved files"),
    ("CPERV1.TXT", synthetic.person("2024", 100) + b"\r\n" + synthetic.person("2024", 100)[:-4] + b"\r\n",
     "record 2 does not fit"),
])
def test_a_wrong_or_damaged_file_is_refused_in_one_sentence_and_nothing_changes(repo, tmp_path, capsys, name, body, why):
    path = tmp_path / name
    path.write_bytes(body)
    before = _everything(repo)
    assert rl.main(["--add", str(path)]) == 2
    out = capsys.readouterr().out.strip().splitlines()
    assert len(out) == 1 and out[0].startswith("Refused: ") and why in out[0]
    assert _everything(repo) == before


def test_files_are_recognised_by_content_not_name(repo, tmp_path):
    book = tmp_path / "download (3).bin"
    shutil.copy(BOOK, book)
    found = rl.recognise(book)
    assert found.target == f"data/manual/{BOOK.name}" and rl.already_there(found)
    tax = tmp_path / "anything"
    shutil.copy(MANUAL / "us_state_tax.json", tax)
    assert rl.recognise(tax).target == "data/manual/us_state_tax.json"
    survey = synthetic.write(tmp_path / "whatever.dat", [synthetic.person("2025", 100)])
    assert rl.recognise(survey).target == "data/microdata/plfs_person_2025.txt"


def test_adding_what_is_already_there_changes_nothing_and_does_not_rebuild(repo, monkeypatch, capsys):
    monkeypatch.setattr(rl, "rebuild", lambda *a: pytest.fail("nothing to rebuild"))
    before = _everything(repo)
    assert rl.main(["--add", str(repo / "data" / "manual" / BOOK.name)]) == 0
    assert "already in place" in capsys.readouterr().out and _everything(repo) == before


@pytest.mark.parametrize("text, expected", [
    ("中国货币政策执行报告 2026年第四季度 ... 个人住房贷款加权平均利率 3.01 -0.04", ("2026-12", 3.01)),
    ("中国货币政策执行报告 2020年第一季度 个人住房贷款加权平均利率3.05%", ("2020-03", 3.05)),
    ("中国货币政策执行报告 2020年第一季度 个人住房贷款加权平均利率为5.60%", ("2020-03", 5.60)),
])
def test_the_report_quarter_and_rate_are_read_from_the_text(text, expected):
    assert rl.pboc_reading(text) == expected


def _rebuild_with(monkeypatch, csv_text, fail=None):
    def checks(work, py, found, survey):
        if fail:
            raise rl.Refused(fail)
        (work / "data" / "clean" / "a.csv").write_text(csv_text)
    monkeypatch.setattr(rl, "checks", checks)


def test_a_passing_run_installs_the_data_and_the_file_and_a_second_run_changes_nothing(repo, tmp_path, monkeypatch):
    _rebuild_with(monkeypatch, "iso3,date,source_id\nIND,2026-11,x\n")
    survey = synthetic.write(tmp_path / "CPERV1.TXT", [synthetic.person("2024", 100)])
    assert rl.main(["--add", str(survey)]) == 0
    assert "2026-11" in (repo / "data/clean/a.csv").read_text()
    assert (repo / "data/microdata/plfs_person_2024.txt").read_bytes() == survey.read_bytes()
    after = _everything(repo)
    assert rl.main(["--add", str(survey)]) == 0 and _everything(repo) == after


@pytest.mark.parametrize("csv_text, fail", [
    ("iso3,date,source_id\nIND,2026-11,x\n", "The invariants failed, so nothing was installed."),
    ("iso3,date,source_id\nIND,2026-08,x\n", None),  # saved downloads older than the project's figures
])
def test_a_failed_check_or_older_downloads_install_nothing(repo, tmp_path, monkeypatch, csv_text, fail):
    _rebuild_with(monkeypatch, csv_text, fail)
    survey = synthetic.write(tmp_path / "CPERV1.TXT", [synthetic.person("2024", 100)])
    before = _everything(repo)
    assert rl.main(["--add", str(survey)]) == 2
    assert _everything(repo) == before


def test_the_list_names_every_file_and_writes_nothing(repo, capsys):
    before = _everything(repo)
    assert rl.main(["--list", "--today", "2027-06-01"]) == 0
    out = capsys.readouterr().out
    for word in ("Reserve Bank", "Monetary Policy Report", "plfs 2024", "hces 2023",
                 "US state and city taxes", "[DUE]"):
        assert word in out, word
    assert _everything(repo) == before
    assert json.loads((repo / "data/manual/us_state_tax.json").read_text())["checked"]

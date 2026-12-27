"""The refresh runner: all or nothing, the outcome it reports, and the flags. Nothing here uses the network."""
import json

import pytest

from .test_auto_refresh import ar

OLD = json.dumps({"meta": {"built": "2026-12-01"}, "value": 1}, indent=1) + "\n"
SCHEDULE = {"sources": [{"id": "z", "name": "Zillow", "cadence": "monthly", "fetch": "file", "due_months": 3,
                         "watch": []}]}


def _tree(root):
    for path, text in {"data/clean/a.csv": "x\n1\n", "public/data/a.json": OLD, "schemas/a.schema.json": "{}\n",
                       "dist/index.html": "old page", "data/raw/big.zip": "raw"}.items():
        (root / path).parent.mkdir(parents=True, exist_ok=True)
        (root / path).write_text(text)
    (root / "data" / "refresh_schedule.json").write_text(json.dumps(SCHEDULE))


def _bytes(root):
    return {p.relative_to(root).as_posix(): p.read_bytes() for p in sorted(root.rglob("*"))
            if p.is_file() and p.relative_to(root).parts[0] != "state"}


@pytest.fixture
def repo(tmp_path, monkeypatch):
    _tree(tmp_path)
    monkeypatch.setattr(ar, "ROOT", tmp_path)
    monkeypatch.setattr(ar, "OUT", tmp_path / "state" / "refresh")
    monkeypatch.setattr(ar, "SCHEDULE", tmp_path / "data" / "refresh_schedule.json")
    monkeypatch.setattr(ar, "python_with_packages", lambda: "python")
    for name in ("GITHUB_OUTPUT", "GITHUB_STEP_SUMMARY", "GITHUB_RUN_ID", "GITHUB_ACTIONS"):
        monkeypatch.delenv(name, raising=False)
    return tmp_path


class Fake:
    """Stands in for every step. `rebuild` writes what a build would; `fail` names a step that exits 1."""

    def __init__(self, root, rebuild=None, flags=(), repeated=(), fail=None, boom=None, failed=None):
        self.root, self.rebuild, self.flags, self.repeated = root, rebuild, list(flags), list(repeated)
        self.fail, self.boom, self.calls, self.failed = fail, boom, [], failed or {}

    def __call__(self, cmd, log, env=None):
        text = " ".join(map(str, cmd))
        self.calls.append((text, dict(env or {})))
        with open(log, "a") as f:
            f.write(f"$ {text}\n")
        if "pipeline/build.py" in text:
            if self.rebuild:
                self.rebuild(self.root)
        if "pipeline/refresh.py" in text:
            if self.fail and self.fail in text:
                return 1
            out = cmd[cmd.index("--json") + 1]
            with open(out, "w") as f:
                json.dump({"changes": [], "flags": self.flags, "repeated": self.repeated, "table": [], "failed": self.failed, "notes": []}, f)
            return 3 if self.flags else 0
        if text.endswith("run build"):
            (self.root / "dist/index.html").write_text("new page")
            (self.root / "dist/new.html").write_text("new")
        if self.fail and self.fail in text:
            if self.boom:
                raise self.boom
            return 1
        return 0


def _new_figures(root):
    (root / "data/clean/a.csv").write_text("x\n2\n")
    (root / "data/clean/b.csv").write_text("x\n3\n")
    (root / "public/data/a.json").write_text(OLD.replace('"value": 1', '"value": 2'))


def _main(*args):
    return ar.main([*args, "--today", "2026-12-25"])


def _latest(root):
    return json.loads((root / "state/refresh/latest.json").read_text())


def test_updated_keeps_the_new_files_and_tells_the_workflow(repo, monkeypatch, tmp_path_factory):
    monkeypatch.setattr(ar, "run", Fake(repo, _new_figures))
    out = tmp_path_factory.mktemp("gh")
    monkeypatch.setenv("GITHUB_OUTPUT", str(out / "output"))
    monkeypatch.setenv("GITHUB_STEP_SUMMARY", str(out / "summary"))
    monkeypatch.setenv("GITHUB_RUN_ID", "7")
    monkeypatch.setenv("GITHUB_SERVER_URL", "https://github.com")
    monkeypatch.setenv("GITHUB_REPOSITORY", "o/r")
    assert _main("--summary-out", str(out / "body.md")) == 0
    assert (repo / "data/clean/b.csv").exists() and (repo / "dist/new.html").exists()
    assert (out / "output").read_text() == "outcome=updated\nattention=false\n"
    body = (out / "body.md").read_text()
    assert "### What changed" in body and "data tests (pytest): passed" in body
    assert "https://github.com/o/r/actions/runs/7" in body
    assert body.strip() in (out / "summary").read_text()
    assert _latest(repo)["outcome"] == "updated"
    assert not list((repo / "state/refresh/runs").glob("*/snapshot"))


def test_flags_hold_the_new_figures_for_a_person(repo, monkeypatch):
    monkeypatch.setattr(ar, "run", Fake(repo, _new_figures, flags=["a city vanished"]))
    assert _main() == 2
    assert _latest(repo)["outcome"] == "held" and (repo / "data/clean/b.csv").exists()
    assert "a city vanished" in (repo / "state/refresh/latest.md").read_text()


def test_a_rebuild_that_changes_nothing_is_no_change(repo, monkeypatch):
    before = _bytes(repo / "public")
    monkeypatch.setattr(ar, "run", Fake(repo))
    assert _main() == 0
    assert _latest(repo)["outcome"] == "no_change" and _bytes(repo / "public") == before


@pytest.mark.parametrize("gate", ["pipeline/build.py", "pipeline/refresh.py", "-m pytest", "vitest run",
                                  "astro check", "run build", "playwright test"])
def test_any_failed_step_puts_everything_back_even_in_a_dirty_tree(repo, monkeypatch, gate):
    (repo / "data/clean/a.csv").write_text("an edit not committed\n")
    before = _bytes(repo)
    fake = Fake(repo, _new_figures, fail=gate)
    monkeypatch.setattr(ar, "run", fake)
    assert _main() == 2
    assert _bytes(repo) == before
    assert _latest(repo)["outcome"] == "failed"
    assert "Every data file and dist/ are as they were" in (repo / "state/refresh/latest.md").read_text()


def test_the_site_is_built_only_after_the_data_tests_pass(repo, monkeypatch):
    fake = Fake(repo, _new_figures, fail="-m pytest")
    monkeypatch.setattr(ar, "run", fake)
    _main()
    assert not any("run build" in c for c, _ in fake.calls)


@pytest.mark.parametrize("boom, code", [(KeyboardInterrupt(), 130), (ValueError("broken"), 1)])
def test_ctrl_c_and_a_crash_also_put_everything_back(repo, monkeypatch, boom, code):
    before = _bytes(repo)
    monkeypatch.setattr(ar, "run", Fake(repo, _new_figures, fail="run build", boom=boom))
    assert _main() == code
    assert _bytes(repo) == before and _latest(repo)["outcome"] == "failed"


def test_a_folder_that_did_not_exist_is_removed_again(repo, monkeypatch):
    (repo / "dist/index.html").unlink()
    (repo / "dist").rmdir()
    monkeypatch.setattr(ar, "run", lambda cmd, log, env=None: _build_then_fail(repo, cmd, log))
    _main()
    assert not (repo / "dist").exists()


def _build_then_fail(repo, cmd, log):
    (repo / "dist").mkdir(exist_ok=True)
    (repo / "dist/x").write_text("x")
    return 1


def test_one_failed_source_is_named_with_its_reason_and_exits_non_zero(repo, monkeypatch, tmp_path_factory):
    output = tmp_path_factory.mktemp("gh") / "output"
    monkeypatch.setenv("GITHUB_OUTPUT", str(output))
    monkeypatch.setattr(ar, "run", Fake(repo, _new_figures, failed={"z": "HTTP Error 503: Service Unavailable"}))
    assert _main() == 2
    assert output.read_text() == "outcome=updated\nattention=true\n"
    assert "- Zillow (z): HTTP Error 503: Service Unavailable" in (repo / "state/refresh/latest.md").read_text()


def test_a_second_build_with_other_bytes_fails_and_changes_nothing(repo, monkeypatch):
    counter = []

    def drifting(root):
        counter.append(1)
        (root / "data/clean/a.csv").write_text(f"x\n{len(counter)}\n")
    before = _bytes(repo)
    monkeypatch.setattr(ar, "run", Fake(repo, drifting))
    assert _main() == 2 and _bytes(repo) == before
    assert "did not give the same bytes" in _latest(repo)["refresh"]["error"]

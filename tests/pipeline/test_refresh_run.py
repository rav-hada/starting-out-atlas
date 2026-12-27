"""The refresh runner: all or nothing, the outcome it reports, and the flags. Nothing here uses the network."""
import json
import os
import shutil
import signal
import sys
import threading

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


def test_a_real_sigterm_stops_the_running_step_before_files_are_put_back(repo, monkeypatch):
    import time

    real = ar.run
    slow = [sys.executable, "-c", "import pathlib, time; pathlib.Path('data/clean/half.csv').write_text('x'); time.sleep(60)"]
    monkeypatch.setattr(ar, "run", lambda cmd, log, env=None: real(slow, log, env))
    stop = threading.Event()

    def trigger():
        marker = repo / "data/clean/half.csv"
        deadline = time.monotonic() + 5.0
        while not stop.is_set() and not marker.exists() and time.monotonic() < deadline:
            time.sleep(0.02)
        if not stop.is_set():
            os.kill(os.getpid(), signal.SIGTERM)

    before = _bytes(repo)
    handler = signal.getsignal(signal.SIGTERM)
    watcher = threading.Thread(target=trigger, daemon=True)
    watcher.start()
    try:
        assert _main() == 130
    finally:
        stop.set()
        watcher.join(timeout=1)
    assert _bytes(repo) == before and signal.getsignal(signal.SIGTERM) is handler


def test_discard_raw_uses_a_temporary_folder_and_never_touches_data_raw(repo, monkeypatch):
    fake = Fake(repo)
    monkeypatch.setattr(ar, "run", fake)
    assert _main("--discard-raw") == 0
    raw = fake.calls[0][1]["RAW_DIR"]
    assert not str(raw).startswith(str(repo)) and not os.path.exists(raw)
    assert (repo / "data/raw/big.zip").read_text() == "raw"


def test_offline_neither_downloads_nor_counts_failed_runs(repo, monkeypatch):
    fake = Fake(repo)
    monkeypatch.setattr(ar, "run", fake)
    _main("--offline")
    assert "--offline" in fake.calls[0][0] and "--stale-state" not in fake.calls[1][0]
    with pytest.raises(SystemExit):
        _main("--offline", "--discard-raw")


def test_a_source_failing_run_after_run_asks_for_attention_without_new_data(repo, monkeypatch, tmp_path_factory):
    output = tmp_path_factory.mktemp("gh") / "output"
    monkeypatch.setenv("GITHUB_OUTPUT", str(output))
    monkeypatch.setattr(ar, "run", Fake(repo, flags=["swiss_prices: not refreshed 3 runs in a row"],
                                        repeated=["swiss_prices: not refreshed 3 runs in a row"]))
    assert _main() == 2
    assert output.read_text() == "outcome=no_change\nattention=true\n"


def test_one_failed_source_is_named_with_its_reason_and_exits_non_zero(repo, monkeypatch, tmp_path_factory):
    output = tmp_path_factory.mktemp("gh") / "output"
    monkeypatch.setenv("GITHUB_OUTPUT", str(output))
    monkeypatch.setattr(ar, "run", Fake(repo, _new_figures, failed={"z": "HTTP Error 503: Service Unavailable"}))
    assert _main() == 2
    assert output.read_text() == "outcome=updated\nattention=true\n"
    assert "- Zillow (z): HTTP Error 503: Service Unavailable" in (repo / "state/refresh/latest.md").read_text()


def test_browser_gate_has_its_own_port_and_never_reuses_a_preview():
    name, cmd, env = ar.gate_commands("python", skip_browser=False)[-1]
    assert cmd[-2:] == ["playwright", "test"] and env["CI"] == "1" and int(env["PORT"]) > 1024
    assert [g[0] for g in ar.gate_commands("python", skip_browser=True)] == [
        "data tests (pytest)", "data truth (verify:data)", "site tests (vitest)", "type check (astro check)", "site build"]


def test_dry_run_prints_the_plan_runs_nothing_and_writes_nothing(repo, monkeypatch, capsys):
    before = _bytes(repo)

    def never(*a, **k):
        raise AssertionError("a dry run started a step")
    monkeypatch.setattr(ar, "run", never)
    monkeypatch.setattr(ar.subprocess, "Popen", never)
    assert _main("--dry-run") == 0
    out = capsys.readouterr().out
    assert "z: monthly, automatic" in out and "browser checks (Playwright" in out
    assert _bytes(repo) == before and not (repo / "state").exists()


def test_no_python_with_the_packages_says_to_run_setup(monkeypatch):
    monkeypatch.setattr(ar.subprocess, "run", lambda *a, **k: ar.subprocess.CompletedProcess(a, 1))
    with pytest.raises(ar.StepFailed, match="npm run setup"):
        ar.python_with_packages()


def test_restore_copes_with_a_file_and_a_folder_swapping_places(repo, tmp_path_factory):
    (repo / "public/data/was_folder").mkdir(parents=True, exist_ok=True)
    (repo / "public/data/was_folder/a").write_text("a")
    (repo / "public/data/was_file").write_text("f")
    snapshot = tmp_path_factory.mktemp("snapshot")
    ar.save_snapshot(snapshot)
    before = _tree(repo / "public")
    shutil.rmtree(repo / "public/data/was_folder")
    (repo / "public/data/was_folder").write_text("now a file")
    (repo / "public/data/was_file").unlink()
    (repo / "public/data/was_file").mkdir()
    (repo / "public/data/was_file/b").write_text("b")
    ar.restore(snapshot)
    assert _tree(repo / "public") == before


def test_two_runs_in_one_second_get_their_own_folders(repo, monkeypatch):
    monkeypatch.setattr(ar, "run", Fake(repo))
    _main()
    _main()
    assert len(list((repo / "state/refresh/runs").iterdir())) == 2


def test_only_old_run_folders_this_script_named_are_pruned(repo):
    runs = repo / "state/refresh/runs"
    ours = [f"20260101-0000{i:02d}-000000" for i in range(33)]
    others = ["20250101-000000-keep-me", "notes", "2025"]
    for name in [*ours, *others]:
        (runs / name).mkdir(parents=True)
    ar.prune_runs()
    assert sorted(p.name for p in runs.iterdir()) == sorted([*ours[3:], *others])


@pytest.mark.parametrize("flag", ["--check", "--scheduled"])
def test_a_recovery_is_recorded_even_when_nothing_is_rebuilt(repo, monkeypatch, flag):
    monkeypatch.setattr(ar, "recover", lambda: "The last good data was put back.")
    monkeypatch.setattr(ar, "check_freshness", lambda *a: [])
    _main(flag)
    assert "The last good data was put back." in (repo / "state/refresh/latest.md").read_text()
    last = (repo / "state/refresh/history.jsonl").read_text().splitlines()[-1]
    assert json.loads(last)["recovered"] == "The last good data was put back."


def test_data_only_runs_both_builds_and_the_manifest_check_but_no_other_gate(repo, monkeypatch):
    fake = Fake(repo, _new_figures)
    monkeypatch.setattr(ar, "run", fake)
    assert _main("--data-only") == 0 and _latest(repo)["outcome"] == "updated"
    commands = [c for c, _ in fake.calls]
    assert [c.split("pipeline/build.py")[1] for c in commands if "pipeline/build.py" in c] == ["", " --offline", " --verify"]
    assert not [c for c in commands if "-m pytest" in c or "vitest run" in c or "playwright test" in c]


def test_a_second_build_with_other_bytes_fails_and_changes_nothing(repo, monkeypatch):
    counter = []

    def drifting(root):
        counter.append(1)
        (root / "data/clean/a.csv").write_text(f"x\n{len(counter)}\n")
    before = _bytes(repo)
    monkeypatch.setattr(ar, "run", Fake(repo, drifting))
    assert _main() == 2 and _bytes(repo) == before
    assert "did not give the same bytes" in _latest(repo)["refresh"]["error"]

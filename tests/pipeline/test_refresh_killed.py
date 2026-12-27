"""A run killed outright (kill -9) at several points: the next run puts the last good set back first. And two
runs cannot overlap. The runner is the real one, in a throwaway copy with a stand-in build."""
import hashlib
import os
import shutil
import signal
import subprocess
import sys
import time

import pytest

from pipeline.config import ROOT

STAND_IN = '''
import os, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from pipeline.config import write_text
point = os.environ.get("KILL_AT")
def here(name):
    if point == name:
        Path("state/at").write_text(str(os.getpid()))
        time.sleep(120)
Path("state").mkdir(exist_ok=True)
here("before-any-write")
write_text(Path("data/clean/a.csv"), "x\\\\n2\\\\n")
here("after-one-table")
with open("data/clean/b.csv", "w") as f:  # a file cut off in the middle
    f.write("x\\\\n")
    f.flush()
    here("half-a-file")
write_text(Path("public/data/a.json"), '{"meta": {"built": "2027-01-08"}, "value": 2}')
Path("schemas/a.schema.json").unlink()
here("all-written")
raise SystemExit(1)
'''
POINTS = ["before-any-write", "after-one-table", "half-a-file", "all-written"]


@pytest.fixture
def repo(tmp_path):
    for path, text in {"data/clean/a.csv": "x\n1\n", "data/clean/b.csv": "x\n1\n", "schemas/a.schema.json": "{}\n",
                       "public/data/a.json": '{"meta": {"built": "2026-12-01"}, "value": 1}', "dist/index.html": "old",
                       "data/refresh_schedule.json": '{"sources": []}', "pipeline/__init__.py": "",
                       "pipeline/build.py": STAND_IN}.items():
        (tmp_path / path).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / path).write_text(text)
    (tmp_path / "scripts").mkdir()
    shutil.copy(ROOT / "scripts" / "auto_refresh.py", tmp_path / "scripts")
    shutil.copy(ROOT / "pipeline" / "config.py", tmp_path / "pipeline")
    return tmp_path


def hashes(root):
    return {p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for folder in ("data", "public", "schemas", "dist") for p in (root / folder).rglob("*") if p.is_file()}


def env(**extra):
    return {**{k: v for k, v in os.environ.items() if not k.startswith("GITHUB_")}, **extra}


def start(repo, point):
    runner = subprocess.Popen([sys.executable, "scripts/auto_refresh.py", "--offline"], cwd=repo,
                              env=env(KILL_AT=point), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    at = repo / "state" / "at"
    for _ in range(3000):
        if at.exists() and at.read_text():
            return runner, int(at.read_text())
        time.sleep(0.01)
    runner.kill()
    raise AssertionError("the stand-in build never got there")


def check(repo):
    return subprocess.run([sys.executable, "scripts/auto_refresh.py", "--check"], cwd=repo, env=env(),
                          capture_output=True, text=True)


def wait_gone(pid):
    for _ in range(1000):
        try:
            os.kill(pid, 0)
        except ProcessLookupError:
            return
        time.sleep(0.01)


@pytest.mark.parametrize("point", POINTS)
def test_kill_minus_nine_then_the_next_run_restores_the_last_good_set(repo, point):
    before = hashes(repo)
    runner, child = start(repo, point)
    runner.kill()
    runner.wait()
    os.killpg(child, signal.SIGKILL)  # as a power cut would: the whole run is gone
    wait_gone(child)
    if point != "before-any-write":
        assert hashes(repo) != before
    assert (repo / "state/refresh/in_progress.json").exists()
    done = check(repo)
    assert done.returncode == 0, done.stdout + done.stderr
    assert "stopped before it finished" in done.stderr
    assert hashes(repo) == before
    assert not (repo / "state/refresh/in_progress.json").exists()


def test_a_second_run_cannot_start_while_one_or_a_step_of_it_is_alive(repo):
    runner, child = start(repo, "after-one-table")
    try:
        second = check(repo)
        assert second.returncode == 2 and "Another refresh is running" in second.stderr
        runner.kill()
        runner.wait()
        assert "Another refresh is running" in check(repo).stderr  # its step is still writing
    finally:
        os.killpg(child, signal.SIGKILL)
        runner.kill()
    wait_gone(child)
    assert check(repo).returncode == 0  # the lock of a dead process is gone by itself

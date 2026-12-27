#!/usr/bin/env python3
"""Keep the data current: one program, no keys needed, no AI model anywhere in it.

  npm run refresh-data                 download every source, rebuild, review, run every gate
  npm run refresh-data -- --dry-run    print the plan; no network, writes nothing
  npm run refresh:offline              the same as refresh-data, from the saved downloads only
  npm run refresh:check                how fresh every source is; no network, no rebuild

Every run builds the data twice (the second time from the downloads alone) and stops unless both give the same
bytes, then checks every file against its manifest.

Flags: --data-only (rebuild, the two data checks and the review only; the workflow runs the other gates in jobs of
their own), --discard-raw (download into a temporary folder, deleted at the end), --skip-browser (no
Playwright, for a quick local run), --summary-out FILE (the report as markdown, for a pull request),
--scheduled (what the monthly launchd job runs: refresh only when a source is due).

The run takes a copy of data/clean, public/data, schemas and dist first. On any failure or stop
(a gate, a crash, Ctrl-C) those folders are put back exactly as they were. A run killed outright (kill -9,
power cut) leaves state/refresh/in_progress.json behind; the next run puts the folders back before it does
anything else. A lock stops two runs overlapping; the system drops it when its holder dies.
It never commits, pushes or publishes; .github/workflows/refresh-data.yml does that part.

Outcome: no_change (nothing but the build date moved), updated, held (changed, but a person should look
first) or failed (nothing changed on disk). Written to state/refresh/latest.json and latest.md and,
under GitHub Actions, to GITHUB_OUTPUT and GITHUB_STEP_SUMMARY. The schedule is data/refresh_schedule.json.

Exit codes:
  0    fine: every source answered, nothing needs a person
  1    the runner itself broke (data put back)
  2    a person should look: new data held for review, a gate or the rebuild failed (data put back), a
       source failed (its last figures are kept), a source is overdue or a hand-saved file is missing,
       or another run holds the lock
  130  stopped by Ctrl-C or a signal (data put back)
"""
from __future__ import annotations

import argparse
import contextlib
import csv
import datetime as dt
import fcntl
import glob
import json
import os
import re
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from pipeline.config import install, period_end, sync, write_text  # noqa: E402  (standard library only)

SCHEDULE = ROOT / "data" / "refresh_schedule.json"
CLEAN = ROOT / "data" / "clean"
OUT = ROOT / "state" / "refresh"
DATA_DIRS = ["data/clean", "public/data", "schemas"]  # what a refresh may change and a workflow commits
SAVED_DIRS = [*DATA_DIRS, "dist"]                      # everything put back after a failed run
GENERATED = ["docs/v2/freshness-table.md"]             # single files the build writes: put back and committed too
MANUAL_FETCH = ("manual_file", "manual_code")
RUN_NAME = re.compile(r"\d{8}-\d{6}(-\d{6})?")  # the run folders this script makes, and nothing else
KEEP_RUNS = 30
MAX_BODY = 60_000  # GitHub caps a pull request or issue body at 65,536 characters
LOCK_FD: int | None = None  # held for the whole run and handed to every step, so a step left running keeps it

CADENCE_WORDS = {
    "weekly": "weekly", "monthly": "monthly", "quarterly": "quarterly", "annual": "yearly",
    "four_yearly": "every four years", "five_yearly": "every five years", "when_changed": "when a rule changes",
}


# ---------------------------------------------------------------- periods

def months_between(earlier: dt.date, later: dt.date) -> float:
    return (later - earlier).days / 30.4375


def read_rows(table: str, clean_dir: Path = CLEAN) -> list[dict]:
    path = clean_dir / table
    if not path.exists():
        return []
    with open(path, newline="") as f:
        return list(csv.DictReader(f))


def latest_periods(watch: dict, clean_dir: Path = CLEAN) -> dict[str, str]:
    """Newest period per country (or '' for the whole table) among rows matching the watch."""
    rows = read_rows(watch["table"], clean_dir)
    where = watch.get("where", {})
    ignore = set(watch.get("ignore_countries", []))
    out: dict[str, str] = {}
    ends: dict[str, dt.date] = {}
    for r in rows:
        if any(r.get(k) != v for k, v in where.items()):
            continue
        country = r.get("iso3", "") if watch.get("by_country") else ""
        if r.get("iso3", "") in ignore:
            continue
        value = r.get(watch["time"], "")
        end = period_end(value)
        if end is None:
            continue
        if country not in ends or end > ends[country]:
            ends[country], out[country] = end, value
    return out


# ---------------------------------------------------------------- freshness

def check_freshness(schedule: dict, today: dt.date, clean_dir: Path = CLEAN, root: Path = ROOT) -> list[dict]:
    results = []
    for src in schedule["sources"]:
        item = {"id": src["id"], "name": src["name"], "cadence": src["cadence"], "fetch": src["fetch"],
                "status": "current", "latest": {}, "behind": [], "note": src.get("note", ""), "hand": src.get("hand", "")}
        if src["fetch"] in ("manual_file",):
            files = sorted(glob.glob(str(root / src["manual_glob"])))
            item["manual_files"] = [str(Path(f).relative_to(root)) for f in files]
            if not files:
                item["status"] = "manual_missing"
        due = src.get("due_months")
        for watch in src.get("watch", []):
            latest = latest_periods(watch, clean_dir)
            if not latest:
                item["behind"].append(f"{watch['table']}: no rows found for this source")
                continue
            for country, value in sorted(latest.items()):
                key = f"{watch['table']}:{country}" if country else watch["table"]
                item["latest"][key] = value
                age = months_between(period_end(value), today)
                if due is not None and age > due:
                    item["behind"].append(f"{key} ends {value} ({age:.0f} months ago; due after {due})")
        if month := src.get("yearly"):  # figures a person enters: due once the month the new ones apply has come
            checked = dt.date.fromisoformat(src["checked"])
            change = dt.date(checked.year, month, 1)
            if change <= checked:
                change = change.replace(year=change.year + 1)
            item["rules"] = today >= change
            if item["rules"]:
                item["behind"].append(f"last read {checked}; new figures apply from {change}")
        if item["behind"] and item["status"] == "current":
            if src["fetch"] in ("manual_file", "manual_code"):
                item["status"] = "manual_due"
            else:
                item["status"] = "overdue"
        results.append(item)
    return results


# ---------------------------------------------------------------- the copy that makes a run all-or-nothing

def save_snapshot(dest: Path) -> None:
    for rel in SAVED_DIRS:
        if (ROOT / rel).is_dir():
            shutil.copytree(ROOT / rel, dest / rel, symlinks=True)
    for rel in GENERATED:
        if (ROOT / rel).is_file():
            (dest / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / rel, dest / rel)
    dest.mkdir(parents=True, exist_ok=True)
    for p in [*dest.rglob("*"), dest]:  # on disk before the marker that relies on it
        if not p.is_symlink():
            sync(p)


def files_under(folder: Path) -> dict[str, Path]:
    return {p.relative_to(folder).as_posix(): p for p in folder.rglob("*") if p.is_file()} if folder.is_dir() else {}


def _remove(path: Path) -> None:
    if path.is_dir() and not path.is_symlink():
        shutil.rmtree(path)
    else:
        path.unlink(missing_ok=True)


def _kind(path: Path) -> str:
    if path.is_symlink():
        return "link"
    return "dir" if path.is_dir() else "file" if path.is_file() else ""


def restore(snapshot: Path) -> None:
    """Make every saved folder exactly what it was: changed files back, new files gone, all on disk."""
    for rel in SAVED_DIRS:
        saved, target = snapshot / rel, ROOT / rel
        if not saved.is_dir():
            if _kind(target):
                _remove(target)
                sync(target.parent)
            continue
        if _kind(target) not in ("", "dir"):
            target.unlink()
        target.mkdir(parents=True, exist_ok=True)
        for p in sorted(target.rglob("*"), reverse=True):  # children before their folders
            if _kind(saved / p.relative_to(target)) != _kind(p):  # new, or a file where a folder was
                _remove(p)
        for p in sorted(saved.rglob("*")):
            q = target / p.relative_to(saved)
            if p.is_symlink():
                if not q.is_symlink() or os.readlink(q) != os.readlink(p):
                    q.unlink(missing_ok=True)
                    os.symlink(os.readlink(p), q)
            elif p.is_dir():
                q.mkdir(exist_ok=True)
            elif not q.is_file() or q.read_bytes() != p.read_bytes():
                tmp = q.with_name(f".{q.name}.restore")
                shutil.copy2(p, tmp)
                install(tmp, q)
            else:
                sync(q)
        for d in [target, *(p for p in target.rglob("*") if _kind(p) == "dir"), target.parent]:
            sync(d)
    for rel in GENERATED:
        saved, target = snapshot / rel, ROOT / rel
        if not saved.is_file():
            if target.is_file():
                target.unlink()
                sync(target.parent)
        elif not target.is_file() or target.read_bytes() != saved.read_bytes():
            target.parent.mkdir(parents=True, exist_ok=True)
            tmp = target.with_name(f".{target.name}.restore")
            shutil.copy2(saved, tmp)
            install(tmp, target)


def prune_runs(keep: int = KEEP_RUNS) -> None:
    """Delete all but the newest `keep` run folders. Anything not named like one of ours is left alone."""
    runs = OUT / "runs"
    if not runs.is_dir():
        return
    ours = sorted(p for p in runs.iterdir() if RUN_NAME.fullmatch(p.name) and _kind(p) == "dir")
    for p in ours[:-keep]:
        shutil.rmtree(p, ignore_errors=True)


def changed_files(snapshot: Path) -> list[str]:
    out = []
    for rel in DATA_DIRS:
        was, now = files_under(snapshot / rel), files_under(ROOT / rel)
        for name in sorted(set(was) | set(now)):
            if name not in now:
                out.append(f"D {rel}/{name}")
            elif name not in was:
                out.append(f"A {rel}/{name}")
            elif was[name].read_bytes() != now[name].read_bytes():
                out.append(f"M {rel}/{name}")
    for rel in GENERATED:
        was, now = snapshot / rel, ROOT / rel
        if now.is_file() and (not was.is_file() or was.read_bytes() != now.read_bytes()):
            out.append(f"M {rel}")
    return out


def marker() -> Path:
    return OUT / "in_progress.json"


def recover() -> str | None:
    """If the last run was killed before it could finish or put things back, put back the last good set."""
    if not marker().exists():
        return None
    snapshot = ROOT / json.loads(marker().read_text())["snapshot"]
    if not snapshot.is_dir():
        raise RuntimeError(f"{marker()} names {snapshot}, which is gone: check the data with git, then delete it")
    kept = OUT / "interrupted"  # what the killed run left, in case a person had edited something
    shutil.rmtree(kept, ignore_errors=True)
    save_snapshot(kept)
    restore(snapshot)
    marker().unlink()
    sync(OUT)
    shutil.rmtree(snapshot, ignore_errors=True)
    return (f"A previous run was stopped before it finished. The last good data was put back; what it had left "
            f"is in {kept.relative_to(ROOT)}.")


def take_lock() -> int | None:
    """The system releases this lock when every process holding it has ended, so a dead run never blocks."""
    OUT.mkdir(parents=True, exist_ok=True)
    fd = os.open(OUT / "lock", os.O_RDWR | os.O_CREAT, 0o644)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        os.close(fd)
        return None
    os.ftruncate(fd, 0)
    os.write(fd, f"{os.getpid()}\n".encode())
    return fd


# ---------------------------------------------------------------- running steps

class StepFailed(Exception):
    pass


def _raise_stop(signum, frame):
    raise KeyboardInterrupt(f"signal {signum}")


@contextlib.contextmanager
def signals(handler):
    """Route Ctrl-C, a cancelled CI job (SIGTERM) and a closed terminal (SIGHUP) to `handler`."""
    wanted = (signal.SIGINT, signal.SIGTERM, signal.SIGHUP)
    before = {s: signal.signal(s, handler) for s in wanted}
    try:
        yield
    finally:
        for s, h in before.items():
            signal.signal(s, h)


def _stop(p: subprocess.Popen) -> None:
    """End a step and everything it started, before any file is put back."""
    for sig in (signal.SIGTERM, signal.SIGKILL):
        with contextlib.suppress(ProcessLookupError, PermissionError):
            os.killpg(p.pid, sig)
        with contextlib.suppress(subprocess.TimeoutExpired):
            p.wait(timeout=15)
            if sig == signal.SIGKILL:
                return


def run(cmd: list[str], log: Path, env: dict | None = None) -> int:
    with open(log, "a") as f:
        f.write(f"\n$ {' '.join(cmd)}\n")
        f.flush()
        p = subprocess.Popen(cmd, cwd=ROOT, stdin=subprocess.DEVNULL, stdout=f, stderr=subprocess.STDOUT,
                             env={**os.environ, **(env or {})}, start_new_session=True,
                             pass_fds=() if LOCK_FD is None else (LOCK_FD,))
        try:
            return p.wait()
        except BaseException:
            _stop(p)
            raise


def step(result: dict, log: Path, name: str, cmd: list[str], env: dict | None = None, ok=(0,)) -> int:
    print(f"refresh: {name} ...", flush=True)
    start = log.stat().st_size if log.exists() else 0
    code = run(cmd, log, env)
    output = log.read_bytes()[start:].decode(errors="replace") if log.exists() else ""
    passed = code in ok
    result["gates"].append({"step": name, "passed": passed, "exit": code})
    if os.environ.get("GITHUB_ACTIONS"):
        print(f"::group::{name}\n{output}\n::endgroup::", flush=True)
    elif not passed:
        print("\n".join(output.splitlines()[-60:]), flush=True)
    print(f"refresh: {name}: {'passed' if passed else f'FAILED (exit {code})'}", flush=True)
    if not passed:
        result["failed_step_output"] = "\n".join(output.splitlines()[-25:])
        raise StepFailed(f"{name} failed (exit {code})")
    return code


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def gate_commands(py: str, skip_browser: bool) -> list[tuple[str, list[str], dict]]:
    """Every gate after the rebuild, in order. The site is built only after the data checks pass."""
    npx, npm = shutil.which("npx") or "npx", shutil.which("npm") or "npm"
    gates = [("data tests (pytest)", [py, "-m", "pytest", "tests/pipeline", "tests/invariants"], {}),
             ("data truth (verify:data)", [npm, "run", "verify:data", "--", "--no-manifest"], {}),
             ("site tests (vitest)", [npx, "vitest", "run"], {}),
             ("type check (astro check)", [npx, "astro", "check"], {}),
             ("site build", [npm, "run", "build"], {})]
    if not skip_browser:
        # CI=1 stops Playwright reusing a preview already running; the port is one nobody is using.
        gates.append(("browser checks (Playwright)", [npx, "playwright", "test"],
                      {"CI": "1", "PORT": str(free_port())}))
    return gates


def source_warnings(log: Path) -> list[str]:
    if not log.exists():
        return []
    return sorted({line.strip() for line in log.read_text(errors="replace").splitlines()
                   if line.startswith("warning:") and "trying again" not in line})


# ---------------------------------------------------------------- refresh

def data_bytes() -> dict[str, bytes]:
    return {f"{rel}/{name}": p.read_bytes() for rel in DATA_DIRS for name, p in files_under(ROOT / rel).items()}


def _refresh(result: dict, work: Path, snapshot: Path, offline: bool, raw: str | None, skip_browser: bool,
             data_only: bool = False) -> None:
    log = work / "run.log"
    py = python_with_packages()
    result["python"] = py
    env = {"MEMORY_DREAM_BIN": ""}  # a data run does not rewrite the project's memory file
    if raw:
        env["RAW_DIR"] = raw
    step(result, log, "rebuild data", [py, "pipeline/build.py", *(["--offline"] if offline else [])], env)
    first = data_bytes()
    step(result, log, "rebuild again from the downloads", [py, "pipeline/build.py", "--offline"], env)
    second = data_bytes()
    if differ := sorted(n for n in set(first) | set(second) if first.get(n) != second.get(n)):
        result["gates"][-1]["passed"] = False
        raise StepFailed(f"the second build did not give the same bytes: {', '.join(differ[:8])}")
    step(result, log, "data files match the manifest", [py, "pipeline/build.py", "--verify"], env)
    review = work / "review.json"
    # Offline runs download nothing, so they neither add to nor reset the count of failed runs.
    stale = [] if offline else ["--stale-state", str(ROOT / "state" / "stale.json")]
    step(result, log, "review changes",
         [py, "pipeline/refresh.py", str(snapshot / "public" / "data"), "public/data", "--log", str(log),
          "--json", str(review), *stale], ok=(0, 3))
    result.update(json.loads(review.read_text()))
    result["changed_files"] = changed_files(snapshot)
    for name, cmd, gate_env in [] if data_only else gate_commands(py, skip_browser):
        step(result, log, name, cmd, gate_env)
    if not result["changed_files"]:
        result["outcome"] = "no_change"
    else:
        result["outcome"] = "held" if result["flags"] else "updated"


def refresh(offline: bool, stamp: str, discard_raw: bool = False, skip_browser: bool = False,
            data_only: bool = False) -> dict:
    """Rebuild, review and gate. Anything short of success puts every saved folder back."""
    work = OUT / "runs" / stamp
    work.mkdir(parents=True, exist_ok=True)
    snapshot = work / "snapshot"
    result: dict = {"mode": "offline" if offline else "download", "outcome": "failed", "gates": [], "changes": [],
                    "flags": [], "repeated": [], "table": [], "failed": {}, "notes": [], "changed_files": [],
                    "browser_skipped": skip_browser, "data_only": data_only, "log": str((work / "run.log").relative_to(ROOT))}
    save_snapshot(snapshot)
    write_text(marker(), json.dumps({"snapshot": str(snapshot.relative_to(ROOT))}) + "\n")
    raw = tempfile.mkdtemp(prefix="refresh-raw-") if discard_raw else None
    with signals(_raise_stop):
        try:
            _refresh(result, work, snapshot, offline, raw, skip_browser, data_only)
        except StepFailed as exc:
            result["error"] = str(exc)
        except KeyboardInterrupt:
            result["error"], result["interrupted"] = "stopped before it finished", True
        except BaseException as exc:  # a fault in the runner itself
            result["error"], result["crashed"] = f"the runner broke: {exc!r}", True
            (work / "runner-error.log").write_text(traceback.format_exc())
            traceback.print_exc()
        finally:
            with signals(signal.SIG_IGN):  # a second Ctrl-C must not stop the putting back
                if result["outcome"] == "failed":
                    result["source_warnings"] = source_warnings(work / "run.log")
                    restore(snapshot)
                    result["restored"] = True
                    result["changed_files"] = []
                else:
                    for rel in result["changed_files"]:
                        if not rel.startswith("D "):
                            sync(ROOT / rel[2:])
                marker().unlink()  # from here on there is nothing to put back
                sync(OUT)
                shutil.rmtree(snapshot, ignore_errors=True)
                if raw:
                    shutil.rmtree(raw, ignore_errors=True)
    return result


# ---------------------------------------------------------------- report

OUTCOME_WORDS = {
    "no_change": "nothing new",
    "updated": "new figures, every gate passed",
    "held": "new figures that need a person to review them",
    "failed": "failed; no data changed",
}


def source_names(schedule: dict) -> dict[str, str]:
    names = {}
    for src in schedule["sources"]:
        for i in [src["id"], *src.get("covers", [])]:
            names.setdefault(i, src["name"])
    return names


def summary_text(today: dt.date, fresh: list[dict], result: dict | None, names: dict[str, str],
                 recovered: str | None = None) -> str:
    """The report a person reads: on the run page, in the pull request or in the issue."""
    lines: list[str] = []
    if result:
        words = OUTCOME_WORDS[result["outcome"]]
        if result.get("data_only"):
            words = words.replace("every gate passed", "data checks passed")
        lines += [f"## Data refresh {today.isoformat()}: {words}", ""]
        if result.get("error"):
            lines += [f"**{result['error'][0].upper()}{result['error'][1:]}.** Every data file and dist/ are as they "
                      "were before the run.", ""]
            if result.get("failed_step_output"):
                lines += ["```", result["failed_step_output"].replace("```", "~~~")[-4000:], "```", ""]
        if result["flags"]:
            lines += ["### Needs review", "", *[f"- {f}" for f in result["flags"][:40]]]
            if len(result["flags"]) > 40:
                lines.append(f"- and {len(result['flags']) - 40:,} more")
            lines.append("")
        lines += ["### What changed" + (" (not applied)" if result["outcome"] == "failed" else ""), ""]
        if result["table"]:
            lines += [*result["table"], ""]
        elif result["changed_files"]:
            lines += [f"No published figure moved; {len(result['changed_files'])} data files did.", ""]
        else:
            lines += ["No figure changed." if result["outcome"] != "failed" else "Not known.", ""]
        if result["failed"]:
            lines += ["### Sources that failed: the published figures are kept", ""]
            for name, why in result["failed"].items():
                known = names.get(name) or names.get(name.split()[0])
                label = f"{known} ({name})" if known else name
                lines.append(f"- {label}" + (f": {' '.join(why.split())[:200]}" if why else ": saved copy used"))
            lines.append("")
        if result["notes"]:
            lines += ["### Second routes used", "", *[f"- {n[:250]}" for n in result["notes"][:30]], ""]
        if not result["failed"] and result.get("source_warnings"):
            lines += ["### Source warnings", "", *[f"- {w[:250]}" for w in result["source_warnings"][:30]], ""]
    else:
        lines += [f"## Data freshness {today.isoformat()}", ""]
        if recovered:  # a run records it among its notes instead
            lines += ["### Recovered", "", f"- {recovered}", ""]
    due = [f for f in fresh if f["status"] != "current"]
    if due:
        lines += ["### Due, and may need a person", ""]
        for f in due:
            why = "; ".join(f["behind"]) or "no saved file in data/manual/"
            lines.append(f"- {f['name']}: {f['status'].replace('_', ' ')}. {why}."
                         + (f" {f['hand']}" if f.get("hand") else ""))
        lines.append("")
    if result and result["gates"]:
        lines += ["### Gates", ""]
        lines += [f"- {g['step']}: {'passed' if g['passed'] else 'FAILED (exit ' + str(g['exit']) + ')'}"
                  for g in result["gates"]]
        if result["browser_skipped"] and not result.get("data_only"):
            lines.append("- browser checks (Playwright): skipped (--skip-browser)")
        lines.append("")
    env = os.environ
    if env.get("GITHUB_RUN_ID"):
        url = f"{env.get('GITHUB_SERVER_URL')}/{env.get('GITHUB_REPOSITORY')}/actions/runs/{env['GITHUB_RUN_ID']}"
        lines += [f"The gates above ran inside [this refresh run]({url}). A pull request opened by the workflow does "
                  "not start the CI checks again (a GitHub rule).", ""]
    text = "\n".join(lines)
    return text if len(text) <= MAX_BODY else text[:MAX_BODY] + "\n\n(cut short; see the run log)\n"


def freshness_table(fresh: list[dict]) -> list[str]:
    counts: dict[str, int] = {}
    for f in fresh:
        counts[f["status"]] = counts.get(f["status"], 0) + 1
    lines = ["### Every source", "",
             "Sources: " + ", ".join(f"{n} {s.replace('_', ' ')}" for s, n in sorted(counts.items())) + ".",
             "", "| Source | How often | Newest figure | Status |", "|---|---|---|---|"]
    for f in fresh:
        newest = "; ".join(sorted(set(f["latest"].values()))) or "not tracked"
        lines.append(f"| {f['name']} | {CADENCE_WORDS.get(f['cadence'], f['cadence'])} | {newest} | "
                     f"{f['status'].replace('_', ' ')} |")
    return lines


def write_report(stamp: str, today: dt.date, fresh: list[dict], result: dict | None, names: dict[str, str],
                 summary_out: str | None = None, recovered: str | None = None) -> tuple[Path, int]:
    OUT.mkdir(parents=True, exist_ok=True)
    code = 2 if any(f["status"] != "current" for f in fresh) else 0
    outcome = result["outcome"] if result else "no_change"
    if outcome in ("held", "failed") or (result and (result["repeated"] or result["failed"])):
        code = 2
    if result and result.get("crashed"):
        code = 1
    if result and result.get("interrupted"):
        code = 130
    text = summary_text(today, fresh, result, names, recovered)
    full = [text, *freshness_table(fresh)]
    if result:
        if result["changes"]:
            full += ["", "### Every change", "", *[f"- {c}" for c in result["changes"]]]
        if result["changed_files"]:
            full += ["", "### Changed data files (not committed)", "", *[f"- {c}" for c in result["changed_files"]]]
        full += ["", f"Full log: {result['log']}"]
    full += ["", "This script commits, pushes and publishes nothing."]
    md = OUT / "latest.md"
    write_text(md, "\n".join(full) + "\n")
    write_text(OUT / "latest.json", json.dumps(
        {"run": stamp, "today": today.isoformat(), "outcome": outcome, "exit": code, "freshness": fresh,
         "refresh": result}, indent=1, ensure_ascii=False) + "\n")
    history = OUT / "history.jsonl"
    line = json.dumps({"run": stamp, "needs_person": [f["id"] for f in fresh if f["status"] != "current"],
                       "outcome": outcome if result else "check_only", "exit": code,
                       **({"recovered": recovered} if recovered else {})})
    write_text(history, (history.read_text() if history.exists() else "") + line + "\n")
    if summary_out:
        write_text(Path(summary_out).resolve(), text + "\n")
    attention = bool(result and (result["repeated"] or result["failed"])) or any(f.get("rules") for f in fresh)
    github_report(outcome, attention, text)
    return md, code


def github_report(outcome: str, attention: bool, text: str) -> None:
    """Under GitHub Actions, hand the workflow the outcome so it needs almost no shell."""
    if out := os.environ.get("GITHUB_OUTPUT"):
        with open(out, "a") as f:
            f.write(f"outcome={outcome}\nattention={str(attention).lower()}\n")
    if out := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(out, "a") as f:
            f.write(text + "\n")


def plan(schedule: dict, fresh: list[dict], a: argparse.Namespace) -> str:
    lines = ["Refresh plan (dry run: no network, nothing written)", "",
             f"Sources ({len(fresh)}):"]
    for f in fresh:
        who = "by hand" if f["fetch"] in MANUAL_FETCH else "automatic"
        newest = "; ".join(sorted(set(f["latest"].values()))) or "not tracked"
        lines.append(f"  {f['id']}: {CADENCE_WORDS[f['cadence']]}, {who}, {f['status'].replace('_', ' ')}, "
                     f"newest {newest}")
    lines += ["", "Steps:",
              "  1. copy data/clean, public/data, schemas and dist, to put back on any failure",
              "  2. rebuild the data " + ("from data/raw only" if a.offline else
                                          "from every source, into a temporary folder" if a.discard_raw else
                                          "from every source, keeping downloads in data/raw"),
              "  3. rebuild a second time from the downloads (same bytes) and check every file against the manifest",
              "  4. review every changed figure", "", "Gates, each a hard stop:"]
    gates = ["data tests (pytest)", "site tests (vitest)", "type check (astro check)", "site build"]
    gates += [] if a.skip_browser else ["browser checks (Playwright, on a free port)"]
    if a.data_only:
        gates = ["none here (--data-only): the workflow runs the tests, the site build and the browser checks"]
    lines += [f"  - {g}" for g in gates]
    return "\n".join(lines)


def python_with_packages() -> str:
    """The pipeline needs the packages in requirements.txt: this checkout's .venv, else the Python
    running this script, else python3 on PATH. Nothing outside those is searched."""
    probe = "import pydantic, xlrd, pytest, certifi, pypdf"
    candidates = [ROOT / ".venv" / "bin" / "python", Path(sys.executable)]
    found = shutil.which("python3")
    if found:
        candidates.append(Path(found))
    for c in candidates:
        if c.exists() and subprocess.run([str(c), "-c", probe], capture_output=True).returncode == 0:
            return str(c)
    raise StepFailed("no Python here has the packages in requirements.txt: run npm run setup")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--check", action="store_true", help="freshness only, no rebuild")
    g.add_argument("--offline", action="store_true", help="rebuild from saved downloads only")
    g.add_argument("--scheduled", action="store_true", help="download and rebuild only if a source is due")
    ap.add_argument("--dry-run", action="store_true", help="print the plan; no network, writes nothing")
    ap.add_argument("--discard-raw", action="store_true", help="download into a temporary folder, deleted at the end")
    ap.add_argument("--skip-browser", action="store_true", help="leave out the Playwright gate (quick local use)")
    ap.add_argument("--data-only", action="store_true", help="rebuild, data checks and review; no tests or site build")
    ap.add_argument("--summary-out", metavar="FILE", help="also write the report as markdown to FILE")
    ap.add_argument("--today", help="date to judge freshness against (YYYY-MM-DD), for tests")
    a = ap.parse_args(argv)
    if a.offline and a.discard_raw:
        ap.error("--offline reads data/raw, so it cannot be used with --discard-raw")
    today = dt.date.fromisoformat(a.today) if a.today else dt.date.today()
    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    global LOCK_FD
    try:
        schedule = json.loads(SCHEDULE.read_text())
        clean = ROOT / "data" / "clean"
        fresh = check_freshness(schedule, today, clean, ROOT)
        if a.dry_run:
            print(plan(schedule, fresh, a))
            if marker().exists():
                print("\nThe last run was stopped before it finished: the next run puts the last good data back first.")
            return 0
        LOCK_FD = take_lock()
        if LOCK_FD is None:
            message = "Another refresh is running (or a step it started still is). Nothing was done."
            print(f"refresh: {message}", file=sys.stderr)
            github_report("failed", False, message)
            return 2
        if recovered := recover():
            print(f"refresh: {recovered}", file=sys.stderr)
            fresh = check_freshness(schedule, today, clean, ROOT)
        result = None
        due = any(f["status"] == "overdue" for f in fresh)
        if not (a.check or (a.scheduled and not due)):
            result = refresh(a.offline, stamp, a.discard_raw, a.skip_browser, a.data_only)
            fresh = check_freshness(schedule, today, clean, ROOT)
        if recovered and result is not None:
            result["notes"].append(recovered)
        md, code = write_report(stamp, today, fresh, result, source_names(schedule), a.summary_out, recovered)
        prune_runs()
        print(md.read_text())
        if result and result.get("error"):
            print(f"refresh: {result['error']}. No data file changed.", file=sys.stderr)
        return code
    except Exception:
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / "runner-error.log").write_text(traceback.format_exc())
        github_report("failed", False, "## Data refresh: the runner broke\n\n```\n" + traceback.format_exc()[-3000:] + "```")
        traceback.print_exc()
        return 1
    finally:
        if LOCK_FD is not None:
            os.close(LOCK_FD)
            LOCK_FD = None


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""The few files a person saves by hand: which ones, how old, and adding a new one safely. Never commits.

  npm run refresh:local                    list them, then rebuild from the saved downloads, check, install
  npm run refresh:local -- --list          list them only; reads, writes nothing
  npm run refresh:local -- --add FILE ...  recognise each file by what is inside it, check it, rebuild, install

Nothing in the project changes until everything has passed: a copy of the project is made in a temporary folder, the
file is checked there by the same code that reads it in every build, the data is rebuilt there without the network,
and the manifest check, the invariants and the tests run there. Only then are the new data and the file copied over.
A file that is wrong or damaged is refused in one sentence. Running it twice changes nothing the second time.

Exit codes: 0 done or nothing to do; 1 the script broke; 2 refused or a check failed (nothing changed)."""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from dataclasses import dataclass
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import auto_refresh as ar  # noqa: E402  (lock, snapshot and restore are the refresh runner's own)

from pipeline.config import install, period_end, write_text  # noqa: E402

ROOT = ar.ROOT
NOT_COPIED = ("node_modules", ".venv", ".git", "__pycache__", ".pytest_cache", ".ruff_cache", ".astro", ".wrangler",
              "test-results", "playwright-report", "proofs", "audit-screenshots")
PBOC_FILE = "data/manual/pboc_mortgage_rates.json"
QUARTERS = {"一": 3, "二": 6, "三": 9, "四": 12}


class Refused(Exception):
    """One plain sentence: why the file is not taken."""


# ---------------------------------------------------------------- what each file is

@dataclass
class Found:
    kind: str           # plain name of what was recognised
    target: str         # where it goes, relative to the project
    body: bytes | None  # what to write there; None: copy the source file as it is (large survey files)
    source: Path
    readers: tuple[str, ...] = ()  # adapters or inputs that must accept it (the part of the id before ':')


def _newest_rbi(data: bytes) -> str:
    from pipeline.sources import home_rates

    return home_rates.parse_rbi(data)[-1]["date"]


def _next_month(month: str) -> str:
    y, m = map(int, month.split("-"))
    return f"{y + m // 12}-{m % 12 + 1:02d}"


def _rbi(path: Path, data: bytes) -> Found:
    try:
        newest = _newest_rbi(data)
    except Exception as exc:
        raise Refused(f"{path.name} is a workbook, but not the Reserve Bank's lending-rate workbook "
                      f"({' '.join(str(exc).split())[:120]}).") from None
    have = sorted((ROOT / "data" / "manual").glob("rbi_lending_rates_*.xlsx"))
    if have and newest < _newest_rbi(have[-1].read_bytes()):
        raise Refused(f"{path.name} ends in {newest}, which is older than the workbook you already have.")
    # named after the month it was released, one after the newest month in it
    return Found("Reserve Bank of India lending-rate workbook",
                 f"data/manual/rbi_lending_rates_{_next_month(newest)}.xlsx", data, path,
                 ("rbi_walr", "table:savings_returns"))


def pboc_reading(text: str) -> tuple[str, float]:
    """(month the quarter ends, rate) from the text of a China Monetary Policy Report."""
    flat = re.sub(r"\s+", "", text)
    title = re.search(r"货币政策执行报告(20\d\d)年第([一二三四])季度", flat)
    rate = re.search(r"个人住房贷款加权平均利率为?(\d\.\d\d)", flat)
    if not title or not rate:
        raise ValueError("no report quarter and no average rate on personal housing loans")
    return f"{title[1]}-{QUARTERS[title[2]]:02d}", float(rate[1])


def _pdf_text(data: bytes) -> str:
    import pypdf

    return "".join(page.extract_text() or "" for page in pypdf.PdfReader(io.BytesIO(data)).pages)


def _pboc(path: Path, data: bytes) -> Found:
    from pipeline.sources import mortgage_rates

    try:
        month, rate = pboc_reading(_pdf_text(data))
    except Exception as exc:
        raise Refused(f"{path.name} is not a China Monetary Policy Report this can read "
                      f"({' '.join(str(exc).split())[:120]}).") from None
    if not 1 <= rate <= 10:
        raise Refused(f"{path.name} gives {rate}% for {month}, which is not a believable home-loan rate.")
    known = {r["date"]: r["rate"] for r in mortgage_rates.china()}
    target = ROOT / PBOC_FILE
    doc = json.loads(target.read_text()) if target.exists() else {
        "about": "China's average rate on new personal housing loans, added from the central bank's quarterly reports "
                 "by scripts/refresh_local.py. Read together with the table in pipeline/sources/mortgage_rates.py.",
        "rates": {}}
    if known.get(month) == rate:
        return Found(f"China Monetary Policy Report: {rate}% for {month}, already held", "", None, path)
    if not hasattr(mortgage_rates, "CHINA_FILE"):
        raise Refused(f"{path.name} reads {rate}% for {month}, but pipeline/sources/mortgage_rates.py does not read "
                      f"{PBOC_FILE} yet, so add that line to CHINA there.")
    doc["rates"][month] = {"rate": rate, "file": path.name}
    body = json.dumps(doc, indent=1, ensure_ascii=False, sort_keys=True) + "\n"
    return Found("China Monetary Policy Report", PBOC_FILE, body.encode(), path, ("pboc_mpr",))


# name in data/manual -> (what it is, keys that only it has, who must accept it)
JSON_FILES = {
    "us_state_tax.json": ("US state and city taxes, read by hand", {"regions", "tax_year", "checked"}, ("us_tax_2026",)),
    "che_estv_take_home.json": ("Swiss tax calculator results", {"places", "tax_year", "checked"}, ("estv_tax_calculator",)),
    "savings_assumptions.json": ("savings return assumptions, read by hand", {"rows", "checked"}, ("table:savings_returns",)),
    "price_checks.json": ("second pay counts and inflation methods, read by hand",
                          {"methods", "pay_checks", "counts"}, ()),
}


def _json(path: Path, data: bytes) -> Found:
    try:
        doc = json.loads(data.decode("utf-8-sig"))
    except ValueError:
        raise Refused(f"{path.name} is damaged: it is not complete JSON.") from None
    for name, (kind, keys, readers) in JSON_FILES.items():
        if isinstance(doc, dict) and keys <= set(doc):
            return Found(kind, f"data/manual/{name}", data, path, readers)
    raise Refused(f"{path.name} is JSON, but not one of the hand-read files.")


def recognise(path: Path) -> Found:
    """By content, never by name."""
    from pipeline.sources import microdata_in as micro

    if not path.is_file():
        raise Refused(f"{path} is not a file.")
    with open(path, "rb") as f:
        head = f.read(64)
    if not head.strip():
        raise Refused(f"{path.name} is empty.")
    try:
        layout = micro.identify(path)
    except micro.UnknownLayout:
        layout = None
    if layout:
        try:
            for _ in micro.records(path, layout):
                pass
        except micro.UnknownLayout as exc:
            raise Refused(f"{exc}.") from None
        readers = tuple(f"mospi_{s}" for s, needs in micro.NEEDS.items() if layout.name in needs)
        return Found(f"India {layout.title}", f"data/microdata/{layout.saved_as}", None, path, readers)
    if head.startswith(b"PK"):
        if not zipfile.is_zipfile(path):
            raise Refused(f"{path.name} is cut off: download it again.")
        return _rbi(path, path.read_bytes())
    if head.startswith(b"%PDF"):
        return _pboc(path, path.read_bytes())
    if head.lstrip(b"\xef\xbb\xbf \r\n\t").startswith(b"{"):
        return _json(path, path.read_bytes())
    raise Refused(f"{path.name} is not one of the hand-saved files: a Reserve Bank workbook, a China Monetary Policy "
                  "Report (PDF), India survey text files or a hand-read JSON file.")


def already_there(found: Found) -> bool:
    if not found.target:
        return True
    target = ROOT / found.target
    if not target.is_file():
        return False
    if found.body is not None:
        return target.read_bytes() == found.body
    a, b = target.stat(), found.source.stat()
    if a.st_size != b.st_size:
        return False
    with open(target, "rb") as x, open(found.source, "rb") as y:
        while chunk := x.read(1 << 20):
            if chunk != y.read(1 << 20):
                return False
    return True


# ---------------------------------------------------------------- the list

def _age(period: str | None, today: dt.date) -> str:
    end = period_end(period) if period else None
    if end is None:
        return ""
    months = (today - end).days / 30.4375
    return "current period" if months < 0 else f"{months:.0f} months old"


def _checked(path: Path) -> str | None:
    return json.loads(path.read_text()).get("checked") if path.exists() else None


def expected(today: dt.date) -> list[dict]:
    """[{name, file, held, age, due, page}] for every file a person supplies."""
    from pipeline import home
    from pipeline.sources import home_rates, microdata_in as micro, mortgage_rates

    manual = ROOT / "data" / "manual"
    out: list[dict] = []

    def add(name, file, held, period, limit_months, page):
        end = period_end(period) if period else None
        due = not held or (limit_months is not None and end is not None and (today - end).days / 30.4375 > limit_months)
        out.append({"name": name, "file": file, "held": held, "age": _age(period, today) if held else "missing",
                    "due": bool(due), "page": page})

    books = sorted(manual.glob("rbi_lending_rates_*.xlsx"))
    newest = _newest_rbi(books[-1].read_bytes()) if books else None
    add("India home-loan rate: Reserve Bank workbook (monthly)", books[-1].name if books else "",
        f"rates to {newest}" if books else "", newest, 3,
        next(s["url"] for s in home_rates.SOURCES if s["id"] == "rbi_walr"))
    china = mortgage_rates.china()[-1]["date"]
    add("China home-loan rate: central bank Monetary Policy Report PDF (quarterly)", "in mortgage_rates.py",
        f"rates to {china}", china, 8, mortgage_rates.PBOC_BASE + "index.html")
    try:
        have = micro.files()
    except micro.UnknownLayout as exc:
        have = {}
        out.append({"name": "India survey files", "file": "", "held": str(exc), "age": "fix this", "due": True,
                    "page": str(micro.folder())})
    for survey, needs in micro.NEEDS.items():
        here = all(n in have for n in needs)
        page = micro.SOURCES[f"mospi_{survey}"]["url"]
        out.append({"name": f"India survey microdata, optional: {survey.replace('_', ' ')} (free login)",
                    "file": ", ".join(have[n].name for n in needs if n in have),
                    "held": "present" if here else "waiting for files", "age": "", "due": False, "page": page})
    for name, label, limit, page in (
            ("us_state_tax.json", "US state and city taxes", 12, "the links inside the file"),
            ("che_estv_take_home.json", "Swiss take-home pay", 12, "https://swisstaxcalculator.estv.admin.ch"),
            ("savings_assumptions.json", "savings return assumptions", 12, "the links inside the file"),
            ("price_checks.json", "second pay counts and inflation methods", 16, "the links inside the file")):
        seen = _checked(manual / name)
        add(f"Read by hand: {label}", name, f"checked {seen}" if seen else "no checked date in the file", seen, limit, page)
    add("Read by hand: lending rules, taxes and buying costs", "pipeline/home.py", f"checked {home.RULES_CHECKED}",
        home.RULES_CHECKED, 12, "the source links beside each rule")
    return out


def shown(items: list[dict]) -> str:
    lines = ["Files a person supplies", ""]
    for i in items:
        state = "DUE" if i["due"] else "ok"
        detail = "; ".join(x for x in (i["held"], i["age"], i["file"]) if x)
        lines += [f"  [{state}] {i['name']}", f"        {detail or 'missing'}", f"        get it: {i['page']}"]
    return "\n".join(lines)


# ---------------------------------------------------------------- the copy, the checks, the install

def make_copy(tmp: Path) -> Path:
    """The project without its installed packages; the saved downloads are linked, not copied."""
    work = tmp / "project"

    def skip(folder, names):
        rel = Path(folder).relative_to(ROOT).as_posix()
        out = {n for n in names if n in NOT_COPIED or n.startswith("dist")}
        if rel == "data":
            out |= {"raw", "microdata"} & set(names)
        if rel == "state":
            out |= {"refresh"} & set(names)
        return out

    shutil.copytree(ROOT, work, ignore=skip, symlinks=True)
    if (ROOT / "data" / "raw").exists():
        (work / "data" / "raw").symlink_to((ROOT / "data" / "raw").resolve())
    return work


def place(work: Path, found: list[Found]) -> Path:
    """Put the new files where the copy will read them; returns the copy's survey folder."""
    from pipeline.sources import microdata_in as micro

    survey = work / "data" / "microdata"
    survey.mkdir(parents=True, exist_ok=True)
    replaced = {Path(f.target).name for f in found if f.target.startswith("data/microdata/")}
    try:
        have = micro.files()
    except micro.UnknownLayout:
        have = {}
    for layout, path in have.items():
        if micro.LAYOUTS[layout].saved_as not in replaced:
            (survey / micro.LAYOUTS[layout].saved_as).symlink_to(path.resolve())
    for f in found:
        dest = work / f.target
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.unlink(missing_ok=True)
        if f.body is None:
            dest.symlink_to(f.source.resolve())
        else:
            dest.write_bytes(f.body)
    return survey


VALIDATE = """
import sys
from pipeline.adapters import catalogue, microdata
from pipeline.adapters import steps
from pipeline.cache import Cache
from pipeline.config import RAW
wanted = set(sys.argv[1:])
cache = Cache(RAW, offline=True)
for a in {a.id: a for a in (*catalogue.ADAPTERS, *microdata.ADAPTERS)}.values():
    if (a.id.split(":")[0] in wanted or "table:" + a.table.name in wanted) and a.enabled() and not a.needs and (a.local is None or a.local()):
        a.table.check(a.fetch(cache, {}), a.id)
for i in catalogue.INPUTS:
    if i.id.split(":")[0] in wanted:
        i.check(i.fetch(cache))
"""


def _run(work: Path, cmd: list[str], env: dict) -> tuple[int, str]:
    p = subprocess.run(cmd, cwd=work, env={**os.environ, "MEMORY_DREAM_BIN": "", **env}, stdin=subprocess.DEVNULL,
                       stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    return p.returncode, p.stdout


def summarise(work: Path, py: str, found: list[Found], survey: Path) -> None:
    """The medians of the survey files, as the small files the scheduled refresh reads. Installed with the rest."""
    code, out = _run(work, [py, "-m", "pipeline.sources.microdata_in"], {"MOSPI_MICRODATA_DIR": str(survey)})
    if code:
        why = (out.strip().splitlines() or ["no reason given"])[-1]
        raise Refused(f"The India survey files could not be summarised: {why[:300]}")
    made = work / "data" / "manual" / "mospi_summary"
    for path in sorted(made.glob("*.json")):
        target, body = f"data/manual/mospi_summary/{path.name}", path.read_bytes()
        if not (ROOT / target).is_file() or (ROOT / target).read_bytes() != body:
            found.append(Found("India survey summary", target, body, path))


def checks(work: Path, py: str, found: list[Found], survey: Path) -> None:
    """Validate the new files, rebuild without the network, then every data check. Raises Refused."""
    with_files = {"MOSPI_MICRODATA_DIR": str(survey)}
    empty = survey.parent / "no-microdata"  # the tests must not depend on what this machine happens to hold
    if readers := sorted({r for f in found for r in f.readers}):
        code, out = _run(work, [py, "-c", VALIDATE, *readers], with_files)
        if code:
            why = (out.strip().splitlines() or ["no reason given"])[-1]
            raise Refused(f"{', '.join(f.source.name for f in found)} did not pass the data contract: {why[:300]}")
    if any(f.target.startswith("data/microdata/") for f in found):
        summarise(work, py, found, survey)
    for name, cmd, env in (
            ("rebuild without the network", [py, "pipeline/build.py", "--offline"], with_files),
            ("manifest check", [py, "pipeline/build.py", "--verify"], with_files),
            ("invariants", [py, "-m", "pytest", "-q", "-n", "auto", "tests/invariants"], {"MOSPI_MICRODATA_DIR": str(empty)}),
            ("data tests", [py, "-m", "pytest", "-q", "-n", "auto", "tests/pipeline"], {"MOSPI_MICRODATA_DIR": str(empty)})):
        print(f"refresh:local: {name} ...", flush=True)
        code, out = _run(work, cmd, env)
        if code:
            print("\n".join(out.splitlines()[-30:]))
            raise Refused(f"The {name} failed, so nothing was installed (the reason is above).")


def newest_by_source(clean: Path) -> dict[tuple, str]:
    """{(table, country, source): newest period} for every dated clean table."""
    out: dict[tuple, str] = {}
    for path in sorted(clean.glob("*.csv")):
        with open(path, newline="") as f:
            for row in csv.DictReader(f):
                period = row.get("date") or row.get("year") or row.get("period")
                if not period or period_end(period) is None:
                    continue
                key = (path.stem, row.get("iso3", ""), row.get("source_id") or row.get("source") or "")
                if key not in out or period_end(period) > period_end(out[key]):
                    out[key] = period
    return out


def went_back(before: Path, after: Path) -> list[str]:
    old, new = newest_by_source(before), newest_by_source(after)
    return [f"{table} {iso} {source}: {period} -> {new.get((table, iso, source), 'gone')}"
            for (table, iso, source), period in sorted(old.items())
            if (table, iso, source) not in new or period_end(new[table, iso, source]) < period_end(period)]


def moved(work: Path) -> tuple[list[str], list[str]]:
    """(files that differ, the report: old -> new)."""
    from pipeline import refresh

    changed = []
    for rel in ar.DATA_DIRS:
        was, now = ar.files_under(ROOT / rel), ar.files_under(work / rel)
        changed += [f"{rel}/{n}" for n in sorted(set(was) | set(now))
                    if n not in was or n not in now or was[n].read_bytes() != now[n].read_bytes()]
    if not changed:
        return [], ["No figure moved."]
    rows: list[dict] = []
    _, flags = refresh.review(ROOT / "public" / "data", work / "public" / "data", rows)
    report = refresh.table(rows) or [f"No published figure moved; {len(changed)} data files did:",
                                     *[f"  {c}" for c in changed]]
    if flags:
        report += ["", "Look at these before committing:", *[f"- {f}" for f in flags[:20]]]
    return changed, report


def apply(work: Path, changed: list[str], found: list[Found]) -> None:
    """All or nothing: a copy of the data is kept until every file is in place."""
    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    snapshot = ar.OUT / "runs" / stamp / "snapshot"
    ar.save_snapshot(snapshot)
    write_text(ar.marker(), json.dumps({"snapshot": str(snapshot.relative_to(ar.ROOT))}) + "\n")
    try:
        for rel in changed:
            src, dest = work / rel, ROOT / rel
            if src.exists():
                dest.parent.mkdir(parents=True, exist_ok=True)
                tmp = dest.with_name(f".{dest.name}.new")
                shutil.copyfile(src, tmp)
                install(tmp, dest)
            else:
                dest.unlink()
        for f in found:
            dest = ROOT / f.target
            dest.parent.mkdir(parents=True, exist_ok=True)
            tmp = dest.with_name(f".{dest.name}.new")
            if f.body is None:
                shutil.copyfile(f.source, tmp)
            else:
                tmp.write_bytes(f.body)
            install(tmp, dest)
    except BaseException:
        ar.restore(snapshot)
        raise
    finally:
        ar.marker().unlink(missing_ok=True)
        shutil.rmtree(snapshot.parent, ignore_errors=True)


def rebuild(found: list[Found], py: str) -> int:
    with tempfile.TemporaryDirectory(prefix="refresh-local-") as tmp:
        work = make_copy(Path(tmp))
        survey = place(work, found)
        checks(work, py, found, survey)
        if back := went_back(ROOT / "data" / "clean", work / "data" / "clean"):
            raise Refused(f"The downloads saved on this computer are older than the figures in the project "
                          f"({'; '.join(back[:3])}), so nothing was installed: run `npm run refresh-data` first.")
        changed, report = moved(work)
        print("\n".join(["", "What moved (old -> new)", "", *report, ""]))
        apply(work, changed, found)
    for f in found:
        print(f"saved {f.target}")
    print(f"refresh:local: done, {len(changed)} data files updated. Nothing was committed."
          if changed or found else "refresh:local: nothing to change.")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--add", nargs="+", metavar="FILE", help="files you downloaded, to check and put in place")
    ap.add_argument("--list", action="store_true", help="only list the files and their age")
    ap.add_argument("--today", type=dt.date.fromisoformat, default=None, help="date ages are judged against")
    a = ap.parse_args(argv)
    lock = None
    try:
        if not a.add:
            print(shown(expected(a.today or dt.date.today())))
            if a.list:
                return 0
        lock = ar.take_lock()
        if lock is None:
            print("Another refresh is running on this project; try again when it has finished.")
            return 2
        if note := ar.recover():
            print(note)
        found = []
        for given in a.add or []:
            path = Path(given).expanduser()
            if not path.is_absolute():  # npm runs at the project root; the person typed from somewhere else
                path = Path(os.environ.get("INIT_CWD") or Path.cwd()) / path
            f = recognise(path)
            if already_there(f):
                print(f"{path.name}: {f.kind}: already in place, nothing changes.")
            else:
                print(f"{path.name}: {f.kind}")
                found.append(f)
        if len({f.target for f in found}) != len(found):
            raise Refused("Two of the files are the same kind; give one of each.")
        if a.add and not found:
            return 0
        return rebuild(found, ar.python_with_packages())
    except Refused as exc:
        print(f"Refused: {exc}" if a.add else str(exc))
        return 2
    except ar.StepFailed as exc:
        print(exc)
        return 2
    finally:
        if lock is not None:
            os.close(lock)


if __name__ == "__main__":
    probe = "import pydantic, xlrd, pytest, certifi, pypdf"
    venv = ROOT / ".venv" / "bin" / "python"
    if venv.exists() and Path(sys.prefix).resolve() != (ROOT / ".venv").resolve():
        if subprocess.run([sys.executable, "-c", probe], capture_output=True).returncode:
            os.execv(venv, [str(venv), __file__, *sys.argv[1:]])
    sys.exit(main())

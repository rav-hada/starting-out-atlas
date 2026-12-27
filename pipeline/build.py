"""Build the Starting Out Atlas data: fetch every source, write clean tables and the four step files.

Run from the project root (needs the packages in requirements.txt):
  python3 pipeline/build.py              fetch into data/raw/, then build
  python3 pipeline/build.py --offline    build from data/raw/ only, no network
  python3 pipeline/build.py --schemas    only export schemas/*.schema.json
  python3 pipeline/build.py --only step3_paid   rebuild one comparable table, then every step file
  python3 pipeline/build.py --verify     check the data files against data/clean/manifest.json, no network
                                         (--today YYYY-MM-DD judges age; --strict makes a stale source fail)

Outputs: data/clean/*.csv and manifest.json, public/data/<step>.json, schemas/<step>.schema.json
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import os
import subprocess
import sys
from datetime import date, datetime, timezone
from pathlib import Path

if __package__ in (None, ""):  # run as a script: make `pipeline` importable
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
    __package__ = "pipeline"

from pipeline import adapters, freshness, home, price_checks, registry, schemas, steps, tables  # noqa: E402
from pipeline.adapters import catalogue  # noqa: E402
from pipeline.adapters import steps as inputs  # noqa: E402
from pipeline.cache import Cache  # noqa: E402
from pipeline.config import CLEAN, COUNTRIES, PUBLIC, RAW, SCHEMAS, write_text  # noqa: E402
from pipeline.fallback import last_good_tables, read_csv, warning  # noqa: E402
from pipeline.harmonise import check_rows  # noqa: E402
from pipeline.harmonise import step1_job, step2_real_job, step3_paid, step4_life  # noqa: E402


# clean_tables' name for an input -> (the input, the part of its reply that is used)
TABLE_INPUTS = {name: (name, None) for name in (
    "youth_rate", "all_rate", "neet_share", "cpi_wb", "une", "neet", "ses", "lvps08", "pop_eu", "under", "unemp", "wages",
    "ad1", "us_rent", "cpi_u", "ca_living", "ca_overqual", "ca_rent")} | {
    "hourly": ("hourly_pay", 0), "duration": ("duration", None)}


def fetch_all(cache: Cache) -> dict:
    """Parse every input of the clean tables once, several at a time. Keys are the inputs `clean_tables` needs; a
    failed one is None."""
    jobs = {key: (lambda i=i: inputs.take(cache, i)) for key, (i, _) in TABLE_INPUTS.items()}
    out = {}
    for key, (value, error) in cache.run(jobs).items():
        name, part = TABLE_INPUTS[key]
        out[key] = value if error or part is None else value[part]
        if error:
            source = inputs.BY_ID[name].source
            cache.warnings.append(warning(source, str(error), ()))
            print(f"warning: {source}: {error}; will fall back to last-good clean tables if they exist",
                  file=sys.stderr)
    out["dur"], out["dur_src"], out["dur_breaks"] = out.pop("duration") or (None, None, None)
    return out


def _need(s: dict, *keys):
    return all(s.get(k) is not None for k in keys)


def clean_tables(s: dict, clean_dir: Path | None = None, last_good: Path | None = None) -> dict[str, list[dict]]:
    """Build clean tables. If a source failed, reuse the last-good CSV for the tables that need it."""
    last_good = last_good or clean_dir or CLEAN
    wages = tables.grad_wages_us(s["wages"]) if s.get("wages") is not None else None
    built = {}
    plan = {
        "jobless": (_need(s, "youth_rate", "all_rate", "une"),
                    lambda: tables.jobless(s["youth_rate"], s["all_rate"], s["une"])),
        "neet": (_need(s, "neet", "neet_share"), lambda: tables.neet(s["neet"], s["neet_share"])),
        "pay": (_need(s, "hourly", "cpi_wb", "ses"), lambda: tables.pay(s["hourly"], s["cpi_wb"], s["ses"])),
        "cpi": (_need(s, "cpi_wb"), lambda: tables.cpi(s["cpi_wb"])),
        "us_cpi": (_need(s, "cpi_u"), lambda: tables.us_cpi(s["cpi_u"])),
        "long_jobless": (_need(s, "dur", "dur_src", "dur_breaks"),
                         lambda: tables.long_jobless(s["dur"], s["dur_src"], s["dur_breaks"])),
        "grads_us_monthly": (_need(s, "under", "unemp"),
                             lambda: tables.grads_us_monthly(s["under"], s["unemp"])),
        "grad_wages_us": (wages is not None, lambda: wages),
        "rent": (_need(s, "us_rent", "ca_rent"), lambda: tables.rent(s["us_rent"], s["ca_rent"])),
        "rent_share_us": (wages is not None and _need(s, "us_rent", "cpi_u"),
                          lambda: tables.rent_share_us(s["us_rent"], wages, s["cpi_u"])),
        "overqualification_ca": (_need(s, "ca_overqual"),
                                 lambda: tables.overqualification_ca(s["ca_overqual"])),
        "living_with_parents": (_need(s, "ad1", "ca_living", "lvps08", "pop_eu"),
                                lambda: tables.living_with_parents(s["ad1"], s["ca_living"], s["lvps08"],
                                                                   s["pop_eu"])),
    }
    missing = []
    for name, (ok, make) in plan.items():
        if ok:
            built[name] = make()
            continue
        recovered = last_good_tables(last_good, [name])
        if name in recovered:
            built[name] = recovered[name]
            missing.append(name)
        else:
            raise RuntimeError(f"{name}: source failed and no last-good clean table exists")
    if missing:
        print(f"warning: reused last-good clean tables for {', '.join(missing)}", file=sys.stderr)
    return built


HARMONISE = {"step1_job": step1_job, "step2_real_job": step2_real_job, "step3_paid": step3_paid,
             "step4_life": step4_life}


def comparable_tables(cache: Cache, last_good: Path | None = None,
                      only: tuple[str, ...] | None = None) -> dict[str, list[dict]]:
    """data/clean/comparable_<step>.csv: every country in one shape (see pipeline/harmonise)."""
    last_good = last_good or CLEAN
    jobs = {name: (lambda mod=mod: check_rows(mod.build(cache), mod.MEASURES))
            for name, mod in HARMONISE.items() if not only or name in only}
    out = {}
    for name, (rows, error) in cache.run(jobs).items():
        table = f"comparable_{name}"
        if error:
            path = Path(last_good) / f"{table}.csv"
            if not path.exists():
                raise error
            cache.warnings.append(warning(name, str(error), [table]))
            print(f"warning: {table}: {error}; using last-good {path}", file=sys.stderr)
            rows = read_csv(path)
        if rows:
            out[table] = rows
    return out


def write_public(path: Path, doc: dict) -> dict:
    """Write one public file. `meta.built` is the day the file's data last changed: a rebuild that finds the
    same figures keeps the old date, so the same inputs always give the same bytes."""
    if path.exists():
        old = json.loads(path.read_text())
        date = old.get("meta", {}).get("built")
        if date and {**old, "meta": {**old["meta"], "built": None}} == {**doc, "meta": {**doc["meta"], "built": None}}:
            doc = {**doc, "meta": {**doc["meta"], "built": date}}
    write_text(path, json.dumps(doc, indent=1, ensure_ascii=False) + "\n")
    return doc


def write_csv(path: Path, rows: list[dict]) -> None:
    if not rows:
        raise ValueError(f"{path.name}: no rows; a source returned nothing")
    out = io.StringIO()
    w = csv.DictWriter(out, fieldnames=list(rows[0]), lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
    write_text(path, out.getvalue())


def read_clean(clean_dir: Path) -> dict[str, list[dict]]:
    """Read clean tables back, so step files are built only from what is on disk."""
    tables_ = {}
    for p in sorted(clean_dir.glob("*.csv")):
        with open(p, newline="") as f:
            tables_[p.stem] = list(csv.DictReader(f))
    return tables_


def export_schemas(schema_dir: Path = SCHEMAS) -> None:
    schema_dir.mkdir(parents=True, exist_ok=True)
    for name in [*schemas.FILES, *schemas.TOOLS]:
        write_text(schema_dir / f"{name}.schema.json", json.dumps(schemas.json_schema(name), indent=2) + "\n")


def data_files(clean_dir: Path, public_dir: Path, schema_dir: Path) -> dict[str, str]:
    return adapters.file_digests({"clean": (clean_dir, "*.csv"), "public": (public_dir, "*.json"),
                                  "schemas": (schema_dir, "*.json")})


def write_manifest(cache: Cache, clean_dir: Path, public_dir: Path, schema_dir: Path = SCHEMAS) -> None:
    """data/clean/manifest.json. An input this run did not read, or could not, keeps the period it had."""
    path = clean_dir / adapters.MANIFEST
    old = json.loads(path.read_text())["inputs"] if path.exists() else []
    newest_of = {e["id"]: e["newest"] for e in old} | getattr(cache, "newest_of", {})
    doc = adapters.manifest(catalogue.ADAPTERS, read_clean(clean_dir), catalogue.INPUTS, newest_of,
                            data_files(clean_dir, public_dir, schema_dir))
    write_text(path, json.dumps(doc, indent=1, ensure_ascii=False) + "\n")


def verify(clean_dir: Path = CLEAN, public_dir: Path = PUBLIC, schema_dir: Path = SCHEMAS, today: date | None = None,
           strict: bool = False) -> int:
    """Compare the files on disk with the manifest. No network. 1 when something does not match (or, with
    `strict`, is too old)."""
    path = clean_dir / adapters.MANIFEST
    try:
        saved = json.loads(path.read_text())
        wrong, stale = adapters.verify(saved, catalogue.ADAPTERS, read_clean(clean_dir),
                                       data_files(clean_dir, public_dir, schema_dir), today or date.today())
    except (OSError, ValueError, KeyError) as e:
        wrong, stale = [f"{path.name}: cannot be read ({e!r})"], []
    for line in stale:
        print(f"{'error' if strict else 'warning'}: stale: {line}", file=sys.stderr)
    for line in wrong:
        print(f"error: {line}", file=sys.stderr)
    failed = bool(wrong) or (strict and bool(stale))
    print(f"verify: {'FAILED' if failed else 'passed'}: {len(wrong)} mismatches, {len(stale)} stale")
    return int(failed)


def build(raw_dir: Path = RAW, clean_dir: Path = CLEAN, public_dir: Path = PUBLIC, offline: bool = False,
          built: str | None = None, only: tuple[str, ...] | None = None) -> dict[str, dict]:
    """`only` rebuilds just those comparable tables and keeps every other clean table as it is on disk."""
    cache = Cache(raw_dir, offline=offline)
    clean_dir.mkdir(parents=True, exist_ok=True)
    public_dir.mkdir(parents=True, exist_ok=True)
    last_good = clean_dir if any(clean_dir.glob("*.csv")) else CLEAN
    if only:
        unknown = set(only) - set(HARMONISE)
        if unknown:
            raise SystemExit(f"--only: unknown table {', '.join(sorted(unknown))}; choose from {', '.join(HARMONISE)}")
        tables_ = comparable_tables(cache, last_good, only)
    else:
        tables_ = (clean_tables(fetch_all(cache), clean_dir, last_good) | comparable_tables(cache, last_good)
                   | adapters.run(catalogue.ADAPTERS, cache, last_good))
    if "comparable_step3_paid" in tables_:
        tables_ |= price_checks.clean_tables(tables_["comparable_step3_paid"], cache)
    for name, rows in tables_.items():
        if rows:
            write_csv(clean_dir / f"{name}.csv", rows)
        else:  # every source of this table is switched off: its old rows go too
            (clean_dir / f"{name}.csv").unlink(missing_ok=True)
    cache.commit()  # save downloads only once every source parsed and every table was built
    t = read_clean(clean_dir)
    built = built or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    out = {}
    for name, make in steps.STEPS.items():
        doc = schemas.FILES[name].model_validate(make(t, built)).model_dump(mode="json", exclude_none=True)
        out[name] = write_public(public_dir / f"{name}.json", doc)
    if all(n in t for n in home.TABLES):
        doc = schemas.HomeAffordability.model_validate(home.make(t, built, home.SOURCES)).model_dump(
            mode="json", exclude_none=True)
        write_public(public_dir / "home-affordability.json", doc)
        print("home-affordability: " + "; ".join(f"{c['name']} {len(c['cities'])} cities, rate {c['rate']['value'] if 'rate' in c else 'typed'}%"
                                                 for c in doc["countries"]))
    if all(n in t for n in price_checks.TABLES):
        unread = [iso for iso in COUNTRIES if iso not in {r["iso3"] for r in t["inflation_methods"]}]
        if unread:  # read by hand, so it can lag behind the country list; the last full file is kept
            print(f"note: price_checks: price-checks.json not rebuilt; no entry yet for {', '.join(unread)}",
                  file=sys.stderr)
        else:
            doc = schemas.PriceChecks.model_validate(price_checks.make(t, built)).model_dump(mode="json",
                                                                                            exclude_none=True)
            write_public(public_dir / "price-checks.json", doc)
            for name, doc in registry.make(public_dir, built).items():
                write_public(public_dir / f"{name}.json", schemas.TOOLS[name].model_validate(doc).model_dump(
                    mode="json", exclude_none=True))
    if clean_dir.resolve() == CLEAN.resolve():  # a build into a scratch folder leaves the repository alone
        freshness.write(t)
    write_manifest(cache, clean_dir, public_dir)
    for source, why in sorted(set(cache.notes)):
        print(f"note: {source}: {' '.join(why.split())}", file=sys.stderr)
    if cache.stale:
        print(f"warning: built with saved copies for {', '.join(sorted(cache.stale))}", file=sys.stderr)
    if cache.warnings:
        warnings = sorted(cache.warnings, key=lambda w: (w.get("source_file", ""), w.get("source", "")))
        print("warning: " + json.dumps({"fallback_warnings": warnings}, ensure_ascii=False), file=sys.stderr)
    return out


def dream_memory() -> None:
    """Refresh MEMORY.md from state/episodes.jsonl with the tool MEMORY_DREAM_BIN names, if any. Never blocks."""
    tool = Path(os.environ.get("MEMORY_DREAM_BIN", ""))
    if not tool.is_file():
        return
    root = Path(__file__).resolve().parent.parent
    try:
        r = subprocess.run([sys.executable, str(tool), "--root", str(root), "dream", "--apply"],
                           capture_output=True, text=True, timeout=60)
        last = (r.stdout.strip().splitlines() or ["no output"])[-1]
        print(f"memory: {last}" if r.returncode == 0 else f"memory: dream skipped ({last})", file=sys.stderr)
    except (OSError, subprocess.SubprocessError) as e:
        print(f"memory: dream skipped ({e})", file=sys.stderr)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--offline", action="store_true", help="use data/raw only, no network")
    ap.add_argument("--schemas", action="store_true", help="only export the JSON Schemas")
    ap.add_argument("--only", nargs="+", metavar="TABLE", help="rebuild only these comparable tables "
                    f"({', '.join(HARMONISE)}); the other clean tables are reused from disk")
    ap.add_argument("--verify", action="store_true", help="only check the data files against the manifest")
    ap.add_argument("--today", type=date.fromisoformat, help="date that ages are judged against (YYYY-MM-DD)")
    ap.add_argument("--strict", action="store_true", help="with --verify: a stale source fails the check")
    a = ap.parse_args(argv)
    if a.verify:  # before the schema export, which would repair what is being checked
        return verify(today=a.today, strict=a.strict)
    export_schemas()
    if a.schemas:
        print(f"schemas -> {SCHEMAS.relative_to(SCHEMAS.parent)}/")
        return 0
    docs = build(offline=a.offline, only=tuple(a.only) if a.only else None)
    for name, d in docs.items():
        h = d["headline"]
        print(f"{name}: {len(d['series'])} series; {h['country']} {h['baseline_year']} {h['baseline_value']:,} "
              f"-> {h['year']} {h['value']:,} {h['unit']}")
    dream_memory()
    return 0


if __name__ == "__main__":
    sys.exit(main())

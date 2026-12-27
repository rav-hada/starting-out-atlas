"""The adapter contract: every source plugs into the pipeline the same way.

An adapter is one declaration (`Adapter`) in one module of this package. It says which clean table it feeds, for which
countries, from which published sources, how old its newest figure may be, where its series break, and whether a switch
turns it on. `run()` does the rest, the same for all of them:

  enabled?  no  -> it adds nothing, and its old rows leave the table too
            yes -> fetch -> check against the table's contract -> sort by the table's key
  fetch or check fails -> its rows from the last good table are kept, and the run says so
  no last good rows    -> `optional` adapters are left out with a warning; any other one stops the build

The same inputs always give the same rows in the same order, so the same bytes and the same digest. `manifest()` writes
those digests down with the newest period and the breaks; nothing in it depends on the clock. `verify()` reads the
files back and compares them with the manifest, without the network.

An adapter with `local` reads files that only a person can download (a free login), so most checkouts and CI do not
have them. While they are absent it adds nothing new, keeps the rows it put into the last good table, says nothing,
and the manifest shows `waiting for files` when it has no rows at all. The manifest depends on the rows only, never on
whether the files happen to be on this machine.

Adapter ids are "<source>" or "<source>:<what>": the part before the colon is the name a failure is reported under
(and the name data/refresh_schedule.json knows).

A source whose reply is not one clean table (the inputs of the four step tables) is an `Input`: the same declaration
without a Table, with a check on what came back.

To add a source: write its reader in pipeline/sources/, declare an ADAPTERS or INPUTS tuple in a module here, add the
module to pipeline/adapters/catalogue.py. Nothing else in the pipeline has to change.
"""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import math
import os
import re
import sys
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path

from ..config import period_end
from ..fallback import last_good_tables, warning


class ContractError(ValueError):
    """An adapter returned something its table does not allow."""


@dataclass(frozen=True)
class Table:
    """The input/output contract of one clean table."""
    name: str
    columns: tuple[str, ...]
    key: tuple[str, ...]                                   # identifies one row, and orders the file
    period: str = "date"                                   # the column that dates a row; "" for undated rules
    ranges: dict[str, tuple[float, float]] = field(default_factory=dict)  # column -> lowest and highest plausible value

    def check(self, rows: list[dict], who: str) -> list[dict]:
        if not rows:
            raise ContractError(f"{who}: returned no rows for {self.name}")
        seen = set()
        for r in rows:
            if set(r) != set(self.columns):
                raise ContractError(f"{who}: columns {sorted(r)} are not those of {self.name}")
            for col, (low, high) in self.ranges.items():
                if r[col] in ("", None):
                    continue
                if not low <= float(r[col]) <= high:
                    raise ContractError(f"{who}: {col} {r[col]} is outside {low} to {high} in {r}")
            k = tuple(str(r[c]) for c in self.key)
            if k in seen:
                raise ContractError(f"{who}: {self.name} has two rows for {k}")
            seen.add(k)
        return [{c: r[c] for c in self.columns} for r in rows]


@dataclass(frozen=True)
class Break:
    """A year or month from which a series is made differently. `spliced`: the publisher itself links old and new, so a
    change across it may be shown with a note. Not spliced: no change may ever be worked out across it."""
    iso3: str
    period: str
    what: str
    spliced: bool = False


@dataclass(frozen=True)
class Switch:
    """An environment variable that turns an adapter on or off, with the reason a reader of the code needs."""
    env: str
    default: bool
    why: str

    def on(self) -> bool:
        value = os.environ.get(self.env, "").strip().lower()
        if value in ("", "default"):
            return self.default
        if value in ("1", "true", "yes", "on"):
            return True
        if value in ("0", "false", "no", "off"):
            return False
        raise ContractError(f"{self.env}={value!r}: use 1 or 0")


@dataclass(frozen=True)
class Adapter:
    id: str
    table: Table
    countries: tuple[str, ...]
    sources: tuple[dict, ...]                              # {"id", "name", "url"} as credited on the site
    fetch: Callable[..., list[dict]]                       # fetch(cache, done) -> rows; `done` holds tables built before
    max_age_months: int | None = None                      # newest period may be this old; None for rules and one-off files
    breaks: tuple[Break, ...] = ()
    switch: Switch | None = None
    optional: bool = False                                 # may be missing without stopping the build
    needs: tuple[str, ...] = ()                            # tables that must be built first
    local: Callable[[], bool] | None = None                # hand-downloaded input: are its files here?

    def enabled(self) -> bool:
        return self.switch is None or self.switch.on()

    def owns(self, row: dict) -> bool:
        """Is this row of a saved table ours? By country and source, so two adapters may share a country."""
        return row["iso3"] in self.countries and row.get("source_id", "") in {s["id"] for s in self.sources} | {""}


@dataclass(frozen=True)
class Input:
    """One reply that the harmonisers or the step tables read, in whatever shape its parser gives."""
    id: str
    source: str                                            # the name a failure is reported under
    countries: tuple[str, ...]
    sources: tuple[dict, ...]
    fetch: Callable[..., object]                           # fetch(cache) -> data
    has_2019: bool = True                                  # the site compares with 2019; censuses may not have it
    figures: bool = True                                   # False for a list of flags, which may rightly be empty
    max_age_months: int | None = None
    breaks: tuple[Break, ...] = ()

    def check(self, data) -> str:
        """The newest period in the reply; raises if the reply holds no dated figure, or no 2019 where it must."""
        found = set(periods(data))
        if not found:
            raise ContractError(f"{self.id}: the reply holds no dated figure")
        if self.has_2019 and not any(p.startswith("2019") for p in found):
            raise ContractError(f"{self.id}: the reply has no figure for 2019")
        return newest(found)


PERIOD = re.compile(r"(19[5-9]\d|20\d\d)(-\d\d(-\d\d)?|-Q[1-4])?")


def periods(data):
    """Every period named in a parsed reply: year-like keys (alone or inside a tuple) and the `year`, `date` or `time`
    of a row. What sits under a year is not searched: occupation codes look like years."""
    def of(v):
        return str(v) if isinstance(v, (int, str)) and PERIOD.fullmatch(str(v)) else None

    if isinstance(data, dict):
        row = [p for k in ("year", "date", "time") if k in data and (p := of(data[k]))]
        if row:
            yield from row
            return
        for key, value in data.items():
            named = [p for k in (key if isinstance(key, tuple) else (key,)) if (p := of(k))]
            if named:
                yield from named
            else:
                yield from periods(value)
    elif isinstance(data, (list, tuple, set)):
        for item in data:
            yield from periods(item)


def newest(values) -> str | None:
    """The period that ends last."""
    return max((str(v) for v in values), key=lambda v: (period_end(v) or dt.date.min, v), default=None)


def first_unlinked(breaks, iso: str, base: int = 2019) -> int | None:
    """The first year a series may not be set against `base`: an unspliced break after it."""
    return min((int(b.period[:4]) for b in breaks
                if b.iso3 == iso and not b.spliced and int(b.period[:4]) > base), default=None)


def years(breaks) -> set[tuple[str, int]]:
    """{(iso3, year)}, the shape the harmonisers flag rows with."""
    return {(b.iso3, int(b.period[:4])) for b in breaks}


def digest(rows: list[dict]) -> str:
    """The same rows give the same digest, whether they come from an adapter or back from the CSV file."""
    text = "\n".join(json.dumps({k: "" if v is None else str(v) for k, v in r.items()}, sort_keys=True, ensure_ascii=False)
                     for r in rows)
    return hashlib.sha256(text.encode()).hexdigest()


def ordered(table: Table, rows: list[dict]) -> list[dict]:
    """By the table's key; numbers as numbers, so 90 comes before 100. A fresh row and one read back from the CSV file
    (None or "", 2.5 or "2.5") sort the same."""
    def part(v):
        v = "" if v is None else str(v)
        try:
            number = float(v)
        except ValueError:
            return (1, 0.0, v)
        return (0, number, v) if math.isfinite(number) else (1, 0.0, v)  # a place called "Nan" is a name
    return sorted(rows, key=lambda r: tuple(part(r[c]) for c in table.key))


def run(adapters, cache, last_good_dir) -> dict[str, list[dict]]:
    """{table name: rows} from every adapter that is switched on. A table left with no rows (all its adapters off)
    comes back empty, so the caller can remove the old file."""
    adapters = tuple(adapters)
    ids = [a.id for a in adapters]
    if len(set(ids)) != len(ids):
        raise ContractError(f"two adapters share an id: {sorted({i for i in ids if ids.count(i) > 1})}")
    shapes = {(a.table.name, a.table.columns, a.table.key) for a in adapters}
    if len(shapes) != len({a.table.name for a in adapters}):
        raise ContractError("two adapters declare one table with different columns or keys")
    if unknown := {n for a in adapters for n in a.needs} - {a.table.name for a in adapters}:
        raise ContractError(f"no adapter builds {', '.join(sorted(unknown))}")
    done: dict[str, list[dict]] = {}
    left = [a for a in adapters if a.enabled()]
    for a in adapters:
        if a not in left:
            print(f"note: {a.id} is switched off ({a.switch.env}): {a.switch.why}", file=sys.stderr)
    for a in [a for a in left if a.local and not a.local()]:  # no files here: what was built with them stays
        done.setdefault(a.table.name, []).extend(_saved(a, last_good_dir))
        left.remove(a)
    while left:
        waiting = {a.table.name for a in left}
        ready = [a for a in left if not set(a.needs) & (waiting - {a.table.name})]
        if not ready:
            raise ContractError(f"adapters wait for each other: {', '.join(a.id for a in left)}")
        jobs = {a.id: (lambda a=a: _fetched(a, cache, done)) for a in ready}
        for a, (rows, error) in zip(ready, cache.run(jobs).values()):
            if error:
                rows = _saved(a, last_good_dir)
                cache.warnings.append(warning(a.id.split(":")[0], str(error), [a.table.name] if rows else []))
                if not rows and not a.optional:
                    raise RuntimeError(f"{a.id}: {error}; and no last good rows in {a.table.name} for "
                                       f"{', '.join(a.countries)}") from error
                print(f"warning: {a.id}: {error}" + ("" if rows else "; left out"), file=sys.stderr)
                for iso in sorted({r["iso3"] for r in rows}):
                    print(f"warning: reused last-good {a.table.name} for {iso}", file=sys.stderr)
            done.setdefault(a.table.name, []).extend(rows)
        left = [a for a in left if a not in ready]
    by_name = {a.table.name: a.table for a in adapters}
    out = {name: ordered(table, done.get(name, [])) for name, table in by_name.items()}
    for name, rows in out.items():
        if rows:
            by_name[name].check(rows, name)  # two adapters may not claim the same row
    return out


def _saved(a: Adapter, last_good_dir) -> list[dict]:
    """This adapter's rows in the last good copy of its table."""
    saved = last_good_tables(last_good_dir, [a.table.name]).get(a.table.name, [])
    return [{c: r.get(c, "") for c in a.table.columns} for r in saved if a.owns(r)]


def _fetched(a: Adapter, cache, done) -> list[dict]:
    rows = a.table.check(a.fetch(cache, done), a.id)
    if stray := next((r for r in rows if not a.owns(r)), None):  # it would vanish at the next failure
        raise ContractError(f"{a.id}: a row outside its declared countries and sources: {stray}")
    return rows


MANIFEST = "manifest.json"


def file_digests(folders: dict[str, tuple[Path, str]]) -> dict[str, str]:
    """{"clean/cpi.csv": sha256 of its bytes, ...} for {label: (folder, pattern)}."""
    return {f"{label}/{p.name}": hashlib.sha256(p.read_bytes()).hexdigest()
            for label, (folder, pattern) in folders.items() for p in sorted(Path(folder).glob(pattern))
            if p.name != MANIFEST}


def _breaks(breaks) -> list[dict]:
    return [{"iso3": b.iso3, "period": b.period, "what": b.what, "spliced": b.spliced} for b in breaks]


def _rows_of(a: Adapter, tables, enabled: bool) -> list[dict]:
    return [r for r in tables.get(a.table.name, []) if a.owns(r)] if enabled else []


def manifest(adapters, tables: dict[str, list[dict]], inputs=(), newest_of: dict[str, str] | None = None,
             files: dict[str, str] | None = None) -> dict:
    """What each adapter put into the clean tables, from the tables as they stand on disk, what each input held, and
    a digest of every file. No clock, no run id."""
    entries = []
    for a in sorted(adapters, key=lambda a: a.id):
        rows = _rows_of(a, tables, a.enabled())
        entries.append({
            "id": a.id, "table": a.table.name, "countries": sorted(a.countries), "enabled": a.enabled(),
            "switch": a.switch.env if a.switch else None, "rows": len(rows),
            "newest": newest(r[a.table.period] for r in rows) if a.table.period else None,
            "max_age_months": a.max_age_months, "breaks": _breaks(a.breaks),
            "sha256": digest(rows) if rows else None,
            **({"status": "waiting for files"} if a.local and a.enabled() and not rows else {}),
        })
    return {"adapters": entries,
            "inputs": [{"id": i.id, "source": i.source, "countries": sorted(i.countries),
                        "newest": (newest_of or {}).get(i.id), "max_age_months": i.max_age_months,
                        "breaks": _breaks(i.breaks)} for i in sorted(inputs, key=lambda i: i.id)],
            "tables": {name: digest(rows) for name, rows in sorted(tables.items())},
            "files": dict(sorted((files or {}).items()))}


def verify(saved: dict, adapters, tables, files: dict[str, str], today: dt.date) -> tuple[list[str], list[str]]:
    """(what does not match the manifest, what is older than its declaration allows). The switches are read from the
    manifest, not from the environment: a build made with one on verifies anywhere."""
    wrong = [f"{name}: {'missing' if name not in files else 'not in the manifest' if name not in saved['files'] else 'changed'}"
             for name in sorted(set(saved["files"]) | set(files)) if saved["files"].get(name) != files.get(name)]
    entries = {e["id"]: e for e in saved["adapters"]}
    declared = {a.id: a for a in adapters}
    wrong += [f"{i}: adapter is not in {'the manifest' if i in declared else 'the catalogue'}"
              for i in sorted(set(entries) ^ set(declared))]
    stale = []
    for i in sorted(set(entries) & set(declared)):
        a, e = declared[i], entries[i]
        rows = _rows_of(a, tables, e["enabled"])
        if (digest(rows) if rows else None) != e["sha256"]:
            wrong.append(f"{i}: its rows in {a.table.name} do not match the manifest")
        if rows and a.table.period:
            stale += _age(i, newest(r[a.table.period] for r in rows), a.max_age_months, today)
    for e in saved["inputs"]:
        stale += _age(e["id"], e["newest"], e["max_age_months"], today)
    return wrong, stale


def _age(who: str, period: str | None, limit: int | None, today: dt.date) -> list[str]:
    end = period_end(period) if period else None
    if limit is None or end is None:
        return []
    age = (today - end).days / 30.4375
    return [f"{who}: newest figure {period} is {age:.0f} months old (limit {limit})"] if age > limit else []

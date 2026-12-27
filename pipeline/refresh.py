"""Review a data refresh: what changed in the published files, and whether a person must look.

  python pipeline/refresh.py BEFORE_DIR AFTER_DIR [--log build.log] [--out summary.md] [--json review.json]

BEFORE_DIR and AFTER_DIR hold public/data before and after the rebuild: the four step files,
home-affordability.json ("Can I buy?") and price-checks.json.
Writes a short markdown summary (new periods, revised values, sources that failed).
Exit 0: safe to publish. Exit 3: needs a person first, because something looks like a broken
download or a changed file layout rather than news:
- step files: a value revised or a headline moving by more than REVISION_LIMIT, a new year far from the
  year before, many values moving the same way at once, values or countries disappearing, a latest year
  going backwards;
- home and price files: a value revised for the same period by more than the limit, a new period far from
  the one before (loan rates and tax rates are limited in percentage points, money by share), a country,
  city, rent or other figure disappearing, a period going backwards;
- a source failing several runs in a row.
"""
from __future__ import annotations

import argparse
import bisect
import json
import re
import sys
from pathlib import Path

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from pipeline.config import COUNTRIES, write_text  # noqa: E402
from pipeline.schemas import FILES  # noqa: E402

REVISION_LIMIT = 0.15  # a past value moving by more than 15% is not a routine revision
NEW_YEAR_LIMIT = 0.5   # a new year more than 50% away from the year before is checked first
BROAD_SHIFT = 0.05     # most values of one series moving 5%+ in one direction: a unit change?
MAX_LISTED = 40       # GitHub caps an issue or pull request body at 65,536 characters
STALE_RUNS = 3         # a source served from a saved or last-good copy this many runs in a row needs a look
NEW_PERIOD_LIMIT = 0.25  # home prices, rents and pay: a new period more than 25% from the last is checked first
RATE_LIMIT = 1.5       # loan rates, in percentage points (a rate of 4% may move to 5.5%, not beyond)
TAX_RATE_LIMIT = 5.0   # tax rates, in percentage points
MAX_ROWS = 30          # rows of the "What changed" table

# Order of the "What changed" table: what a reader sees first comes first.
HEADLINE, HOME_MAIN, LATEST, HOME_OTHER, PAST = range(5)


def _load(d: Path, name: str) -> dict | None:
    p = d / f"{name}.json"
    return json.loads(p.read_text()) if p.exists() else None


def _points(doc: dict) -> dict[tuple, float]:
    """Every published value: (part, id or measure, country, year) -> value."""
    out = {}
    for s in doc.get("series", []):
        for p in s["points"]:
            out[("series", s["id"], s["country"], p["year"])] = p["value"]
    for s in doc.get("comparison", []):
        for p in s["points"]:
            out[("comparison", s["measure"], s["country"], p["year"])] = p["value"]
    return out


def _reaches(doc: dict) -> dict[tuple, str]:
    """Every published value that says how far it reaches: (part, id or measure, country, year) -> `through`."""
    return {(part, s[name], s["country"], p["year"]): p["through"]
            for part, name in (("series", "id"), ("comparison", "measure"))
            for s in doc.get(part, []) for p in s["points"] if p.get("through")}


def _far(a: float, b: float, limit: float) -> bool:
    return abs(b - a) > limit * max(abs(a), 1e-9)


def review(before: Path, after: Path, rows: list | None = None) -> tuple[list[str], list[str]]:
    """Returns (changes, flags): plain lines for the summary; flags make a person look first.
    Every changed figure is also appended to `rows` (see `row`), for the "What changed" table."""
    rows = [] if rows is None else rows
    changes, flags = [], []
    for name in FILES:
        old, new = _load(before, name), _load(after, name)
        if old is None and new is None:
            continue
        if new is None:
            flags.append(f"{name}: step file missing after the rebuild")
            continue
        if old is None:
            changes.append(f"{name}: new step file")
            continue
        _review_step(name, old, new, changes, flags, rows)
    for name, figures in (("home-affordability", _home_figures), ("price-checks", _check_figures)):
        old, new = _load(before, name), _load(after, name)
        if new is None:
            if old is not None:
                flags.append(f"{name}: file missing after the rebuild")
        elif old is None:
            changes.append(f"{name}: new file")
        else:
            _review_figures(figures(old), figures(new), changes, flags, rows)
    return changes, flags


def row(rows: list, rank: int, what: str, old, new, period: str) -> None:
    rel = abs(new - old) / max(abs(old), 1e-9) if isinstance(old, (int, float)) and isinstance(new, (int, float)) else 1.0
    rows.append({"rank": rank, "rel": rel, "what": what, "old": old, "new": new, "period": period})


def _review_step(name: str, old: dict, new: dict, changes: list, flags: list, rows: list) -> None:
    title = new.get("meta", {}).get("title", name)
    h0, h1 = old["headline"], new["headline"]
    if (h0["year"], h0["value"]) != (h1["year"], h1["value"]):
        line = (f"{name} headline ({h1['country']}): {h0['year']} {h0['value']:,} → "
                f"{h1['year']} {h1['value']:,} {h1['unit']}")
        row(rows, HEADLINE, f"{title}, headline: {h1['label']}", h0["value"], h1["value"], f"{h0['year']} → {h1['year']}")
        if h1["year"] < h0["year"] or _far(h0["value"], h1["value"], REVISION_LIMIT):
            flags.append(line + " (moved more than the review limit)")
        else:
            changes.append(line)
    c0 = {c["country"]: c for c in old.get("compared", [])}
    c1 = {c["country"]: c for c in new.get("compared", [])}
    if lost := sorted(set(c0) - set(c1)):
        flags.append(f"{name}: countries dropped out of the comparison: {', '.join(lost)}")
    for iso in sorted(set(c1) - set(c0)):
        changes.append(f"{name}: {iso} joins the comparison")
    for iso in sorted(set(c0) & set(c1)):
        a, b = c0[iso], c1[iso]
        if a.get("no_comparable_data") or b.get("no_comparable_data") or "year" not in a or "year" not in b:
            if bool(a.get("no_comparable_data")) != bool(b.get("no_comparable_data")):
                flags.append(f"{name} {iso}: comparable-data status changed")
            continue
        if b["year"] > a["year"]:
            changes.append(f"{name} {iso}: new latest year {b['year']} = {b['value']:,} {b['unit']} "
                           f"(was {a['year']} = {a['value']:,})")
        elif b["year"] < a["year"]:
            flags.append(f"{name} {iso}: latest year went back from {a['year']} to {b['year']}")
    p0, p1 = _points(old), _points(new)

    def label(key):
        return f"{COUNTRIES.get(key[2], key[2])}, {str(key[1]).replace('_', ' ')} ({title})"

    moved: dict[tuple, list[float]] = {}
    for key in sorted(set(p0) & set(p1), key=str):
        a, b = p0[key], p1[key]
        if a == b:
            continue
        moved.setdefault(key[:3], []).append((b - a) / max(abs(a), 1e-9))
        if key[0] == "comparison":
            row(rows, PAST, label(key) + ", revised", a, b, str(key[3]))
        if _far(a, b, REVISION_LIMIT):
            flags.append(f"{name}: {key[1]} {key[2]} {key[3]} revised {a:,} → {b:,} "
                         f"(more than {REVISION_LIMIT:.0%})")
    if moved:
        changes.append(f"{name}: {sum(map(len, moved.values()))} past values revised by the publishers")
    common: dict[tuple, int] = {}
    for key in set(p0) & set(p1):
        common[key[:3]] = common.get(key[:3], 0) + 1
    for series, shifts in sorted(moved.items(), key=str):  # one source changing unit or definition
        if common[series] < 4:
            continue
        for sign, word in ((1, "up"), (-1, "down")):
            if sum(1 for m in shifts if sign * m >= BROAD_SHIFT) > common[series] / 2:
                flags.append(f"{name}: {series[1]} {series[2]}: most values moved {word} by "
                             f"{BROAD_SHIFT:.0%} or more at once (a change of unit or definition?)")
    if gone := sorted(set(p0) - set(p1), key=str):
        flags.append(f"{name}: {len(gone)} published values disappeared, e.g. "
                     f"{gone[0][1]} {gone[0][2]} {gone[0][3]}")
    # A source that answers with fewer months leaves the year in place and quietly moves its window back.
    r0, r1 = _reaches(old), _reaches(new)
    back = [k for k in sorted(set(r0) & set(r1), key=str)
            if (a := when(r0[k])) and (b := when(r1[k])) and b < a]
    if back:
        k = back[0]
        flags.append(f"{name}: {len(back)} values now stop earlier than before, e.g. {k[1]} {k[2]} {k[3]}: "
                     f"{r0[k]} → {r1[k]}")
    added = sorted(set(p1) - set(p0), key=str)
    if added:
        changes.append(f"{name}: {len(added)} new values")
    years: dict[tuple, list[int]] = {}  # each series' years, to find the one before a new value
    for k in sorted(p1, key=lambda k: k[3]):
        years.setdefault(k[:3], []).append(k[3])
    for key in added:
        had = years[key[:3]]
        before_it = bisect.bisect_left(had, key[3])
        if before_it:
            last = (*key[:3], had[before_it - 1])
            if key[0] == "comparison":
                row(rows, LATEST, label(key), p1[last], p1[key], f"{last[3]} → {key[3]}")
            if _far(p1[last], p1[key], NEW_YEAR_LIMIT):
                flags.append(f"{name}: {key[1]} {key[2]} new year {key[3]} = {p1[key]:,}, "
                             f"far from {last[3]} = {p1[last]:,}")


# ---- home-affordability.json and price-checks.json: single figures with a period ----

_MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october",
           "november", "december"]


def when(period: str) -> tuple[int, int] | None:
    """(year, last month) of '2025', '2026-10', '2026-Q3', '2026-27' (tax year), 'October 2026' or
    'April to June 2026'; None when the text names no period."""
    p = period.strip().lower()
    if m := re.fullmatch(r"(\d{4})", p):
        return int(m[1]), 12
    if m := re.fullmatch(r"(\d{4})-q([1-4])", p):
        return int(m[1]), 3 * int(m[2])
    if m := re.fullmatch(r"(\d{4})-(\d{2})", p):
        y, n = int(m[1]), int(m[2])
        return (y, n) if n <= 12 else (y + 1, 3)
    if m := re.fullmatch(r"(?:\w+ to )?(\w+) (\d{4})", p):
        if m[1] in _MONTHS:
            return int(m[2]), _MONTHS.index(m[1]) + 1
    return None


def figure(out: dict, key: tuple, what: str, value, period: str, kind: str, rank: int) -> None:
    if value is not None:
        out[key] = {"what": what, "value": value, "period": period, "kind": kind, "rank": rank}


def _home_figures(doc: dict) -> dict[tuple, dict]:
    out: dict[tuple, dict] = {}
    for c in doc.get("countries", []):
        iso, name = c["iso3"], c["name"]
        figure(out, (iso,), name, name, "", "text", HOME_OTHER)
        rate = c.get("rate") or {}  # Japan: no loan rate may be shown
        if rate:
            figure(out, (iso, "rate"), f"{name}, home-loan rate (%)", rate["value"], rate["period"], "rate", HOME_MAIN)
        if rate:
            figure(out, (iso, "rate_2019"), f"{name}, home-loan rate in 2019 (%)", rate.get("value_2019"), "2019", "rate",
                   HOME_OTHER)
        for s in rate.get("steps", []):
            share = s["loan_share"]
            figure(out, (iso, "rate_step", share), f"{name}, home-loan rate at {share:g}% of the price (%)", s["value"],
                   rate["period"], "rate", HOME_OTHER)
        pay = c.get("typical_pay")
        if pay:
            figure(out, (iso, "pay"), f"{name}, typical pay a month", pay["value"], pay["period_label"], "money", HOME_OTHER)
        seen: dict[tuple, int] = {}
        for b in sorted(c.get("tax_bands", []), key=lambda b: (b["kind"], b.get("region") or "", b["over"])):
            group = (b["kind"], b.get("region") or "")
            seen[group] = i = seen.get(group, 0) + 1
            words = " ".join(w for w in (b["kind"].replace("_", " "), b.get("region"), f"band {i}") if w)
            figure(out, (iso, "tax_rate", *group, i), f"{name}, {words}, rate (%)", b["rate"], b["period_label"], "tax",
                   HOME_OTHER)
            figure(out, (iso, "tax_over", *group, i), f"{name}, {words}, starts above", b["over"], b["period_label"],
                   "money", HOME_OTHER)
        for i, t in enumerate(c.get("take_home", []), 1):
            for side, words in (("gross", "before tax"), ("net", "after tax")):
                figure(out, (iso, "take_home", i, side), f"{name}, pay level {i}, yearly {words}", t[side],
                       t["period_label"], "money", HOME_OTHER)
        for r in c.get("rules", []):
            words = " ".join(w for w in (r["rule"].replace("_", " "), r.get("region")) if w)
            figure(out, (iso, "rule", r["rule"], r.get("region") or ""), f"{name}, rule: {words} ({r['unit']})",
                   r["value"], "", "rule", HOME_OTHER)
        for city in c.get("cities", []):
            key, at = (iso, "city", city["name"]), f"{name}, {city['name']}"
            figure(out, key, at, city["name"], "", "text", HOME_OTHER)
            figure(out, (*key, "unit"), f"{at}: unit of the home price", city.get("unit"), "", "text", HOME_OTHER)
            figure(out, (*key, "price"), f"{at}, home price", city.get("value"), city.get("period", ""), "money", HOME_MAIN)
            figure(out, (*key, "price_2019"), f"{at}, home price in 2019", city.get("value_2019"), "2019", "money",
                   HOME_OTHER)
            if rent := city.get("rent"):
                figure(out, (*key, "rent"), f"{at}, rent", rent["value"], rent["period_label"], "money", HOME_OTHER)
            if costs := city.get("costs"):
                figure(out, (*key, "property_tax"), f"{at}, property tax share", costs["property_tax_share"],
                       costs["period_label"], "money", HOME_OTHER)
                figure(out, (*key, "insurance"), f"{at}, home insurance a year", costs["insurance_year"],
                       costs["period_label"], "money", HOME_OTHER)
    return out


def _check_figures(doc: dict) -> dict[tuple, dict]:
    out: dict[tuple, dict] = {}
    for c in doc.get("countries", []):
        iso, name = c["iso3"], c["name"]
        figure(out, (iso,), name, name, "", "text", HOME_OTHER)
        check = c["pay_check"]
        figure(out, (iso, "pay_check"), f"{name}, second official count of pay after inflation (2019 = 100)",
               check["real_pay_index"], check.get("through") or str(check["to_year"]), "money", HOME_OTHER)
        figure(out, (iso, "imf_mark"), f"{name}, IMF mark for price figures", c["imf_mark"], "", "text", HOME_OTHER)
        figure(out, (iso, "own_home"), f"{name}, how owning a home enters inflation", c["own_home"], "", "text", HOME_OTHER)
        for side, words in (("counts", "counts"), ("leaves_out", "leaves out")):
            for fact in c.get(side, []):
                figure(out, (iso, side, fact["label"]), f"{name}, inflation {words}: {fact['label']}", fact["label"], "",
                       "text", HOME_OTHER)
    return out


def _shown(v) -> str:
    return f"{v:,}" if isinstance(v, (int, float)) else str(v)


def _too_far(kind: str, a, b, same_period: bool) -> str | None:
    """Why a change from a to b is implausible, or None."""
    if kind == "rate" and abs(b - a) > RATE_LIMIT:
        return f"more than {RATE_LIMIT} points"
    if kind == "tax" and abs(b - a) > TAX_RATE_LIMIT:
        return f"more than {TAX_RATE_LIMIT:g} points"
    if kind == "money":
        limit = REVISION_LIMIT if same_period else NEW_PERIOD_LIMIT
        if _far(a, b, limit):
            return f"more than {limit:.0%}"
    return None


def _review_figures(old: dict, new: dict, changes: list, flags: list, rows: list) -> None:
    lost = sorted(set(old) - set(new), key=str)
    # A country or city that vanished is named once; its own figures are not listed again.
    gone_places = [k for k in lost if len(k) == 1 or (len(k) == 3 and k[1] == "city")]
    for key in lost:
        if any(key != g and key[:len(g)] == g for g in gone_places):
            continue
        item = old[key]
        where = "disappeared" if not item["period"] else f"disappeared (last {_shown(item['value'])}, {item['period']})"
        flags.append(f"{item['what']}: {where}")
    for key in sorted(set(new) - set(old), key=str):
        item = new[key]
        if len(key) > 3 and key[1] == "city" and key[:3] not in old:
            continue  # a new city is named once
        changes.append(f"{item['what']}: new, {_shown(item['value'])}" + (f" ({item['period']})" if item["period"] else ""))
    for key in sorted(set(old) & set(new), key=str):
        a, b = old[key], new[key]
        t0, t1 = when(a["period"]), when(b["period"])
        if t0 and t1 and t1 < t0:
            flags.append(f"{b['what']}: period went back from {a['period']} to {b['period']}")
        if a["value"] == b["value"] and a["period"] == b["period"]:
            continue  # a new period with the same value is still news, and is listed
        same = a["period"] == b["period"]
        period = b["period"] if same else f"{a['period']} → {b['period']}"
        line = f"{b['what']}: {_shown(a['value'])} → {_shown(b['value'])}" + (f" ({period})" if period else "")
        row(rows, b["rank"], b["what"], a["value"], b["value"], period)
        why = None if b["kind"] in ("rule", "text") else _too_far(b["kind"], a["value"], b["value"], same)
        if key[-1] == "unit":
            why = "the unit changed"
        if why:
            flags.append(f"{line}: {why}")
        else:
            changes.append(line)


def table(rows: list[dict], limit: int = MAX_ROWS) -> list[str]:
    """Markdown "What changed" table: what a reader sees first, then the largest moves; capped."""
    if not rows:
        return []
    ordered = sorted(rows, key=lambda r: (r["rank"], -r["rel"], r["what"]))

    def cell(v):
        return _shown(v).replace("|", "/")

    out = ["| Figure | Was | Now | Period |", "|---|---|---|---|"]
    out += [f"| {cell(r['what'])} | {cell(r['old'])} | {cell(r['new'])} | {cell(r['period'])} |" for r in ordered[:limit]]
    if len(ordered) > limit:
        out += ["", f"And {len(ordered) - limit:,} smaller changes."]
    return out


# ---- sources that failed ----

def fallbacks(log: str) -> dict[str, str]:
    """Every source that did not answer, by name -> why, read from the build log. Covers a saved raw copy
    ("built with saved copies for"), the last-good clean tables ("reused last-good", "using last-good") and
    the JSON `fallback_warnings` line."""
    out: dict[str, str] = {}

    def add(name: str, why: str) -> None:
        if not out.get(name):
            out[name] = why

    for line in log.splitlines():
        if not line.startswith("warning: "):
            continue
        text = line[len("warning: "):]
        if text.startswith('{"fallback_warnings"'):
            for w in json.loads(text)["fallback_warnings"]:
                add(w.get("source") or w.get("source_file"), w.get("reason", ""))
        elif m := re.fullmatch(r"built with saved copies for (.+)", text):
            for name in m[1].split(","):
                add(name.strip(), "")
        elif m := re.fullmatch(r"reused last-good clean tables for (.+)", text):
            for name in m[1].split(","):
                add(name.strip(), "kept the last good table")
        elif m := re.fullmatch(r"reused last-good (\S+) for (\S+)", text):
            add(f"{m[1]} {m[2]}", "kept the last good rows")
        elif m := re.fullmatch(r"(\S+): (.*); using last-good .*", text):
            add(m[1], f"kept the last good table: {m[2]}")
    return out


def stale_runs(stale: list[str], state: Path) -> tuple[dict[str, int], list[str]]:
    """Count, per failed source or kept table, how many runs in a row it happened."""
    old = json.loads(state.read_text()) if state.exists() else {}
    runs = {n: old.get(n, 0) + 1 for n in stale}
    state.parent.mkdir(parents=True, exist_ok=True)
    write_text(state, json.dumps(runs, indent=1, sort_keys=True) + "\n")
    return runs, [f"{n}: not refreshed {k} runs in a row; the source may have moved"
                  for n, k in sorted(runs.items()) if k >= STALE_RUNS]


def stale_sources(log: str) -> list[str]:
    return list(fallbacks(log))


def summary(changes: list[str], flags: list[str], stale: list[str]) -> str:
    lines = ["## Data refresh", ""]
    if flags:
        shown = flags[:MAX_LISTED]
        more = [f"- and {len(flags) - MAX_LISTED:,} more"] if len(flags) > MAX_LISTED else []
        lines += ["**Needs review before publishing:**", *[f"- {f}" for f in shown], *more, ""]
    shown = changes[:MAX_LISTED]
    more = [f"- and {len(changes) - MAX_LISTED:,} more"] if len(changes) > MAX_LISTED else []
    lines += ["**What changed:**", *([f"- {c}" for c in shown] + more or ["- Nothing in the published files"]), ""]
    if stale:
        lines += ["**Not refreshed (the published figures are kept):** " + ", ".join(stale), ""]
    return "\n".join(lines)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("before", type=Path)
    ap.add_argument("after", type=Path)
    ap.add_argument("--log", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--json", type=Path, help="the same result as data, for scripts/auto_refresh.py")
    ap.add_argument("--stale-state", type=Path, help="JSON counter of failed runs per source, kept between runs")
    a = ap.parse_args(argv)
    rows: list[dict] = []
    changes, flags = review(a.before, a.after, rows)
    log = a.log.read_text(errors="replace") if a.log and a.log.exists() else ""
    failed = fallbacks(log)
    repeated = stale_runs(list(failed), a.stale_state)[1] if a.stale_state else []
    flags += repeated
    text = summary(changes, flags, list(failed))
    if a.out:
        write_text(a.out, text + "\n")
    if a.json:
        notes = [line[len("note: "):] for line in log.splitlines() if line.startswith("note: ")]
        write_text(a.json, json.dumps({"changes": changes, "flags": flags, "repeated": repeated, "table": table(rows),
                                       "failed": failed, "notes": notes}, indent=1, ensure_ascii=False) + "\n")
    print(text)
    return 3 if flags else 0


if __name__ == "__main__":
    sys.exit(main())

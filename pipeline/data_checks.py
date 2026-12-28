"""Bug-hunting checks over the committed data. Each check takes a `Data` and returns one message per fault, naming
the country, the measure, the year and what to do. They read files only: data/clean, public/data, data/manual.

A check for something that is not built yet (the payment squeeze, city pay, points by region) looks at what is there
and says nothing about what is not; `present()` lets the tests report which of those shapes the data has.

The explained lists below are the only way to accept a fault. Each entry says why; add one only after reading the
publisher's page."""
from __future__ import annotations

import csv
import datetime as dt
import json
import os
import re
import statistics
from dataclasses import dataclass, field
from pathlib import Path

from pipeline.adapters import catalogue
from pipeline.adapters.steps import JOBS_INPUTS
from pipeline.config import MANUAL, period_end
from pipeline.harmonise import payment
from pipeline.windows import NOT_COLLECTED, quarter_after, span, window_mean

BASE = 2019
STEPS = ("step1_job", "step2_real_job", "step3_paid", "step4_life")
MONEY_PER_YEAR = {"week": 52, "month": 12, "year": 1}
# Which figures an input's break touches, by the dataset named on the row. An input not listed is matched on its source.
DATASET_OF = {"hourly_pay": "EAR_EHRA", "monthly_pay_age": "EAR_EMTA", "ilo_unemployed": "UNE_",
              "ilo_edu_occupation": "EMP_TEMP_SEX_AGE_EDU", "ilo_edu_jobless": "UNE_TUNE_SEX_AGE_EDU"}
# Largest believable change from one year to the next, by unit, before it must be explained.
JUMP_LIMIT = {"index_2019": 0.30, "cents_per_dollar": 0.30, "per_1000": 0.60, "per_100": 0.60, "people": 0.60,
              "ppp_usd_per_hour": 0.30, "percent_a_year": 2.0, "jobs": 0.80, "per_100_openings": 1.50}
# Faults a person has read the publisher's page about and accepted, each with its reason.
_REVIEWED = json.loads((MANUAL / "reviewed_data_faults.json").read_text())
EXPLAINED_JUMPS = {(e["iso3"], e["measure"], e["year"]): e["why"] for e in _REVIEWED["jumps"]}
EXPLAINED_GAPS = {(e["iso3"], e["measure"], e["year"]): e["why"] for e in _REVIEWED["gaps"]}
TAX_CLIFFS = {(e["iso3"], e["region"], e["lower_gross"], e["upper_gross"]): e["why"] for e in _REVIEWED["tax_cliffs"]}
# Below this yearly pay (local money) a flat minimum charge can take everything, so only the sign of net is checked.
TINY_PAY = 1000


@dataclass
class Data:
    root: Path
    tables: dict[str, list[dict]]
    public: dict[str, dict]
    manifest: dict
    _series: dict[tuple, dict[int, dict]] | None = field(default=None, init=False, repr=False, compare=False)
    _built: dt.date | None = field(default=None, init=False, repr=False, compare=False)

    @classmethod
    def load(cls, root: Path) -> "Data":
        tables = {}
        for p in sorted((root / "data" / "clean").glob("*.csv")):
            with open(p, newline="") as f:
                tables[p.stem] = list(csv.DictReader(f))
        public = {p.stem: json.loads(p.read_text()) for p in sorted((root / "public" / "data").glob("*.json"))}
        manifest = json.loads((root / "data" / "clean" / "manifest.json").read_text())
        return cls(root, tables, public, manifest)

    def comparable(self):
        for step in STEPS:
            for r in self.tables.get(f"comparable_{step}", []):
                yield step, r

    def series(self) -> dict[tuple, dict[int, dict]]:
        """{(step, iso3, measure): {year: row}}."""
        if self._series is None:
            out: dict[tuple, dict[int, dict]] = {}
            for step, r in self.comparable():
                out.setdefault((step, r["iso3"], r["measure"]), {})[int(r["year"])] = r
            self._series = out
        return self._series

    def built(self) -> dt.date:
        if self._built is None:
            self._built = max(dt.date.fromisoformat(d["meta"]["built"]) for d in self.public.values()
                              if "built" in d.get("meta", {}))
        return self._built


def _breaks(data: Data):
    """(break, input or adapter id, ids of its sources) for every break the manifest declares."""
    sources = {a.id: {s if isinstance(s, str) else s["id"] for s in a.sources}
               for a in (*catalogue.ADAPTERS, *catalogue.INPUTS)}
    for e in (*data.manifest["adapters"], *data.manifest["inputs"]):
        for b in e["breaks"]:
            yield b, e["id"], sources.get(e["id"], set())
    try:  # India's changes that no adapter feeds, declared for whoever compares years of those series
        from pipeline.adapters.india import BREAKS
    except ImportError:
        return
    for x in BREAKS:
        source = "mospi_cpi" if "rents" in x.what else "ilostat" if "Survey" in x.what else None  # all items: not used
        who = "india.rents" if "rents" in x.what else "india.BREAKS"  # the rent break leaves all items alone
        yield {"iso3": x.iso3, "period": x.period, "what": x.what, "spliced": x.spliced}, who, {source} - {None}


def _touches(who: str, measure: str) -> bool:
    return who != "india.rents" or measure.startswith("rent_")


def unspliced_breaks(data: Data) -> list[str]:
    out = set()
    index = data.series()
    for b, who, sources in _breaks(data):
        year = int(b["period"][:4])
        if b["spliced"] or year <= BASE:
            continue
        for (step, iso, measure), rows in index.items():
            if iso != b["iso3"] or BASE not in rows or not _touches(who, measure):
                continue
            hit = [y for y, r in rows.items() if y >= year and r["source_id"] in sources
                   and DATASET_OF.get(who, "") in r["dataset"]]
            if not hit:
                continue
            if rows[BASE]["unit"] == "index_2019":
                out.add(f"{iso} {measure} {min(hit)}: set against {BASE} across the unspliced {year} break of {who} "
                        f"({b['what'][:80]}). End the series in {year - 1}.")
                continue
            for item in data.public.get(_slug(data, step), {}).get("compared", []):
                if item["country"] == iso and "change" in item and item.get("year", 0) >= year \
                        and item.get("trend_reliable") and _measure_of(data, step) == measure:
                    out.add(f"{iso} {measure} {item['year']}: the headline compares with {BASE} across the {year} "
                            f"break and calls the trend reliable. Flag the break or compare inside it.")
    return sorted(out)


def unlinked_breaks_end_job_series(data: Data) -> list[str]:
    """The jobs file may hold no figure from the year of an unlinked break on, beside a 2019 one."""
    out = set()
    for b, who, sources in _breaks(data):
        year = int(b["period"][:4])
        if b["spliced"] or year <= BASE or who not in JOBS_INPUTS:
            continue
        for s in data.public.get("getting-a-job", {}).get("comparison", []):
            points = {p["year"] for p in s["points"]}
            if s["country"] == b["iso3"] and set(s["source_ids"]) & sources and BASE in points and max(points) >= year:
                out.add(f"{s['country']} {s['measure']} {max(points)}: set against {BASE} across the unspliced {year} "
                        f"break of {who} ({b['what'][:80]}). End the series in {year - 1}.")
    return sorted(out)


def through_is_stated_and_not_in_the_future(data: Data) -> list[str]:
    out = []
    built = data.built()
    for step, r in data.comparable():
        through = r.get("through", "")
        end = period_end(through) if through else None
        where = f"{r['iso3']} {r['measure']} {r['year']} ({step})"
        if end is None:
            out.append(f"{where}: no period in `through`. Say how far the figure reaches.")
        elif end > built:
            out.append(f"{where}: through {through}, after the build of {built}. A part year or a forecast.")
        elif through[:4] != r["year"]:
            out.append(f"{where}: through {through} is not in the row's year.")
    return out


def since_only_after_a_declared_gap(data: Data) -> list[str]:
    """`since`: only for a country with a period nobody collected, from the quarter right after it, two or three
    quarters (four make an ordinary window). Or one quarter alone, from India's quarterly bulletin, which must say so."""
    out = []
    rows = [(step, r["iso3"], r["measure"], r) for step, r in data.comparable()]
    rows += [("pay_checks", r["iso3"], "second count", r) for r in data.tables.get("pay_checks", [])]
    for step, iso, measure, r in rows:
        since, through = r.get("since", ""), r.get("through", "")
        where = f"{iso} {measure} ({step}) since {since} through {through}"
        if r.get("source_id") == "mospi_plfs":
            if since != through or r["comparable"] != "0":
                out.append(f"{where}: the bulletin covers one quarter. `since` must name it, or it reads as a year.")
            continue
        if not since:
            continue
        if iso not in NOT_COLLECTED:
            out.append(f"{where}: no gap is declared for {iso} (pipeline/windows.py NOT_COLLECTED).")
        elif since != quarter_after(NOT_COLLECTED[iso]) or "-Q" not in through:
            out.append(f"{where}: it must start right after {NOT_COLLECTED[iso]} and end on a quarter.")
        elif not 2 <= len(span(since, through)) < 4:
            out.append(f"{where}: {len(span(since, through))} quarters. Use two or three, else an ordinary window.")
    return out


def survey_changed_marks_only_declared_breaks(data: Data) -> list[str]:
    """`survey_changed` on a comparison row: exactly where a declared unlinked break of one of its sources ended the
    series. A yearly survey that simply stops at its newest year carries none."""
    out = []
    declared = list(_breaks(data))
    pay = {(b["iso3"], int(b["period"][:4])) for b, who, _ in declared if who == "monthly_pay_age" and not b["spliced"]}
    for name in ("getting-a-job", "getting-paid"):
        for s in data.public.get(name, {}).get("comparison", []):
            where = f"{s['country']} {s['measure']} ({name}.json)"
            year, last = s.get("survey_changed"), max(p["year"] for p in s["points"])
            found = {int(b["period"][:4]) for b, _, sources in declared
                     if b["iso3"] == s["country"] and not b["spliced"] and sources & set(s["source_ids"])}
            if year is not None and (year not in found or last >= year):
                out.append(f"{where}: survey_changed {year}, but no declared unlinked break of its sources ends it "
                           f"there (points to {last}).")
            elif (year is None and name == "getting-paid" and "ilostat" in s["source_ids"]
                  and (s["country"], last + 1) in pay):
                out.append(f"{where}: stops before the {last + 1} survey change without saying so (survey_changed).")
    return out


def windows_hold_no_unlinked_break(data: Data) -> list[str]:
    """Four quarters ending before December reach into the year before: an unlinked break of that newer year cuts them."""
    out = set()
    found = list(_breaks(data))
    for step, r in data.comparable():
        through = r.get("through", "")
        if "-Q" not in through or through.endswith("Q4"):
            continue
        for b, who, sources in found:
            if (not b["spliced"] and b["iso3"] == r["iso3"] and r["source_id"] in sources and int(b["period"][:4]) > BASE
                    and int(b["period"][:4]) == int(through[:4]) and DATASET_OF.get(who, "") in r["dataset"]
                    and _touches(who, r["measure"])):
                out.add(f"{r['iso3']} {r['measure']} through {through}: the window spans the {b['period']} break of "
                        f"{who}. End the series before it.")
    return sorted(out)


def job_ratios_share_their_window(data: Data) -> list[str]:
    """A ratio reaches exactly as far as the earlier of its two parts."""
    out = []
    at = {(r["measure"], r["iso3"], r["year"]): r.get("through", "") for step, r in data.comparable()
          if step == "step1_job"}
    pairs = {"jobless_per_1000": ("jobless_people",), "long_jobless_per_1000": ("long_jobless_people",),
             "jobless_per_1000_25_34": ("jobless_people_25_34",),
             "seekers_per_100_openings": ("job_openings", "jobless_people_all_ages")}
    for (measure, iso, year), through in at.items():
        parts = [at.get((part, iso, year)) for part in pairs.get(measure, ())]
        if not parts or not through or not all(parts):
            continue
        earliest = min(period_end(p) for p in parts)
        short = period_end(through) < earliest and len(parts) > 1  # a rate may stop where its population does
        if period_end(through) > earliest or short:
            out.append(f"{iso} {measure} {year}: through {through}, its parts through {', '.join(parts)}. "
                       "Average both over one window.")
    return out


def _slug(data: Data, step: str) -> str:
    number = step[4]
    return next((n for n, d in data.public.items() if str(d.get("meta", {}).get("step")) == number), "")


def _measure_of(data: Data, step: str) -> str:
    return data.public.get(_slug(data, step), {}).get("headline", {}).get("measure", "")


def spliced_breaks_are_flagged(data: Data) -> list[str]:
    out = set()
    for b, who, sources in _breaks(data):
        year = int(b["period"][:4])
        if not b["spliced"] or year <= BASE:
            continue
        for (step, iso, measure), rows in data.series().items():
            if iso != b["iso3"] or BASE not in rows or rows[BASE]["unit"] != "index_2019":
                continue
            after = sorted(y for y, r in rows.items() if y >= year and r["source_id"] in sources)
            if after and rows[after[0]]["break_in_series"] != "1":
                out.add(f"{iso} {measure} {after[0]}: first year after the spliced {year} break of {who} is not "
                        "flagged. Set break_in_series on it.")
    return sorted(out)


RATIOS = (  # (measure, numerator, denominator): value = 100 x numerator / denominator
    ("real_pay_index_2019", "nominal_pay_index_2019", "cpi_index_2019"),
    ("rent_squeeze_index_2019", "rent_index_2019", "nominal_pay_index_2019"),
    ("housing_squeeze_index_2019", "house_price_index_2019", "nominal_pay_index_2019"),
    ("payment_squeeze_index_2019", "payment_index_2019", "nominal_pay_index_2019"),
)


def _close(a: float, b: float, rel: float = 0.003, abs_: float = 0.05) -> bool:
    return abs(a - b) <= max(abs_, rel * abs(b))


def ratios_equal_their_parts(data: Data) -> list[str]:
    """A ratio reaches no further than its earlier part. Where both parts are filed for the period the ratio names,
    it equals them; a part filed for a later period was averaged again over the ratio's own, which the tables do
    not hold."""
    out = []
    rows: dict[tuple, dict] = {(r["iso3"], r["measure"], int(r["year"])): r for _, r in data.comparable()}
    for (iso, measure, year), r in sorted(rows.items()):
        for name, num, den in RATIOS:
            if measure != name:
                continue
            a, b = rows.get((iso, num, year)), rows.get((iso, den, year))
            if a is None or b is None or not float(b["value"]):
                out.append(f"{iso} {measure} {year}: {num if a is None else den} is missing for this year. "
                           "A ratio is filed only with both its parts.")
                continue
            through = r["through"]
            ends = [period_end(x["through"]) for x in (a, b)]
            if period_end(through) > min(ends):
                out.append(f"{iso} {measure} {year}: through {through}, its parts through {a['through']} and "
                           f"{b['through']}. A ratio stops with its earlier part.")
            elif a["through"] == b["through"] == through and a.get("since", "") != b.get("since", "") \
                    and r.get("since", "") not in (a.get("since", ""), b.get("since", "")):
                out.append(f"{iso} {measure} {year}: its parts cover different quarters and it names neither.")
            elif a["through"] == b["through"] == through and a.get("since", "") == b.get("since", "") \
                    == r.get("since", ""):
                want = 100 * float(a["value"]) / float(b["value"])
                if not _close(float(r["value"]), want):
                    out.append(f"{iso} {measure} {year}: {r['value']} on file, but {num} / {den} gives {want:.2f}. "
                               "Rebuild, or fix pipeline/harmonise.")
    return out


SURVEY_WINDOW = {"GBR": "Q1", "JPN": "Q2"}  # April and June pay surveys: the quarter each cost window ends in


def ratio_windows_match(data: Data) -> list[str]:
    """Real pay x costs = pay (and squeeze x pay = cost), from the two figures each ratio row carries. Both are taken
    against 2019 windows placed like their own: the same quarter of the year, and after an April or June pay survey
    the pay figure is the survey's own."""
    out = []
    rows = {(r["iso3"], r["measure"], int(r["year"])): r for _, r in data.comparable()}
    for (iso, measure, year), r in sorted(rows.items()):
        for name, num, den in RATIOS:
            if measure != name:
                continue
            where = f"{iso} {measure} {year}"
            if not (r.get("pay_index") and r.get("cost_index") and r.get("base_through")):
                out.append(f"{where}: pay_index, cost_index or base_through is missing.")
                continue
            value, pay, cost = (float(r[k]) for k in ("value", "pay_index", "cost_index"))
            whole, part, other = (pay, cost, "pay") if name == "real_pay_index_2019" else (cost, pay, "cost")
            if not _close(value * part / 100, whole):
                out.append(f"{where}: {value} x {part} / 100 does not give {other} {whole}.")
            base, through = r["base_through"], r["through"]
            if base != str(BASE) and base[4:] != through[4:]:
                out.append(f"{where}: the window ends {through}, its 2019 window ends {base}.")
            if iso in SURVEY_WINDOW:
                end = SURVEY_WINDOW[iso]
                if (through, base) != (f"{year}-{end}", f"{BASE}-{end}"):
                    out.append(f"{where}: a survey pay figure needs windows ending {year}-{end} and {BASE}-{end}, "
                               f"not {through} and {base}.")
                filed = rows.get((iso, "nominal_pay_index_2019", year))
                if filed and not _close(pay, float(filed["value"])):
                    out.append(f"{where}: pay_index {pay}, but the pay series gives {filed['value']}.")
    return out


def _window_rate(rates: list[dict], through: str) -> float | None:
    """The mean loan rate of the four quarters ending at `through` ("2026-Q3")."""
    by_month = {r["date"]: float(r["rate_pct"]) for r in rates if r.get("rate_pct") not in (None, "")}
    if all(int(d[5:7]) in (3, 6, 9, 12) for d in by_month):
        by_month = {f"{d[:4]}-Q{int(d[5:7]) // 3}": v for d, v in by_month.items()}
    return window_mean(by_month, through)


def payment_index_from_rates_and_prices(data: Data) -> list[str]:
    """The payment identity, period by period: a calendar year from the year's prices and rates, a window of four
    quarters from the same window of both."""
    out = []
    rates: dict[str, list[dict]] = {}
    for r in data.tables.get("mortgage_rates", []):
        rates.setdefault(r["iso3"], []).append(r)
    index = data.series()
    for (step, iso, measure), rows in sorted(index.items()):
        if measure != "payment_index_2019":
            continue
        means = payment.annual_means(rates.get(iso, []))
        homes = index.get((step, iso, "house_price_index_2019"), {})
        want = payment.payment_index({y: float(r["value"]) for y, r in homes.items()}, means)
        for year, r in sorted(rows.items()):
            through = r["through"]
            if "-Q" not in through:
                expected = want.get(year)
            else:
                rate = _window_rate(rates.get(iso, []), through)
                if rate is None:
                    expected = None
                elif year not in homes or homes[year]["through"] != through:
                    continue  # prices reach further than the loan rate; their mean for this window is not filed
                else:
                    expected = (float(homes[year]["value"]) * payment.monthly_payment(rate)
                                / payment.monthly_payment(means[BASE]))
            if expected is None:
                out.append(f"{iso} {measure} {year}: no house price or loan rate for the whole of {through}. "
                           "Drop the row.")
            elif not _close(float(r["value"]), expected):
                out.append(f"{iso} {measure} {year}: {r['value']} on file, but mortgage_rates and house prices give "
                           f"{expected:.2f}. Fix pipeline/harmonise/payment.py or rebuild.")
    return out


def base_year_is_100(data: Data) -> list[str]:
    out = [f"{r['iso3']} {r['measure']} {BASE}: index is {r['value']}, not 100. Rebase the series."
           for _, r in data.comparable()
           if r["unit"] == "index_2019" and int(r["year"]) == BASE and not _close(float(r["value"]), 100, 0, 0.005)]
    for (step, iso, measure), rows in data.series().items():
        if next(iter(rows.values()))["unit"] == "index_2019" and BASE not in rows:
            out.append(f"{iso} {measure}: an index with no {BASE} value. It cannot be rebased; drop it.")
    return out


def comparable_flags_follow_the_parts(data: Data) -> list[str]:
    flags = {(r["iso3"], r["measure"], int(r["year"])): r["comparable"] for _, r in data.comparable()}
    return [f"{iso} {name} {year}: marked comparable although {part} is not. Carry the flag through."
            for name, num, den in RATIOS for (iso, m, year), flag in sorted(flags.items())
            if m == name and flag == "1" for part in (num, den) if flags.get((iso, part, year)) == "0"]


def units_and_ages_are_stated(data: Data) -> list[str]:
    out = [f"{r['iso3']} {r['measure']} {r['year']}: no {k}. State it." for _, r in data.comparable()
           for k in ("unit", "age", "national_definition", "source_id") if not r[k].strip()]
    for doc in data.public.values():
        out += [f"{s['country']} {s['measure']}: the public series has no {k}. State it."
                for s in doc.get("comparison", []) for k in ("unit", "age") if not s.get(k)]
    for c in data.public.get("home-affordability", {}).get("countries", []):
        out += [f"{c['iso3']} {city['name']}: city pay has no {k}. State whose pay it is."
                for city in c["cities"] if city.get("pay") for k in ("unit", "age", "who") if not city["pay"].get(k)]
    out += [f"{r['iso3']} home_pay {r['city'] or 'national'} {r['date']}: no {k}." for r in data.tables.get("home_pay", [])
            for k in ("unit", "age", "who") if not r[k].strip()]
    return out


def no_silent_year_gaps(data: Data) -> list[str]:
    out = []
    index = data.series()
    for (step, iso, measure), rows in sorted(index.items()):
        years = sorted(y for y in rows if y >= BASE)
        for year in range(years[0], years[-1]) if years else []:
            if year in rows or (iso, measure, year) in EXPLAINED_GAPS:
                continue
            told = " ".join(r["adjustment"] + " " + r["national_definition"] for r in rows.values())
            openings = index.get((step, iso, "job_openings"), {})
            incomplete = "a year needs all" in told  # the series says it leaves out a part year
            # these two are filed only beside an openings figure
            companion = (measure in ("jobless_people_all_ages", "seekers_per_100_openings") and openings
                         and year not in openings)
            if str(year) not in told and not incomplete and not companion:
                out.append(f"{iso} {measure} {year}: missing inside {years[0]}-{years[-1]} and no note names the year. "
                           "Say why in the series' adjustment, or end the series before the gap.")
    return out


def no_unexplained_jumps(data: Data) -> list[str]:
    out = []
    for (step, iso, measure), rows in sorted(data.series().items()):
        for year, r in sorted(rows.items()):
            before = rows.get(year - 1)
            limit = JUMP_LIMIT.get(r["unit"])
            if year <= BASE or not before or limit is None or (iso, measure, year) in EXPLAINED_JUMPS:
                continue
            a, b = float(before["value"]), float(r["value"])
            change = abs(b - a) if r["unit"] == "percent_a_year" else abs(b - a) / abs(a) if a else 0
            small = r["unit"] in ("per_1000", "per_100") and abs(b - a) < 15  # a few people either way
            small = small or (r["unit"] == "people" and abs(b - a) < 100_000)
            if change > limit and not small and r["break_in_series"] != "1":
                out.append(f"{iso} {measure} {year}: {a:,.2f} -> {b:,.2f} in one year. Check the source; if it is "
                           "real, add it to data/manual/reviewed_data_faults.json with the reason.")
    return out


def stored_values_match_public(data: Data) -> list[str]:
    out = []
    stored = {(r["iso3"], r["measure"], int(r["year"])): float(r["value"]) for _, r in data.comparable()}
    for name, doc in data.public.items():
        seen: set = set()
        for s in doc.get("comparison", []):
            for p in s["points"]:
                key = (s["country"], s["measure"], p["year"])
                if key in seen:
                    out.append(f"{key[0]} {key[1]} {key[2]}: twice in {name}.json. Keep one source.")
                seen.add(key)
                if key not in stored:
                    out.append(f"{key[0]} {key[1]} {key[2]}: in {name}.json but not in a clean table. Rebuild.")
                elif not _close(p["value"], stored[key], 0.001, 0.051):
                    out.append(f"{key[0]} {key[1]} {key[2]}: {name}.json says {p['value']}, the clean table "
                               f"{stored[key]}. Rebuild.")
        for item in doc.get("compared", []):
            measure = doc.get("headline", {}).get("measure")
            want = stored.get((item["country"], measure, item.get("year")))
            if measure and "value" in item and want is not None and not _close(item["value"], want, 0.001, 0.051):
                out.append(f"{item['country']} {measure} {item['year']}: the headline says {item['value']}, the clean "
                           f"table {want}. Rebuild.")
    return out


def _latest(rows, *keys) -> dict[tuple, dict]:
    out: dict[tuple, dict] = {}
    for r in sorted(rows, key=lambda r: r["date"]):
        out[tuple(r[k] for k in keys)] = r
    return out


def home_tool_matches_tables(data: Data) -> list[str]:
    out = []
    doc = data.public.get("home-affordability", {})
    rates = _latest(data.tables.get("home_rates", []), "iso3")
    prices = _latest(data.tables.get("home_prices", []), "iso3", "city")
    rents = _latest(data.tables.get("home_rents", []), "iso3", "city")
    for c in doc.get("countries", []):
        iso = c["iso3"]
        rate = rates.get((iso,))
        tool = c.get("rate")
        if not rate and not tool:  # no official rate may be shown (Japan): the reader types one
            pass
        elif not rate or not tool:
            out.append(f"{iso} home-loan rate: the tool and home_rates.csv disagree on whether there is one. Rebuild.")
        elif not _close(tool["value"], float(rate["rate_pct"]), 0, 0.006) or tool["period"] != rate["date"]:
            out.append(f"{iso} home-loan rate {c['rate']['period']}: the tool's {c['rate']['value']} is not the newest "
                       "row of home_rates.csv. Rebuild.")
        for city in c["cities"]:
            for what, shown, table in (("home price", city, prices), ("rent", city.get("rent"), rents)):
                if not shown or "value" not in shown:
                    continue
                row = table.get((iso, city["name"]))
                if not row or not _close(shown["value"], float(row["value"]), 0.001, 0.51):
                    out.append(f"{iso} {city['name']} {what} {shown.get('period', shown.get('period_label'))}: "
                               f"{shown['value']} is not the newest figure in the clean table. Rebuild.")
    return out


def _annual(pay: dict) -> float:
    return float(pay["value"]) * MONEY_PER_YEAR.get(pay["unit"].rsplit("_", 1)[-1], 1)


def cities_are_believable(data: Data) -> list[str]:
    out = []
    for c in data.public.get("home-affordability", {}).get("countries", []):
        iso = c["iso3"]
        national = c["typical_pay"]["value"] * 12
        by_unit: dict[tuple, list[float]] = {}
        for city in c["cities"]:
            name = city["name"]
            pay = city.get("pay")
            if pay and not 0.5 <= _annual(pay) / national <= 2.2:
                out.append(f"{iso} {name} city pay {pay.get('period_label')}: {_annual(pay):,.0f} a year against "
                           f"{national:,.0f} nationally. Check the unit and the city match.")
            rent = city.get("rent")
            if "value" in city:
                by_unit.setdefault(("price", city["unit"]), []).append(city["value"])
            if rent:
                by_unit.setdefault(("rent", rent["unit"]), []).append(rent["value"])
            # What all Dutch renting households pay, most of them in regulated social homes, is far below a market rent:
            # its yield is not a test of the units (the page says so). Every other rent is.
            if rent and "value" in city and rent.get("source_id") != "cbs_housing_costs":
                same = city["unit"].endswith("per_sqm") == rent["unit"].endswith("per_sqm")
                if same and "rooms" not in rent["unit"]:
                    gross = rent["value"] * 12 / city["value"]
                    if not 0.015 <= gross <= 0.15:
                        out.append(f"{iso} {name} rent {rent.get('period_label')}: a year's rent is {gross:.1%} of the "
                                   "price (believable: 1.5% to 15%). Check both units.")
        for (what, unit), values in by_unit.items():
            if len(values) < 3:
                continue
            middle = statistics.median(values)
            for city in c["cities"]:
                shown = city if what == "price" else city.get("rent")
                if shown and shown.get("unit") == unit and "value" in shown and not middle / 8 <= shown["value"] <= middle * 8:
                    out.append(f"{iso} {city['name']} {what} {shown.get('period_label')}: {shown['value']:,} against a "
                               f"middle city of {middle:,.0f}. Check the figure's unit.")
    return out


def take_home_is_below_gross(data: Data) -> list[str]:
    out = []
    curves: dict[tuple, list[tuple[float, float]]] = {}
    for r in data.tables.get("home_take_home", []):
        key = (r["iso3"], r.get("region", ""), r["year"])
        curves.setdefault(key, []).append((float(r["gross"]), float(r["net"])))
    for (iso, region, year), points in sorted(curves.items()):
        points.sort()
        where = f"{iso} take-home {region or 'national'} {year}"
        out += [f"{where}: net {net:,.0f} is above gross {gross:,.0f}. Check the columns."
                for gross, net in points if net > gross or net < 0 or (net == 0 and gross >= TINY_PAY)]
        for (g0, n0), (g1, n1) in zip(points, points[1:]):
            if g1 <= g0:
                out.append(f"{where}: two points at gross {g1:,.0f}. Keep one.")
                continue
            if g1 < TINY_PAY:
                continue
            marginal = 1 - (n1 - n0) / (g1 - g0)
            if not -0.001 <= marginal <= 0.75 and (iso, region, g0, g1) not in TAX_CLIFFS:
                out.append(f"{where}: marginal rate {marginal:.0%} between {g0:,.0f} and {g1:,.0f}. Check the tax "
                           "rules; a real cliff goes into data/manual/reviewed_data_faults.json with the reason.")
    for c in data.public.get("home-affordability", {}).get("countries", []):
        out += [f"{c['iso3']} take-home {t.get('region') or 'national'} {t['period_label']}: net {t['net']:,} above "
                f"gross {t['gross']:,}. Rebuild." for t in c.get("take_home", []) if t["net"] > t["gross"]]
    return out


def rates_are_in_range_and_monthly(data: Data) -> list[str]:
    out = []
    today = data.built()
    for name in ("mortgage_rates", "home_rates", "home_rate_steps"):
        seen = set()
        for r in data.tables.get(name, []):
            iso, date, rate = r["iso3"], r["date"], float(r["rate_pct"])
            if not (len(date) == 7 and date[4] == "-" and "01" <= date[5:] <= "12"):
                out.append(f"{iso} {name} {date}: the date is not a month (YYYY-MM). Fix the reader.")
            if not (0 < rate < (30 if iso in ("BRA", "IND") else 15)):
                out.append(f"{iso} {name} {date}: rate {rate}% is out of range. Percent, not fraction or basis points?")
            key = (iso, date, r.get("loan_share", ""))
            if key in seen:
                out.append(f"{iso} {name} {date}: two rows. Keep one series.")
            seen.add(key)
        by_country: dict[tuple, list[tuple[str, float]]] = {}
        for r in data.tables.get(name, []):
            by_country.setdefault((r["iso3"], r.get("loan_share", "")), []).append((r["date"], float(r["rate_pct"])))
        for (iso, _), points in by_country.items():
            points.sort()
            out += [f"{iso} {name} {d1}: {a} -> {b} in one step. Check the source; a percent/fraction slip?"
                    for (d0, a), (d1, b) in zip(points, points[1:]) if abs(b - a) > 4]
            if (today.year - int(points[-1][0][:4])) * 12 + today.month - int(points[-1][0][5:7]) > 18:
                out.append(f"{iso} {name}: newest month {points[-1][0]} is over 18 months old. The source moved?")
    return out


def index_inputs_are_current(data: Data) -> list[str]:
    """House prices and rents that stop long before pay do not belong in today's comparison."""
    out = []
    latest: dict[str, list[tuple[int, str]]] = {}
    for (step, iso, measure), rows in data.series().items():
        if measure in ("house_price_index_2019", "rent_index_2019", "cpi_index_2019"):
            latest.setdefault(measure, []).append((max(rows), iso))
    for measure, found in latest.items():
        usual = statistics.median(y for y, _ in found)
        out += [f"{iso} {measure} {year}: the series stops {usual - year:.0f} years before most countries. A stale "
                "download or a moved source; refresh it or name the gap." for year, iso in found if year < usual - 1]
    return out


def no_row_appears_twice(data: Data) -> list[str]:
    keys = {a.table.name: a.table.key for a in catalogue.ADAPTERS}
    keys |= {f"comparable_{s}": ("iso3", "year", "measure") for s in STEPS}
    out = []
    for name, key in keys.items():
        seen = set()
        for r in data.tables.get(name, []):
            k = tuple(r.get(c, "") for c in key)
            if k in seen:
                out.append(f"{name} {' '.join(k)}: the same row twice. Two sources for one series?")
            seen.add(k)
    return out


def countries_are_not_swapped(data: Data) -> list[str]:
    out = []
    from pipeline.config import COUNTRIES

    out += sorted({f"{r['iso3']} {r['measure']} {r['year']}: labelled {r['country']!r}. The code and name disagree."
                   for _, r in data.comparable() if COUNTRIES.get(r["iso3"]) != r["country"]})
    cpi = {(r["iso3"], int(r["year"])): float(r["cpi"]) for r in data.tables.get("cpi", [])}
    for (step, iso, measure), rows in data.series().items():
        if measure != "cpi_index_2019" or (iso, BASE) not in cpi:
            continue
        for year, r in rows.items():
            if (iso, year) in cpi and not _close(float(r["value"]), 100 * cpi[iso, year] / cpi[iso, BASE], 0.01, 0.2):
                out.append(f"{iso} {measure} {year}: {r['value']} does not match this country's prices in cpi.csv "
                           f"({100 * cpi[iso, year] / cpi[iso, BASE]:.1f}). Wrong country or year?")
    return out


def sources_are_credited_with_a_licence(data: Data) -> list[str]:
    listed = json.loads((data.root / "data" / "manual" / "source_licences.json").read_text())["sources"]
    used: dict[str, str] = {}

    def walk(node, where):
        if isinstance(node, dict):
            if isinstance(node.get("source_id"), str):
                used.setdefault(node["source_id"], where)
            for s in node.get("source_ids", []) if isinstance(node.get("source_ids"), list) else []:
                used.setdefault(s, where)
            for v in node.values():
                walk(v, where)
        elif isinstance(node, list):
            for v in node:
                walk(v, where)

    for name, doc in data.public.items():
        walk(doc, f"public/data/{name}.json")
    for name, rows in data.tables.items():
        for r in rows:
            if r.get("source_id"):
                used.setdefault(r["source_id"], f"data/clean/{name}.csv")
    return [f"{source} ({where}): no licence on file. Add it to data/manual/source_licences.json."
            for source, where in sorted(used.items()) if not listed.get(source, {}).get("licence")]


def no_residex_by_default(data: Data) -> list[str]:
    if os.environ.get("ENABLE_NHB_RESIDEX", "").strip().lower() in ("1", "true", "yes", "on"):
        return []
    out = [f"IND {r.get('city', '')} {name} {r.get('date', '')}: a RESIDEX figure in a default file. Its site forbids "
           "reproduction; keep it behind ENABLE_NHB_RESIDEX."
           for name, rows in data.tables.items() for r in rows if r.get("source_id", "").startswith("nhb_residex")]
    for name, doc in data.public.items():
        for c in doc.get("countries", []) if name == "home-affordability" else []:
            out += [f"IND {city['name']} home price {city.get('period')}: RESIDEX figure in {name}.json."
                    for city in c["cities"] if str(city.get("source_id", "")).startswith("nhb_residex")]
    return out


def nothing_is_dated_after_the_build(data: Data) -> list[str]:
    out = []
    built = data.built()
    for name, rows in data.tables.items():
        for r in rows:
            date, year = r.get("date", ""), r.get("year", "")
            if year and year.isdigit() and int(year) > built.year:
                out.append(f"{r.get('iso3', '')} {name} {r.get('measure', '')} {year}: after the build of {built}. "
                           "Off by one year, or a forecast.")
            if date[:7] > f"{built:%Y-%m}" and len(date) >= 7 and not (name == "home_rents_region"):
                if not (len(date) == 7 and date[5:] > "12"):  # 2023-24 is a fiscal year
                    out.append(f"{r.get('iso3', '')} {name} {date}: after the build of {built}.")
    for name, doc in data.public.items():
        for s in (*doc.get("series", []), *doc.get("comparison", [])):
            out += [f"{s['country']} {s.get('measure', s.get('id'))} {p['year']}: after the build in {name}.json."
                    for p in s["points"] if p["year"] > built.year]
    return out


def long_view_matches_its_two_series(data: Data) -> list[str]:
    """Buying's long view shows a change only where both official series reach back to its first year, and its figures
    are the clean table's: nothing spliced, nothing filled in (pipeline/adapters/long_view.py)."""
    out = []
    by: dict[tuple, dict[int, float]] = {}
    for r in data.tables.get("home_long_view", []):
        by.setdefault((r["iso3"], r["measure"]), {})[int(r["year"])] = float(r["value"])
    for e in data.public.get("getting-paid", {}).get("long_view", []):
        iso, start = e["country"], e["from_year"]
        homes, pay = by.get((iso, "house_price_index"), {}), by.get((iso, "average_wage"), {})
        if "ratio" not in e:
            if start in homes and start in pay:
                out.append(f"{iso} long view: both series have {start}, but the page shows no change. Rebuild.")
            continue
        to = e["to_year"]
        if start not in homes or start not in pay or to not in homes or to not in pay:
            out.append(f"{iso} long view {start}-{to}: a series does not reach one of these years; never splice or fill.")
            continue
        shown = [*e["homes"], *e["pay"]]
        if not all(_close(a, b, 0, 0.01) for a, b in zip(shown, (homes[start], homes[to], pay[start], pay[to]))):
            out.append(f"{iso} long view {start}-{to}: the figures are not those of home_long_view.csv. Rebuild.")
        elif not _close(e["ratio"], (homes[to] / homes[start]) / (pay[to] / pay[start]), 0.0005, 0):
            out.append(f"{iso} long view {start}-{to}: the ratio {e['ratio']} does not follow from its four figures.")
        for y in e.get("years") or []:
            at = y["year"]
            if at not in homes or at not in pay:
                out.append(f"{iso} long view {at}: a series has no figure for this year; never splice or fill.")
            elif not _close(y["ratio"], (homes[at] / homes[start]) / (pay[at] / pay[start]), 0.0005, 0):
                out.append(f"{iso} long view {at}: the ratio {y['ratio']} does not follow from the two series.")
    return out


CHECKS = (survey_changed_marks_only_declared_breaks, since_only_after_a_declared_gap, unspliced_breaks, unlinked_breaks_end_job_series, spliced_breaks_are_flagged, ratios_equal_their_parts, ratio_windows_match, payment_index_from_rates_and_prices,
          base_year_is_100, comparable_flags_follow_the_parts, units_and_ages_are_stated, no_silent_year_gaps,
          no_unexplained_jumps, stored_values_match_public, home_tool_matches_tables, cities_are_believable,
          take_home_is_below_gross, rates_are_in_range_and_monthly, index_inputs_are_current, no_row_appears_twice,
          countries_are_not_swapped, sources_are_credited_with_a_licence, no_residex_by_default,
          nothing_is_dated_after_the_build, through_is_stated_and_not_in_the_future, windows_hold_no_unlinked_break,
          job_ratios_share_their_window, long_view_matches_its_two_series)


# ---- Rules over the committed files, read from the repository itself (not from a `Data`).

def known_values(tables: dict[str, list[dict]], exact: bool = False) -> list[str]:
    """Facts checked against the publishers' own pages on 21 Dec 2026. The offline fixture build must match them exactly;
    the committed tables, which the weekly refresh rewrites, within a margin wide enough for routine revisions and
    narrow enough to catch a broken source."""
    out: list[str] = []

    def rows(name, **match):
        return [r for r in tables.get(name, []) if all(r[k] == v for k, v in match.items())]

    def value(name, col, **match):
        found = rows(name, **match)
        if len(found) != 1:
            out.append(f"{name} {match}: {len(found)} rows where one is known")
            return None
        return float(found[0][col])

    def near(label, got, want, margin, fixture_slack=0.5):
        if got is None:
            return
        if abs(got - want) > (fixture_slack if exact else margin * want):
            out.append(f"{label}: {got:g} is not {want:g}" + ("" if exact else f" within {margin:.0%}"))

    peak = [r for r in rows("jobless", iso3="USA") if r["youth_jobless_thousands"]]
    if peak and not 2009 <= int(max(peak, key=lambda r: float(r["youth_jobless_thousands"]))["year"]) <= 2011:
        out.append("USA youth joblessness no longer peaks around 2010")
    for year, want in (("2026", 8245), ("2019", 7580)):
        near(f"USA 25-34 living with parents {year}", value("living_with_parents", "at_home_thousands", iso3="USA", year=year), want, 0.05)
    for year, want in (("2019", 140), ("2025", 231)):
        near(f"USA jobless over a year {year}", value("long_jobless", "jobless_12m_plus_thousands", iso3="USA", year=year), want, 0.15)
    if rows("long_jobless", iso3="CAN"):
        out.append("long_jobless has Canada, which ILOSTAT leaves incomplete (the comparable table has it)")
    for year, want in (("2019", 27), ("2025", 30)):  # rent over graduate pay, cents on the dollar
        near(f"USA rent per graduate dollar {year}", value("rent_share_us", "rent_cents_per_grad_dollar", year=year), want, 0.05)
    canada = {r["year"]: float(r["value"]) for r in rows("comparable_step1_job", iso3="CAN", measure="long_jobless_people")}
    for year, want in (("2019", 10400), ("2025", 40300)):  # Statistics Canada 14-10-0342-01
        near(f"CAN jobless over a year {year}", canada.get(year), want, 0.15, fixture_slack=100)
    for r in rows("long_jobless"):
        if r["jobless_thousands"] and float(r["jobless_12m_plus_thousands"]) > float(r["jobless_thousands"]):
            out.append(f"{r['iso3']} {r['year']}: more people jobless over a year than jobless at all")
    for r in rows("living_with_parents"):
        if not 0 < float(r["per_100"]) < 100 or float(r["at_home_thousands"]) >= float(r["population_thousands"]):
            out.append(f"{r['iso3']} {r['year']} {r['age']}: living with parents is not a share of the population")
    for r in rows("grads_us_monthly"):
        if not 20 < float(r["recent_grad_underemployed_pct"]) < 60:
            out.append(f"USA {r['date']}: recent graduates underemployed {r['recent_grad_underemployed_pct']}%")
    return out


def known_values_hold(data: Data) -> list[str]:
    return known_values(data.tables)


def committed_files_are_what_the_tables_give(data: Data) -> list[str]:
    """public/data/*.json is exactly what data/clean/*.csv gives: no hand-typed numbers."""
    from pipeline import home, price_checks, schemas, steps
    out = []
    for name, make in steps.STEPS.items():
        doc = data.public[name]
        rebuilt = schemas.FILES[name].model_validate(make(data.tables, doc["meta"]["built"])).model_dump(mode="json", exclude_none=True)
        if rebuilt != doc:
            out.append(f"{name}.json differs from data/clean. Rebuild with pipeline/build.py.")
    doc = data.public["home-affordability"]
    rebuilt = schemas.HomeAffordability.model_validate(home.make(data.tables, doc["meta"]["built"], home.SOURCES)).model_dump(mode="json", exclude_none=True)
    if rebuilt != doc:
        out.append("home-affordability.json differs from data/clean. Rebuild with pipeline/build.py.")
    checks = data.public["price-checks"]
    rebuilt = schemas.PriceChecks.model_validate(price_checks.make(data.tables, checks["meta"]["built"])).model_dump(mode="json", exclude_none=True)
    if rebuilt != checks:
        out.append("price-checks.json differs from data/clean. Rebuild with pipeline/build.py.")
    for name in (*schemas.FILES, *schemas.TOOLS):
        if json.loads((data.root / "schemas" / f"{name}.schema.json").read_text()) != schemas.json_schema(name):
            out.append(f"schemas/{name}.schema.json is out of date. Run pipeline/build.py --schemas.")
    return out


def pay_checks_hold_together(data: Data) -> list[str]:
    out = []
    for r in data.tables["pay_checks"]:
        if not (r["from"] < r["to"] and r["through"].startswith(r["to"][:4]) and 50 < float(r["real_pay_index"]) < 200):
            out.append(f"{r['iso3']} second pay count: dates or index out of range")
        if r["after_inflation"] == "1" and abs(float(r["real_pay_index"]) - 100 * float(r["value_to"]) / float(r["value_from"])) > 0.02:
            out.append(f"{r['iso3']} second pay count: already after prices, but the index is not the two values divided")
    return out


def every_economy_is_compared_with_an_honest_gap_label(data: Data) -> list[str]:
    from pipeline import schemas
    from pipeline.config import COUNTRIES
    out = []
    for name in schemas.FILES:
        doc = data.public[name]
        by = {c["country"]: c for c in doc["compared"]}
        if set(by) != set(COUNTRIES):
            out.append(f"{name}: compared lists {sorted(set(by) ^ set(COUNTRIES))} wrongly")
        lead = next(m["id"] for m in doc["measures"] if m["lead"])
        have = {s["country"] for s in doc["comparison"] if s["measure"] == lead}
        for iso, row in by.items():
            if (iso in have) == bool(row.get("no_comparable_data")) or (iso not in have and row.get("note") != "no comparable data"):
                out.append(f"{name} {iso}: the gap label does not match whether {lead} is there")
    return out


def every_country_has_the_core_figures(data: Data) -> list[str]:
    """Base year and newest year for each core measure, bar the gaps and early ends in data/manual/reviewed_data_faults.json."""
    from pipeline.config import BASE_YEAR, COUNTRIES
    out = []
    gaps = {(e["measure"], e["iso3"]): e for e in _REVIEWED["no_series"]}
    for table, measure in (("comparable_step1_job", "jobless_per_1000"), ("comparable_step3_paid", "real_pay_index_2019"),
                           ("comparable_step3_paid", "rent_index_2019"), ("comparable_step3_paid", "house_price_index_2019")):
        have = {(r["iso3"], int(r["year"])) for r in data.tables[table] if r["measure"] == measure}
        latest = max(y for _, y in have)
        for iso in COUNTRIES:
            note = gaps.get((measure, iso))
            years = [y for i, y in have if i == iso]
            if note and "ends" not in note:
                if years:
                    out.append(f"{iso} {measure}: now has figures; take it off no_series")
                continue
            end = note["ends"] if note else max(years, default=0)
            if not note and end < latest - 1:  # sources reach different quarters, China counts once a year: a year back is the floor
                out.append(f"{iso} {measure}: stops in {end}, the others in {latest}")
            if (iso, BASE_YEAR) not in have or (iso, end) not in have or (iso, end + 1) in have:
                out.append(f"{iso} {measure}: no figure for {BASE_YEAR} or {end}")
    return out


def no_row_has_a_duplicate_key(data: Data) -> list[str]:
    """One row per key in every clean table, including the ones no adapter owns."""
    keys = {f"comparable_{s}": ("iso3", "year", "measure") for s in STEPS}
    keys |= {t: ("iso3", "year") for t in ("cpi", "jobless", "neet", "pay", "long_jobless")}
    keys |= {t: ("year",) for t in ("grad_wages_us", "rent_share_us", "us_cpi")}
    keys |= {"grads_us_monthly": ("date",), "rent": ("iso3", "date", "measure"), "living_with_parents": ("iso3", "year", "age"),
             "overqualification_ca": ("iso3", "census_year", "age"), "home_places": ("iso3", "city"),
             "home_prices": ("iso3", "city", "date"), "home_rents": ("iso3", "city", "date"), "home_rates": ("iso3", "date"),
             "home_rate_steps": ("iso3", "date", "loan_share"), "home_rules": ("iso3", "rule", "region"),
             "home_take_home": ("iso3", "region", "year", "gross"), "home_tax_bands": ("iso3", "kind", "region", "over"),
             "home_us_costs": ("iso3", "city"), "home_pay": ("iso3", "city", "date", "age"),
             "youth_pay_annual": ("iso3", "year", "age"), "mortgage_rates": ("iso3", "date"), "savings_returns": ("iso3", "kind"),
             "home_cities": ("iso3", "city"), "india_stamp_duty": ("iso3", "state", "kind", "over"),
             "inflation_counts": ("iso3", "side", "label"), "inflation_methods": ("iso3",), "pay_checks": ("iso3",)}
    out = []
    for table, cols in keys.items():
        seen: set = set()
        for r in data.tables.get(table, []):
            k = tuple(r[c] for c in cols)
            if k in seen:
                out.append(f"{table}: {dict(zip(cols, k))} appears twice")
            seen.add(k)
    return out


# Publishers whose terms do not allow their figures here; see docs/sources.md.
CLOSED_PUBLISHERS = re.compile(r"zillow|freddie|greix|immowelt|magicbricks|hompa|swissrei|interhyp|moneypark|experian|finanztip|"
                               r"firstrungnow|jilpt|numbeo|pnb", re.I)


def no_figure_comes_from_a_closed_publisher(data: Data) -> list[str]:
    files = [*(data.root / "data" / "clean").glob("*.csv"), *(data.root / "public" / "data").glob("*.json")]
    return [f"{f.name} names a publisher whose figures may not be republished" for f in files if CLOSED_PUBLISHERS.search(f.read_text())]


def every_source_is_credited_by_its_link(data: Data) -> list[str]:
    credits = (data.root / "CREDITS.md").read_text()
    out = []
    for name, doc in data.public.items():
        for s in doc.get("meta", {}).get("sources", []):
            # The brackets of a Markdown link, so a shorter address cannot pass inside a longer one.
            if f"(<{s['url']}>)" not in credits and f"({s['url']})" not in credits:
                out.append(f"{name}.json: {s['id']} {s['url']} is not in CREDITS.md")
    return out


def the_registry_traces_every_figure(data: Data) -> list[str]:
    """Every source on the site has its terms, every measure and city is in the glossary, and a source lists only its own tables."""
    from pipeline import registry
    docs = {n: data.public[n] for n in (*registry.STEP_FILES, "home-affordability", "price-checks", "sources", "glossary")}
    out = []
    listed = {s["id"]: s for s in docs["sources"]["meta"]["sources"]}
    for name in (*registry.STEP_FILES, "home-affordability", "price-checks"):
        for s in docs[name]["meta"]["sources"]:
            if f"{name}.json" not in listed.get(s["id"], {}).get("used_in", ()) or listed[s["id"]]["url"] != s["url"]:
                out.append(f"sources.json does not list {s['id']} as used in {name}.json with its link")
    out += [f"sources.json: {i} has no licence, licence link or datasets" for i, s in listed.items()
            if not (s["licence"] and s["licence_url"] and s["datasets"])]
    metrics = {m["id"]: m for m in docs["glossary"]["metrics"]}
    for name in registry.STEP_FILES:
        for row in docs[name]["comparison"]:
            entry = next((c for c in metrics.get(row["measure"], {}).get("countries", []) if c["iso3"] == row["country"]), None)
            if not entry or entry["latest"] != str(max(p["year"] for p in row["points"])):
                out.append(f"glossary: {row['country']} {row['measure']} is missing or not at its newest year")
    cities = {(c["iso3"], c["name"]) for c in docs["glossary"]["cities"]}
    wanted = {(c["iso3"], x["name"]) for c in docs["home-affordability"]["countries"] for x in c["cities"]}
    out += [f"glossary: city {k} is {'missing' if k in wanted else 'not in the home tool'}" for k in sorted(cities ^ wanted)]
    owners = registry._owners({n: docs[n] for n in registry.STEP_FILES})
    out += [f"sources.json: {sid} lists table {d}, which is not its own" for sid, s in listed.items() for d in s["datasets"]
            if d not in registry._owned(sid, [d], owners)]
    out += [f"{n}: the notice on commercial use is missing" for n in ("sources", "glossary")
            if "Commercial use needs prior written approval" not in docs[n]["meta"]["use"]]
    return out


# Read only inside one step table, so not listed in data/refresh_schedule.json by their own id. Add none.
UNSCHEDULED = {"census_cps", "dfe_glms", "destatis_earnings", "estat_bsws", "estat_census", "estat_jp", "eurostat_oq",
               "ibge_census", "ibge_pnadc", "statcan_lfs"}


def the_schedule_covers_every_source(data: Data) -> list[str]:
    from pipeline import home
    schedule = json.loads((data.root / "data" / "refresh_schedule.json").read_text())
    covered = {i for s in schedule["sources"] for i in [s["id"], *s.get("covers", [])]}
    wanted = {s["id"] for s in home.SOURCES} | {i.source for i in catalogue.INPUTS} | {a.id.split(":")[0] for a in catalogue.ADAPTERS}
    out = [f"data/refresh_schedule.json does not cover source {i}" for i in sorted(wanted - covered - UNSCHEDULED)]
    return out + [f"data/refresh_schedule.json: {s['id']} is fetched by hand but says nothing about what a person must do"
                  for s in schedule["sources"] if s["fetch"].startswith("manual") and not s.get("hand")]


def the_refresh_workflow_keeps_its_promises(data: Data) -> list[str]:
    """Policy of .github/workflows/refresh-data.yml, read as text: no secret beyond three free keys, nothing reaches main,
    writing rights only where a branch is pushed."""
    path = data.root / ".github" / "workflows" / "refresh-data.yml"
    if not path.exists():
        return []
    text = path.read_text()
    out = []
    if set(re.findall(r"secrets\.(\w+)", text)) - {"BLS_API_KEY", "FRED_API_KEY", "REINFOLIB_KEY"}:
        out.append("refresh-data.yml needs a secret beyond the three free API keys")
    if "HEAD:main" in text or "REFRESH_PUBLISH" in text or [ln.strip() for ln in text.splitlines() if "git push" in ln] != ['git push origin "HEAD:refs/heads/$branch"']:
        out.append("refresh-data.yml can push somewhere other than its own data-refresh branch")
    jobs = text[text.index("\njobs:\n"):]
    head = lambda job: (re.search(rf"^  {job}:\n(.*?)(?=^  [a-z]+:\n|\Z)", jobs, re.M | re.S) or [""] * 2)[1].split("steps:")[0]  # noqa: E731
    if "\npermissions: {}\n" not in text or ": write" in head("data") or ": write" in head("gates"):
        out.append("refresh-data.yml gives writing rights to a job that only reads, or lists no permissions")
    return out


FILE_RULES = (known_values_hold, committed_files_are_what_the_tables_give, pay_checks_hold_together,
              every_economy_is_compared_with_an_honest_gap_label, every_country_has_the_core_figures, no_row_has_a_duplicate_key,
              no_figure_comes_from_a_closed_publisher, every_source_is_credited_by_its_link, the_registry_traces_every_figure,
              the_schedule_covers_every_source, the_refresh_workflow_keeps_its_promises)


def main(root: Path | None = None) -> int:
    """`python -m pipeline.data_checks`: every check over the committed files. One line per fault; exit 1 if any."""
    data = Data.load(root or Path(__file__).resolve().parents[1])
    faults = [f"{c.__name__}: {m}" for c in (*CHECKS, *FILE_RULES) for m in c(data)]
    print("\n".join(faults[:40]) + (f"\n… and {len(faults) - 40} more" if len(faults) > 40 else ""))
    print(f"data checks {'FAILED: ' + str(len(faults)) + ' faults' if faults else 'passed: ' + str(len(CHECKS) + len(FILE_RULES)) + ' rules'}")
    return 1 if faults else 0


if __name__ == "__main__":
    raise SystemExit(main())

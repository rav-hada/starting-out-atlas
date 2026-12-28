"""The four story steps, built only from clean tables, one JSON file each in public/data/."""
from __future__ import annotations

import importlib
import pkgutil
import re

from . import sources as sources_pkg
from .adapters import first_unlinked
from .adapters.steps import BY_ID, JOBS_INPUTS
from .config import BASE_YEAR, COUNTRIES
from .harmonise import step1_job, step2_real_job, step3_paid, step4_life
from .harmonise.periods import Line
from .metric import metric
from .sources import national_cpi
from .sources import bls, census, census_hvs, ilostat, nyfed, statcan

BREAK_NOTE = "Break in series: the survey changed this year, so compare across it with care"
# ILOSTAT labels these 15-24, but the US survey (CPS) starts at 16 (ILO note C6:1058).
YOUTH_AGES = {"USA": "16 to 24"}
MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September",
          "October", "November", "December"]


def _source(mod, datasets):
    return {**{k: mod.SOURCE[k] for k in ("id", "name", "url")}, "datasets": datasets}


def _countries(series):
    isos = sorted({s["country"] for s in series}, key=list(COUNTRIES).index)
    return [{"iso3": i, "name": COUNTRIES[i]} for i in isos]


def _series(sid, label, country, unit, source_id, table, points, estimate=False):
    return {"id": sid, "label": label, "country": country, "unit": unit, "source_id": source_id,
            "clean_table": f"data/clean/{table}.csv", "estimate": estimate, "points": points}


def _points(rows, iso, col, scale=1.0, key="year", nd=0):
    pts = []
    for r in rows:
        if (iso is None or r.get("iso3") == iso) and r.get(col) not in ("", None):
            v = float(r[col]) * scale
            p = {"year": int(str(r[key])[:4]), "value": round(v, nd) if nd else round(v)}
            if str(r.get("break_in_series", "")) == "1":
                p["note"] = BREAK_NOTE
            pts.append(p)
    return sorted(pts, key=lambda p: p["year"])


def _current(series):
    """Drop a series that stops before the base year: it cannot say anything about today."""
    return [s for s in series if max(p["year"] for p in s["points"]) >= BASE_YEAR]


def _headline(series, label, source_id, base_year=BASE_YEAR):
    pts = {p["year"]: p for p in series["points"]}
    if base_year not in pts:
        raise ValueError(f"{series['id']} {series['country']}: no {base_year} value for the headline")
    latest = max(pts)
    v, b = pts[latest]["value"], pts[base_year]["value"]
    return {"label": label, "country": series["country"], "unit": series["unit"], "value": v, "year": latest,
            "baseline_value": b, "baseline_year": base_year, "change": round(v - b, 2), "source_id": source_id,
            "clean_table": series["clean_table"], "estimate": series["estimate"], "note": pts[latest].get("note")}


def _annual(rows, col, nd=1, per_year=12):
    """Average monthly (per_year=12) or quarterly (per_year=4) rows to years.

    A part year gets a note naming the periods it covers."""
    acc: dict[int, list[tuple[int, float]]] = {}
    for r in rows:
        if r.get(col) not in ("", None):
            acc.setdefault(int(r["date"][:4]), []).append((int(r["date"][5:7]), float(r[col])))
    pts = []
    for y, vals in sorted(acc.items()):
        p = {"year": y, "value": round(sum(v for _, v in vals) / len(vals), nd)}
        if len(vals) < per_year:
            if per_year == 4:
                p["note"] = f"average of the first {len(vals)} quarters"
            else:
                p["note"] = f"January to {MONTHS[max(m for m, _ in vals)]} average"
        pts.append(p)
    return pts


def _moving_average_year(rows, col, nd=1):
    """NY Fed rates are already 12-month moving averages: take the last month of each year.

    December gives the calendar-year average; a part year takes its latest month and says so."""
    last: dict[int, tuple[int, float]] = {}
    for r in rows:
        if r.get(col) not in ("", None):
            y, m = int(r["date"][:4]), int(r["date"][5:7])
            if y not in last or m > last[y][0]:
                last[y] = (m, float(r[col]))
    pts = []
    for y, (m, v) in sorted(last.items()):
        p = {"year": y, "value": round(v, nd)}
        if m != 12:
            p["note"] = f"12 months to {MONTHS[m]} {y}"
        pts.append(p)
    return pts


def _meta(step, slug, title, question, built, sources):
    return {"step": step, "slug": slug, "title": title, "question": question, "built": built,
            "base_year": BASE_YEAR, "sources": sources}


def getting_a_job(t, built):
    series = []
    for iso in ("USA",):  # national detail; every country is in the comparison block
        ages = YOUTH_AGES.get(iso, "15 to 24")
        for sid, label, table, col in (
            ("jobless_12m_plus_15_24", f"People aged {ages} jobless for 12 months or more", "long_jobless",
             "jobless_12m_plus_thousands"),
            ("jobless_15_24", f"People aged {ages} looking for work and without a job", "jobless",
             "youth_jobless_thousands"),
            ("neet_15_24", f"People aged {ages} not in work, education or training", "neet", "neet_thousands"),
        ):
            pts = _points(t[table], iso, col, scale=1000)
            for p in pts:
                p["through"] = str(p["year"])
            measure = {"jobless_12m_plus_15_24": "long_jobless_people", "jobless_15_24": "jobless_people"}.get(sid)
            newer = [r for r in t.get("comparable_step1_job", [])  # the newest four quarters, same survey
                     if pts and r["iso3"] == iso and r["measure"] == measure and int(r["year"]) > pts[-1]["year"]]
            breaks = sorted({int(r["year"]) for r in t.get("comparable_step1_job", []) if r["iso3"] == iso
                             and r["measure"] == measure and str(r["break_in_series"]) == "1"
                             and int(r["year"]) > BASE_YEAR})  # the newest point is set against 2019 across these
            pts += [{"year": int(r["year"]), "value": round(float(r["value"])), "through": r["through"],
                     **({"note": f"Break in series: the survey changed in {' and '.join(map(str, breaks))}, so "
                                 "compare with 2019 with care"} if breaks else {})}
                    for r in sorted(newer, key=lambda r: int(r["year"]))]
            if pts:
                src = "ilostat"
                series.append(_series(sid, label, iso, "people", src, table, pts))
    series = _current(series)
    us = next(s for s in series if s["id"] == "jobless_12m_plus_15_24" and s["country"] == "USA")
    return {
        "meta": _meta(1, "getting-a-job", "Getting a job", "Can I find work at all?", built, [
            _source(ilostat, [ilostat.INDICATORS["unemployed_duration"], ilostat.INDICATORS["unemployed"],
                              ilostat.INDICATORS["neet"]])]),
        "headline": _headline(us, "Young Americans aged 16 to 24 who have been jobless for a year or more", "ilostat"),
        "countries": _countries(series),
        "series": series,
    }


def getting_a_real_job(t, built):
    g = t["grads_us_monthly"]
    series = [
        _series("recent_grad_underemployed", "Recent graduates (22 to 27) per 100 working in a job that does not need a degree",
                "USA", "per_100", "nyfed", "grads_us_monthly", _moving_average_year(g, "recent_grad_underemployed_pct")),
        _series("college_grad_underemployed", "All graduates (22 to 65) per 100 working in a job that does not need a degree",
                "USA", "per_100", "nyfed", "grads_us_monthly", _moving_average_year(g, "college_grad_underemployed_pct")),
        _series("recent_grad_unemployed", "Recent graduates per 100 in the labour force who are jobless",
                "USA", "per_100", "nyfed", "grads_us_monthly", _moving_average_year(g, "recent_grad_unemployed_pct")),
    ]
    ca = [r for r in t["overqualification_ca"] if r["age"] == "25-34"]
    if ca:
        series.append(_series("overqualified_25_34", "Degree holders aged 25 to 34 per 100 in a job that needs "
                              "high school or less (census)", "CAN", "per_100", "statcan", "overqualification_ca",
                              _points(ca, None, "overqualified_per_100", key="census_year", nd=1)))
    return {
        "meta": _meta(2, "getting-a-real-job", "Getting a real job", "Will my degree get me a graduate job?", built, [
            _source(nyfed, ["college-labor-underemployment-data.csv", "college-labor-unemployment-data.csv"]),
            _source(statcan, ["98-10-0650-01"])]),
        "headline": _headline(series[0], "Recent US graduates out of every 100 in a job that does not need their degree",
                              "nyfed"),
        "countries": _countries(series),
        "series": series,
    }


def _quarterly_rent(rows):
    """Full years, and the newest four quarters in place of the year they end in (docs/v2/freshness.md)."""
    line = Line({f"{r['date'][:4]}-Q{(int(r['date'][5:7]) + 2) // 3}": float(r["monthly_rent"]) for r in rows})
    return [{"year": y, "value": round(v), "through": through} for y, (v, through) in sorted(line.points().items())]


def getting_paid(t, built):
    series = []  # youth pay against older workers, for every country, is in the comparison block
    w = t["grad_wages_us"]
    base = w[-1]["dollars_of_year"] if w else None
    series.append(_series("recent_grad_median_pay", f"Median yearly pay of a recent US graduate, in {base} dollars",
                          "USA", "usd_per_year", "nyfed", "grad_wages_us", _points(w, None, "bachelor_median")))
    us_rent = [r for r in t["rent"] if r["iso3"] == "USA"]
    series.append(_series("typical_rent", "Typical US asking rent per month, dollars of each year", "USA",
                          "usd_per_month", "census_hvs", "rent", _quarterly_rent(us_rent)))
    ca_rent = [r for r in t["rent"] if r["iso3"] == "CAN" and r["measure"].startswith("average asking")]
    if ca_rent:
        series.append(_series("typical_rent", "Average asking rent for a 1-bedroom apartment in Canadian cities, "
                              "per month", "CAN", "cad_per_month", "statcan", "rent", _quarterly_rent(ca_rent)))
    share = _series("rent_cents_per_grad_dollar", "Cents of each dollar of a median recent US graduate's pay "
                    "before tax that the median US asking rent (vacant homes of all types) would take", "USA", "cents_per_dollar", "nyfed", "rent_share_us",
                    _points(t["rent_share_us"], None, "rent_cents_per_grad_dollar", nd=1), estimate=True)
    series.append(share)
    series = _current(series)
    sources = [_source(nyfed, ["college-labor-wages-data.csv"]), _source(census_hvs, ["histtab11.xlsx, Table 11A"]),
                _source(bls, [bls.SERIES]), _source(statcan, ["46-10-0092-01"])]
    return {
        "meta": _meta(3, "getting-paid", "Getting paid", "Is the pay enough to live on?", built, sources),
        **({"long_view": long_view(t["home_long_view"])} if t.get("home_long_view") else {}),
        "headline": _headline(share, "Cents of every dollar a median recent US graduate earns before tax that the typical asking rent for a US home would take", "nyfed"),
        "countries": _countries(series),
        "series": series,
    }


LONG_FROM = 1995  # the long view on Buying (pipeline/adapters/long_view.py)


def long_view(rows: list[dict]) -> list[dict]:
    """Buying's long view, one entry a country: a home's price against average pay in 1995 and in the newest year both
    series have. `ratio` is how many times the years of pay a home takes now are those of 1995. A country whose series
    start later gets their first years and no change, so the page can say so; nothing is spliced or filled in."""
    by: dict[tuple[str, str], dict[int, dict]] = {}
    for r in rows:
        by.setdefault((r["iso3"], r["measure"]), {})[int(r["year"])] = r
    out = []
    for iso in COUNTRIES:
        homes, pay = by.get((iso, "house_price_index"), {}), by.get((iso, "average_wage"), {})
        entry = {"country": iso, "from_year": LONG_FROM, "homes_from": min(homes, default=None),
                 "pay_from": min(pay, default=None)}
        both = sorted(set(homes) & set(pay))
        if LONG_FROM in homes and LONG_FROM in pay and both[-1] > LONG_FROM:
            to = both[-1]
            h0, h1, p0, p1 = (float(x[y]["value"]) for x, y in ((homes, LONG_FROM), (homes, to), (pay, LONG_FROM), (pay, to)))
            entry |= {"to_year": to, "homes": [h0, h1], "pay": [p0, p1], "currency": pay[to]["unit"].upper(),
                      "ratio": round((h1 / h0) / (p1 / p0), 4), "source_ids": [homes[to]["source_id"], pay[to]["source_id"]],
                      # Every year both series have, for the card's line: the same sum, each year against from_year.
                      "years": [{"year": y, "ratio": round((float(homes[y]["value"]) / h0) / (float(pay[y]["value"]) / p0), 4)}
                                for y in both if y >= LONG_FROM],
                      "metric": metric(unit="years", through=str(to), estimate=True, provisional=False)}
        out.append(entry)
    return out


def getting_a_life(t, built):
    series = []
    for iso in ("USA",):  # national detail; every country is in the comparison block
        rows = [r for r in t["living_with_parents"] if r["iso3"] == iso]
        if not rows:
            continue
        est, src = str(rows[0]["estimate"]) == "1", rows[0]["source"]
        series.append(_series("living_with_parents_25_34", "Adults aged 25 to 34 living with their parents", iso,
                              "people", src, "living_with_parents", _points(rows, iso, "at_home_thousands", scale=1000),
                              estimate=est))
        series.append(_series("living_with_parents_25_34_per_100", "Adults aged 25 to 34 per 100 living with their "
                              "parents", iso, "per_100", src, "living_with_parents",
                              _points(rows, iso, "per_100", nd=1)))
    series = _current(series)
    us = next(s for s in series if s["id"] == "living_with_parents_25_34" and s["country"] == "USA")
    return {
        "meta": _meta(4, "getting-a-life", "Getting a life", "Can I move out?", built, [
            _source(census, ["AD-1"])]),
        "headline": _headline(us, "Americans aged 25 to 34 living with their parents", "census_ad1"),
        "countries": _countries(series),
        "series": series,
    }


# ---------------------------------------------------------------------------------------------
# Comparison block: every country on one definition, from data/clean/comparable_<step>.csv
# ---------------------------------------------------------------------------------------------

# step file -> (comparable table, harmonise module, lead measure shown first)
COMPARISON = {
    "getting-a-job": ("comparable_step1_job", step1_job, "long_jobless_people"),
    "getting-a-real-job": ("comparable_step2_real_job", step2_real_job, "grads_in_nongrad_jobs_per_100"),
    "getting-paid": ("comparable_step3_paid", step3_paid, "real_pay_index_2019"),
    "getting-a-life": ("comparable_step4_life", step4_life, "with_parents_per_100"),
}
# Rent-to-pay in cents stays in the table for the three countries that publish a rent level,
# but the all-economy headline is the 2019 = 100 rent index.
SHOWN: dict[str, tuple[str, ...]] = {}
# Measures a step file carries (all when not listed). Step 3 ships its five story indexes and the two
# housing indexes behind the squeeze; the older youth-pay ratios stay in the clean table only.
STEP_MEASURES: dict[str, tuple[str, ...]] = {
    "getting-paid": ("real_pay_index_2019", "housing_squeeze_index_2019", "rent_squeeze_index_2019",
                     "mortgage_rate", "payment_index_2019", "payment_squeeze_index_2019", "nominal_pay_index_2019", "cpi_index_2019", "house_price_index_2019", "rent_index_2019"),
}
OLDEST_BASELINE = 2010  # census countries count only every five or ten years
# step file -> the inputs whose unlinked breaks end its comparison series. Pay (Step 3) is cut in its harmoniser.
# The inputs whose unlinked breaks end a series. The jobs rows carry on past the break and are cut here; the pay rows
# are already cut in the harmoniser, so they stop the year before it.
ENDED_BY = {"getting-a-job": JOBS_INPUTS, "getting-paid": ("monthly_pay_age",)}
NEW_SURVEY_LEVEL = {"IND"}  # countries whose newest level on a new survey is shown apart (docs/v2/freshness.md)


def _survey_change(inputs, iso: str, source_ids: set[str]) -> int | None:
    """The first year of an unlinked break, declared on an input crediting one of these sources."""
    declared = [b for i in (BY_ID[x] for x in inputs)
                if source_ids & {s if isinstance(s, str) else s["id"] for s in i.sources} for b in i.breaks]
    return first_unlinked(declared, iso, BASE_YEAR)


def _listed(sources) -> list[dict]:
    """SOURCES may be a list or a dict by id."""
    return list(sources.values() if isinstance(sources, dict) else sources)


def source_registry() -> dict[str, dict]:
    """Every SOURCE dict in pipeline/sources, by id (first one wins for a shared id)."""
    reg: dict[str, dict] = {}
    for m in pkgutil.iter_modules(sources_pkg.__path__):
        mod = importlib.import_module(f"{sources_pkg.__name__}.{m.name}")
        for src in [getattr(mod, "SOURCE", None), *_listed(getattr(mod, "SOURCES", ()))]:
            if isinstance(src, dict) and src.get("id"):
                reg.setdefault(src["id"], src)
    return reg


def _num(v):
    f = float(v)
    return int(f) if f.is_integer() and abs(f) >= 1000 else round(f, 2)


def _metric(r: dict) -> dict:
    """What the newest figure of a series says about itself, from its own row."""
    return metric(unit=r["unit"], through=r["through"], since=r["since"], estimate=r["estimate"] == "1",
                  provisional=r["provisional"] == "1")


_UN_POP_RE = re.compile(r"\bUN\b|United Nations|\bWPP\b")


def _geo_scope(measure: str, defn: str) -> str | None:
    if "NON-PRIVATE" in defn:
        return "urban"
    if measure in ("rent_index_2019", "rent_squeeze_index_2019") and "urban" in defn.lower():
        return "urban"
    if measure == "house_price_index_2019" and not re.search(r"; national\b", defn):
        return "urban"
    return None


def _extra_source_ids(source_ids: list[str], datasets: list[str], adj: str) -> list[str]:
    extra = [s["id"] for s in national_cpi.SOURCES
             if s["id"] not in source_ids and any(s["name"] in d for d in datasets)]
    if "BLS" in adj and "bls_cpi" not in source_ids and "bls_cpi" not in extra:
        extra.append("bls_cpi")
    return sorted(extra)


def _series_coverage(name: str, iso: str, comparable: bool, ended: bool, last_year: int,
                     geo_scope: str | None, source_ids: list[str]) -> dict:
    if ended:
        cov: dict = {"state": "partial", "reason": "survey_break", "until": last_year}
        if iso == "IND":
            cov["source"] = "MoSPI"
        return cov
    if geo_scope == "urban":
        cov = {"state": "partial", "reason": "urban_only"}
        if iso == "IND" and "mospi_cpi" in source_ids:
            cov["source"] = "MoSPI"
        return cov
    if not comparable and name != "getting-paid":
        if iso == "CHN" and "ilostat" in source_ids:
            return {"state": "partial", "reason": "modelled_estimate", "source": "ILO"}
        return {"state": "partial", "reason": "different_definition"}
    return {"state": "live"}


def comparison(t, name):
    """Series per (measure, country) plus a 2019-against-latest summary of the lead measure."""
    table, mod, lead = COMPARISON[name]
    rows = t.get(table, [])
    groups: dict[tuple[str, str], list[dict]] = {}
    keep = STEP_MEASURES.get(name)
    for r in rows:
        if r["iso3"] not in SHOWN.get(r["measure"], COUNTRIES) or (keep and r["measure"] not in keep):
            continue
        groups.setdefault((r["measure"], r["iso3"]), []).append(r)
    order = list(COUNTRIES)
    series = []
    flags: dict[tuple[str, str], dict[int, dict]] = {}
    for (measure, iso), rs in sorted(groups.items(), key=lambda kv: (list(mod.MEASURES).index(kv[0][0]),
                                                                      order.index(kv[0][1]))):
        rs = sorted(rs, key=lambda r: int(r["year"]))
        # An unlinked break ends the series the year before; the clean table keeps the later rows, flagged.
        end = _survey_change(ENDED_BY.get(name, ()), iso, {r["source_id"] for r in rs})
        later = end is not None and int(rs[-1]["year"]) >= end  # rows from the new survey are on file
        ended = later or (end is not None and name == "getting-paid" and int(rs[-1]["year"]) == end - 1)
        new_survey = None
        if later and iso in NEW_SURVEY_LEVEL:
            newest_row = rs[-1]
            new_survey = {"year": int(newest_row["year"]), "value": _num(newest_row["value"]),
                          "through": newest_row["through"], "note": "New survey, not comparable with 2019"}
            if newest_row.get("since"):
                new_survey["since"] = newest_row["since"]
            new_survey["metric"] = _metric(newest_row)
            if newest_row["age"] != rs[0]["age"]:  # another age band than the series: say so, and credit it
                new_survey["age"] = newest_row["age"]
                new_survey["note"] += f"; ages {newest_row['age']}, from the statistics ministry's quarterly bulletin"
        if ended:
            rs = [r for r in rs if int(r["year"]) < end]
            if not rs:
                continue
        last = rs[-1]
        flags[(measure, iso)] = {int(r["year"]): {"comparable": r["comparable"] == "1",
                                                  "break": r["break_in_series"] == "1"} for r in rs}
        all_comparable = all(r["comparable"] == "1" for r in rs)
        pts = []
        for r in rs:
            p = {"year": int(r["year"]), "value": _num(r["value"])}
            if r.get("through"):
                p["through"] = r["through"]
            if r.get("since"):
                p["since"] = r["since"]
            if r.get("base_through"):
                p |= {"pay_index": float(r["pay_index"]), "cost_index": float(r["cost_index"]),
                      "base_through": r["base_through"]}
            if r["provisional"] == "1":
                p["provisional"] = True
            notes = []
            if r["break_in_series"] == "1":
                notes.append(BREAK_NOTE)
            if not all_comparable and r["comparable"] != "1":
                notes.append("Not comparable with other countries this year")
            if notes:
                p["note"] = "; ".join(notes)
            pts.append(p)
        sids = sorted({r["source_id"] for r in rs})
        dsets = sorted({r["dataset"] for r in rs})
        defn, adj = last["national_definition"], last["adjustment"]
        comp = last["comparable"] == "1"
        geo = _geo_scope(measure, defn)
        extra_sids = _extra_source_ids(sids, dsets, adj)
        series.append({
            "measure": measure, "country": iso, "unit": last["unit"], "age": last["age"],
            "source_ids": sids, "datasets": dsets,
            "national_definition": defn, "adjustment": adj,
            "comparable": comp, "estimate": any(r["estimate"] == "1" for r in rs),
            "clean_table": f"data/clean/{table}.csv", "points": pts, "metric": _metric(last),
            "coverage": _series_coverage(name, iso, comp, ended, int(last["year"]), geo, sids),
            **({"geo_scope": geo} if geo else {}),
            **({"min_age": 16} if "from age 16" in defn else {}),
            **({"uses_un_population": True} if _UN_POP_RE.search(adj) else {}),
            **({"extra_source_ids": extra_sids} if extra_sids else {}),
            **({"survey_changed": end} if ended else {}),
            **({"new_survey": new_survey} if new_survey else {}),
        })
    summary = [_compare(s, flags[(s["measure"], s["country"])]) for s in series if s["measure"] == lead]
    have = {c["country"] for c in summary}
    lead_unit = next(m.unit for m in mod.MEASURES.values() if m.id == lead)
    for iso in COUNTRIES:
        if iso not in have:
            summary.append({
                "country": iso, "unit": lead_unit, "comparable": False, "estimate": False,
                "no_comparable_data": True, "breaks_since_baseline": [],
                "caveats": ["no comparable data"], "trend_reliable": False,
                "coverage": {"state": "unavailable", "reason": "no_comparable_data"},
                "note": "no comparable data",
            })
    order = list(COUNTRIES)
    summary.sort(key=lambda c: order.index(c["country"]))
    measures = [{"id": m.id, "unit": m.unit, "age": m.age, "definition": m.definition, "lead": m.id == lead}
                for m in mod.MEASURES.values() if any(s["measure"] == m.id for s in series)]
    return {"measures": measures, "compared": summary, "comparison": series}


def _compare(series, flags):
    """Lead measure for one country: latest against 2019 (or the nearest earlier year from 2010), with
    plain caveats whenever the change could mislead: a survey change inside the window, a latest
    figure from 2019 or earlier or from the pandemic year 2020, or a long gap."""
    pts = {p["year"]: p for p in series["points"]}
    latest = max(pts)
    item = {"country": series["country"], "unit": series["unit"], "year": latest, "value": pts[latest]["value"],
            "comparable": flags[latest]["comparable"], "estimate": series["estimate"],
            "no_comparable_data": False}
    if series["unit"] == "people":
        item["people"] = pts[latest]["value"]
    caveats = []
    if latest <= BASE_YEAR:
        caveats.append(f"No figure after {BASE_YEAR}; the latest is from {latest}")
    else:
        base = max((y for y in pts if OLDEST_BASELINE <= y <= BASE_YEAR), default=None)
        if base is not None:
            item.update(baseline_year=base, baseline_value=pts[base]["value"],
                        change=round(pts[latest]["value"] - pts[base]["value"], 2))
            if pts[base]["value"]:
                item["index_2019"] = round(100 * pts[latest]["value"] / pts[base]["value"], 1)
            if series["unit"] == "people":
                item["people"] = pts[latest]["value"]
            item["comparable"] = flags[latest]["comparable"] and flags[base]["comparable"]
            breaks = [y for y, f in sorted(flags.items()) if base < y <= latest and f["break"]]
            item["breaks_since_baseline"] = breaks
            if breaks:
                caveats.append(f"The survey changed in {', '.join(map(str, breaks))}: part of the change since "
                               f"{base} may come from the new method")
            if base != BASE_YEAR:
                caveats.append(f"No {BASE_YEAR} figure; compared with {base}")
            if latest - base > 8:
                caveats.append(f"{latest - base} years between the two figures")
        else:
            caveats.append(f"No figure between {OLDEST_BASELINE} and {BASE_YEAR} to compare with")
        if latest == 2020:
            caveats.append("The latest figure is from 2020, the first pandemic year")
    item["caveats"] = caveats
    item["trend_reliable"] = ("change" in item and not item.get("breaks_since_baseline") and latest > 2020
                              and latest - item["baseline_year"] <= 8)
    item["coverage"] = series.get("coverage", {"state": "live"})
    if pts[latest].get("note"):
        item["note"] = pts[latest]["note"]
    return item


def _with_comparison(make, name):
    def build(t, built):
        doc = make(t, built)
        block = comparison(t, name)
        doc.update(block)
        reg = source_registry()
        listed = {s["id"]: s for s in doc["meta"]["sources"]}
        for s in block["comparison"]:
            for sid in s["source_ids"]:
                # a source may carry credit fields the step files do not have
                src = listed.get(sid) or {**{k: reg[sid][k] for k in ("id", "name", "url")}, "datasets": []}
                src["datasets"] = sorted(set(src["datasets"]) | set(s["datasets"]))
                listed[sid] = src
        for r in t.get(COMPARISON[name][0], []):  # a source behind a new-survey level only
            if r["iso3"] in NEW_SURVEY_LEVEL and r["source_id"] not in listed:
                listed[r["source_id"]] = {**{k: reg[r["source_id"]][k] for k in ("id", "name", "url")},
                                          "datasets": [r["dataset"]]}
        for extra in national_cpi.SOURCES:  # an office that only carries another publisher's price series forward
            used = [r["dataset"] for r in t.get(COMPARISON[name][0], []) if extra["name"] in r["dataset"]]
            if used:
                listed[extra["id"]] = {**{k: extra[k] for k in ("id", "name", "url")}, "datasets": sorted(set(used))}
        doc["meta"]["sources"] = list(listed.values())
        isos = {s["country"] for s in doc["series"]} | {s["country"] for s in block["comparison"]}
        doc["countries"] = [{"iso3": i, "name": COUNTRIES[i]} for i in COUNTRIES if i in isos]
        return doc
    return build


STEPS = {
    "getting-a-job": _with_comparison(getting_a_job, "getting-a-job"),
    "getting-a-real-job": _with_comparison(getting_a_real_job, "getting-a-real-job"),
    "getting-paid": _with_comparison(getting_paid, "getting-paid"),
    "getting-a-life": _with_comparison(getting_a_life, "getting-a-life"),
}

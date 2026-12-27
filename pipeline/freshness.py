"""docs/v2/freshness-table.md: for every series and country the newest period, the publisher's rhythm and why the
series stops there (docs/v2/freshness.md). Made from the clean tables, cut the way the step pages cut them, so a rebuild
gives the same bytes."""
from __future__ import annotations

import datetime as dt

from .config import COUNTRIES, ROOT, period_end, write_text
from .steps import comparison
from .windows import NOT_COLLECTED, quarter_after, span

PATH = ROOT / "docs" / "v2" / "freshness-table.md"

# Source id -> how often its publisher adds a period.
RHYTHM = {
    "bls_cpi": "monthly", "oecd_cpi": "monthly", "eurostat": "monthly", "statcan": "monthly",
    "ons_cpi": "monthly", "japan_cpi": "monthly", "ibge_ipca": "monthly", "mospi_cpi": "monthly",
    "bis_rpp": "quarterly", "eurostat_lci": "quarterly", "fhfa_nmdb": "quarterly", "pboc_mpr": "quarterly",
    "ecb_mir": "monthly", "boc_rates": "monthly", "boe_rates": "monthly", "snb_rates": "monthly",
    "bcb_sgs": "monthly", "rbi_walr": "monthly", "bls_cps_earnings": "quarterly", "ons_ashe6": "yearly (April)",
    "ons_ashe8": "yearly (April)", "ons_pipr": "monthly", "uk_hpi_ftb": "monthly", "oecd_wages": "yearly",
    "destatis_wage_index": "quarterly", "estat_bsws": "yearly (June)", "scb_salary": "yearly", "nbs_wages": "yearly", "ilostat": "yearly",
    "epfo_interest_rate": "yearly", "fca_projection_rate": "when reviewed", "estv_return_estimate": "yearly",
    "bmf_fund_example": "when reviewed", "philadelphia_fed_spf": "yearly", "deutschlandatlas_rents": "yearly",
}
# Why a country's own pay or rent series is no newer: a property of its source, so it goes once the source changes.
# (kind, iso3) -> (source id, reason)
REASONS = {
    ("pay", "CAN"): ("ilostat", "pay at 25-34 comes yearly; Statistics Canada's monthly wages have no 25-34 group"),
    ("pay", "CHN"): ("nbs_wages", "yearly releases only"),
    ("pay", "CHE"): ("oecd_wages", "the statistics office's quarterly estimate gives only year-on-year changes for the "
                                "year so far, with quarters of 2020 left blank, so it makes no quarterly series from "
                                "2019"),
    ("pay", "BRA"): ("ilostat", "pay at 25-34 comes yearly; the quarterly survey tables have no 25-34 group"),
    ("pay", "JPN"): ("estat_bsws", "the June survey is yearly, published the next spring"),
    ("pay", "GBR"): ("ons_ashe6", "April survey; the newest April is provisional"),
    ("pay", "SWE"): ("scb_salary", "pay at 25-34 is yearly"),
    ("rent", "IND"): ("mospi_cpi", "the 2012 price base ends in December 2025 and the ministry links no rent series to "
                                   "the new one"),
}
# Job counts that stop short of the other countries: (iso3, the quarter they stop at) -> reason. The entry no longer
# applies once the series moves on.
JOB_REASONS = {
    ("POL", "2026-Q2"): "source changed in Q3",
}
# A ratio -> its two parts, as (series, how this list names it).
RATIOS = {
    "real_pay_index_2019": (("nominal_pay_index_2019", "pay"), ("cpi_index_2019", "consumer prices")),
    "rent_squeeze_index_2019": (("rent_index_2019", "rent"), ("nominal_pay_index_2019", "pay")),
    "housing_squeeze_index_2019": (("house_price_index_2019", "house prices"), ("nominal_pay_index_2019", "pay")),
    "payment_squeeze_index_2019": (("payment_index_2019", "the loan payment"), ("nominal_pay_index_2019", "pay")),
    "payment_index_2019": (("house_price_index_2019", "house prices"), ("mortgage_rate", "the loan rate")),
}
PRICE_KINDS = {"cpi_index_2019": "prices", "rent_index_2019": "rent", "nominal_pay_index_2019": "pay"}


def _gap_reason(iso: str) -> str:
    year, quarter = NOT_COLLECTED[iso].split("-")
    return (f"{quarter} {year} was not fully collected, so this is the whole quarters after it against the same "
            "quarters of 2019, until four exist")


def _ratio_reason(measure: str, iso: str, point: dict, newest: dict[tuple[str, str], str]) -> str:
    """Which part a ratio waits for, read from how far its parts themselves reach."""
    through, base = point["through"], point.get("base_through", "")
    parts = [(name, newest[series, iso]) for series, name in RATIOS[measure] if (series, iso) in newest]
    if iso in NOT_COLLECTED:
        first = quarter_after(NOT_COLLECTED[iso])
        for name, reach in parts:
            if "-Q" in reach and reach >= first and _end(reach) > _end(through) and len(span(first, reach)) < 2:
                return (f"{name} reaches only {reach}, one quarter after the {NOT_COLLECTED[iso]} gap; two are needed, "
                        f"so it stays {through}")
    if "-Q" in base:
        month = {"Q1": "March", "Q2": "June"}[base[-2:]]
        return f"yearly pay survey; prices and costs run over the year to {month}"
    if len(parts) < 2 or _end(parts[0][1]) == _end(parts[1][1]):
        return "both parts reach this far"
    name, reach = min(parts, key=lambda p: _end(p[1]))
    return f"waits for {name} (newest {reach})"


def _end(period: str) -> dt.date:
    return period_end(period) or dt.date.min


def _step(tables: dict[str, list[dict]], name: str) -> list[tuple]:
    """One row per series the step page shows: a series cut before a new survey ends where the page ends it, and a
    level from the new survey is a line of its own."""
    series = comparison(tables, name)["comparison"]
    last = {(s["measure"], s["country"]): max(s["points"], key=lambda p: p["year"]) for s in series}
    newest = {key: p.get("through") or str(p["year"]) for key, p in last.items()}
    out = []
    for s in series:
        measure, iso = s["measure"], s["country"]
        point, through = last[measure, iso], newest[measure, iso]
        since = point.get("since", "")
        jobs = name == "getting-a-job"
        source = next((x for x in s["source_ids"] if x in RHYTHM), "")
        rhythm = (not jobs and RHYTHM.get(source)) or ("quarterly" if "-Q" in through else "yearly")
        changed = s.get("survey_changed")
        kind = PRICE_KINDS.get(measure, "")
        known = REASONS.get((kind, iso))
        if measure in RATIOS and not jobs:
            rhythm = "as its parts"
        if changed:
            why = f"the survey changed in {changed} with no link to the old figures, so the series ends before it"
        elif since:
            why = _gap_reason(iso)
        elif measure in RATIOS and not jobs:
            why = _ratio_reason(measure, iso, {**point, "through": through}, newest)
        elif jobs and (iso, through) in JOB_REASONS:
            why = JOB_REASONS[iso, through]
        elif known and known[0] in s["source_ids"]:
            why = known[1]
        else:
            why = "newest the publisher has"
        out.append((measure, iso, f"{since} to {through}" if since else through, rhythm, why))
        if level := s.get("new_survey"):
            out.append((f"{measure}, new survey level", iso, level["through"],
                        "quarterly" if "-Q" in level["through"] else "yearly",
                        ("one quarter alone; " if level.get("since") == level["through"] else "")
                        + "new survey, shown on its own: not comparable with 2019"))
    return out


def _latest(periods) -> str:
    return max((str(p) for p in periods), key=lambda p: (str(period_end(p) or ""), p))


# clean table -> (the name in this list, the column that dates a row)
HOME = {"home_rates": ("loan rate", "date"), "home_prices": ("home prices", "date"), "home_rents": ("city rents", "date"),
        "home_pay": ("pay in the calculator", "date"), "savings_returns": ("savings returns", "period"),
        "home_us_costs": ("property tax and insurance", "date")}


def _home(tables: dict[str, list[dict]]) -> list[tuple]:
    out = []
    for table, (name, column) in HOME.items():
        groups: dict[tuple[str, str], list[str]] = {}
        for r in tables.get(table, []):
            groups.setdefault((r["iso3"], r["source_id"]), []).append(r[column])
        for (iso, source), periods in groups.items():
            through = _latest(periods)
            rhythm = RHYTHM.get(source) or ("quarterly" if "-Q" in through else "monthly" if len(through) == 7 else "yearly")
            out.append((f"{name} ({source})", iso, through, rhythm, "newest the publisher has"))
    return out


def markdown(tables: dict[str, list[dict]]) -> str:
    order = list(COUNTRIES)
    out = ["# Newest period of every series", "",
           "Written by the pipeline (`pipeline/freshness.py`) from `data/clean/`; do not edit. The rule is in "
           "`freshness.md`.", ""]
    for title, rows in (("Step 1, getting a job", _step(tables, "getting-a-job")),
                        ("Step 3, getting paid", _step(tables, "getting-paid")),
                        ('"Can I buy?"', _home(tables))):
        groups: dict[tuple, list[str]] = {}
        for series, iso, through, rhythm, why in rows:
            groups.setdefault((series, through, rhythm, why), []).append(iso)
        out += [f"## {title}", "", "| Series | Countries | Newest period | Publisher's rhythm | Why it stops there |",
                "|---|---|---|---|---|"]
        for (series, through, rhythm, why), isos in sorted(
                groups.items(), key=lambda g: (g[0][0], min(order.index(i) for i in g[1]), g[0][1])):
            names = " ".join(sorted(isos, key=order.index))
            out.append(f"| {series} | {names} | {through} | {rhythm} | {why} |")
        out.append("")
    return "\n".join(out)


def write(tables: dict[str, list[dict]]) -> None:
    write_text(PATH, markdown(tables))

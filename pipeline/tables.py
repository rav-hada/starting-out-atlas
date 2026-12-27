"""Clean tables: one list of rows per data/clean/<name>.csv, built from parsed sources.

Every number the site shows comes from one of these tables (AGENTS.md rule 3). Derived values
(estimates) carry an `estimate` column set to 1.
"""
from __future__ import annotations

from collections import defaultdict

from .config import BASE_YEAR, COUNTRIES, EU2, FIRST_YEAR

END = 2101  # past any year a source can hold: the rows come from the data
ISO_BY_EU = {v: k for k, v in EU2.items()}


def _r(x, nd=1):
    return "" if x is None else round(x, nd)


def jobless(youth_rate, all_rate, une):
    rows = []
    for iso, name in COUNTRIES.items():
        for y in range(FIRST_YEAR, END):
            yr, ar = youth_rate.get((iso, y)), all_rate.get((iso, y))
            yk = une.get((iso, y, "AGE_YTHADULT_Y15-24", ""))
            if yr is not None or yk is not None:
                rows.append({"iso3": iso, "country": name, "year": y, "youth_rate": _r(yr), "all_rate": _r(ar),
                             "youth_jobless_thousands": "" if yk is None else round(yk)})
    return rows


def neet(neet_counts, neet_share):
    rows = []
    for iso, name in COUNTRIES.items():
        for y in range(FIRST_YEAR, END):
            # EU survey countries take NEET from Eurostat (step1_job.py); the ILO count contradicts it.
            nk = None if iso in EU2 else neet_counts.get((iso, y, "", ""))
            ns = neet_share.get((iso, y))
            if nk is not None or ns is not None:
                rows.append({"iso3": iso, "country": name, "year": y,
                             "neet_thousands": "" if nk is None else round(nk), "neet_share": _r(ns)})
    return rows


def pay(hourly, cpi, ses):
    rows = []
    for iso, name in COUNTRIES.items():
        for y in range(FIRST_YEAR, END):
            py = hourly.get((iso, y, "AGE_YTHADULT_Y15-24", ""))
            pa = hourly.get((iso, y, "AGE_YTHADULT_YGE25", ""))
            if py and pa:
                real = None
                if cpi.get((iso, y)) and cpi.get((iso, BASE_YEAR)):
                    real = py * cpi[(iso, BASE_YEAR)] / cpi[(iso, y)]
                rows.append({"iso3": iso, "country": name, "year": y, "source": "ILO hourly, 15-24 vs 25+",
                             "youth_pay": round(py, 2), "adult_pay": round(pa, 2),
                             "cents_per_dollar": round(100 * py / pa), "youth_pay_in_2019_prices": _r(real, 2)})
        if iso in EU2 and not any(r["iso3"] == iso for r in rows):  # one pay measure per country
            for y in (2010, 2014, 2018, 2022):
                t, u = ses.get((EU2[iso], y, "TOTAL")), ses.get((EU2[iso], y, "Y_LT30"))
                if t and u:
                    rows.append({"iso3": iso, "country": name, "year": y, "source": "Eurostat annual, under 30 vs all",
                                 "youth_pay": round(u), "adult_pay": round(t),
                                 "cents_per_dollar": round(100 * u / t), "youth_pay_in_2019_prices": ""})
    return rows


def cpi(cpi_wb):
    return [{"iso3": k[0], "year": k[1], "cpi": round(v, 2)} for k, v in sorted(cpi_wb.items())]


def long_jobless(dur, sources, breaks):
    """Unemployed 15-24, all durations and 12 months or more, thousands (ILO)."""
    rows = []
    for iso, name in COUNTRIES.items():
        if iso == "CAN":  # ILOSTAT leaves out spells of 2 years or more; comparable_step1_job uses StatCan
            continue
        for y in range(FIRST_YEAR, END):
            tot = dur.get((iso, y, "AGE_YTHADULT_Y15-24", "DUR_AGGREGATE_TOTAL"))
            long = dur.get((iso, y, "AGE_YTHADULT_Y15-24", "DUR_AGGREGATE_MGE12"))
            if long is not None:
                rows.append({"iso3": iso, "country": name, "year": y, "age": "15-24",
                             "jobless_thousands": _r(tot, 3), "jobless_12m_plus_thousands": round(long, 3),
                             "ilo_source": sources.get(iso, ""),
                             "break_in_series": int((iso, y) in breaks)})
    return rows


def grads_us_monthly(under, unemp):
    by_date: dict[str, dict] = defaultdict(dict)
    for r in under + unemp:
        by_date[r["date"]].update(r)
    cols = ["date", "recent_grad_underemployed_pct", "college_grad_underemployed_pct",
            "recent_grad_unemployed_pct", "college_grad_unemployed_pct",
            "young_worker_unemployed_pct", "all_worker_unemployed_pct"]
    return [{c: ("" if by_date[d].get(c) is None else by_date[d][c]) for c in cols} for d in sorted(by_date)]


def grad_wages_us(wages):
    return [{"year": int(r["date"][:4]), **{k: v for k, v in r.items() if k != "date"},
             "dollars_of_year": max(int(x["date"][:4]) for x in wages)} for r in wages]


def us_cpi(bls):
    return [{"year": y, "cpi_u": v} for y, v in sorted(bls.items())]


def rent(us_rent, ca_rent):
    rows = [{"iso3": "USA", "country": "United States", "date": r["date"], "measure": "median asking rent, vacant homes for rent",
             "currency": "USD", "monthly_rent": round(r["rent"], 2), "source": "census_hvs"} for r in us_rent]
    rows += [{"iso3": "CAN", "country": "Canada", "date": r["date"],
              "measure": f"average {r['measure']} rent, 1-bedroom apartment, all CMAs",
              "currency": "CAD", "monthly_rent": r["rent"], "source": "statcan"} for r in ca_rent]
    return rows


def annual_mean(rows, key, value, expected):
    """{year: (mean, n_periods, is_full_year)} so part years can be left out or labelled."""
    acc: dict[int, list[float]] = defaultdict(list)
    for r in rows:
        v = r[value]
        if v not in ("", None):
            acc[int(r[key][:4])].append(float(v))
    return {y: (sum(v) / len(v), len(v), len(v) == expected) for y, v in sorted(acc.items())}


def rent_share_us(us_rent, wages_rows, cpi_u):
    """Cents of each dollar of a median recent graduate's pay that a typical rent takes.

    Rent is put in the wage table's constant dollars with CPI-U before dividing (an estimate)."""
    base = wages_rows[0]["dollars_of_year"] if wages_rows else None
    rent_year = annual_mean(us_rent, "date", "rent", 4)
    rows = []
    for w in wages_rows:
        y = w["year"]
        if y not in rent_year or not rent_year[y][2] or y not in cpi_u or base not in cpi_u:
            continue
        monthly_nominal = rent_year[y][0]
        annual_real = monthly_nominal * 12 * cpi_u[base] / cpi_u[y]
        rows.append({"year": y, "rent_monthly_nominal_usd": round(monthly_nominal, 2),
                     "rent_annual_in_wage_dollars": round(annual_real),
                     "grad_median_pay": w["bachelor_median"], "dollars_of_year": base,
                     "rent_cents_per_grad_dollar": round(100 * annual_real / w["bachelor_median"], 1),
                     "estimate": 1})
    return rows


def overqualification_ca(rows):
    return [{"iso3": "CAN", "census_year": r["year"], "age": r["age"],
             "overqualified_per_100": r["overqualified_pct"]} for r in rows]


def living_with_parents(ad1, ca_living, lvps08, pop):
    out = []
    for r in ad1:  # AD-1 marks method changes with notes; t = new population controls
        if r["age"] != "25-34":
            continue
        home = r["men_at_home"] + r["women_at_home"]
        total = r["men_total"] + r["women_total"]
        out.append({"iso3": "USA", "country": "United States", "year": r["year"], "age": "25-34",
                    "at_home_thousands": round(home), "population_thousands": round(total),
                    "per_100": round(100 * home / total, 1), "source": "census_ad1", "estimate": 0,
                    "break_in_series": int(r["note"] == "t")})
    for r in ca_living:
        if r["age"] != "25-34":
            continue
        out.append({"iso3": "CAN", "country": "Canada", "year": r["year"], "age": "25-34",
                    "at_home_thousands": round(r["child_in_census_family"] / 1000, 1),
                    "population_thousands": round(r["total"] / 1000, 1),
                    "per_100": round(100 * r["child_in_census_family"] / r["total"], 1),
                    "source": "statcan", "estimate": 0, "break_in_series": 0})
    for (geo, y, age), (pct, brk) in sorted(lvps08.items()):
        if age != "Y25-34" or (geo, y) not in pop:
            continue
        iso = ISO_BY_EU[geo]
        p = pop[(geo, y)] / 1000
        out.append({"iso3": iso, "country": COUNTRIES[iso], "year": y, "age": "25-34",
                    "at_home_thousands": round(p * pct / 100, 1), "population_thousands": round(p, 1),
                    "per_100": pct, "source": "eurostat", "estimate": 1, "break_in_series": int(brk)})
    return out

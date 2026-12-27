"""Getting a real job: comparable rows for all 18 countries. See pipeline/harmonise/__init__.py for the contract
and docs/comparability/step2_real_job.md for the definitions and country notes.

The reference construction is the ILO and Eurostat "vertical mismatch" (over-qualification) one:
a person with tertiary education (ISCED 5-8) in an occupation outside ISCO-08 major groups 1-3.
Occupations are mapped to that line here, in one place, from each country's own classification.
"""
from __future__ import annotations

from ..adapters.steps import breaks as declared_breaks, take
from ..sources import cps, dfe, estat_jp, eurostat_overqual, ilostat_edu, lfs_ca, nyfed, pnadc, statcan
from . import Measure, row

_REFERENCE = ("Employed people with tertiary education (ISCED 2011 levels 5-8) who work in ISCO-08 major groups "
              "4-9 (not a manager, professional or technician), compared with those in groups 1-9. "
              "Armed forces and unclassified jobs are left out.")

RATE = Measure("grads_in_nongrad_jobs_per_100", "per_100", "25-34", _REFERENCE + " Ages 25-34, per 100.")
PEOPLE = Measure("grads_in_nongrad_jobs_people", "people", "25-34", _REFERENCE + " Ages 25-34, head count.")
ALL_RATE = Measure("grads_all_ages_in_nongrad_jobs_per_100", "per_100", "15+",
                   _REFERENCE + " All working ages, per 100.")
ALL_PEOPLE = Measure("grads_all_ages_in_nongrad_jobs_people", "people", "15+",
                     _REFERENCE + " All working ages, head count.")
JOBLESS = Measure("young_grad_jobless_per_100", "per_100", "25-34",
                  "Unemployed (ILO definition) per 100 in the labour force, tertiary education (ISCED 5-8), ages 25-34.")
NATIONAL = Measure("grads_in_nongrad_jobs_national_per_100", "per_100", "national",
                   "Each country's own published measure of graduates in jobs below their education, with its own "
                   "age band and job test. Never compare these across countries.")

MEASURES: dict[str, Measure] = {m.id: m for m in (RATE, PEOPLE, ALL_RATE, ALL_PEOPLE, JOBLESS, NATIONAL)}

# --- United States: Census occupation codes (2010 list to 2019, 2018 list from 2020) ----------------
# Codes below 3600 are management, professional and technical jobs, except teaching assistants
# (ISCO 5312). From 3600 up, jobs are service, sales, office and manual work, except these, which
# ISCO-08 places in groups 1-3 (nurses' and dentists' assistants, chefs, fitness trainers, sales
# agents and representatives, office supervisors, pilots, plant operators and similar).
US_MILITARY_FROM = 9800
US_NON_GRADUATE_BELOW_3600 = {2540, 2545}
US_GRADUATE_FROM_3600 = {
    3610, 3620, 3630, 3640, 3645, 3646, 3649,   # therapy, dental and medical assistants, phlebotomists
    3710, 3750, 3820, 3910,                     # police supervisors, fire inspectors, detectives
    4000, 4620, 4621, 4622,                     # chefs, fitness and recreation workers
    4710, 4800, 4810, 4820, 4840, 4850, 4920, 4930,  # non-retail sales supervisors, agents, representatives
    5000, 5250, 5710, 5720, 5730, 5920,         # office supervisors, eligibility officers, specialist secretaries
    6010, 6660,                                 # agricultural and building inspectors
    8600, 8620, 8630, 8760,                     # power, water and plant operators, dental and optical technicians
    9030, 9040, 9310, 9330, 9410,               # pilots, air traffic control, ship officers, transport inspectors
    6200, 7000, 7700,                           # construction, mechanic and production supervisors (ISCO 312)
}

# --- Canada: NOC 2021 as grouped in the LFS public file (NOC_43, 1-43) -------------------------------
# Groups 1-8 (management, business and finance professionals, administrative supervisors and officers),
# 10-17 (science, engineering, health professionals and technicians), 19-22 and 24 (law, education,
# social, government), 27-29 (art and culture). The rest is support, care, protection, sales, trades,
# operators and labourers.
CA_GRADUATE = {1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 24, 27, 28, 29}

# --- Japan: education codes in Employment Status Survey table 15 (completed schooling only) ----------
JP_TERTIARY = ("14", "15", "16", "17", "18", "19")  # specialised college 2+ years up to graduate school
JP_GRADUATE = ("A", "B")          # managers; professional and engineering workers
JP_NON_GRADUATE = tuple("CDEFGHIJK")  # clerical ... carrying, cleaning, packaging


def us_graduate_job(code: int) -> bool | None:
    """True: a graduate-level job. False: not. None: armed forces, left out."""
    if code >= US_MILITARY_FROM or code <= 0:  # armed forces, or no occupation recorded
        return None
    return code not in US_NON_GRADUATE_BELOW_3600 if code < 3600 else code in US_GRADUATE_FROM_3600


def ca_graduate_job(noc43: int) -> bool:
    return noc43 in CA_GRADUATE


def isco_graduate_job(major: int) -> bool | None:
    return None if major <= 0 else major <= 3


def split(counts: dict, graduate_job, age_group: str | None = None) -> tuple[float, float]:
    """(people in non-graduate jobs, all classified people) from {(age group, code): people}."""
    other = total = 0.0
    for (age, code), n in counts.items():
        verdict = graduate_job(code)
        if verdict is None or (age_group and age != age_group):
            continue
        total += n
        other += 0 if verdict else n
    return other, total


def _pair(rate: Measure, people: Measure, iso3, year, non_graduate: float, total: float, **kw) -> list[dict]:
    estimate = kw.pop("estimate", True)
    return [row(rate, iso3, year, round(100 * non_graduate / total, 1), estimate=estimate, **kw),
            row(people, iso3, year, round(non_graduate), estimate=estimate, **kw)]


def _europe(cache) -> list[dict]:
    rates = take(cache, "oq_rate")
    employed = take(cache, "oq_employed")
    out = []
    for iso, geo in eurostat_overqual.GEO.items():
        national = ("EU Labour Force Survey (the UK's own survey to 2019): tertiary-educated workers in ISCO-08 "
                    "groups 4-9; this is the reference definition")
        for (g, year), (value, broke) in sorted(rates.items()):
            if g != geo or year < 2000:
                continue
            kw = dict(source_id=eurostat_overqual.SOURCE["id"], national_definition=national, break_in_series=broke)
            out.append(row(RATE, iso, year, value, dataset="lfsa_eoqgan",
                           adjustment="none: published over-qualification rate, percent read as per 100", **kw))
            if (g, year) in employed:
                out.append(row(PEOPLE, iso, year, round(value / 100 * employed[(g, year)]),
                               dataset="lfsa_eoqgan x lfsa_egaed", estimate=True,
                               adjustment="over-qualification rate x employed tertiary-educated people aged 25-29 "
                                          "plus 30-34 (thousands turned into people)", **kw))
    return out


def _usa(cache) -> list[dict]:
    out = []
    for year, counts in take(cache, "cps").items():
        other, total = split(counts, us_graduate_job, "25-34")
        out += _pair(RATE, PEOPLE, "USA", year, other, total,
                     source_id=cps.SOURCE["id"], dataset="CPS basic monthly public-use files (PWCMPWGT)",
                     national_definition="Current Population Survey: associate degree or higher, employed, civilian; "
                                         "occupation in Census codes",
                     adjustment="counted from person records, average of February, May, August and November; "
                                "Census occupation codes split at the ISCO-08 group 3/4 line by this project",
                     break_in_series=("USA", year) in declared_breaks("cps"))
    return out


def _canada(cache) -> list[dict]:
    out = []
    for year, counts in take(cache, "lfs_ca").items():
        kw = dict(source_id=lfs_ca.SOURCE["id"], dataset="71M0001X LFS public use microdata (NOC_43)",
                  national_definition="Labour Force Survey: bachelor's degree or higher (college diplomas not "
                                      "counted); occupation in 43 groups of the Canadian classification (NOC 2021)",
                  comparable=False)
        adjustment = ("counted from person records, average of 12 months; the 43 occupation groups split at the "
                      "ISCO-08 group 3/4 line by this project")
        other, total = split(counts, ca_graduate_job, "25-34")
        out += _pair(RATE, PEOPLE, "CAN", year, other, total, adjustment=adjustment, **kw)
        other, total = split(counts, ca_graduate_job)
        out += _pair(ALL_RATE, ALL_PEOPLE, "CAN", year, other, total, adjustment=adjustment, **kw)
    return out


def _brazil(cache) -> list[dict]:
    out = []
    for year, counts in take(cache, "pnadc").items():
        other, total = split(counts, isco_graduate_job, "25-34")
        out += _pair(RATE, PEOPLE, "BRA", year, other, total,
                     source_id=pnadc.SOURCE["id"], dataset="PNAD Continua annual microdata, visit 1",
                     national_definition="PNAD Continua: completed higher education, occupied; occupation in COD, "
                                         "Brazil's version of ISCO-08",
                     adjustment="counted from person records (calibrated weight V1032); first digit of the "
                                "occupation code is the ISCO-08 major group")
    return out


def japan_counts(table: dict, ages: tuple[str, ...]) -> tuple[float, float]:
    """(tertiary-educated in non-graduate jobs, all classified tertiary-educated) from table 15."""
    total = {True: 0.0, False: 0.0}
    for (age, education, letter), n in table.items():
        if age in ages and education in JP_TERTIARY and letter in JP_GRADUATE + JP_NON_GRADUATE:
            total[letter in JP_NON_GRADUATE] += n
    return total[True], total[True] + total[False]


def _japan(cache) -> list[dict]:
    out = []
    for year, table in take(cache, "jp_ess").items():
        kw = dict(source_id=estat_jp.SOURCE["id"], dataset=f"Employment Status Survey {year} table 15",
                  national_definition="Employment Status Survey: finished a specialised college course of 2 years "
                                      "or more, junior college, technical college, university or graduate school; "
                                      "job outside 'managers' and 'professional and engineering workers'. Many "
                                      "graduates start as general office staff, which counts as non-graduate here",
                  comparable=False)
        other, total = japan_counts(table, ("25-29", "30-34"))
        out += _pair(RATE, PEOPLE, "JPN", year, other, total,
                     adjustment="added ages 25-29 and 30-34 and the tertiary education groups; Japan's job classes "
                                "A and B taken as ISCO-08 groups 1-3", **kw)
        other, total = japan_counts(table, ("total",))
        out += _pair(ALL_RATE, ALL_PEOPLE, "JPN", year, other, total,
                     adjustment="added the tertiary education groups; job classes A and B taken as ISCO-08 "
                                "groups 1-3", **kw)
    return out


# From 2022 the ILO's Austrian tables use the older ISCED-97 levels. Short college courses (ISCED 2011 level 5) drop out of
# "advanced", so the share falls from 28.5 to 16.0 per 100 and the years no longer meet the reference definition.
ISCED_97_FROM = dict(declared_breaks("ilo_edu_occupation"))  # {iso3: first year on the old levels}


def _advanced(iso: str, year: int) -> str:
    return "advanced education in the older ISCED-97 levels" if year >= ISCED_97_FROM.get(iso, 9999) else ""


def _survey_breaks(cache, ilo_breaks: set) -> set:
    """The ILO rarely flags these tables, so add Eurostat's flags for the same labour force surveys."""
    return ilo_breaks | declared_breaks("ilo_edu_occupation", "ilo_edu_jobless") | take(cache, "eurostat_breaks")


def _ilo_all_ages(cache) -> list[dict]:
    """Same source and construction for every country the ILO can map to ISCO; ages 15+."""
    levels = {"OCU_SKILL_L34", "OCU_SKILL_L2", "OCU_SKILL_L1"}  # ISCO 1-3, 4-8, 9
    values, _, breaks = ilostat_edu.series(take(cache, "ilo_edu_occupation"), levels,
                                           {"EDU_AGGREGATE_ADV"})
    breaks = _survey_breaks(cache, breaks)
    by_year: dict[tuple[str, int], dict[str, float]] = {}
    for (iso, year, level, _), v in values.items():
        by_year.setdefault((iso, year), {})[level] = v * 1000
    latest = {iso: max(y for i, y in by_year if i == iso) for iso, _ in by_year}
    out = []
    for (iso, year), v in sorted(by_year.items()):
        # series that stop before 2019 are left out (Canada 2011, China 2000)
        if latest[iso] < 2019 or not {"OCU_SKILL_L34", "OCU_SKILL_L2"} <= set(v) or iso == "CAN":
            continue
        other = v["OCU_SKILL_L2"] + v.get("OCU_SKILL_L1", 0.0)
        out += _pair(ALL_RATE, ALL_PEOPLE, iso, year, other, other + v["OCU_SKILL_L34"], estimate=False,
                     source_id=ilostat_edu.SOURCE["id"], dataset=ilostat_edu.OCCUPATION,
                     national_definition="National labour force survey, mapped by the ILO to ISCO-08 skill levels "
                                         "and " + (_advanced(iso, year) or "ISCED levels 5-8 (advanced education)"),
                     comparable=not _advanced(iso, year),
                     adjustment="ISCO groups 4-9 (skill levels 1 and 2) divided by groups 1-9; thousands turned "
                                "into people" + ("; the US survey starts at age 16" if iso == "USA" else ""),
                     age="16+" if iso == "USA" else None, break_in_series=(iso, year) in breaks)
    return out


def _ilo_jobless(cache) -> list[dict]:
    values, _, breaks = ilostat_edu.series(take(cache, "ilo_edu_jobless"))
    breaks = _survey_breaks(cache, breaks)
    latest: dict[str, int] = {}
    for iso, year, *_ in values:
        latest[iso] = max(year, latest.get(iso, 0))
    return [row(JOBLESS, iso, year, round(v, 1), source_id=ilostat_edu.SOURCE["id"], dataset=ilostat_edu.JOBLESS,
                national_definition="National labour force survey, ILO unemployment definition, "
                + (_advanced(iso, year) or "advanced education (ISCED 5-8)"),
                comparable=not _advanced(iso, year),
                adjustment="percent of the labour force read as per 100" + ("; the US survey is the CPS"
                                                                          if iso == "USA" else ""),
                break_in_series=(iso, year) in breaks)
            for (iso, year, *_), v in sorted(values.items()) if latest[iso] >= 2019]


def _national(cache) -> list[dict]:
    out = []
    for r in take(cache, "under"):
        year, month = int(r["date"][:4]), r["date"][5:7]
        v = r["recent_grad_underemployed_pct"]
        if month == "12" and year >= 2000 and v is not None:
            out.append(row(NATIONAL, "USA", year, round(v, 1), age="22-27", comparable=False,
                           source_id=nyfed.SOURCE["id"], dataset="college-labor-underemployment-data.csv",
                           national_definition="New York Fed: recent graduates (bachelor's or higher) in a job that "
                                               "typically does not need a degree, judged from O*NET worker surveys",
                           adjustment="December value of the 12-month moving average, so the calendar-year average"))
    for r in take(cache, "ca_overqual"):
        if r["age"] == "25-34":
            out.append(row(NATIONAL, "CAN", r["year"], round(r["overqualified_pct"], 1), age="25-34",
                           comparable=False, source_id=statcan.SOURCE["id"], dataset="98-10-0650-01",
                           national_definition="Census: bachelor's degree or higher in a job that needs a high school "
                                               "diploma or less (skill levels C and D)",
                           adjustment="none: published rate, percent read as per 100"))
    for r in take(cache, "dfe"):
        employed, high = r["employment_rate"], r["high_skill_employment_rate"]
        out.append(row(NATIONAL, "GBR", r["year"], round(100 * (employed - high) / employed, 1), age="21-30",
                       comparable=False, estimate=True, source_id=dfe.SOURCE["id"],
                       dataset="employment_rates_by_graduate_type (age 21-30, Graduate)",
                       national_definition="England only: first-degree graduates (no postgraduates) not in a job in "
                                           "UK occupation groups 1-3 (SOC 2020)",
                       adjustment="(employment rate - high-skilled employment rate) / employment rate"))
    return out


def build(cache) -> list[dict]:
    return (_europe(cache) + _usa(cache) + _canada(cache) + _brazil(cache) + _japan(cache)
            + _ilo_all_ages(cache) + _ilo_jobless(cache) + _national(cache))

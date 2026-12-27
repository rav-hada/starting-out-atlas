"""Getting a job: comparable rows for all 18 countries. See pipeline/harmonise/__init__.py for the contract
and docs/comparability/step1_job.md for the definitions and country notes.

Sources, one per series:
  ILOSTAT national surveys   every measure, unless a line below replaces it; counts and population from
                             the same survey
  Eurostat                   not in work, education or training, for the EU survey countries (config.EU2)
  Statistics Canada          Canada's long-term jobless (the ILO band stops at 24 months)
  Japan Statistics Bureau    Japan from 2018 (the ILO series for duration stops in 2017)
  ILO modelled estimates     China (no survey on ILO terms); marked not comparable
  Office for National Statistics  the United Kingdom, every measure (harmonise/uk_jobs.py)
"""
from __future__ import annotations

from ..adapters.steps import breaks as declared_breaks, take
from ..config import EU2, FIRST_YEAR
from ..sources import ilostat_youth, job_openings, mospi_plfs
from ..windows import quarters, window_mean, window_quarters
from . import Measure, row, uk_jobs

MEASURES: dict[str, Measure] = {m.id: m for m in (
    Measure("long_jobless_per_1000", "per_1000", "15-24",
            "People aged 15-24 without work, available and looking for 12 months or more (ILO unemployment), "
            "per 1,000 people aged 15-24."),
    Measure("long_jobless_people", "people", "15-24",
            "People aged 15-24 without work, available and looking for 12 months or more (ILO unemployment)."),
    Measure("jobless_people", "people", "15-24",
            "People aged 15-24 without work, available and looking in the past four weeks (ILO unemployment, "
            "any duration)."),
    Measure("jobless_people_25_34", "people", "25-34",
            "People aged 25-34 without work, available and looking in the past four weeks (ILO unemployment, "
            "any duration)."),
    Measure("jobless_per_1000_25_34", "per_1000", "25-34",
            "People aged 25-34 without work, available and looking in the past four weeks (ILO unemployment, "
            "any duration), per 1,000 people aged 25-34."),
    Measure("jobless_per_1000", "per_1000", "15-24",
            "People aged 15-24 without work, available and looking in the past four weeks (ILO unemployment, "
            "any duration), per 1,000 people aged 15-24."),
    Measure("neet_per_1000", "per_1000", "15-24",
            "People aged 15-24 not in employment, education or training, per 1,000 people aged 15-24."),
    Measure("jobless_people_all_ages", "people", "15+",
            "People aged 15 and over without work, available and looking in the past four weeks (ILO "
            "unemployment, any duration)."),
    Measure("job_openings", "jobs", "all",
            "Unfilled jobs that employers are actively recruiting for, from the national vacancy survey; "
            "yearly mean of the months or quarters. Not split by age."),
    Measure("seekers_per_100_openings", "per_100_openings", "15+",
            "People aged 15 and over out of work and looking, for every 100 unfilled job openings. Both "
            "cover all ages: no country splits openings by age."),
)}

# The national survey each ILO series is taken from (the same one for counts and population).
SURVEYS = {
    "USA": "BA:453", "CAN": "BA:147", "DEU": "BA:2242", "JPN": "BA:259", "IND": "BA:14121",
    "GBR": "BA:666", "FRA": "BA:148", "ITA": "BA:2238", "BRA": "BX:6355",
    "CHE": "BA:253", "IRL": "BA:772", "AUT": "BA:103", "NLD": "BA:2236", "ESP": "BA:2244", "PRT": "BA:2252",
    "SWE": "BA:2519", "POL": "BA:432",
}
# The ILO footnotes some Italian years as "not in employment and seeking" only (no availability test),
# but the values are Eurostat's standard ILO-definition figures, so they stay comparable and carry a note.
TWO_CRITERIA = "The ILO footnotes this year as tested on two criteria (no job, seeking)."
JAPAN_SWITCH = 2018  # first year on the ILO definition in the Statistics Bureau's detailed tabulation
INDIA_NEW_SURVEY = 2025  # new Periodic Labour Force Survey sample design
# European countries whose long-term jobless reach past the yearly figure on Eurostat's quarters, and how: "counts"
# adds the four duration bands (all published), "share" applies Eurostat's long-term share to the same survey's
# jobless count (bands withheld). Others stay yearly: Austria, Switzerland, Ireland and the Netherlands have quarters
# Eurostat marks unreliable, Poland's 2019 quarters too, and Sweden has no 2019 quarters.
EU_LONG = {"ITA": "counts", "DEU": "share", "ESP": "share", "FRA": "share", "PRT": "share"}
EU_NEET_DEFINITION = (" Eurostat's quarterly series (lfsi_neet_q) is corrected for survey breaks back to 2009; its "
                      "yearly detailed table (edat_lfse_20) is not, so the two give different 2019 levels.")

DEFINITIONS = {
    "USA": "Current Population Survey: no job, available, looked in the past four weeks or on temporary "
           "layoff. Asked from age 16; civilians outside institutions.",
    "CAN": "Labour Force Survey: no job, available, looked in the past four weeks, on temporary layoff or "
           "about to start a job. Age 15 and over.",
    "DEU": "EU Labour Force Survey (Microcensus), ILO definition; not the Federal Employment Agency's "
           "registered unemployed. Private households.",
    "FRA": "INSEE Employment Survey (the French EU Labour Force Survey), ILO definition. Private households.",
    "ITA": "Istat labour force survey (EU Labour Force Survey), ILO definition. Private households.",
    "CHE": "Swiss Labour Force Survey (the Swiss part of the EU Labour Force Survey), ILO definition; not the "
           "registered unemployed counted by the State Secretariat for Economic Affairs. Permanent residents.",
    "GBR": "UK Labour Force Survey (Office for National Statistics), ILO definition. Job questions are asked from "
           "age 16.",
    "BRA": "PNAD Continua (IBGE household survey): no job, looked in the past 30 days and available. "
           "Asked from age 14.",
    "IRL": "CSO Labour Force Survey (the Irish part of the EU Labour Force Survey), ILO definition. Private "
           "households.",
    "AUT": "Statistics Austria Microcensus Labour Force Survey (the Austrian part of the EU Labour Force "
           "Survey), ILO definition. Private households.",
    "NLD": "Statistics Netherlands Labour Force Survey (the Dutch part of the EU Labour Force Survey), ILO "
           "definition. Private households.",
    "ESP": "INE Economically Active Population Survey (EPA, the Spanish part of the EU Labour Force Survey), "
           "ILO definition. Private households.",
    "PRT": "INE Labour Force Survey (the Portuguese part of the EU Labour Force Survey), ILO definition. "
           "Private households.",
    "SWE": "Statistics Sweden Labour Force Survey (the Swedish part of the EU Labour Force Survey), ILO "
           "definition. Private households.",
    "POL": "Statistics Poland Labour Force Survey (BAEL, the Polish part of the EU Labour Force Survey), ILO "
           "definition. Private households.",
    "IND": "Periodic Labour Force Survey, reworked by the ILO from the survey records to its own definition; "
           "differs from India's published 'usual status' and 'current weekly status' figures.",
    "CHN": "No Chinese survey is published on ILO terms. ILO modelled estimate, imputed without national "
           "data; China's own figure is an urban jobless rate for ages 16-24 excluding students.",
}
JAPAN_OLD = ("Labour Force Survey basic tabulation: 'completely unemployed' means looking during the survey "
             "week only, not the past month.")
JAPAN_NEW = ("Labour Force Survey detailed tabulation, ILO basis: no job, looked in the past month, could "
             "start within two weeks. Age 15 and over.")
MEASURE_NOTES = {
    "long_jobless_per_1000": " Long-term: looking for 12 months or more.",
    "long_jobless_people": " Long-term: looking for 12 months or more.",
    "jobless_people": "",
    "jobless_people_25_34": "",
    "jobless_per_1000": "",
    "jobless_per_1000_25_34": "",
    "neet_per_1000": " NEET: not employed and not in education or training.",
    "jobless_people_all_ages": "",
    "job_openings": "",
    "seekers_per_100_openings": "",
}
OPENINGS_DEFINITIONS = {
    "USA": "Job Openings and Labor Turnover Survey: a specific position exists, work could start within 30 "
           "days, and the employer is actively recruiting from outside. Nonfarm employers.",
    "CAN": "Job Vacancy and Wage Survey: a specific position, vacant now or within 30 days, actively "
           "recruited from outside. Payroll employers.",
    "GBR": "ONS Vacancy Survey: jobs for which employers are actively seeking recruits from outside their "
           "business. Excludes agriculture, forestry and fishing.",
    "DEU": "EU job vacancy statistics: a paid post, newly created, unoccupied or about to become vacant, "
           "actively recruited from outside. Industry, construction and services.",
    "CHE": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. From the "
           "Swiss Job Statistics (Federal Statistical Office). Industry, construction and services.",
    "FRA": "EU job vacancy statistics, as for Germany; Eurostat flags France's definition as different "
           "(see the Eurostat metadata).",
    "IRL": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. "
           "Industry, construction and services.",
    "AUT": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. "
           "Industry, construction and services.",
    "NLD": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. "
           "Industry, construction and services.",
    "ESP": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. "
           "Industry, construction and services.",
    "PRT": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. "
           "Industry, construction and services.",
    "SWE": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. "
           "Industry, construction and services.",
    "POL": "EU job vacancy statistics, as for Germany: a paid post, actively recruited from outside. "
           "Industry, construction and services.",
    "JPN": "Ministry of Health, Labour and Welfare employment referral statistics: active job openings and "
           "active job applicants registered at public job centres (Hello Work). Not a vacancy survey.",
}


def _definition(iso: str, year: int, measure: str) -> str:
    if measure in ("job_openings", "seekers_per_100_openings") and iso in OPENINGS_DEFINITIONS:
        return OPENINGS_DEFINITIONS[iso]
    if iso == "JPN":
        base = JAPAN_NEW if year >= JAPAN_SWITCH else JAPAN_OLD
    else:
        base = DEFINITIONS[iso]
    return base + MEASURE_NOTES[measure]


def _modelled(rows, classif1=None):
    """Modelled series have one ILO source per country, so take whichever it is."""
    return ilostat_youth.pick(rows, {r["ref_area"]: r["source"] for r in rows}, classif1=classif1)


def build(cache) -> list[dict]:
    raw = {key: take(cache, f"ilo_{key}") for key in ilostat_youth.QUERIES}
    youth = ilostat_youth.YOUTH
    unemployed = ilostat_youth.pick(raw["unemployed"], SURVEYS, classif1=youth)
    unemployed_25 = ilostat_youth.pick(raw["unemployed_25_34"], SURVEYS, classif1=ilostat_youth.EARLY)
    long_term = ilostat_youth.pick(raw["duration"], SURVEYS, classif1=youth, classif2="DUR_AGGREGATE_MGE12")
    neet = ilostat_youth.pick(raw["neet"], SURVEYS)
    population = ilostat_youth.pick(raw["population"], SURVEYS, classif1=youth)
    population_25 = ilostat_youth.pick(raw["population_25_34"], SURVEYS, classif1=ilostat_youth.EARLY)
    un_youth = _modelled(raw["un_pop"], youth)
    un_15_19 = _modelled(raw["un_pop"], "AGE_5YRBANDS_Y15-19")
    last_year = max(year for _, year in unemployed)  # modelled series run into the future; stop here

    breaks = declared_breaks("ilo_unemployed") | take(cache, "eurostat_breaks")
    q_raw = {key: take(cache, f"ilo_{key}") for key in ilostat_youth.QUARTERLY}
    q = {name: ilostat_youth.pick_quarterly(q_raw[key], SURVEYS, classif1=classif1) for name, key, classif1 in (
        ("unemployed", "q_unemployed", youth), ("unemployed_25", "q_unemployed", ilostat_youth.EARLY),
        ("unemployed_all", "q_unemployed", ilostat_youth.ALL_AGES), ("long_term", "q_duration", youth),
        ("neet", "q_neet", None), ("population", "q_population", youth),
        ("population_25", "q_population", ilostat_youth.EARLY))}
    for series in (unemployed, unemployed_25, long_term, neet, population, population_25):
        breaks |= {key for key, obs in series.items() if obs.broke}

    rows: list[dict] = []

    def add(measure_id, iso, year, value, *, source_id, dataset, adjustment, comparable=True,
            estimate=False, age=None, break_in_series=None, through=None, provisional=False):
        rows.append(row(MEASURES[measure_id], iso, year, value, source_id=source_id, dataset=dataset,
                        national_definition=_definition(iso, year, measure_id), adjustment=adjustment,
                        comparable=comparable, estimate=estimate, age=age, through=through,
                        provisional=provisional,
                        break_in_series=(iso, year) in breaks if break_in_series is None else break_in_series))

    # --- ILOSTAT national surveys ---
    per_1000 = {"long_jobless_per_1000": (long_term, "UNE_TUNE_SEX_AGE_DUR_NB_A", 2),
                "jobless_per_1000": (unemployed, "UNE_TUNE_SEX_AGE_NB_A", 1),
                "neet_per_1000": (neet, "EIP_NEET_SEX_NB_A", 1)}
    for (iso, year), pop in sorted(population.items()):
        if year < FIRST_YEAR or (iso == "JPN" and year >= JAPAN_SWITCH):
            continue
        old_japan = iso == "JPN"
        for measure_id, (series, indicator, digits) in per_1000.items():
            obs = series.get((iso, year))
            if obs is None or (old_japan and measure_id == "neet_per_1000"):
                continue  # ILO NEET for Japan is not on the same basis as the 2018+ figures
            if iso in EU2 and measure_id == "neet_per_1000":
                continue  # Eurostat, below
            if iso == "CAN" and measure_id == "long_jobless_per_1000":
                continue
            comparable, estimate = not old_japan, False
            people_15_24, notes = pop.value, ["Survey count divided by the same survey's population, x1,000."]
            if pop.min_age_16:
                share = 1 - un_15_19[(iso, year)].value / 5 / un_youth[(iso, year)].value
                people_15_24, estimate = pop.value / share, True
                notes = [f"Survey covers ages 16-24. 15-year-olds (1/5 of the UN's 15-19 population, "
                         f"{100 * (1 - share):.1f} of every 100 aged 15-24) added to the population and "
                         "counted as zero."]
            if old_japan:
                notes.append("Search window is the survey week, so lower than on the ILO definition.")
            if obs.two_criteria:
                notes.append(TWO_CRITERIA)
            if obs.unreliable:
                notes.append("The ILO marks this value as unreliable (small sample).")
            dataset = f"{indicator} / POP_XWAP_SEX_AGE_NB_A ({SURVEYS[iso]})"
            add(measure_id, iso, year, round(1000 * obs.value / people_15_24, digits), source_id="ilostat",
                dataset=dataset, adjustment=" ".join(notes), comparable=comparable, estimate=estimate)
            if measure_id in ("long_jobless_per_1000", "jobless_per_1000"):
                notes = ["Thousands turned into people."]
                if pop.min_age_16:
                    notes.append("Ages 16-24; 15-year-olds are not surveyed and are counted as zero.")
                if old_japan:
                    notes.append("Published in units of 10,000. Search window is the survey week only.")
                if obs.two_criteria:
                    notes.append(TWO_CRITERIA)
                if obs.unreliable:
                    notes.append("The ILO marks this value as unreliable (small sample).")
                people_id = "long_jobless_people" if measure_id == "long_jobless_per_1000" else "jobless_people"
                add(people_id, iso, year, round(1000 * obs.value), source_id="ilostat",
                    dataset=f"{indicator} ({SURVEYS[iso]})", adjustment=" ".join(notes), comparable=comparable,
                    age="16-24" if pop.min_age_16 else None)

    # --- Not in work, education or training, EU survey countries: Eurostat ---
    for (iso, year), value in sorted(take(cache, "eurostat_neet").items()):
        if FIRST_YEAR <= year:
            add("neet_per_1000", iso, year, value, source_id="eurostat", dataset="edat_lfse_20",
                adjustment="Published rate, percent turned into people per 1,000. Used instead of the ILO's count, "
                           "which points the other way for France and Switzerland since 2019.")

    # --- Ages 25-34, looking for work: same national surveys as 15-24 ---
    for (iso, year), obs in sorted(unemployed_25.items()):
        if year < FIRST_YEAR or (iso == "JPN" and year >= JAPAN_SWITCH):
            continue  # Japan from 2018: the Statistics Bureau, below
        notes = ["Thousands turned into people. Same national survey as the 15-24 count."]
        if obs.two_criteria:
            notes.append(TWO_CRITERIA)
        if obs.unreliable:
            notes.append("The ILO marks this value as unreliable (small sample).")
        comparable = not (iso == "JPN" and year < JAPAN_SWITCH)
        if iso == "JPN" and year < JAPAN_SWITCH:
            notes.append("Search window is the survey week, so lower than on the ILO definition.")
        add("jobless_people_25_34", iso, year, round(1000 * obs.value), source_id="ilostat",
            dataset=f"UNE_TUNE_SEX_AGE_NB_A ({SURVEYS[iso]})", adjustment=" ".join(notes),
            comparable=comparable, age="25-34")
        pop = population_25.get((iso, year))
        if pop is None:
            continue
        rate_notes = ["Survey count divided by the same survey's population aged 25-34, x1,000."] + notes[1:]
        add("jobless_per_1000_25_34", iso, year, round(1000 * obs.value / pop.value, 1), source_id="ilostat",
            dataset=f"UNE_TUNE_SEX_AGE_NB_A / POP_XWAP_SEX_AGE_NB_A ({SURVEYS[iso]})",
            adjustment=" ".join(rate_notes), comparable=comparable, age="25-34")

    # --- Canada long-term jobless: Statistics Canada ---
    for year, people in take(cache, "ca_duration").items():
        pop = population.get(("CAN", year))
        if pop is None or year < FIRST_YEAR:
            continue
        note = "Mean of 12 monthly counts of spells of 52 weeks or more; the ILO band misses 24 months and over."
        add("long_jobless_people", "CAN", year, round(people), source_id="statcan", dataset="14-10-0342-01",
            adjustment=note)
        add("long_jobless_per_1000", "CAN", year, round(people / pop.value, 2), source_id="statcan",
            dataset=f"14-10-0342-01 / POP_XWAP_SEX_AGE_NB_A ({SURVEYS['CAN']})",
            adjustment=note + " Divided by the survey's population, x1,000.")

    # --- Japan from 2018: Statistics Bureau ---
    for year, jp in sorted(take(cache, "jp_survey").items()):
        rounded = "Published in units of 10,000, so about +/-10,000."
        add("long_jobless_people", "JPN", year, round(jp["unemployed_12m_plus"]), source_id="estat_japan",
            dataset="Detailed tabulation III-3",
            adjustment=f"Sum of '1 to less than 2 years' and '2 years or more'. {rounded}")
        add("long_jobless_per_1000", "JPN", year, round(1000 * jp["unemployed_12m_plus"] / jp["population"], 2),
            source_id="estat_japan", dataset="Detailed tabulation III-3 / I-5",
            adjustment=f"Count divided by the population in table I-5, x1,000. {rounded}")
        add("jobless_people", "JPN", year, round(jp["unemployed"]), source_id="estat_japan",
            dataset="Detailed tabulation I-5",
            adjustment=f"Head count from table I-5. {rounded}")
        add("jobless_per_1000", "JPN", year, round(1000 * jp["unemployed"] / jp["population"], 1),
            source_id="estat_japan", dataset="Detailed tabulation I-5",
            adjustment=f"Count divided by population, x1,000. {rounded}")
        add("neet_per_1000", "JPN", year, round(1000 * jp["neet"] / jp["population"], 1),
            source_id="estat_japan", dataset="Detailed tabulation I-5", estimate=True,
            adjustment="Our count: unemployed or outside the labour force, and not attending school, divided "
                       f"by population, x1,000. Training outside school is not separated. {rounded}")
        add("jobless_people_25_34", "JPN", year, round(jp["unemployed_25_34"]), source_id="estat_japan",
            dataset="Detailed tabulation I-5", adjustment=f"Head count from table I-5. {rounded}", age="25-34")
        add("jobless_per_1000_25_34", "JPN", year,
            round(1000 * jp["unemployed_25_34"] / jp["population_25_34"], 1), source_id="estat_japan",
            dataset="Detailed tabulation I-5", adjustment=f"Count divided by population, x1,000. {rounded}",
            age="25-34")

    # --- China: ILO modelled estimates on UN population ---
    for measure_id, key, indicator in (("jobless_per_1000", "model_unemployed", "UNE_2UNE_SEX_AGE_NB_A"),
                                       ("neet_per_1000", "model_neet", "EIP_2EET_SEX_NB_A")):
        series = _modelled(raw[key], youth if key == "model_unemployed" else None)
        for (iso, year), obs in sorted(series.items()):
            if FIRST_YEAR <= year <= last_year:
                add(measure_id, iso, year, round(1000 * obs.value / un_youth[(iso, year)].value, 1),
                    source_id="ilostat", dataset=f"{indicator} / POP_2WAP_SEX_AGE_NB_A",
                    adjustment="Modelled count divided by UN population, x1,000. The ILO says imputed values "
                               "should not be used to compare countries.",
                    comparable=False, estimate=True)
    modelled_unemployed = _modelled(raw["model_unemployed"], youth)
    for (iso, year), obs in sorted(modelled_unemployed.items()):
        if FIRST_YEAR <= year <= last_year:
            add("jobless_people", iso, year, round(1000 * obs.value), source_id="ilostat",
                dataset="UNE_2UNE_SEX_AGE_NB_A",
                adjustment="ILO modelled head count, thousands turned into people. The ILO says imputed "
                           "values should not be used to compare countries.",
                comparable=False, estimate=True)
    # --- Job seekers against job openings (all ages) ---
    openings, openings_early = _openings(cache, raw, add, breaks)
    plfs = mospi_plfs.quarter()  # India's newest quarter, a level of its own (other ages, weekly status)
    add("jobless_per_1000", "IND", plfs["year"], plfs["per_1000"], source_id="mospi_plfs",
        dataset=plfs["bulletin"], age="15-29", comparable=False, estimate=True,
        adjustment="Ages 15-29 on current weekly status: people in the labour force minus people working, per "
                   "1,000 people.", break_in_series=False)
    rows[-1] |= {"since": plfs["since"], "through": plfs["through"]}
    rows[-1]["national_definition"] = ("Periodic Labour Force Survey, current weekly status: without work in the "
                                       "reference week and seeking or available. Ages 15-29.")
    _newest(rows, cache, q, openings, openings_early, un_youth, un_15_19)
    # The United Kingdom: the national office's counts replace the ILO's for the same survey, job openings stay.
    rows[:] = [r for r in rows if r["iso3"] != "GBR" or r["measure"] == "job_openings"]
    uk_jobs.build(take(cache, "uk_lfs"), openings["GBR"], add,
                  openings_from=min(r["year"] for r in rows if r["iso3"] == "GBR"))
    for r in rows:  # ONS: low response, then reweighting, make 2023-2025 LFS levels less reliable
        if r["iso3"] == "GBR" and r["year"] >= 2023 and r["measure"] != "job_openings":  # openings: another survey
            r["adjustment"] = (r["adjustment"] + " " if r["adjustment"] else "") + (
                "ONS warns that Labour Force Survey estimates from 2023 are less reliable (falling response, "
                "reweighted in 2024); treat the size of the change with care.")
        if r["iso3"] == "IND" and r["year"] >= INDIA_NEW_SURVEY:  # shown as a level of its own only
            r["comparable"] = 0
            r["adjustment"] += f" New survey design from {INDIA_NEW_SURVEY}: not comparable with 2019."
    return rows


MONTH_NAMES = {1: "March", 2: "June", 3: "September", 4: "December"}
REBASE_OVER = 0.02  # quarterly 2019 further than this from the annual 2019: the series turns quarterly
# The US household survey was not run in October 2025 (federal government shutdown).
US_GAP = "2025-Q4"
US_GAP_NOTE = ("The US survey was not run in October 2025 (government shutdown), so October to December 2025 "
               "rests on the other months.")


def _extend(rows, measure_id, iso, parts, value_of, *, digits=None, source_id=None, dataset=None, flags=(),
            unlinked=(), note="", source=None, rebased_definition="", provisional=()):
    """Carry one country's annual series on with its quarters (docs/v2/freshness.md).

    `parts` are quarterly or monthly series; `value_of(year, *means)` turns their means over one window into the
    figure, so a ratio's parts always share their window. Calendar years the annual series lacks are added when all
    four quarters exist, and then the newest four quarters. If the quarters of 2019 miss the annual 2019 figure by
    more than 2%, the whole series becomes a quarterly one: every year is the mean of its quarters, so two ways of
    counting are never joined. A window never spans an unlinked break. `provisional`: the quarters its publisher marks so."""
    have = {r["year"]: r for r in rows if r["measure"] == measure_id and r["iso3"] == iso
            and (source_id is None or r["source_id"] == source_id)}
    parts = [quarters(p) for p in parts]
    if 2019 not in have or not all(parts):
        return
    breaks_after = [y for i, y in unlinked if i == iso and y > 2019]

    def value(through):
        means = [window_mean(p, through) for p in parts]
        if any(m is None for m in means):
            return None
        years = {int(x[:4]) for x in window_quarters(through)}
        if any(min(years) < y <= max(years) for y in breaks_after):
            return None
        out = value_of(int(through[:4]), *means)
        return round(out) if digits is None else round(out, digits)

    annual_last = max(have)
    usable = sorted(t for t in set.intersection(*(set(p) for p in parts)) if value(t) is not None)
    if not usable or usable[-1] <= f"{annual_last}-Q4":
        return  # the published years are newer than the quarters, or as new
    newest, base = usable[-1], value("2019-Q4")
    if base is None:
        return  # nothing to check the quarters against
    gap = abs(base / have[2019]["value"] - 1) if have[2019]["value"] else 0
    rebase = gap > REBASE_OVER
    template = have[annual_last]

    def make(year, through, figure):
        inside = window_quarters(through)
        words = [template["adjustment"], note]
        if rebase:
            words.append(f"Every year is the mean of its four quarters: the quarters of 2019 differ from the "
                         f"published 2019 year by {100 * gap:.0f}%, so the quarterly series is used throughout.")
        if through != f"{year}-Q4":
            words.append(f"Mean of the four quarters to {MONTH_NAMES[int(through[-1])]} {year}.")
        if iso == "USA" and US_GAP in inside and source_id == "ilostat":
            words.append(US_GAP_NOTE)
        # A flag of an earlier year belongs to that year's row, not to this one.
        broke = any((iso, x) in flags and x.startswith(str(year)) for x in inside)
        return {**template, "year": year, "value": figure, "through": through,
                "source_id": source or template["source_id"],
                "national_definition": template["national_definition"] + (rebased_definition if rebase else ""),
                "dataset": dataset or template["dataset"], "adjustment": " ".join(w for w in words if w),
                "break_in_series": int(broke or (year in have and have[year]["break_in_series"])),
                "provisional": int(not set(provisional).isdisjoint(inside))}

    first = min(have) if rebase else annual_last + 1
    new = [make(y, f"{y}-Q4", value(f"{y}-Q4")) for y in range(first, int(newest[:4]) + 1)
           if value(f"{y}-Q4") is not None]
    if not newest.endswith("Q4"):
        new.append(make(int(newest[:4]), newest, value(newest)))
    replaced = {r["year"] for r in new}
    rows[:] = [r for r in rows if not (r["measure"] == measure_id and r["iso3"] == iso
                                       and (rebase or r["year"] in replaced))]
    rows += new


def _newest(rows, cache, q, openings, openings_early, un_youth, un_15_19):
    """Every measure that has a quarterly or monthly source of the same definition, up to its newest four
    quarters. China's modelled figures stay yearly."""
    unlinked = declared_breaks("ilo_q_unemployed")
    openings_unlinked = declared_breaks("job_openings")
    canada_long = take(cache, "ca_duration_months")
    eu_neet = take(cache, "eurostat_neet_q")
    japan = take(cache, "jp_survey_q")
    long_share = take(cache, "eurostat_long_share")
    long_counts = take(cache, "eurostat_long_counts")
    values = {name: {iso: {t: o.value for t, o in s.items()} for iso, s in series.items()}
              for name, series in q.items()}
    flags = {(iso, t) for series in q.values() for iso, s in series.items() for t, o in s.items() if o.broke}

    for iso in sorted({r["iso3"] for r in rows} - {"CHN"}):
        def part(name):
            return values[name].get(iso, {})

        under_16 = any(o.min_age_16 for o in q["population"].get(iso, {}).values())

        def people_15_24(year, population):
            """The US survey starts at 16: put the 15-year-olds into the population, as in the yearly figures."""
            if not under_16:
                return population
            share = 1 - un_15_19[(iso, year)].value / 5 / un_youth[(iso, year)].value
            return population / share

        def rate(year, count, population):
            return 1000 * count / people_15_24(year, population)

        def people(year, thousands):
            return 1000 * thousands

        def ilo(measure_id, parts, value_of, *indicators, digits=None, extra=""):
            _extend(rows, measure_id, iso, parts, value_of, digits=digits, source_id="ilostat",
                    dataset=f"{' / '.join(indicators)} ({SURVEYS[iso]})", flags=flags, unlinked=unlinked, note=extra)

        ilo("jobless_people", [part("unemployed")], people, "UNE_TUNE_SEX_AGE_NB_Q")
        ilo("jobless_per_1000", [part("unemployed"), part("population")], rate,
            "UNE_TUNE_SEX_AGE_NB_Q", "POP_XWAP_SEX_AGE_NB_Q", digits=1)
        if iso != "JPN":  # Japan's quarterly ILO series is on the basic tabulation; see below
            ilo("jobless_people_25_34", [part("unemployed_25")], people, "UNE_TUNE_SEX_AGE_NB_Q")
            ilo("jobless_per_1000_25_34", [part("unemployed_25"), part("population_25")],
                lambda year, u, p: 1000 * u / p, "UNE_TUNE_SEX_AGE_NB_Q", "POP_XWAP_SEX_AGE_NB_Q", digits=1)
        ilo("jobless_people_all_ages", [part("unemployed_all")], people, "UNE_TUNE_SEX_AGE_NB_Q")
        ilo("long_jobless_people", [part("long_term")], people, "UNE_TUNE_SEX_AGE_DUR_NB_Q")
        ilo("long_jobless_per_1000", [part("long_term"), part("population")], rate,
            "UNE_TUNE_SEX_AGE_DUR_NB_Q", "POP_XWAP_SEX_AGE_NB_Q", digits=2)
        if iso not in EU2:
            ilo("neet_per_1000", [part("neet"), part("population")], rate,
                "EIP_NEET_SEX_NB_Q", "POP_XWAP_SEX_AGE_NB_Q", digits=1)
        else:
            _extend(rows, "neet_per_1000", iso, [eu_neet.get(iso, {})], lambda year, v: v, digits=1,
                    source_id="eurostat", dataset="lfsi_neet_q", flags=flags, unlinked=unlinked,
                    rebased_definition=EU_NEET_DEFINITION)
        if iso in EU_LONG:
            if EU_LONG[iso] == "counts":
                long_q, table = long_counts.get(iso, {}), "lfsq_ugad"
                how = "Eurostat's four duration bands of 12 months or more, added."
            else:
                long_q = {t: 10 * share * part("unemployed")[t]  # per 100 of a count in thousands -> people
                          for t, share in long_share.get(iso, {}).items() if t in part("unemployed")}
                table = f"lfsq_upgal x UNE_TUNE_SEX_AGE_NB_Q ({SURVEYS[iso]})"
                how = "Eurostat's long-term share of the jobless times the same survey's jobless count."
            common = dict(source_id="ilostat", source="eurostat", flags=flags, unlinked=unlinked, note=how)
            _extend(rows, "long_jobless_people", iso, [long_q], lambda year, v: v, dataset=table, **common)
            _extend(rows, "long_jobless_per_1000", iso, [long_q, part("population")],
                    lambda year, people_long, p: people_long / p, digits=2,
                    dataset=f"{table} / POP_XWAP_SEX_AGE_NB_Q ({SURVEYS[iso]})", **common)
        if iso == "CAN":
            _extend(rows, "long_jobless_people", iso, [canada_long], lambda year, v: v, source_id="statcan",
                    unlinked=unlinked)
            _extend(rows, "long_jobless_per_1000", iso, [canada_long, part("population")],
                    lambda year, people_long, p: people_long / p, digits=2, source_id="statcan",
                    dataset=f"14-10-0342-01 / POP_XWAP_SEX_AGE_NB_Q ({SURVEYS['CAN']})", unlinked=unlinked)
        if iso in OPENINGS_DATASETS:
            source_id, dataset = OPENINGS_DATASETS[iso]
            early = openings_early.get(iso, ())
            _extend(rows, "job_openings", iso, [openings.get(iso, {})], lambda year, v: v, source_id=source_id,
                    unlinked=openings_unlinked, provisional=early)
            _extend(rows, "seekers_per_100_openings", iso, [part("unemployed_all"), openings.get(iso, {})],
                    lambda year, u, o: 100_000 * u / o, source_id=source_id,
                    dataset=f"UNE_TUNE_SEX_AGE_NB_Q ({SURVEYS[iso]}) / {dataset}", unlinked=openings_unlinked,
                    flags=flags, provisional=early)
        if iso == "JPN":  # the quarterly detailed tabulation, as the yearly rows
            def jp(name):
                return {t: v[name] for t, v in japan.items()}

            for measure_id, names, value_of, digits, table in (
                    ("jobless_people", ("unemployed",), lambda year, u: u, None, "I-2"),
                    ("jobless_per_1000", ("unemployed", "population"), lambda year, u, p: 1000 * u / p, 1, "I-2"),
                    ("long_jobless_people", ("unemployed_12m_plus",), lambda year, u: u, None, "III-3"),
                    ("long_jobless_per_1000", ("unemployed_12m_plus", "population"),
                     lambda year, u, p: 1000 * u / p, 2, "III-3 / I-2"),
                    ("neet_per_1000", ("neet", "population"), lambda year, n, p: 1000 * n / p, 1, "I-2"),
                    ("jobless_people_25_34", ("unemployed_25_34",), lambda year, u: u, None, "I-2"),
                    ("jobless_per_1000_25_34", ("unemployed_25_34", "population_25_34"),
                     lambda year, u, p: 1000 * u / p, 1, "I-2")):
                _extend(rows, measure_id, iso, [jp(n) for n in names], value_of, digits=digits,
                        source_id="estat_japan", dataset=f"Detailed tabulation {table}, quarterly")
            _extend(rows, "seekers_per_100_openings", iso, [openings["JPN_ratio"]], lambda year, v: 100 / v,
                    source_id="mhlw_openings")


OPENINGS_DATASETS = {"USA": ("bls_jolts", job_openings.JOLTS_SERIES), "CAN": ("statcan_jvws", "14-10-0441-01"),
                     "GBR": ("ons_vacancies", "AP2Y"), "DEU": ("eurostat_jvs", "jvs_q_r21 (B-T, NSA)"),
                     "FRA": ("eurostat_jvs", "jvs_q_r21 (B-T, NSA)"),
                     "CHE": ("eurostat_jvs", "jvs_q_r21 (B-T, NSA)"),
                     **{iso: ("eurostat_jvs", "jvs_q_r21 (B-T, NSA)")
                        for iso in ("IRL", "AUT", "NLD", "ESP", "PRT", "SWE", "POL")}}


def _openings(cache, raw, add, breaks) -> tuple[dict, dict]:
    """Job seekers (ILO unemployed, 15+) for every 100 job openings, plus both counts it is made of.

    `add` appends to the shared row list; the openings' months and quarters, and the provisional ones
    of each country, are returned."""
    src = take(cache, "job_openings")
    openings_breaks = declared_breaks("job_openings")
    seekers = ilostat_youth.pick(raw["unemployed_all"], SURVEYS, classif1=ilostat_youth.ALL_AGES)
    counts = {"USA": src["USA"], "CAN": src["CAN"], "GBR": src["GBR"],
              **{iso: {y: v for y, (v, _) in src["jvs"].get(geo, {}).items()}
                 for iso, geo in job_openings.JVS_GEO.items()}}
    early = src.get("provisional", {})
    for iso, by_year in counts.items():
        source_id, dataset = OPENINGS_DATASETS[iso]
        early_years = {int(quarter[:4]) for quarter in early.get(iso, ())}
        comparable = iso != "FRA"  # Eurostat: definition differs
        for year, openings in sorted(by_year.items()):
            add("job_openings", iso, year, round(openings), source_id=source_id, dataset=dataset,
                adjustment="Yearly mean of the published months or quarters; a year needs all of them.",
                comparable=comparable, provisional=year in early_years,
                break_in_series=(iso, year) in openings_breaks)  # the household-survey breaks do not apply
            obs = seekers.get((iso, year))
            if obs is None:
                continue
            age = "16+" if obs.min_age_16 or iso == "USA" else None
            add("jobless_people_all_ages", iso, year, round(1000 * obs.value), source_id="ilostat",
                dataset=f"UNE_TUNE_SEX_AGE_NB_A ({SURVEYS[iso]})", age=age,
                adjustment="Thousands turned into people." + (" The survey starts at 16." if age else ""))
            add("seekers_per_100_openings", iso, year, round(100_000 * obs.value / openings),
                source_id=source_id, dataset=f"UNE_TUNE_SEX_AGE_NB_A ({SURVEYS[iso]}) / {dataset}", age=age,
                adjustment="Survey count of people out of work and looking, divided by the yearly mean of job "
                           "openings, x100." + (" Job seekers from age 16." if age else ""),
                comparable=comparable, provisional=year in early_years,
                break_in_series=(iso, year) in breaks | openings_breaks)
    for year, ratio in sorted(src["JPN_ratio"].items()):
        if ratio > 0:
            add("seekers_per_100_openings", "JPN", year, round(100 / ratio), source_id="mhlw_openings",
                dataset="e-Stat 00450222 table 1 (MHLW employment referral statistics)", age="all", comparable=False,
                adjustment="100 divided by Japan's active openings-to-applicants ratio. Counts people "
                           "registered at public job centres (Hello Work), not survey job seekers; new "
                           "graduates are left out, part-time jobs are in.",
                break_in_series=False)  # not from the Labour Force Survey, so its 2018 change does not apply
    return src["periods"], early

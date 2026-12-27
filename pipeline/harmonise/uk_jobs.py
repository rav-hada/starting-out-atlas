"""Step 1 for the United Kingdom, from the Office for National Statistics' own Labour Force Survey tables.

Every year and the newest four quarters are the mean of calendar quarters, so one way of counting runs through the
whole series. The survey starts at 16: head counts are ages 16-24, and per 1,000 people aged 15-24 the 15-year-olds
are added to the base from the mid-year population estimate and count as not looking."""
from __future__ import annotations

from ..config import FIRST_YEAR
from ..windows import quarters, window_mean

ADJUSTMENT = "ONS counts, not seasonally adjusted: the mean of four quarters."
MONTHS = {"1": "March", "2": "June", "3": "September", "4": "December"}


def _windows(parts: list[dict]) -> list[tuple[int, str]]:
    """(year, last quarter) of every calendar year all parts cover, then of the newest four quarters."""
    have = sorted(set.intersection(*(set(p) for p in parts)))
    if not have:
        return []
    full = [(y, f"{y}-Q4") for y in range(FIRST_YEAR, int(have[-1][:4]) + 1)
            if all(window_mean(p, f"{y}-Q4") is not None for p in parts)]
    last = have[-1]
    if not last.endswith("Q4") and all(window_mean(p, last) is not None for p in parts):
        full.append((int(last[:4]), last))
    return full


def build(data: dict, openings: dict, add, openings_from: int) -> None:
    """Add the United Kingdom's rows through `add(measure, iso3, year, value, ..., through=)`.

    `data` is `ons_lfs.fetch`; `openings` the vacancy survey's periods. The all-ages count and the ratio to openings
    start where the openings series does, in `openings_from`."""
    age_15 = data["age_15"]

    def estimate(year):
        used = max(y for y in age_15 if y <= year)
        return used, age_15[used]

    def put(measure, parts, value_of, table, note, digits=None, since=FIRST_YEAR, **kw):
        for year, through in _windows(parts):
            if year < since:
                continue
            means = [window_mean(p, through) for p in parts]
            used, fifteen = estimate(year)
            value = value_of(fifteen, *means)
            words = [ADJUSTMENT, note]
            if "Nomis" in table:
                words.append(f"15-year-olds, not surveyed, are added to the population from the ONS mid-year "
                             f"estimate for {used} and counted as zero.")
                if used != year:
                    words.append(f"The estimate for {year} is not out yet, so the one for {used} is used again.")
            if through != f"{year}-Q4":
                words.append(f"Mean of the four quarters to {MONTHS[through[-1]]} {year}.")
            add(measure, "GBR", year, round(value) if digits is None else round(value, digits),
                through=None if through == f"{year}-Q4" else through,
                adjustment=" ".join(w for w in words if w), dataset=table, break_in_series=year == 2019, **kw)

    counts = {k: quarters(data[k]) for k in ("unemployed", "population", "long_term", "neet", "unemployed_25_34",
                                             "population_25_34", "unemployed_all")}
    u, pop, long_term, neet = (counts[k] for k in ("unemployed", "population", "long_term", "neet"))
    ages = "Ages 16-24."
    young = dict(source_id="ons_lfs", age="16-24")
    rate = dict(source_id="ons_lfs", estimate=True)
    put("jobless_people", [u], lambda f, n: n, "LFS A05 NSA", ages, **young)
    put("jobless_per_1000", [u, pop], lambda f, n, p: 1000 * n / (p + f), "LFS A05 NSA / Nomis NM_2002_1", "",
        digits=1, **rate)
    put("long_jobless_people", [long_term], lambda f, n: n, "LFS UNEM01 NSA", ages, **young)
    put("long_jobless_per_1000", [long_term, pop], lambda f, n, p: 1000 * n / (p + f),
        "LFS UNEM01 NSA / LFS A05 NSA / Nomis NM_2002_1", "", digits=2, **rate)
    put("neet_per_1000", [neet, pop], lambda f, n, p: 1000 * n / (p + f),
        "LFS NEET table 1 / LFS A05 NSA / Nomis NM_2002_1", "", digits=1, **rate)
    put("jobless_people_25_34", [counts["unemployed_25_34"]], lambda f, n: n, "LFS A05 NSA", "", source_id="ons_lfs")
    put("jobless_per_1000_25_34", [counts["unemployed_25_34"], counts["population_25_34"]],
        lambda f, n, p: 1000 * n / p, "LFS A05 NSA", "", digits=1, source_id="ons_lfs")
    put("jobless_people_all_ages", [counts["unemployed_all"]], lambda f, n: n, "LFS A05 NSA",
        "The survey starts at 16.", since=openings_from, source_id="ons_lfs", age="16+")
    put("seekers_per_100_openings", [counts["unemployed_all"], quarters(openings)],
        lambda f, n, o: 100 * n / o, "LFS A05 NSA / AP2Y",
        "People out of work and looking, divided by job openings over the same quarters, x100. Job seekers from "
        "age 16.", since=openings_from, source_id="ons_vacancies", age="16+")

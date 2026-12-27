"""ILOSTAT bulk API (rplumber.ilo.org, no key). Head counts are in thousands."""
import csv
import io
from collections import Counter

from ..config import COUNTRIES, FIRST_YEAR

SOURCE = {"id": "ilostat", "name": "ILOSTAT, International Labour Organization",
          "url": "https://ilostat.ilo.org/data/"}
INDICATORS = {
    "unemployed": "UNE_TUNE_SEX_AGE_NB_A",          # unemployed by age, thousands
    "unemployed_duration": "UNE_TUNE_SEX_AGE_DUR_NB_A",  # unemployed by age and duration, thousands
    "neet": "EIP_NEET_SEX_NB_A",                    # youth not in employment, education or training
    "hourly_pay": "EAR_EHRA_SEX_AGE_NB_A",          # mean nominal hourly earnings by age, local currency
    "median_hourly_pay": "EAR_EHRM_SEX_AGE_NB_A",   # median nominal hourly earnings by age, local currency
    "monthly_pay_age": "EAR_EMTA_SEX_AGE_NB_A",     # mean nominal monthly earnings by age, local currency
}
# Only the age groups we use, to keep the duration download small.
CLASSIF1_FILTER = {"unemployed_duration": "AGE_YTHADULT_Y15-24+AGE_10YRBANDS_Y25-34",
                   "monthly_pay_age": "AGE_10YRBANDS_Y25-34+AGE_YTHADULT_YGE15"}


def url(key: str) -> str:
    iso = "+".join(COUNTRIES)
    u = (f"https://rplumber.ilo.org/data/indicator/?id={INDICATORS[key]}&ref_area={iso}"
         f"&sex=SEX_T&timefrom={FIRST_YEAR}&format=.csv")
    if key in CLASSIF1_FILTER:
        u += f"&classif1={CLASSIF1_FILTER[key]}"
    return u


def parse(text: str) -> list[dict]:
    return list(csv.DictReader(io.StringIO(text)))


def fetch(cache, key: str) -> list[dict]:
    return parse(cache.text(url(key), f"ilo_{INDICATORS[key]}.csv"))


def series(rows, classif1=None, classif2=None):
    """{(iso3, year, classif1, classif2): value}, keeping one survey per country.

    One source per series (AGENTS.md rule 4): for each country keep the survey with the most rows
    after filtering. Returns (values, chosen_source_by_country, breaks), where breaks is the set of
    (iso3, year) the ILO flags as a break in series (obs_status B): the survey changed that year."""
    rows = [r for r in rows if r.get("obs_value")
            and (classif1 is None or r.get("classif1") in classif1)
            and (classif2 is None or r.get("classif2") in classif2)]
    main = {}
    for iso in COUNTRIES:
        c = Counter(r["source"] for r in rows if r["ref_area"] == iso)
        if c:
            main[iso] = c.most_common(1)[0][0]
    out, breaks = {}, set()
    for r in rows:
        if r["source"] == main.get(r["ref_area"]):
            out[(r["ref_area"], int(r["time"]), r.get("classif1", ""), r.get("classif2", ""))] = float(r["obs_value"])
            if r.get("obs_status") == "B":
                breaks.add((r["ref_area"], int(r["time"])))
    return out, main, breaks

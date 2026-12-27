"""ILOSTAT downloads for the step 1 comparable rows (same API as ilostat.py, no key).

ilostat.py keeps the survey with the most rows for each series on its own. Here a jobless count and the
population it is divided by must come from the same survey, so the caller names the survey per country.
Counts are in thousands.
"""
import csv
import io
from typing import NamedTuple

from ..config import COUNTRIES, FIRST_YEAR

SOURCE = {"id": "ilostat", "name": "ILOSTAT, International Labour Organization",
          "url": "https://ilostat.ilo.org/data/"}
API = "https://rplumber.ilo.org/data/indicator/"
YOUTH = "AGE_YTHADULT_Y15-24"
EARLY = "AGE_10YRBANDS_Y25-34"  # 25-34: checked 21 Dec 2026 on UNE_TUNE and POP_XWAP
ALL_AGES = "AGE_YTHADULT_YGE15"  # 15 and over: job seekers set against job openings

# key -> (indicator, extra query). "model_*" series are ILO modelled estimates, "un_pop" is the UN
# population estimate they are built on.
QUERIES = {
    "unemployed": ("UNE_TUNE_SEX_AGE_NB_A", f"&classif1={YOUTH}"),
    "duration": ("UNE_TUNE_SEX_AGE_DUR_NB_A", f"&classif1={YOUTH}"),
    "neet": ("EIP_NEET_SEX_NB_A", ""),
    "population": ("POP_XWAP_SEX_AGE_NB_A", f"&classif1={YOUTH}"),
    "model_unemployed": ("UNE_2UNE_SEX_AGE_NB_A", f"&classif1={YOUTH}"),
    "model_neet": ("EIP_2EET_SEX_NB_A", ""),
    "un_pop": ("POP_2WAP_SEX_AGE_NB_A", f"&classif1={YOUTH}+AGE_5YRBANDS_Y15-19"),
    "unemployed_25_34": ("UNE_TUNE_SEX_AGE_NB_A", f"&classif1={EARLY}"),
    "population_25_34": ("POP_XWAP_SEX_AGE_NB_A", f"&classif1={EARLY}"),
    "unemployed_all": ("UNE_TUNE_SEX_AGE_NB_A", f"&classif1={ALL_AGES}"),
}
MODELLED = {"model_unemployed": ["CHN"], "model_neet": ["CHN"], "un_pop": ["CHN", "USA"]}


class Obs(NamedTuple):
    value: float          # thousands
    broke: bool           # the ILO flags a break in the series this year
    unreliable: bool      # ILO obs_status U
    two_criteria: bool    # ILO footnote T5:1429, "unemployment: not in employment and seeking"
    min_age_16: bool      # the survey starts at 16 (note C6:1058)


def url(key: str) -> str:
    indicator, extra = QUERIES[key]
    iso = "+".join(MODELLED.get(key, COUNTRIES))
    return f"{API}?id={indicator}&ref_area={iso}&sex=SEX_T&timefrom={FIRST_YEAR}{extra}&format=.csv"


def parse(text: str) -> list[dict]:
    rows = list(csv.DictReader(io.StringIO(text)))
    if not rows or not {"ref_area", "source", "time", "obs_value"} <= set(rows[0]):
        raise ValueError("ILOSTAT: not an indicator CSV")
    return rows


def pick(rows, survey: dict[str, str], *, classif1=None, classif2=None) -> dict[tuple[str, int], Obs]:
    """{(iso3, year): Obs} from the survey named for each country; other surveys are dropped."""
    out: dict[tuple[str, int], Obs] = {}
    for r in rows:
        if (not r["obs_value"] or r["source"] != survey.get(r["ref_area"])
                or (classif1 and r.get("classif1") != classif1) or (classif2 and r.get("classif2") != classif2)):
            continue
        key = (r["ref_area"], int(r["time"]))
        if key in out:
            raise ValueError(f"ILOSTAT: two values for {key}; filter on classif1 and classif2")
        status, note = r.get("obs_status", ""), r.get("note_indicator", "")
        out[key] = Obs(float(r["obs_value"]), status == "B" or "I11:264" in note, status == "U",
                       "T5:1429" in note, "C6:1058" in r.get("note_classif", ""))
    return out


def cache_name(key: str) -> str:
    indicator = QUERIES[key][0]
    if key == "unemployed_all":
        return f"ilo_step1_{indicator}_15plus.csv"
    return f"ilo_step1_{indicator}_25_34.csv" if key.endswith("_25_34") else f"ilo_step1_{indicator}.csv"


def fetch(cache, key: str) -> list[dict]:
    return parse(cache.text(url(key), cache_name(key)))


# The quarterly twins of the sets above: same surveys, ages and units (checked 26 Dec 2026).
QUARTERLY = {
    "q_unemployed": ("UNE_TUNE_SEX_AGE_NB_Q", f"&classif1={YOUTH}+{EARLY}+{ALL_AGES}"),
    "q_population": ("POP_XWAP_SEX_AGE_NB_Q", f"&classif1={YOUTH}+{EARLY}"),
    "q_duration": ("UNE_TUNE_SEX_AGE_DUR_NB_Q", f"&classif1={YOUTH}&classif2=DUR_AGGREGATE_MGE12"),
    "q_neet": ("EIP_NEET_SEX_NB_Q", ""),
}
FIRST_QUARTERLY = 2010  # the oldest year anything is compared with, for a series that has to turn quarterly


def quarterly_url(key: str) -> str:
    indicator, extra = QUARTERLY[key]
    return (f"{API}?id={indicator}&ref_area={'+'.join(COUNTRIES)}&sex=SEX_T"
            f"&timefrom={FIRST_QUARTERLY}{extra}&format=.csv")


def parse_quarterly(text: str) -> list[dict]:
    """The same rows as parse(), with "2026Q3" written "2026-Q3"."""
    rows = parse(text)
    for r in rows:
        year, _, quarter = r["time"].partition("Q")
        if not quarter:
            raise ValueError(f"ILOSTAT: {r['time']!r} is not a quarter")
        r["time"] = f"{year}-Q{quarter}"
    return rows


def fetch_quarterly(cache, key: str) -> list[dict]:
    return parse_quarterly(cache.text(quarterly_url(key), f"ilo_step1_{QUARTERLY[key][0]}.csv"))


def pick_quarterly(rows, survey: dict[str, str], *, classif1=None) -> dict[str, dict[str, Obs]]:
    """{iso3: {"2026-Q3": Obs}} from the survey named for each country, so a series never changes survey."""
    out: dict[str, dict[str, Obs]] = {}
    for r in rows:
        if not r["obs_value"] or r["source"] != survey.get(r["ref_area"]) or (classif1 and r.get("classif1") != classif1):
            continue
        series = out.setdefault(r["ref_area"], {})
        if r["time"] in series:
            raise ValueError(f"ILOSTAT: two values for {r['ref_area']} {r['time']}; filter on classif1")
        status, note = r.get("obs_status", ""), r.get("note_indicator", "")
        series[r["time"]] = Obs(float(r["obs_value"]), status == "B" or "I11:264" in note, status == "U",
                                "T5:1429" in note, "C6:1058" in r.get("note_classif", ""))
    return out

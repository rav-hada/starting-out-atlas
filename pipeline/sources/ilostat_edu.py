"""ILOSTAT tables by education (rplumber.ilo.org, no key): employment by occupation and education,
and unemployment rates by age and education. Head counts are in thousands."""
from ..config import COUNTRIES, FIRST_YEAR
from .ilostat import SOURCE, parse, series  # noqa: F401  (same publisher, same source row)

OCCUPATION = "EMP_TEMP_SEX_OCU_EDU_NB_A"   # employment by occupation and education, all ages 15+
JOBLESS = "UNE_DEAP_SEX_AGE_EDU_RT_A"      # unemployment rate by age and education, percent
QUERIES = {
    OCCUPATION: "&classif2=EDU_AGGREGATE_ADV",
    JOBLESS: "&classif1=AGE_10YRBANDS_Y25-34&classif2=EDU_AGGREGATE_ADV",
}


def url(indicator: str) -> str:
    return (f"https://rplumber.ilo.org/data/indicator/?id={indicator}&ref_area={'+'.join(COUNTRIES)}"
            f"&sex=SEX_T{QUERIES[indicator]}&timefrom={FIRST_YEAR}&format=.csv")


def name(indicator: str) -> str:
    return f"ilo_step2_{indicator}.csv"


def fetch(cache, indicator: str) -> list[dict]:
    return parse(cache.text(url(indicator), name(indicator)))

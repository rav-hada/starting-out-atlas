"""Statistics Canada table 14-10-0342-01, duration of unemployment by age (WDS, no key).

Used because the ILO series for Canada has no "24 months or more" band: its "12 months or more" holds
only 12 to 24 months, and longer spells sit under "duration unknown" (4,700 against 10,400 in 2019).
The table is monthly, in thousands; a year is the mean of its 12 unadjusted months.
"""
import json
from collections import defaultdict

from .statcan import SOURCE, WDS, coord  # noqa: F401  (SOURCE re-exported)

# Geography (1 = Canada), Duration (7 = 52 weeks or more), Age (2 = 15 to 24), Gender (1 = total),
# Statistics (1 = estimate), Data type (2 = unadjusted)
REQUEST = [{"productId": 14100342, "coordinate": coord(1, 7, 2, 1, 1, 2), "latestN": 400}]
THOUSANDS = 3  # WDS scalarFactorCode


def parse_months(text: str) -> dict[str, float]:
    """{"2026-11": people jobless 52 weeks or more, aged 15-24}."""
    months: dict[str, float] = {}
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        for p in item["object"]["vectorDataPoint"]:
            if p.get("value") is None:
                continue
            if p["scalarFactorCode"] != THOUSANDS:
                raise ValueError("StatCan 14-10-0342: expected values in thousands")
            months[p["refPer"][:7]] = 1000 * float(p["value"])
    return dict(sorted(months.items()))


def parse(text: str) -> dict[int, float]:
    """{year: people jobless 52 weeks or more, aged 15-24}, full years only."""
    years: dict[int, list[float]] = defaultdict(list)
    for month, people in parse_months(text).items():
        years[int(month[:4])].append(people)
    return {y: sum(v) / 12 for y, v in sorted(years.items()) if len(v) == 12}


def _text(cache) -> str:
    return cache.text(WDS, "statcan_step1_14100342.json", post_json=REQUEST)


def fetch(cache):
    return parse(_text(cache))


def fetch_months(cache):
    return parse_months(_text(cache))

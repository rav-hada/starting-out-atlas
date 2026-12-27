"""Statistics Canada Web Data Service (WDS, no key).

Tables tested (21 Dec 2026, all work through getDataFromCubePidCoordAndLatestNPeriods):
  98-10-0134  Census 2011/2016/2021: family status by age (children living with parents)
  98-10-0650  Census 2011/2016/2021: overqualification rate of degree holders by age
  46-10-0092  Asking and paid rent by unit type, quarterly from 2019 (experimental)
A coordinate is the member id for each dimension, in order, padded to 10 places.
"""
import json

SOURCE = {"id": "statcan", "name": "Statistics Canada", "url": "https://www150.statcan.gc.ca/n1/en/type/data"}
WDS = "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromCubePidCoordAndLatestNPeriods"
CENSUS_YEARS = {1: 2021, 2: 2016, 3: 2011}  # member id -> census year


def coord(*members: int) -> str:
    return ".".join(str(m) for m in list(members) + [0] * (10 - len(members)))


# 98-10-0134: Geography, Gender, Age group, Census year, Family status, Household type
LIVING_AGES = {4: "15-24", 5: "25-34"}
LIVING_STATUS = {1: "total", 7: "child_in_census_family"}
LIVING_REQ = [{"productId": 98100134, "coordinate": coord(1, 1, a, y, s, 1), "latestN": 1}
              for a in LIVING_AGES for y in CENSUS_YEARS for s in LIVING_STATUS]

# 98-10-0650: Geography, Gender, Age, Language, Immigrant status, Skill level, Census year, Degree, Visible minority
OVERQUAL_AGES = {7: "25-34", 8: "25-29", 5: "25-64"}
OVERQUAL_REQ = [{"productId": 98100650, "coordinate": coord(1, 1, a, 1, 1, 1, y, 1, 1), "latestN": 1}
                for a in OVERQUAL_AGES for y in CENSUS_YEARS]

# 46-10-0092: Geography (43 = all census metropolitan areas), Unit type (2 = 1-bedroom apartment), Estimate
RENT_ESTIMATES = {1: "asking", 2: "paid"}
RENT_REQ = [{"productId": 46100092, "coordinate": coord(43, 2, e), "latestN": 200} for e in RENT_ESTIMATES]


def _points(text: str):
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        o = item["object"]
        members = [int(x) for x in o["coordinate"].split(".")]
        for p in o["vectorDataPoint"]:
            if p.get("value") is not None:
                yield members, p


def parse_living(text: str) -> list[dict]:
    """[{year, age, total, children_with_parents}] head counts, Canada."""
    acc: dict[tuple[int, str], dict] = {}
    for m, p in _points(text):
        year, age = CENSUS_YEARS[m[3]], LIVING_AGES[m[2]]
        acc.setdefault((year, age), {"year": year, "age": age})[LIVING_STATUS[m[4]]] = float(p["value"])
    return [r for _, r in sorted(acc.items()) if "total" in r and "child_in_census_family" in r]


def parse_overqualification(text: str) -> list[dict]:
    """[{year, age, overqualified_pct}] for bachelor's degree or higher, Canada."""
    out = [{"year": CENSUS_YEARS[m[6]], "age": OVERQUAL_AGES[m[2]], "overqualified_pct": float(p["value"])}
           for m, p in _points(text)]
    return sorted(out, key=lambda r: (r["age"], r["year"]))


def parse_rent(text: str) -> list[dict]:
    """[{date: 'YYYY-MM', measure, rent}] average 1-bedroom apartment rent, all CMAs, CAD per month."""
    out = [{"date": p["refPer"][:7], "measure": RENT_ESTIMATES[m[2]], "rent": float(p["value"])}
           for m, p in _points(text)]
    return sorted(out, key=lambda r: (r["measure"], r["date"]))


def fetch_living(cache):
    return parse_living(cache.text(WDS, "statcan_98100134.json", post_json=LIVING_REQ))


def fetch_overqualification(cache):
    return parse_overqualification(cache.text(WDS, "statcan_98100650.json", post_json=OVERQUAL_REQ))


def fetch_rent(cache):
    return parse_rent(cache.text(WDS, "statcan_46100092.json", post_json=RENT_REQ))


# CPI rent, Canada, monthly, table 18-10-0004-01, vector v41691052.
CPI_RENT_VECTOR = 41691052
CPI_RENT_URL = "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromVectorsAndLatestNPeriods"


def parse_cpi_rent(text: str) -> dict[int, float]:
    """Annual mean of the monthly CPI rent index; a year needs 12 months."""
    months: dict[int, list[float]] = {}
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        for p in item["object"]["vectorDataPoint"]:
            if p.get("value") is None:
                continue
            months.setdefault(int(p["refPer"][:4]), []).append(float(p["value"]))
    return {y: sum(v) / 12 for y, v in months.items() if len(v) == 12}


def fetch_cpi_rent(cache):
    body = [{"vectorId": CPI_RENT_VECTOR, "latestN": 360}]
    return parse_cpi_rent(cache.text(CPI_RENT_URL, "statcan_cpi_rent.json", post_json=body))


# 98-10-0137: Geography, Census year, Gender, Age group, Census family status, Presence of parent in household.
# "Living with at least one parent" counts the young adult whether or not they have a partner or child.
PARENT_AGES = {2: "20-24", 3: "25-29", 4: "30-34"}
PARENT_PRESENCE = {1: "total", 2: "with_parent"}
PARENT_REQ = [{"productId": 98100137, "coordinate": coord(1, y, 1, a, 1, p), "latestN": 1}
              for y in CENSUS_YEARS for a in PARENT_AGES for p in PARENT_PRESENCE]


def parse_parent_presence(text: str) -> list[dict]:
    """[{year, age, total, with_parent}] head counts in private households, Canada."""
    acc: dict[tuple[int, str], dict] = {}
    for m, p in _points(text):
        year, age = CENSUS_YEARS[m[1]], PARENT_AGES[m[3]]
        acc.setdefault((year, age), {"year": year, "age": age})[PARENT_PRESENCE[m[5]]] = float(p["value"])
    return [r for _, r in sorted(acc.items()) if "total" in r and "with_parent" in r]


def fetch_parent_presence(cache):
    return parse_parent_presence(cache.text(WDS, "statcan_98100137.json", post_json=PARENT_REQ))


def parse_cpi_rent_monthly(text: str) -> dict[str, float]:
    out = {}
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        for p in item["object"]["vectorDataPoint"]:
            if p.get("value") is not None:
                out[p["refPer"][:7]] = float(p["value"])
    return out


def fetch_cpi_rent_monthly(cache) -> dict[str, float]:
    body = [{"vectorId": CPI_RENT_VECTOR, "latestN": 360}]
    return parse_cpi_rent_monthly(cache.text(CPI_RENT_URL, "statcan_cpi_rent.json", post_json=body))

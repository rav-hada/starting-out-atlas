"""Pay: national pay of young adults year by year (`youth_pay_annual`), and the pay set against home costs
(`home_pay`): UK and US cities (all ages) and each country's young adults.

`youth_pay_annual` keeps the publisher's own unit. `home_pay` is a year's pay before tax: weekly figures times 52,
monthly ones times 12. Age bands differ by country and are written on every row; they are not the same group."""
from __future__ import annotations

from ..sources import census_homes, oecd_wages, uk_pay, youth_pay
from . import Adapter, Break, Table

HOME_PAY = Table("home_pay", ("iso3", "city", "date", "age", "value", "unit", "who", "source_id", "provisional"),
                 ("iso3", "city", "date", "age"), ranges={"value": (1_000, 20_000_000)})
ANNUAL = Table("youth_pay_annual", ("iso3", "year", "age", "value", "unit", "statistic", "source_id"),
               ("iso3", "year", "age"), period="year", ranges={"value": (100, 20_000_000)})

# Pay read in one month: the UK survey is of April, the German count of the last day of the year.
PAY_MONTH = {"GBR": "04", "DEU": "12"}
PER_YEAR = {"week": 52, "month": 12, "year": 1}
WHO = {
    "GBR": "full-time employees aged 22 to 29, median gross annual pay (same job over a year)",
    "USA": "full-time wage and salary workers aged 25 to 34, median usual weekly pay times 52",
    "DEU": "full-time employees in social insurance, trainees left out, median gross monthly pay times 12",
    "CHE": "employees aged up to 29, median gross monthly pay at full time, times 12",
    "JPN": "full-time employees aged 25 to 34, private firms of 10 or more: mean June pay times 12 plus bonuses",
    "NLD": "people aged 25 to 34 with a wage, part-time and part-year included, median yearly wage",
    "SWE": "employees aged 25 to 34, mean monthly salary at full time, times 12",
    "ESP": "employees aged 25 to 34, part-time and part-year included, mean gross yearly earnings",
}
BREAKS = {
    "GBR": (Break("GBR", "2021", "new occupation classification (SOC 2020) used in weighting; ONS published 2021 on "
                  "both the old and the new one. 2020 and 2021 include furloughed staff", spliced=True),),
    "JPN": (Break("JPN", "2020", "new estimation method; the 2019 figure here is the ministry's own re-working of 2019 "
                  "on it", spliced=True),),
    "SWE": (Break("SWE", "2023", "new table: the survey's upper age limit rose from 66 to 68, which does not touch "
                  "ages 25 to 34", spliced=True),),
}
MAX_AGE = {"GBR": 24, "USA": 24, "DEU": 24, "CHE": 36, "JPN": 24, "NLD": 36, "SWE": 24, "ESP": 36}


def gbr_annual(cache, done) -> list[dict]:
    """Every April to the newest, which may still be provisional and says so."""
    return [{"iso3": "GBR", "year": r["year"], "age": uk_pay.AGE, "value": r["annual"], "unit": "gbp_per_year",
             "statistic": "median, provisional" if r["edition"] == "provisional" else "median",
             "source_id": uk_pay.SOURCE_AGE["id"]} for r in uk_pay.fetch_age(cache)]


def _annual(iso3):
    def fetch(cache, done) -> list[dict]:
        sid = youth_pay.SOURCES[iso3]["id"]
        return [{"iso3": iso3, **r, "source_id": sid} for r in youth_pay.FETCH[iso3](cache)]
    return fetch


def as_home_pay(rows: list[dict], source_id: str) -> list[dict]:
    """A year's pay, from the national annual series of one source."""
    out = []
    for r in rows:
        if r["source_id"] != source_id:
            continue
        currency, per = r["unit"].split("_per_")
        month = PAY_MONTH.get(r["iso3"])
        provisional = str(r.get("statistic", "")).endswith("provisional")
        out.append({"iso3": r["iso3"], "city": "", "date": f"{r['year']}-{month}" if month else str(r["year"]),
                    "age": r["age"],
                    "value": round(float(r["value"]) * PER_YEAR[per]), "unit": f"{currency}_per_year",
                    "who": WHO[r["iso3"]], "source_id": source_id,
                    "provisional": int(provisional)})
    return out


def usa_quarter(cache) -> list[dict]:
    """The newest quarter's pay as a level of its own; the yearly rows stay what comparisons use."""
    source = youth_pay.SOURCES["USA"]["id"]
    return [{"iso3": "USA", "city": "", "date": r["quarter"], "age": r["age"], "value": round(r["value"] * 52),
             "unit": "usd_per_year", "who": WHO["USA"], "source_id": source, "provisional": 0} for r in youth_pay.fetch_usa_quarter(cache)]


def gbr_cities(cache, done) -> list[dict]:
    rows, _ = uk_pay.fetch_city(cache)
    return [{"iso3": "GBR", "city": r["city"], "date": f"{r['year']}-{PAY_MONTH['GBR']}", "age": "all", "value": round(r["annual"]),
             "unit": "gbp_per_year", "who": "full-time employees living in the city, all ages, median gross annual pay",
             "source_id": uk_pay.SOURCE_CITY["id"], "provisional": 0} for r in rows]  # revised editions only


def usa_metros(cache, done) -> list[dict]:
    return [{"iso3": r["iso3"], "city": r["city"], "date": r["date"], "age": "all", "value": r["value"],
             "unit": r["unit"], "who": "full-time, year-round workers aged 16 and over, median yearly earnings",
             "source_id": r["source_id"], "provisional": 0} for r in census_homes.fetch_pay(cache)]


OECD_HOME_PAY = ("PRT", "CAN", "AUT", "POL")


def oecd_national(cache, done) -> list[dict]:
    """OECD average annual wage (all ages, FTE gross) for countries without a dedicated youth-pay home_pay series."""
    wages = oecd_wages.fetch(cache)
    return [{"iso3": iso, "city": "", "date": str(year), "age": "all", "value": round(val),
             "unit": f"{cur.lower()}_per_year", "who": "all-ages full-time equivalent average annual wage, gross",
             "source_id": oecd_wages.SOURCE["id"], "provisional": 0}
            for (iso, year), (val, cur) in sorted(wages.items()) if iso in OECD_HOME_PAY and year >= 2019]


def _national(iso3: str, source: dict, fetch) -> tuple[Adapter, Adapter]:
    name = source["id"]
    return (Adapter(f"{name}:annual", ANNUAL, (iso3,), (source,), fetch, max_age_months=MAX_AGE[iso3],
                    breaks=BREAKS.get(iso3, ()), optional=True),
            Adapter(f"{name}:home_pay", HOME_PAY, (iso3,), (source,),
                    lambda cache, done, name=name: as_home_pay(done.get(ANNUAL.name, []), name)
                    + (usa_quarter(cache) if iso3 == "USA" else []),
                    max_age_months=MAX_AGE[iso3], breaks=BREAKS.get(iso3, ()), optional=True, needs=(ANNUAL.name,)))


ADAPTERS = (
    *_national("GBR", uk_pay.SOURCE_AGE, gbr_annual),
    *(a for iso3, source in youth_pay.SOURCES.items() for a in _national(iso3, source, _annual(iso3))),
    Adapter("ons_ashe8:home_pay", HOME_PAY, ("GBR",), (uk_pay.SOURCE_CITY,), gbr_cities, max_age_months=24,
            optional=True),
    Adapter("census_acs_homes:home_pay", HOME_PAY, ("USA",), (census_homes.SOURCE,), usa_metros, max_age_months=24,
            optional=True),
    Adapter("oecd_wages:home_pay", HOME_PAY, OECD_HOME_PAY, (oecd_wages.SOURCE,), oecd_national, max_age_months=20,
            optional=True),
)

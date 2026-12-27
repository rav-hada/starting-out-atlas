"""Getting a life: comparable rows for all 18 countries. See pipeline/harmonise/__init__.py for the contract
and docs/comparability/step4_life.md for the definitions and country notes.

No rows for China and India: no published table gives young adults' living arrangements by age (the routes
tested are listed in the doc).
"""
from __future__ import annotations

from ..adapters.steps import take
from ..config import EU2, FIRST_YEAR
from ..sources import ons_families, statcan
from . import Measure, row

SHARE = Measure(
    "with_parents_per_100", "per_100", "25-34",
    "People aged 25-34 who live in the same private household as at least one parent, with or without a partner "
    "or child of their own, per 100 people aged 25-34 in private households.")
PEOPLE = Measure(
    "with_parents_people", "people", "25-34",
    "Head count of people aged 25-34 who live in the same private household as at least one parent.")
YOUNG = Measure(
    "with_parents_18_24_per_100", "per_100", "18-24",
    "People aged 18-24 who live with at least one parent, per 100 people aged 18-24; students living away who "
    "still belong to the parents' household count as living there.")
MEASURES: dict[str, Measure] = {m.id: m for m in (SHARE, PEOPLE, YOUNG)}

USA_DEF = ("Child of the householder in the Current Population Survey (March supplement). Unmarried college "
           "students living in dormitories count as living in their parents' home. A young adult who is the "
           "householder, with a parent living in, is not counted."
           " This misses young adults who head a home their parent lives in: a small undercount against the reference, unmeasured, so the figure is kept as comparable.")
CAN_DEF = ("Census: lives in the same private household as at least one parent, with or without a partner or "
           "child. Students are recorded at their parents' home if they return to it during the year.")
EU_DEF = ("EU-SILC: lives in the same private household as at least one parent. Students living away who still "
          "benefit from the household income count as members of it.")
GBR_DEF = ("Labour Force Survey: a child in the parents' family. Anyone living with a partner or with their own "
           "child is counted as not living with parents, even in the same house. Students in term-time halls "
           "count as not living with parents. 'Parent' can include step-parents and grandparents.")
JPN_DEF = ("Population Census: relationship to the household head is 'child' (子), in private households. A "
           "child's spouse is not counted. A young adult who is the head, with a parent living in, is not "
           "counted. Students living away are counted where they live."
           " The census is taken every five years: there is no figure for 2021, 2022, 2023 or 2024."
           " This misses young adults who head a home their parent lives in: a small undercount against the reference, unmeasured, so the figure is kept as comparable.")
BRA_DEF = ("Census: son, daughter or stepchild of the person responsible for the household, in private "
           "households. Sons- and daughters-in-law are not counted, nor is a young adult who is the responsible "
           "person with a parent living in."
           " This misses young adults who head a home their parent lives in: a small undercount against the reference, unmeasured, so the figure is kept as comparable.")


def _share(at_home: float, total: float) -> float:
    return round(100 * at_home / total, 1)


def _usa(cache) -> list[dict]:
    out = []
    for r in take(cache, "ad1"):
        if r["year"] < FIRST_YEAR:
            continue
        home, total = r["men_at_home"] + r["women_at_home"], r["men_total"] + r["women_total"]
        kw = dict(source_id="census_ad1", dataset="Table AD-1", national_definition=USA_DEF,
                  break_in_series=r["note"] == "t", through=f"{r['year']}-03")  # a March supplement
        if r["age"] == "25-34":
            out.append(row(SHARE, "USA", r["year"], _share(home, total),
                           adjustment="Men and women added, then divided by the band's total.", **kw))
            out.append(row(PEOPLE, "USA", r["year"], round(home * 1000),
                           adjustment="Men and women added; thousands turned into people.", **kw))
        elif r["age"] == "18-24":
            out.append(row(YOUNG, "USA", r["year"], _share(home, total),
                           adjustment="Men and women added, then divided by the band's total.", **kw))
    return out


def _add_bands(rows: list[dict], at_home_key: str, ages=("25-29", "30-34")) -> dict[int, tuple[float, float]]:
    """{year: (at_home, total)} from five-year age rows, only for years with every band."""
    acc: dict[int, list] = {}
    for r in rows:
        if r["age"] in ages:
            a = acc.setdefault(r["year"], [0.0, 0.0, set()])
            a[0] += r[at_home_key]
            a[1] += r["total"] - r.get("collective", 0)
            a[2].add(r["age"])
    return {y: (h, t) for y, (h, t, got) in acc.items() if got == set(ages)}


def _five_year(iso: str, rows: list[dict], at_home_key: str, datasets: dict[int, str], source_id: str,
               national_definition: str, added: str) -> list[dict]:
    """Rows for a census that publishes 20-24, 25-29 and 30-34 (Canada, Japan, Brazil)."""
    out = []
    for year, (home, total) in sorted(_add_bands(rows, at_home_key).items()):
        kw = dict(source_id=source_id, dataset=datasets[year], national_definition=national_definition)
        out.append(row(SHARE, iso, year, _share(home, total), adjustment=added, **kw))
        out.append(row(PEOPLE, iso, year, round(home), adjustment=added, **kw))
    for year, (home, total) in sorted(_add_bands(rows, at_home_key, ("20-24",)).items()):
        out.append(row(YOUNG, iso, year, _share(home, total), age="20-24", comparable=False, source_id=source_id,
                       dataset=datasets[year], national_definition=national_definition,
                       adjustment="Only five-year bands are published: ages 20-24 stand in for 18-24."))
    return out


def _can(cache) -> list[dict]:
    rows = take(cache, "ca_parents")
    return _five_year("CAN", rows, "with_parent", {y: "98-10-0137-01" for y in statcan.CENSUS_YEARS.values()},
                      "statcan", CAN_DEF, "Ages 25-29 and 30-34 added.")


def _jpn(cache) -> list[dict]:
    datasets = {2010: "2010 Census table 14-2", 2015: "2015 Census table 14-2", 2020: "2020 Census table 13-2",
                2025: "2025 Census table 13-2"}
    return _five_year("JPN", take(cache, "jp_census"), "child", datasets, "estat_census", JPN_DEF,
                      "Ages 25-29 and 30-34 added; children of the head divided by all private household members "
                      "of known age.")


def _bra(cache) -> list[dict]:
    datasets = {2010: "SIDRA table 1378", 2022: "SIDRA table 10186"}
    return _five_year("BRA", take(cache, "br_census"), "child", datasets, "ibge_census", BRA_DEF,
                      "Children and stepchildren added; ages 25-29 and 30-34 added; for 2010, people alone in "
                      "collective households taken out of the total.")


def _gbr(cache) -> list[dict]:
    singles = take(cache, "uk_families")
    kw = dict(source_id="ons_families", dataset="Young adults living with their parents (LFS), 1996-2025",
              national_definition=GBR_DEF, comparable=False)
    narrower = " Still narrower than the reference: partnered people and parents living at home are left out."
    out = []
    for year, (home, total) in sorted(ons_families.band(singles, 25, 34).items()):
        if year < FIRST_YEAR:
            continue
        adj = "Single years of age 25 to 34 added (April-June quarter)." + narrower
        quarter = f"{year}-Q2"
        out.append(row(SHARE, "GBR", year, _share(home, total), adjustment=adj, through=quarter, **kw))
        out.append(row(PEOPLE, "GBR", year, round(home * 1000), adjustment=adj + " Thousands turned into people.",
                       through=quarter, **kw))
    for year, (home, total) in sorted(ons_families.band(singles, 18, 24).items()):
        if year >= FIRST_YEAR:
            out.append(row(YOUNG, "GBR", year, _share(home, total), through=f"{year}-Q2",
                           adjustment="Single years of age 18 to 24 added." + narrower
                           + " Students in halls are also left out.", **kw))
    return out


def _eu(cache) -> list[dict]:
    share = take(cache, "lvps08")
    young = take(cache, "lvps08_young")
    pop = take(cache, "pop_eu")
    recounted = take(cache, "pop_breaks")
    out = []
    for iso, geo in EU2.items():
        kw = dict(source_id="eurostat", national_definition=EU_DEF)
        for (g, year, age), (pct, brk) in sorted(share.items()):
            if g != geo or age != "Y25-34" or year < FIRST_YEAR:
                continue
            out.append(row(SHARE, iso, year, pct, dataset="ilc_lvps08", break_in_series=brk, **kw))
            if (geo, year) in pop:
                out.append(row(PEOPLE, iso, year, round(pop[(geo, year)] * pct / 100),
                               dataset="ilc_lvps08 x demo_pjangroup",
                               break_in_series=brk or (geo, year) in recounted, estimate=True,
                               adjustment="Estimate: survey share (private households) times the whole population "
                                          "aged 25-34 on 1 January.", **kw))
        for (g, year, age), (pct, brk) in sorted(young.items()):
            if g == geo and age == "Y18-24" and year >= FIRST_YEAR:
                out.append(row(YOUNG, iso, year, pct, dataset="ilc_lvps08", break_in_series=brk, **kw))
    return out


def build(cache) -> list[dict]:
    return _usa(cache) + _can(cache) + _eu(cache) + _gbr(cache) + _jpn(cache) + _bra(cache)

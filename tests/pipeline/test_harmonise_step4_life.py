"""Step 4 (living with parents): parsers, comparability flags and facts checked against the publishers."""
import io
import json
import zipfile

import pytest

from pipeline.harmonise import step4_life
from pipeline.sources import estat_census, eurostat, ibge_census, ons_families, statcan

from .conftest import FIXTURES

NEW = {"IRL", "AUT", "NLD", "ESP", "PRT", "SWE", "POL"}


def read(name):
    return (FIXTURES / name).read_bytes()


@pytest.fixture(scope="module")
def rows(built_comparable):
    return built_comparable("step4_life")


def pick(rows, iso, year, measure="with_parents_per_100"):
    (r,) = [r for r in rows if (r["iso3"], r["year"], r["measure"]) == (iso, year, measure)]
    return r


# ---- parsers ----

def test_ons_parse_and_band():
    singles = ons_families.parse(read("ons_young_adults_with_parents.xlsx"))
    assert {r["age"] for r in singles} == set(range(15, 35))
    assert min(r["year"] for r in singles) == 1996
    # a band is returned only when every single year of age is present
    assert ons_families.band([r for r in singles if r["age"] != 30], 25, 34) == {}


def test_ons_totals_match_the_bulletin():
    # ONS "Families and households in the UK: 2025", section 4:
    # https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/bulletins/familiesandhouseholds/2025
    # "7.2 million young adults (aged 15 to 34 years) lived with their parents" (42.4%);
    # ages 20 to 34: 28.7% in 2025, 25.4% in 2015.
    singles = ons_families.parse(read("ons_young_adults_with_parents.xlsx"))
    home, total = ons_families.band(singles, 15, 34)[2025]
    assert home == pytest.approx(7200, abs=50) and 100 * home / total == pytest.approx(42.4, abs=0.1)
    for year, pct in ((2025, 28.7), (2015, 25.4)):
        home, total = ons_families.band(singles, 20, 34)[year]
        assert 100 * home / total == pytest.approx(pct, abs=0.1)


def test_statcan_parent_presence_matches_the_daily():
    # The Daily, 13 July 2022: the share of 20 to 34 year olds living with at least one parent was
    # unchanged from 2016 to 2021, at 35% (35.1%).
    # https://www150.statcan.gc.ca/n1/daily-quotidien/220713/dq220713a-eng.htm
    data = statcan.parse_parent_presence(read("statcan_98100137.json").decode())
    for year in (2016, 2021):
        r = [x for x in data if x["year"] == year]
        assert len(r) == 3
        share = 100 * sum(x["with_parent"] for x in r) / sum(x["total"] for x in r)
        assert share == pytest.approx(35.1, abs=0.1)


def test_japan_2020_matches_the_un_demographic_yearbook():
    # UNSD Demographic Yearbook, table "Population in households by relation to head of household ...",
    # Japan 2020, both sexes, ages 25-29: total 5,989,236, child 2,123,951.
    # http://data.un.org/Data.aspx?d=POP&f=tableCode%3a327%3bcountryCode%3a392%3brefYear%3a2020
    got = {r["age"]: r for r in estat_census.parse_xlsx(read("estat_jp_census2020_13_2.xlsx"))}
    assert (got["25-29"]["total"], got["25-29"]["child"]) == (5_989_236, 2_123_951)
    assert set(got) == {"20-24", "25-29", "30-34"}


def test_japan_2025_census():
    # 2025 Population Census, table 13-2, national, both sexes: all private households.
    got = {r["age"]: r for r in estat_census.parse_xlsx(read("estat_jp_census2025_13_2.xlsx"))}
    assert {a: (r["total"], r["child"]) for a, r in got.items()} == {
        "20-24": (5_757_476, 3_222_770), "25-29": (6_097_920, 1_929_282), "30-34": (6_089_553, 1_326_342)}


@pytest.mark.parametrize("year,total,child", [(2015, 6_359_850, 2_546_804), (2010, 7_238_041, 3_010_889)])
def test_japan_csv_reads_the_named_columns(year, total, child):
    got = {r["age"]: r for r in estat_census.parse_csv(read(f"estat_jp_census{year}_14_2.csv"))}
    assert (got["25-29"]["total"], got["25-29"]["child"]) == (total, child)


def test_japan_parsers_reject_a_changed_layout():
    with pytest.raises(ValueError):
        estat_census.parse_csv("a,b,c\r\n".encode("cp932"))
    content = read("estat_jp_census2020_13_2.xlsx")
    buf = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(content)) as src, zipfile.ZipFile(buf, "w") as dst:
        for name in src.namelist():
            data = src.read(name)
            if name == "xl/worksheets/sheet1.xml":
                data = data[:data.index(b"<sheetData")] + b"<sheetData></sheetData></worksheet>"
            dst.writestr(name, data)
    with pytest.raises(ValueError):
        estat_census.parse_xlsx(buf.getvalue())


def test_ibge_counts_children_and_stepchildren_only():
    got = {(r["year"], r["age"]): r for r in ibge_census.parse(read("ibge_censo2022_10186.json"))}
    r = got[(2022, "25-29")]
    assert r["child"] == 2_417_885 + 2_068_300 + 148_109  # both kinds of child, plus stepchildren; no in-laws
    assert r["total"] == 15_269_784 and r["collective"] == 0
    old = {(x["year"], x["age"]): x for x in ibge_census.parse(read("ibge_censo2010_1378.json"))}
    assert old[(2010, "25-29")]["child"] == 5_275_582 + 135_328 and old[(2010, "25-29")]["collective"] == 104_902


def test_ibge_accepts_a_gzipped_reply():
    import gzip
    content = read("ibge_censo2022_10186.json")
    assert ibge_census.parse(gzip.compress(content)) == ibge_census.parse(content)


def test_eurostat_18_24_band():
    young = eurostat.parse_lvps08(read("eurostat_ilc_lvps08_1824.json").decode())
    assert {age for _, _, age in young} == {"Y18-24"} and ("IT", 2019, "Y18-24") in young


# ---- the comparable table ----

def test_country_coverage(rows):
    have = {r["iso3"] for r in rows if r["measure"] == "with_parents_per_100"}
    assert have >= {"USA", "CAN", "DEU", "FRA", "ITA", "GBR", "JPN", "BRA", "CHE"} | NEW  # no source for CHN or IND
    for measure in step4_life.MEASURES:
        assert {r["iso3"] for r in rows if r["measure"] == measure} == have


def test_comparable_flags(rows):
    assert all(r["comparable"] == 0 for r in rows if r["iso3"] == "GBR")  # narrower UK definition
    assert all(r["comparable"] == 1 for r in rows if r["iso3"] != "GBR" and r["age"] in ("25-34", "18-24"))
    assert all(r["comparable"] == 0 and r["age"] == "20-24" for r in rows
               if r["iso3"] in ("CAN", "JPN", "BRA") and r["measure"] == "with_parents_18_24_per_100")


def test_head_counts_are_people_and_europe_is_an_estimate(rows):
    people = [r for r in rows if r["measure"] == "with_parents_people"]
    assert all(isinstance(r["value"], int) and r["value"] > (20_000 if r["iso3"] in {"CHE"} | NEW else 500_000) for r in people)  # persons, not thousands
    assert {r["iso3"] for r in people if r["estimate"]} == {"DEU", "FRA", "ITA", "CHE"} | NEW


def test_known_values(rows):
    # US Census AD-1 (CPS ASEC), ages 25-34, 2026: about 8.25 million
    assert pick(rows, "USA", 2026, "with_parents_people")["value"] == pytest.approx(8_245_000, abs=1000)
    # Eurostat ilc_lvps08, Italy 2019, ages 25-34
    assert pick(rows, "ITA", 2019)["value"] == pytest.approx(53.1)
    # Statistics Canada 98-10-0137, 2021, ages 25-34: 1,130,065 of 4,898,955
    assert pick(rows, "CAN", 2021)["value"] == pytest.approx(23.1)
    assert pick(rows, "JPN", 2020)["value"] == pytest.approx(29.9)
    assert pick(rows, "JPN", 2025)["value"] == pytest.approx(26.7)
    assert pick(rows, "BRA", 2022)["value"] == pytest.approx(24.5)


def test_breaks_in_series_come_from_the_source_flags(rows):
    assert pick(rows, "DEU", 2020)["break_in_series"] == 1  # Eurostat status "b"
    assert pick(rows, "DEU", 2019)["break_in_series"] == 0
    assert pick(rows, "USA", 2025)["break_in_series"] == 1  # AD-1 note "t"


def test_built_csv_is_written(built):
    clean, _, _ = built
    header = (clean / "comparable_step4_life.csv").read_text().splitlines()[0]
    assert header == "iso3,country,year,measure,age,value,unit,source_id,dataset,national_definition," \
                     "adjustment,comparable,estimate,break_in_series,through,since,pay_index,cost_index,base_through,provisional"


def test_fixtures_are_small():
    for name in ("estat_jp_census2025_13_2.xlsx", "estat_jp_census2020_13_2.xlsx", "estat_jp_census2015_14_2.csv", "estat_jp_census2010_14_2.csv"):
        assert (FIXTURES / name).stat().st_size < 50_000
    assert json.loads(read("ibge_censo2010_1378.json"))

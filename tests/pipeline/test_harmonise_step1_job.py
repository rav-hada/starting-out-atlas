"""Step 1 comparable rows: parsers, latest-quarter freshness, UK ONS counts, and publisher checks."""
import json

import pytest

from pipeline.cache import Cache
from pipeline.config import COUNTRIES
from pipeline.harmonise import step1_job, uk_jobs
from pipeline.sources import estat_japan, eurostat_youth, ilostat_youth, job_openings, ons_lfs, statcan_duration
from pipeline.windows import window_mean

from .conftest import FIXTURES

NEW = {"IRL", "AUT", "NLD", "ESP", "PRT", "SWE", "POL"}


@pytest.fixture(scope="module")
def cache():
    return Cache(FIXTURES, offline=True)


@pytest.fixture(scope="module")
def rows(built_comparable):
    return built_comparable("step1_job")


@pytest.fixture(scope="module")
def at(rows):
    index = {(r["measure"], r["iso3"], r["year"]): r for r in rows}
    return lambda measure, iso, year: index[(measure, iso, year)]


@pytest.fixture(scope="module")
def gb(rows):
    return {(r["measure"], r["year"]): r for r in rows if r["iso3"] == "GBR"}


def _newest(rows, measure, iso):
    return max((r for r in rows if r["measure"] == measure and r["iso3"] == iso), key=lambda r: r["year"])


def _quarters(cache, key, iso, classif1):
    picked = ilostat_youth.pick_quarterly(ilostat_youth.fetch_quarterly(cache, key), step1_job.SURVEYS,
                                          classif1=classif1)
    return {t: o.value for t, o in picked[iso].items()}


# --- parsers ---

def _ilo(source="A", time="2019", value="1", **more):
    return {"ref_area": "USA", "source": source, "time": time, "obs_value": value, **more}


def test_ilostat_pick_keeps_the_named_survey_and_reads_flags():
    data = [_ilo(), _ilo(source="B", value="9"),
            _ilo(time="2020", obs_status="U", note_indicator="I11:264", note_classif="C6:1058"),
            _ilo(time="2021", value="")]
    out = ilostat_youth.pick(data, {"USA": "A"})
    assert set(out) == {("USA", 2019), ("USA", 2020)} and out[("USA", 2019)].value == 1
    assert out[("USA", 2020)].broke and out[("USA", 2020)].unreliable and out[("USA", 2020)].min_age_16
    assert not out[("USA", 2019)].broke


def test_ilostat_pick_refuses_two_values_for_a_year():
    with pytest.raises(ValueError, match="two values"):
        ilostat_youth.pick([_ilo(classif2="X"), _ilo(classif2="Y")], {"USA": "A"})


def test_ilostat_parse_rejects_an_error_page():
    with pytest.raises(ValueError):
        ilostat_youth.parse("<html>rate limited</html>\n<body>")


def test_statcan_duration_averages_full_years_only():
    points = [{"refPer": f"2019-{m:02d}-01", "value": 10.0, "scalarFactorCode": 3} for m in range(1, 13)]
    points.append({"refPer": "2020-01-01", "value": 99.0, "scalarFactorCode": 3})
    text = json.dumps([{"status": "SUCCESS", "object": {"vectorDataPoint": points}}])
    assert statcan_duration.parse(text) == {2019: 10_000.0}


def test_eurostat_breaks_use_the_b_flag():
    breaks = eurostat_youth.parse_breaks((FIXTURES / "eurostat_step1_edat_lfse_20.json").read_text())
    assert ("FRA", 2021) in breaks and ("DEU", 2020) in breaks and ("ITA", 2019) not in breaks


def test_japan_tables_parse():
    duration = estat_japan.parse_duration((FIXTURES / "estat_jp_iii3_2019.xls").read_bytes(), 2019)
    assert duration == {"unemployed": 280_000, "unemployed_12m_plus": 50_000}
    status = estat_japan.parse_status((FIXTURES / "estat_jp_i5_2019.xls").read_bytes(), 2019)
    assert status == {"population": 12_160_000, "unemployed": 280_000, "neet": 720_000,
                      "population_25_34": 12_950_000, "unemployed_25_34": 400_000}


def test_japan_parser_refuses_the_wrong_year():
    with pytest.raises(ValueError, match="2020 Annual Average"):
        estat_japan.parse_duration((FIXTURES / "estat_jp_iii3_2019.xls").read_bytes(), 2020)


def test_a_withheld_duration_band_leaves_no_count():
    def reply(bands):
        return json.dumps({"id": ["duration", "geo", "time"], "size": [len(bands), 1, 1], "value":
                           dict(enumerate([1.0] * len(bands))), "dimension": {
                               "duration": {"category": {"index": {b: i for i, b in enumerate(bands)}}},
                               "geo": {"category": {"index": {"IT": 0}}},
                               "time": {"category": {"index": {"2026-Q3": 0}}}}})
    assert eurostat_youth.parse_long_counts(reply(eurostat_youth.LONG_BANDS)) == {"ITA": {"2026-Q3": 4000.0}}
    assert eurostat_youth.parse_long_counts(reply(eurostat_youth.LONG_BANDS[:3])) == {}


# --- the rows ---

def test_every_country_has_every_measure_it_can(rows):
    have = {m: {r["iso3"] for r in rows if r["measure"] == m} for m in step1_job.MEASURES}
    assert have["jobless_per_1000"] == have["neet_per_1000"] == have["jobless_people"] == set(COUNTRIES)
    assert have["long_jobless_people"] == have["long_jobless_per_1000"] == set(COUNTRIES) - {"CHN", "IND"}
    assert have["jobless_people_25_34"] == set(COUNTRIES) - {"CHN"}
    assert have["jobless_per_1000_25_34"] == set(COUNTRIES) - {"CHN"}
    assert have["job_openings"] == {"USA", "CAN", "DEU", "GBR", "FRA", "CHE"} | NEW


def test_25_34_rate_is_the_count_over_the_same_surveys_population(at, cache):
    """Like for like with 15-24: count / population of the same age from the same survey, x1,000."""
    raw = {key: ilostat_youth.fetch(cache, key) for key in ("unemployed_25_34", "population_25_34")}
    count = ilostat_youth.pick(raw["unemployed_25_34"], step1_job.SURVEYS, classif1=ilostat_youth.EARLY)
    pop = ilostat_youth.pick(raw["population_25_34"], step1_job.SURVEYS, classif1=ilostat_youth.EARLY)
    for iso, year in (("USA", 2019), ("BRA", 2025)):
        r = at("jobless_per_1000_25_34", iso, year)
        assert r["age"] == "25-34" and r["unit"] == "per_1000"
        assert r["value"] == pytest.approx(1000 * count[(iso, year)].value / pop[(iso, year)].value, abs=0.06)
        assert at("jobless_people_25_34", iso, year)["value"] == round(1000 * count[(iso, year)].value)


def test_comparable_flags(rows):
    for r in rows:
        not_comparable = (r["iso3"] == "CHN" or (r["iso3"] == "JPN" and r["year"] < 2018)
                          or (r["iso3"] == "IND" and r["year"] >= 2025))  # India's new survey
        if r["measure"] in ("job_openings", "seekers_per_100_openings"):
            not_comparable = r["iso3"] in ("JPN", "FRA")  # Japan: a job-centre ratio; France: Eurostat flag
        assert r["comparable"] == int(not not_comparable), r


def test_breaks_are_flagged(at):
    for iso, year in (("USA", 2020), ("USA", 2025), ("FRA", 2021), ("IND", 2025), ("JPN", 2018)):
        assert at("jobless_per_1000", iso, year)["break_in_series"] == 1, (iso, year)
    assert at("jobless_per_1000", "USA", 2019)["break_in_series"] == 0


def test_us_is_put_on_ages_15_24(at):
    r = at("jobless_per_1000", "USA", 2019)
    assert r["age"] == "15-24" and r["estimate"] == 1
    # ILO modelled estimate for the US, ages 15-24, 2019: 42.6 per 1,000 (UNE_2UNE over POP_2WAP).
    assert r["value"] == pytest.approx(42.6, abs=1)
    assert at("long_jobless_people", "USA", 2019)["age"] == "16-24"


# --- facts checked on the publishers' own pages, 21 Dec 2026 ---

def test_us_matches_bls(cache):
    # BLS series LNU03000012 + LNU03000036 (unemployed 16-19 and 20-24) and LNU00000012 + LNU00000036
    # (population), mean of the 2019 months: https://data.bls.gov/timeseries/LNU03000012
    for key, bls_thousands in (("unemployed", 746.25 + 1023.83), ("population", 16692.50 + 21055.42)):
        got = ilostat_youth.pick(ilostat_youth.fetch(cache, key), step1_job.SURVEYS, classif1=ilostat_youth.YOUTH)
        assert got[("USA", 2019)].value == pytest.approx(bls_thousands, abs=1)


def test_canada_long_jobless_matches_statcan(at):
    # Table 14-10-0342-01, 52 weeks or more, 15 to 24, mean of 2019 and 2025 months:
    # https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410034201
    assert at("long_jobless_people", "CAN", 2019)["value"] == pytest.approx(10_400, abs=100)
    assert at("long_jobless_people", "CAN", 2025)["value"] == pytest.approx(40_250, abs=100)


def test_italy_long_jobless_matches_eurostat(at):
    # Eurostat lfsa_ugad, IT, 15-24, 2019: 78.9 + 16.4 + 70.5 + 34.0 thousand unemployed 12 months or more
    # https://ec.europa.eu/eurostat/databrowser/view/lfsa_ugad/default/table
    assert at("long_jobless_people", "ITA", 2019)["value"] == pytest.approx(199_800, abs=200)


# Germany's and Italy's quarters of 2019 average more than 2% from the published 2019 year (5.7 and 18.0), so both
# series are the quarterly lfsi_neet_q throughout (docs/v2/freshness.md).
@pytest.mark.parametrize("iso,percent", [("DEU", 6.52), ("ITA", 19.05)])
def test_neet_matches_eurostat(at, iso, percent):
    # Eurostat edat_lfse_20, 15-24, 2019, not in employment, education or training:
    # https://ec.europa.eu/eurostat/databrowser/view/edat_lfse_20/default/table
    assert at("neet_per_1000", iso, 2019)["value"] == pytest.approx(10 * percent, abs=1.5)


def test_neet_follows_eurostat_where_the_ilo_count_points_the_other_way(at):
    # ILO: Switzerland 77 to 70, France 126 to 107. Eurostat edat_lfse_20: 6.2 to 8.6 and 10.6 to 11.0 percent.
    for iso, base, latest in (("CHE", 62, 86), ("FRA", 106, 110)):
        assert at("neet_per_1000", iso, 2019)["value"] == base
        assert at("neet_per_1000", iso, 2025)["value"] == latest
        assert at("neet_per_1000", iso, 2025)["source_id"] == "eurostat"


def test_japan_2019(at):
    # e-Stat detailed tabulation 2019, tables III-3 and I-5 (units of 10,000): 28 unemployed, 3 + 2 for a
    # year or more, population 1216. https://www.e-stat.go.jp/en/stat-search/files?toukei=00200531
    assert at("long_jobless_people", "JPN", 2019)["value"] == 50_000
    assert at("jobless_per_1000", "JPN", 2019)["value"] == pytest.approx(1000 * 28 / 1216, abs=0.1)


def test_committed_table_matches_the_contract(committed_clean):
    assert {r["measure"] for r in committed_clean["comparable_step1_job"]} == set(step1_job.MEASURES)


# --- job seekers against job openings ---

def test_openings_parsers_need_full_years(cache):
    src = job_openings.fetch(cache)
    assert 2020 not in src["CAN"]  # 2020 Q2 and Q3 were not collected
    assert 2020 not in src["jvs"]["FR"]  # a quarter is missing
    assert all(flag for _, flag in src["jvs"]["FR"].values())  # Eurostat: definition differs
    assert src["JPN_ratio"][2019] == 1.6  # MHLW calendar-year ratio


def test_ons_parser_refuses_another_series():
    with pytest.raises(ValueError):
        job_openings.parse_ons(json.dumps({"description": {"cdid": "MGSX"}, "quarters": []}))


def test_seekers_per_100_openings_is_the_two_counts_divided(at):
    for iso in ("USA", "CAN", "DEU", "GBR", "FRA", "CHE", *sorted(NEW)):
        for year in (2019, 2025):
            seekers = at("jobless_people_all_ages", iso, year)["value"]
            openings = at("job_openings", iso, year)["value"]
            assert at("seekers_per_100_openings", iso, year)["value"] == pytest.approx(100 * seekers / openings, abs=0.51)


def test_openings_coverage_and_flags(rows):
    have = {r["iso3"] for r in rows if r["measure"] == "seekers_per_100_openings"}
    assert have == {"USA", "CAN", "DEU", "JPN", "GBR", "FRA", "CHE"} | NEW  # no count for China, India, Italy or Brazil
    flags = {r["iso3"]: r["comparable"] for r in rows if r["measure"] == "seekers_per_100_openings"}
    assert flags["JPN"] == 0 and flags["FRA"] == 0 and flags["USA"] == 1


def test_us_openings_match_bls(at):
    # BLS JOLTS total nonfarm job openings, 2019 monthly mean: 7,154 thousand.
    assert at("job_openings", "USA", 2019)["value"] == pytest.approx(7_153_833, rel=1e-4)
    assert at("seekers_per_100_openings", "USA", 2019)["value"] == 84


def test_openings_rows_do_not_take_household_survey_breaks(at):
    assert at("job_openings", "USA", 2025)["break_in_series"] == 0
    assert at("job_openings", "DEU", 2021)["break_in_series"] == 0
    assert at("seekers_per_100_openings", "JPN", 2018)["break_in_series"] == 0
    assert at("seekers_per_100_openings", "USA", 2025)["break_in_series"] == 1  # its job seekers' survey changed


# --- newest four quarters (docs/v2/freshness.md) ---

@pytest.mark.parametrize("iso,through", [("USA", "2026-Q3"), ("CAN", "2026-Q3"), ("ITA", "2026-Q3"),
                                         ("POL", "2026-Q2")])
def test_the_newest_figure_is_four_quarters_of_one_survey(rows, cache, iso, through):
    """Poland's other survey starts in 2026-Q3 and is not mixed in."""
    r = _newest(rows, "jobless_people", iso)
    mean = window_mean(_quarters(cache, "q_unemployed", iso, ilostat_youth.YOUTH), through)
    assert r["through"] == through and r["value"] == round(1000 * mean) and r["year"] == int(through[:4])


def test_a_rate_averages_both_parts_over_one_window(rows, cache):
    r = _newest(rows, "jobless_per_1000_25_34", "DEU")
    jobless, people = (window_mean(_quarters(cache, key, "DEU", ilostat_youth.EARLY), r["through"])
                       for key in ("q_unemployed", "q_population"))
    assert r["value"] == round(1000 * jobless / people, 1)


def test_quarters_of_2019_match_the_published_year_or_replace_the_series(rows, cache):
    for r in rows:
        if r["year"] == 2019 and "Every year is the mean" in r["adjustment"]:
            assert r["through"] == "2019-Q4", r
    switched = {(r["iso3"], r["measure"]) for r in rows if "Every year is the mean" in r["adjustment"]}
    assert ("NLD", "jobless_people_25_34") in switched and ("DEU", "neet_per_1000") in switched
    for r in rows:  # a series that switched never joins the two ways of counting
        if (r["iso3"], r["measure"]) in switched:
            assert "Every year is the mean" in r["adjustment"] and r["through"] != str(r["year"]), r
    at2019 = {(r["measure"], r["iso3"]): r for r in rows if r["year"] == 2019 and r["through"] == "2019"}
    quarterly = ilostat_youth.pick_quarterly(ilostat_youth.fetch_quarterly(cache, "q_unemployed"),
                                             step1_job.SURVEYS, classif1=ilostat_youth.YOUTH)
    newer = {r["iso3"] for r in rows if r["measure"] == "jobless_people" and r["year"] == 2026 and r["iso3"] != "JPN"}
    assert len(newer) == 15
    for iso in newer - {"GBR"}:  # UK uses ONS workbooks, checked below
        mean = window_mean({t: o.value for t, o in quarterly[iso].items()}, "2019-Q4")
        assert at2019[("jobless_people", iso)]["value"] == pytest.approx(1000 * mean, rel=0.02), iso
    eu = eurostat_youth.fetch_neet_quarterly(cache)
    for (measure, iso), r in at2019.items():
        if measure == "neet_per_1000" and iso in eu and _newest(rows, measure, iso)["through"] > "2025-Q4":
            assert r["value"] == pytest.approx(window_mean(eu[iso], "2019-Q4"), rel=0.02), iso


def test_vacancies_and_shutdown_and_india_latest(rows, cache):
    periods = job_openings.fetch(cache)["periods"]
    r = _newest(rows, "job_openings", "USA")
    assert r["through"] == "2026-Q3" and r["value"] == round(window_mean(periods["USA"], "2026-Q3"))
    assert _newest(rows, "seekers_per_100_openings", "GBR")["through"] == "2026-Q3"
    assert _newest(rows, "job_openings", "GBR")["through"] == "2026-Q3"
    assert "October 2025" in _newest(rows, "jobless_per_1000", "USA")["adjustment"]
    ind = _newest(rows, "jobless_per_1000", "IND")
    assert ind["since"] == ind["through"] and "-Q" in ind["through"]
    assert (ind["through"], ind["age"], ind["value"], ind["comparable"]) == ("2026-Q3", "15-29", 63.0, 0)


def test_japan_and_eurostat_latest_quarters(rows, cache):
    quarters = estat_japan.fetch_quarters(cache)
    for name, year_2019 in (("population", 12_160_000), ("unemployed", 280_000), ("neet", 720_000),
                            ("unemployed_12m_plus", 50_000), ("unemployed_25_34", 400_000)):
        mean = window_mean({t: v[name] for t, v in quarters.items()}, "2019-Q4")
        assert mean == pytest.approx(year_2019, rel=0.02), name
    for measure in ("jobless_people", "jobless_per_1000", "long_jobless_people", "long_jobless_per_1000",
                    "neet_per_1000", "jobless_people_25_34", "jobless_per_1000_25_34"):
        r = _newest(rows, measure, "JPN")
        assert (r["through"], r["source_id"]) == ("2026-Q3", "estat_japan"), measure
    for iso in ("ITA", "DEU", "ESP", "FRA"):
        r = _newest(rows, "long_jobless_people", iso)
        assert (r["through"], r["source_id"]) == ("2026-Q3", "eurostat"), iso
    for iso in ("AUT", "CHE", "IRL", "NLD", "SWE", "PRT"):  # unreliable or missing quarters: the yearly figure
        assert _newest(rows, "long_jobless_people", iso)["through"] == "2025", iso


# --- UK ONS Labour Force Survey workbooks ---

def test_uk_workbooks_and_published_ons_counts(cache, gb):
    data = ons_lfs.fetch(cache)
    assert round(data["unemployed"]["2026-Q1"] / 1000) == 684 and round(data["unemployed"]["2026-Q2"] / 1000) == 709
    assert round(data["population"]["2019-Q1"]) == 7_015_450
    assert data["age_15"][2019] == 748_575 and data["age_15"][2025] == 835_648
    assert {r["source_id"] for r in gb.values()} == {"ons_lfs", "ons_vacancies"}
    assert not any("UNE_" in r["dataset"] or "EIP_" in r["dataset"] for r in gb.values())
    expected = [
        ("jobless_people", 2019, 495_461), ("jobless_people", 2025, 676_722), ("jobless_people", 2026, 721_628),
        ("jobless_per_1000", 2019, 64.0), ("jobless_per_1000", 2025, 81.8), ("jobless_per_1000", 2026, 86.3),
        ("jobless_per_1000_25_34", 2019, 28.6), ("jobless_per_1000_25_34", 2026, 38.9),
        ("long_jobless_per_1000", 2019, 9.03), ("long_jobless_per_1000", 2026, 17.96),
        ("neet_per_1000", 2019, 101.8), ("neet_per_1000", 2026, 116.8),
        ("jobless_people_all_ages", 2019, 1_314_238), ("seekers_per_100_openings", 2019, 159),
        ("seekers_per_100_openings", 2026, 248),
    ]
    for measure, year, value in expected:
        r = gb[measure, year]
        assert r["value"] == value and r["through"] == ("2026-Q3" if year == 2026 else str(year)), (measure, year)
    assert [y for m, y in gb if m == "jobless_per_1000"] == list(range(2000, 2027))
    assert [y for m, y in gb if m == "seekers_per_100_openings"] == list(range(2015, 2027))
    assert {y for (m, y), r in gb.items() if r["break_in_series"]} == {2019}
    assert gb["jobless_people", 2025]["age"] == "16-24" and gb["jobless_people_all_ages", 2025]["age"] == "16+"
    rate = gb["jobless_per_1000", 2025]
    assert rate["age"] == "15-24" and rate["estimate"] and "estimate for 2025" in rate["adjustment"]
    assert "used again" not in rate["adjustment"]
    assert "The estimate for 2026 is not out yet, so the one for 2025 is used again." in gb["jobless_per_1000", 2026]["adjustment"]


def test_uk_suppressed_quarter_leaves_year_out_and_age_15_joins_base():
    series = {f"{y}-Q{q}": 100.0 for y in (2019, 2020) for q in range(1, 5)}
    data = {"unemployed": series, "population": {k: 900.0 for k in series},
            "long_term": {k: v for k, v in series.items() if k != "2020-Q2"}, "neet": series,
            "unemployed_25_34": series, "population_25_34": series, "unemployed_all": series, "age_15": {2019: 100}}
    added = {}
    uk_jobs.build(data, series, lambda m, iso, y, v, **kw: added.__setitem__((m, y), v), openings_from=2019)
    assert added["jobless_per_1000", 2019] == 100.0  # 100 of 900 + 100
    assert ("long_jobless_people", 2019) in added and ("long_jobless_people", 2020) not in added

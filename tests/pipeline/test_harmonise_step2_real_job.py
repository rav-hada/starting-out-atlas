"""Step 2 comparable rows: parsers, job mappings and checks against the publishers' own figures.

The survey fixtures are the real downloads of 21 Dec 2026 with identical records summed into one
(per age group and occupation, per file), and the Japanese sheets cut to the rows read. Totals are
the same as from the full files.
"""
import io
import json
import zipfile

import pytest

from pipeline.cache import Cache
from pipeline.fallback import read_csv
from pipeline.harmonise import COLUMNS, step2_real_job as step2
from pipeline.sources import cps, dfe, estat_jp, eurostat_overqual, lfs_ca, pnadc

from .conftest import FIXTURES

NEW = {"IRL", "AUT", "NLD", "ESP", "PRT", "SWE", "POL"}

@pytest.fixture(scope="module")
def cache():
    return Cache(FIXTURES, offline=True)


@pytest.fixture(scope="module")
def rows(built):
    return read_csv(built[0] / "comparable_step2_real_job.csv")


def value(rows, measure, iso3, year):
    return float(next(r["value"] for r in rows
                      if (r["measure"], r["iso3"], r["year"]) == (measure, iso3, str(year))))


def _zip(members: dict[str, bytes]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        for name, body in members.items():
            z.writestr(name, body)
    return buf.getvalue()


# --- parsers ------------------------------------------------------------------------------------------

def _cps_record(age, education, labour, occupation, weight, year=2019, month=2):
    rec = bytearray(b" " * 863)
    for where, text in ((cps.MONTH, f"{month:2d}"), (cps.YEAR, f"{year}"), (cps.AGE, f"{age:2d}"),
                        (cps.EDUCATION, f"{education:2d}"), (cps.LABOUR, f"{labour:2d}"),
                        (cps.OCCUPATION, f"{occupation:04d}"), (cps.WEIGHT, f"{int(weight * 10_000):10d}")):
        rec[where] = text.encode()
    return bytes(rec)


def test_cps_keeps_employed_tertiary_only():
    records = [_cps_record(25, 43, 1, 1021, 1000), _cps_record(34, 41, 2, 1021, 500),
               _cps_record(35, 43, 1, 4720, 700),
               _cps_record(30, 39, 1, 4720, 9),   # high school: left out
               _cps_record(30, 43, 4, 4720, 9)]   # unemployed: left out
    data = _zip({"feb19pub.dat": b"\n".join(records)})
    assert cps.parse(data, 2019, 2) == {("25-34", 1021): 1500.0, ("other", 4720): 700.0}
    with pytest.raises(ValueError):
        cps.parse(data, 2019, 5)  # wrong month inside the file


def test_canada_lfs_averages_twelve_months():
    header = "SURVYEAR,SURVMNTH,LFSSTAT,AGE_12,EDUC,NOC_43,FINALWT\n"
    members = {f"pub{m:02d}19.csv": f"{header}2019,{m:02d},1,03,5,36,120\n2019,{m:02d},1,04,4,36,999\n"
                                    f"2019,{m:02d},3,03,6,36,999\n" for m in range(1, 13)}
    assert lfs_ca.parse(_zip(members), 2019) == {("25-34", 36): 120.0}
    members.pop("pub1219.csv")
    with pytest.raises(ValueError):
        lfs_ca.parse(_zip(members), 2019)


def test_brazil_listing_layout_and_records():
    listing = '<a href="PNADC_2019_visita1_20230811.zip">x</a><a href="PNADC_2019_visita1_20250822.zip">y</a>'
    assert pnadc.parse_listing(listing, r"PNADC_2019_visita1_\d+\.zip") == "PNADC_2019_visita1_20250822.zip"
    layout = pnadc.parse_layout("@0001 Ano   $4.\n@0005 V1032   6.\n@0011 V2009   3.\n@0014 V4010   $4.\n"
                                "@0018 VD3004   $1.\n@0019 VD4002   $1.\n")
    lines = [b"2019  10.5 302111" b"71", b"2019  20.0 405221" b"71", b"2019  99.0 305221" b"61"]
    assert pnadc.parse(_zip({"x.txt": b"\n".join(lines)}), layout, 2019) == {("25-34", 2): 10.5, ("other", 5): 20.0}
    with pytest.raises(ValueError):
        pnadc.parse_layout("@0001 Ano $4.")


def test_japan_table_reads_both_layouts(cache):
    for year, table in estat_jp.fetch(cache).items():
        assert table[("25-29", "18", "total")] > 2_000_000, year      # university graduates in work
        parts = sum(table.get(("30-34", "18", k), 0) for k in "ABCDEFGHIJKL")
        assert parts == pytest.approx(table[("30-34", "18", "total")], rel=0.001), year


def test_dfe_release_id():
    assert dfe.parse_release_id('{"releaseVersionId":"947eb47c-7115-444a-be5a-6c689d183687"}').startswith("947eb47c")
    with pytest.raises(ValueError):
        dfe.parse_release_id("<html></html>")


def test_eurostat_needs_both_age_groups():
    def table(values):
        return json.dumps({"id": ["geo", "time", "age"], "size": [1, 2, 2], "value": values, "status": {"0": "b"},
                           "dimension": {"geo": {"category": {"index": {"DE": 0}}},
                                         "time": {"category": {"index": {"2019": 0, "2020": 1}}},
                                         "age": {"category": {"index": {"Y25-29": 0, "Y30-34": 1}}}}})
    assert eurostat_overqual.parse_employed(table({"0": 1.5, "1": 2.0, "2": 3.0})) == {("DE", 2019): 3500.0}
    assert eurostat_overqual.parse_rate(table({"0": 17.9}))[("DE", 2019)] == (17.9, True)


# --- job mappings ---------------------------------------------------------------------------------------

def test_graduate_job_line():
    assert step2.us_graduate_job(1021) is True      # software developer
    assert step2.us_graduate_job(2545) is False     # teaching assistant
    assert step2.us_graduate_job(4720) is False     # cashier
    assert step2.us_graduate_job(9030) is True      # aircraft pilot
    assert step2.us_graduate_job(9830) is None      # military
    assert step2.ca_graduate_job(16) and not step2.ca_graduate_job(36)   # nursing; general trades
    assert step2.isco_graduate_job(3) is True and step2.isco_graduate_job(4) is False
    assert step2.isco_graduate_job(0) is None
    assert step2.split({("25-34", 1): 6, ("25-34", 5): 4, ("other", 5): 10, ("25-34", 0): 99},
                       step2.isco_graduate_job, "25-34") == (4, 10)


# --- the publishers' own figures -------------------------------------------------------------------------

def test_japan_total_matches_statistics_bureau(cache):
    # Statistics Bureau, 2022 survey summary, table 1: persons engaged in work 6706.0 (2022) and 6621.3 (2017),
    # in ten thousands. https://www.stat.go.jp/data/shugyou/2022/pdf/kyouyaku.pdf
    tables = estat_jp.fetch(cache)
    assert tables[2022][("total", "0", "total")] == pytest.approx(67_060_000, abs=1_000)
    assert tables[2017][("total", "0", "total")] == pytest.approx(66_213_000, abs=1_000)


def test_canada_degree_holders_match_statcan_table(cache):
    # Statistics Canada table 14-10-0020-01, Canada, employment, university degree, 15 years and over (thousands):
    # 2019 6,049.6; 2025 7,940.5. https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410002001
    for year, published in ((2019, 6_049_600), (2025, 7_940_500)):
        data = (FIXTURES / lfs_ca.name(year)).read_bytes()
        assert sum(lfs_ca.parse(data, year).values()) == pytest.approx(published, rel=0.002)


def test_us_young_degree_holders_match_ilostat(cache):
    # ILOSTAT EMP_TEMP_SEX_AGE_EDU_NB_A, USA, ages 25-34, advanced education (thousands):
    # 2019 19,297.09; 2025 20,445.798. https://ilostat.ilo.org/data/
    counts = cps.fetch(cache)
    for year, published in ((2019, 19_297_090), (2025, 20_445_798)):
        total = step2.split(counts[year], step2.us_graduate_job, "25-34")[1]
        assert total == pytest.approx(published, rel=0.003)


def test_us_job_line_is_close_to_the_ilo_mapping(cache, rows):
    # The ILO maps the same survey to ISCO-08 itself (all ages). This project's split of Census codes,
    # applied to all ages, stays within 1.5 per 100 of it in every year.
    for year, counts in cps.fetch(cache).items():
        other, total = step2.split(counts, step2.us_graduate_job)
        assert 100 * other / total == pytest.approx(
            value(rows, "grads_all_ages_in_nongrad_jobs_per_100", "USA", year), abs=1.5), year


def test_brazil_higher_education_workers_match_sidra(cache):
    # IBGE SIDRA table 4095, occupied, completed higher education (thousands), quarters of 2019:
    # 18,496 18,691 18,835 19,145. https://sidra.ibge.gov.br/tabela/4095 (the annual first visit is a
    # different sample from the quarters, so within 1%)
    data = (FIXTURES / "PNADC_2019_visita1_20250822.zip").read_bytes()
    layout = pnadc.parse_layout((FIXTURES / "input_PNADC_2019_visita1_20230811.txt").read_text("latin-1"))
    total = sum(pnadc.parse(data, layout, 2019).values())
    assert total == pytest.approx((18_496 + 18_691 + 18_835 + 19_145) / 4 * 1000, rel=0.01)


# --- the comparable table ---------------------------------------------------------------------------------

def test_table_shape_and_one_source_per_series(rows):
    assert list(rows[0]) == COLUMNS
    sources = {}
    for r in rows:
        sources.setdefault((r["measure"], r["iso3"]), set()).add(r["source_id"])
    assert all(len(s) == 1 for s in sources.values()), sources


def test_reference_measure_coverage_and_flags(rows):
    got = {}
    for r in rows:
        if r["measure"] == "grads_in_nongrad_jobs_per_100":
            got.setdefault((r["iso3"], r["comparable"]), []).append(int(r["year"]))
    assert {k for k in got} >= {("USA", "1"), ("CAN", "0"), ("DEU", "1"), ("FRA", "1"), ("ITA", "1"),
                                ("GBR", "1"), ("BRA", "1"), ("CHE", "1"), ("JPN", "0"),
                                *((iso, "1") for iso in NEW)}  # no route for China or India
    assert all(2019 in years for k, years in got.items() if k[0] != "JPN")
    assert max(got[("GBR", "1")]) == 2019


def test_head_counts_and_rates_are_plausible(rows):
    for r in rows:
        v = float(r["value"])
        if r["unit"] == "per_100":
            assert 0 <= v <= 100, r
        elif r["iso3"] != "CAN":
            assert v > (20_000 if r["iso3"] in {"CHE"} | NEW else 100_000), r  # small countries
    assert value(rows, "grads_in_nongrad_jobs_people", "USA", 2019) == pytest.approx(5_600_000, rel=0.05)


def test_national_series_are_never_marked_comparable(rows):
    national = [r for r in rows if r["measure"] == "grads_in_nongrad_jobs_national_per_100"]
    assert {r["iso3"] for r in national} == {"USA", "CAN", "GBR"}
    assert all(r["comparable"] == "0" for r in national)


def test_us_code_change_is_flagged(rows):
    flagged = {int(r["year"]) for r in rows
               if r["iso3"] == "USA" and r["measure"] == "grads_in_nongrad_jobs_per_100" and r["break_in_series"] == "1"}
    assert flagged == {2020}

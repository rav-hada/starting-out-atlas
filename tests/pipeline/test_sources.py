"""Each source parser, on the saved fixtures and on small hand-made inputs."""
import io
import json
import zipfile

import pytest

from pipeline import cache
from pipeline.cache import Cache, MissingRaw
from pipeline.sources import bls, census, eurostat, ibge_ipca, ilostat, mortgage_rates, national_cpi, nyfed, statcan, worldbank

from .conftest import FIXTURES


def read(name):
    return (FIXTURES / name).read_text()


def test_worldbank_parse_skips_missing_values():
    d = worldbank.parse(read("wb_SL.UEM.1524.ZS.json"))
    assert ("USA", 2010) in d and 15 < d[("USA", 2010)] < 20
    assert all(v is not None for v in d.values())


def test_worldbank_parse_empty_page():
    assert worldbank.parse(json.dumps([{"page": 1, "total": 0}, None])) == {}


def test_ilostat_keeps_one_survey_per_country():
    rows = [
        {"ref_area": "USA", "source": "A", "time": "2019", "classif1": "X", "classif2": "", "obs_value": "1"},
        {"ref_area": "USA", "source": "A", "time": "2020", "classif1": "X", "classif2": "", "obs_value": "2",
         "obs_status": "B"},
        {"ref_area": "USA", "source": "B", "time": "2019", "classif1": "X", "classif2": "", "obs_value": "9"},
        {"ref_area": "USA", "source": "A", "time": "2021", "classif1": "X", "classif2": "", "obs_value": ""},
    ]
    values, chosen, breaks = ilostat.series(rows)
    assert chosen["USA"] == "A" and breaks == {("USA", 2020)}
    assert values == {("USA", 2019, "X", ""): 1.0, ("USA", 2020, "X", ""): 2.0}


def test_ilostat_duration_fixture():
    values, chosen, breaks = ilostat.series(ilostat.parse(read("ilo_UNE_TUNE_SEX_AGE_DUR_NB_A.csv")),
                                    {"AGE_YTHADULT_Y15-24"}, {"DUR_AGGREGATE_MGE12"})
    assert chosen["USA"] == "BA:453"
    assert values[("USA", 2019, "AGE_YTHADULT_Y15-24", "DUR_AGGREGATE_MGE12")] == pytest.approx(140.095)
    assert ("USA", 2025) in breaks and ("USA", 2019) not in breaks  # CPS method change flagged by ILO


def test_eurostat_decode_jsonstat():
    doc = {"id": ["geo", "time"], "size": [2, 2], "value": {"0": 1.5, "3": 4.0}, "status": {"3": "b"},
           "dimension": {"geo": {"category": {"index": {"DE": 0, "FR": 1}}},
                         "time": {"category": {"index": {"2019": 0, "2020": 1}}}}}
    assert eurostat.decode(json.dumps(doc)) == [{"geo": "DE", "time": "2019", "value": 1.5, "status": ""},
                                                {"geo": "FR", "time": "2020", "value": 4.0, "status": "b"}]


def test_eurostat_lvps08_and_population():
    share = eurostat.parse_lvps08(read("eurostat_ilc_lvps08.json"))
    assert share[("IT", 2019, "Y25-34")][0] == pytest.approx(53.1)
    assert any(brk for _, brk in share.values())  # Eurostat flags breaks in series
    pop = eurostat.parse_population(read("eurostat_demo_pjangroup.json"))
    assert 5e6 < pop[("IT", 2019)] < 8e6


def test_census_ad1_keeps_revised_row_and_both_age_groups():
    rows = census.parse((FIXTURES / "census_ad1.xls").read_bytes())
    by = {(r["year"], r["age"]): r for r in rows}
    assert by[(2026, "25-34")]["men_at_home"] == 4644 and by[(2026, "25-34")]["women_at_home"] == 3601
    assert by[(2021, "18-24")]["note"] == "r" and by[(2021, "18-24")]["men_at_home"] == 8818
    assert {r["age"] for r in rows} == {"18-24", "25-34"}


def test_census_rejects_other_files():
    with pytest.raises(Exception):
        census.parse(b"not an excel file")


def test_nyfed_parse_and_layout_check():
    rows = nyfed.parse("underemployment", read("nyfed_college_labor_underemployment.csv"))
    assert rows[0]["date"] == "1990-01-01" and rows[0]["recent_grad_underemployed_pct"] == pytest.approx(42.918)
    with pytest.raises(ValueError, match="layout changed"):
        nyfed.parse("wages", "Date,Something else\n1/1/2020,1\n")


def test_bls_prefers_annual_average_and_skips_part_years():
    def doc(points):
        return json.dumps({"status": "REQUEST_SUCCEEDED", "Results": {"series": [{"data": points}]}})
    full = [{"year": "2020", "period": f"M{m:02d}", "value": "100"} for m in range(1, 13)]
    part = [{"year": "2021", "period": "M01", "value": "200"}]
    annual = [{"year": "2022", "period": "M13", "value": "300.5"}, {"year": "2022", "period": "M10", "value": "-"}]
    assert bls.parse([doc(full + part + annual)]) == {2020: 100.0, 2022: 300.5}
    assert 320 < bls.parse([read("bls_cpi_2017_2026.json")])[2025] < 325


def test_statcan_tables():
    living = {(r["year"], r["age"]): r for r in statcan.parse_living(read("statcan_98100134.json"))}
    assert living[(2021, "25-34")]["child_in_census_family"] == 987655
    over = statcan.parse_overqualification(read("statcan_98100650.json"))
    assert {r["year"] for r in over} == {2011, 2016, 2021}
    rent = statcan.parse_rent(read("statcan_46100092.json"))
    assert rent[0]["date"] == "2019-01" and {r["measure"] for r in rent} == {"asking", "paid"}
    assert statcan.coord(1, 2) == "1.2.0.0.0.0.0.0.0.0"


def test_cache_offline_never_downloads(tmp_path, monkeypatch):
    monkeypatch.setattr(cache, "open_url", lambda *a, **k: pytest.fail("network used offline"))
    with pytest.raises(MissingRaw):
        Cache(tmp_path, offline=True).get("https://example.org", "x.json")
    (tmp_path / "x.json").write_text("{}")
    assert Cache(tmp_path, offline=True).text("https://example.org", "x.json") == "{}"


def test_cache_saves_only_on_commit(tmp_path, monkeypatch):
    class Reply:
        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        body = b"rate limited"

        def read(self, n=-1):
            body, self.body = self.body, b""
            return body
    monkeypatch.setattr(cache, "open_url", lambda *a, **k: Reply())
    (tmp_path / "x.txt").write_text("good")
    c = Cache(tmp_path)
    assert c.get("https://example.org", "x.txt") == b"rate limited"
    assert (tmp_path / "x.txt").read_text() == "good"  # a failed build leaves the good copy
    c.commit()
    assert (tmp_path / "x.txt").read_text() == "rate limited"


def test_cache_falls_back_to_saved_copy(tmp_path, monkeypatch):
    def boom(*a, **k):
        raise OSError("no network")
    monkeypatch.setattr(cache, "open_url", boom)
    (tmp_path / "x.json").write_text("old")
    c = Cache(tmp_path)
    c.retry_waits = (0, 0)
    assert c.text("https://example.org", "x.json") == "old" and c.stale == ["x.json"]
    with pytest.raises(Exception):
        c.get("https://example.org", "never.json")


def test_eurostat_ses_keeps_euro_values_only():
    ses = eurostat.parse_ses({w: read(f"eurostat_ses{w}.json") for w in eurostat.SES_WAVES})
    assert ses[("DE", 2018, "TOTAL")] > ses[("DE", 2018, "Y_LT30")] > 0


def test_cache_rejects_a_non_data_reply_and_keeps_the_saved_copy(tmp_path, monkeypatch):
    class Reply:
        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def read(self, n=-1):
            body, self.body = self.body, b""
            return body

        body = b'{"status": "REQUEST_NOT_PROCESSED", "message": ["daily threshold reached"]}'
    monkeypatch.setattr(cache, "open_url", lambda *a, **k: Reply())
    (tmp_path / "bls.json").write_text("saved")
    c = Cache(tmp_path)
    assert c.text("https://example.org", "bls.json", check=lambda b: bls.parse([b.decode()])) == "saved"
    assert c.stale == ["bls.json"] and not c.pending


def test_ons_young_adults_workbook_is_found_on_the_dataset_page():
    from pipeline.sources import ons_families
    page = (FIXTURES / "ons_young_adults_page.html").read_text()
    url = ons_families.latest_url(page)
    assert url.startswith("https://www.ons.gov.uk/file?uri=") and url.endswith(".xlsx")


def test_archive_refuses_a_web_page_in_place_of_a_data_file():
    from pipeline.sources.archive import looks_like
    good = io.BytesIO()
    with zipfile.ZipFile(good, "w") as z:
        z.writestr("a.csv", "1")
    looks_like("x.zip", good.getvalue())
    looks_like("x.txt", b"V2007 1 4")
    for name, body in (("x.zip", b"<html>down</html>"), ("x.txt", b"<!DOCTYPE html><html>")):
        with pytest.raises(ValueError):
            looks_like(name, body)


def test_austria_cpi_parser_and_extension():
    text = (FIXTURES / "statat_vpi25.csv").read_text(encoding="utf-8-sig")
    change = national_cpi.parse_at(text)
    assert min(change) == "2026-01" and all(len(month) == 7 for month in change)
    assert change["2026-01"] == pytest.approx(100.6 / 98.6)
    with pytest.raises(ValueError, match="Statistics Austria"):
        national_cpi.parse_at(text.replace("VPICOICOP18-0;", "SOMETHING-ELSE;"))
    oecd = {"2025-01": 130.0, "2025-02": 131.0, "2025-12": 133.0}
    out = national_cpi.extend(oecd, {"2025-12": 9.0, "2026-01": 1.02, "2026-02": 1.03, "2026-03": 1.04})
    assert out == {**oecd, "2026-01": pytest.approx(132.6), "2026-02": pytest.approx(134.93)}


def test_brazil_ipca_chain_and_loan_rate_caveat():
    assert list(ibge_ipca.chain([("2019-12", 1.0), ("2020-01", 1.0)])) == ["2019-12", "2020-01"]
    with pytest.raises(ValueError, match="gap"):
        ibge_ipca.chain([("2019-12", 1.0), ("2020-02", 1.0)])
    with pytest.raises(ValueError, match="repeat"):
        ibge_ipca.chain([("2020-01", 1.0), ("2020-01", 1.0)])
    assert "without the inflation or reference-rate adjustment" in mortgage_rates.SERIES["BRA"][1]


def test_cache_retries_502_skips_404_and_falls_back_to_saved_copy(tmp_path, monkeypatch):
    import urllib.error

    calls = []

    class Reply(io.BytesIO):
        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

    def flaky(*a, **k):
        calls.append(1)
        if len(calls) < 3:
            raise urllib.error.HTTPError("https://example.org", 502, "Bad Gateway", {}, None)
        return Reply(b"data")

    monkeypatch.setattr(cache, "open_url", flaky)
    c = Cache(tmp_path)
    c.retry_waits = (0, 0)
    assert c.get("https://example.org", "x.txt") == b"data" and len(calls) == 3

    monkeypatch.setattr(cache, "open_url", lambda *a, **k: (_ for _ in ()).throw(
        urllib.error.HTTPError("https://example.org", 404, "Not Found", {}, None)))
    with pytest.raises(Exception):
        c.get("https://example.org", "gone.json")

    monkeypatch.setattr(cache, "open_url", lambda *a, **k: (_ for _ in ()).throw(
        urllib.error.HTTPError("https://example.org", 502, "Bad Gateway", {}, None)))
    (tmp_path / "wb.json").write_text("saved")
    c2 = Cache(tmp_path)
    c2.retry_waits = (0, 0)
    assert c2.text("https://example.org", "wb.json") == "saved"
    assert c2.stale == ["wb.json"] and c2.warnings and c2.warnings[0]["fallback"] == "data/raw"

"""Young adults' pay by country, on real extracts of each source (December 2026), and the pay adapters."""
import json

import pytest

from pipeline.adapters import pay, run
from pipeline.cache import Cache
from pipeline.sources import youth_pay

from .conftest import FIXTURES

PAY = FIXTURES.parent / "v2" / "pay"


def read(name):
    return (PAY / name).read_text()


def by_year(rows, age):
    return {r["year"]: r["value"] for r in rows if r["age"] == age}


def test_usa_annual_averages_only():
    got = by_year(youth_pay.parse_bls(read("bls_25_34.json")), "25-34")
    assert min(got) == 2019 and got[2019] == 846 and got[2025] == 1143


def test_germany_two_age_bands_from_the_dated_columns():
    rows = youth_pay.parse_ba([{int(k): v for k, v in r.items()} for r in json.loads(read("ba_sheet_3_2.json"))])
    assert by_year(rows, "under 25")[2019] == 2493.8 and by_year(rows, "25-54")[2025] == 4285.6
    assert min(r["year"] for r in rows) == 2019


def test_switzerland_is_every_second_year():
    assert by_year(youth_pay.parse_bfs(read("bfs_under30.json")), "under 30") == {
        2018: 5158, 2020: 5253, 2022: 5399, 2024: 5570}


def test_netherlands_sweden_spain():
    nld = youth_pay.parse_cbs(read("cbs_25_35.json"), read("cbs_84494_periods.json"))
    assert by_year(nld, "25-34")[2019] == 31500
    assert {r["year"] for r in nld if r["statistic"] == "median, provisional"} == {2024}
    swe = by_year(youth_pay.parse_scb([read("scb_4a.json"), read("scb_4an.json")]), "25-34")
    assert sorted(swe) == list(range(2019, 2026)) and swe[2025] == 38700
    assert by_year(youth_pay.parse_ine(read("ine_eaes1588.json")), "25-34")[2024] == 25103.3


def test_sweden_refuses_a_broken_table_join():
    old, new = read("scb_4a.json"), read("scb_4an.json")

    def without(text: str, year: str) -> str:
        reply = json.loads(text)
        reply["data"] = [d for d in reply["data"] if d["key"][-1] != year]
        return json.dumps(reply)

    for texts in ([old, '{"data": []}'], ['{"data": []}', new], [without(old, "2019"), new],
                  [without(old, "2021"), new], [old, old, new]):
        with pytest.raises(ValueError, match="SCB"):
            youth_pay.parse_scb(texts)


def test_spain_series_that_changed_is_refused():
    changed = json.loads(read("ine_eaes1588.json")) | {"Nombre": "Females. From 25 to 34 years."}
    with pytest.raises(ValueError, match="EAES1588"):
        youth_pay.parse_ine(json.dumps(changed))


def test_japan_weights_the_two_age_bands_and_adds_bonuses():
    years = {int(y): t for y, t in json.loads(read("bsws_2019_2025.json")).items()}
    got = by_year(youth_pay.parse_japan(years), "25-34")
    assert got[2019] == pytest.approx(4275827.0, abs=1) and got[2025] == pytest.approx(4765002.9, abs=1)


def test_home_pay_is_a_years_pay():
    rows = [{"iso3": "USA", "year": 2019, "age": "25-34", "value": 846.0, "unit": "usd_per_week",
             "statistic": "median", "source_id": "bls_cps_earnings"}]
    got = pay.HOME_PAY.check(pay.as_home_pay(rows, "bls_cps_earnings"), "t")
    assert got[0]["value"] == 846 * 52 and got[0]["unit"] == "usd_per_year" and got[0]["city"] == ""


def test_adapters_run_from_saved_files(tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    (raw / "scb_LonYrkeAlder4A.json").write_text(read("scb_4a.json"))
    (raw / "scb_LonYrkeAlder4AN.json").write_text(read("scb_4an.json"))
    mine = [a for a in pay.ADAPTERS if a.id.startswith("scb_salary")]
    tables = run(mine, Cache(raw, offline=True), tmp_path / "last")
    assert len(tables["youth_pay_annual"]) == len(tables["home_pay"]) == 7
    assert tables["home_pay"][0]["value"] == 31600 * 12


def test_every_adapter_has_its_own_id_and_a_credited_source():
    ids = [a.id for a in pay.ADAPTERS]
    assert len(ids) == len(set(ids))
    assert all(s["id"] and s["url"].startswith("https://") for a in pay.ADAPTERS for s in a.sources)


@pytest.mark.parametrize("key, version", [(None, "v1"), ("secret-key", "v2")])
def test_usa_pay_uses_the_bls_key_when_there_is_one(monkeypatch, key, version):
    monkeypatch.delenv("BLS_API_KEY", raising=False)
    if key:
        monkeypatch.setenv("BLS_API_KEY", key)
    asked = []

    class Recorder:
        def text(self, url, name, post_json=None, check=None):
            asked.append((url, post_json))
            return read("bls_25_34.json")

    youth_pay.fetch_usa(Recorder())
    url, body = asked[0]
    assert f"/{version}/" in url and body.get("registrationkey") == key


def test_usa_pay_refusal_never_prints_the_key(monkeypatch):
    monkeypatch.setenv("BLS_API_KEY", "secret-key")
    with pytest.raises(ValueError) as refused:
        youth_pay.parse_bls('{"status": "REQUEST_NOT_PROCESSED", "message": ["bad key secret-key"]}')
    assert "secret-key" not in str(refused.value)

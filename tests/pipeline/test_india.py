from pathlib import Path

import pytest

from pipeline.adapters import india, manifest, run
from pipeline.cache import Cache
from pipeline.sources import home_prices, india_property, mospi_cpi

FIX = Path(__file__).parent / "fixtures" / "v2" / "india"
RAW = Path(__file__).parent / "fixtures" / "raw"


def build(tmp_path):
    return run(india.ADAPTERS, Cache(FIX, offline=True), tmp_path)


@pytest.mark.parametrize("value", [None, "", "0", "off"])
def test_switched_off_there_is_no_residex_row_anywhere(monkeypatch, tmp_path, value):
    if value is None:
        monkeypatch.delenv("ENABLE_NHB_RESIDEX", raising=False)
    else:
        monkeypatch.setenv("ENABLE_NHB_RESIDEX", value)
    # rows left over from a build with the switch on must leave too
    (tmp_path / "home_prices.csv").write_text("iso3,city,state,date,value,unit,avg_size_sqm,sales,source_id,estimate\n"
                                              "IND,Delhi,DL,2026-Q2,9000,inr_per_sqft_carpet,,,nhb_residex,0\n")
    tables = build(tmp_path)
    assert not tables.get("home_prices")
    assert not any(str(r.get("source_id", "")).startswith("nhb_") for rows in tables.values() for r in rows)
    assert len(tables["home_cities"]) == 50
    entry = next(e for e in manifest(india.ADAPTERS, tables)["adapters"] if e["id"] == "nhb_residex")
    assert not entry["enabled"] and entry["rows"] == 0


def test_switched_on_the_current_series_appears_and_the_unlinked_2019_never(monkeypatch, tmp_path):
    monkeypatch.setenv("ENABLE_NHB_RESIDEX", "1")
    rows = build(tmp_path)["home_prices"]
    assert len({r["city"] for r in rows}) == 50
    assert {r["source_id"] for r in rows} == {"nhb_residex"}
    assert min(r["date"] for r in rows) == "2025-Q2"
    assert not any(r["date"].startswith("2019") for r in rows)
    assert {r["city"] for r in rows} <= {c["city"] for c in india_property.cities()}
    at = {(r["city"], r["date"]): (r["value"], r["source_id"], r["state"]) for r in rows}
    assert at["Mumbai", "2026-Q3"] == (29527, "nhb_residex", "MH")
    with pytest.raises(ValueError, match="No Record Found"):
        home_prices.parse_residex(b'{"status":"Error","message":"No Record Found!"}')


def test_every_city_has_a_stamp_duty_and_a_registration_entry(tmp_path):
    tables = build(tmp_path)
    have = {(r["state"], r["kind"]) for r in tables["india_stamp_duty"] if r["over"] == 0}
    for city in tables["home_cities"]:
        assert {(city["state"], k) for k in india_property.KINDS} <= have, city
    for r in india_property.stamp_duty():
        assert r["url"].startswith("https://")


def test_the_new_price_index_all_items_from_2019_and_rents_only_from_2025():
    cache = Cache(FIX, offline=True)
    general = mospi_cpi.fetch_all_items(cache)
    assert {2019, 2025} <= set(general)
    assert general[2025] / general[2019] == pytest.approx(1.355, abs=0.001)
    rent = mospi_cpi.fetch_rent_2024(cache)
    assert min(rent) == 2025  # no linked rent series before it
    old = mospi_cpi.fetch(Cache(RAW, offline=True))
    assert {2019, 2025} <= set(old)


def test_a_duty_row_without_a_quote_must_say_it_is_an_estimate(tmp_path):
    path = tmp_path / "duty.json"
    path.write_text('[{"state":"DL","kind":"stamp_duty","over":0,"rate_pct":6,"cap_inr":null,"period":"2026",'
                    '"source_name":"x","url":"https://x","quote":"","checked":"2026-12-25"}]')
    with pytest.raises(ValueError, match="estimate"):
        india_property.stamp_duty(path)


def test_an_empty_reply_for_a_published_year_never_replaces_the_saved_copy(monkeypatch, tmp_path):
    saved = {p.name: p.read_bytes() for p in RAW.glob("mospi_cpi_housing_2025_p*.json")}
    for name, body in saved.items():
        (tmp_path / name).write_bytes(body)

    def download(self, req, dest, name):
        self._make_staging(dest.parent)
        dest.write_bytes(b'{"data":[],"msg":"No Data Found","statusCode":true}')
        return {}

    monkeypatch.setattr(Cache, "_download", download)
    cache = Cache(tmp_path)
    assert len(mospi_cpi.urban_housing_months(mospi_cpi.fetch_year(cache, 2025), 2025)) == 12
    cache.commit()
    assert all((tmp_path / name).read_bytes() == body for name, body in saved.items()) and cache.stale

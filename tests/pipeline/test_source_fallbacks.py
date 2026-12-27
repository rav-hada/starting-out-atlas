"""Every "Can I buy?" source falls back on its own, the schedule covers every source, and writes are atomic."""
import json

import pytest

from pipeline import adapters, build, config, home, refresh
from pipeline.adapters import catalogue
from pipeline.cache import Cache
from pipeline.config import ROOT
from pipeline.fallback import read_csv

from .conftest import FIXTURES

# function that fetches -> (source name it fails under, clean table, country that keeps its last-good rows)
FETCHES = {
    "home_rates.fetch_de": ("ecb_mir", "home_rates", "DEU"),
    "mortgage_rates.fetch": ("fhfa_nmdb", "home_rates", "USA"),
    "home_rates.fetch_ch": ("snb_rates", "home_rates", "CHE"),
    "home_rates.fetch_in": ("rbi_walr", "home_rates", "IND"),
    "home_rates.fetch_gb": ("boe_rates", "home_rates", "GBR"),
    "home_rates.fetch_ca": ("boc_rates", "home_rates", "CAN"),
    "home_prices.fetch_ch": ("swiss_prices", "home_prices", "CHE"),
    "census_homes.fetch_prices": ("census_acs_homes", "home_prices", "USA"),
    "german_boards.fetch": ("german_boards", "home_prices", "DEU"),
    "home_prices.fetch_berlin": ("berlin_gaa", "home_prices", "DEU"),
    "census_homes.fetch_pay": ("census_acs_homes", "home_pay", "USA"),
    "census_homes.fetch_rents": ("census_acs_homes", "home_rents", "USA"),
    "deutschlandatlas.fetch": ("deutschlandatlas_rents", "home_rents", "DEU"),
    "home_rents.fetch_ch": ("bfs_rents", "home_rents", "CHE"),
    "uk_home.fetch_prices": ("uk_hpi_ftb", "home_prices", "GBR"),
    "uk_rents_like.fetch": ("ons_pipr", "home_rents", "GBR"),
    "uk_home.fetch_taxes": ("uk_taxes", "home_tax_bands", "GBR"),
    "take_home.de_rows": ("de_tax_law_2026", "home_take_home", "DEU"),
    "savings_returns.fetch_deposits": ("ecb_deposit_rates", "savings_returns", "DEU"),
    "india_property.cities": ("india_cities", "home_cities", "IND"),
    "india_property.stamp_duty": ("india_stamp_duty", "india_stamp_duty", "IND"),
    "census_homes.fetch": ("census_acs_homes", "home_us_costs", "USA"),
    "geonames.fetch": ("geonames", "home_places", "CHE"),
}


def _boom(*a, **k):
    raise OSError("the office answered with a holiday news page")


def _adapters_for(table: str, iso: str):
    """Adapters that write `table` for `iso`, plus any tables they depend on."""
    picked = [a for a in catalogue.ADAPTERS if a.table.name == table and iso in a.countries]
    needed = {n for a in picked for n in a.needs}
    while needed:
        more = [a for a in catalogue.ADAPTERS if a.table.name in needed and a not in picked]
        picked.extend(more)
        needed = {n for a in more for n in a.needs} - {a.table.name for a in picked}
    return picked


@pytest.mark.parametrize("fetch", FETCHES)
def test_one_failing_source_keeps_its_last_good_rows_and_is_named(built, monkeypatch, capsys, fetch):
    source, table, iso = FETCHES[fetch]
    last_good = built[0]  # tables made from the same saved downloads, so live figures moving changes nothing here
    monkeypatch.setattr(f"pipeline.sources.{fetch}", _boom)
    cache = Cache(FIXTURES, offline=True)
    out = adapters.run(_adapters_for(table, iso), cache, last_good)
    kept = [r for r in read_csv(last_good / f"{table}.csv") if r["iso3"] == iso]
    assert kept and [{k: str("" if v is None else v) for k, v in r.items()} for r in out[table] if r["iso3"] == iso] == kept
    log = capsys.readouterr().err + "warning: " + json.dumps({"fallback_warnings": cache.warnings}) + "\n"
    named = refresh.fallbacks(log)
    assert source in named and f"{table} {iso}" in named, named


def test_every_source_of_can_i_buy_is_declared_by_an_adapter():
    declared = {s["id"] for a in catalogue.ADAPTERS for s in a.sources}
    missing = {s["id"] for s in home.SOURCES} - declared
    assert not missing, missing


def test_a_changed_ilostat_layout_falls_back_instead_of_stopping_the_build(built, monkeypatch):
    monkeypatch.setattr("pipeline.sources.ilostat.series", _boom)
    cache = Cache(FIXTURES, offline=True)
    tables = build.clean_tables(build.fetch_all(cache), built[0], built[0])
    assert tables["jobless"] == read_csv(built[0] / "jobless.csv")


def test_failed_worldbank_reuses_last_good_clean_table_and_missing_raises(built, tmp_path, monkeypatch):
    monkeypatch.setattr("pipeline.sources.worldbank.fetch", _boom)
    cache = Cache(FIXTURES, offline=True)
    fetched = build.fetch_all(cache)
    assert fetched["youth_rate"] is None
    tables = build.clean_tables(fetched, built[0], built[0])
    assert tables["jobless"] and tables["cpi"] and tables["rent"]
    assert tables["jobless"][0].keys() == read_csv(built[0] / "jobless.csv")[0].keys()
    empty = tmp_path / "empty"
    empty.mkdir()
    with pytest.raises(RuntimeError, match="no last-good"):
        build.clean_tables(fetched, empty, empty)


def test_failed_harmonise_reuses_last_good_comparable_table(built, monkeypatch):
    monkeypatch.setattr("pipeline.harmonise.step3_paid.build", _boom)
    cache = Cache(FIXTURES, offline=True)
    out = build.comparable_tables(cache, built[0], only=("step3_paid",))
    assert out["comparable_step3_paid"]
    assert cache.warnings and cache.warnings[0]["fallback"] == "data/clean"
    assert cache.warnings[0]["tables"] == ["comparable_step3_paid"]


# Read only inside one step table and not listed in data/refresh_schedule.json by their own id. Add none.
UNSCHEDULED = {"census_cps", "dfe_glms", "destatis_earnings", "estat_bsws", "estat_census", "estat_jp", "eurostat_oq",
               "ibge_census", "ibge_pnadc", "statcan_lfs"}


def test_the_schedule_covers_every_source_of_the_pipeline():
    schedule = json.loads((ROOT / "data" / "refresh_schedule.json").read_text())
    covered = {i for s in schedule["sources"] for i in [s["id"], *s.get("covers", [])]}
    wanted = ({s["id"] for s in home.SOURCES} | {i.source for i in catalogue.INPUTS}
              | {a.id.split(":")[0] for a in catalogue.ADAPTERS})
    assert wanted - covered <= UNSCHEDULED


def test_a_source_that_is_not_automatic_says_what_a_person_must_do():
    schedule = json.loads((ROOT / "data" / "refresh_schedule.json").read_text())
    for s in schedule["sources"]:
        if s["fetch"].startswith("manual"):
            assert s.get("hand"), s["id"]


def test_a_write_that_fails_leaves_the_old_file_whole(tmp_path, monkeypatch):
    target = tmp_path / "a.json"
    target.write_text("old")

    def boom(*a):
        raise OSError("disk full")
    monkeypatch.setattr(config.os, "replace", boom)
    with pytest.raises(OSError):
        build.write_csv(target, [{"a": 1}])
    assert target.read_text() == "old" and list(tmp_path.iterdir()) == [target]

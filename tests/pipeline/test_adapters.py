"""The adapter contract: switches, fallback, checks, stable bytes, the manifest and --verify."""
import datetime as dt
import shutil

import pytest

from pipeline import adapters, build
from pipeline.adapters import Adapter, ContractError, Input, Switch, Table, catalogue
from pipeline.cache import Cache
from pipeline.fallback import read_csv

from .conftest import BUILT

TABLE = Table("prices", ("iso3", "city", "date", "value", "source_id"), ("iso3", "city", "date"),
              ranges={"value": (1, 1000)})


def _rows(source, iso="DEU", values=(90.0, 100.5)):
    return [{"iso3": iso, "city": "Nan", "date": f"202{n}", "value": v, "source_id": source}
            for n, v in enumerate(values)]


def _adapter(id, rows=None, iso="DEU", **kw):
    def fetch(cache, done):
        if isinstance(rows, Exception):
            raise rows
        return _rows(id, iso) if rows is None else rows
    return Adapter(id, kw.pop("table", TABLE), (iso,), ({"id": id, "name": id, "url": ""},), fetch, **kw)


def _run(tmp_path, *declared):
    return adapters.run(declared, Cache(tmp_path, offline=True), tmp_path)


def test_a_switched_off_adapter_adds_nothing_and_its_old_rows_leave(tmp_path, monkeypatch):
    build.write_csv(tmp_path / "prices.csv", _rows("a") + _rows("b"))
    switch = Switch("TEST_SWITCH", True, "a test")
    monkeypatch.setenv("TEST_SWITCH", "0")
    out = _run(tmp_path, _adapter("a", switch=switch), _adapter("b"))
    assert {r["source_id"] for r in out["prices"]} == {"b"}
    assert _run(tmp_path, _adapter("a", switch=switch))["prices"] == []  # the build then removes the file


def test_a_failed_adapter_keeps_only_its_own_last_good_rows(tmp_path):
    build.write_csv(tmp_path / "prices.csv", _rows("a", values=(1.0, 2.0)) + _rows("b", "CHE", (3.0, 4.0)))
    cache = Cache(tmp_path, offline=True)
    out = adapters.run([_adapter("a", OSError("down")), _adapter("b", iso="CHE")], cache, tmp_path)["prices"]
    assert [str(r["value"]) for r in out if r["source_id"] == "a"] == ["1.0", "2.0"]  # last good, not b's
    assert [str(r["value"]) for r in out if r["source_id"] == "b"] == ["90.0", "100.5"]  # fresh, not last good
    assert [w["source"] for w in cache.warnings] == ["a"]


def test_an_optional_adapter_may_be_missing_and_any_other_stops_the_build(tmp_path):
    down = OSError("down")
    assert _run(tmp_path, _adapter("a", down, optional=True), _adapter("b"))["prices"] == adapters.ordered(TABLE, _rows("b"))
    with pytest.raises(RuntimeError, match="no last good"):
        _run(tmp_path, _adapter("a", down))


@pytest.mark.parametrize("rows, why", [
    (_rows("a") + _rows("a"), "two rows"),
    (_rows("a", values=(5000.0,)), "outside"),
    (_rows("a", values=(float("nan"),)), "outside"),
    (_rows("other"), "outside its declared"),
    ([], "no rows"),
])
def test_a_reply_that_breaks_the_contract_is_rejected(tmp_path, rows, why):
    cache = Cache(tmp_path, offline=True)
    adapters.run([_adapter("a", rows, optional=True)], cache, tmp_path)
    assert why in cache.warnings[0]["reason"]


def test_two_adapters_may_not_claim_one_row(tmp_path):
    a = _adapter("a")
    with pytest.raises(ContractError, match="two rows"):
        _run(tmp_path, a, Adapter("a2", TABLE, a.countries, a.sources, a.fetch))


def test_the_order_of_adapters_does_not_change_the_rows(tmp_path):
    a, b = _adapter("a"), _adapter("b", iso="CHE")
    assert _run(tmp_path, a, b) == _run(tmp_path, b, a)


def test_fresh_rows_and_rows_read_from_the_csv_have_one_digest_and_one_order(tmp_path):
    fresh = _rows("a", values=(None, 2.0, 100, 99.5))
    build.write_csv(tmp_path / "prices.csv", adapters.ordered(TABLE, fresh))
    saved = read_csv(tmp_path / "prices.csv")
    assert adapters.digest(saved) == adapters.digest(adapters.ordered(TABLE, fresh))
    by_value = Table("t", ("value",), ("value",), period="")
    assert [str(r["value"] or "") for r in adapters.ordered(by_value, fresh)] == ["2.0", "99.5", "100", ""]


def test_an_adapter_runs_after_the_table_it_needs(tmp_path):
    other = Table("places", ("iso3", "city", "source_id"), ("iso3", "city"), period="")
    seen = []

    def fetch(cache, done):
        seen.append(len(done["prices"]))
        return [{"iso3": "DEU", "city": "Nan", "source_id": "p"}]
    places = Adapter("p", other, ("DEU",), ({"id": "p"},), fetch, needs=("prices",))
    _run(tmp_path, places, _adapter("a"))
    assert seen == [2]
    with pytest.raises(ContractError, match="no adapter builds"):
        _run(tmp_path, places)


def test_an_input_must_hold_figures_and_2019():
    item = Input("x", "x", ("DEU",), (), lambda cache: None)
    assert item.check({("DEU", 2019): 1.0, ("DEU", 2025): 2.0}) == "2025"
    assert item.check(([{"time": "2019", "v": 1}, {"date": "2026-Q3"}], {"DEU": "BA:1"}, set())) == "2026-Q3"
    assert item.check({2019: {("other", 2090): 1}}) == "2019"  # occupation codes under a year are not years
    for bad, why in (({}, "no dated"), ({("DEU", 2022): 1.0}, "2019")):
        with pytest.raises(ContractError, match=why):
            item.check(bad)


def test_the_catalogue_has_no_id_twice():
    for declared in (catalogue.ADAPTERS, catalogue.INPUTS):
        assert len({d.id for d in declared}) == len(declared)


@pytest.fixture
def copy(built, tmp_path):
    shutil.copytree(built[0], tmp_path / "clean")
    shutil.copytree(built[1], tmp_path / "public")
    return dict(clean_dir=tmp_path / "clean", public_dir=tmp_path / "public", today=dt.date(2026, 12, 25))


def test_the_manifest_has_no_clock(built):
    text = (built[0] / "manifest.json").read_text()
    assert BUILT not in text and "built" not in text


def test_verify_passes_on_a_fresh_build_and_stale_only_fails_when_strict(copy, capsys):
    assert build.verify(**copy) == 0
    later = copy | {"today": dt.date(2040, 1, 1)}
    assert build.verify(**later) == 0 and "warning: stale: ecb_mir" in capsys.readouterr().err
    assert build.verify(**later, strict=True) == 1


@pytest.mark.parametrize("name, old, new", [
    ("clean/home_rates.csv", "DEU,2019-01,1.95", "DEU,2019-01,1.96"),
    ("public/getting-paid.json", "USA", "USB"),
])
def test_verify_catches_a_one_character_edit(copy, capsys, name, old, new):
    folder, file = name.split("/")
    path = copy[f"{folder}_dir"] / file
    text = path.read_text()
    assert old in text
    path.write_text(text.replace(old, new, 1))
    assert build.verify(**copy) == 1
    assert f"error: {name}: changed" in capsys.readouterr().err


def test_verify_names_a_missing_or_unlisted_file_and_an_edited_schema(copy, tmp_path, capsys):
    schema_dir = tmp_path / "schemas"
    shutil.copytree(build.SCHEMAS, schema_dir)
    path = next(schema_dir.glob("*.json"))
    path.write_text(path.read_text() + " ")
    (copy["clean_dir"] / "cpi.csv").unlink()
    (copy["public_dir"] / "extra.json").write_text("{}")
    assert build.verify(**copy, schema_dir=schema_dir) == 1
    err = capsys.readouterr().err
    assert f"schemas/{path.name}: changed" in err and "clean/cpi.csv: missing" in err
    assert "public/extra.json: not in the manifest" in err


def test_the_committed_data_matches_its_manifest():
    assert build.verify() == 0

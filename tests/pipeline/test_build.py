"""The whole pipeline, offline from fixtures: tables, step files, schemas and 18-economy coverage."""
import json

import pytest

from pipeline import price_checks, schemas, steps
from pipeline.cache import Cache
from pipeline.config import COUNTRIES
from pipeline.fallback import read_csv

from .conftest import FIXTURES

ALL = set(COUNTRIES)


def test_four_step_files_validate(built):
    _, public, docs = built
    assert sorted(p.stem for p in public.glob("*.json")) == sorted([*schemas.FILES, *schemas.TOOLS])
    for name, model in schemas.FILES.items():
        model.model_validate_json((public / f"{name}.json").read_text())
        assert docs[name]["meta"]["step"] == list(schemas.FILES).index(name) + 1


def test_every_series_traces_to_a_clean_table(built):
    clean, _, docs = built
    for name, d in docs.items():
        for s in d["series"] + [d["headline"]]:
            table = clean / s["clean_table"].removeprefix("data/clean/")
            assert table.exists(), f"{name}: {s['clean_table']} missing"
        ids = {src["id"] for src in d["meta"]["sources"]}
        assert all(s["source_id"] in ids for s in d["series"]), f"{name}: series names an unlisted source"


def test_headline_change_is_value_minus_baseline(built):
    for d in built[2].values():
        h = d["headline"]
        assert h["change"] == pytest.approx(h["value"] - h["baseline_value"], abs=0.01)
        assert h["baseline_year"] == 2019 and h["year"] > 2019


def test_no_percentage_point_units(built):
    for d in built[2].values():
        for s in d["series"]:
            assert s["unit"] in ("people", "per_100", "cents_per_dollar", "usd_per_year", "usd_per_month",
                                 "cad_per_month")
        for s in d["comparison"]:
            assert s["unit"] in ("people", "per_1000", "per_100", "cents_per_dollar", "ppp_usd_per_hour",
                                 "index_2019", "jobs", "per_100_openings", "percent_a_year")


def test_estimates_are_labelled(built):
    d = built[2]
    life = {(s["measure"], s["country"]): s for s in d["getting-a-life"]["comparison"]}
    assert life[("with_parents_people", "ITA")]["estimate"] is True  # share x population
    assert life[("with_parents_people", "USA")]["estimate"] is False
    assert d["getting-paid"]["headline"]["estimate"] is True  # rent / pay, deflated by us


def test_every_step_compares_countries_on_one_definition(built):
    for name, d in built[2].items():
        lead = [m for m in d["measures"] if m["lead"]]
        assert len(lead) == 1, name
        countries = {c["country"] for c in d["compared"]}
        assert countries == ALL, f"{name}: compared {sorted(countries)}"
        for c in d["compared"]:
            if c.get("no_comparable_data"):
                assert c.get("note") == "no comparable data"
        for s in d["comparison"]:
            assert s["national_definition"].strip(), (name, s["country"], s["measure"])
            assert s["clean_table"].startswith("data/clean/comparable_")


def test_comparison_traces_to_the_comparable_table(built):
    clean = built[0]
    tables_by_key: dict[str, dict[tuple[str, str], dict[int, float]]] = {}
    for d in built[2].values():
        for s in d["comparison"]:
            name = s["clean_table"].removeprefix("data/clean/")
            if name not in tables_by_key:
                indexed: dict[tuple[str, str], dict[int, float]] = {}
                for r in read_csv(clean / name):
                    indexed.setdefault((r["measure"], r["iso3"]), {})[int(r["year"])] = float(r["value"])
                tables_by_key[name] = indexed
            rows = tables_by_key[name].get((s["measure"], s["country"]), {})
            for p in s["points"]:
                assert p["year"] in rows and abs(rows[p["year"]] - p["value"]) < 0.01, (s["measure"], s["country"], p)


def test_part_year_is_noted(built):
    g = built[2]["getting-a-real-job"]["headline"]
    assert g["year"] == 2026 and g["note"] == "12 months to September 2026"


def test_moving_averages_are_not_averaged_again():
    rows = [{"date": f"2019-{m:02d}-01", "x": str(m)} for m in range(1, 13)]
    rows += [{"date": "2020-01-01", "x": "50"}, {"date": "2020-03-01", "x": "70"}]
    assert steps._moving_average_year(rows, "x") == [
        {"year": 2019, "value": 12.0}, {"year": 2020, "value": 70.0, "note": "12 months to March 2020"}]


def test_quarterly_years_are_full_with_four_quarters():
    rows = [{"date": f"2025-{m:02d}", "r": "100"} for m in (1, 4, 7, 10)]
    rows += [{"date": f"2026-{m:02d}", "r": "200"} for m in (1, 4, 7)]
    assert steps._annual(rows, "r", per_year=4) == [
        {"year": 2025, "value": 100.0}, {"year": 2026, "value": 200.0, "note": "average of the first 3 quarters"}]


def test_breaks_in_series_reach_the_step_files(built):
    job = built[2]["getting-a-job"]
    assert job["headline"]["note"].startswith("Break in series")  # CPS 2025 change, flagged by ILO
    assert "16 to 24" in job["headline"]["label"]


def test_series_that_stop_before_2019_are_dropped(built):
    for d in built[2].values():
        for s in d["series"]:
            assert s["points"][-1]["year"] >= 2019, (s["id"], s["country"])


def test_schema_rejects_inconsistent_files(built):
    good = built[2]["getting-a-job"]
    model = schemas.FILES["getting-a-job"]
    cases = []
    bad = json.loads(json.dumps(good)); bad["series"][0]["points"][0]["value"] = -5; cases.append(bad)
    bad = json.loads(json.dumps(good)); bad["meta"]["slug"] = "getting-paid"; cases.append(bad)
    bad = json.loads(json.dumps(good)); bad["series"][0]["source_id"] = "nobody"; cases.append(bad)
    bad = json.loads(json.dumps(good)); bad["series"][0]["points"].append(bad["series"][0]["points"][0]); cases.append(bad)
    bad = json.loads(json.dumps(good)); bad["headline"]["change"] += 1000; cases.append(bad)
    bad = json.loads(json.dumps(good)); bad["meta"]["built"] = "2026-02-30"; cases.append(bad)
    for i, case in enumerate(cases):
        with pytest.raises(Exception):
            model.model_validate(case)
            pytest.fail(f"case {i} accepted")




def test_price_checks_come_from_the_file_read_by_hand(built):
    """Fixtures on both sides: live figures move every week, the saved downloads do not."""
    from pipeline import build
    clean, public, _ = built
    t = build.read_clean(clean)
    fresh = price_checks.clean_tables(t["comparable_step3_paid"], Cache(FIXTURES, offline=True))
    for name, rows in fresh.items():
        assert [{k: str(v) for k, v in r.items()} for r in rows] == t[name], name
    written = json.loads((public / "price-checks.json").read_text())
    rebuilt = schemas.PriceChecks.model_validate(price_checks.make(t, written["meta"]["built"])).model_dump(
        mode="json", exclude_none=True)
    assert rebuilt == written
    real = {c["iso3"]: c["pay_check"]["real_pay_index"] for c in written["countries"]}
    assert set(real) == ALL
    assert real["DEU"] == 102.85  # OECD yearly pay: the second count since the Destatis index became the first



def test_clean_tables_have_no_blank_headers(built):
    for p in built[0].glob("*.csv"):
        header = p.read_text().splitlines()[0].split(",")
        assert all(header) and len(header) == len(set(header)), p.name


def test_rent_share_skips_part_years_and_missing_prices():
    from pipeline import tables
    rents = [{"date": f"2019-{m:02d}", "rent": 1000.0} for m in (1, 4, 7, 10)]
    rents += [{"date": f"2020-{m:02d}", "rent": 1100.0} for m in (1, 4)]  # part year
    rents += [{"date": f"2021-{m:02d}", "rent": 1200.0} for m in (1, 4, 7, 10)]  # no CPI for 2021
    wages = [{"year": y, "bachelor_median": 60000.0, "dollars_of_year": 2019} for y in (2019, 2020, 2021)]
    rows = tables.rent_share_us(rents, wages, {2019: 100.0, 2020: 102.0})
    assert [r["year"] for r in rows] == [2019]
    assert rows[0]["rent_cents_per_grad_dollar"] == 20.0  # 1000 x 12 / 60000





def test_compared_flags_breaks_and_stale_years():
    from pipeline.steps import _compare
    s = {"country": "FRA", "unit": "per_1000", "estimate": False,
         "points": [{"year": 2019, "value": 17.0}, {"year": 2021, "value": 9.0}, {"year": 2025, "value": 7.0}]}
    flags = {2019: {"comparable": True, "break": False}, 2021: {"comparable": True, "break": True},
             2025: {"comparable": True, "break": False}}
    c = _compare(s, flags)
    assert c["breaks_since_baseline"] == [2021] and not c["trend_reliable"] and "2021" in c["caveats"][0]
    stale = {**s, "points": [{"year": 2018, "value": 1.0}, {"year": 2019, "value": 2.0}]}
    c = _compare(stale, {2018: {"comparable": True, "break": False}, 2019: {"comparable": True, "break": False}})
    assert "change" not in c and not c["trend_reliable"] and c["caveats"]

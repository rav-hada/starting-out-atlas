"""Does the suite catch bugs? Each case corrupts an isolated in-memory copy of the committed data and expects a
new message from the checks. The manifest check is left out: it notices any edit at all, which would prove nothing
about the others. A case whose figures are not in the data yet is skipped."""
import copy as copy_mod
import json
from pathlib import Path

import pytest

from . import checks

ROOT = Path(__file__).resolve().parents[2]
CHECKS = tuple(c for c in checks.CHECKS if c is not checks.manifest_matches)


def faults(data) -> set[str]:
    return {f"{c.__name__}: {m}" for c in CHECKS for m in c(data)}


@pytest.fixture(scope="module")
def base_data():
    return checks.Data.load(ROOT)


@pytest.fixture(scope="module")
def baseline(base_data):
    return faults(base_data)


def clone(base: checks.Data, *, table_name: str | None = None, public_name: str | None = None,
          root: Path | None = None) -> checks.Data:
    tables = dict(base.tables)
    if table_name is not None:
        if table_name not in tables:
            pytest.skip(f"{table_name}.csv is not there yet")
        tables[table_name] = [dict(r) for r in tables[table_name]]
    public_docs = dict(base.public)
    if public_name is not None:
        public_docs[public_name] = copy_mod.deepcopy(public_docs[public_name])
    return checks.Data(root or base.root, tables, public_docs, base.manifest)


def table(base: checks.Data, name: str, change) -> checks.Data:
    data = clone(base, table_name=name)
    rows = data.tables[name]
    data.tables[name] = change(rows) or rows
    return data


def public(base: checks.Data, name: str, change) -> checks.Data:
    data = clone(base, public_name=name)
    change(data.public[name])
    return data


def pick(rows, **want):
    found = [r for r in rows if all(r.get(k) == v for k, v in want.items())]
    if not found:
        pytest.skip(f"no row with {want} yet")
    return found


def off_by_one_year(base, tmp_path):
    def change(rows):
        for r in pick(rows, iso3="DEU", measure="real_pay_index_2019"):
            r["year"] = str(int(r["year"]) + 1)
    return table(base, "comparable_step3_paid", change)


def swapped_countries(base, tmp_path):
    def change(rows):
        for r in pick(rows, measure="cpi_index_2019"):
            if r["iso3"] in ("DEU", "GBR"):
                r["iso3"] = "GBR" if r["iso3"] == "DEU" else "DEU"
    return table(base, "comparable_step3_paid", change)


def unspliced_blend(base, tmp_path):
    """A series carried across a change of survey: India's pay, one year past the redesign."""
    def change(rows):
        have = pick(rows, iso3="IND", measure="nominal_pay_index_2019")
        last = max(have, key=lambda r: int(r["year"]))
        for year in range(int(last["year"]) + 1, 2027):
            rows.append({**last, "year": str(year)})
            if year >= 2025:
                break
        if int(last["year"]) >= 2025:
            pytest.skip("the series already crosses the break: the plain check reports it")
    return table(base, "comparable_step3_paid", change)


def jobs_across_a_new_survey(base, tmp_path):
    """India's jobs figure of the first year of the new survey, set beside 2019 again."""
    def change(doc):
        s = next(x for x in doc["comparison"] if x["country"] == "IND" and x["measure"] == "jobless_per_1000")
        if s["points"][-1]["year"] < 2025:
            s["points"].append({"year": 2025, "value": s["points"][-1]["value"]})
    return public(base, "getting-a-job", change)


def percent_as_fraction(base, tmp_path):
    def change(rows):
        for r in pick(rows, iso3="DEU")[-3:]:
            r["rate_pct"] = str(float(r["rate_pct"]) / 100)
    return table(base, "home_rates", change)


def basis_points_as_percent(base, tmp_path):
    def change(rows):
        pick(rows, iso3="USA")[-1]["rate_pct"] = "643"
    return table(base, "home_rates", change)


def stale_house_prices(base, tmp_path):
    def change(rows):
        old = {id(r) for r in pick(rows, iso3="DEU", measure="house_price_index_2019") if int(r["year"]) > 2022}
        return [r for r in rows if id(r) not in old]
    return table(base, "comparable_step3_paid", change)


def duplicated_row(base, tmp_path):
    return table(base, "home_prices", lambda rows: rows + [rows[0]])


def wrong_ratio(base, tmp_path):
    def change(rows):
        r = pick(rows, iso3="CAN", measure="rent_squeeze_index_2019")[-1]
        r["value"] = str(float(r["value"]) * 1.08)
    return table(base, "comparable_step3_paid", change)


def costs_from_another_window(base, tmp_path):
    def change(rows):
        pick(rows, iso3="GBR", measure="real_pay_index_2019")[-1]["base_through"] = "2019"
    return table(base, "comparable_step3_paid", change)


def base_year_moved(base, tmp_path):
    def change(rows):
        pick(rows, iso3="FRA", measure="cpi_index_2019", year="2019")[0]["value"] = "104.2"
    return table(base, "comparable_step3_paid", change)


def comparable_flag_lost(base, tmp_path):
    def change(rows):
        pick(rows, iso3="DEU", measure="nominal_pay_index_2019", year="2024")[0]["comparable"] = "0"
        pick(rows, iso3="DEU", measure="real_pay_index_2019", year="2024")[0]["comparable"] = "1"
    return table(base, "comparable_step3_paid", change)


def take_home_above_gross(base, tmp_path):
    def change(rows):
        row = next(r for r in rows if float(r["gross"]) >= 30_000)
        row["net"], row["gross"] = row["gross"], row["net"]
    return table(base, "home_take_home", change)


def rent_in_the_wrong_unit(base, tmp_path):
    def change(doc):
        city = next(x for x in doc["countries"][0]["cities"] if x.get("rent"))
        city["rent"]["value"] *= 12
    return public(base, "home-affordability", change)


def monthly_pay_shown_as_yearly(base, tmp_path):
    def change(doc):
        cities = [x for c in doc["countries"] for x in c["cities"] if x.get("pay")]
        if not cities:
            pytest.skip("no city pay yet")
        cities[0]["pay"]["value"] /= 12
    return public(base, "home-affordability", change)


def figure_edited_by_hand(base, tmp_path):
    def change(doc):
        doc["comparison"][0]["points"][-1]["value"] += 3
    return public(base, "getting-paid", change)


def missing_licence(base, tmp_path):
    path = tmp_path / "data" / "manual" / "source_licences.json"
    path.parent.mkdir(parents=True)
    doc = json.loads((ROOT / "data" / "manual" / "source_licences.json").read_text())
    del doc["sources"]["ilostat"]
    path.write_text(json.dumps(doc))
    return clone(base, root=tmp_path)


def forecast_year(base, tmp_path):
    return table(base, "cpi", lambda rows: rows + [{**rows[-1], "year": "2031"}])


def dropped_year(base, tmp_path):
    def change(rows):
        gone = pick(rows, iso3="ITA", measure="real_pay_index_2019", year="2021")[0]
        return [r for r in rows if r is not gone]
    return table(base, "comparable_step3_paid", change)


def wrong_payment_index(base, tmp_path):
    def change(rows):
        r = pick(rows, measure="payment_index_2019", year="2023")[0]
        r["value"] = str(float(r["value"]) * 0.9)
    return table(base, "comparable_step3_paid", change)


MUTATIONS = (off_by_one_year, swapped_countries, unspliced_blend, jobs_across_a_new_survey, percent_as_fraction,
             basis_points_as_percent, stale_house_prices, duplicated_row, wrong_ratio, base_year_moved,
             comparable_flag_lost, take_home_above_gross, rent_in_the_wrong_unit, monthly_pay_shown_as_yearly,
             figure_edited_by_hand, missing_licence, forecast_year, dropped_year, wrong_payment_index,
             costs_from_another_window)


@pytest.mark.parametrize("mutate", MUTATIONS, ids=lambda m: m.__name__)
def test_the_checks_catch(mutate, base_data, baseline, tmp_path):
    mutated = mutate(base_data, tmp_path)
    new = faults(mutated) - baseline
    assert new, f"{mutate.__name__}: no check noticed"

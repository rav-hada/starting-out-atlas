"""US official sources (Census ACS and HVS), offline from cuts of the real downloads."""
import io
import zipfile

import pytest

from pipeline.cache import Cache
from pipeline.sources import census_homes, census_hvs

from .conftest import FIXTURES

YEARS = ["2019", "2021", "2022", "2023", "2024", "2025"]


@pytest.fixture(scope="module")
def cache():
    return Cache(FIXTURES, offline=True)


def _edited(name: str, old: str, new: str) -> bytes:
    """The fixture workbook with one text of its sheet or workbook list replaced."""
    out = io.BytesIO()
    changed = 0
    with zipfile.ZipFile(FIXTURES / name) as src, zipfile.ZipFile(out, "w") as dst:
        for part in src.namelist():
            text = src.read(part).decode()
            changed += text.count(old)
            dst.writestr(part, text.replace(old, new))
    assert changed
    return out.getvalue()


def test_home_values_cover_30_metros_and_six_years(cache):
    rows = census_homes.fetch_prices(cache)
    rents = census_homes.fetch_rents(cache)
    assert len(rows) == 180
    cities = list(dict.fromkeys(r["city"] for r in rows))
    assert len(cities) == 30 and cities[0] == "New York" and set(cities) == {r["city"] for r in rents}
    assert {"Charlotte", "New York", "San Francisco", "Los Angeles", "Austin", "Seattle", "Chicago", "Boston", "Miami",
            "Denver", "Dallas", "Atlanta", "Washington"} <= set(cities)
    assert [r["date"] for r in rows if r["city"] == "Charlotte"] == YEARS
    at = {(r["city"], r["date"]): (r["value"], r["state"]) for r in rows}
    assert at["New York", "2019"] == (482900, "NY") and at["New York", "2025"] == (691700, "NY")
    assert at["Charlotte", "2019"] == (233900, "NC") and at["Charlotte", "2025"] == (415300, "NC")
    assert at["Raleigh", "2025"] == (465500, "NC")


def test_rents_are_for_three_bedrooms(cache):
    rows = census_homes.fetch_rents(cache)
    assert len(rows) == 180 and {r["date"] for r in rows} == set(YEARS)
    at = {(r["city"], r["date"]): r["value"] for r in rows}
    assert at["New York", "2019"] == 1744 and at["Charlotte", "2025"] == 2008
    assert rows[0] == {"iso3": "USA", "city": "New York", "date": "2019", "value": 1744, "unit": "usd_per_month",
                       "source_id": "census_acs_homes"}


def test_top_coded_property_tax_is_kept_as_at_least_ten_thousand(cache):
    assert "|10001|" in (FIXTURES / "acs2025_b25103.dat").read_text()
    row = census_homes.fetch(cache, [("New York", "NY")])[0]
    assert row["property_tax_year"] == census_homes.TAX_TOP == 10_000
    assert row["date"] == "2025" and row["home_value"] == 691700 and row["property_tax_share"] == 1.45


def test_a_missing_metro_or_a_changed_table_is_refused():
    text = (FIXTURES / "acs2025_b25077.dat").read_text()
    without = "\n".join(ln for ln in text.splitlines() if "US16740|" not in ln)
    with pytest.raises(ValueError, match="Charlotte"):
        census_homes.pick(without, "B25077", 1, census_homes.METROS)
    with pytest.raises(ValueError, match="unexpected columns"):
        census_homes.pick(text.replace("B25077_E001", "B25077_X001"), "B25077", 1, census_homes.METROS)
    with pytest.raises(ValueError, match="no metro area code"):
        census_homes.rows("", "", "", [("Gotham", "NY")], 2025)


def test_asking_rent_matches_the_published_table_and_skips_the_sale_prices(cache):
    rent = {r["date"]: r["rent"] for r in census_hvs.fetch(cache)}
    assert [rent[f"2019-{m}"] for m in ("01", "04", "07", "10")] == [1006, 1008, 1002, 1005]
    assert rent["2026-07"] == 1541 and min(rent) == "2015-01" and len(rent) == 47
    assert max(rent.values()) < 2000  # table 11B's sale prices are in the hundreds of thousands


def test_asking_rent_refuses_another_table():
    name = "census_hvs_histtab11.xlsx"
    with pytest.raises(ValueError, match="not the U.S. asking rent"):
        census_hvs.parse(_edited(name, "Median Asking Rent for", "Median Asking Sales Price for"))
    with pytest.raises(ValueError, match="not the U.S. asking rent"):
        census_hvs.parse(_edited(name, ">U.S.<", ">Northeast<"))

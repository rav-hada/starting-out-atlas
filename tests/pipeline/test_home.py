"""The home-affordability data: rates, big-city prices and rules, offline from fixtures."""
import json
import re

import pytest

from pipeline import build, home, schemas
from pipeline.cache import Cache
from pipeline.fallback import read_csv
from pipeline.sources import bis_rpp, census_homes, german_boards, home_prices, home_rates, uk_home, uk_rents_like

from .conftest import FIXTURES


@pytest.fixture(scope="module")
def cache():
    return Cache(FIXTURES, offline=True)


def test_german_rate_is_the_ten_year_fixed_housing_loan(cache):
    rows, src = home_rates.fetch_de(cache)
    assert src == "ecb_mir"
    assert rows[0]["date"] == "2019-01" and all(0 < r["rate"] < 10 for r in rows)


def test_bundesbank_csv_parses_as_the_fallback():
    text = '"",BBIM1.M.DE.B.A2C.P.R.A.2250.EUR.N,FLAGS\n"",title,\n2019-01,1.95,\n2026-10,4.30,\n2026-11,.,\n'
    assert home_rates.parse_bbk(text) == [{"date": "2019-01", "rate": 1.95}, {"date": "2026-10", "rate": 4.3}]


def test_german_prices_are_sale_prices_per_m2_with_states(cache):
    rows = german_boards.fetch(cache)
    assert {"Cologne", "Hamburg", "Münster"} <= {r["city"] for r in rows}
    assert all(1000 <= r["value"] <= 15000 and r["state"] and r["source_id"] for r in rows)


def test_berlin_comes_from_its_valuation_board_report(cache):
    from datetime import date
    r = home_prices.fetch_berlin(cache, today=date(2026, 12, 23))
    assert r == {"city": "Berlin", "state": "BE", "date": "2025", "value": 5511, "avg_size": None, "sales": None}


def test_swiss_rate_is_the_ten_year_fixed_mortgage(cache):
    rows = home_rates.fetch_ch(cache)
    assert rows[0] == {"date": "2019-01", "rate": 1.58}
    assert rows[-1] == {"date": "2026-10", "rate": 2.09}


def test_swiss_prices_are_open_sale_prices_only(cache):
    from datetime import date
    rows = home_prices.fetch_ch(cache, today=date(2026, 12, 23))
    latest = {r["city"]: (r["date"], r["value"], r["source_id"]) for r in rows}
    assert latest == {"Zurich": ("2025", 17646, "zurich_sales"), "Geneva": ("2025", 13446, "geneva_ocstat")}


def test_rents_cover_every_city_with_a_price_outside_india(built):
    clean = built[0]
    prices = {(r["iso3"], r["city"]) for r in read_csv(clean / "home_prices.csv") if r["iso3"] != "IND"}
    rents = {(r["iso3"], r["city"]) for r in read_csv(clean / "home_rents.csv")}
    assert prices and prices == rents, prices ^ rents


def test_no_figure_comes_from_a_source_that_may_not_be_republished():
    """These publishers' terms do not allow their figures here; see docs/sources.md."""
    from pipeline.config import CLEAN, PUBLIC
    closed = re.compile(r"zillow|freddie|greix|immowelt|magicbricks|hompa|swissrei|interhyp|moneypark|experian|finanztip|firstrungnow|"
                        r"jilpt|numbeo|pnb", re.I)
    hits = [f.name for f in [*CLEAN.glob("*.csv"), *PUBLIC.glob("*.json")] if closed.search(f.read_text())]
    assert not hits, hits


def test_every_swiss_city_has_its_cantons_transfer_tax():
    cantons = {g for i, r, g, *_ in home.RULES if i == "CHE" and r == "land_tax_share"}
    assert cantons == {"ZH", "GE"}


def test_every_german_state_has_a_land_tax_rate():
    states = {g for i, r, g, *_ in home.RULES if i == "DEU" and r == "land_tax_share"}
    assert len(states) == 16
    assert {"NW", "HH", "BB", "SH", "BE"} <= states


def test_public_file_validates_and_every_city_traces_to_the_clean_table(built):
    clean, public, _ = built
    doc = json.loads((public / "home-affordability.json").read_text())
    schemas.HomeAffordability.model_validate(doc)
    rows = list((clean / "home_prices.csv").read_text().splitlines())
    named = list((clean / "home_cities.csv").read_text().splitlines())
    for c in doc["countries"]:
        assert c["rate"]["value"] > 0 and c["rate"]["period"] >= "2026-01"
        for city in c["cities"]:
            priced = "value" in city
            assert any(f",{city['name']}," in line for line in (rows if priced else named)), city["name"]
            assert not priced or (city["period_label"] and city["value"] > 0)
    # No price that needs the publisher's permission is in the committed files while its switch is off.
    assert not any("value" in x for c in doc["countries"] if c["iso3"] == "IND" for x in c["cities"])
    assert not [s["id"] for s in doc["meta"]["sources"] if s["id"].startswith("nhb_residex")]
    by_iso = {c["iso3"]: c["coverage"] for c in doc["countries"]}
    assert by_iso["IND"] == {"state": "pending_permission", "reason": "awaiting_publisher_permission", "source": "NHB"}
    assert all(by_iso[iso] == {"state": "live"} for iso in ("DEU", "GBR", "USA", "CHE"))


def test_rules_say_whether_they_are_law_or_typical():
    rows = home.rules_rows()
    assert all(len(r["source"]) >= 20 for r in rows)
    assert {r["rule"] for r in rows if r["estimate"] == 0} >= {"land_tax_share", "max_loan_share_upto_30l"}


def test_indian_rate_is_the_average_on_new_housing_loans():
    rows = home_rates.fetch_in()
    assert rows[0] == {"date": "2020-04", "rate": 7.89, "provisional": True}  # the workbook says so of all its data
    assert {"date": "2026-10", "rate": 7.72, "provisional": True} in rows


def test_report_credits_every_source_and_uses_design_tokens(committed_clean, committed_public, monkeypatch, tmp_path):
    import html
    from pipeline import write_report
    from pipeline.config import ROOT
    from pipeline.steps import source_registry

    page = (ROOT / "docs" / "project-overview-report.html").read_text()
    urls = {s["url"] for doc in committed_public.values() for s in doc["meta"]["sources"]}
    registry = source_registry()
    for rows in committed_clean.values():
        urls |= {registry[r["source_id"]]["url"] for r in rows if r.get("source_id")}
    assert len(urls) > 40
    assert not [u for u in urls if f'href="{html.escape(u, quote=True)}"' not in page]

    out = tmp_path / "report.html"
    monkeypatch.setattr(write_report, "OUT", out)
    write_report.build()
    rebuilt = out.read_text()
    tokens = json.loads((ROOT / "design.tokens.json").read_text())
    assert "Schibsted" not in rebuilt and "#0047AB" not in rebuilt
    allowed = {*(c.upper() for c in tokens["color"].values()), write_report.BETTER, write_report.WORSE}
    assert {c.upper() for c in re.findall(r"#[0-9A-Fa-f]{6}\b", rebuilt)} <= allowed
    assert tokens["font"]["body"] in rebuilt and tokens["font"]["heading"] in rebuilt
    assert "monthly, on the 8th" in rebuilt and "Monday and Thursday" not in rebuilt


def test_british_rate_rises_as_the_deposit_shrinks(cache):
    rows = home_rates.fetch_gb(cache)
    last = max(r["date"] for r in rows)
    now = {r["loan_share"]: r["rate"] for r in rows if r["date"] == last}
    assert last == "2026-11" and now == {60: 5.01, 75: 5.17, 90: 5.34, 95: 5.73}


def test_canadian_rates_insured_and_not(cache):
    rows = home_rates.fetch_ca(cache)
    last = max(r["date"] for r in rows)
    assert {r["kind"]: r["rate"] for r in rows if r["date"] == last} == {"uninsured": 4.73, "insured": 4.29}


def test_british_prices_are_what_first_time_buyers_paid(cache):
    rows = uk_home.fetch_prices(cache)
    latest = {r["city"]: (r["date"], r["value"]) for r in rows}
    assert len(latest) == 24
    assert latest["London"] == ("2026-10", 458859) and latest["Manchester"] == ("2026-10", 236752)
    rents = {r["city"]: r["value"] for r in uk_rents_like.home_rents(uk_rents_like.fetch(cache))}
    assert set(rents) == set(latest) and rents["London"] == 2253


# Average pay before and after tax in the United Kingdom, 2025, at two thirds of and at the whole average wage:
# OECD, Taxing Wages, single person without children.
OECD_GBR_2025 = ((37508, 30526), (55983, 43027))


def test_british_tax_bands_give_the_oecds_own_take_home_pay(cache):
    """The bands come from GOV.UK, the check from the OECD: the average wage must leave the same after tax."""
    bands = uk_home.fetch_taxes(cache)
    for gross, net in OECD_GBR_2025:
        off = 0.0
        for kind in ("income_tax", "national_insurance"):
            own = sorted((b for b in bands if b["kind"] == kind), key=lambda b: b["over"])
            for i, b in enumerate(own):
                top = own[i + 1]["over"] if i + 1 < len(own) else float("inf")
                off += max(0, min(gross, top) - b["over"]) * b["rate_pct"] / 100
        assert gross - off == pytest.approx(net, abs=60)


def test_census_insurance_is_read_from_counts_of_homes_not_as_an_amount(cache):
    rows = {r["city"]: r for r in census_homes.fetch(cache, [("New York", "NY"), ("Miami", "FL")])}
    assert rows["New York"]["property_tax_share"] == 1.45 and rows["New York"]["insurance_year"] == 1735
    assert rows["Miami"]["insurance_year"] == 3751
    counts = [0, 0, 0, 0, 0, 10, 10, 0, 0, 0, 0, 0]
    assert census_homes.median_band(counts) == 1500
    with pytest.raises(ValueError, match="open top band"):
        census_homes.median_band([0] * 11 + [5])


def test_house_prices_come_from_the_bulk_file_when_the_api_is_down(tmp_path):
    import io
    import zipfile
    head = "FREQ:Frequency,REF_AREA:Reference area,VALUE:Value,UNIT_MEASURE:Unit of measure,TIME_PERIOD:Time period,OBS_VALUE:Value"
    lines = [head] + [f"Q: Quarterly,{area}: Name,N: Nominal,628: Index,{y}-Q{q},{100 + y - 2018}"
                      for area in bis_rpp.ISO2.values() for y in range(2018, 2026) for q in (1, 2, 3, 4)]
    body = io.BytesIO()
    with zipfile.ZipFile(body, "w") as z:
        z.writestr("WS_SPP_csv_flat.csv", "\n".join(lines))

    class ApiDown(Cache):
        def _download(self, req, dest, name):
            if name == bis_rpp.NAME:
                raise OSError("HTTP Error 503")
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(body.getvalue())
            return {}
    down = ApiDown(tmp_path)
    assert bis_rpp.fetch(down)["DEU", 2025] == 107
    down.commit()
    assert [p.name for p in tmp_path.iterdir()] == [bis_rpp.NAME]  # the big download itself is not kept


def test_every_country_offered_has_a_rate_price_limit_and_take_home_pay(built):
    _, public, _ = built
    doc = json.loads((public / "home-affordability.json").read_text())
    assert [c["iso3"] for c in doc["countries"]] == list(home.SHOWN)
    limit = {"max_payment_share_gross", "max_payment_share_net", "max_loan_income_multiple"}
    for c in doc["countries"]:
        assert {r["rule"] for r in c["rules"]} & limit, c["iso3"]
        assert c["rate"]["value"] and c["typical_pay"]["value"] and (c["tax_bands"] or c["take_home"])
        assert all(-90 < x["lat"] < 90 for x in c["cities"])
    assert all(s["kind"] in {"official", "market", "estimate"} for s in doc["meta"]["sources"])


def test_with_the_permission_switch_on_indian_cities_are_priced(monkeypatch, tmp_path):
    monkeypatch.setenv("ENABLE_NHB_RESIDEX", "1")
    build.build(raw_dir=FIXTURES, clean_dir=tmp_path / "clean", public_dir=tmp_path / "public", offline=True)
    public = {n: json.loads((tmp_path / "public" / f"{n}.json").read_text()) for n in ("home-affordability", "sources")}
    india = next(c for c in public["home-affordability"]["countries"] if c["iso3"] == "IND")
    priced = [c for c in india["cities"] if "value" in c]
    assert len(priced) >= 40 and {c["source_id"] for c in priced} == {"nhb_residex"}
    assert india["coverage"] == {"state": "live"}
    assert not any("value_2019" in c for c in priced)
    assert "nhb_residex" in {s["id"] for s in public["sources"]["meta"]["sources"]}

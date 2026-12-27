"""The sources of "Can I buy?": one adapter per source and clean table (see pipeline/adapters).

`max_age_months` is the age at which data/refresh_schedule.json calls the source overdue.
"""
from __future__ import annotations

from .. import home
from ..sources import (census_homes, deutschlandatlas, geonames, german_boards, home_prices, home_rates, home_rents,
                       india_tax, mortgage_rates, ons_rents, uk_home, uk_rents_like)
from . import Adapter, Table
from .take_home import TAX_BANDS

RATES = Table("home_rates", ("iso3", "date", "rate_pct", "product", "source_id", "provisional"), ("iso3", "date"),
              ranges={"rate_pct": (0, 40)})
RATE_STEPS = Table("home_rate_steps", ("iso3", "date", "loan_share", "rate_pct", "product", "source_id"),
                   ("iso3", "date", "loan_share"), ranges={"loan_share": (1, 100), "rate_pct": (0, 40)})
PRICES = Table("home_prices", ("iso3", "city", "state", "date", "value", "unit", "avg_size_sqm", "sales", "source_id",
                               "estimate"), ("iso3", "city", "date"),
               ranges={"value": (500, 20_000_000), "avg_size_sqm": (10, 1000), "sales": (0, 1_000_000)})
RENTS = Table("home_rents", ("iso3", "city", "date", "value", "unit", "source_id", "estimate", "provisional"),
              ("iso3", "city", "date"),
              ranges={"value": (1, 100_000)})
US_COSTS = Table("home_us_costs", ("iso3", "city", "date", "property_tax_year", "home_value", "property_tax_share",
                                   "insurance_year", "property_tax_at_least", "source_id"), ("iso3", "city"),
                 ranges={"property_tax_share": (0, 10), "insurance_year": (100, 50_000),
                         "home_value": (10_000, 20_000_000)})
PLACES = Table("home_places", ("iso3", "city", "lat", "lon", "source_id"), ("iso3", "city"), period="",
               ranges={"lat": (-90, 90), "lon": (-180, 180)})
RULES = Table("home_rules", ("iso3", "rule", "region", "value", "unit", "estimate", "source"),
              ("iso3", "rule", "region"), period="", ranges={"value": (0, 100_000_000)})

LISTED = {s["id"]: s for s in home.SOURCES}  # the credit entries, as the site shows them


def _adapter(id, table, countries, sources, fetch, max_age_months=None, **kw):
    return Adapter(id, table, (countries,) if isinstance(countries, str) else tuple(countries),
                   tuple(LISTED[s] for s in sources), fetch, max_age_months, **kw)


def _official(fetch):
    """A rent read as published: neither our estimate nor a provisional figure, unless the row says so. `fetch` is
    looked up when the adapter runs, so a source swapped out in a test is the one called."""
    return lambda cache, done: [{"estimate": 0, "provisional": 0, **r} for r in fetch()(cache)]


def _rates(iso, product, rows, source_id):
    return [{"iso3": iso, "date": r["date"], "rate_pct": r["rate"], "product": product, "source_id": source_id,
             "provisional": int(bool(r.get("provisional")))}
            for r in rows]


def _de_rate(cache, done):
    rows, source_id = home_rates.fetch_de(cache)  # the Bundesbank answers when the ECB does not
    return _rates("DEU", "new housing loan, rate fixed over 10 years", rows, source_id)


def _us_rate(cache, done):
    """The conventional loan a 20% deposit buys (the calculator's case), quarterly."""
    return _rates("USA", mortgage_rates.SERIES["USA"][1], mortgage_rates.fetch(cache, "USA"), "fhfa_nmdb")


def _ch_rate(cache, done):
    return _rates("CHE", "mortgage with the rate fixed for 10 years", home_rates.fetch_ch(cache), "snb_rates")


def _in_rate(cache, done):
    return _rates("IND", "new housing loan, average across commercial banks", home_rates.fetch_in(), "rbi_walr")


def _gb_rate(cache, done):
    return _rates("GBR", "loan of up to 75% of the price, rate fixed for 5 years",
                  [r for r in home_rates.fetch_gb(cache) if r["loan_share"] == home_rates.BOE_MAIN], "boe_rates")


def _ca_rate(cache, done):
    return _rates("CAN", "new uninsured mortgage, rate fixed for 5 years or more",
                  [r for r in home_rates.fetch_ca(cache) if r["kind"] == "uninsured"], "boc_rates")


def _gb_steps(cache, done):
    """The rate by the largest share of the price the loan may cover."""
    return [{"iso3": "GBR", "date": r["date"], "loan_share": r["loan_share"], "rate_pct": r["rate"],
             "product": "rate fixed for 5 years", "source_id": "boe_rates"} for r in home_rates.fetch_gb(cache)]


def _ca_steps(cache, done):
    """Canada insures loans above 80%."""
    return [{"iso3": "CAN", "date": r["date"], "loan_share": 95 if r["kind"] == "insured" else 80, "rate_pct": r["rate"],
             "product": f"{r['kind']}, rate fixed for 5 years or more", "source_id": "boc_rates"}
            for r in home_rates.fetch_ca(cache)]


def _price(iso, r, unit, source_id, size="", sales=""):
    return {"iso3": iso, "city": r["city"], "state": r["state"], "date": r["date"], "value": r["value"], "unit": unit,
            "avg_size_sqm": size, "sales": sales, "source_id": source_id, "estimate": 0}


def _us_prices(cache, done):
    return [_price("USA", r, "usd_typical_home", "census_acs_homes") for r in census_homes.fetch_prices(cache)]


def _german_boards(cache, done):
    return [_price("DEU", r, "eur_per_sqm", r["source_id"], r["avg_size"] or "", r["sales"] or "")
            for r in german_boards.fetch(cache)]


def _berlin(cache, done):
    r = home_prices.fetch_berlin(cache)
    return [_price("DEU", r, "eur_per_sqm", "berlin_gaa", r["avg_size"] or "", r["sales"] or "")]


def _ch_prices(cache, done):
    return [_price("CHE", r, "chf_per_sqm", r["source_id"], sales=r["sales"] or "") for r in home_prices.fetch_ch(cache)]


def _gb_prices(cache, done):
    return [_price("GBR", r, "gbp_first_home", "uk_hpi_ftb") for r in uk_home.fetch_prices(cache)]


def _us_costs(cache, done):
    """Needs the metro names, so it comes after the prices."""
    metros = dict.fromkeys((r["city"], r["state"].split("-")[0]) for r in done["home_prices"] if r["iso3"] == "USA")
    return census_homes.fetch(cache, list(metros))


def _places(cache, done):
    cities = dict.fromkeys((r["iso3"], r["city"]) for r in [*done["home_prices"], *done["home_cities"]]
                           if r["iso3"] in home.PLACED)
    return geonames.fetch(cache, list(cities))


ADAPTERS = (
    _adapter("ecb_mir", RATES, "DEU", ("ecb_mir", "bundesbank"), _de_rate, 3),
    _adapter("fhfa_nmdb", RATES, "USA", ("fhfa_nmdb",), _us_rate, 12),
    _adapter("snb_rates", RATES, "CHE", ("snb_rates",), _ch_rate, 3),
    _adapter("rbi_walr", RATES, "IND", ("rbi_walr",), _in_rate, 3),
    _adapter("boe_rates", RATES, "GBR", ("boe_rates",), _gb_rate, 3),
    _adapter("boc_rates", RATES, "CAN", ("boc_rates",), _ca_rate, 4),
    _adapter("boe_rates:by_loan_share", RATE_STEPS, "GBR", ("boe_rates",), _gb_steps, 3),
    _adapter("boc_rates:by_loan_share", RATE_STEPS, "CAN", ("boc_rates",), _ca_steps, 4),
    _adapter("census_acs_homes:prices", PRICES, "USA", ("census_acs_homes",), _us_prices, 22),
    _adapter("german_boards", PRICES, "DEU", [s["id"] for s in german_boards.SOURCES], _german_boards, 20),
    _adapter("berlin_gaa", PRICES, "DEU", ("berlin_gaa",), _berlin, 17),
    _adapter("swiss_prices", PRICES, "CHE", ("zurich_sales", "geneva_ocstat"), _ch_prices, 17),
    _adapter("uk_hpi_ftb", PRICES, "GBR", ("uk_hpi_ftb",), _gb_prices, 4),
    _adapter("census_acs_homes:rents", RENTS, "USA", ("census_acs_homes",),
             _official(lambda: census_homes.fetch_rents), 22),
    _adapter("deutschlandatlas_rents", RENTS, "DEU", ("deutschlandatlas_rents",),
             _official(lambda: deutschlandatlas.fetch), 22),
    _adapter("bfs_rents", RENTS, "CHE", ("bfs_rents",), _official(lambda: home_rents.fetch_ch), 30),
    _adapter("ons_pipr", RENTS, "GBR", (ons_rents.SOURCE["id"],), _official(lambda: lambda cache: uk_rents_like.home_rents(uk_rents_like.fetch(cache))), 4),
    _adapter("uk_taxes", TAX_BANDS, "GBR",
             ("uk_income_tax", "uk_national_insurance", "uk_stamp_duty", "wales_ltt", "scotland_lbtt"),
             lambda cache, done: uk_home.fetch_taxes(cache), 17),
    _adapter("india_income_tax", TAX_BANDS, "IND", (india_tax.SOURCE["id"],), lambda cache, done: india_tax.rows()),
    _adapter("census_acs_homes:costs", US_COSTS, "USA", ("census_acs_homes",), _us_costs, 22, needs=("home_prices",)),
    _adapter("geonames", PLACES, home.PLACED, (geonames.SOURCE["id"],), _places, needs=("home_prices", "home_cities")),
    Adapter("home_rules", RULES, tuple(dict.fromkeys(r[0] for r in home.RULES)), tuple(home.RULE_SOURCES),
            lambda cache, done: home.rules_rows()),
)

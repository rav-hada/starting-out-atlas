"""The sources of "Can I buy?" in its own-currency mode (pipeline/own_currency.py): loan rates, take-home pay, a
starting pay and rules for every country without its own home-price adapter, and city prices and rents for the
Netherlands, France and Ireland."""
from __future__ import annotations

from .. import own_currency as own
from ..sources import eu_west, home_sizes, housing_ita, housing_jpn, mortgage_rates, nbs_wages
from ..sources import own_currency as src
from . import Adapter
from .home import PRICES, RATES, RENTS, RULES
from .pay import HOME_PAY
from .take_home import SAVINGS, TAKE_HOME

ECB = ("FRA", "IRL", "ITA", "NLD")
AW_PAY = ("FRA", "IRL", "ITA")  # no national young-adult series in home_pay.csv
SIZES = {s["id"]: s for s in home_sizes.SOURCES}
S = {**src.SOURCES, **eu_west.SOURCES, **mortgage_rates.SOURCES, "nbs_wages": nbs_wages.SOURCE,
     **{x["id"]: x for x in housing_ita.SOURCES + housing_jpn.SOURCES}}


def _rates(iso: str):
    source_id, product = mortgage_rates.SERIES[iso]

    def fetch(cache, done):
        rows = mortgage_rates.china() if iso == "CHN" else mortgage_rates.fetch(cache, iso)
        return [{"iso3": iso, "date": r["date"], "rate_pct": r["rate"], "product": product, "source_id": source_id,
                 "provisional": 0} for r in rows]
    return fetch


def _price(iso, unit, source_id, r):
    return {"iso3": iso, "city": r["city"], "state": r["state"], "date": r["date"], "value": r["value"], "unit": unit,
            **home_sizes.BLANK, "sales": r.get("sales", ""), "source_id": source_id, "estimate": r.get("estimate", 0),
            "provisional": r.get("provisional", 0)}


def _rent(iso, unit, source_id, r):
    return {"iso3": iso, "city": r["city"], "date": r["date"], "value": r["value"], "unit": unit, "source_id": source_id,
            "estimate": r.get("estimate", 0), "provisional": r.get("provisional", 0)}


ADAPTERS = (
    *(Adapter(f"ecb_mir:own_currency_{iso}", RATES, (iso,), (S["ecb_mir"],), _rates(iso), 3) for iso in ECB),
    Adapter("bcb_sgs:own_currency", RATES, ("BRA",), (S["bcb_sgs"],), _rates("BRA"), 3),
    Adapter("pboc_mpr:own_currency", RATES, ("CHN",), (S["pboc_mpr"],), _rates("CHN"), 6),
    Adapter("oecd_taxing_wages:take_home", TAKE_HOME, src.OECD, (S["oecd_taxing_wages"],),
            lambda cache, done: [r for iso in src.OECD for r in src.oecd_take_home(cache, iso)], 24),
    Adapter("br_tax_law_2026:take_home", TAKE_HOME, ("BRA",), (S["br_tax_law_2026"],), lambda cache, done: src.br_rows()),
    Adapter("cn_tax_law:take_home", TAKE_HOME, ("CHN",), (S["cn_tax_law"],), lambda cache, done: src.cn_rows()),
    Adapter("oecd_taxing_wages:home_pay", HOME_PAY, AW_PAY, (S["oecd_taxing_wages"],),
            lambda cache, done: [src.oecd_pay(cache, iso) for iso in AW_PAY], 24),
    Adapter("ibge_sidra_5437:home_pay", HOME_PAY, ("BRA",), (S["ibge_sidra_5437"],), lambda cache, done: src.br_pay(cache), 6),
    Adapter("nbs_wages:home_pay", HOME_PAY, ("CHN",), (S["nbs_wages"],), lambda cache, done: src.cn_pay(cache), 24),
    Adapter("cbs_prices", PRICES, ("NLD",), (S["cbs_prices"], SIZES["cbs_stock_size"]),
            home_sizes.sized(lambda cache: [_price("NLD", "eur_average_home", "cbs_prices", r) for r in eu_west.nld_prices(cache)],
                   home_sizes.nld), 20),
    Adapter("dvf_stats", PRICES, ("FRA",), (S["dvf_stats"], SIZES["geo_dvf"]),
            home_sizes.sized(lambda cache: [_price("FRA", "eur_per_sqm", "dvf_stats", r) for r in eu_west.fra_prices(cache)],
                   home_sizes.fra), 12),
    Adapter("cso_rppr", PRICES, ("IRL",), (S["cso_rppr"], SIZES["cso_ber_floor_area"]),
            home_sizes.sized(lambda cache: [_price("IRL", "eur_first_home", "cso_rppr", r) for r in eu_west.irl_prices(cache)],
                   home_sizes.irl), 6),
    Adapter("cbs_housing_costs", RENTS, ("NLD",), (S["cbs_housing_costs"],),
            lambda cache, done: [_rent("NLD", "eur_per_month", "cbs_housing_costs", r) for r in eu_west.nld_rents(cache)], 30),
    Adapter("carte_loyers", RENTS, ("FRA",), (S["carte_loyers"],),
            lambda cache, done: [_rent("FRA", "eur_per_sqm", "carte_loyers", r) for r in eu_west.fra_rents(cache)], 30),
    Adapter("cso_rtb_rents", RENTS, ("IRL",), (S["cso_rtb_rents"],),
            # RIQ02 lags: in December 2026 its newest quarter was still October to December 2025 (table updated May 2026).
            lambda cache, done: [_rent("IRL", "eur_per_month", "cso_rtb_rents", r) for r in eu_west.irl_rents(cache)], 15),
    # Italy and Japan: the source modules give whole rows (price per m2 with the typical size, rent per m2 a month).
    Adapter("omi_report", PRICES, ("ITA",), (S["omi_report"],),
            lambda cache, done: home_sizes.from_rows(housing_ita.fetch_prices(cache)), 20),
    Adapter("omi_rents", RENTS, ("ITA",), (S["omi_rents"],), lambda cache, done: housing_ita.fetch_rents(cache), 20),
    Adapter("mlit_reinfolib", PRICES, ("JPN",), (S["mlit_reinfolib"],),
            lambda cache, done: home_sizes.from_rows(housing_jpn.fetch_prices(cache)), 9,
            local=housing_jpn.available),
    Adapter("estat_retail_rent", RENTS, ("JPN",), (S["estat_retail_rent"],), lambda cache, done: housing_jpn.fetch_rents(cache), 3),
    Adapter("ecb_deposits_eu_west:savings_account", SAVINGS, tuple(eu_west.DEPOSIT_AREAS), (S["ecb_deposits_eu_west"],),
            lambda cache, done: eu_west.deposits(cache), 6),
    Adapter("own_currency_rules", RULES, own.OWN, (), lambda cache, done: own.rules_rows()),
)

"""Take-home pay points, Scotland's income tax and student loans, and what savings earn."""
from __future__ import annotations

from ..sources import savings_returns, take_home, uk_more_tax
from . import Adapter, Table

TAKE_HOME = Table(
    "home_take_home", ("iso3", "region", "year", "gross", "net", "source_id"), ("iso3", "region", "year", "gross"),
    period="year", ranges={"year": (2025, 2035), "gross": (0, 20_000_000), "net": (0, 20_000_000)})
TAX_BANDS = Table(
    "home_tax_bands", ("iso3", "kind", "region", "over", "rate_pct", "period", "source_id"),
    ("iso3", "kind", "region", "over"), period="period",
    ranges={"over": (0, 1_000_000_000), "rate_pct": (0, 70)})  # Scotland reaches 67.5 while the allowance shrinks
SAVINGS = Table(
    "savings_returns", ("iso3", "kind", "rate_pct", "period", "label", "source_id"), ("iso3", "kind"),
    period="period", ranges={"rate_pct": (-2, 20)})

_BY_ID = {s["id"]: s for s in (*take_home.SOURCES, *uk_more_tax.SOURCES, *savings_returns.SOURCES)}


def _sources(*ids: str) -> tuple[dict, ...]:
    return tuple(_BY_ID[i] for i in ids)


ADAPTERS = (
    Adapter("de_tax_law_2026:take_home", TAKE_HOME, ("DEU",), _sources("de_tax_law_2026"), lambda cache, done: take_home.de_rows()),
    Adapter("us_tax_2026:take_home", TAKE_HOME, ("USA",), _sources("us_tax_2026"), lambda cache, done: take_home.us_rows()),
    Adapter("estv_tax_calculator:take_home", TAKE_HOME, ("CHE",), _sources("estv_tax_calculator"),
            lambda cache, done: take_home.che_rows()),
    Adapter("scottish_income_tax:uk_more_tax", TAX_BANDS, ("GBR",), _sources("scottish_income_tax", "uk_student_loans"),
            lambda cache, done: uk_more_tax.fetch(cache)),
    Adapter("ecb_deposit_rates:savings_account", SAVINGS, ("DEU", "GBR", "USA", "CHE", "IND"),
            _sources("ecb_deposit_rates", "boe_deposit_rates", "snb_deposit_rates", "rbi_deposit_rates",
                     "fdic_national_rates"),
            lambda cache, done: savings_returns.fetch_deposits(cache), max_age_months=6),
    Adapter("bmf_fund_example:share_fund", SAVINGS, ("DEU", "GBR", "USA", "CHE", "IND"),
            _sources("bmf_fund_example", "fca_projection_rate", "philadelphia_fed_spf", "estv_return_estimate",
                     "epfo_interest_rate"),
            lambda cache, done: savings_returns.fetch_funds(cache)),
)

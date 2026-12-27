""""Can I buy?" in every country of the site: the own-currency mode.

A country without its own home-price adapter still opens in its own country and currency. It has its own loan rate
(from the clean rate tables), its own take-home pay (OECD Taxing Wages, or the law), a starting pay from its own
statistics, and lending rules. Where no city price is open and official, the country is one place without a price:
the tool shows the dearest home the reader's pay and savings carry and answers any price they type.

The Netherlands, France and Ireland also have city prices and rents (pipeline/sources/eu_west.py), and so do Italy
and Japan (pipeline/sources/housing_ita.py, housing_jpn.py).

Rules are policy settings, not statistics. Each row says where it is set down. Where a country sets no rule we use one
assumption for all such countries, marked as an estimate (estimate = 1) and named "Our assumption".
"""
from __future__ import annotations

from .sources import housing_ita, housing_jpn

# The countries this mode adds to the tool, beside home.SHOWN. Spain, Portugal, Canada, Austria, Poland and Sweden have
# their own price, tax and rule adapters, so they are in home.SHOWN instead.
OWN = ("BRA", "CHN", "FRA", "IRL", "ITA", "JPN", "NLD")
PRICED = ("NLD", "FRA", "IRL", "ITA", "JPN")  # Italy and Japan: pipeline/sources/housing_ita.py, housing_jpn.py
NAMES = {"AUT": "Austria", "BRA": "Brazil", "CAN": "Canada", "CHN": "China", "ESP": "Spain", "FRA": "France",
         "IRL": "Ireland", "ITA": "Italy", "JPN": "Japan", "NLD": "Netherlands", "POL": "Poland", "PRT": "Portugal",
         "SWE": "Sweden"}
CURRENCY = {"AUT": "EUR", "BRA": "BRL", "CAN": "CAD", "CHN": "CNY", "ESP": "EUR", "FRA": "EUR", "IRL": "EUR",
            "ITA": "EUR", "JPN": "JPY", "NLD": "EUR", "POL": "PLN", "PRT": "EUR", "SWE": "SEK"}
# The age band of the starting pay, where home_pay.csv already holds a national young-adult series.
YOUNG_AGE = {"ESP": "25-34", "JPN": "25-34", "NLD": "25-34", "SWE": "25-34", "BRA": "25-39"}
# The central bank's inflation goal, for the rent-or-buy sum (prices and rents assumed to rise with it).
GOAL = {"AUT": 2, "ESP": 2, "FRA": 2, "IRL": 2, "ITA": 2, "NLD": 2, "PRT": 2, "SWE": 2, "CAN": 2, "JPN": 2,
        "POL": 2.5, "BRA": 3, "CHN": 2}
GOAL_SOURCE = ("Assumption: prices and rents rise with the central bank's inflation goal (European Central Bank, "
               "Riksbank, Bank of Canada and Bank of Japan 2%, Narodowy Bank Polski 2.5%, Banco Central do Brasil 3%; "
               "China: the government's consumer price goal of about 2%)")

ASSUME = "Our assumption, used for every country that sets no such rule: "
GENERIC = [
    # rule, value, unit, estimate, source
    ("max_payment_share_net", 35, "percent", 1, ASSUME + "the loan payment at most 35% of take-home pay"),
    ("stretched_payment_share_net", 40, "percent", 1, ASSUME + "above 40% of take-home pay is too much"),
    ("deposit_share", 20, "percent", 1, ASSUME + "own funds of 20% of the price, plus the buying costs"),
    ("loan_years", 25, "years", 1, ASSUME + "a loan over 25 years, repaid in equal monthly amounts"),
    ("fix_years", 5, "years", 1, ASSUME + "the rate stays the same for the first 5 years"),
    ("buying_cost_share", 5, "percent", 1, ASSUME + "taxes and fees when buying of about 5% of the price; the real "
     "figure depends on the region and the home"),
    ("upkeep_share", 1, "percent", 1, "Assumption: upkeep costs 1% of the price a year"),
    ("selling_cost_share", 3, "percent", 1, "Assumption: agent and legal fees of about 3% of the price when selling"),
]

# Where a country sets its own rule. Every other rule comes from GENERIC.
OWN_RULES = {
    "NLD": [
        ("deposit_share", 0, "percent", 0, "Dutch mortgage rules (Tijdelijke regeling hypothecair krediet): a loan of up "
         "to 100% of the home's value; the buying costs come from savings"),
        ("loan_years", 30, "years", 0, "Dutch tax law (Wet IB 2001, art. 3.119c): mortgage interest is deductible only on "
         "a loan repaid in full within 30 years. The deduction itself is not counted here"),
        ("fix_years", 10, "years", 1, "Our assumption: the rate is fixed for 10 years, the most common Dutch choice"),
        ("buying_cost_share", 1, "percent", 1, "Our assumption: notary, valuation and advice fees of about 1% of the price"),
        ("land_tax_share", 2, "percent", 0, "Dutch transfer tax (Wet op belastingen van rechtsverkeer, art. 14): 2% on a "
         "home the buyer will live in"),
        ("starter_price_limit", 555_000, "eur", 0, "Dutch transfer tax, starters' exemption 2026 (art. 15, first "
         "paragraph, under p): a buyer under 35 pays none on a first home worth up to €555,000"),
        ("selling_cost_share", 1.5, "percent", 1, "Our assumption: agent fees of about 1.5% of the price when selling"),
        ("max_payment_share_net", 35, "percent", 1, "Our assumption: the loan payment at most 35% of take-home pay. "
         "Dutch lenders follow tables set each year by the government (Nibud housing-cost ratios) by income and rate; "
         "they are not modelled here"),
    ],
    "FRA": [
        ("max_payment_share_net", 35, "percent", 0, "High Council for Financial Stability (HCSF), decision "
         "D-HCSF-2021-7, binding since January 2022: loan payments, insurance included, at most 35% of net income"),
        ("stretched_payment_share_net", 35, "percent", 0, "HCSF decision D-HCSF-2021-7: banks may go above 35% for "
         "only 20% of their new loans, mostly first homes; we count 35% as the limit"),
        ("loan_years", 25, "years", 0, "HCSF decision D-HCSF-2021-7: at most 25 years (27 for a new home)"),
        ("fix_years", 25, "years", 1, "Most French home loans have a rate fixed for the whole loan (Banque de France)"),
        ("deposit_share", 10, "percent", 1, "Our assumption: French banks usually ask for about 10% of the price as "
         "own funds, enough to pay the notary fees"),
        ("buying_cost_share", 7.5, "percent", 1, "Notaires de France: buying an older home costs about 7% to 8% of the "
         "price in transfer taxes and notary fees (about 2% to 3% for a new home)"),
        ("selling_cost_share", 5, "percent", 1, "Our assumption: an agent's fee of about 5% of the price when selling"),
    ],
    "IRL": [
        ("max_loan_income_multiple", 4, "times", 0, "Central Bank of Ireland mortgage measures (since January 2023): "
         "first-time buyers may borrow up to 4 times their yearly pay before tax; banks may go higher for some loans"),
        ("deposit_share", 10, "percent", 0, "Central Bank of Ireland mortgage measures: first-time buyers may borrow up "
         "to 90% of the price"),
        ("loan_years", 30, "years", 1, "Our assumption: a 30-year loan, common for first-time buyers in Ireland"),
        ("fix_years", 4, "years", 1, "Our assumption: the rate is fixed for 4 years"),
        ("land_tax_share", 1, "percent", 0, "Irish stamp duty on homes (Revenue): 1% up to €1 million"),
        ("buying_cost_share", 1, "percent", 1, "Our assumption: legal, valuation and survey fees of about 1% of the price"),
        ("selling_cost_share", 2, "percent", 1, "Our assumption: agent and legal fees of about 2% of the price when selling"),
    ],
    "ITA": housing_ita.RULES,
    "JPN": housing_jpn.RULES,
}


def rules_rows() -> list[dict]:
    out = []
    for iso in OWN:
        own = {r[0]: r for r in OWN_RULES.get(iso, [])}
        rows = [own.get(r[0], r) for r in GENERIC] + [r for name, r in own.items() if name not in {g[0] for g in GENERIC}]
        if "max_loan_income_multiple" in own:  # an income multiple replaces the payment test
            rows = [r for r in rows if not r[0].endswith("payment_share_net")]
        rows.append(("price_rent_growth", GOAL[iso], "percent", 1, GOAL_SOURCE))
        out += [{"iso3": iso, "rule": r, "region": "", "value": v, "unit": u, "estimate": e, "source": s}
                for r, v, u, e, s in rows]
    return out


RULE_ORDER = [r[0] for r in GENERIC] + ["max_loan_income_multiple", "land_tax_share", "starter_price_limit",
                                         "price_rent_growth"]

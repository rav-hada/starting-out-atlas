"""Data for the home-affordability tool ("Can I buy this home?"): rates, big-city prices and lending rules.

Clean tables (data/clean/), filled by the adapters in pipeline/adapters/home.py:
  home_rates.csv   monthly interest rate on a new home loan, per country
  home_rate_steps.csv  the same rate by how much of the price is borrowed (United Kingdom; Canada insured or not)
  home_prices.csv  big-city home prices: US median home value, German and Swiss sale prices per m2,
                   Indian bank valuations per sq ft, what British first-time buyers paid
  home_rents.csv   what a home rents for in the same cities (none for India: no official figure found)
  home_take_home.csv   pay before and after tax, points by region (Germany, United States, Switzerland)
  home_tax_bands.csv   income tax, National Insurance, student loan and purchase tax bands (United Kingdom, India)
  home_us_costs.csv    property tax and home insurance by US metro area (Census)
  home_pay.csv     pay before tax: young adults nationally; all ages by US metro area and UK city
  savings_returns.csv  what a savings account and a share fund earn
  home_cities.csv      India's big cities: listed without a price unless the RESIDEX switch adds one
  india_stamp_duty.csv stamp duty and registration fee by state, on the whole price
  home_places.csv      where each city is, to name the nearest ones a buyer can afford
  home_rules.csv   the lending rules and buying costs the tool applies, each with its legal or official source

Public file: public/data/home-affordability.json (schema: schemas/home-affordability.schema.json).
India's loan rate is read from a file saved by hand in data/manual/ (see pipeline/sources/home_rates.py).
"""
from __future__ import annotations

from collections import defaultdict

from . import own_currency as own
from .metric import metric, period as metric_period
from .sources import (census_homes, deutschlandatlas, eu_west, geonames, german_boards, home_prices, home_rates, home_rents,
                      home_sizes,
                      housing_aut_pol, housing_can, housing_esp, housing_ita, housing_jpn, housing_prt, housing_stretch,
                      india_property, india_tax, mortgage_rates, nbs_wages, oecd_wages, ons_rents, savings_returns,
                      take_home, uk_home, uk_more_tax, uk_pay, youth_pay)
from .sources import own_currency as own_sources

TABLES = ("home_rates", "home_rate_steps", "home_prices", "home_rents", "home_take_home", "home_tax_bands",
          "home_us_costs", "home_pay", "home_places", "home_rules", "savings_returns", "home_cities", "india_stamp_duty")
# The young-adult pay the tool starts from where no city figure exists: the age band each country publishes.
TYPICAL_AGE = {"GBR": "22-29", "USA": "25-34", "DEU": "25-54", "CHE": "under 30",
               "ESP": "25-34", "PRT": "all", "CAN": "all", "AUT": "all", "POL": "all", "SWE": "25-34",
               **{iso: own.YOUNG_AGE.get(iso, "all") for iso in own.OWN}}
AGE_SHOWN = {"under 30": "up to 29"}
PRICE_UNIT = {"IND": "inr_per_sqft_carpet"}  # of a city listed without a price
SAVINGS_KINDS = {"share_fund": "fund", "savings_account": "account"}  # the fund is the default, so it comes first
CURRENCY = {"USA": "USD", "DEU": "EUR", "IND": "INR", "CHE": "CHF", "GBR": "GBP", **own.CURRENCY}
NAMES = {"USA": "United States", "DEU": "Germany", "IND": "India", "CHE": "Switzerland", "GBR": "United Kingdom", **own.NAMES}
# Offered only with a sourced loan rate, price and lending limit.
SHOWN = ("DEU", "GBR", "USA", "CHE", "IND", "ESP", "PRT", "CAN", "AUT", "POL", "SWE")
# Every country of the site: the rest open in their own currency (pipeline/own_currency.py).
OWN_CURRENCY = own.OWN  # read inside make(), where `own` is India's own pay
# Where city prices are listed, and so where each city is placed on the map.
PLACED = SHOWN + own.PRICED
RULES_CHECKED = "2026-12"  # when a person last read the rules below against their sources; no feed exists for them

# Lending rules and buying costs. Policy settings, not statistics: each row names where it is set down.
# kind: share of take-home pay (net) or pay before tax (gross); 'estimate' marks a typical value, not a law.
RULES = [
    # iso3, rule, region, value, unit, estimate, source
    ("DEU", "max_payment_share_net", "", 35, "percent", 1,
     "Our assumption: the loan payment at most 35% of take-home pay. No law sets a limit. Deutsche Bundesbank, Financial "
     "Stability Report 2025: new loans take 31% of income on average"),
    ("DEU", "deposit_share", "", 20, "percent", 1,
     "Our assumption: own funds of 20% of the price, plus all buying costs. Deutsche Bundesbank, Financial Stability Report "
     "2025: buyers put in a little more than a fifth on average"),
    ("DEU", "notary_registry_share", "", 2.0, "percent", 1,
     "Notary and land registry fees under the GNotKG fee law, about 1.5-2% of the price"),
    ("DEU", "agent_share", "", 3.57, "percent", 1,
     "Agent fee: by law (BGB sections 656c-656d) a buyer of a flat or house pays at most half; usually 3.57% "
     "of the price, VAT included, lower in some states (about 2.98% in Bremen and Hesse)"),
    *[("DEU", "land_tax_share", st, v, "percent", 0,
       "Grunderwerbsteuer rate set by each state (Grunderwerbsteuergesetz section 11 and state laws)")
      for st, v in {"BW": 5.0, "BY": 3.5, "BE": 6.0, "BB": 6.5, "HB": 5.5, "HH": 5.5, "HE": 6.0, "MV": 6.0,
                    "NI": 5.0, "NW": 6.5, "RP": 5.0, "SL": 6.5, "SN": 5.5, "ST": 5.0, "SH": 6.5, "TH": 5.0}.items()],
    ("DEU", "initial_repayment_share", "", 2, "percent", 1,
     "Typical German initial repayment (Tilgung): 2% of the loan a year, on top of interest"),
    ("USA", "max_payment_share_gross", "", 28, "percent", 1,
     "US consumer regulator CFPB, home loan toolkit: housing payment (loan, tax, insurance) at or below 28% of pay before tax"),
    ("USA", "deposit_share", "", 20, "percent", 1,
     "US consumer regulator CFPB: with 20% down, a conventional loan needs no private mortgage insurance"),
    ("USA", "closing_cost_share", "", 3, "percent", 1,
     "US consumer regulator CFPB: closing costs are usually 2-5% of the price; we use 3%"),
    ("USA", "loan_years", "", 30, "years", 1, "A 30-year loan with a fixed rate, the most common US home loan"),
    ("USA", "max_debt_share_gross", "", 36, "percent", 1,
     "US consumer regulator CFPB, debt-to-income tool: the housing payment and all other monthly debts together at most 36% of pay "
     "before tax"),
    ("USA", "fix_years", "", 30, "years", 1, "The rate of the 30-year fixed mortgage never changes"),
    ("DEU", "fix_years", "", 10, "years", 1, "Our assumption: fixed for 10 years. The rate shown is for loans fixed for over 10 years; "
     "the borrower may leave after 10 years (BGB section 489)"),
    ("CHE", "fix_years", "", 10, "years", 0, "The rate shown is for a mortgage fixed for 10 years"),
    ("IND", "fix_years", "", 0, "years", 1, "Most Indian home loans have a floating rate, which can change at any time"),
    # United Kingdom
    ("GBR", "max_loan_income_multiple", "", 4.5, "times", 1,
     "Bank of England and FCA, policy statement PS19/26, October 2026: a loan of 4.5 times yearly pay before tax or more counts as "
     "high, and such loans should stay within 15% of new lending. Some lenders go higher for some buyers"),
    ("GBR", "deposit_share", "", 10, "percent", 1,
     "A 10% deposit. English Housing Survey 2025-26: 63% of first-time buyers put down less than 20%. 5% is possible at a higher rate"),
    ("GBR", "loan_years", "", 30, "years", 1,
     "A 30-year loan. English Housing Survey 2025-26: 62% of first-time buyers with a mortgage took 30 years or more"),
    ("GBR", "fix_years", "", 5, "years", 0, "The Bank of England rate shown is for loans fixed for 5 years"),
    ("GBR", "buying_fees", "", 1540, "gbp", 1,
     "Legal work, about £1,540 for a buyer (UK government, home buying and selling reform consultation). A survey and lender fees "
     "are not included"),
    ("CHE", "max_payment_share_gross", "", 33.3, "percent", 1,
     "Federal Office for Housing, on Swiss banks' usual limit: housing costs, counted at the test rate below, at most a third of pay "
     "before tax"),
    ("CHE", "test_rate", "", 5, "percent", 1,
     "Federal Office for Housing, on Swiss banks' usual test: whether you could still pay at a rate of about 5%"),
    ("CHE", "upkeep_share", "", 1, "percent", 1,
     "Federal Office for Housing, on Swiss banks' usual allowance for upkeep and running costs: 1% of the price a year"),
    ("CHE", "deposit_share", "", 20, "percent", 1,
     "Typical Swiss bank expectation: own funds of 20% of the price, as banks lend up to 80%"),
    ("CHE", "own_cash_share", "", 10, "percent", 0,
     "Swiss Bankers Association minimum requirements for mortgages, recognised by the regulator FINMA: at least 10% own "
     "funds, measured on the value the bank accepts for the home; money from the workplace pension does not count towards it"),
    ("CHE", "repay_down_to_share", "", 66.7, "percent", 0,
     "Swiss Bankers Association minimum requirements: the loan must fall to two thirds of the value the bank accepts for the home"),
    ("CHE", "repay_down_years", "", 15, "years", 0,
     "Swiss Bankers Association minimum requirements: two thirds must be reached within 15 years"),
    ("CHE", "notary_registry_share", "", 0.5, "percent", 1,
     "Typical notary and land registry fees, about 0.2% (Zurich) to 0.7% of the price; set by each canton"),
    ("CHE", "land_tax_share", "ZH", 0, "percent", 0, "Canton of Zurich: no property transfer tax since 2005"),
    ("CHE", "land_tax_share", "GE", 3, "percent", 0,
     "Canton of Geneva registration duty (LDE art. 33): 3%; a rebate for lower-priced main homes (Casatax) is not counted"),
    ("IND", "max_payment_share_net", "", 50, "percent", 1,
     "Our assumption: loan payments at most 50% of take-home pay. No official limit was found"),
    ("IND", "max_loan_share_upto_30l", "", 90, "percent", 0,
     "Reserve Bank of India loan-to-value cap: up to 90% of the price for loans up to Rs 30 lakh"),
    ("IND", "max_loan_share_30l_75l", "", 80, "percent", 0,
     "Reserve Bank of India loan-to-value cap: up to 80% for loans of Rs 30-75 lakh"),
    ("IND", "max_loan_share_over_75l", "", 75, "percent", 0,
     "Reserve Bank of India loan-to-value cap: up to 75% for loans above Rs 75 lakh"),
    ("IND", "tax_deduction", "", 75000, "inr", 0,
     "Income tax, new regime, tax year 2025-26: standard deduction for employees, taken off yearly pay before the bands"),
    ("IND", "tax_free_limit", "", 1200000, "inr", 0,
     "Income tax, new regime, tax year 2025-26: no tax up to Rs 12 lakh of taxable income; just above it, never more tax than the "
     "income over the limit"),
    ("IND", "tax_cess", "", 4, "percent", 0, "Health and education cess: 4% on top of the income tax"),
    ("IND", "typical_pay_month", "", 28808, "inr", 0,
     "Average monthly earnings of regular salaried employees in cities of over a million people, 2025 (statistics ministry MoSPI, "
     "labour force survey PLFS)"),
    ("IND", "loan_years", "", 20, "years", 1, "Our assumption: a 20-year loan"),
    # Where a payment stops being comfortable and becomes too much. Switzerland and India publish one limit only.
    ("DEU", "stretched_payment_share_net", "", 40, "percent", 1,
     "Our assumption: above 40% of take-home pay is too much. No law sets a limit; the regulator BaFin (notice 12/2026) counts 41% of "
     "new loans above 40% of income"),
    ("USA", "stretched_payment_share_gross", "", 35, "percent", 1,
     "US consumer regulator CFPB: consider keeping the mortgage at 28 to 35% of pay before tax"),
    # Rent or buy: the assumptions.
    *[(iso, "price_rent_growth", "", v, "percent", 1,
       "Assumption: prices and rents rise with the central bank's inflation goal (euro area, US and UK 2%, India 4%, Switzerland "
       "under 2%, taken as 1%)") for iso, v in {"DEU": 2, "USA": 2, "GBR": 2, "CHE": 1, "IND": 4}.items()],
    *[(iso, "upkeep_share", "", 1, "percent", 1, "Assumption: upkeep costs 1% of the price a year")
      for iso in ("DEU", "USA", "GBR", "IND")],
    ("DEU", "selling_cost_share", "", 3.57, "percent", 1, "Assumption: the seller pays the same agent fee as the buyer"),
    ("USA", "selling_cost_share", "", 6, "percent", 1, "Agent commission when selling: 5-6% of the price up to 2024, says the US Department of Justice; we use 6%"),
    ("GBR", "selling_cost_share", "", 2, "percent", 1, "Assumption: agent and legal fees of about 2% of the price when selling"),
    ("CHE", "selling_cost_share", "", 3, "percent", 1, "Typical Swiss agent fee paid by the seller, 2-3% of the price"),
    ("IND", "selling_cost_share", "", 2, "percent", 1, "Assumption: agent fee of 2% when selling; no official figure found"),
    *housing_esp.RULES,
    *housing_prt.RULES,
    *housing_can.RULES,
    *housing_aut_pol.RULES,
    ("AUT", "fix_years", "", 0, "years", 1,
     "Austrian mortgages mix fixed and variable terms; the European Central Bank rate shown covers all fixation periods"),
    ("AUT", "price_rent_growth", "", 2, "percent", 1,
     "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)"),
    ("AUT", "upkeep_share", "", 1, "percent", 1, "Assumption: upkeep costs 1% of the price a year"),
    ("AUT", "selling_cost_share", "", 3.6, "percent", 1,
     "Assumption: typical Austrian seller estate-agent commission (3% plus 20% VAT)"),
    ("POL", "fix_years", "", 0, "years", 1,
     "Polish mortgages are variable or periodically fixed (typically 5 years); the European Central Bank rate shown covers "
     "all fixation periods"),
    ("POL", "price_rent_growth", "", 2.5, "percent", 1,
     "Assumption: prices and rents rise with the National Bank of Poland's continuous inflation target (2.5%)"),
    ("POL", "upkeep_share", "", 1, "percent", 1, "Assumption: upkeep costs 1% of the price a year"),
    ("POL", "selling_cost_share", "", 2.5, "percent", 1,
     "Assumption: typical estate-agent fee paid by the seller in Poland (no statutory rate)"),
    *housing_stretch.RULES,
]

def rules_rows() -> list[dict]:
    return [{"iso3": i, "rule": r, "region": g, "value": v, "unit": u, "estimate": e, "source": s}
            for i, r, g, v, u, e, s in RULES]


# ---- public file ----

def _year_avg(rows, year: int) -> float | None:
    vals = [float(r["value"]) for r in rows if r["date"].startswith(str(year))]
    return sum(vals) / len(vals) if vals else None


def _size(p: dict) -> dict:
    """What the home behind a price is like, in the words of its source (pipeline/sources/home_sizes.py)."""
    out = {"kind": home_sizes.KIND[p["size_source_id"]], "source_id": p["size_source_id"],
           "period_label": _period_label(p["size_date"]), "clean_table": "data/clean/home_prices.csv"}
    if p.get("avg_size_sqm") not in ("", None):
        out["sqm"] = float(p["avg_size_sqm"])
    if p.get("flat_size_sqm") not in ("", None):
        out["flat_sqm"] = float(p["flat_size_sqm"])
    if p.get("typical_rooms") not in ("", None):
        out["rooms"] = float(p["typical_rooms"])
    if p.get("typical_bedrooms") not in ("", None):
        out["bedrooms"] = int(float(p["typical_bedrooms"]))
    if p.get("size_band_sqm"):
        out["band_sqm"] = [int(x) for x in p["size_band_sqm"].split("-")]
    return out


def _period_label(date: str) -> str:
    months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
              "November", "December"]
    if "-Q" in date:
        y, q = date.split("-Q")
        return f"{['January to March', 'April to June', 'July to September', 'October to December'][int(q) - 1]} {y}"
    # "2026-11" is a month, "2026-27" a tax year.
    if len(date) == 7 and date[4] == "-" and int(date[5:7]) <= 12:
        return f"{months[int(date[5:7]) - 1]} {date[:4]}"
    return date


def _city_period(date: str, source_id: str) -> tuple[str, str]:
    """(since, label) of a city price or rent. A quarter is that quarter alone, unless its source counts the 12 months
    up to it (Statistics Portugal), which is then "the year to" that quarter."""
    if source_id in housing_prt.ROLLING_12M:
        return "", metric_period(date)[1]
    return (date if "-Q" in date else ""), _period_label(date)


def _rate_quarter(row) -> str:
    """The federal mortgage database is quarterly and dates a quarter by its last month; "" for a monthly rate."""
    return f"{row['date'][:4]}-Q{int(row['date'][5:7]) // 3}" if row["source_id"] == "fhfa_nmdb" else ""


def _pay(t, iso: str) -> dict[tuple[str, str, str], dict]:
    """{(city, age, year): row} of one country; city "" is the whole country."""
    return {(r["city"], r["age"], r["date"]): r for r in t["home_pay"] if r["iso3"] == iso}


def _latest_pay(rows: dict, city: str, age: str) -> dict | None:
    years = [y for c, a, y in rows if (c, a) == (city, age)]
    return rows[city, age, max(years)] if years else None


# The order in the public file, whatever order the clean tables are in. US and UK cities: biggest first, as their
# sources list them; other countries by name. Tax bands: by nation, then the kind of tax, then the threshold.
CITY_ORDER = {"USA": [city for city, _ in census_homes.METROS.values()], "GBR": [c[0] for c in uk_home.CITIES.values()]}
BAND_REGIONS = ("", "ENG", "WAL", "SCT", "plan2", "plan4", "plan5")
BAND_KINDS = ("income_tax", "surcharge", "national_insurance", "student_loan", "stamp_duty", "stamp_duty_first", "stamp_first_limit",
              "stamp_duty_flat")


def _band_region(region: str | None) -> tuple[int, str]:
    """UK nations and student-loan plans in their own order, then other regions (Canadian provinces) by name."""
    return (BAND_REGIONS.index(region or ""), "") if (region or "") in BAND_REGIONS else (len(BAND_REGIONS), region)


RULE_ORDER = {(i, r, g): n for n, (i, r, g, *_) in enumerate(RULES)}
RULE_ORDER |= {(i, r, ""): len(RULES) + n for i in own.OWN for n, r in enumerate(own.RULE_ORDER)}


def _duty_bands(t, iso: str) -> list[dict]:
    """India's stamp duty and registration fee as tax bands of a state, or of one city ("MH/Pune") where its rate differs.
    Unlike other bands, the rate is on the whole price. A city takes its state's rows for a kind it has none of."""
    if iso != "IND":
        return []
    rows = list(t["india_stamp_duty"])
    for region in {r["state"] for r in rows if "/" in r["state"]}:
        own = {r["kind"] for r in rows if r["state"] == region}
        rows += [{**r, "state": region} for r in t["india_stamp_duty"]
                 if r["state"] == region.split("/")[0] and r["kind"] not in own]
    rows.sort(key=lambda r: (r["state"], r["kind"], float(r["over"])))
    return [{"kind": r["kind"], "region": r["state"], "over": float(r["over"]), "rate": float(r["rate_pct"]),
             **({"cap": float(r["cap_inr"])} if r["cap_inr"] not in ("", None) else {}),
             "estimate": str(r["estimate"]) == "1", "period_label": _period_label(r["period"]),
             "source_id": r["source_id"]} for r in rows]


def make(t: dict[str, list[dict]], built: str, sources: list[dict]) -> dict:
    from .adapters import india
    rates, prices = t["home_rates"], t["home_prices"]
    rules = sorted(t["home_rules"], key=lambda r: RULE_ORDER[r["iso3"], r["rule"], r["region"] or ""])
    rents = {(r["iso3"], r["city"]): r for r in sorted(t["home_rents"], key=lambda r: r["date"])}  # the latest wins
    places = {(r["iso3"], r["city"]): r for r in t["home_places"]}
    us_costs = {r["city"]: r for r in t["home_us_costs"]}
    countries = []
    used = set()
    # The own-currency countries come with their pay and take-home pay; a set of tables without them (the test fixtures) leaves
    # them out, as it leaves out a SHOWN country without a rate. The real build has every one of them.
    taxed = {r["iso3"] for r in t["home_take_home"]}
    for iso in SHOWN + tuple(i for i in OWN_CURRENCY if i in taxed and _latest_pay(_pay(t, i), "", TYPICAL_AGE[i])):
        pay = _pay(t, iso)
        rr = sorted((r for r in rates if r["iso3"] == iso), key=lambda r: r["date"])
        latest = rr[-1] if rr else None  # Japan: no loan rate may be shown, the reader types one
        quarter = _rate_quarter(latest) if latest else ""
        r2019 = [float(r["rate_pct"]) for r in rr if r["date"].startswith("2019")]
        by_city = defaultdict(list)
        for p in prices:
            if p["iso3"] == iso:
                by_city[p["city"]].append(p)
        states = {r["city"]: r["state"] for r in t["home_cities"] if r["iso3"] == iso}
        duties = ({r["state"] for r in t["india_stamp_duty"]} if iso == "IND"
                  else {r["region"] for r in [*rules, *t["home_tax_bands"]] if r["iso3"] == iso and "/" in (r["region"] or "")
                        and r.get("rule", r.get("kind")) in ("land_tax_share", "stamp_duty")})
        states = {city: f"{state}/{city}" if f"{state}/{city}" in duties else state for city, state in states.items()}
        cities = []
        for city in dict.fromkeys([*by_city, *states]):
            ps = sorted(by_city.get(city, []), key=lambda p: p["date"])
            if not ps:  # no price may be shown: the reader types their own
                c = {"name": city, "region": states[city], "unit": PRICE_UNIT[iso]}
                if place := places.get((iso, city)):
                    c["lat"], c["lon"] = float(place["lat"]), float(place["lon"])
                    used.add(place["source_id"])
                cities.append(c)
                continue
            last = ps[-1]
            # A source that gives the size on its own price rows (Italy, Japan) sizes them even from last-good rows.
            sized = [p if p.get("size_source_id") else {**p, "size_source_id": p["source_id"], "size_date": p["date"]}
                     for p in ps if p.get("size_source_id")
                     or (p["source_id"] in home_sizes.KIND and p.get("avg_size_sqm") not in ("", None))]
            estimate = str(last.get("estimate")) == "1"
            base_state = states.get(city, last["state"])
            city_region = f"{base_state}/{city}" if f"{base_state}/{city}" in duties else base_state
            since, label = _city_period(last["date"], last["source_id"])
            c = {"name": city, "region": city_region, "unit": last["unit"], "value": float(last["value"]),
                 "period": last["date"], "period_label": label,
                 "source_id": last["source_id"], "clean_table": "data/clean/home_prices.csv",
                 "metric": metric(unit=last["unit"], through=last["date"], since=since,
                                  estimate=estimate, provisional=str(last.get("provisional")) == "1")}
            if estimate:
                c["estimate"] = True
            b = _year_avg(ps, 2019)
            if b is not None:
                c["value_2019"] = round(b)
                used |= {p["source_id"] for p in ps if p["date"].startswith("2019")}
            if sized:
                c["size"] = _size(sized[-1])
                used.add(sized[-1]["size_source_id"])
            if last["unit"].endswith("_per_sqm"):
                # The price box starts from the size of the flats sold behind the price, where it is published.
                sold = sized and c["size"]["kind"].startswith("sold_")
                c["typical_size_sqm"] = round(c["size"]["sqm"], 2) if sold else None
            if rent := rents.get((iso, city)):
                since, label = _city_period(rent["date"], rent["source_id"])
                c["rent"] = {"value": float(rent["value"]), "unit": rent["unit"], "period_label": label,
                             "source_id": rent["source_id"], "clean_table": "data/clean/home_rents.csv",
                             "metric": metric(unit=rent["unit"], through=rent["date"], since=since,
                                              estimate=rent.get("estimate") in (1, "1"),
                                              provisional=rent.get("provisional") in (1, "1"))}
                used.add(rent["source_id"])
            if place := places.get((iso, city)):
                c["lat"], c["lon"] = float(place["lat"]), float(place["lon"])
                used.add(place["source_id"])
            if iso == "USA":
                k = us_costs[city]
                c["costs"] = {"property_tax_share": float(k["property_tax_share"]), "insurance_year": float(k["insurance_year"]),
                              "property_tax_at_least": k["property_tax_at_least"] == "1",
                              "period_label": k["date"], "source_id": k["source_id"], "clean_table": "data/clean/home_us_costs.csv",
                              "metric": metric(unit="usd_per_year", through=k["date"], estimate=False, provisional=False)}
                used.add(k["source_id"])
            if p := _latest_pay(pay, city, "all"):
                before = pay.get((city, "all", f"2019{p['date'][4:]}"))
                c["pay"] = {"value": float(p["value"]), "unit": p["unit"], "who": p["who"], "age": p["age"],
                            "period_label": _period_label(p["date"]), "source_id": p["source_id"],
                            "clean_table": "data/clean/home_pay.csv",
                            "metric": metric(unit=p["unit"], through=p["date"], estimate=False,
                                             provisional=str(p["provisional"]) == "1"),
                            **({"value_2019": float(before["value"])} if before else {})}
                used.add(p["source_id"])
            cities.append({k: v for k, v in c.items() if v is not None})
        order = CITY_ORDER.get(iso)
        cities.sort(key=(lambda c: order.index(c["name"])) if order else (lambda c: c["name"]))
        if not cities:  # no open city price: the whole country is one place, priced by the reader
            cities = [{"name": NAMES[iso], "region": "", "unit": "own_typed", "whole_country": True}]
        bands = [{"kind": b["kind"], "region": b["region"] or None, "over": float(b["over"]), "rate": float(b["rate_pct"]),
                  "period_label": _period_label(b["period"]), "source_id": b["source_id"]} for b in sorted(
            (b for b in t["home_tax_bands"] if b["iso3"] == iso),
            key=lambda b: (_band_region(b["region"]), BAND_KINDS.index(b["kind"]), float(b["over"])))]
        bands += _duty_bands(t, iso)
        used |= {b["source_id"] for b in bands}
        points = sorted((r for r in t["home_take_home"] if r["iso3"] == iso),
                        key=lambda r: (r["region"] or "", float(r["gross"])))
        points = [{"region": r["region"] or None, "gross": float(r["gross"]), "net": float(r["net"]),
                   "period_label": str(r["year"]), "source_id": r["source_id"]} for r in points]
        used |= {r["source_id"] for r in points}
        own = next((r for r in rules if r["iso3"] == iso and r["rule"] == "typical_pay_month"), None)
        if own:
            typical = {"value": float(own["value"]), "age": "all", "period_label": "2025",
                       "source_id": "mospi_plfs_cities", "who": "average salaried job in a city of over a million",
                       "metric": metric(unit="inr_per_month", through="2025", estimate=False, provisional=False)}
        else:
            p = _latest_pay(pay, "", TYPICAL_AGE[iso])
            typical = {"value": float(p["value"]) / 12, "age": AGE_SHOWN.get(p["age"], p["age"]),
                       "period_label": _period_label(p["date"]), "source_id": p["source_id"], "who": p["who"],
                       "metric": metric(unit=f"{CURRENCY[iso].lower()}_per_month", through=p["date"],
                                        since=p["date"] if "-Q" in p["date"] else "", estimate=False,
                                        provisional=str(p["provisional"]) == "1")}
        used.add(typical["source_id"])
        savings = [{"kind": SAVINGS_KINDS[r["kind"]], "rate": float(r["rate_pct"]), "label": r["label"],
                    "period_label": _period_label(r["period"]), "source_id": r["source_id"]}
                   for r in sorted((r for r in t["savings_returns"] if r["iso3"] == iso),
                                   key=lambda r: list(SAVINGS_KINDS).index(r["kind"]))]
        used |= {r["source_id"] for r in savings}
        latest_steps = [r for r in t["home_rate_steps"] if latest and r["iso3"] == iso and r["date"] == latest["date"]]
        priced_count = sum(1 for x in cities if "value" in x)
        if priced_count == len(cities):
            coverage: dict = {"state": "live"}
        elif priced_count > 0:
            coverage = {"state": "partial", **({"source": "NHB"} if iso == "IND" else {})}
        elif iso == "IND" and not india.SWITCH.on():
            coverage = {"state": "pending_permission", "reason": "awaiting_publisher_permission", "source": "NHB"}
        elif cities[0].get("whole_country"):
            coverage = {"state": "unavailable", "reason": "no_open_city_prices"}
        else:
            coverage = {"state": "unavailable", "reason": "no_city_prices"}
        countries.append({
            "iso3": iso, "name": NAMES[iso], "currency": CURRENCY[iso], "coverage": coverage,
            "rate": latest and {"value": float(latest["rate_pct"]), "period": latest["date"],
                     "period_label": _period_label(quarter or latest["date"]), "product": latest["product"],
                     "value_2019": round(sum(r2019) / len(r2019), 2) if r2019 else None,
                     "steps": [{"loan_share": float(r["loan_share"]), "value": float(r["rate_pct"])}
                               for r in sorted(latest_steps, key=lambda r: float(r["loan_share"]))],
                     "source_id": latest["source_id"], "clean_table": "data/clean/home_rates.csv",
                     "metric": metric(unit="percent_a_year", through=quarter or latest["date"], since=quarter,
                                      estimate=False, provisional=str(latest["provisional"]) == "1")},
            "typical_pay": {**typical, "value": round(typical["value"])},
            "tax_bands": bands,
            "take_home": points,
            "savings_returns": savings,
            "rules": [{"rule": r["rule"], "region": r["region"] or None, "value": float(r["value"]),
                       "unit": r["unit"], "estimate": str(r["estimate"]) == "1", "source": r["source"]}
                      for r in rules if r["iso3"] == iso and r["rule"] != "typical_pay_month"],
            "rules_checked": _period_label(RULES_CHECKED),
            "cities": cities,
        })
    used |= {c["rate"]["source_id"] for c in countries if c["rate"]} | {x["source_id"] for c in countries for x in c["cities"] if "source_id" in x}
    used |= {s["id"] for s in RULE_SOURCES}
    return {"meta": {"built": built, "sources": [{"id": s["id"], "name": s["name"], "url": s["url"], "kind": KIND.get(s["id"], "estimate")} for s in sources if s["id"] in used]}, "countries": countries}


# Published pages behind the bank rules, credit scores and rent-or-buy assumptions; credited like any other source.
RULE_SOURCES = [
    {"id": "pra_high_lti", "name": "Bank of England and FCA, PS19/26: loans of 4.5 times pay or more, October 2026",
     "url": "https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement"},
    {"id": "ehs_first_buyers", "name": "English Housing Survey 2025 to 2026, housing costs and first-time buyers",
     "url": "https://www.gov.uk/government/statistics/chapters-for-english-housing-survey-2025-to-2026-headline-findings-on-demographics-and-household-resilience/chapter-2-housing-costs-and-affordability"},
    {"id": "uk_buying_reform", "name": "UK government, home buying and selling reform: average legal costs",
     "url": "https://www.gov.uk/government/consultations/home-buying-and-selling-reform/home-buying-and-selling-reform"},
    {"id": "mospi_plfs_cities", "name": "Indian statistics ministry MoSPI, labour force survey 2025, cities of over a million",
     "url": "https://www.mospi.gov.in/uploads/latestReleases/latest_release_1782725204673_8c25a276-1b11-4737-b5b9-82061dad2ff8_Million_+cities-combined_Press_note.pdf"},
    {"id": "bundesbank_fsr", "name": "Deutsche Bundesbank, Financial Stability Report 2025",
     "url": "https://publikationen.bundesbank.de/publikationen-de/berichte-studien/finanzstabilitaetsberichte/finanzstabilitaetsbericht-2025-968826"},
    {"id": "bafin_homes", "name": "BaFin, supervisory notice 12/2026 on the German housing market",
     "url": "https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Aufsichtsmitteilung/2026/aufsichtsmitteilung_12_2026_Deutscher_Wohnimmobilienmarkt.html"},
    {"id": "cfpb", "name": "US Consumer Financial Protection Bureau, debt-to-income tool",
     "url": "https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf"},
    {"id": "cfpb_toolkit", "name": "US Consumer Financial Protection Bureau, home loan toolkit",
     "url": "https://files.consumerfinance.gov/f/documents/cfpb_your-home-loan-toolkit_print_2026-08.pdf"},
    {"id": "cfpb_pmi", "name": "US Consumer Financial Protection Bureau, private mortgage insurance",
     "url": "https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/"},
    {"id": "cfpb_costs", "name": "US Consumer Financial Protection Bureau, closing costs",
     "url": "https://www.consumerfinance.gov/owning-a-home/prepare/figure-out-how-much-you-want-to-spend/"},
    {"id": "doj_agents", "name": "US Department of Justice, statement on agent commissions",
     "url": "https://www.justice.gov/atr/media/1421661/dl?inline="},
    {"id": "bwo_rules", "name": "Swiss Federal Office for Housing, report on housing in old age: how banks test a home loan",
     "url": "https://www.bwo.admin.ch/dam/fr/sd-web/VGHH8lAetJB1/Sicherung_Wohnraum_im_Alter_DE_Bericht_final.pdf"},
    {"id": "niti_housing", "name": "NITI Aayog, framework for affordable housing, December 2025",
     "url": "https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf"},
    {"id": "schufa", "name": "SCHUFA, the new score and its classes",
     "url": "https://www.schufa.de/en/scoring-data/new-score/"},
    *housing_ita.RULE_SOURCES,
    *housing_jpn.RULE_SOURCES,
    *housing_esp.RULE_SOURCES,
    *housing_prt.RULE_SOURCES,
    *housing_can.RULE_SOURCES,
    *housing_aut_pol.RULE_SOURCES,
    *housing_stretch.RULE_SOURCES,
]
_ALL = (home_rates.SOURCES + home_prices.SOURCES + home_rents.SOURCES + uk_home.SOURCES + RULE_SOURCES
        + german_boards.SOURCES + take_home.SOURCES + list(own_sources.SOURCES.values()) + list(eu_west.SOURCES.values())
        + housing_ita.SOURCES + housing_jpn.SOURCES
        + [mortgage_rates.SOURCES[k] for k in ("bcb_sgs", "pboc_mpr")] + [nbs_wages.SOURCE] + uk_more_tax.SOURCES + savings_returns.SOURCES
        + housing_esp.SOURCES + housing_prt.SOURCES + housing_can.SOURCES + housing_aut_pol.SOURCES
        + housing_stretch.SOURCES + home_sizes.SOURCES
        + [mortgage_rates.SOURCES["fhfa_nmdb"], deutschlandatlas.SOURCE, ons_rents.SOURCE, india_tax.SOURCE,
           census_homes.SOURCE, uk_pay.SOURCE_AGE, uk_pay.SOURCE_CITY, oecd_wages.SOURCE,
           *(youth_pay.SOURCES[iso] for iso in TYPICAL_AGE if iso in youth_pay.SOURCES), india_property.DUTY_SOURCE,
           geonames.SOURCE])
SOURCES = list({s["id"]: s for s in _ALL}.values())

# Who publishes it: a public office or central bank, or a company, portal or research group. Everything else is a guide.
KIND = {**dict.fromkeys((s["id"] for s in SOURCES), "official"),
        **dict.fromkeys(("schufa", "geonames", "ifp_fpcanada_pag"), "market")}

"""Take-home pay of a single employee without children, tax year 2026: Germany, the United States and Switzerland.

Rows are points (a year, local currency) that the site joins with straight lines. They are placed so that the line is
within 0.2% of the worked-out take-home pay, from nothing to at least six times average pay, with a pair of points at
every step in a law (a charge that starts all at once).

Germany: worked out here from the law. Income tax: section 32a EStG. Surcharge: sections 3 and 4 SolzG 1995.
Deductions: sections 9a, 10, 10c and 39b EStG. Low-pay band: section 20 (2) and (2a) SGB IV. Ceilings and rates:
Federal Government, contribution ceilings 2026; Federal Health Ministry, average additional rate 2.9%.
United States: federal figures from IRS Rev. Proc. 2025-32 (brackets, standard deduction, earned income credit),
IRS Publication 15 (Social Security wage base 184,500) and IRS Topic 751 (Medicare). State and city figures are read by
hand into data/manual/us_state_tax.json. Region "" is federal tax and payroll tax only; a state code adds that state;
"ST/City" adds the city's own charge and applies to people who live inside the city.
Switzerland: the Federal Tax Administration's tax calculator, fetched by refresh_che() and kept in
data/manual/che_estv_take_home.json.

Routes tested (25 December 2026): gesetze-im-internet.de, irs.gov, state revenue pages and the calculator's JSON service
work. Refused to scripts: ssa.gov, mass.gov, michigan.gov, tax.colorado.gov, azdor.gov (see the manual file). The German
Finance Ministry's calculator interface is for testing programs only; it is used to check this module, not to feed it.
OECD Taxing Wages has only three pay levels, so it serves as a check.
"""
from __future__ import annotations

import json
import time
import urllib.request

from ..config import MANUAL, USER_AGENT, write_text

YEAR = 2026
SOURCES = [
    {"id": "de_tax_law_2026", "name": "German tax and social insurance law, 2026",
     "url": "https://www.gesetze-im-internet.de/estg/__32a.html"},
    {"id": "us_tax_2026", "name": "US Internal Revenue Service and state revenue departments, 2026",
     "url": "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf"},
    {"id": "estv_tax_calculator", "name": "Swiss Federal Tax Administration, tax calculator",
     "url": "https://swisstaxcalculator.estv.admin.ch/"},
]
US_FILE = MANUAL / "us_state_tax.json"
CHE_FILE = MANUAL / "che_estv_take_home.json"


def progressive(brackets, amount: float) -> float:
    """brackets: [[taxable income above, percent], ...] from low to high."""
    tax = 0.0
    for i, (over, rate) in enumerate(brackets):
        top = brackets[i + 1][0] if i + 1 < len(brackets) else float("inf")
        tax += max(0.0, min(amount, top) - over) * rate / 100
    return tax


def step(table, amount: float) -> float:
    """[[above, value], ...]: the value of the last row whose threshold the amount exceeds (the first row from 0)."""
    value = table[0][1]
    for above, v in table[1:]:
        if amount > above:
            value = v
    return value


# ---- Germany ----

DE = {
    "pension": 18.6, "unemployment": 2.6, "health": 14.6, "health_extra": 2.9, "care": 3.6, "childless": 0.6,
    "pension_ceiling": 101_400, "health_ceiling": 69_750, "minijob_month": 603, "midijob_month": 2_000,
    "midijob_factor": 0.6619, "work_allowance": 1_230, "special_allowance": 36, "other_insurance_cap": 1_900,
    "soli_free": 20_350, "soli_rate": 5.5, "soli_glide": 11.9,
}


def de_income_tax(taxable: float) -> int:
    """Section 32a (1) EStG, from assessment year 2026. Taxable income and tax are whole euros, rounded down."""
    x = int(taxable)
    if x <= 12_348:
        return 0
    if x <= 17_799:
        y = (x - 12_348) / 10_000
        return int((914.51 * y + 1_400) * y)
    if x <= 69_878:
        z = (x - 17_799) / 10_000
        return int((173.10 * z + 2_397) * z + 1_034.87)
    return int(0.42 * x - 11_135.63) if x <= 277_825 else int(0.45 * x - 19_470.38)


def de_soli(tax: float) -> float:
    if tax <= DE["soli_free"]:
        return 0.0
    return int(min(tax * DE["soli_rate"], (tax - DE["soli_free"]) * DE["soli_glide"])) / 100


def de_contributions(gross: float) -> dict[str, float]:
    """The employee's share a year: childless, 23 or older, outside Saxony, statutory insurance, average extra rate.
    Up to 603 euros a month (minijob) the employee opts out of the pension share and pays nothing. From there to 2,000
    euros (low-pay band) the share is worked out on a reduced amount that starts at zero."""
    month = gross / 12
    health_rate = (DE["health"] + DE["health_extra"]) / 2
    if month <= DE["minijob_month"]:
        return {"pension": 0.0, "unemployment": 0.0, "health": 0.0, "care": 0.0}
    if month < DE["midijob_month"]:
        g, top, f = DE["minijob_month"], DE["midijob_month"], DE["midijob_factor"]
        total_base = 12 * (f * g + (top / (top - g) - g / (top - g) * f) * (month - g))
        own_base = 12 * (top / (top - g)) * (month - g)
        pension_base = health_base = own_base
        childless_base = total_base
    else:
        pension_base = min(gross, DE["pension_ceiling"])
        health_base = childless_base = min(gross, DE["health_ceiling"])
    return {"pension": pension_base * DE["pension"] / 200, "unemployment": pension_base * DE["unemployment"] / 200,
            "health": health_base * health_rate / 100,
            "care": health_base * DE["care"] / 200 + childless_base * DE["childless"] / 100}


def de_tax(gross: float) -> float:
    """Income tax and surcharge for the year, as assessed with the lump sums and the insurance actually paid."""
    paid = de_contributions(gross)
    # Health insurance counts without the part that pays for sick pay: 7.0% plus half the extra rate (section 39b).
    health = paid["health"] * (7.0 + DE["health_extra"] / 2) / ((DE["health"] + DE["health_extra"]) / 2)
    basic = health + paid["care"]
    jobless = max(0.0, min(paid["unemployment"], DE["other_insurance_cap"] - basic))
    taxable = gross - DE["work_allowance"] - DE["special_allowance"] - paid["pension"] - basic - jobless
    tax = de_income_tax(max(0.0, taxable))
    return tax + de_soli(tax)


def de_net(gross: float) -> float:
    if gross <= 12 * DE["minijob_month"]:
        return gross
    return gross - sum(de_contributions(gross).values()) - de_tax(gross)


DE_KINKS = (12 * 603, 12 * 603 + 1, 12 * 2_000 - 1, 12 * 2_000, 69_750, 101_400)


# ---- United States ----

US = {
    "standard_deduction": 16_100,
    "brackets": [[0, 10], [12_400, 12], [50_400, 22], [105_700, 24], [201_775, 32], [256_225, 35], [640_600, 37]],
    "social_security": 6.2, "wage_base": 184_500, "medicare": 1.45, "extra_medicare": 0.9, "extra_medicare_over": 200_000,
    # Earned income credit without children (ages 25 to 64).
    "credit_rate": 7.65, "credit_most": 664, "credit_full_at": 8_680, "credit_shrinks_from": 10_860,
}


def us_federal_tax(gross: float) -> float:
    """Federal income tax after the earned income credit; negative when the credit is paid out."""
    tax = progressive(US["brackets"], max(0.0, gross - US["standard_deduction"]))
    rate = US["credit_rate"] / 100
    credit = max(0.0, min(min(gross, US["credit_full_at"]) * rate, US["credit_most"])
                 - max(0.0, gross - US["credit_shrinks_from"]) * rate)
    return tax - credit


def us_payroll(gross: float) -> float:
    return (min(gross, US["wage_base"]) * US["social_security"] + gross * US["medicare"]
            + max(0.0, gross - US["extra_medicare_over"]) * US["extra_medicare"]) / 100


def us_regions() -> dict:
    return json.loads(US_FILE.read_text(encoding="utf-8"))["regions"]


def us_state_tax(gross: float, key: str, regions: dict) -> float:
    """State income tax plus the employee's compulsory state payroll charges (and the city's, for "ST/City")."""
    entry = regions[key]
    if "extends" in entry:
        return us_state_tax(gross, entry["extends"], regions) + us_city_tax(gross, entry, regions)
    brackets = entry["brackets"]
    charges = sum(min(min(gross, p.get("wage_cap", gross)) * p["rate_pct"] / 100, p.get("max", float("inf")))
                  for p in entry.get("payroll", ()))
    if not brackets:
        return charges
    deduction = entry.get("std_deduction", 0)
    if limit := entry.get("deduction_limit"):
        cut = (max(0.0, min(gross, limit["second_over"]) - limit["over"]) * limit["rate_pct"]
               + max(0.0, gross - limit["second_over"]) * limit["second_rate_pct"]) / 100
        deduction -= min(cut, deduction * limit["most_share_pct"] / 100)
    if "exemption" in entry:
        deduction += step(entry["exemption"], gross)
    if most := entry.get("fica_deduction_max"):
        deduction += min(most, min(gross, US["wage_base"]) * US["social_security"] / 100 + gross * US["medicare"] / 100)
    if table := entry.get("federal_tax_subtraction"):
        deduction += min(max(0.0, us_federal_tax(gross)), step(table, gross))
    taxable = max(0.0, gross - deduction)
    tax = progressive(brackets, taxable)
    if rec := entry.get("recapture"):
        # New York takes back the low brackets from high incomes, phased in over 50,000 (worksheets 7 and 8).
        if gross > rec["start"]:
            if taxable <= rec["flat_to_taxable"]:
                flat = taxable * rec["flat_rate_pct"] / 100
                tax += max(0.0, flat - tax) * min(1.0, (gross - rec["start"]) / rec["phase"])
            else:
                tax += rec["base"] + rec["benefit"] * min(1.0, max(0.0, gross - rec["flat_to_taxable"]) / rec["phase"])
    if "credit" in entry and gross <= entry.get("credit_agi_limit", float("inf")):
        tax = max(0.0, tax - entry["credit"])
    if "no_tax_up_to" in entry:
        if gross <= entry["no_tax_up_to"]:
            tax = 0.0
        elif gross <= entry["limited_income_up_to"]:
            tax = min(tax, (gross - entry["no_tax_up_to"]) * entry["limited_income_rate_pct"] / 100)
    tax += taxable * entry.get("local_rate_pct", 0) / 100
    return tax + charges


def us_city_tax(gross: float, entry: dict, regions: dict) -> float:
    city, state = entry["city"], regions[entry["extends"]]
    taxable = max(0.0, gross - state.get("std_deduction", 0))
    tax = 0.0
    if "brackets" in city:  # New York City, on state taxable income, less the school tax credits
        tax = progressive(city["brackets"], taxable)
        if gross <= city["school_credit_income_limit"]:
            tax -= city["school_credit"]
        if taxable <= city["reduction_income_limit"]:
            tax -= progressive(city["reduction"], taxable)
        tax = max(0.0, tax)
    tax += max(0.0, gross - city.get("exemption", 0)) * city.get("wage_rate_pct", 0) / 100
    if "fee" in city and gross >= city["fee_from"]:
        tax += city["fee"]
    tax += sum(max(0.0, taxable - over) * rate / 100 for over, rate in city.get("surtaxes", ()))
    return tax


def us_net(gross: float, region: str = "", regions: dict | None = None) -> float:
    net = gross - us_federal_tax(gross) - us_payroll(gross)
    if region:
        net -= us_state_tax(gross, region, regions or us_regions())
    return min(net, gross)


def us_kinks(region: str, regions: dict) -> list[float]:
    d = US["standard_deduction"]
    kinks = [US["credit_full_at"], US["credit_shrinks_from"], 19_540, US["wage_base"], US["extra_medicare_over"],
             *(d + over for over, _ in US["brackets"])]
    entry = regions.get(region)
    while entry:
        base = regions[entry["extends"]] if "extends" in entry else entry
        allowance = base.get("std_deduction", 0) + (base["exemption"][0][1] if "exemption" in base else 0)
        kinks += [allowance + over for over, _ in base.get("brackets", ())]
        steps = [t for t, _ in entry.get("exemption", [])[1:]] + [t for t, _ in entry.get("federal_tax_subtraction", [])[1:]]
        steps += [entry[k] for k in ("no_tax_up_to", "credit_agi_limit") if k in entry]
        if "fee_from" in entry.get("city", {}):
            steps.append(entry["city"]["fee_from"] - 1)
        if "school_credit_income_limit" in entry.get("city", {}):
            steps += [entry["city"]["school_credit_income_limit"], entry["city"]["reduction_income_limit"] + d / 2]
        kinks += [x for t in steps for x in (t, t + 1)]
        entry = regions[entry["extends"]] if "extends" in entry else None
    return kinks


# ---- points ----

def points(net, top: int, kinks=(), start_step: int = 5_000, tolerance: float = 0.002) -> list[tuple[int, int]]:
    """(gross, net) points from 0 to `top` whose straight lines stay within `tolerance` of net(gross)."""
    seen: dict[int, float] = {}

    def at(x: int) -> float:
        if x not in seen:
            seen[x] = net(x)
        return seen[x]

    def off(a: int, b: int, x: int) -> bool:
        guess = at(a) + (at(b) - at(a)) * (x - a) / (b - a)
        return abs(guess - at(x)) > max(1.5, tolerance * abs(at(x)))

    knots = {0, top, *range(0, top, start_step), *(int(k) for k in kinks if 0 < k < top)}
    work = list(zip(sorted(knots), sorted(knots)[1:]))
    while work:
        a, b = work.pop()
        if b - a > 1 and any(off(a, b, x) for x in {a + (b - a) // 4, (a + b) // 2, b - (b - a) // 4} - {a, b}):
            m = (a + b) // 2
            knots.add(m)
            work += [(a, m), (m, b)]
    # Drop every point whose neighbours already describe all that was worked out between them.
    kept, samples = sorted(knots), sorted(seen)
    i = 1
    while i < len(kept) - 1:
        a, b = kept[i - 1], kept[i + 1]
        if not any(off(a, b, x) for x in samples if a < x < b):
            del kept[i]
        else:
            i += 1
    return [(x, round(at(x))) for x in kept]


def _row(iso3: str, region: str, gross: int, net: int, source_id: str) -> dict:
    return {"iso3": iso3, "region": region, "year": YEAR, "gross": gross, "net": net, "source_id": source_id}


def de_rows() -> list[dict]:
    return [_row("DEU", "", g, n, "de_tax_law_2026") for g, n in points(de_net, 500_000, DE_KINKS)]


def us_rows() -> list[dict]:
    regions = us_regions()
    return [_row("USA", region, g, n, "us_tax_2026") for region in ("", *sorted(regions))
            for g, n in points(lambda x: us_net(x, region, regions), 500_000, us_kinks(region, regions))]


def che_rows(path=CHE_FILE) -> list[dict]:
    """A canton's own region, and "" (the whole country) as Zurich, the place OECD Taxing Wages uses."""
    saved = json.loads(path.read_text(encoding="utf-8"))
    return [_row("CHE", region, p["gross"], p["net"], "estv_tax_calculator")
            for region, canton in (("", "ZH"), ("GE", "GE"), ("ZH", "ZH"))
            for p in saved["places"][canton]["points"]]


def fetch(cache=None) -> list[dict]:
    return de_rows() + us_rows() + che_rows()


# ---- Switzerland: fetched by hand ----

ESTV = ("https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/"
        "API_calculateDetailedTaxes")
CHE_PLACES = {"ZH": (800100000, "Zürich, 8001"), "GE": (120100000, "Genève, 1201")}
AGE = 30


def che_request(location: int, gross: int) -> dict:
    """Single, no children, no church, no wealth, gross employment income."""
    return {"SimKey": None, "TaxYear": YEAR, "TaxLocationID": location, "Relationship": 1, "Confession1": 5,
            "Confession2": 0, "Children": [], "Fortune": 0, "Revenue1": gross, "RevenueType1": 1, "Age1": AGE}


def che_net(response: dict) -> float:
    """Gross less all income taxes and the old-age and unemployment contributions, as OECD Taxing Wages counts. The
    occupational pension and non-work accident premiums on a payslip are not taxes and are not taken off."""
    pay = response["IncomeP1"]
    # Zurich and Geneva charge a small flat personal tax even on tiny incomes; take-home pay never goes below nothing.
    return max(0, pay["GrossIncome"] - response["TotalTax"] - pay["AIOContribution"] - pay["ALVContribution"])


def refresh_che(path=CHE_FILE, pause: float = 0.2) -> None:
    """Ask the calculator for enough points and save them with the full answer at a few incomes."""
    out = {"about": "Federal Tax Administration tax calculator, asked by pipeline.sources.take_home.refresh_che().",
           "url": ESTV, "tax_year": YEAR, "checked": time.strftime("%Y-%m-%d"), "places": {}}
    for canton, (location, name) in CHE_PLACES.items():
        answers: dict[int, dict] = {}

        def net(gross: int) -> float:
            if gross == 0:
                return 0.0
            req = urllib.request.Request(ESTV, data=json.dumps(che_request(location, gross)).encode(),
                                         headers={"User-Agent": USER_AGENT, "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as reply:
                answers[gross] = json.load(reply)["response"]
            if answers[gross]["IncomeP1"]["GrossIncome"] != gross:
                raise ValueError("tax calculator: it did not take the income; the request's field names changed")
            time.sleep(pause)
            return che_net(answers[gross])

        pts = points(net, 660_000, (2_500, 22_680, 148_200), start_step=10_000, tolerance=0.002)
        for gross in (30_000, 50_000, 67_000, 100_000):
            net(gross)
        out["places"][canton] = {
            "location": name, "points": [{"gross": g, "net": n} for g, n in pts],
            "examples": {str(g): {"total_tax": answers[g]["TotalTax"], **answers[g]["IncomeP1"]}
                         for g in (30_000, 50_000, 67_000, 100_000)}}
    write_text(path, json.dumps(out, indent=1, ensure_ascii=False) + "\n")

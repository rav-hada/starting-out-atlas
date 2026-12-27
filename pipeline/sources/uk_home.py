"""United Kingdom, for "Can I buy?": first-time-buyer prices, rents and tax bands. No keys.

Routes tested (24 December 2026), AGENTS.md rule 6:
- Prices: HM Land Registry, UK House Price Index, file "First Time Buyer / Former Owner Occupied", one a month at a dated
  address, every month since 2012 inside: works (5 MB). It covers Great Britain, not Northern Ireland, so no Belfast.
- Rents are in uk_rents_like.py (ONS Price Index of Private Rents, two bedrooms).
- Income tax, National Insurance and stamp duty: gov.uk content API: works. Wales: gov.wales page: works.
  Scotland: revenue.scot answers 429 to scripts; the Scottish Budget 2026-27 on gov.scot carries the same table: works.
Scotland's own income tax and the student loan repayments are in uk_more_tax.py.
"""
from __future__ import annotations

import csv
import html
import io
import json
import re
from datetime import date, timedelta


from ..cache import not_published

SOURCES = [
    {"id": "uk_hpi_ftb", "name": "HM Land Registry, UK House Price Index: first-time buyers",
     "url": "https://www.gov.uk/government/collections/uk-house-price-index-reports"},
    {"id": "uk_income_tax", "name": "GOV.UK, Income Tax rates and Personal Allowances",
     "url": "https://www.gov.uk/income-tax-rates"},
    {"id": "uk_national_insurance", "name": "GOV.UK, National Insurance rates and categories",
     "url": "https://www.gov.uk/national-insurance-rates-letters"},
    {"id": "uk_stamp_duty", "name": "GOV.UK, Stamp Duty Land Tax: residential rates",
     "url": "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates"},
    {"id": "wales_ltt", "name": "Welsh Government, Land Transaction Tax rates and bands",
     "url": "https://www.gov.wales/land-transaction-tax-rates-and-bands"},
    {"id": "scotland_lbtt", "name": "Scottish Government, Scottish Budget 2026 to 2027: tax policy",
     "url": "https://www.gov.scot/publications/scottish-budget-2026-2027/pages/4/"},
]
FTB_URL = ("https://publicdata.landregistry.gov.uk/market-trend-data/house-price-index-data/"
           "First-Time-Buyer-Former-Owner-Occupied-{month}.csv")
TAX_URL = "https://www.gov.uk/api/content/income-tax-rates"
NI_URL = "https://www.gov.uk/api/content/national-insurance-rates-letters"
SDLT_URL = "https://www.gov.uk/api/content/stamp-duty-land-tax/residential-property-rates"

# Land Registry area code -> (name shown, nation that sets the purchase tax, ONS rent area)
CITIES = {
    "E12000007": ("London", "ENG", "E12000007"), "E08000025": ("Birmingham", "ENG", "E08000025"),
    "E08000035": ("Leeds", "ENG", "E08000035"), "S12000049": ("Glasgow", "SCT", "S33000009"),
    "E08000039": ("Sheffield", "ENG", "E08000039"), "E08000003": ("Manchester", "ENG", "E08000003"),
    "S12000036": ("Edinburgh", "SCT", "S33000011"), "E08000012": ("Liverpool", "ENG", "E08000012"),
    "E06000023": ("Bristol", "ENG", "E06000023"), "W06000015": ("Cardiff", "WAL", "W06000015"),
    "E06000016": ("Leicester", "ENG", "E06000016"), "E08000026": ("Coventry", "ENG", "E08000026"),
    "E08000021": ("Newcastle upon Tyne", "ENG", "E08000021"), "E06000043": ("Brighton", "ENG", "E06000043"),
    "E06000026": ("Plymouth", "ENG", "E06000026"), "E06000045": ("Southampton", "ENG", "E06000045"),
    "E06000044": ("Portsmouth", "ENG", "E06000044"), "E06000038": ("Reading", "ENG", "E06000038"),
    "E06000010": ("Hull", "ENG", "E06000010"), "W06000011": ("Swansea", "WAL", "W06000011"),
    "E07000178": ("Oxford", "ENG", "E07000178"), "E07000008": ("Cambridge", "ENG", "E07000008"),
    "E06000014": ("York", "ENG", "E06000014"), "E07000148": ("Norwich", "ENG", "E07000148"),
}


def parse_prices(text: str) -> list[dict]:
    """Average price first-time buyers paid, by month from 2019, for the cities above."""
    out = []
    for r in csv.DictReader(io.StringIO(text)):
        if r["Area_Code"] in CITIES and r["Date"] >= "2019" and r["First_Time_Buyer_Average_Price"]:
            name, nation, _ = CITIES[r["Area_Code"]]
            out.append({"city": name, "state": nation, "date": r["Date"][:7],
                        "value": round(float(r["First_Time_Buyer_Average_Price"]))})
    missing = {c[0] for c in CITIES.values()} - {r["city"] for r in out}
    if missing:
        raise ValueError(f"UK HPI: no first-time-buyer price for {', '.join(sorted(missing))}; codes changed")
    order = [c[0] for c in CITIES.values()]
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


def _months_back(today: date):
    first = today.replace(day=1)
    for _ in range(6):
        first = (first - timedelta(days=1)).replace(day=1)
        yield f"{first:%Y-%m}"


def _is_prices(body: bytes) -> None:
    if not body.lstrip(b"\xef\xbb\xbf").startswith(b"Date,Region_Name,Area_Code,First_Time_Buyer_Average_Price"):
        raise ValueError("not the first-time-buyer file")


def fetch_prices(cache, today: date | None = None) -> list[dict]:
    """The newest monthly file; each one carries the whole history. A month not out yet answers 404."""
    if cache.offline:
        saved = sorted(cache.raw_dir.glob("uk_hpi_ftb_*.csv"))
        if not saved:
            raise ValueError("no uk_hpi_ftb_YYYY-MM.csv in data/raw")
        return parse_prices(saved[-1].read_text())
    for month in _months_back(today or date.today()):
        try:
            return parse_prices(cache.text(FTB_URL.format(month=month), f"uk_hpi_ftb_{month}.csv", check=_is_prices))
        except Exception as exc:  # try the month before
            if not not_published(exc):
                cache.note("uk_hpi_ftb", f"the {month} file could not be read ({exc}); trying the month before")
    raise ValueError("UK HPI: no first-time-buyer file in the last six months")


# ---- tax bands ----

def _text(markup: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", markup))).strip()


def _tables(markup: str) -> list[list[list[str]]]:
    return [[[_text(c) for c in re.findall(r"<t[dh](?:\s[^>]*)?>(.*?)</t[dh]>", row, re.S)]
             for row in re.findall(r"<tr[^>]*>(.*?)</tr>", table, re.S)]
            for table in re.findall(r"<table.*?</table>", markup, re.S)]


def _part(body: str, title: str) -> str:
    """One part of a gov.uk guide, as HTML."""
    details = json.loads(body)["details"]
    for p in details.get("parts") or []:
        if p["title"] == title:
            b = p["body"]
            return b if isinstance(b, str) else "".join(x.get("content", "") for x in b)
    raise ValueError(f"gov.uk: no part called {title!r}; the guide changed")


def _pounds(text: str) -> list[float]:
    """'£925,001 to £1.5 million' -> [925001, 1500000]"""
    return [float(n.replace(",", "")) * (1_000_000 if m else 1)
            for n, m in re.findall(r"£([\d,]+(?:\.\d+)?)( million)?", text)]


def _percent(text: str) -> float:
    if text.lower() in ("zero", "nil"):
        return 0.0
    return float(re.search(r"([\d.]+)\s*%", text).group(1))


def _tax_year(text: str) -> str:
    m = re.search(r"6 April (\d{4}) to 5 April (\d{4})", text)
    if not m:
        raise ValueError("gov.uk: no tax year on the page")
    return f"{m.group(1)}-{m.group(2)[2:]}"


def _band(kind, region, over, rate, period, source_id) -> dict:
    return {"iso3": "GBR", "kind": kind, "region": region, "over": round(over), "rate_pct": rate, "period": period,
            "source_id": source_id}


def parse_income_tax(body: str) -> list[dict]:
    """Yearly pay above `over` is taxed at `rate_pct`. Above £100,000 the tax-free amount shrinks by £1 for every £2,
    so each extra pound there is taxed one and a half times until it is gone."""
    part = _part(body, "Current rates and allowances")
    period = _tax_year(_text(part))
    rows = {r[0]: r for r in _tables(part)[0] if len(r) == 3}
    free = _pounds(rows["Personal Allowance"][1])[-1]
    higher, top = _pounds(rows["Basic rate"][1])[-1], _pounds(rows["Higher rate"][1])[-1]
    basic, high, extra = (_percent(rows[k][2]) for k in ("Basic rate", "Higher rate", "Additional rate"))
    m = re.search(r"goes down by £1 for every £2 .*? above £([\d,]+)", _text(part))
    taper = float(m.group(1).replace(",", ""))
    if abs(taper + 2 * free - top) > 1:
        raise ValueError("gov.uk income tax: the allowance no longer ends where the top rate starts")
    return [_band("income_tax", "", o, r, period, "uk_income_tax")
            for o, r in ((0, 0.0), (free, basic), (higher, high), (taper, high * 1.5), (top, extra))]


def parse_ni(body: str, allowance_lines: tuple[float, ...] = ()) -> list[dict]:
    """National Insurance of an ordinary employee (category A), on yearly pay.

    The rates page gives weekly limits only. Where 52 weeks come within a week's pounding of an income tax line, the
    yearly limit is that line: GOV.UK's "Rates and thresholds for employers 2026 to 2027" gives the primary threshold as
    £242 a week, £12,570 a year, and the upper limit as £967 a week, £50,270 a year."""
    part = _part(body, "Contribution rates")
    table = _tables(part)[0]
    a = next(r for r in table if r[0] == "A")
    weekly = [_pounds(h)[0] for h in table[0][1:]]
    start, upper = (52 * int(w) for w in weekly[1:])
    start, upper = (next((int(line) for line in allowance_lines if abs(line - year) < 52), year)
                    for year in (start, upper))
    return [_band("national_insurance", "", o, _percent(p), _tax_year(_text(part)), "uk_national_insurance")
            for o, p in ((0, a[1]), (start, a[2]), (upper, a[3]))]


def _slices(table) -> list[tuple[float, float]]:
    """A 'portion of the price' table -> [(from, percent)], the first slice from 0."""
    out, start = [], 0.0
    for row in table:
        if len(row) != 2 or not re.search(r"%|^zero$", row[1], re.I):
            continue
        out.append((start, _percent(row[1])))
        amounts = _pounds(row[0])
        start = amounts[-1] if amounts else start
    if len(out) != 5 or [r for _, r in out] != sorted(r for _, r in out):
        raise ValueError("purchase tax: expected five rising bands; the page changed")
    return out


def parse_sdlt(body: str) -> list[dict]:
    """England: ordinary bands, and the first-time buyer's, which hold only up to a set price (`stamp_first_limit`)."""
    d = json.loads(body)
    part = _part(body, "Residential property rates")
    period = d["updated_at"][:7]
    first = _text(part)
    m = re.search(r"no SDLT up to £([\d,]+) (\d+)% SDLT on the portion from £[\d,]+ to £([\d,]+)", first)
    if not m:
        raise ValueError("gov.uk stamp duty: the first-time buyer's rates are not where they were")
    free, rate, limit = float(m[1].replace(",", "")), float(m[2]), float(m[3].replace(",", ""))
    return ([_band("stamp_duty", "ENG", o, r, period, "uk_stamp_duty") for o, r in _slices(_tables(part)[0])]
            + [_band("stamp_duty_first", "ENG", o, r, period, "uk_stamp_duty") for o, r in ((0, 0.0), (free, rate))]
            + [_band("stamp_first_limit", "ENG", limit, 0.0, period, "uk_stamp_duty")])


def parse_wales(page: str) -> list[dict]:
    """Wales has no relief for first-time buyers. The first table is the one in force."""
    m = re.search(r"<table[^>]*><caption>Transactions with an effective date on or after 10 October 2022</caption>.*?</table>",
                  page, re.S)
    if not m:
        raise ValueError("gov.wales: the main rates table changed; read the page again")
    return [_band("stamp_duty", "WAL", o, r, "2022-10", "wales_ltt") for o, r in _slices(_tables(m.group(0))[0])]


def parse_scotland(page: str) -> list[dict]:
    """Scotland: five bands; a first-time buyer's tax-free part is larger, at any price."""
    table = next((_tables(t)[0] for t in re.findall(r"<table.*?</table>", page, re.S)
                  if "Rates and Bands for Residential Conveyances" in _text(t)), None)
    m = re.search(r"nil rate band from £[\d,]+ to £([\d,]+) for first-time buyers", _text(page))
    if table is None or not m:
        raise ValueError("gov.scot: the tax table or the first-time buyer relief is not where it was")
    bands = _slices([r[1:] for r in table])
    free = float(m[1].replace(",", ""))
    first = [(0, 0.0), (free, bands[1][1]), *bands[2:]]
    return ([_band("stamp_duty", "SCT", o, r, "2026-27", "scotland_lbtt") for o, r in bands]
            + [_band("stamp_duty_first", "SCT", o, r, "2026-27", "scotland_lbtt") for o, r in first])


def fetch_taxes(cache) -> list[dict]:
    income = parse_income_tax(cache.text(TAX_URL, "uk_income_tax.json"))
    return (income + parse_ni(cache.text(NI_URL, "uk_ni.json"), tuple(b["over"] for b in income))
            + parse_sdlt(cache.text(SDLT_URL, "uk_sdlt.json"))
            + parse_wales(cache.text(SOURCES[4]["url"], "wales_ltt.html"))
            + parse_scotland(cache.text(SOURCES[5]["url"], "scotland_budget_tax.html")))

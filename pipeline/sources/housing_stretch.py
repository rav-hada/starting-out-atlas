"""Stretch countries for the home-affordability tool: Sweden (SWE, wired) and Japan (JPN, deferred).

Sweden (SWE) — WIRED (open official data, no API key):
- Prices: Statistics Sweden (SCB) PxWeb API, table `BO0501C/FastprisBRFRegionAr`
  (Sold tenant-owned flats / bostadsrätter by region, annual 2000–2025; median sale price in SEK thousands
  plus transaction count). Note: SCB publishes tenant-owned flat prices at metropolitan-region / county level
  (`0010` Greater Stockholm, `0020` Greater Gothenburg, `0030` Greater Malmö, `03` Uppsala county), NOT by
  city-proper municipality. Prices are whole-flat sale prices (`sek_typical_home`, not per m²).
- Rents: not used. Statistics Sweden publishes rent only per m² (`BO0406E/BO0406Tab01`, by municipality), and the
  flat prices above give no flat size to multiply it by, so the reader types the rent, as in Poland.
- Existing repo series NOT duplicated here:
  - Mortgage rate (`home_rates.csv` / `mortgage_rates.py`): ECB MIR `MIR.M.SE.B.A2C.A.R.A.2250.SEK.N`
    (already cached in `data/raw/ecb_mir_new_SE.csv`, 2026-10 = 2.86%).
  - Young-adult pay (`home_pay.csv` / `youth_pay.py`): `scb_salary`, ages 25–34, 2025 = 464,400 SEK/year.
- Deposit rate: ECB MIR `MIR.M.SE.B.L22.F.R.A.2250.SEK.N` (new household term deposits, agreed maturity
  up to 1 year, cached as `data/raw/savings_ecb_swe.csv`). The all-maturities key
  `MIR.M.SE.B.L22.A.R.A.2250.SEK.N` returned HTTP 404 (not published for Sweden).
- Take-home pay (tax year 2026, single childless employee under age 66): statutory calculation from
  Inkomstskattelag (1999:1229) 63 kap. 3 § (grundavdrag), 65 kap. 5 § (state tax 20% above 643,000 SEK
  taxable income), and 67 kap. 7 § (jobbskatteavdrag per Lag 2025:1376), using 2026 price base amount
  PBB = 59,200 SEK and SCB/Skatteverket 2026 average municipal+regional tax rate 32.38%. The 7% employee
  public pension fee (allmän pensionsavgift, capped at 47,100 SEK) is 100% offset by its statutory tax credit.
- Share-fund assumption: Swedish Insurance (Svensk Försäkring) & Pensionsmyndigheten joint
  "Standard för pensionsprognoser" (PM59003 1.0, May 2022 PDF), 6.5% nominal for global equities before
  fees and tax (real 3.5% combined portfolio at 2% inflation).
- Lending rules & buying costs: Lag (2026:226) om begränsning av bostadskrediter (SFS 2026:226, in force
  1 April 2026, replacing Finansinspektionen's FFFS 2016:16): max 90% LTV on purchase (§ 4 → 10% deposit),
  max 80% LTV on top-ups (§ 5), amortisation 2%/yr above 70% LTV and 1%/yr above 50%–70% LTV (§ 7); the
  former extra 1% debt-to-income (>4.5× gross income) amortisation surcharge was repealed. Tenant-owned
  flats (*bostadsrätter*) pay NO lagfart (1.5%) or pantbrev (2.0%) stamp duty; typical association fees are
  2.5% PBB transfer fee (1,480 SEK) + 1.0% PBB pledge fee (592 SEK) = 2,072 SEK. Freehold-house stamp duties
  from Lantmäteriet are recorded separately (`house_land_tax_share`, `house_mortgage_deed_share`) for notes.

Japan (JPN) — DEFERRED (API key / permission wall AND no openly licensed mortgage rate):
Routes tested on 27 Dec 2026:
1. MLIT Reinfolib transaction-price API
   `https://www.reinfolib.mlit.go.jp/ex-api/external/XIT001?year=2024&area=13` -> HTTP 401:
   `{"statusCode": 401, "message": "Access denied due to missing subscription key."}`
   Portal (`https://www.reinfolib.mlit.go.jp/`, HTTP 200) and API manual
   (`https://www.reinfolib.mlit.go.jp/help/apiManual/`, HTTP 200) require submitting an application form
   for a personal API key (cannot be shared or used in a keyless pipeline).
2. e-Stat API (`https://api.e-stat.go.jp/rest/3.0/app/json/getStatsList?statsCode=00200522`) -> HTTP 200,
   JSON `STATUS: 100` (`アプリケーションIDを確認してください` — requires an application ID).
   The Housing and Land Survey web file list
   (`https://www.e-stat.go.jp/en/stat-search/files?toukei=00200522`) returns HTTP 200 (2023 survey exists
   under Public Data License 1.0, 5-yearly only).
3. Mortgage rate (blocking even if e-Stat Excel files were parsed):
   - Bank of Japan `IR04` metadata API
     (`https://www.stat-search.boj.or.jp/api/v1/getMetadata?lang=en&db=IR04`) -> HTTP 200, 66 series entries,
     0 housing-loan or mortgage series (total / short-term / long-term loans and discounts by bank type only).
   - Japan Housing Finance Agency (JHF) Flat 35 terms (`https://www.jhf.go.jp/terms/index.html`) -> HTTP 200,
     verbatim clause: `当ホームページの内容について、私的使用または引用等著作権法上認められた行為を除き、
     住宅金融支援機構に無断で転載等を行うことはできません。` (reproduction without permission is prohibited).
"""
from __future__ import annotations

import csv
import io
import json
import math

from . import take_home

ISO3 = "SWE"
YEAR = 2026
FIRST_YEAR = 2019

# Rule 19 metadata constants
PERIOD_TYPE_PRICES = "year"
PROVISIONAL_PRICES = False
ESTIMATE_PRICES = False

SCB_LICENCE_URL = "https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/"
PRICES_URL = "https://api.scb.se/OV0104/v1/doris/en/ssd/BO/BO0501/BO0501C/FastprisBRFRegionAr"
PRICES_FILE = "scb_bo0501c_brf_prices.json"

ECB_DEPOSIT_KEY = "MIR.M.SE.B.L22.F.R.A.2250.SEK.N"
ECB_DEPOSIT_URL = (
    f"https://data-api.ecb.europa.eu/service/data/MIR/{ECB_DEPOSIT_KEY[4:]}"
    "?format=csvdata&lastNObservations=12"
)
ECB_DEPOSIT_FILE = "savings_ecb_swe.csv"

# (SCB BRF region code, display name, county/region code)
PRICE_REGIONS = {
    "0010": ("Stockholm", "AB"),   # Greater Stockholm metro region
    "0020": ("Gothenburg", "O"),   # Greater Gothenburg metro region
    "0030": ("Malmö", "M"),        # Greater Malmö metro region
    "03": ("Uppsala", "C"),        # Uppsala county
}

SOURCES = [
    {
        "id": "scb_brf_prices",
        "name": "Statistics Sweden (SCB), BO0501C/FastprisBRFRegionAr: median sale price of tenant-owned flats "
                "(metro regions / Uppsala county)",
        "url": "https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BO__BO0501__BO0501C/FastprisBRFRegionAr/",
    },
    {
        "id": "se_tax_law_2026",
        "name": "Swedish Income Tax Act (Inkomstskattelag 1999:1229, as amended by Lag 2025:1376), 2026",
        "url": "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/"
               "inkomstskattelag-19991229_sfs-1999-1229/",
    },
    {
        "id": "ecb_deposit_rates_swe",
        "name": "European Central Bank, bank interest rates on household term deposits (up to 1 year), Sweden",
        "url": "https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.SE.B.L22.F.R.A.2250.SEK.N",
    },
    {
        "id": "svensk_forsakring_prognos",
        "name": "Svensk Försäkring and Pensionsmyndigheten, Standard för pensionsprognoser (PM59003 1.0, 2022)",
        "url": "https://www.svenskforsakring.se/globalassets/rekommendationer/"
               "rekommendationer-om-standardiserade-ord-och-berakningar/"
               "rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/",
    },
]

RULE_SOURCES = [
    {
        "id": "sfs_2026_226",
        "name": "Swedish Parliament (Riksdagen), Lag (2026:226) om begränsning av bostadskrediter "
                "(in force 1 April 2026)",
        "url": "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/"
               "lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/",
    },
    {
        "id": "lantmateriet_stamp_duty",
        "name": "Lantmäteriet, stamp duty and registration fees for freehold property (lagfart and pantbrev)",
        "url": "https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/"
               "Stampelskatt-och-avgifter/",
    },
]

LICENCES = {
    "scb_brf_prices": {
        "publisher": "Statistics Sweden (SCB)",
        "datasets": ["BO0501C FastprisBRFRegionAr"],
        "licence": "CC0",
        "licence_url": SCB_LICENCE_URL,
        "status": "open",
        "checked": "2026-12-27",
    },
    "se_tax_law_2026": {
        "publisher": "Swedish Parliament (Riksdagen)",
        "datasets": ["Inkomstskattelag (1999:1229) ch. 63, 65 and 67", "Lag (2025:1376)"],
        "licence": "Official Swedish legislation (public official text)",
        "licence_url": "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/"
                       "inkomstskattelag-19991229_sfs-1999-1229/",
        "status": "open",
        "checked": "2026-12-27",
    },
    "ecb_deposit_rates_swe": {
        "publisher": "European Central Bank",
        "datasets": [ECB_DEPOSIT_KEY],
        "licence": "ESCB statistics reuse policy: free with the source quoted, statistics not modified",
        "licence_url": "https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/"
                       "usage_policy.en.html",
        "status": "open",
        "checked": "2026-12-27",
    },
    "svensk_forsakring_prognos": {
        "publisher": "Svensk Försäkring / Pensionsmyndigheten",
        "datasets": ["Standard för pensionsprognoser (PM59003 1.0, May 2022)"],
        "licence": "Industry/agency guideline; single assumption quoted with credit",
        "licence_url": "https://www.svenskforsakring.se/globalassets/rekommendationer/"
                       "rekommendationer-om-standardiserade-ord-och-berakningar/"
                       "rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/",
        "status": "quoted_with_credit",
        "checked": "2026-12-27",
    },
    "sfs_2026_226": {
        "publisher": "Swedish Parliament (Riksdagen)",
        "datasets": ["Lag (2026:226) om begränsning av bostadskrediter"],
        "licence": "Official Swedish legislation (public official text)",
        "licence_url": "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/"
                       "lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/",
        "status": "open",
        "checked": "2026-12-27",
    },
    "lantmateriet_stamp_duty": {
        "publisher": "Lantmäteriet",
        "datasets": ["Stamp duty (lagfart 1.5%, pantbrev 2.0%) and fixed fees"],
        "licence": "Swedish public agency information; single statutory rates quoted with credit",
        "licence_url": "https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/"
                       "Stampelskatt-och-avgifter/",
        "status": "quoted_with_credit",
        "checked": "2026-12-27",
    },
}

SHARE_FUND = {
    "iso3": "SWE",
    "kind": "share_fund",
    "rate_pct": 6.5,
    "period": "2022",
    "label": "Pension-forecast standard assumption for global shares, nominal, before fees and tax",
    "source_id": "svensk_forsakring_prognos",
    "url": "https://www.svenskforsakring.se/globalassets/rekommendationer/"
           "rekommendationer-om-standardiserade-ord-och-berakningar/"
           "rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/",
    "quote": "Antagandet bygger på ett grundantagande om en nominell avkastning på 2,5 procent för långa räntor "
             "och 6,5 procent för globala aktier samt en antagen inflation på 2 procent.",
    "read": "official PDF",
}

RULES = [
    ("SWE", "deposit_share", "", 10, "percent", 0,
     "Lag (2026:226) om begränsning av bostadskrediter § 4 (in force 1 April 2026): loans for buying a home may "
     "cover at most 90% of market value (raised from 85%; top-ups capped at 80% under § 5)"),
    ("SWE", "initial_repayment_share", "", 2, "percent", 0,
     "Lag (2026:226) § 7: loans above 70% of market value must be repaid by at least 2% a year (1% between 50% "
     "and 70%); the former extra 1% debt-to-income surcharge above 4.5 times gross pay was repealed on 1 April 2026"),
    ("SWE", "max_payment_share_net", "", 40, "percent", 1,
     "Our assumption: no statutory payment-to-income cap exists in Sweden; banks run a stressed disposable-income "
     "test (kvar-att-leva-på). 40% of take-home pay is used as an estimate"),
    ("SWE", "loan_years", "", 50, "years", 1,
     "Equivalent linear term at the statutory 2% annual amortisation above 70% of the home's value (no "
     "statutory final maturity; amortisation drops to 1% between 50% and 70% and to 0% at or below 50%)"),
    ("SWE", "fix_years", "", 0, "years", 1,
     "Most Swedish home loans carry a 3-month variable rate; the European Central Bank series shown "
     "covers all fixation periods"),
    ("SWE", "buying_fees", "", 2072, "sek", 1,
     "Typical tenant-owned flat (bostadsrätt) association fees in 2026: transfer fee 2.5% of price base amount "
     "(1,480 SEK) plus pledge fee 1.0% (592 SEK). No lagfart or pantbrev stamp duty applies to tenant-owned flats"),
    ("SWE", "house_land_tax_share", "", 1.5, "percent", 0,
     "Lantmäteriet lagfart stamp duty for freehold houses (småhus) only: 1.5% of price (or tax value if "
     "higher) plus 825 SEK fee; does not apply to tenant-owned flats"),
    ("SWE", "house_mortgage_deed_share", "", 2.0, "percent", 0,
     "Lantmäteriet pantbrev stamp duty for new mortgage deeds on freehold houses (småhus) only: 2.0% of "
     "new deed amount plus 375 SEK fee; does not apply to tenant-owned flats"),
    ("SWE", "price_rent_growth", "", 2, "percent", 1,
     "Assumption: prices and rents rise with the Riksbank inflation target of 2% a year"),
    ("SWE", "upkeep_share", "", 1, "percent", 1,
     "Assumption: upkeep allowance of 1% of price a year (tenant-owned flats also pay a monthly association fee)"),
    ("SWE", "selling_cost_share", "", 2.0, "percent", 1,
     "Assumption: typical estate-agent fee paid by the seller when selling"),
]


# ---- Sweden 2026 tax law (Inkomstskattelag 1999:1229, Lag 2025:1376) ----

SE = {
    "pbb": 59_200,           # 2026 price base amount (prisbasbelopp)
    "muni_rate": 0.3238,     # 2026 average municipal + regional tax rate (SCB / Skatteverket)
    "state_threshold": 643_000,  # 2026 skiktgräns (taxable income after grundavdrag)
    "state_rate": 0.20,      # 20% state income tax above skiktgräns
    "pension_fee_rate": 0.07,
    "pension_fee_cap": 47_100,   # 100% offset by statutory tax credit against income tax
}

SE_KINKS = (
    round(0.91 * SE["pbb"]),
    round(0.99 * SE["pbb"]),
    round(2.72 * SE["pbb"]),
    round(3.11 * SE["pbb"]),
    round(3.24 * SE["pbb"]),
    SE["state_threshold"] + 17_400,  # 660,400 SEK brytpunkt
    round(7.88 * SE["pbb"]),
    round(8.08 * SE["pbb"]),
)


def swe_grundavdrag(ai: float) -> float:
    """63 kap. 3 § IL (Lag 2011:1256), rounded UP to the nearest 100 SEK."""
    p = SE["pbb"]
    if ai <= 0:
        return 0.0
    if ai <= 0.99 * p:
        raw = 0.423 * p
    elif ai <= 2.72 * p:
        raw = 0.423 * p + 0.20 * (ai - 0.99 * p)
    elif ai <= 3.11 * p:
        raw = 0.77 * p
    elif ai <= 7.88 * p:
        raw = 0.77 * p - 0.10 * (ai - 3.11 * p)
    else:
        raw = 0.293 * p
    return min(ai, float(math.ceil(raw / 100) * 100))


def swe_jobbskatteavdrag(ai: float, ga: float) -> float:
    """67 kap. 7 § IL (Lag 2025:1376), under age 66, tax year 2026."""
    p, ki = SE["pbb"], SE["muni_rate"]
    if ai <= 0:
        return 0.0
    if ai <= 0.91 * p:
        base = ai - ga
    elif ai <= 3.24 * p:
        base = 0.91 * p + 0.3874 * (ai - 0.91 * p) - ga
    elif ai <= 8.08 * p:
        base = 1.813 * p + 0.251 * (ai - 3.24 * p) - ga
    else:
        base = 3.027 * p - ga
    return max(0.0, base * ki)


def swe_tax(gross: float) -> float:
    """Municipal + state income tax minus earned-income credit (jobbskatteavdrag)."""
    if gross <= 0:
        return 0.0
    ai = float(int(gross // 100) * 100)
    ga = swe_grundavdrag(ai)
    ti = max(0.0, ai - ga)
    muni = ti * SE["muni_rate"]
    state = max(0.0, ti - SE["state_threshold"]) * SE["state_rate"]
    jba = min(muni, swe_jobbskatteavdrag(ai, ga))
    return max(0.0, muni - jba + state)


def swe_net(gross: float) -> float:
    """Take-home pay in SEK/year for a single childless employee under 66 (average municipal rate 32.38%)."""
    if gross <= 0:
        return 0.0
    return gross - swe_tax(gross)


def swe_take_home_rows() -> list[dict]:
    """Rows for data/clean/home_take_home.csv covering 0 to 3,000,000 SEK/year."""
    return [
        {"iso3": ISO3, "region": "", "year": YEAR, "gross": g, "net": n, "source_id": "se_tax_law_2026"}
        for g, n in take_home.points(swe_net, 3_000_000, SE_KINKS, start_step=25_000, tolerance=0.002)
    ]


# ---- SCB PxWeb price and rent fetchers ----

def _prices_query() -> dict:
    return {
        "query": [
            {"code": "Region", "selection": {"filter": "item", "values": list(PRICE_REGIONS)}},
            {"code": "ContentsCode", "selection": {"filter": "item", "values": ["BO0501R6", "BO0501R8"]}},
            {"code": "Tid", "selection": {"filter": "all", "values": ["*"]}},
        ],
        "response": {"format": "json"},
    }


def parse_prices(text: str, first_year: int = FIRST_YEAR) -> list[dict]:
    """Median sale price of tenant-owned flats (bostadsrätter) in whole SEK per region/year."""
    doc = json.loads(text)
    cols = [c["code"] for c in doc.get("columns", [])]
    if "BO0501R8" not in cols or "BO0501R6" not in cols:
        raise ValueError(f"SCB FastprisBRFRegionAr: expected BO0501R6 and BO0501R8 columns, got {cols}")
    idx_n = cols.index("BO0501R6") - 2  # values list omits Region and Tid key columns
    idx_p = cols.index("BO0501R8") - 2
    out = []
    for row in doc.get("data", []):
        region_code, year_str = row["key"]
        if region_code not in PRICE_REGIONS or not year_str.isdigit() or int(year_str) < first_year:
            continue
        raw_p, raw_n = row["values"][idx_p], row["values"][idx_n]
        if raw_p in ("", "..", "-"):
            continue
        city, state = PRICE_REGIONS[region_code]
        out.append({
            "iso3": ISO3,
            "city": city,
            "state": state,
            "date": year_str,
            "value": round(float(raw_p) * 1000),  # published in SEK thousands
            "unit": "sek_typical_home",
            "avg_size_sqm": "",
            "sales": int(float(raw_n)) if raw_n not in ("", "..", "-") else "",
            "source_id": "scb_brf_prices",
            "estimate": 1 if ESTIMATE_PRICES else 0,
            "period_type": PERIOD_TYPE_PRICES,
            "is_estimate": ESTIMATE_PRICES,
            "is_provisional": PROVISIONAL_PRICES,
        })
    if not out:
        raise ValueError("SCB FastprisBRFRegionAr: no rows parsed")
    return sorted(out, key=lambda r: (r["city"], r["date"]))


def fetch_prices(cache) -> list[dict]:
    return parse_prices(cache.text(PRICES_URL, PRICES_FILE, post_json=_prices_query()))


# ---- ECB MIR Sweden deposit rate ----

def parse_deposit(text: str) -> dict:
    """Latest observation of MIR.M.SE.B.L22.F.R.A.2250.SEK.N (deposits up to 1 year, new business)."""
    rows = list(csv.DictReader(io.StringIO(text)))
    if not rows:
        raise ValueError(f"ECB MIR: empty CSV for {ECB_DEPOSIT_KEY}")
    if {r.get("KEY") for r in rows} != {ECB_DEPOSIT_KEY}:
        raise ValueError(f"ECB MIR: unexpected series key in reply (expected {ECB_DEPOSIT_KEY})")
    seen = sorted((r["TIME_PERIOD"], r["OBS_VALUE"]) for r in rows if r.get("OBS_VALUE"))
    period, rate = seen[-1]
    return {
        "iso3": ISO3,
        "kind": "savings_account",
        "rate_pct": round(float(rate), 2),
        "period": period,
        "label": "new household term deposits (up to 1 year), average",
        "source_id": "ecb_deposit_rates_swe",
    }


def fetch_deposit(cache) -> dict:
    return parse_deposit(cache.text(ECB_DEPOSIT_URL, ECB_DEPOSIT_FILE))

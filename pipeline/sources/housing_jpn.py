"""Japan (JPN), for "Can I buy?": city home prices from the Ministry of Land, Infrastructure, Transport and Tourism
(MLIT), city rents from the Statistics Bureau of Japan, and Japan's buying and lending rules.

Home prices: MLIT's Real Estate Information Library (不動産情報ライブラリ) publishes every pre-owned condominium sale its
survey of buyers records, with the price paid, the floor area, the ward or city and the quarter. For each city and
quarter we take the median price per m2 (price / floor area of each sale) and the median floor area. Pre-owned
condominiums are what most first-time city buyers in Japan buy; new condominiums and detached houses are left out.
Quarterly; 2019 and the newest four quarters are read, and the newest quarter is shown.

Rents: the Statistics Bureau's Retail Price Survey (小売物価統計調査, 動向編), table 1 "主要品目の都市別小売価格", item 3001
民営家賃: the average monthly rent of privately rented homes per 3.3 m2, in every prefectural capital and city over
150,000 people. Monthly; the newest month is read. We divide by 3.3 to give yen per m2 a month, as the survey's unit
says.

Routes tested (27 December 2026), AGENTS.md rule 6:
- MLIT Real Estate Information Library, official API (https://www.reinfolib.mlit.go.jp/ex-api/external/XIT001): HTTP 401
  without a personal subscription key; the key is free but needs an application by a person.
- The same library's CSV download, through the address its own download button calls
  (https://www.reinfolib.mlit.go.jp/in-api/api-aur/aur/csv/transactionPrices, with the access key the public site
  sends from every browser): works. A zipped CSV per prefecture and range of quarters. Newest quarter: April to June
  2026. The saved files in data/raw/ came from this route (27 December 2026).

How a run gets the sales, so a refresh never quietly leans on the website's own key:
  1. REINFOLIB_KEY set (a personal key for the official API): the official API, one prefecture and quarter at a time.
  2. no key: the saved zips in data/raw/ (mlit_condos_<prefecture>_<from>_<to>.zip). None saved: the source fails and
     the build keeps the last good rows of home_prices.csv.
  3. MLIT_SITE_DOWNLOAD=1, run by hand only: refresh the saved zips through the site's download address.
- The library's predecessor, the Land General Information System API (land.mlit.go.jp/webland/api): no longer answers.
- Land Price Public Announcement (地価公示, nlftp.mlit.go.jp, dataset L01): works, but prices land alone, not homes.
- MLIT Real Estate Price Index: an index only, no price level.
- Housing and Land Survey 2023 (e-Stat, statistics code 00200522): has rent and floor area by city, but only every five
  years (newest 2023). The Retail Price Survey is monthly, so it is used for rent.
- e-Stat API (api.e-stat.go.jp): needs an application id; e-Stat's file downloads, used here, do not.
- Licence: MLIT library content is under Japan's Public Data License 1.0 (attribution; reworked figures must say
  they were reworked and must not look as if the government made them); e-Stat files under the e-Stat terms of use,
  compatible with CC BY 4.0.
"""
from __future__ import annotations

import base64
import csv
import html
import io
import os
import re
import statistics
import zipfile
from collections import defaultdict
from datetime import date

from . import xlsx_read

ISO3 = "JPN"
FIRST_YEAR = 2019
QUARTERS_SHOWN = 4  # the newest quarters kept besides 2019

LIBRARY = "https://www.reinfolib.mlit.go.jp/in-api/api-aur/aur/"
API = "https://www.reinfolib.mlit.go.jp/ex-api/external/XIT001"
# The key the library's public pages send with every request from a browser (seen in its page script, 27 Dec 2026).
# Used only by a hand-run refresh of the saved files (MLIT_SITE_DOWNLOAD=1), never by the weekly refresh.
SITE_KEY = "6da659233e9c4d3b9daaedfb22c750d9"
CONDO = "Pre-owned Condominiums, etc."

# City shown -> (prefecture code, municipality codes of its wards, Retail Price Survey area code)
CITIES = {
    "Tokyo": ("13", range(13101, 13124), "13100"),  # the 23 special wards
    "Yokohama": ("14", range(14101, 14119), "14100"),
    "Osaka": ("27", range(27102, 27129), "27100"),
    "Nagoya": ("23", range(23101, 23117), "23100"),
    "Sapporo": ("01", range(1101, 1111), "01100"),
    "Fukuoka": ("40", range(40131, 40138), "40130"),
    "Kawasaki": ("14", range(14131, 14138), "14130"),
    "Kobe": ("28", range(28101, 28112), "28100"),
    "Kyoto": ("26", range(26101, 26112), "26100"),
}
# Region code: ISO 3166-2:JP prefecture number
REGION = {city: pref for city, (pref, _, _) in CITIES.items()}

RENT_LIST = ("https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&cycle=1&toukei=00200571"
             "&tstat=000000680001&tclass1val=0&year={year}0&month={code}")
RENT_FILE = "https://www.e-stat.go.jp/stat-search/file-download?statInfId={id}&fileKind=0"
TSUBO = 3.3  # the survey's unit, "1か月・3.3m2"

SOURCES = [
    {"id": "mlit_reinfolib", "name": "Ministry of Land, Infrastructure, Transport and Tourism, Real Estate Information "
     "Library: pre-owned condominium sales (Public Data License 1.0; medians worked out by us)",
     "url": "https://www.reinfolib.mlit.go.jp/realEstatePrices/"},
    {"id": "estat_retail_rent", "name": "Statistics Bureau of Japan, Retail Price Survey: private rent by city "
     "(e-Stat, Public Data License 1.0)", "url": "https://www.stat.go.jp/english/data/kouri/index.html"},
]


# ---- prices ----

def _reply(body: bytes) -> None:
    """A JSON reply: the zipped file itself, a link to it, or a note that it is still being made."""
    if not body.lstrip().startswith(b"{"):
        raise ValueError(f"MLIT library: not a JSON reply ({body[:120]!r})")


def _quarters(cache) -> list[str]:
    """Quarters the library holds, newest first, as '20262'."""
    import json
    got = json.loads(cache.text(LIBRARY + "realEstatePricesSeasons?language=en", "mlit_seasons.json",
                                headers={"Ocp-Apim-Subscription-Key": SITE_KEY}))
    return [d["id"] for d in got["data"]]


def parse_sales(text: str) -> list[dict]:
    """Rows of the library's English CSV: municipality code, quarter ('2026-Q2'), price, floor area."""
    out = []
    reader = csv.DictReader(io.StringIO(text))
    need = {"City,Town,Ward,Village code", "Total transaction value", "area", "Transaction timing"}
    if not reader.fieldnames or not need <= set(reader.fieldnames):
        raise ValueError(f"MLIT library: columns changed ({reader.fieldnames})")
    for r in reader:
        m = re.match(r"(\d)\w\w quarter (\d{4})", r["Transaction timing"])
        if not m or not r["area"].isdigit() or not r["Total transaction value"].isdigit():
            continue  # "2,000㎡以上" and the like carry no exact area
        out.append({"code": int(r["City,Town,Ward,Village code"]), "date": f"{m.group(2)}-Q{m.group(1)}",
                    "price": int(r["Total transaction value"]), "area": int(r["area"])})
    return out


def _download(cache, pref: str, first: str, last: str, wait: float = 20, tries: int = 8) -> list[dict]:
    """One prefecture's sales over a range of quarters. A big range is answered first with {"processing": true}
    while the file is made, then with a link to it. Only the zip is kept in data/raw/."""
    import json
    import time
    name = f"mlit_condos_{pref}_{first}_{last}.zip"
    url = (f"{LIBRARY}csv/transactionPrices?language=en&areaCondition=address&prefecture={pref}"
           f"&transactionPrice=true&kind=used&seasonFrom={first}&seasonTo={last}")
    data = None
    if not cache.offline:
        for attempt in range(tries):
            reply_name = f"mlit_reply_{pref}_{first}_{last}_{attempt}.json"
            try:
                got = json.loads(cache.text(url, reply_name, check=_reply, saved_ok=False,
                                            headers={"Ocp-Apim-Subscription-Key": SITE_KEY}))
            except Exception:
                break  # the saved zip, if any, is used below
            finally:
                cache.discard(reply_name)
            if got.get("body"):
                data = cache.put(name, base64.b64decode(got["body"]))
                break
            if got.get("isExists") and got.get("url"):
                data = cache.get(got["url"], name)
                break
            if not got.get("processing"):
                raise ValueError(f"MLIT library: unexpected reply {str(got)[:120]}")
            time.sleep(wait)
    if data is None:
        data = cache.get(url, name)  # offline, or the library did not deliver: the saved copy
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        return parse_sales(z.read(z.namelist()[0]).decode("cp932"))


def city_rows(sales: list[dict], min_sales: int = 100) -> list[dict]:
    by = defaultdict(list)
    for city, (_, codes, _) in CITIES.items():
        for s in sales:
            if s["code"] in codes:
                by[city, s["date"]].append(s)
    out = []
    for (city, quarter), ss in by.items():
        if len(ss) < min_sales:
            continue
        out.append({"iso3": ISO3, "city": city, "state": REGION[city], "date": quarter,
                    "value": round(statistics.median(s["price"] / s["area"] for s in ss)),
                    "unit": "jpy_per_sqm", "avg_size_sqm": statistics.median(s["area"] for s in ss),
                    "sales": len(ss), "source_id": "mlit_reinfolib", "estimate": 0, "provisional": 0})
    return out


def _saved(cache, pref: str) -> tuple[str, str]:
    """Names of the saved 2019 zip and the newest saved range of one prefecture."""
    names = sorted(p.name for p in cache.raw_dir.glob(f"mlit_condos_{pref}_*.zip"))
    first = f"mlit_condos_{pref}_{FIRST_YEAR}1_{FIRST_YEAR}4.zip"
    later = [n for n in names if n != first]
    if first not in names or not later:
        raise FileNotFoundError(f"MLIT library: no saved files for prefecture {pref} in {cache.raw_dir} and no "
                                "REINFOLIB_KEY set")
    return first, max(later, key=lambda n: n.split("_")[-1])


def available() -> bool:
    """Can this checkout read the sales: a REINFOLIB_KEY, the site switch, or the saved zips in data/raw/?
    Without any (e.g. CI before the key is set), the rows built last time stay, as for hand-downloaded files."""
    from pipeline.config import RAW  # noqa: PLC0415
    return bool(os.environ.get("REINFOLIB_KEY")) or os.environ.get("MLIT_SITE_DOWNLOAD") == "1" \
        or any(RAW.glob(f"mlit_condos_*_{FIRST_YEAR}1_{FIRST_YEAR}4.zip"))


def _from_saved(cache, name: str) -> list[dict]:
    with zipfile.ZipFile(cache.raw_dir / name) as z:
        return parse_sales(z.read(z.namelist()[0]).decode("cp932"))


def parse_api(text: str) -> list[dict]:
    """The official API's JSON (language=en), pre-owned condominiums only, as parse_sales rows."""
    import json
    out = []
    for r in json.loads(text).get("data", []):
        m = re.match(r"(\d)\w\w quarter (\d{4})", str(r.get("Period", "")))
        if r.get("Type") != CONDO or not m or not str(r.get("Area", "")).isdigit() \
                or not str(r.get("TradePrice", "")).isdigit():
            continue
        out.append({"code": int(r["MunicipalityCode"]), "date": f"{m.group(2)}-Q{m.group(1)}",
                    "price": int(r["TradePrice"]), "area": int(r["Area"])})
    return out


def _api(cache, key: str, pref: str, year: int, quarter: int) -> list[dict]:
    url = f"{API}?year={year}&quarter={quarter}&area={pref}&priceClassification=01&language=en"
    try:
        body = cache.get(url, f"mlit_api_{pref}_{year}{quarter}.json.gz", headers={"Ocp-Apim-Subscription-Key": key})
    except Exception as exc:
        if getattr(getattr(exc, "__cause__", None), "code", None) == 404:  # the API's answer for a quarter not out yet
            return []
        raise
    if body[:2] == b"\x1f\x8b":  # the API sends gzip-compressed JSON (saved as .gz, so the cache skips its JSON check)
        import gzip
        body = gzip.decompress(body)
    return parse_api(body.decode("utf-8-sig"))


def _sales(cache) -> tuple[list[dict], str]:
    """Every sale read, and the newest quarter, as '2026-Q2'."""
    prefs = list(dict.fromkeys(p for p, _, _ in CITIES.values()))
    if key := os.environ.get("REINFOLIB_KEY"):
        y, q = date.today().year, (date.today().month - 1) // 3 + 1
        newest = []
        while len(newest) < QUARTERS_SHOWN and y >= FIRST_YEAR + 1:
            if newest or _api(cache, key, "13", y, q):  # the newest quarter Tokyo has
                newest.append((y, q))
            y, q = (y, q - 1) if q > 1 else (y - 1, 4)
        if not newest:
            raise ValueError("MLIT API: no quarter with sales")
        quarters = [(FIRST_YEAR, n) for n in (1, 2, 3, 4)] + newest
        sales = [s for p in prefs for yy, qq in quarters for s in _api(cache, key, p, yy, qq)]
        return sales, f"{newest[0][0]}-Q{newest[0][1]}"
    if os.environ.get("MLIT_SITE_DOWNLOAD") == "1":
        newest = _quarters(cache)[:QUARTERS_SHOWN]
        sales = [s for p in prefs for s in _download(cache, p, f"{FIRST_YEAR}1", f"{FIRST_YEAR}4")
                 + _download(cache, p, newest[-1], newest[0])]
        return sales, f"{newest[0][:4]}-Q{newest[0][4]}"
    cache.note("mlit_reinfolib", "no REINFOLIB_KEY: the saved files in data/raw/ were used")
    sales, last = [], ""
    for p in prefs:
        first, later = _saved(cache, p)
        sales += _from_saved(cache, first) + _from_saved(cache, later)
        last = max(last, later.removesuffix(".zip").split("_")[-1])
    return sales, f"{last[:4]}-Q{last[4]}"


def fetch_prices(cache) -> list[dict]:
    sales, newest = _sales(cache)
    out = city_rows(sales)
    for city in CITIES:
        got = {r["date"] for r in out if r["city"] == city}
        if not any(d.startswith(str(FIRST_YEAR)) for d in got) or newest not in got:
            raise ValueError(f"MLIT library: {city} lacks 2019 or the newest quarter {newest} ({sorted(got)})")
    for r in out:  # the newest quarter is the ministry's first release: later sales reports are still added to it
        r["provisional"] = int(r["date"] == newest)
    order = list(CITIES)
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


# ---- rents ----

_MONTH_CODE = {1: "110103", 2: "120406", 3: "230709", 4: "241012"}  # e-Stat's code of a month's quarter


def _rent_file_id(page: str, year: int, month: int) -> str | None:
    """The statInfId of the city table holding item 3001 (private rent) for that month."""
    text = html.unescape(page)
    for m in re.finditer(r"statInfId=(\d+)", text):
        before = re.sub(r"<[^>]+>", " ", text[max(0, m.start() - 1500): m.start()])
        if (f"主要品目の都市別小売価格【{year}年{month}月】" in before
                and "3001 民営家賃" in before.split("主要品目の都市別小売価格")[-1]):
            return m.group(1)
    return None


def parse_rents(xlsx: bytes, year: int, month: int) -> list[dict]:
    rows = list(xlsx_read.rows(xlsx))
    codes = next((r for r in rows if "地域コード" in r.values()), None)
    rent = next((r for r in rows if r.get(9) in (3001, 3001.0, "3001") and r.get(10) == "民営家賃"), None)
    if codes is None or rent is None or "3.3" not in str(rent.get(11)):
        raise ValueError("Retail Price Survey: the private rent row or the area codes moved")
    col = {v: k for k, v in codes.items() if isinstance(v, str)}
    out = []
    for city, (_, _, area) in CITIES.items():
        v = rent.get(col.get(area))
        if not isinstance(v, (int, float)) or not 1000 <= v <= 30000:
            raise ValueError(f"Retail Price Survey {year}-{month:02d}: {city} reads {v!r}")
        out.append({"iso3": ISO3, "city": city, "date": f"{year}-{month:02d}", "value": round(v / TSUBO),
                    "unit": "jpy_per_sqm", "source_id": "estat_retail_rent", "estimate": 0, "provisional": 0})
    return out


def fetch_rents(cache, today: date | None = None) -> list[dict]:
    today = today or date.today()
    y, m = today.year, today.month
    for _ in range(4):  # a month's figures come out late in the next month
        m -= 1
        if m == 0:
            y, m = y - 1, 12
        page = cache.text(RENT_LIST.format(year=y, code=_MONTH_CODE[(m - 1) // 3 + 1] + f"{m:02d}"),
                          f"estat_retail_list_{y}{m:02d}.html")
        if file_id := _rent_file_id(page, y, m):
            return parse_rents(cache.get(RENT_FILE.format(id=file_id), f"estat_retail_rent_{y}{m:02d}.xlsx"), y, m)
    raise ValueError("Retail Price Survey: no city rent table in the last four months")


# ---- buying and lending rules ----

RULE_SOURCES = [
    {"id": "jhf_flat35_rules", "name": "Japan Housing Finance Agency, Flat 35 loan conditions: repayment ratio and term",
     "url": "https://www.flat35.com/loan/flat35/conditions.html"},
    {"id": "mlit_agent_fees", "name": "Ministry of Land, Infrastructure, Transport and Tourism, ceiling on real estate "
     "agents' fees (Building Lots and Buildings Transaction Business Act, article 46)",
     "url": "https://www.mlit.go.jp/totikensangyo/const/sosei_const_tk3_000127.html"},
    {"id": "nta_registration_tax", "name": "National Tax Agency, registration and licence tax on homes (reduced rates)",
     "url": "https://www.nta.go.jp/taxes/shiraberu/taxanswer/inshi/7191.htm"},
]

RULES = [
    # rule, value, unit, estimate, source
    ("max_payment_share_net", 35, "percent", 1,
     "Our assumption: the loan payment at most 35% of take-home pay. Japan Housing Finance Agency, Flat 35: all loan "
     "payments at most 35% of yearly pay before tax (30% below ¥4 million); private banks set their own tests"),
    ("loan_years", 35, "years", 1,
     "Japan Housing Finance Agency, Flat 35: a home loan of up to 35 years, the usual length in Japan"),
    ("buying_cost_share", 7, "percent", 1,
     "Our estimate: about 7% of the price for a pre-owned flat. The agent's fee is at most 3% of the price plus "
     "¥60,000 plus consumption tax (Ministry of Land, Infrastructure, Transport and Tourism ceiling); registration "
     "and licence tax, real estate acquisition tax and stamp duty are charged on the assessed value, below the price "
     "(National Tax Agency); loan fees and insurance come on top"),
    ("selling_cost_share", 3.5, "percent", 1,
     "Our assumption: the agent's fee when selling, at most 3% plus ¥60,000 plus consumption tax"),
]

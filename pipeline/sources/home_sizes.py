"""What a home behind each city price is like: its size in m², its rooms or its bedrooms, from official sources.

The price table (data/clean/home_prices.csv) carries these beside each city's newest price: `avg_size_sqm`,
`typical_rooms`, `typical_bedrooms`, `size_band_sqm` ("50-75"), `size_source_id` and `size_date`. Each source
describes a different set of homes, so `KIND` names it and the site says it in those words: flats sold, homes
their owners live in, every certified home, or every home.

Routes tried (27 December 2026), AGENTS.md rule 6:
- United States, US Census Bureau, American Community Survey 1-year, bulk table files (no key, the same files as
  census_homes.py): B25021 "Median Number of Rooms by Tenure" E002 (owner-occupied) and B25042 "Tenure by
  Bedrooms" E003-E008 (owner-occupied, none to 5 or more): work, all 30 metros. Rooms count the kitchen, living
  and bedrooms, not bathrooms (the Bureau's definition). The middle owner home's bedrooms are read from the counts.
- Canada, Statistics Canada, Census 2021 table 98-10-0256-01 via the WDS API (the table of the price): owner
  households by number of bedrooms (dimension 5), all five CMAs: works. No floor area in the census.
- Ireland, CSO PxStat table EBQ03 (Domestic Building Energy Ratings), "Mean floor area" by county or city, all
  dwellings, newest quarter: works (Co. Dublin 116 m², Cork City 94 m², Galway City, Limerick City). It covers every
  home given an energy rating since 2009, not only homes first-time buyers bought. The same table's apartments
  (Co. Dublin 76 m²) go in `flat_size_sqm`, since many first homes in the cities are flats. No sold-size table exists (HPM07
  and the price register carry no floor area).
- Germany, Berlin valuation board, yearly property market report (the PDF of the price): "Die mittlere Wohnfläche
  ... beträgt 70,92 m²", the mean living area of flats sold in 2025: works. The other German boards publish no size
  in a form read here.
- France, Etalab geo-DVF (row-level register of property sales, files.data.gouv.fr/geo-dvf, by department and
  year): `surface_reelle_bati` and `nombre_pieces_principales` of each flat sold: works (Lyon 2025: 61 m²). The DVF
  statistics file behind the price carries no size. Sales of several homes at once are left out.
- United Kingdom, English Housing Survey 2025-26, chapter 1 annex, Annex Table 1.6 "Stock profile of dwellings":
  mean floor area of owner-occupied homes, England (108 m² in 2025): works. England only; nothing official for
  first-time buyers' homes, nor for Wales or Scotland in the same form. Land Registry's price data has no size.
- Netherlands, CBS StatLine 83704NED (homes by floor-area class and municipality, OData v3): works. All homes, not
  only those sold; the class holding the middle home is shown ("50 to 75 m²").
- Sweden, SCB PxWeb BO0104T09 (dwellings by size, rooms and kitchen, by municipality, multi-dwelling buildings):
  works. The price covers the metro region; the rooms are those of flats in the city itself.
- Spain, Portugal, Austria, Poland, Switzerland: no official size of the homes sold behind the price was found
  (Spain's appraisal value, Portugal's INE, Statistik Austria, the National Bank of Poland and the Swiss offices publish
  prices per m² only). The site says so and uses its example size.
Raw files stay in data/raw/, out of git.
"""
from __future__ import annotations

import csv
import gzip
import io
import json
import re
import statistics
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict
from datetime import date

from . import census_homes, eu_west
from ..cache import not_published

SOURCES = [
    {"id": "census_acs_rooms", "name": "US Census Bureau, American Community Survey: rooms and bedrooms of owner homes",
     "url": "https://www.census.gov/programs-surveys/acs/data/summary-file.html"},
    {"id": "statcan_census_bedrooms", "name": "Statistics Canada, Census 2021: owner homes by bedrooms",
     "url": "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810025601"},
    {"id": "cso_ber_floor_area", "name": "Central Statistics Office Ireland, floor area of energy-rated homes (EBQ03)",
     "url": "https://data.cso.ie/table/EBQ03"},
    {"id": "geo_dvf", "name": "Etalab, geo-DVF register of property sales",
     "url": "https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees"},
    {"id": "ehs_stock_profile", "name": "English Housing Survey, floor area by tenure (Annex Table 1.6)",
     "url": "https://www.gov.uk/government/collections/english-housing-survey"},
    {"id": "cbs_stock_size", "name": "Statistics Netherlands, homes by floor area (83704NED)",
     "url": "https://opendata.cbs.nl/statline/#/CBS/nl/dataset/83704NED"},
    {"id": "scb_dwelling_rooms", "name": "Statistics Sweden, dwellings by rooms (BO0104T09)",
     "url": "https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BO__BO0104__BO0104D/BO0104T09/"},
]
# Which homes each source describes; the site words the line by it. Berlin's "sold_mean" are flats sold, Italy's
# "sold_homes_mean" every dwelling sold (the observatory's "abitazioni compravendute"), so the price says "home". "sold_*" sizes are those of the homes sold behind
# a price per m², so the price box starts from them.
KIND = {"census_acs_rooms": "owner_homes", "statcan_census_bedrooms": "owner_homes", "cso_ber_floor_area": "certified_homes",
        "berlin_gaa": "sold_mean", "geo_dvf": "sold_median", "ehs_stock_profile": "owner_homes_england",
        "cbs_stock_size": "all_homes", "scb_dwelling_rooms": "flats", "omi_report": "sold_homes_mean",
        "mlit_reinfolib": "sold_median"}
COLUMNS = ("avg_size_sqm", "flat_size_sqm", "typical_rooms", "typical_bedrooms", "size_band_sqm", "size_source_id",
           "size_date")
BLANK = dict.fromkeys(COLUMNS, "")


def middle(counts: list[tuple[object, float]]):
    """The class the middle home falls in, from (class, count) pairs in order."""
    half, below = sum(n for _, n in counts) / 2, 0.0
    for label, n in counts:
        below += n
        if below >= half:
            return label
    raise ValueError("no homes counted")


def with_size(rows: list[dict], sizes: dict[str, dict]) -> list[dict]:
    """Every price row gets the size columns, filled on each city's newest row only. A city in `sizes` that has no
    price raises, so a renamed city is not lost without a word."""
    newest = {}
    for r in rows:
        if r["city"] not in newest or r["date"] > newest[r["city"]]["date"]:
            newest[r["city"]] = r
    unknown = set(sizes) - set(newest)
    if unknown:
        raise ValueError(f"home sizes: no price for {', '.join(sorted(unknown))}")
    return [{**r, **BLANK, **(sizes.get(r["city"], {}) if r is newest[r["city"]] else {})} for r in rows]


def sized(fetch, sizes):
    """An adapter's fetch: prices, then the size of the home behind each city's newest one. A size file that is not
    there (offline, without it) leaves the sizes blank rather than the prices out; any other fault fails the adapter,
    which then keeps its last good rows."""
    def run(cache, done):
        rows = fetch(cache)
        try:
            return with_size(rows, sizes(cache))
        except Exception as exc:
            if not not_published(exc):
                raise
            cache.note("home_sizes", f"no size file ({exc}); prices kept without sizes")
            return with_size(rows, {})
    return run


def from_rows(rows: list[dict]) -> list[dict]:
    """Prices whose own source gives the size of the homes sold (Italy's observatory: total floor area over homes sold;
    Japan's transaction library: the median flat): that size, on each city's newest row."""
    newest = {}
    for r in rows:
        if r["city"] not in newest or r["date"] > newest[r["city"]]["date"]:
            newest[r["city"]] = r
    return with_size(rows, {city: _size(r["source_id"], r["date"], sqm=r["avg_size_sqm"])
                            for city, r in newest.items() if r.get("avg_size_sqm") not in ("", None)})


def _size(source_id: str, when: str, sqm="", rooms="", bedrooms="", band="", flats="") -> dict:
    return {"avg_size_sqm": sqm, "flat_size_sqm": flats, "typical_rooms": rooms, "typical_bedrooms": bedrooms, "size_band_sqm": band,
            "size_source_id": source_id, "size_date": when}


# ---- United States ----

def parse_us(rooms: str, bedrooms: str, year: int) -> dict[str, dict]:
    median_rooms = census_homes.pick(rooms, "B25021", 2, census_homes.METROS)
    counts = census_homes.table(bedrooms, "B25042")
    ids = census_homes.metros(counts)
    out = {}
    for code, (city, _) in census_homes.METROS.items():
        if code not in ids:
            raise ValueError(f"B25042: no value for the {city} metro area ({code})")
        owners = counts[ids[code]][2:8]  # none, 1, 2, 3, 4, 5 or more
        beds = middle(list(enumerate(owners)))
        if beds == 5:
            raise ValueError(f"B25042: the middle owner home in {city} is in the open top class")
        out[city] = _size("census_acs_rooms", str(year), rooms=median_rooms[code], bedrooms=beds)
    return out


def us(cache) -> dict[str, dict]:
    year = max(census_homes._each_year(cache, "B25077", 1))  # the year of the price
    return parse_us(census_homes._text(cache, year, "b25021"), census_homes._text(cache, year, "b25042"), year)


# ---- Canada ----

CAN_BEDROOMS = (2, 3, 4, 5, 6)  # none, 1, 2, 3, 4 or more
CAN_REQ = [{"productId": 98100256, "coordinate": f"{g}.1.1.1.{b}.1.1.1.0.0", "latestN": 1}
           for g in (94, 158, 35, 117, 81) for b in CAN_BEDROOMS]
CAN_CITY = {94: "Toronto", 158: "Vancouver", 35: "Montreal", 117: "Calgary", 81: "Ottawa"}
WDS = "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromCubePidCoordAndLatestNPeriods"


def parse_can(text: str) -> dict[str, dict]:
    got: dict[int, dict[int, float]] = defaultdict(dict)
    when = {}
    for item in json.loads(text):
        if item.get("status") != "SUCCESS":
            raise ValueError(f"StatCan WDS: {item}")
        o = item["object"]
        m = [int(x) for x in o["coordinate"].split(".")]
        for p in o["vectorDataPoint"]:
            got[m[0]][m[4]] = float(p["value"])
            when[m[0]] = p["refPer"][:4]
    out = {}
    for g, city in CAN_CITY.items():
        if set(got[g]) != set(CAN_BEDROOMS):
            raise ValueError(f"StatCan 98-10-0256: bedrooms missing for {city}")
        beds = middle([(i, got[g][b]) for i, b in enumerate(CAN_BEDROOMS)])
        if beds == 4:
            raise ValueError(f"StatCan 98-10-0256: the middle owner home in {city} is in the open top class")
        out[city] = _size("statcan_census_bedrooms", when[g], bedrooms=beds)
    return out


def can(cache) -> dict[str, dict]:
    return parse_can(cache.text(WDS, "statcan_98100256_bedrooms.json", post_json=CAN_REQ))


# ---- Ireland ----

IRL_AREA = {"Dublin": "Co. Dublin", "Cork": "Cork City", "Galway": "Galway City", "Limerick": "Limerick City"}


def parse_irl(text: str) -> dict[str, dict]:
    ids, labels, at = eu_west._cube(text)
    stat, quarter, rating, kind, fuel, county, renewable = ids
    newest = max(labels[quarter], key=lambda q: (q[:4], q[-1]))
    out = {}
    for city, area in IRL_AREA.items():
        v, flats = (at({stat: "Mean floor area", quarter: newest, rating: "All BER ratings", kind: k,
                        fuel: "All main space heating fuel types", county: area,
                        renewable: "All BER assessed dwellings"}) for k in ("All dwellings", "Apartment (not stated)"))
        if not v or not flats:
            raise ValueError(f"CSO EBQ03: no mean floor area for {area} in {newest}")
        out[city] = _size("cso_ber_floor_area", f"{newest[:4]}-Q{newest[-1]}", sqm=round(float(v)),
                          flats=round(float(flats)))
    return out


def irl(cache) -> dict[str, dict]:
    return parse_irl(cache.text(eu_west.CSO.format(table="EBQ03"), "cso_ebq03.json"))


# ---- France ----

DVF_FILE = "https://files.data.gouv.fr/geo-dvf/latest/csv/{year}/departements/{dep}.csv.gz"


def parse_dvf_sizes(texts: dict[str, io.TextIOBase], year: int) -> dict[str, dict]:
    """The middle size and rooms of a flat sold alone, per city, from the department files."""
    want = {code: city for city, (_, _, codes) in eu_west.FRA_CITIES.items() for code in codes}
    sales: dict[str, dict[str, list[tuple[float, int]]]] = defaultdict(lambda: defaultdict(list))
    for f in texts.values():
        for r in csv.DictReader(f):
            city = want.get(r["code_commune"])
            if city and r["nature_mutation"] == "Vente" and r["type_local"] == "Appartement" and r["surface_reelle_bati"]:
                sales[city][r["id_mutation"]].append((float(r["surface_reelle_bati"]), int(r["nombre_pieces_principales"] or 0)))
    out = {}
    for city in eu_west.FRA_CITIES:
        alone = [flats[0] for flats in sales[city].values() if len(flats) == 1 and flats[0][0] > 0]
        if len(alone) < 200:
            raise ValueError(f"geo-DVF {year}: only {len(alone)} flats sold alone in {city}")
        rooms = [n for _, n in alone if n > 0]
        out[city] = _size("geo_dvf", str(year), sqm=round(statistics.median(s for s, _ in alone)),
                          rooms=round(statistics.median(rooms)))
    return out


def fra(cache, today: date | None = None) -> dict[str, dict]:
    """The newest full year the register has, read from one file per department."""
    deps = dict.fromkeys(dep for dep, _, _ in eu_west.FRA_CITIES.values())
    last = None
    for year in ((today or date.today()).year - 1, (today or date.today()).year - 2):
        try:
            paths = {dep: cache.file(DVF_FILE.format(year=year, dep=dep), f"geo_dvf_{year}_{dep}.csv.gz",
                                     check=_is_gzip) for dep in deps}
        except Exception as exc:
            if not not_published(exc):
                raise
            last = exc
            continue
        files = {dep: io.TextIOWrapper(gzip.open(p), encoding="utf-8", newline="") for dep, p in paths.items()}
        try:
            return parse_dvf_sizes(files, year)
        finally:
            for f in files.values():
                f.close()
    raise ValueError(f"geo-DVF: no file for the last two years ({last})")


def _is_gzip(body: bytes) -> None:
    if body[:2] != b"\x1f\x8b":
        raise ValueError("not a gzip file")


# ---- United Kingdom ----

EHS_URL = ("https://assets.publishing.service.gov.uk/media/6aff144eb42780af1620789f/"
           "2025-26_EHS_Headline_Report_Chapter_1_Annex_Tables.ods")
_T = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
_P = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}p"


def _ods_rows(data: bytes, sheet: str) -> list[list[str]]:
    root = ET.fromstring(zipfile.ZipFile(io.BytesIO(data)).read("content.xml"))
    for t in root.iter(f"{_T}table"):
        if t.get(f"{_T}name") == sheet:
            rows = []
            for r in t.iter(f"{_T}table-row"):
                cells = []
                for c in r:
                    text = " ".join("".join(p.itertext()) for p in c.findall(_P)).strip()
                    cells += [text] * min(int(c.get(f"{_T}number-columns-repeated", "1")), 30)
                rows.append(cells)
            return rows
    raise ValueError(f"English Housing Survey annex: no sheet {sheet}")


def parse_ehs(data: bytes) -> dict:
    """England, owner-occupied homes: the mean floor area, and the year of the table's title."""
    rows = _ods_rows(data, "AT1_6")
    title = next((c for r in rows for c in r if c.startswith("Annex Table 1.6")), "")
    year = re.search(r"(20\d\d)\s*$", title)
    head = next((r for r in rows if "owner occupied" in r), None)
    line = next((r for r in rows if any(c.startswith("mean floor area") for c in r)), None)
    if not (year and head and line):
        raise ValueError("English Housing Survey Annex Table 1.6: title, tenure or mean floor area not found")
    value = float(line[head.index("owner occupied")])
    return _size("ehs_stock_profile", year.group(1), sqm=round(value))


def gbr(cache) -> dict:
    return parse_ehs(cache.get(EHS_URL, "ehs_2025_26_chapter1_annex.ods"))


# ---- Netherlands ----

CBS_SIZE = ("https://opendata.cbs.nl/ODataApi/odata/83704NED/TypedDataSet?$filter=Woningtype eq 'T001100' and "
            "({regions})&$format=json")
NLD_BANDS = {"A041692": (2, 15), "A025407": (15, 50), "A025408": (50, 75), "A025409": (75, 100),
             "A025410": (100, 150), "A025411": (150, 250), "A025412": (250, 500), "A041691": (500, 10_000)}


def parse_nld(text: str) -> dict[str, dict]:
    rows = json.loads(text)["value"]
    newest = max(r["Perioden"] for r in rows)
    out = {}
    for code, (city, _) in eu_west.NLD_CITIES.items():
        mine = {r["Oppervlakteklasse"]: r["BeginstandWoningvoorraad_1"] for r in rows
                if r["RegioS"].strip() == code and r["Perioden"] == newest}
        if not all(mine.get(k) is not None for k in NLD_BANDS):
            raise ValueError(f"CBS 83704NED: size classes missing for {city} in {newest}")
        low, high = middle([(band, mine[k]) for k, band in NLD_BANDS.items()])
        out[city] = _size("cbs_stock_size", newest[:4], band=f"{low}-{high}")
    return out


def nld(cache) -> dict[str, dict]:
    regions = " or ".join(f"RegioS eq '{code}'" for code in eu_west.NLD_CITIES)
    return parse_nld(cache.text(CBS_SIZE.format(regions=regions).replace(" ", "%20"), "cbs_83704NED_cities.json"))


# ---- Sweden ----

SCB_ROOMS = "https://api.scb.se/OV0104/v1/doris/en/ssd/START/BO/BO0104/BO0104D/BO0104T09"
SWE_CITY = {"0180": "Stockholm", "1480": "Gothenburg", "1280": "Malmö", "0380": "Uppsala"}
SWE_ROOMS = {"1RK": 1, "2RK": 2, "3RK": 3, "4RK": 4, "5RK": 5, "6+RK": 6}  # rooms and a kitchen; 6 is "6 or more"


def scb_query(year: int | None = None) -> dict:
    when = {"filter": "item", "values": [str(year)]} if year else {"filter": "top", "values": ["1"]}
    return {"query": [{"code": "Region", "selection": {"filter": "item", "values": list(SWE_CITY)}},
                      {"code": "Hustyp", "selection": {"filter": "item", "values": ["FLERBO"]}},
                      {"code": "Lagenhetstyp", "selection": {"filter": "item", "values": list(SWE_ROOMS)}},
                      {"code": "Tid", "selection": when}],
            "response": {"format": "json"}}


def parse_swe(text: str) -> dict[str, dict]:
    data = json.loads(text)["data"]
    got: dict[str, dict[str, float]] = defaultdict(dict)
    years = set()
    for d in data:
        region, _, kind, year = d["key"]
        got[region][kind] = float(d["values"][0])
        years.add(year)
    if len(years) != 1:
        raise ValueError(f"SCB BO0104T09: expected one year, got {sorted(years)}")
    year, out = years.pop(), {}
    for code, city in SWE_CITY.items():
        if set(got[code]) != set(SWE_ROOMS):
            raise ValueError(f"SCB BO0104T09: size classes missing for {city}")
        rooms = middle([(n, got[code][k]) for k, n in SWE_ROOMS.items()])
        if rooms == 6:
            raise ValueError(f"SCB BO0104T09: the middle flat in {city} is in the open top class")
        out[city] = _size("scb_dwelling_rooms", year, rooms=rooms)
    return out


def swe(cache) -> dict[str, dict]:
    return parse_swe(cache.text(SCB_ROOMS, "scb_bo0104t09_cities.json", post_json=scb_query()))

"""Home prices in big cities, for the home-affordability tool's starting price.

Routes tested (December 2026), AGENTS.md rule 6:
- United States: the Census Bureau's survey, in census_homes.py.
- Germany: the official valuation boards (Gutachterausschüsse), in german_boards.py. Berlin's board publishes its yearly
  average sale price per square metre in its market report (PDF), read here from the report's summary page. The GREIX
  index covers more cities, but its terms do not allow free reuse, and listing portals quote asking prices.
- Switzerland: no office publishes one price table for all cities; the Federal Statistical Office publishes an index
  only. So: Zurich from the city's open data (median sale price per m2, every flat sold on the open market);
  Geneva from the cantonal statistics office OCSTAT (table T 05.05.1.4.04, median, open market, price-controlled
  flats left out). Basel, Bern and Lucerne are left out: the only city prices found are in a private report (HoMPA) that
  may not be republished; Basel-Stadt's open file has no city-wide figure. Listing portals quote asking prices, not sales.
- India: National Housing Bank RESIDEX, HPI@Assessment Prices, carpet-area price per sq ft, 50 cities, quarterly:
  works, through the address its own "Export Excel" button calls. That export starts in April to June 2025 (base year
  2024-25). The older series that holds 2019 is not linked to it and is not read. Off unless ENABLE_NHB_RESIDEX=1
  (see india_property.py).
  MagicBricks answers 403 and quotes asking prices.
"""
from __future__ import annotations

import csv
import io
import json
import re
import sys
from datetime import date

from pypdf import PdfReader

from ..cache import not_published
from . import xlsx_read

SOURCES = [
    {"id": "berlin_gaa", "name": "Gutachterausschuss für Grundstückswerte in Berlin, Immobilienmarktbericht",
     "url": "https://www.berlin.de/gutachterausschuss/marktinformationen/marktanalyse/"},
    {"id": "zurich_sales", "name": "Statistik Stadt Zürich, median sale prices of flats (open data)",
     "url": "https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157"},
    {"id": "geneva_ocstat", "name": "OCSTAT, Geneva statistics office, sale prices of flats (T 05.05.1.4.04)",
     "url": "https://statistique.ge.ch/domaines/05/05_05/tableaux.asp"},
    {"id": "nhb_residex", "name": "National Housing Bank of India, RESIDEX, prices since 2025",
     "url": "https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024"},
]
FIRST_YEAR = 2019

BERLIN_REPORT = ("https://www.berlin.de/gutachterausschuss/_assets/amarktinformationen/amarktanalyse/"
                 "04-03-010-{yy}00.pdf")  # report {yy}/{yy+1} covers sales in 20{yy}
BERLIN_LINE = re.compile(r"mittlerer\s+Kaufpreis\s+für\s+Eigentumswohnungen\s+([\d.]+)\s*€/m²")
BERLIN_SIZE = re.compile(r"mittlere\s+Wohnfläche[^0-9]{0,120}?beträgt\s+(\d{2,3},\d{1,2})\s*m²")
ZURICH_URL = ("https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157/"
              "download/BAU515OD5157.csv")
GENEVA_URL = "https://statistique.ge.ch/statistique/tel/domaines/05/05_05/T_05_05_1_4_04.xlsx"
RESIDEX_URL = "https://residex.nhbonline.org.in/DashboardBY2024/GetFileDataToDownload"
RESIDEX_FORM = {"reporttype": "PIVOT_HFC_PRICE", "qtr": 0, "cityid": 0, "pricemtdid": 2, "lang": 0}
RESIDEX_STATES = {
    "AP": ("Vizag", "Vijayawada"), "AS": ("Guwahati",), "BR": ("Patna",), "CG": ("Raipur",), "CH": ("Chandigarh (Tricity)",),
    "DL": ("Delhi",), "GJ": ("Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"), "HR": ("Faridabad", "Gurugram"),
    "JH": ("Ranchi",), "KA": ("Bengaluru",), "KL": ("Kochi", "Thiruvananthapuram"),
    "MH": ("Mumbai", "Pune", "Nagpur", "Nashik", "Kalyan Dombivali", "Mira Bhayander", "Navi Mumbai", "Panvel", "Thane",
           "Vasai Virar", "Chakan", "Pimpri Chinchwad"),
    "MP": ("Indore", "Bhopal"), "OD": ("Bhubaneswar",), "PB": ("Ludhiana",), "RJ": ("Jaipur", "Bhiwadi"),
    "TN": ("Chennai", "Coimbatore"), "TS": ("Hyderabad",), "UK": ("Dehradun",),
    "UP": ("Kanpur", "Lucknow", "Meerut", "Ghaziabad", "Greater Noida", "Noida"),
    "WB": ("Kolkata", "Howrah", "New Town Kolkata", "Bidhan Nagar (Excluding Rajarhat)"),
}
RESIDEX_STATE = {city: st for st, cities in RESIDEX_STATES.items() for city in cities}
RESIDEX_NAMES = {"Vizag": "Visakhapatnam", "Bidhan Nagar (Excluding Rajarhat)": "Bidhan Nagar", "Chandigarh (Tricity)": "Chandigarh"}
QUARTER = {"Mar": 1, "Jun": 2, "Sep": 3, "Dec": 4}


def _is_xlsx(body: bytes) -> None:
    """Geneva's statistics address sometimes answers with a news page (24 December 2026)."""
    if not body.startswith(b"PK"):
        raise ValueError("not a spreadsheet")


def _is_pdf(body: bytes) -> None:
    if body[:4] != b"%PDF":
        raise ValueError("not a PDF (the report is not out yet, or an error page came back)")


def parse_berlin(pdf: bytes, year: int) -> dict:
    """Berlin's yearly average sale price per m2 of flats, from the report's summary pages."""
    pages = [page.extract_text() or "" for page in PdfReader(io.BytesIO(pdf)).pages]
    price = next((m for text in pages[:30] if (m := BERLIN_LINE.search(text))), None)
    if not price:
        raise ValueError("Berlin report: no 'mittlerer Kaufpreis für Eigentumswohnungen' line in the first 30 pages")
    # The mean living area of the same flats, in the chapter on flats: "Die mittlere Wohnfläche ... beträgt 70,92 m²".
    size = next((m for text in pages if (m := BERLIN_SIZE.search(text))), None)
    return {"city": "Berlin", "state": "BE", "date": str(year), "value": int(price.group(1).replace(".", "")),
            "avg_size": float(size.group(1).replace(",", ".")) if size else None, "sales": None}


def fetch_berlin(cache, today: date | None = None) -> dict:
    """The newest report that exists: this year's, else last year's."""
    year = (today or date.today()).year
    last = None
    for y in (year - 1, year - 2):
        name = f"berlin_gaa_report_{y}.pdf"
        try:
            body = cache.get(BERLIN_REPORT.format(yy=str(y)[2:]), name, check=_is_pdf)
            return parse_berlin(body, y)
        except Exception as exc:  # try the year before
            last = exc
            if not not_published(exc):
                cache.note("berlin_gaa", f"the {y} report could not be read ({exc}); trying the year before")
    raise ValueError(f"Berlin report: no report for {year - 1} or {year - 2} ({last})")


def _swiss(city, state, year, value, sales, source_id) -> dict:
    return {"city": city, "state": state, "date": str(year), "value": round(value), "avg_size": None,
            "sales": sales, "source_id": source_id}


def parse_zurich(text: str) -> list[dict]:
    """Zurich, whole city: median sale price per m2 of living space, open-market sales of flats, per year."""
    out = [_swiss("Zurich", "ZH", r["Stichtagdatjahr"], float(r["HAPreisWohnflaeche"]), int(r["AnzHA"]), "zurich_sales")
           for r in csv.DictReader(io.StringIO(text))
           if r["RaumLang"] == "Ganze Stadt" and int(r["Stichtagdatjahr"]) >= FIRST_YEAR]
    if not out:
        raise ValueError("Zurich od5157: no 'Ganze Stadt' rows")
    return sorted(out, key=lambda r: r["date"])


def parse_geneva(data: bytes, years) -> list[dict]:
    """Geneva city: median open-market price per m2. One sheet per year. The total row is labelled 'Canton' in
    the file, but its sheet and its count cover the sectors of the city only."""
    out = []
    for year in years:
        try:
            rows = list(xlsx_read.rows(data, str(year)))
        except ValueError:  # that year is not published yet
            continue
        if not any("Ville de Genève" in str(v) for r in rows for v in r.values()):
            raise ValueError("OCSTAT T 05.05.1.4.04: not the City of Geneva sheet")
        cells = [list(r.values()) for r in rows]
        sectors = [c for c in cells if len(c) > 8 and isinstance(c[1], float)]
        total = next(c for c in sectors if str(c[0]).strip() == "Canton")
        if total[1] != sum(c[1] for c in sectors if c is not total):
            raise ValueError(f"OCSTAT {year}: the total row does not add up to the city's sectors")
        out.append(_swiss("Geneva", "GE", year, total[3], int(total[1]), "geneva_ocstat"))
    if not out:
        raise ValueError("OCSTAT T 05.05.1.4.04: no year found")
    return out


def fetch_ch(cache, today: date | None = None) -> list[dict]:
    this_year = (today or date.today()).year
    out = parse_zurich(cache.text(ZURICH_URL, "zurich_od5157.csv"))
    out += parse_geneva(cache.get(GENEVA_URL, "geneva_T_05_05_1_4_04.xlsx", check=_is_xlsx), range(FIRST_YEAR, this_year))
    return out


def _indian(city: str, quarter: str, value: float, source_id: str) -> dict | None:
    if city not in RESIDEX_STATE:
        print(f"warning: RESIDEX: new city {city!r} skipped; add its state to RESIDEX_STATES", file=sys.stderr)
        return None
    month, year = quarter.split()
    return {"city": RESIDEX_NAMES.get(city, city), "state": RESIDEX_STATE[city], "date": f"{year}-Q{QUARTER[month]}",
            "value": round(value), "source_id": source_id}


def _residex_data(body: bytes) -> list[dict]:
    doc = json.loads(body)
    if doc.get("status") != "Success":
        raise ValueError(f"RESIDEX: {doc.get('message', 'no data')}")
    return json.loads(doc["data"])


def parse_residex(body: bytes) -> list[dict]:
    """All cities and quarters of the current series: composite price (all flat sizes), Rs per sq ft of carpet area."""
    out = [_indian(r["City"], r["Quarter"], float(r["Composite Price"].replace(",", "")), "nhb_residex")
           for r in _residex_data(body) if r.get("Composite Price")]
    out = [r for r in out if r]
    if len({r["city"] for r in out}) < 40:
        raise ValueError("RESIDEX: fewer than 40 cities; the export changed")
    return out


def fetch_in(cache) -> list[dict]:
    body = cache.get(RESIDEX_URL, "nhb_residex_carpet.json", post_form=RESIDEX_FORM, check=_residex_data)
    return sorted(parse_residex(body), key=lambda r: (r["city"], r["date"]))

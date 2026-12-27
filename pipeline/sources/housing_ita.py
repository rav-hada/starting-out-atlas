"""Italy (ITA), for "Can I buy?": city home prices and rents from the Revenue Agency property market observatory
(Agenzia delle Entrate, Osservatorio del Mercato Immobiliare, OMI), and Italy's buying and lending rules.

Home prices: the observatory's yearly residential report (Rapporto Immobiliare residenziale, with the Italian Banking
Association) estimates, for each of the eight biggest cities, the total value of the homes sold in the year and their
total floor area. Value divided by floor area is the price per m2 we show; floor area divided by homes sold is the
typical size. The value is the observatory's estimate (homes sold times its average quoted price per m2 in each
city), not prices paid, so every row is marked as an estimate. The report for year Y comes out in May of Y+1.
2019 is read from the 2020 report, the newest year from the newest report.

Rents: the observatory's open-data catalogue (CC BY 4.0), table 013 "Locazioni di abitazioni per comune": every new
lease of a whole home registered with the Revenue Agency in the year, by city and kind of lease. We use the ordinary
long-term lease (ORD_L, the free-market "4+4" contract): total yearly rent divided by total floor area and 12 is the
rent per m2 a month. Yearly, 2019 and the newest year.
Genoa 2019 (3.77 euros per m2 a month) is low but read correctly, checked 27 December 2026: the catalogue's own
ORD_L row is 13,510,908 euros a year over 298,754 m2 from 3,614 leases. It is an outlier in the source, not in this
reader: Genoa's other lease kinds in 2019 run 5.21 to 6.28 euros, and in Genoa most new leases that year were
agreed-rent ones (AGE_L, 7,338 leases at 5.83). So Genoa's rise in rent since 2019 is likely overstated; the figure
is kept as published (one source, one definition for every city) rather than swapped for another kind of lease.

Routes tested (27 December 2026), AGENTS.md rule 6:
- OMI open-data catalogue, https://catalogodatiomi.agenziaentrate.gov.it/catalogo-omi-be-rest/ (the address its own
  download button calls, POST api/OMI/downloadFile, no key): works. 32 datasets: sales counts and floor area by
  provincial capital (quarterly, D162), leases by city (yearly, D229), stock, mortgages. It holds no price table.
- OMI quoted values (quotazioni) by zone, the observatory's price data: a low and a high value per m2 for each of
  dozens of zones per city, half-yearly (newest: first half of 2026). Bulk files need a personal login
  (https://fornituredatiomi.agenziaentrate.gov.it, SPID); the map viewer (geopoi_omi) answers one zone at a time and
  gives no city figure. A city figure would need our own weights across zones, so this route is not used.
- OMI yearly residential report, PDF: works (2020 report for 2019; 2026 report for 2025). The report's notice allows
  use and reworking with the source named; selling the data is not allowed.
- Istat house price index (IPAB): an index only, national and for a few big cities, no price level. Not used here;
  the national trend since 2019 comes from the BIS series (bis_rpp.py).
- Listing portals (Immobiliare.it, Idealista) quote asking prices, not sales, and their terms forbid reuse.
"""
from __future__ import annotations

import base64
import csv
import io
import re

from pypdf import PdfReader

ISO3 = "ITA"
FIRST_YEAR = 2019

# Report year -> PDF. The report for year Y is dated Y+1. A new year needs one new line: the newest report is linked
# from REPORT_PAGE, and its address is also found there when this list is behind.
REPORTS = {
    2020: "https://www.agenziaentrate.gov.it/portale/documents/20143/263076/RI2020_20200521_Residenziale.pdf/"
          "40fee96c-49ad-6edb-e36b-1f54ff623b12",
    2026: "https://www.agenziaentrate.gov.it/portale/documents/20143/263076/RI2026_Residenziale20260521.pdf/"
          "892125df-86a3-c21a-f8a1-86323f45ae93",
}
REPORT_PAGE = ("https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/omi/pubblicazioni/"
               "rapporti-immobiliari-residenziali")
CATALOGUE = "https://catalogodatiomi.agenziaentrate.gov.it/catalogo-omi-be-rest/api/OMI/"
RENTS_DATASET = "D229"
RENT_SEGMENT = "ORD_L"

# Name in the report and the catalogue -> (name shown, ISO 3166-2 region code)
CITIES = {
    "ROMA": ("Rome", "62"),
    "MILANO": ("Milan", "25"),
    "TORINO": ("Turin", "21"),
    "NAPOLI": ("Naples", "72"),
    "GENOVA": ("Genoa", "42"),
    "PALERMO": ("Palermo", "82"),
    "BOLOGNA": ("Bologna", "45"),
    "FIRENZE": ("Florence", "52"),
}

SOURCES = [
    {"id": "omi_report", "name": "Revenue Agency property market observatory (Agenzia delle Entrate, OMI), yearly "
     "residential report: value and floor area of homes sold in the biggest cities", "url": REPORT_PAGE},
    {"id": "omi_rents", "name": "Revenue Agency property market observatory (Agenzia delle Entrate, OMI), open data: "
     "new home leases registered by city (CC BY 4.0)", "url": "https://www.agenziaentrate.gov.it/portale/catalogo-dati-omi"},
]

# ---- prices: the yearly report ----

_NUM = r"\d{1,3}(?:\.\d{3})*(?:,\d+)?"


def _num(s: str) -> float:
    return float(s.replace(".", "").replace(",", "."))


def _is_pdf(body: bytes) -> None:
    if body[:4] != b"%PDF":
        raise ValueError("OMI report: not a PDF")


def _table(text: str, title: str) -> str:
    """The text of the big-city table whose title starts with `title`, up to the next table or figure."""
    m = re.search(r"Tabella \d+:\s*" + title + r"(?!.*\.{5})", text)  # not the list of tables at the back
    if not m:
        raise ValueError(f"OMI report: table '{title}' not found")
    end = re.search(r"\n(?:Tabella|Figura) \d+:", text[m.end():])
    return text[m.end(): m.end() + end.start() if end else None]


def parse_report(pdf: bytes, year: int) -> list[dict]:
    """One row per big city: price per m2 (total value / total floor area), typical size, homes sold."""
    text = "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(pdf)).pages)
    text = re.sub(r"[ \t]+", " ", text)
    area = _table(text, r"Superficie totale e media per abitazioni compravendute nel " + str(year))
    value = _table(text, r"Stima del fatturato totale e medio per unità e variazione annua principali città")
    if f"fatturato {year}" not in re.sub(r"\s+", " ", value):
        raise ValueError(f"OMI report: the value table is not for {year}")
    out = []
    for name, (city, region) in CITIES.items():
        a = re.search(rf"^{name} ({_NUM}) ({_NUM})", area, re.M)  # city: total m2, average m2 (first two columns)
        v = re.search(rf"^{name} ({_NUM}) ", value, re.M)  # total value, millions of euros (first column)
        if not a or not v:
            raise ValueError(f"OMI report {year}: {name} not found")
        total_m2, size, total_eur = _num(a.group(1)), _num(a.group(2)), _num(v.group(1)) * 1e6
        if not 40 <= size <= 200 or not 500_000 <= total_eur / 1e3 <= 50_000_000:
            raise ValueError(f"OMI report {year}: {name} reads {size} m2, {total_eur:,.0f} euros")
        out.append({"iso3": ISO3, "city": city, "state": region, "date": str(year), "value": round(total_eur / total_m2),
                    "unit": "eur_per_sqm", "avg_size_sqm": size, "sales": round(total_m2 / size),
                    "source_id": "omi_report", "estimate": 1, "provisional": 0})
    return out


def _newest_report(cache) -> tuple[int, str] | None:
    """The newest report linked from the observatory's page, if it is newer than REPORTS."""
    try:
        page = cache.text(REPORT_PAGE, "omi_report_page.html")
    except Exception:  # the pinned list still works
        return None
    m = re.search(r'href="([^"]*/RI(\d{4})_?Residenziale[^"]*\.pdf[^"]*)"', page)
    if not m:
        return None
    url = m.group(1) if m.group(1).startswith("http") else "https://www.agenziaentrate.gov.it" + m.group(1)
    return int(m.group(2)), url.split("?")[0]


def fetch_prices(cache) -> list[dict]:
    reports = dict(REPORTS)
    if (found := _newest_report(cache)) and found[0] > max(reports):
        reports[found[0]] = found[1]
    newest = max(reports)
    out = []
    for report_year in (FIRST_YEAR + 1, newest):
        pdf = cache.get(reports[report_year], f"omi_report_{report_year}.pdf", check=_is_pdf)
        out += parse_report(pdf, report_year - 1)
    order = [c for c, _ in CITIES.values()]
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


# ---- rents: the open-data catalogue ----

def _catalogue(cache, call: str, body: dict, name: str):
    import json
    return json.loads(cache.text(CATALOGUE + call, name, post_json=body))


def parse_rents(text: str, year: int) -> list[dict]:
    rows = list(csv.DictReader(io.StringIO(text), delimiter=";"))
    need = {"Anno", "Segmento", "Comune", "N_ABITAZIONI_LOCATE_A", "SUPERFICIE_MQ_A", "CANONE_ANNUO_EURO_A"}
    if not rows or not need <= set(rows[0]):
        raise ValueError(f"OMI leases {year}: columns changed ({sorted(rows[0]) if rows else 'empty'})")
    out = []
    for name, (city, _) in CITIES.items():
        r = next((r for r in rows if r["Comune"].strip() == name and r["Segmento"] == RENT_SEGMENT
                  and r["Anno"] == str(year)), None)
        if r is None:
            raise ValueError(f"OMI leases {year}: {name} has no {RENT_SEGMENT} row")
        homes, m2, rent_year = (float(r[k].replace(",", ".")) for k in
                                ("N_ABITAZIONI_LOCATE_A", "SUPERFICIE_MQ_A", "CANONE_ANNUO_EURO_A"))
        if homes < 500:
            raise ValueError(f"OMI leases {year}: only {homes:.0f} leases in {name}")
        out.append({"iso3": ISO3, "city": city, "date": str(year), "value": round(rent_year / m2 / 12, 2),
                    "unit": "eur_per_sqm", "source_id": "omi_rents", "estimate": 0, "provisional": 0})
    return out


def fetch_rents(cache) -> list[dict]:
    years = _catalogue(cache, "filterValues", {"id": RENTS_DATASET, "values": [], "filtro": "anno"},
                       "omi_rents_years.json")
    newest = max(int(y) for y in years)
    out = []
    for year in (FIRST_YEAR, newest):
        got = _catalogue(cache, "downloadFile", {"id": RENTS_DATASET, "configuration": {"anno": str(year)}},
                         f"omi_rents_{year}.json")
        if got.get("statusCode") == "01" or not got.get("body"):
            raise ValueError(f"OMI leases: no file for {year}")
        out += parse_rents(base64.b64decode(got["body"]).decode("utf-8-sig"), year)
    order = [c for c, _ in CITIES.values()]
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


# ---- buying and lending rules ----

RULE_SOURCES = [
    {"id": "omi_report_rules", "name": "Revenue Agency property market observatory and Italian Banking Association, "
     "Rapporto Immobiliare 2026: home loans, their length and the affordability test", "url": REPORTS[2026]},
    {"id": "it_purchase_taxes", "name": "Revenue Agency (Agenzia delle Entrate), guide to buying a home: taxes and "
     "first-home relief", "url": "https://www.agenziaentrate.gov.it/portale/l-acquisto-della-casa-le-imposte-e-le-agevolazioni-fiscali"},
]

RULES = [
    # rule, value, unit, estimate, source
    ("max_payment_share_net", 30, "percent", 1,
     "Revenue Agency property market observatory and Italian Banking Association (Rapporto Immobiliare 2026): a home "
     "counts as affordable when the loan payment takes at most 30% of a household's disposable income. No law sets a "
     "limit"),
    ("stretched_payment_share_net", 35, "percent", 1,
     "Our assumption: above 35% of take-home pay is too much; Italian banks usually stop at about a third of income"),
    ("deposit_share", 20, "percent", 1,
     "Revenue Agency property market observatory (Rapporto Immobiliare 2026): in 2025 loans covered about 79% of the "
     "value of the homes bought with one, so buyers brought about a fifth themselves"),
    ("loan_years", 25, "years", 1,
     "Revenue Agency property market observatory (Rapporto Immobiliare 2026): new home loans ran 25.6 years on average "
     "in 2025"),
    ("buying_cost_share", 6, "percent", 1,
     "Our estimate: about 6% of the price. A first home bought from a private seller pays 2% registration tax on its "
     "land-registry value, usually far below the price, plus €50 mortgage and €50 cadastral tax (Revenue Agency); "
     "notary fees of about 1.5% to 2.5%; and an agent's fee of about 3% plus VAT, which in Italy the buyer pays too. "
     "A second home pays 9%; a new first home bought from a builder pays VAT of 4% instead"),
    ("selling_cost_share", 3.7, "percent", 1,
     "Our assumption: an agent's fee of about 3% plus 22% VAT when selling"),
]

"""Asking rents in German cities, from the federal Deutschlandatlas.

Field preis_miet: "Wiedervermietungsmieten inserierter Wohnungen (Angebotsmieten nettokalt)", EUR per m2 a month,
by district; the cities used here are districts of their own. The data file's
terms: "Vervielfältigung und Verbreitung, auch auszugsweise, mit Quellenangabe gestattet."

The download page is read for the newest yearly edition (HAnn); the year of the rents is read from the indicator's
description in that edition's workbook.
"""
from __future__ import annotations

import csv
import io
import re
import xml.etree.ElementTree as ET
import zipfile

SITE = "https://deutschlandatlas.bund.de"
PAGE = SITE + "/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien"
SOURCE = {"id": "deutschlandatlas_rents", "name": "Deutschlandatlas, asking rents by district", "url": PAGE,
          "publisher": "Bundesministerium für Wohnen, Stadtentwicklung und Bauwesen (Deutschlandatlas; data: BBSR)",
          "license": "Copying and distribution allowed with the source named (the data file's own terms)",
          "license_url": PAGE, "datasets": ["Deutschlandatlas_KRS1224_HA26.csv, field preis_miet"]}

CITIES = {
    "11000": "Berlin", "02000": "Hamburg", "05315": "Cologne",
    "05124": "Wuppertal", "05515": "Münster",
    "01003": "Lübeck", "12054": "Potsdam",
}


def newest_files(page: str) -> tuple[str, str]:
    """(district CSV address, workbook address) of the newest edition linked on the download page."""
    found = re.findall(r'href="([^"]*/HA(\d\d)/Deutschlandatlas_KRS\d{4}_HA\d\d\.csv)"', page)
    if not found:
        raise ValueError("Deutschlandatlas: no district CSV on the download page")
    edition = max(e for _, e in found)
    path = max(p for p, e in found if e == edition)  # the newest district boundaries (KRSmmyy, same month)
    book = re.search(rf'href="([^"]*/Deutschlandatlas-Daten_HA{edition}\.xlsx)"', page)
    if not book:
        raise ValueError("Deutschlandatlas: no workbook on the download page")
    return SITE + path, SITE + book[1]


def year_in(strings_xml: bytes) -> str:
    """The year in the description of preis_miet, from a workbook's shared strings."""
    for item in ET.fromstring(strings_xml):
        m = re.search(r"Indikatorkürzel:\s*preis_miet\s+Wiedervermietungsmieten.*?im Jahr (20\d\d)",
                      "".join(item.itertext()), re.S)
        if m:
            return m[1]
    raise ValueError("Deutschlandatlas: the workbook does not say which year preis_miet is for")


def parse_rents(data: bytes, year: str) -> list[dict]:
    rows = csv.DictReader(io.StringIO(data.decode("cp1252")), delimiter=";")
    by_key = {r["Regionalschlüssel"].zfill(8)[:5]: r.get("preis_miet", "") for r in rows}
    out = []
    for key, city in CITIES.items():
        text = by_key.get(key, "")
        if not re.fullmatch(r"\d+(,\d+)?", text):
            raise ValueError(f"Deutschlandatlas: no rent for {city}")
        out.append({"iso3": "DEU", "city": city, "date": year, "value": float(text.replace(",", ".")),
                    "unit": "eur_per_sqm", "source_id": SOURCE["id"]})
    return out


def fetch(cache) -> list[dict]:
    csv_url, book_url = newest_files(cache.text(PAGE, "deutschlandatlas_page.html"))
    with zipfile.ZipFile(cache.file(book_url, "deutschlandatlas.xlsx")) as z:
        year = year_in(z.read("xl/sharedStrings.xml"))
    return parse_rents(cache.get(csv_url, "deutschlandatlas_krs.csv"), year)

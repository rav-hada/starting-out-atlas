"""Germany's quarterly nominal wage index (Verdiensterhebung, table 62361), from the office's quarterly report.

Keyless route, tested 26 December 2026: the topic page links the report "Statistischer Bericht - Verdienste" as an
.xlsx for each quarter; sheet 62361-b01 holds the index from the first quarter of 2007. Not usable without an
account: both GENESIS interfaces (rest/2020 and the older web service answer 401 to the guest login).

The office links the old and the new survey over 2022 (methods paper "Nominallohnindex und Reallohnindex": the series
are joined "mit der durchschnittlichen jährlichen Veränderungsrate der letzten zehn Jahre") and says the break cannot
be fully removed. So 2022 is flagged as a break in series."""
from __future__ import annotations

import re

from . import xlsx_read

SOURCE = {"id": "destatis_wage_index", "name": "Statistisches Bundesamt, nominal wage index (table 62361)",
          "url": "https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Realloehne-Nominalloehne/_inhalt.html"}
DATASET = "62361 nominal wage index, quarterly (Statistischer Bericht, table b01)"
DEFINITION = ("Gross monthly earnings of all employees, full-time, part-time and marginal, including special payments "
              "(nominal wage index).")
LINKED = "The office links the old and new survey over 2022 and says the break cannot be fully removed."
SHEET = "62361-b01 "  # the office writes it with a space at the end
_QUARTER_ROW = re.compile(r"([1-4])\. Quartal (\d{4})$")
_LINK = re.compile(r'href="([^"]*statistischer-bericht-verdienste-5623601(\d\d)(32\d\d)\.xlsx[^"]*)"')


def newest_report(page: str) -> str:
    """The address of the newest quarter's workbook. File names end ...5623601 26 32 3 5: year, series,
    quarter."""
    found = {(year, rest): link for link, year, rest in _LINK.findall(page)}
    if not found:
        raise ValueError("Destatis: the topic page links no quarterly report; the page changed")
    link = found[max(found)].replace("&amp;", "&")
    return link if link.startswith("http") else "https://www.destatis.de/" + link.lstrip("/")


def parse(data: bytes) -> dict[str, float]:
    """{"2026-Q3": nominal index}, from the printed table: the CSV sheet beside it labels the newest quarter wrongly
    (26 December 2026)."""
    columns, out = None, {}
    for r in xlsx_read.rows(data, SHEET):
        if columns is None:
            if "Nominallohnindex" in (names := {str(v).strip(): k for k, v in r.items()}):
                columns = names["Nominallohnindex"]
            continue
        label = _QUARTER_ROW.match(str(r.get(0, "")).strip())
        if label and columns in r:
            try:
                out[f"{label[2]}-Q{label[1]}"] = float(r[columns])
            except ValueError:
                continue  # a quarter with no figure
    if "2019-Q1" not in out:
        raise ValueError("Destatis: no 2019 in the wage index; the sheet layout changed")
    return out


def fetch(cache) -> dict[str, float]:
    page = cache.text(SOURCE["url"], "destatis_wages_page.html", check=lambda b: newest_report(b.decode()))
    return parse(cache.get(newest_report(page), "destatis_verdienste_quarter.xlsx"))

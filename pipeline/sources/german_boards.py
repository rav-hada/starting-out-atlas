"""German city flat prices, EUR per m2 of living space, from the official valuation boards (Gutachterausschüsse) that
publish under an open licence. Berlin's board is read in home_prices.py.

Only figures a board prints itself for the whole city are used; nothing is worked out from part-tables.

- Münster, from its board's report (dl-de/zero-2-0): printed city-wide mean of resales, table "Durchschnittspreise nach
  Art der Veräußerung", 2019 and the newest year; `sales` is the number of resales behind the newest year.
- Cologne, from its board's report (dl-de/zero-2-0): printed city-wide mean of all flats sold, new and resold,
  table "Durchschnittliche Preisentwicklung seit 1989 (stadtweit)". `sales` is the number of suitable cases the
  chapter states for the newest year (4,067 for 2025); none is printed with the 2019 mean, whose district tables
  list far more than 400.
- Wuppertal, from its board's reports (dl-de/zero-2-0): printed city-wide mean of resales; `sales` is the number
  of contracts with a known living area (632 in 2025, 456 in 2019).
- Hamburg: Immobilienmarktbericht, table 3.3, mean of all flats sold (dl-de/by-2-0).
- Potsdam: Brandenburg state report, resales in apartment blocks (dl-de/by-2-0), mean of 287 sales in 2025. No 2019:
  the 2019 report prints a median, not a mean.
- Lübeck: Grundstücksmarktübersicht, resales. Its licence sentence: "Die Vervielfältigung oder Wiedergabe von
  Auswertungsergebnissen aus dieser Übersicht des Gutachterausschusses für Grundstückswerte ist nur mit
  Quellenangabe gestattet." 2019 from the 2020 report.

Left out (December 2026):
- Bonn: its report's mean price rests on 159 sales only. Bielefeld: sample prices and a regression, no city-wide
  mean. Aachen: index series only.
- Dortmund, Düsseldorf, Essen, Duisburg, Bochum, Mönchengladbach, Gelsenkirchen, Krefeld. The state's open table we.csv
  is not usable for whole cities: Dortmund's number of sales for 2025 (2,900) is a price typed into the wrong column
  (its board counts 1,588 resales), and Düsseldorf, Essen, Duisburg and Bochum leave out the oldest buildings or most of
  the sales. Their own reports print no city-wide mean as text; Mönchengladbach shows one only as a drawing.
No city-wide flat price with a licence to reuse it was found for:
- Leipzig: the board's report says "Alle Rechte vorbehalten".
- Dresden: "Alle Rechte ... sind dem Herausgeber vorbehalten."
- Stuttgart: only non-commercial extracts may be copied.
- Munich: reprint needs permission.
- Frankfurt: the city's site refuses scripted downloads (HTTP 403), and no open licence was found.
- govdata.de and the open data portals of Leipzig, Munich and Stuttgart list no flat price dataset.
"""
from __future__ import annotations

import io
import re
from datetime import date

from pypdf import PdfReader

BASE_YEAR = 2019
MIN_SALES = 400
_ZERO = {"license": "Datenlizenz Deutschland Zero 2.0 (dl-de/zero-2-0)",
         "license_url": "https://www.govdata.de/dl-de/zero-2-0"}
_BY = {"license": "Datenlizenz Deutschland Namensnennung 2.0 (dl-de/by-2-0)",
       "license_url": "https://www.govdata.de/dl-de/by-2-0"}

NRW_PAGE = "https://www.boris.nrw.de/"
HAMBURG_URL = "https://daten-hamburg.de/opendata/immobilienmarktberichte/IMB{report}.pdf"
NRW_REPORT_URL = "https://www.boris.nrw.de/borisfachdaten/gmb/{year}/GMB_{key}_{year}.pdf"
COLOGNE_KEY, MUENSTER_KEY, WUPPERTAL_KEY = "11400", "11900", "12300"
BB_DIR = "https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/"
BB_URL = BB_DIR + "GMB_Land.pdf"
LUEBECK_URL = ("https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb{year}Luebeck.pdf"
               "?__blob=publicationFile&v=1")

SOURCES = [
    {"id": "nrw_boards", "name": "Gutachterausschüsse NRW, Grundstücksmarktberichte", "url": NRW_PAGE,
     "publisher": "Gutachterausschüsse für Grundstückswerte in Nordrhein-Westfalen", **_ZERO,
     "datasets": ["GMB_11400_2026.pdf", "GMB_11900_2026.pdf", "GMB_12300_2026.pdf", "GMB_12300_2020.pdf"]},
    {"id": "hamburg_board", "name": "Gutachterausschuss Hamburg, Immobilienmarktbericht",
     "url": HAMBURG_URL.format(report=2026), "publisher": "Gutachterausschuss für Grundstückswerte in Hamburg", **_BY,
     "datasets": ["Immobilienmarktbericht Hamburg 2026, table 3.3"]},
    {"id": "brandenburg_board", "name": "Gutachterausschüsse Brandenburg, Grundstücksmarktbericht", "url": BB_URL,
     "publisher": "Oberer Gutachterausschuss für Grundstückswerte im Land Brandenburg", **_BY,
     "datasets": ["GMB_Land.pdf"]},
    {"id": "luebeck_board", "name": "Gutachterausschuss Lübeck, Grundstücksmarktübersicht",
     "url": LUEBECK_URL.format(year=2025), "publisher": "Gutachterausschuss für Grundstückswerte in der Hansestadt Lübeck",
     "license": "Reuse with the source named (the report's own terms)", "license_url": LUEBECK_URL.format(year=2025),
     "datasets": ["gaMUeb2025Luebeck.pdf", "gaMUeb2020Luebeck.pdf"]},
]


def _row(city, state, year, value, sales, source_id) -> dict:
    return {"city": city, "state": state, "date": str(year), "value": value, "avg_size": None, "sales": sales,
            "source_id": source_id}


def _number(text: str) -> int:
    return int(text.replace(".", ""))


# ---- PDF reports ----

def _page(pdf: bytes, *needles: str) -> str:
    """Text of the first page that holds every phrase (line breaks ignored)."""
    for page in PdfReader(io.BytesIO(pdf)).pages:
        try:
            text = page.extract_text() or ""
        except Exception:  # a page of drawings can exceed pypdf's limits; the tables are on plain pages
            continue
        flat = " ".join(text.split())
        if all(n in flat for n in needles):
            return text
    raise ValueError(f"no page with '{needles[0]}'; the report's layout changed")


HAMBURG_HEAD = "Mittelwerte der in den jeweiligen Jahren verkauften Eigentumswohnungen"
BB_HEAD = "Eigentumswohnungen Weiterveräußerungen (in Mehrfamilienhäusern)"
LUEBECK_HEAD = "Die nachfolgende Tabelle zeigt die allgemeine Entwicklung"


def parse_hamburg(text: str) -> dict[int, tuple[int, int]]:
    """Table 3.3: year, total price, age, floor area, price per m2, sales -> {year: (price per m2, sales)}."""
    if HAMBURG_HEAD not in " ".join(text.split()):
        raise ValueError("not the table of all flats sold")
    rows = re.findall(r"^\s*(20\d\d)\s+[\d.]+\s+\d+\s+\d+\s+([\d.]+)\s+([\d.]+)\s*$", text, re.M)
    if not rows:
        raise ValueError("no yearly rows in table 3.3")
    return {int(y): (_number(v), _number(n)) for y, v, n in rows}


def parse_brandenburg(text: str) -> tuple[int, int, int]:
    """(year, price per m2, sales) for Potsdam, resales in apartment blocks: the later of the two years."""
    flat = "\n".join(" ".join(line.split()) for line in text.splitlines())
    head = re.search(r"Eigentumswohnungen Weiterveräußerungen \(in\s+Mehrfamilienhäusern\)", flat)
    if not head:
        raise ValueError("not the table of resales in apartment blocks")
    section = flat[head.end():].split("Eigentumswohnungen")[0]
    years = re.search(r"\b(20\d\d) (20\d\d)\b", section)
    line = re.search(r"^Stadt Potsdam ([\d. ]+)$", section, re.M)
    if not years or not line:
        raise ValueError("no Potsdam row under the table's years")
    found, cells = int(years[2]), line[1].split()
    if len(cells) == 8:  # sales, area, price per m2, total price
        return found, _number(cells[5]), _number(cells[1])
    raise ValueError("the Potsdam row has an unknown number of columns")


def parse_luebeck(text: str) -> dict[int, tuple[int, int]]:
    """{year: (price per m2, sales)} from the city-wide table of resales."""
    parts = re.split(r"Weiterverkauf\s*-\s*Wohnungseigentum", text)
    if len(parts) != 2:
        raise ValueError("not the city-wide table of resales")
    rows = re.findall(r"^\s*(20\d\d)\s+(\d+)\s+[\d.]+\s+([\d.]+)\s+[\d.]+\s+[\d.]+\s+\d+\s*$", parts[1], re.M)
    if not rows:
        raise ValueError("no yearly rows in the table of resales")
    return {int(y): (_number(v), int(n)) for y, n, v in rows}


def _report(cache, url: str, years, name: str):
    """(year, bytes) of the newest yearly report that exists."""
    last = None
    for y in years:
        try:
            return y, cache.get(url.format(report=y, year=y), name.format(y))
        except Exception as exc:  # try the year before
            last = exc
    raise ValueError(f"no report found ({last})")


COLOGNE_HEAD = "Durchschnittliche Preisentwicklung seit 1989 (stadtweit)"
COLOGNE_CASES = "Kauffällen für Wohnungs- und Teileigentum"
WUPPERTAL_COUNT = "Kaufverträge über wiederverkaufte Eigentumswohnungen"


def parse_cologne(text: str) -> dict[int, int]:
    """{year: mean price per m2 of all flats sold} from the city-wide yearly table."""
    flat = " ".join(text.split())
    if COLOGNE_HEAD not in flat or "Erstverkauf aus Umwandlung" not in flat:
        raise ValueError("not the city-wide table of flat prices")
    rows = re.findall(r"^\s*(20\d\d)\s+(\d\.\d{3})\b", text, re.M)
    if not rows:
        raise ValueError("no yearly rows in the city-wide table")
    return {int(y): _number(v) for y, v in rows}


def parse_cologne_cases(text: str) -> int:
    m = re.search(r"wurden ([\d.]+) Kauffälle \(ca\. \d+%\) als \W?geeignet", " ".join(text.split()))
    if not m:
        raise ValueError("no number of suitable cases")
    return _number(m[1])


def parse_wuppertal(text: str) -> tuple[int, int, int]:
    """(year, mean price per m2 of resales, contracts with a known living area)."""
    flat = " ".join(text.split())
    year = re.search(r"Im Jahr (20\d\d) wurden insgesamt [\d.]+ " + WUPPERTAL_COUNT, flat)
    sales = re.search(r"Für ([\d.]+) Kaufverträge der insgesamt", flat)
    price = re.search(r"(?:im Wiederverkauf liegt bei rd\.|durchschnittliche Kaufpreis beträgt) ([\d.]+) ?€/m²", flat)
    if not (year and sales and price):
        raise ValueError("no year, number of sales or mean price of resales")
    return int(year[1]), _number(price[1]), _number(sales[1])


MUENSTER_HEAD = "Durchschnittspreise nach Art der Veräußerung"


def parse_muenster(text: str) -> tuple[dict[int, int], int, int]:
    """({year: mean price per m2 of resales}, the newest year, its resales) from the table by kind of sale."""
    flat = " ".join(text.split())
    cases = re.search(r"Im Berichtsjahr (20\d\d) wurden [\d.]+ Kauffälle aus dem Ersterwerb, ([\d.]+) Kauffälle aus dem "
                      r"Weiterverkauf", flat)
    if MUENSTER_HEAD not in flat or "Ersterwerb €/m² WF Weiterverkauf €/m² WF Umwandlung" not in flat or not cases:
        raise ValueError("not the city-wide table by kind of sale")
    rows = re.findall(r"^\s*(20\d\d)\s+\d\.\d{3}\s+(\d\.\d{3})\s+\d\.\d{3}\s*$", text, re.M)
    return {int(y): _number(v) for y, v in rows}, int(cases[1]), _number(cases[2])


def _enough(city: str, sales: int) -> int:
    if sales < MIN_SALES:
        raise ValueError(f"{city}: only {sales} sales")
    return sales


def _nrw_report(cache, key: str):
    this = date.today().year
    url = NRW_REPORT_URL.replace("{key}", key)
    return _report(cache, url, (this, this - 1), f"nrw_gmb_{key}_{{}}.pdf")


def _cologne(cache) -> list[dict]:
    try:
        report, body = _nrw_report(cache, COLOGNE_KEY)
        table = parse_cologne(_page(body, COLOGNE_HEAD, "Erstverkauf aus Umwandlung"))
        sales = _enough("Cologne", parse_cologne_cases(_page(body, COLOGNE_CASES, "geeignet")))
        return [_row("Cologne", "NW", BASE_YEAR, table[BASE_YEAR], None, "nrw_boards"),
                _row("Cologne", "NW", report - 1, table[report - 1], sales, "nrw_boards")]
    except Exception as exc:
        raise ValueError(f"Cologne: {exc!r}") from exc


def _muenster(cache) -> list[dict]:
    try:
        report, body = _nrw_report(cache, MUENSTER_KEY)
        table, year, sales = parse_muenster(_page(body, MUENSTER_HEAD, "Im Berichtsjahr"))
        if year != report - 1:
            raise ValueError(f"the report is for {year}, not {report - 1}")
        return [_row("Münster", "NW", BASE_YEAR, table[BASE_YEAR], None, "nrw_boards"),
                _row("Münster", "NW", year, table[year], _enough("Münster", sales), "nrw_boards")]
    except Exception as exc:
        raise ValueError(f"Münster: {exc!r}") from exc


def _wuppertal(cache) -> list[dict]:
    def read(body):
        count = _page(body, WUPPERTAL_COUNT, "Kaufverträge der insgesamt")
        flat = " ".join(count.split())
        if "durchschnittliche Kaufpreis beträgt" not in flat:  # newer reports state the mean in the summary
            count += "\n" + _page(body, "Eigentumswohnung im Wiederverkauf liegt bei rd.")
        return parse_wuppertal(count)

    try:
        report, body = _nrw_report(cache, WUPPERTAL_KEY)
        old = cache.get(NRW_REPORT_URL.format(year=2020, key=WUPPERTAL_KEY), "nrw_gmb_12300_2020.pdf")
        out = []
        for want, (year, value, sales) in ((BASE_YEAR, read(old)), (report - 1, read(body))):
            if year != want:
                raise ValueError(f"the report is for {year}, not {want}")
            out.append(_row("Wuppertal", "NW", year, value, _enough("Wuppertal", sales), "nrw_boards"))
        return out
    except Exception as exc:
        raise ValueError(f"Wuppertal: {exc!r}") from exc


def fetch_nrw(cache) -> list[dict]:
    return _cologne(cache) + _muenster(cache) + _wuppertal(cache)


def fetch_hamburg(cache, today: date | None = None) -> list[dict]:
    this = (today or date.today()).year
    try:
        report, body = _report(cache, HAMBURG_URL, (this, this - 1), "hamburg_imb_{}.pdf")
        table = parse_hamburg(_page(body, HAMBURG_HEAD))
        return [_row("Hamburg", "HH", y, *table[y], "hamburg_board") for y in (BASE_YEAR, report - 1)]
    except Exception as exc:
        raise ValueError(f"Hamburg: {exc!r}") from exc


def fetch_potsdam(cache) -> list[dict]:
    try:
        text = _page(cache.get(BB_URL, "brandenburg_gmb.pdf"), BB_HEAD, "Stadt Potsdam")
        return [_row("Potsdam", "BB", *parse_brandenburg(text), "brandenburg_board")]
    except Exception as exc:
        raise ValueError(f"Potsdam: {exc}") from exc


def fetch_luebeck(cache, today: date | None = None) -> list[dict]:
    this = (today or date.today()).year
    try:
        newest, body = _report(cache, LUEBECK_URL, (this - 1, this - 2), "luebeck_gaa_{}.pdf")
        now = parse_luebeck(_page(body, LUEBECK_HEAD, "Weiterverkauf - Wohnungseigentum"))
        old = cache.get(LUEBECK_URL.format(year=2020), "luebeck_gaa_2020.pdf")
        base = parse_luebeck(_page(old, LUEBECK_HEAD, "Weiterverkauf - Wohnungseigentum"))
        return [_row("Lübeck", "SH", BASE_YEAR, *base[BASE_YEAR], "luebeck_board"),
                _row("Lübeck", "SH", newest, *now[newest], "luebeck_board")]
    except Exception as exc:
        raise ValueError(f"Lübeck: {exc!r}") from exc


def fetch(cache, today: date | None = None) -> list[dict]:
    """[{'city','state','date':'YYYY','value','avg_size','sales','source_id'}], 2019 where printed and the newest
    year. A failure raises ValueError naming the city."""
    rows = (fetch_nrw(cache) + fetch_hamburg(cache, today) + fetch_potsdam(cache) + fetch_luebeck(cache, today))
    return sorted(rows, key=lambda r: (r["city"], r["date"]))

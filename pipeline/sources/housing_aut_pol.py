"""Austria (AUT) and Poland (POL): city home prices, rents, 2026 take-home pay, deposit rates and lending rules.

Routes tested (27 December 2026), AGENTS.md rule 6:

Austria (AUT):
- City home prices (eur_per_sqm; Vienna, Graz, Linz):
  * Route 1 (used): Statistik Austria land-register Immobilien-Durchschnittspreise (single-year median per m2 of
    living space, Eigentumswohnungen, CC BY 4.0 / reuse permitted with credit):
    - Graz (Stadt) [601] and Linz (Stadt) [401]:
      https://www.statistik.at/fileadmin/pages/222/SonderauswertungImmobilienDurchschnittspreise.ods (HTTP 200, 88 KB,
      created 2026-05-28, years 2015-2025).
    - Wien (city and Bundesland total): the Sonderauswertung ODS gives Vienna's 23 districts (901-923) without a
      city-wide total row, while Statistik Austria's companion press PDF publishes the exact official Bundesland Wien
      median series (2015-2025, Tabelle 2: 4,217 in 2019, 4,940 in 2024, 5,212 in 2025):
      https://www.statistik.at/fileadmin/announcement/2026/05/20260528Immobiliendurchschnittspreise2025.pdf (HTTP 200).
      We discover the newest announcement PDF link from:
      https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise
      (HTTP 200) and fall back to the pinned 2025 PDF if discovery fails.
  * Route 2 (checked, no price-level dataset): data.statistik.gv.at Open Data catalogue (catalog.jsp, HTTP 200) lists
    building permits/completions (OGD_bauvh302_BB302_1, OGD_bewwohn303_BB303_1) and Mikrozensus housing counts
    (OGD_f1787_MZ_HWZ_Q_1, OGD_f1788_MZ_HWZ_J_1), but NO Immobilien-Durchschnittspreise dataset. Piveau Hub search
    on https://www.data.gv.at/api/hub/search/search?q=Immobilien-Durchschnittspreise returned no Statistik Austria
    property-price dataset (only unrelated municipal lease files).
  * Note: Wohnungspreise2025.ods (HTTP 200, 36 KB) uses 5-year pooled geometric means (2021-2025) by size and build
    year, so the single-year median Sonderauswertung + Tabelle 2 PDF is used instead for clean year-by-year figures.
- City rents (eur_per_sqm; Vienna only):
  * Route 1 (used for Vienna): Statistik Austria Mikrozensus Wohnen,
    https://www.statistik.at/fileadmin/pages/351/ergebnisse_im_ueberblick_wohnkosten_Mikrozensus.ods (HTTP 200, 40 KB,
    annual Bundesland series 2005-2025; series break in 2021 from survey redesign). Sheet Tabelle_3 gives average net
    rent excluding operating costs (Miete ohne Betriebskosten pro m2 in Euro) for all Hauptmietwohnungen, matching
    DEU/CHE/GBR net-rent scope. Note: Vienna includes municipal (Gemeindewohnung) and co-op (Genossenschaft) flats
    alongside private leases, so the all-stock average is lower than new private-market leases. Operating costs
    (Betriebskosten) in Wien 2025 were 2.71 EUR/m2 (gross rent inkl. Betriebskosten = 10.58 EUR/m2 in Tabelle_2).
  * Route 2 (checked for Graz and Linz): Tabellenband_2025.ods
    (https://www.statistik.at/fileadmin/pages/351/Tabellenband_2025.ods, HTTP 200, 377 KB) Tab1_13 groups Graz, Linz
    and other cities under "andere Gemeinden > 100 000 Einw." (8.60 EUR/m2 net, 11.29 EUR/m2 gross) without separating
    municipalities. Tab1_17 (Oberoesterreich) and Tab1_19 (Steiermark) are Bundesland-level only. Because Steiermark
    and Oberoesterreich state rents must not be mislabelled as Graz/Linz city rents, AUT returns Vienna only.
  * Note: Mikrozensus quarterly release 2026Q3 (20261204Wohnen2026Q3.pdf, HTTP 200) and Tabelle_1 give Austria-wide
    quarterly averages only, not Wien separately.
- Deposit rate: ECB MIR API MIR.M.AT.B.L22.A.R.A.2250.EUR.N (HTTP 200 CSV, latest 2026-10: 2.60%).
- Share-fund assumption: no Austrian statutory or regulator-prescribed nominal long-run equity-fund return assumption
  was found on fma.gv.at, oenb.at, bmf.gv.at or arbeiterkammer.at (FMA regulates only the 0% technical cap for
  guaranteed life insurance, and PRIIPs uses historical scenarios). Reported honestly as unavailable in SHARE_FUND_NOTES.
- Legal URL checks: bmf.gv.at old steuertarif page returned 404; oesterreich.gv.at old Seite.600300.html returned 404;
  fma.gv.at returned 403 to curl. Statutory law texts live on ris.bka.gv.at (EStG 1988, GrEStG 1987, GGG).

Poland (POL):
- City home prices (pln_per_sqm; Warsaw, Krakow, Wroclaw):
  * Route 1 (used): Narodowy Bank Polski (NBP) BaRN residential real estate price database,
    https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx (HTTP 200, 190,508 bytes, Last-Modified
    2026-11-10, through III 2026 / 2026-Q3). Uses sheet "Rynek wtorny" (secondary/existing-stock market),
    "Ceny transakcyjne" (mean transaction price per m2 of multifamily flats in administrative city limits, PLN/m2).
    Note: NBP integrated external sources (AMRON, CRCM, RCN) in Q2 2026 and revises prior quarters when updating BaRN.
  * Route 2 (blocked by anti-bot challenge): https://nbp.pl/publikacje/cykliczne-materialy-analityczne-nbp/rynek-nieruchomosci/informacja-kwartalna/
    and https://nbp.pl/wp-content/uploads/2026/... return HTTP 200 with a 212-byte JS challenge page (not bypassed).
- City rents (POL): NONE openly reachable in machine-readable form.
  * Route 1: static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx contains sale prices only (sheets: Opis danych,
    Rynek pierwotny, Rynek wtorny, Ceny historyczne rynek wtorny); no rent sheet.
  * Route 2: probing static.nbp.pl/dane/rynek-nieruchomosci/ for rent filenames (ceny_najmu.xlsx, stawki_najmu.xlsx,
    rynek_najmu.xlsx, najem_mieszkan.xlsx, czynsze.xlsx, etc.; 30+ names) returned HTTP 404 for all.
  * Route 3: nbp.pl quarterly PDF reports (which carry a Warsaw + 6-cities group rent chart, not separate
    Krakow/Wroclaw time series) sit behind the JS challenge above and cannot be fetched cleanly.
  * Route 4: GUS / Statistics Poland (stat.gov.pl, bdl.stat.gov.pl) does not publish city-level market rent levels in
    PLN/m2 (only dwelling counts, floor area, construction costs and CPI indices).
  * Route 5: https://api.dane.gov.pl/1.4/datasets timed out after 20 s.
  * Result: fetch_pol_rents() returns [] honestly (readers enter a rent manually, matching India).
- Deposit rate:
  * MIR.M.PL.B.L22.A.R.A.2250.PLN.N (all maturities) returned HTTP 404 ("No Series was returned").
  * MIR.M.PL.B.L22.F.R.A.2250.PLN.N (up to 1 year original maturity, new business, household deposits in PLN)
    returned HTTP 200 CSV (latest 2026-10: 2.98%) and is used here, labelled clearly as "up to 1 year".
  * static.nbp.pl/dane/stopy/stopy_proc_pl_srdW.xlsx returned HTTP 404.
- Share-fund assumption: no Polish statutory nominal long-run equity-fund return assumption was found on knf.gov.pl,
  nbp.pl, gov.pl or mojeppk.pl (mojeppk.pl calculator defaults to 3.5% REAL return, not nominal). Reported honestly
  in SHARE_FUND_NOTES without converting real to nominal.
- Legal URL checks: https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/ returned HTTP 200;
  old podatki.gov.pl skala-podatkowa path returned HTTP 404.
"""
from __future__ import annotations

import csv
import io
import re
import zipfile
import xml.etree.ElementTree as ET
from datetime import date

from pypdf import PdfReader

from . import take_home, xlsx_read

FIRST_YEAR = 2019
YEAR_TAX = 2026

SOURCES = [
    {
        "id": "statistik_at_prices",
        "name": "Statistik Austria, Immobilien-Durchschnittspreise (land-register median flat prices)",
        "url": "https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise",
    },
    {
        "id": "statistik_at_rents",
        "name": "Statistik Austria, Mikrozensus Wohnen (average net rents of main-rental flats)",
        "url": "https://www.statistik.at/statistiken/bevoelkerung-und-soziales/wohnen/wohnkosten",
    },
    {
        "id": "nbp_barn",
        "name": "Narodowy Bank Polski, BaRN residential real estate price database",
        "url": "https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx",
    },
    {
        "id": "at_tax_law_2026",
        "name": "Austrian income tax and social insurance law, 2026 (EStG 1988, ASVG)",
        "url": "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570",
    },
    {
        "id": "pl_tax_law_2026",
        "name": "Polish personal income tax and social insurance law, 2026 (PIT, ZUS, NFZ)",
        "url": "https://www.podatki.gov.pl/pit/",
    },
    {
        "id": "ecb_deposit_rates_aut",
        "name": "European Central Bank, bank interest rates on household term deposits, Austria",
        "url": "https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.AT.B.L22.A.R.A.2250.EUR.N",
    },
    {
        "id": "ecb_deposit_rates_pol",
        "name": "European Central Bank, bank interest rates on household term deposits up to 1 year, Poland",
        "url": "https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PL.B.L22.F.R.A.2250.PLN.N",
    },
]

# ---- URLs ----

AUT_PRICES_INDEX_URL = (
    "https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/"
    "preise-und-preisindizes/immobilien-durchschnittspreise"
)
AUT_PRICES_ODS_URL = "https://www.statistik.at/fileadmin/pages/222/SonderauswertungImmobilienDurchschnittspreise.ods"
AUT_PRICES_PDF_FALLBACK = (
    "https://www.statistik.at/fileadmin/announcement/2026/05/20260528Immobiliendurchschnittspreise2025.pdf"
)
AUT_RENTS_ODS_URL = "https://www.statistik.at/fileadmin/pages/351/ergebnisse_im_ueberblick_wohnkosten_Mikrozensus.ods"
POL_PRICES_URL = "https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx"

ECB_AUT_DEPOSIT_KEY = "MIR.M.AT.B.L22.A.R.A.2250.EUR.N"
ECB_AUT_DEPOSIT_URL = (
    f"https://data-api.ecb.europa.eu/service/data/MIR/{ECB_AUT_DEPOSIT_KEY[4:]}?format=csvdata&lastNObservations=12"
)
ECB_POL_DEPOSIT_KEY = "MIR.M.PL.B.L22.F.R.A.2250.PLN.N"
ECB_POL_DEPOSIT_URL = (
    f"https://data-api.ecb.europa.eu/service/data/MIR/{ECB_POL_DEPOSIT_KEY[4:]}?format=csvdata&lastNObservations=12"
)

# ---- ODS reader (stdlib only) ----

_TABLE_NS = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
_TEXT_NS = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"
_OFFICE_NS = "{urn:oasis:names:tc:opendocument:xmlns:office:1.0}"


def read_ods(data: bytes, sheet: str) -> list[list[str | float]]:
    """Return rows of `sheet` from an OpenDocument spreadsheet (.ods) as lists of str | float."""
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        root = ET.fromstring(z.read("content.xml"))
    tbl = next((t for t in root.iter(f"{_TABLE_NS}table") if t.get(f"{_TABLE_NS}name") == sheet), None)
    if tbl is None:
        raise ValueError(f"ODS: no sheet {sheet!r}; the workbook layout changed")
    out: list[list[str | float]] = []
    for row in tbl.findall(f"{_TABLE_NS}table-row"):
        cells: list[str | float] = []
        for cell in row.findall(f"{_TABLE_NS}table-cell"):
            rep = int(cell.get(f"{_TABLE_NS}number-columns-repeated", "1"))
            vtype = cell.get(f"{_OFFICE_NS}value-type")
            if vtype in ("float", "currency", "percentage"):
                val: str | float = float(cell.get(f"{_OFFICE_NS}value"))
            else:
                val = " ".join("".join(p.itertext()) for p in cell.findall(f"{_TEXT_NS}p")).strip()
            cells.extend([val] * min(rep, 40))
        while cells and cells[-1] == "":
            cells.pop()
        if cells:
            out.append(cells)
    return out


def _is_ods(body: bytes) -> None:
    if not body.startswith(b"PK"):
        raise ValueError("not an ODS spreadsheet")
    with zipfile.ZipFile(io.BytesIO(body)) as z:
        if "content.xml" not in z.namelist():
            raise ValueError("ODS archive missing content.xml")


def _is_pdf(body: bytes) -> None:
    if body[:4] != b"%PDF":
        raise ValueError("not a PDF")


def _is_xlsx(body: bytes) -> None:
    if not body.startswith(b"PK"):
        raise ValueError("not an XLSX spreadsheet")


# ---- Austria prices & rents ----

AUT_DISTRICTS = {
    401: ("Linz", "OO", "Linz (Stadt)"),
    601: ("Graz", "ST", "Graz (Stadt)"),
}
AUT_PDF_LINK_RE = re.compile(r'href="(/fileadmin/announcement/\d{4}/\d{2}/\d{8}Immobiliendurchschnittspreise(\d{4})\.pdf)"')
AUT_YEAR_RE = re.compile(r"^(20\d{2})(?:[1-9])?$")
AUT_SPACED_INT_RE = re.compile(r"\d[\s\xa0]\d{3}|\d{3,5}")


def _price_row(
    iso3: str,
    city: str,
    state: str,
    period: str,
    value: float,
    unit: str,
    source_id: str,
    period_type: str,
    *,
    is_estimate: bool = False,
    is_provisional: bool = False,
) -> dict:
    return {
        "iso3": iso3,
        "city": city,
        "state": state,
        "date": period,
        "value": round(value),
        "unit": unit,
        "avg_size": None,
        "sales": None,
        "source_id": source_id,
        "estimate": int(is_estimate),
        "period_type": period_type,
        "is_estimate": is_estimate,
        "is_provisional": is_provisional,
    }


def parse_aut_prices_ods(data: bytes) -> list[dict]:
    """Single-year median sale prices (EUR/m2 living space) for Graz (Stadt) and Linz (Stadt)."""
    rows = read_ods(data, "Wohnungspreise")
    header_idx = next(
        (i for i, r in enumerate(rows) if len(r) > 3 and str(r[0]).strip() == "Bz. Nr." and str(r[1]).strip() == "Bezirk"),
        None,
    )
    if header_idx is None:
        raise ValueError("Statistik Austria Sonderauswertung: 'Bz. Nr.' / 'Bezirk' header not found")
    header = rows[header_idx]
    year_cols = [
        (col, int(val))
        for col, val in enumerate(header)
        if col >= 2 and isinstance(val, (int, float)) and int(val) >= FIRST_YEAR
    ]
    if not year_cols:
        raise ValueError("Statistik Austria Sonderauswertung: no year columns >= 2019")
    out: list[dict] = []
    seen_codes: set[int] = set()
    for r in rows[header_idx + 1:]:
        if not r or not isinstance(r[0], (int, float)):
            continue
        code = int(r[0])
        if code not in AUT_DISTRICTS:
            continue
        city, state, _expected_name = AUT_DISTRICTS[code]
        seen_codes.add(code)
        for col, yr in year_cols:
            if col < len(r) and isinstance(r[col], (int, float)):
                out.append(
                    _price_row(
                        "AUT", city, state, str(yr), r[col], "eur_per_sqm", "statistik_at_prices", "year"
                    )
                )
    if seen_codes != set(AUT_DISTRICTS):
        raise ValueError(f"Statistik Austria Sonderauswertung: missing districts {set(AUT_DISTRICTS) - seen_codes}")
    return sorted(out, key=lambda x: (x["city"], x["date"]))


def parse_aut_prices_wien_pdf(pdf: bytes) -> list[dict]:
    """Official Bundesland (= city) Wien median flat prices (EUR/m2) from Tabelle 2 of the press PDF."""
    full_text = "\n".join((page.extract_text() or "") for page in PdfReader(io.BytesIO(pdf)).pages)
    marker = "Tabelle 2: Medianpreise von Wohnungen"
    start = full_text.find(marker)
    if start == -1:
        raise ValueError("Statistik Austria PDF: Tabelle 2 (Wohnungen) not found")
    end = full_text.find("Tabelle 3:", start)
    section = full_text[start:] if end == -1 else full_text[start:end]
    years_line = next((ln for ln in section.splitlines() if ln.strip().startswith("Region")), None)
    if not years_line:
        raise ValueError("Statistik Austria PDF: 'Region' header line missing in Tabelle 2")
    years = [int(y) for y in re.findall(r"\b(20\d{2})\b", years_line)]
    wien_line = next((ln for ln in section.splitlines() if re.match(r"^\s*Wien\s+\d", ln)), None)
    if not wien_line:
        raise ValueError("Statistik Austria PDF: 'Wien' data row missing in Tabelle 2")
    nums = [int(re.sub(r"[\s\xa0]", "", tok)) for tok in AUT_SPACED_INT_RE.findall(wien_line)]
    if len(nums) != len(years):
        raise ValueError(f"Statistik Austria PDF: Wien has {len(nums)} values for {len(years)} years")
    out = [
        _price_row("AUT", "Vienna", "W", str(yr), val, "eur_per_sqm", "statistik_at_prices", "year")
        for yr, val in zip(years, nums)
        if yr >= FIRST_YEAR
    ]
    if not out:
        raise ValueError("Statistik Austria PDF: no Wien rows >= 2019")
    return sorted(out, key=lambda x: x["date"])


def _newest_aut_pdf_url(cache, today: date | None = None) -> tuple[str, str]:
    """Return (url, cache_filename) for the newest Statistik Austria property-price press PDF."""
    try:
        html = cache.text(AUT_PRICES_INDEX_URL, "statistik_at_immo_index.html")
        matches = AUT_PDF_LINK_RE.findall(html)
        if matches:
            rel, yr = max(matches, key=lambda pair: int(pair[1]))
            return f"https://www.statistik.at{rel}", f"statistik_at_immo_press_{yr}.pdf"
    except Exception:
        pass
    return AUT_PRICES_PDF_FALLBACK, "statistik_at_immo_press_2025.pdf"


def fetch_aut_prices(cache, today: date | None = None) -> list[dict]:
    """Fetch Vienna, Graz and Linz annual median flat sale prices (EUR/m2 living space)."""
    ods = cache.get(AUT_PRICES_ODS_URL, "statistik_at_immo_sonderauswertung.ods", check=_is_ods)
    pdf_url, pdf_name = _newest_aut_pdf_url(cache, today)
    pdf = cache.get(pdf_url, pdf_name, check=_is_pdf)
    rows = parse_aut_prices_ods(ods) + parse_aut_prices_wien_pdf(pdf)
    return sorted(rows, key=lambda x: (x["city"], x["date"]))


def _parse_aut_rent_section(data: bytes, sheet: str, section_marker: str) -> list[dict]:
    """Parse Wien EUR/m2 annual rows from a Statistik Austria Mikrozensus Wohnkosten ODS sheet."""
    rows = read_ods(data, sheet)
    header = next((r for r in rows if r and str(r[0]).strip() == "Jahr"), None)
    if header is None:
        raise ValueError(f"Statistik Austria Mikrozensus {sheet}: 'Jahr' header row not found")
    wien_col = next((i for i, v in enumerate(header) if str(v).strip() == "Wien"), None)
    if wien_col is None:
        raise ValueError(f"Statistik Austria Mikrozensus {sheet}: 'Wien' column not found")
    in_section = False
    out: list[dict] = []
    for r in rows:
        label = " ".join(str(x) for x in r[:3])
        if section_marker in label:
            in_section = True
            continue
        if not in_section:
            continue
        # Stop when the next sub-table starts (non-year label with empty col 0 or source note).
        if not r or r[0] == "" or str(r[0]).startswith("Q:"):
            if out:
                break
            continue
        raw_yr = str(int(r[0])) if isinstance(r[0], float) else str(r[0]).strip()
        m = AUT_YEAR_RE.match(raw_yr)
        if not m:
            if out:
                break
            continue
        yr = int(m.group(1))
        if yr >= FIRST_YEAR and wien_col < len(r) and isinstance(r[wien_col], (int, float)):
            out.append(
                {
                    "iso3": "AUT",
                    "city": "Vienna",
                    "date": str(yr),
                    "value": round(float(r[wien_col]), 2),
                    "unit": "eur_per_sqm",
                    "source_id": "statistik_at_rents",
                    "period_type": "year",
                    "is_estimate": False,
                    "is_provisional": False,
                }
            )
    if len(out) < 5:
        raise ValueError(
            f"Statistik Austria Mikrozensus {sheet}: expected >=5 Wien rows (>=2019) for {section_marker!r}, got {len(out)}"
        )
    return sorted(out, key=lambda x: x["date"])


def parse_aut_rents_ods(data: bytes) -> list[dict]:
    """Vienna average net rent excluding operating costs (EUR/m2, all Hauptmietwohnungen)."""
    return _parse_aut_rent_section(data, "Tabelle_3", "Miete ohne Betriebskosten pro m2")


def parse_aut_rents_gross_ods(data: bytes) -> list[dict]:
    """Vienna average gross rent including operating costs (EUR/m2, reference check only)."""
    return _parse_aut_rent_section(data, "Tabelle_2", "Miete inkl. Betriebskosten pro m2")


def fetch_aut_rents(cache) -> list[dict]:
    """Fetch Vienna annual net rent (EUR/m2). Graz and Linz are omitted: no municipal official series."""
    ods = cache.get(AUT_RENTS_ODS_URL, "statistik_at_mikrozensus_wohnkosten.ods", check=_is_ods)
    return parse_aut_rents_ods(ods)


# ---- Poland prices (& honest empty rents) ----

POL_CITIES = {
    "Warszawa": ("Warsaw", "MZ"),
    "Kraków": ("Kraków", "MA"),
    "Wrocław": ("Wrocław", "DS"),
}
ROMAN_Q = {"I": 1, "II": 2, "III": 3, "IV": 4}
POL_QUARTER_RE = re.compile(r"^(I{1,3}|IV)\s+(20\d{2})$")


def _pol_quarter_key(raw: object) -> str | None:
    m = POL_QUARTER_RE.match(str(raw).strip())
    if not m:
        return None
    return f"{m.group(2)}-Q{ROMAN_Q[m.group(1)]}"


def parse_pol_prices(data: bytes, market: str = "secondary") -> list[dict]:
    """NBP BaRN quarterly mean transaction prices (PLN/m2) for Warsaw, Krakow and Wroclaw.

    market="secondary" reads sheet 'Rynek wtórny' (existing stock, default);
    market="primary" reads sheet 'Rynek pierwotny' (new builds).
    """
    sheet = "Rynek wtórny" if market == "secondary" else "Rynek pierwotny"
    rows = list(xlsx_read.rows(data, sheet))
    section_row = next((r for r in rows[:8] if any("Ceny transakcyjne" in str(v) for v in r.values())), None)
    if section_row is None:
        raise ValueError(f"NBP {sheet}: 'Ceny transakcyjne' section header not found")
    tx_start = min(col for col, val in section_row.items() if "Ceny transakcyjne" in str(val))
    hdr_idx = next(
        (i for i, r in enumerate(rows[:12]) if sum(1 for v in r.values() if str(v).strip() == "Kwartał") >= 2),
        None,
    )
    if hdr_idx is None:
        raise ValueError(f"NBP {sheet}: repeated 'Kwartał' column header row not found")
    hdr = rows[hdr_idx]
    q_cols = sorted(col for col, val in hdr.items() if str(val).strip() == "Kwartał" and col >= tx_start - 2)
    if not q_cols:
        raise ValueError(f"NBP {sheet}: transaction 'Kwartał' column not found near col {tx_start}")
    q_col = q_cols[0]
    city_cols: dict[str, int] = {}
    for col, val in hdr.items():
        if col <= q_col:
            continue
        name = str(val).strip().rstrip("*")
        if name in POL_CITIES and name not in city_cols:
            city_cols[name] = col
    if set(city_cols) != set(POL_CITIES):
        raise ValueError(f"NBP {sheet}: missing cities {set(POL_CITIES) - set(city_cols)}")
    out: list[dict] = []
    for r in rows[hdr_idx + 1:]:
        period = _pol_quarter_key(r.get(q_col, ""))
        if not period or int(period[:4]) < FIRST_YEAR:
            continue
        for pl_name, col in city_cols.items():
            val = r.get(col)
            if isinstance(val, (int, float)) and val > 0:
                city, state = POL_CITIES[pl_name]
                out.append(
                    _price_row(
                        "POL", city, state, period, float(val), "pln_per_sqm", "nbp_barn", "quarter"
                    )
                )
    if not out:
        raise ValueError(f"NBP {sheet}: no quarterly transaction price rows >= {FIRST_YEAR}-Q1")
    return sorted(out, key=lambda x: (x["city"], x["date"]))


def fetch_pol_prices(cache) -> list[dict]:
    """Fetch NBP BaRN quarterly secondary-market transaction prices (PLN/m2)."""
    data = cache.get(POL_PRICES_URL, "nbp_ceny_mieszkan.xlsx", check=_is_xlsx)
    return parse_pol_prices(data, market="secondary")


def fetch_pol_rents(cache=None) -> list[dict]:
    """No openly reachable machine-readable official rent series exists for Poland; see module docstring."""
    return []


# ---- Statutory 2026 take-home pay ----

# Austria 2026: EStG 1988 s.33 (brackets + Verkehrsabsetzbetrag), s.67 (13th/14th salary), ASVG/OEGK 2026.
AUT_TAX = {
    "brackets": [[0, 0], [13_539, 20], [21_992, 30], [36_458, 40], [70_365, 48], [104_859, 50], [1_000_000, 55]],
    "bonus_brackets": [[0, 0], [620, 6], [25_000, 27], [50_000, 35.75]],
    "bonus_preferential_cap": 83_333.0,
    "bonus_exemption_threshold": 2_615.0,
    "minor_employment_month": 551.10,
    "ceiling_month": 6_930.0,
    "ceiling_bonus_year": 13_860.0,
    "kv": 0.0387,
    "pv": 0.1025,
    "ak": 0.0050,
    "wbf_standard": 0.0050,
    "wbf_wien": 0.0075,
    "werbungskosten": 132.0,
    "verkehrsabsetzbetrag": 496.0,
    "zuschlag_max": 804.0,
    "zuschlag_full_to": 19_761.0,
    "zuschlag_zero_at": 30_259.0,
}


def _aut_av_rate(monthly_gross: float) -> float:
    """Employee unemployment insurance rate 2026 (s.2a AMPFG)."""
    if monthly_gross <= 2_225.0:
        return 0.0
    if monthly_gross <= 2_427.0:
        return 0.01
    if monthly_gross <= 2_630.0:
        return 0.02
    return 0.0295


def aut_net(gross: float, wien: bool = False) -> float:
    """Single childless adult employee in Austria, 2026, paid in 14 monthly instalments (12 regular + 2 bonus)."""
    if gross <= 0:
        return 0.0
    t = AUT_TAX
    m = gross / 14.0
    if m <= t["minor_employment_month"]:
        return gross
    av = _aut_av_rate(m)
    wbf = t["wbf_wien"] if wien else t["wbf_standard"]
    reg_rate = t["kv"] + t["pv"] + av + t["ak"] + wbf
    bon_rate = t["kv"] + t["pv"] + av
    sv_reg = min(12.0 * m, 12.0 * t["ceiling_month"]) * reg_rate
    sv_bon = min(2.0 * m, t["ceiling_bonus_year"]) * bon_rate
    reg_taxable = max(0.0, 12.0 * m - sv_reg - t["werbungskosten"])
    bon_taxable = max(0.0, 2.0 * m - sv_bon)
    tax_reg = take_home.progressive(t["brackets"], reg_taxable)
    credit = t["verkehrsabsetzbetrag"]
    if reg_taxable <= t["zuschlag_full_to"]:
        credit += t["zuschlag_max"]
    elif reg_taxable < t["zuschlag_zero_at"]:
        credit += t["zuschlag_max"] * (t["zuschlag_zero_at"] - reg_taxable) / (
            t["zuschlag_zero_at"] - t["zuschlag_full_to"]
        )
    tax_reg = max(0.0, tax_reg - credit)
    if bon_taxable <= t["bonus_exemption_threshold"]:
        tax_bon = 0.0
    else:
        pref = min(bon_taxable, t["bonus_preferential_cap"])
        tax_bon = take_home.progressive(t["bonus_brackets"], pref)
        tax_bon = min(tax_bon, 0.30 * (bon_taxable - t["bonus_exemption_threshold"]))
        if bon_taxable > t["bonus_preferential_cap"]:
            excess = bon_taxable - t["bonus_preferential_cap"]
            tax_bon += take_home.progressive(t["brackets"], reg_taxable + excess) - take_home.progressive(
                t["brackets"], reg_taxable
            )
    return gross - sv_reg - sv_bon - tax_reg - tax_bon


AUT_KINKS = (
    14 * 551.10,
    14 * 551.10 + 1,
    14 * 2_225.0,
    14 * 2_225.0 + 1,
    14 * 2_427.0,
    14 * 2_427.0 + 1,
    14 * 2_630.0,
    14 * 2_630.0 + 1,
    14 * 6_930.0,
)


def aut_take_home_rows() -> list[dict]:
    """Return home_take_home rows for Austria ('' standard 8 states, 'W' Vienna with 0.75% WBF)."""
    out: list[dict] = []
    for region, wien in (("", False), ("W", True)):
        for g, n in take_home.points(lambda x, w=wien: aut_net(x, w), 500_000, AUT_KINKS):
            out.append({"iso3": "AUT", "region": region, "year": YEAR_TAX, "gross": g, "net": n, "source_id": "at_tax_law_2026"})
    return out


# Poland 2026: PIT scale (12%/32%, PLN 30,000 tax-free, PLN 3,000 KUP), ZUS (cap PLN 282,600), NFZ 9% non-deductible.
# Standard single adult employee aged 26+ (excludes under-26 zero-PIT relief).
POL_TAX = {
    "brackets": [[0, 0], [30_000, 12], [120_000, 32]],
    "kup_year": 3_000.0,
    "zus_cap_year": 282_600.0,  # 30 * PLN 9,420 forecasted 2026 average monthly wage
    "zus_pension": 0.0976,
    "zus_disability": 0.0150,
    "zus_sickness": 0.0245,
    "nfz_health": 0.09,
}


def pol_net(gross: float) -> float:
    """Single adult employee aged 26+ in Poland, 2026 standard employment contract (umowa o prace)."""
    if gross <= 0:
        return 0.0
    t = POL_TAX
    zus_capped = min(gross, t["zus_cap_year"]) * (t["zus_pension"] + t["zus_disability"])
    zus_sick = gross * t["zus_sickness"]
    zus = zus_capped + zus_sick
    nfz = (gross - zus) * t["nfz_health"]
    taxable = max(0.0, gross - zus - t["kup_year"])
    pit = take_home.progressive(t["brackets"], taxable)
    return gross - zus - nfz - pit


POL_KINKS = (38_243, 142_543, 282_600)


def pol_take_home_rows() -> list[dict]:
    """Return home_take_home rows for Poland ('' national, aged 26+)."""
    return [
        {"iso3": "POL", "region": "", "year": YEAR_TAX, "gross": g, "net": n, "source_id": "pl_tax_law_2026"}
        for g, n in take_home.points(pol_net, 650_000, POL_KINKS)
    ]


# ---- Deposit rates (ECB MIR) ----

def parse_ecb_deposit(text: str, iso3: str, series_key: str, label: str, source_id: str) -> dict:
    rows = [r for r in csv.DictReader(io.StringIO(text)) if r.get("OBS_VALUE")]
    if not rows:
        raise ValueError(f"ECB MIR {series_key}: empty CSV response")
    keys = {r.get("KEY") for r in rows}
    if keys != {series_key}:
        raise ValueError(f"ECB MIR: expected {series_key}, got {keys}")
    period, rate = sorted((r["TIME_PERIOD"], r["OBS_VALUE"]) for r in rows)[-1]
    return {
        "iso3": iso3,
        "kind": "savings_account",
        "rate_pct": round(float(rate), 2),
        "period": period,
        "label": label,
        "source_id": source_id,
    }


def fetch_aut_deposit(cache) -> dict:
    return parse_ecb_deposit(
        cache.text(ECB_AUT_DEPOSIT_URL, "savings_ecb_aut.csv"),
        "AUT",
        ECB_AUT_DEPOSIT_KEY,
        "new term deposits of households, average",
        "ecb_deposit_rates_aut",
    )


def fetch_pol_deposit(cache) -> dict:
    return parse_ecb_deposit(
        cache.text(ECB_POL_DEPOSIT_URL, "savings_ecb_pol.csv"),
        "POL",
        ECB_POL_DEPOSIT_KEY,
        "new term deposits of households (up to 1 year), average",
        "ecb_deposit_rates_pol",
    )


# ---- Lending rules, buying costs, share-fund notes ----

RULES = [
    # Austria: KIM-V expired 30 June 2025; replaced by FMA WIK-Rundschreiben 02/2025 (non-binding supervisory benchmarks).
    (
        "AUT",
        "max_payment_share_net",
        "",
        40,
        "percent",
        1,
        "Austrian Financial Market Authority, Circular 02/2025 on home lending (26 June 2025, after the "
        "binding home-lending regulation expired on 30 June 2025): non-binding supervisory benchmark of 40% "
        "debt-service-to-net-income (including 13th/14th salaries); banks may deviate with documented credit "
        "assessment",
    ),
    (
        "AUT",
        "deposit_share",
        "",
        20,
        "percent",
        1,
        "Typical buyer assumption: 20% own funds plus buying costs. Circular 02/2025 of the Austrian "
        "Financial Market Authority sets a benchmark of loans up to 90% of the home's value (10% minimum own "
        "funds plus buying costs), and Austrian banks commonly ask for 20%",
    ),
    (
        "AUT",
        "loan_years",
        "",
        35,
        "years",
        1,
        "Austrian Financial Market Authority, Circular 02/2025 on home lending: supervisory maximum maturity "
        "benchmark of 35 years",
    ),
    (
        "AUT",
        "land_tax_share",
        "",
        3.5,
        "percent",
        0,
        "Real Estate Transfer Tax Act 1987 (Grunderwerbsteuergesetz) s.7: standard real estate transfer tax "
        "of 3.5% of the purchase price",
    ),
    (
        "AUT",
        "registry_share",
        "",
        1.1,
        "percent",
        0,
        "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 1: 1.1% land-register ownership "
        "entry fee (temporary main-home exemption expired 30 June 2026); a 1.2% lien fee also applies on any "
        "mortgage registered",
    ),
    (
        "AUT",
        "mortgage_lien_share",
        "",
        1.2,
        "percent",
        0,
        "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 4: 1.2% land-register mortgage lien "
        "fee on the registered lien amount (temporary main-home exemption expired 30 June 2026)",
    ),
    (
        "AUT",
        "notary_share",
        "",
        2.0,
        "percent",
        1,
        "Typical lawyer/notary contract drafting and escrow fee, about 1.5-2.0% of the price plus 20% VAT; we use 2.0%",
    ),
    (
        "AUT",
        "agent_share",
        "",
        3.6,
        "percent",
        1,
        "Immobilienmaklerverordnung maximum buyer commission above EUR 48,448.52: 3% plus 20% VAT = 3.6% (when an agent "
        "is involved)",
    ),
    # Poland: KNF Recommendation S (June 2023 amendment, effective July 2024).
    (
        "POL",
        "deposit_share",
        "",
        20,
        "percent",
        0,
        "Polish Financial Supervision Authority, Recommendation S (Resolution 242/2023): loans standardly "
        "capped at 80% of the home's value (20% deposit); 90% (10% deposit) allowed only with additional "
        "collateral or insurance for the portion above 80%",
    ),
    (
        "POL",
        "max_payment_share_net",
        "",
        40,
        "percent",
        1,
        "Polish Financial Supervision Authority, Recommendation S: prudential guideline on debt payments "
        "against income, typically 40-50% of net income tested with an interest-rate stress buffer; we use "
        "40% conservatively",
    ),
    (
        "POL",
        "loan_years",
        "",
        25,
        "years",
        0,
        "Polish Financial Supervision Authority, Recommendation S (7.2): recommended repayment term and "
        "mandatory creditworthiness-test cap of 25 years (contracts may run up to 35 years, but "
        "affordability must still pass on a 25-year schedule)",
    ),
    (
        "POL",
        "land_tax_share",
        "",
        2.0,
        "percent",
        0,
        "Act on Tax on Civil Law Transactions (art. 7): 2% transfer tax on secondary-market purchases. "
        "First-time buyers are exempt under art. 9 pkt 17 since 31 August 2023; primary-market purchases "
        "carry VAT instead",
    ),
    (
        "POL",
        "notary_registry_share",
        "",
        0.5,
        "percent",
        1,
        "Maximum notary tariff under Ministry of Justice Regulation of 28 June 2004 (Dz.U. 2024 poz. 1566): PLN 1,010 + "
        "0.4% above PLN 60,000 (up to PLN 1,000,000) plus 23% VAT and court registration fees (~0.5% typical estimate)",
    ),
]

RULE_SOURCES = [
    {
        "id": "fma_wik_2025",
        "name": "Austrian Financial Market Authority (FMA), Circular 02/2025 (WIK-Rundschreiben)",
        "url": "https://www.fma.gv.at/en/",
    },
    {
        "id": "at_grestg_ggg",
        "name": "Austria GrEStG 1987 s.7 (3.5% transfer tax) and GGG TP 9 (1.1% land register, 1.2% lien)",
        "url": "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531",
    },
    {
        "id": "knf_rec_s",
        "name": "Polish Financial Supervision Authority (KNF), Recommendation S (Resolution 242/2023)",
        "url": "https://www.knf.gov.pl/",
    },
    {
        "id": "pl_pcc_tax",
        "name": "Poland Ministry of Finance, PCC exemptions (first-home exemption, art. 9 pkt 17)",
        "url": "https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/",
    },
]

SHARE_FUND_NOTES = {
    "AUT": {
        "found": False,
        "note": (
            "No Austrian statutory or regulator-prescribed nominal long-run equity-fund return assumption was found "
            "(FMA regulates only the 0% guaranteed life-insurance technical rate; PRIIPs uses historical scenarios). "
            "No number invented."
        ),
    },
    "POL": {
        "found": False,
        "note": (
            "No Polish statutory nominal long-run equity-fund return assumption was found. Poland's official PPK "
            "portal (https://www.mojeppk.pl/kalkulator.html) uses a 3.5% REAL return default in its pension simulator "
            "(not a nominal share-fund rate), so it is not entered as nominal without an explicit inflation conversion."
        ),
    },
}

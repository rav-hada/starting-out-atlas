"""Spain (ESP), for "Can I buy?": municipal appraised values, tax-return rents, 2026 take-home pay,
household deposit rate, EU equity-fund historical return, and official lending/tax rules.

Routes tested (27 December 2026), AGENTS.md rule 6:
- Home prices (municipal EUR/m2, working):
  - Route 1: https://cdn.transportes.gob.es/estadistica/BoletinOnline2/35103500.xls (HTTP 200, 4.0 MB,
    Last-Modified Fri 09 Oct 2026). Official Ministerio de Vivienda y Agenda Urbana (MIVAU) / Ministerio
    de Transportes y Movilidad Sostenible quarterly Excel workbook, "Tabla 4. Valor tasado medio de
    vivienda libre de los municipios mayores de 25.000 habitantes" (total free-market housing, EUR/m2,
    quarterly sheets T1A2005 through T2A2026; 2019-Q1 to 2026-Q2 parsed here for all 6 cities).
  - Route 2 (backup/province-only, HTTP 200): https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP006_01.csv
    (453 KB, updated 21 Dec 2026, province and CCAA level only — not used because municipal 35103500.xls
    gives city-level values for all 6 cities).
  - Failed/unavailable routes:
    - https://www.mivau.gob.es/ and https://www.mivau.gob.es/vivienda/estadisticas/estadistica-del-valor-tasado-de-la-vivienda (CloudFront HTTP 404).
    - https://www.transportes.gob.es/ (CloudFront HTTP 404).
    - https://apps.fomento.gob.es/BoletinOnline2/ and .../sedal/35103500.XLS (HTTP 503 Service Unavailable).
    - https://cdn.mitma.gob.es/portal-web-drupal/estadistica/BoletinOnline2/35103500.xls (HTTP 404).
    - https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/XLS/35103500.xls (HTTP 404).
    - https://datos.gob.es/apidata/catalog/dataset/e05070101-valor-tasado-de-la-vivienda-libre-por-municipios-de-mas-de-25-000-habitantes-total-base-2005-municipios.json (HTTP 900 maintenance page).
    - https://datos.gob.es/es/catalogo?q=valor+tasado+vivienda+25000 (212-byte Incapsula challenge page).
    - https://opendata.registradores.org/api/3/action/package_list (HTTP 200 WAF "Request Rejected" text/plain).
    - https://www.notariado.org/portal/estadisticas (HTTP 404).
    - https://www.bde.es/webbe/es/estadisticas/compartido/datos/csv/be_15_1.csv (HTTP 404).
    - https://datos.madrid.es/egob/catalog/keyword/vivienda.json (HTTP 404).
    - https://www.icane.es/metadata/api/indicator/precio-medio-vivienda (HTTP 404).
    - https://observatoriovivienda.mivau.gob.es/ (DNS error, nodename nor servname provided).
- City rents (municipal EUR/month median, working):
  - Route 1: https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv (HTTP 200, 37.8 MB,
    Last-Modified Fri 22 May 2026). Official MIVAU SERPAVI database derived from AEAT IRPF Modelo 100
    and regional tax returns matched with Catastro. Note: the column named COD_POSTAL holds 5-digit INE
    municipality codes (e.g. 28079 Madrid, 08019 Barcelona, 46250 Valencia, 41091 Seville, 29067 Malaga,
    48020 Bilbao). Covers ALL residential leases declared in tax returns (existing + new contracts), NOT
    only new leases. We filter TIPO_VIVIENDA=COLECTIVA (residential flats), ELEMENTO=PRECIO,
    TIPO_MEDIDA=MEDIANA (EUR/month). Annual series: 2019-2024 for Madrid, Barcelona, Valencia, Seville,
    Málaga; 2024 only for Bilbao (Basque Country tax data entered SERPAVI in 2024).
  - Route 2 (verified, not downloaded): https://cdn.mivau.gob.es/portal-web-mivau/vivienda/serpavi/2026-03_09_bd_SERPAVI_2011-2024%20-%20DEFINITIVO%20WEB_v2.xlsx
    (HEAD HTTP 200, 71.2 MB, same 2011-2024 coverage; CSV route is smaller and faster to parse).
  - Route 3 (verified, index only): INE IPVA Op. 432 via https://servicios.ine.es/wstempus/js/ES/TABLAS_OPERACION/432
    (HTTP 200; table 59060 publishes municipal rent indices only, not EUR levels).
  - Rejected interactive app: https://serpavi.mivau.gob.es/ (HTTP 200 SPA gated by Google reCAPTCHA).
- Deposit rate (monthly %, working):
  - https://data-api.ecb.europa.eu/service/data/MIR/M.ES.B.L22.A.R.A.2250.EUR.N?format=csvdata&lastNObservations=12
    (HTTP 200, cached as savings_ecb_esp.csv; latest observation 2026-10 = 2.35%, OBS_STATUS=A).
- Open reuse licence:
  - Spanish Public Sector Information reuse framework: Ley 37/2007 (BOE-A-2007-19814) and Real Decreto
    1495/2011 (BOE-A-2011-17560); general reuse legal notice at https://datos.gob.es/es/aviso-legal
    (HTTP 200). Permits commercial and non-commercial reuse with source attribution.
- Take-home pay (2026 statutory calculation):
  - AEAT IRPF (Ley 35/2006, BOE-A-2006-20764) state + autonomous general scales for "" (statutory
    general/supplementary scale), MD (Madrid), CT (Catalonia, Decree-Law 5/2025), VC (Comunitat
    Valenciana, Law 5/2026), AN (Andalusia, Law 5/2021 art. 23), and PV (Bizkaia foral Norma Foral
    13/2013 with 2026 2% deflation). Employee Seguridad Social under Orden PJC/297/2026
    (BOE-A-2026-7296.pdf): 4.70% CC + 1.55% unemployment (indefinite) + 0.10% training + 0.15% MEI
    = 6.50% up to EUR 5,101.20/month (EUR 61,214.40/year), plus 2026 solidarity surcharge on earnings
    above the cap (0.19% / 0.21% / 0.24%). Cross-checked against OECD Taxing Wages 2025 (single, no
    children, national default scale): AW67 -0.28%, AW100 -0.43%, AW167 -0.29%.
"""
from __future__ import annotations

import csv
import io
import re

import xlrd

from . import take_home

ISO3 = "ESP"
YEAR = 2026
FIRST_YEAR = 2019

PERIOD_TYPE_PRICES = "quarter"
PERIOD_TYPE_RENTS = "year"
PROVISIONAL_PRICES = False
PROVISIONAL_RENTS = False
ESTIMATE_PRICES = False
ESTIMATE_RENTS = False

PRICES_URL = "https://cdn.transportes.gob.es/estadistica/BoletinOnline2/35103500.xls"
PRICES_FILE = "mivau_valor_tasado_35103500.xls"
RENTS_URL = "https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv"
RENTS_FILE = "mivau_serpavi_vdp001.csv"
ECB_DEPOSIT_URL = (
    "https://data-api.ecb.europa.eu/service/data/MIR/M.ES.B.L22.A.R.A.2250.EUR.N"
    "?format=csvdata&lastNObservations=12"
)
ECB_DEPOSIT_FILE = "savings_ecb_esp.csv"

# (XLS Municipio name) -> (English display name matching GeoNames, region code)
CITIES = {
    "Madrid": ("Madrid", "MD"),
    "Barcelona": ("Barcelona", "CT"),
    "Valencia": ("Valencia", "VC"),
    "Sevilla": ("Seville", "AN"),
    "Málaga": ("Málaga", "AN"),
    "Bilbao": ("Bilbao", "PV"),
}

# 5-digit INE municipality codes stored in SERPAVI VDP001_01.csv column COD_POSTAL
SERPAVI_CODES = {
    "28079": "Madrid",
    "08019": "Barcelona",
    "46250": "Valencia",
    "41091": "Seville",
    "29067": "Málaga",
    "48020": "Bilbao",
}

SOURCES = [
    {
        "id": "mivau_valor_tasado",
        "name": "Ministry of Housing and Urban Agenda (MIVAU), appraised value of free-market homes (>25,000 inhabitants)",
        "url": PRICES_URL,
    },
    {
        "id": "mivau_serpavi",
        "name": "Ministry of Housing and Urban Agenda (MIVAU), SERPAVI tax-return rental reference database",
        "url": RENTS_URL,
    },
    {
        "id": "es_tax_law_2026",
        "name": "Spanish tax and social security law (AEAT IRPF, Bizkaia foral IRPF, Orden PJC/297/2026), 2026",
        "url": "https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf",
    },
    {
        "id": "ecb_deposit_rates_es",
        "name": "European Central Bank, bank interest rates on household term deposits, Spain",
        "url": "https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.ES.B.L22.A.R.A.2250.EUR.N",
    },
    {
        "id": "esma_costs_perf_2025",
        "name": "European Securities and Markets Authority (ESMA), Costs and Performance of EU Retail Investment Products 2025",
        "url": "https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf",
    },
]

# Ready for data/manual/savings_assumptions.json (ESMA 2026 report, p. 15, table MR-CP.9).
# Historical 10-year geometric mean net of ongoing costs (not a guaranteed forward projection).
SHARE_FUND = {
    "iso3": ISO3,
    "kind": "share_fund",
    "rate_pct": 7.6,
    "period": "2024",
    "label": "EU27 retail equity funds, 10-year average yearly return after ongoing costs (2015-2024)",
    "source_id": "esma_costs_perf_2025",
    "url": "https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf",
    "quote": "Equity UCITS ... 10Y ... 2024: 7.6 (Note: EU27 UCITS annual performance net of ongoing costs, by asset type and investment horizon, geometric mean aggregation, retail investors, %. Periods: 2024 covers the 2015-2024 reporting period)",
    "read": "official PDF (p. 15, MR-CP.9)",
}

RULES = [
    ("ESP", "max_payment_share_net", "", 35, "percent", 1,
     "Banco de España prudence guideline: monthly debt payments (mortgage plus other debts) should stay within 30-35% of net monthly income; no statutory cap applies"),
    ("ESP", "deposit_share", "", 20, "percent", 1,
     "Real Decreto 716/2009 (implementing Law 2/1981): eligible covered-bond residential mortgages generally lend up to 80% of appraised value, so buyers typically bring a 20% deposit plus buying costs"),
    ("ESP", "loan_years", "", 25, "years", 1,
     "National Statistics Institute, mortgage statistics (2025-2026): average term of newly originated "
     "residential mortgages is about 25 years (up to 30 years standard maximum)"),
    ("ESP", "fix_years", "", 25, "years", 1,
     "National Statistics Institute, mortgage statistics (2025-2026): about 63-64% of new residential "
     "mortgages are fixed-rate for the full term; the European Central Bank rate shown covers all "
     "fixations"),
    ("ESP", "notary_registry_share", "", 1.5, "percent", 1,
     "Buyer's purchase-deed notary fee (Real Decreto 1426/1989), land registry fee (Real Decreto "
     "1427/1989), paperwork agency and appraisal under Law 5/2019 (the bank pays the loan deed, its "
     "registry, paperwork agency and stamp duty); typically about 1.0-1.5% of the price"),
    ("ESP", "agent_share", "", 0.0, "percent", 1,
     "In Spain the seller normally pays the estate-agent commission on resale homes; no statutory fee is imposed on buyers"),
    ("ESP", "land_tax_share", "MD", 6.0, "percent", 0,
     "Comunidad de Madrid property transfer tax on resale homes: 6% (a 10% rebate on tax applies for main "
     "homes up to EUR 250,000, not modelled)"),
    ("ESP", "land_tax_share", "CT", 10.0, "percent", 0,
     "Catalonia property transfer tax on resale homes, by slices of the price: 10% up to EUR 600,000 (11% "
     "EUR 600,000-900,000, 12% EUR 900,000-1,500,000, 13% over EUR 1,500,000; reduced 5% exists for "
     "qualifying under-35 buyers)"),
    ("ESP", "land_tax_share", "VC", 9.0, "percent", 0,
     "Comunitat Valenciana property transfer tax on resale homes: 9% from 1 June 2026 (Law 5/2025; 11% "
     "over EUR 1,000,000; reduced 6% exists for qualifying under-35 buyers)"),
    ("ESP", "land_tax_share", "AN", 7.0, "percent", 0,
     "Andalusia property transfer tax on resale homes: 7% (reduced 3.5% exists for qualifying under-35 "
     "buyers up to price caps)"),
    ("ESP", "land_tax_share", "PV", 4.0, "percent", 0,
     "Bizkaia (Basque Country) property transfer tax on residential homes: 4% (2.5% reduced rate exists "
     "for qualifying main homes/families)"),
    ("ESP", "price_rent_growth", "", 2, "percent", 1,
     "Assumption: prices and rents rise with the euro-area inflation goal (2%)"),
    ("ESP", "upkeep_share", "", 1, "percent", 1,
     "Assumption: upkeep costs 1% of the price a year"),
    ("ESP", "selling_cost_share", "", 3.5, "percent", 1,
     "Assumption: typical estate-agent fee paid by the seller in Spain (about 3-5% plus VAT; no statutory rate)"),
]

RULE_SOURCES = [
    {
        "id": "bde_hipotecas",
        "name": "Banco de España, Client Portal: mortgages and prudent debt-service guideline",
        "url": "https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/",
    },
    {
        "id": "es_rd_716_2009",
        "name": "Real Decreto 716/2009, 80% residential mortgage loan-to-value threshold (BOE)",
        "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352",
    },
    {
        "id": "es_ley_5_2019",
        "name": "Ley 5/2019, real estate credit contracts and allocation of mortgage costs (BOE)",
        "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814",
    },
    {
        "id": "es_notary_tariff",
        "name": "Real Decreto 1426/1989, statutory notary fee schedule (BOE)",
        "url": "https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111",
    },
    {
        "id": "es_registry_tariff",
        "name": "Real Decreto 1427/1989, statutory property registry fee schedule (BOE)",
        "url": "https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112",
    },
    {
        "id": "es_itp_ct",
        "name": "Agència Tributària de Catalunya, ITP and AJD transfer tax",
        "url": "https://atc.gencat.cat/ca/tributs/itpajd/",
    },
    {
        "id": "es_itp_vc",
        "name": "Agència Tributària Valenciana (ATV), Generalitat Valenciana",
        "url": "https://atv.gva.es/va/",
    },
    {
        "id": "es_itp_an",
        "name": "Junta de Andalucía, ceded taxes: ITP and AJD",
        "url": "https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html",
    },
    {
        "id": "es_itp_pv_bizkaia",
        "name": "Diputación Foral de Bizkaia, ITP and AJD transfer tax",
        "url": "https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados",
    },
    {
        "id": "es_ine_hipotecas",
        "name": "INE, Estadística de Hipotecas (mortgage term and fixed-rate share)",
        "url": "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736170236&menu=ultiDatos&idp=1254735576757",
    },
]

# ---- 1. Home prices (MIVAU 35103500.xls, quarterly EUR/m2) ----

_SHEET_RE = re.compile(r"^T([1-4])A(\d{4})$")


def _is_xls(body: bytes) -> None:
    if not body.startswith(b"\xd0\xcf\x11\xe0"):
        raise ValueError("MIVAU 35103500.xls: reply is not a legacy Excel (.xls) workbook")


def parse_prices(data: bytes, first_year: int = FIRST_YEAR) -> list[dict]:
    """Municipal mean appraised value of free-market housing (Total, EUR/m2), quarterly."""
    wb = xlrd.open_workbook(file_contents=data)
    out: list[dict] = []
    quarters: list[str] = []
    for raw_name in wb.sheet_names():
        m = _SHEET_RE.match(raw_name.strip())
        if not m or int(m.group(2)) < first_year:
            continue
        q, y = m.group(1), m.group(2)
        period = f"{y}-Q{q}"
        quarters.append(period)
        sh = wb.sheet_by_name(raw_name)
        header_txt = " ".join(str(sh.cell_value(r, c)) for r in range(min(17, sh.nrows)) for c in range(sh.ncols))
        if "Valor tasado medio" not in header_txt or "Municipio" not in header_txt:
            raise ValueError(f"MIVAU 35103500.xls {raw_name}: unexpected sheet layout")
        # Verify the Total value column (col 5) and unit line.
        if "Total" not in str(sh.cell_value(15, 5)) or "euros/m2" not in header_txt.lower():
            raise ValueError(f"MIVAU 35103500.xls {raw_name}: Total EUR/m2 column moved")
        found: dict[str, dict] = {}
        for r in range(17, sh.nrows):
            mun = str(sh.cell_value(r, 2)).strip()
            if mun not in CITIES:
                continue
            val = sh.cell_value(r, 5)
            if not isinstance(val, (int, float)) or val <= 0:
                continue
            city, region = CITIES[mun]
            found[city] = {
                "iso3": ISO3,
                "city": city,
                "state": region,
                "date": period,
                "value": round(float(val), 1),
                "unit": "eur_per_sqm",
                "avg_size_sqm": "",
                "sales": "",
                "source_id": "mivau_valor_tasado",
                "estimate": 0,
            }
        expected = {city for city, _ in CITIES.values()}
        missing = expected - set(found)
        if missing:
            raise ValueError(f"MIVAU 35103500.xls {period}: missing cities {sorted(missing)}")
        out.extend(found.values())
    if not quarters:
        raise ValueError(f"MIVAU 35103500.xls: no quarterly sheets found from {first_year}")
    order = [city for city, _ in CITIES.values()]
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


def fetch_prices(cache) -> list[dict]:
    return parse_prices(cache.get(PRICES_URL, PRICES_FILE, check=_is_xls))


# ---- 2. City rents (MIVAU SERPAVI VDP001_01.csv, annual median EUR/month) ----

def _is_serpavi_csv(body: bytes) -> None:
    head = body[:300].decode("utf-8-sig", errors="ignore")
    if "COD_POSTAL;NOMBRE_MUNICIPIO;ELEMENTO;TIPO_VIVIENDA;TIPO_MEDIDA" not in head:
        raise ValueError("MIVAU SERPAVI VDP001_01.csv: unexpected header row")


def parse_rents(text: str, first_year: int = FIRST_YEAR) -> list[dict]:
    """Median monthly rent (EUR/month) of residential flats (COLECTIVA), all tax-declared leases."""
    out: list[dict] = []
    reader = csv.DictReader(io.StringIO(text), delimiter=";")
    need = {"COD_POSTAL", "ELEMENTO", "TIPO_VIVIENDA", "TIPO_MEDIDA", "AÑO", "VALOR"}
    if not reader.fieldnames or not need.issubset(reader.fieldnames):
        raise ValueError(f"MIVAU SERPAVI VDP001_01.csv: missing columns {need - set(reader.fieldnames or ())}")
    for row in reader:
        code = row["COD_POSTAL"].strip()
        if code not in SERPAVI_CODES:
            continue
        if (
            row["TIPO_VIVIENDA"].strip() != "COLECTIVA"
            or row["ELEMENTO"].strip() != "PRECIO"
            or row["TIPO_MEDIDA"].strip() != "MEDIANA"
        ):
            continue
        yr = row["AÑO"].strip()
        if not yr.isdigit() or int(yr) < first_year:
            continue
        val_raw = row["VALOR"].strip().replace(",", ".")
        if not val_raw:
            continue
        out.append({
            "iso3": ISO3,
            "city": SERPAVI_CODES[code],
            "date": yr,
            "value": round(float(val_raw), 2),
            "unit": "eur_per_month",
            "source_id": "mivau_serpavi",
        })
    latest_year = max((r["date"] for r in out), default="")
    latest_cities = {r["city"] for r in out if r["date"] == latest_year}
    missing = set(SERPAVI_CODES.values()) - latest_cities
    if not out or missing:
        raise ValueError(f"MIVAU SERPAVI VDP001_01.csv: missing cities in {latest_year or 'file'}: {sorted(missing)}")
    order = list(SERPAVI_CODES.values())
    return sorted(out, key=lambda r: (order.index(r["city"]), r["date"]))


def fetch_rents(cache) -> list[dict]:
    return parse_rents(cache.text(RENTS_URL, RENTS_FILE, check=_is_serpavi_csv))


# ---- 3. Statutory 2026 take-home pay ----

# Seguridad Social 2026 (Orden PJC/297/2026, BOE-A-2026-7296)
SS_MAX_MONTH = 5_101.20
SS_MAX_YEAR = SS_MAX_MONTH * 12  # 61,214.40
SS_EMP_RATE_PCT = 4.70 + 1.55 + 0.10 + 0.15  # CC + unemployment (indefinite) + training + MEI = 6.50%
SS_SOLIDARITY_T1 = 5_611.32 * 12  # 10% above max base
SS_SOLIDARITY_T2 = 7_651.80 * 12  # 50% above max base
SS_SOLIDARITY_RATES = (0.19, 0.21, 0.24)  # employee share per tier

# Common-regime IRPF 2026 (Ley 35/2006)
STATE_BRACKETS = [
    (0, 9.50), (12_450, 12.00), (20_200, 15.00), (35_200, 18.50), (60_000, 22.50), (300_000, 24.50),
]
STATE_MIN = 5_550.0
WORK_EXPENSE = 2_000.0  # art. 19.2.f LIRPF

REGIONS = {
    # Statutory general/supplementary scale (baseline matching OECD Taxing Wages within 0.43%)
    "": (STATE_BRACKETS, STATE_MIN),
    # Comunidad de Madrid (AEAT manual)
    "MD": (
        [(0, 8.50), (13_362.22, 10.70), (19_004.63, 12.80), (35_425.68, 17.40), (57_320.40, 20.50)],
        5_956.65,
    ),
    # Catalonia (Decree-Law 5/2025, Codi tributari art. 611-1)
    "CT": (
        [
            (0, 9.50), (12_500, 12.50), (22_000, 16.00), (33_000, 19.00),
            (53_000, 21.50), (90_000, 23.50), (120_000, 24.50), (175_000, 25.50),
        ],
        5_550.0,
    ),
    # Comunitat Valenciana (Law 5/2026, 2026 autonomous scale)
    "VC": (
        [
            (0, 8.80), (12_000, 11.70), (22_000, 14.60), (32_000, 17.00), (42_000, 19.40),
            (52_000, 21.90), (62_000, 24.40), (72_000, 26.10), (100_000, 27.35),
            (150_000, 28.35), (200_000, 29.35),
        ],
        6_105.0,
    ),
    # Andalusia (Law 5/2021 art. 23)
    "AN": (
        [(0, 9.50), (13_000, 12.00), (21_100, 15.00), (35_200, 18.50), (60_000, 22.50)],
        5_790.0,
    ),
}

# Bizkaia foral regime (Norma Foral 13/2013, 2026 2% deflation)
BIZKAIA_BRACKETS = [
    (0, 23.00), (18_080, 28.00), (36_160, 35.00), (54_240, 40.00),
    (77_450, 45.00), (107_260, 46.00), (142_960, 47.00), (208_390, 49.00),
]
BIZKAIA_QUOTA_ALLOWANCE = 1_615.0


def esp_ss(gross: float) -> float:
    """Employee Seguridad Social contributions for 2026, including solidarity surcharge above the cap."""
    base = min(gross, SS_MAX_YEAR)
    ss = base * SS_EMP_RATE_PCT / 100
    r1, r2, r3 = SS_SOLIDARITY_RATES
    solidarity = (
        max(0.0, min(gross, SS_SOLIDARITY_T1) - SS_MAX_YEAR) * r1
        + max(0.0, min(gross, SS_SOLIDARITY_T2) - SS_SOLIDARITY_T1) * r2
        + max(0.0, gross - SS_SOLIDARITY_T2) * r3
    ) / 100
    return ss + solidarity


def _art20_reduction(rnt_before_2000: float) -> float:
    """Art. 20 LIRPF employment-income reduction (single employee, no other income > EUR 6,500)."""
    if rnt_before_2000 <= 14_852.0:
        return 7_302.0
    if rnt_before_2000 <= 17_673.52:
        return 7_302.0 - 1.75 * (rnt_before_2000 - 14_852.0)
    if rnt_before_2000 <= 19_747.50:
        return 2_364.34 - 1.14 * (rnt_before_2000 - 17_673.52)
    return 0.0


def _bizkaia_work_bonus(diff: float) -> float:
    if diff <= 14_800.0:
        return 8_000.0
    if diff <= 23_000.0:
        return 8_000.0 - 0.6098 * (diff - 14_800.0)
    return 3_000.0


def esp_tax(gross: float, region: str = "") -> float:
    ss = esp_ss(gross)
    if region == "PV":
        diff = max(0.0, gross - ss)
        taxable = max(0.0, diff - min(diff, _bizkaia_work_bonus(diff)))
        return max(0.0, take_home.progressive(BIZKAIA_BRACKETS, taxable) - BIZKAIA_QUOTA_ALLOWANCE)
    reg_brackets, reg_min = REGIONS[region]
    rnt0 = max(0.0, gross - ss)
    reduction = min(rnt0, _art20_reduction(rnt0))
    taxable = max(0.0, rnt0 - WORK_EXPENSE - reduction)
    state_tax = max(
        0.0,
        take_home.progressive(STATE_BRACKETS, taxable) - take_home.progressive(STATE_BRACKETS, min(taxable, STATE_MIN)),
    )
    auto_tax = max(
        0.0,
        take_home.progressive(reg_brackets, taxable) - take_home.progressive(reg_brackets, min(taxable, reg_min)),
    )
    return state_tax + auto_tax


def esp_net(gross: float, region: str = "") -> float:
    if gross <= 0:
        return 0.0
    return max(0.0, gross - esp_ss(gross) - esp_tax(gross, region))


def _kinks(region: str) -> list[float]:
    kinks = [SS_MAX_YEAR, SS_SOLIDARITY_T1, SS_SOLIDARITY_T2]
    if region == "PV":
        kinks += [15_800, 24_600, *(over + 3_000 for over, _ in BIZKAIA_BRACKETS if over)]
        return kinks
    kinks += [15_880, 18_900, 21_120, *(over + WORK_EXPENSE + STATE_MIN for over, _ in STATE_BRACKETS if over)]
    reg_brackets, _ = REGIONS[region]
    kinks += [over + WORK_EXPENSE for over, _ in reg_brackets if over]
    return kinks


def take_home_rows() -> list[dict]:
    """home_take_home rows for Spain 2026: national default plus MD, CT, VC, AN, PV (Bizkaia)."""
    out: list[dict] = []
    for region in ("", "MD", "CT", "VC", "AN", "PV"):
        for gross, net in take_home.points(
            lambda x, r=region: esp_net(x, r), 500_000, _kinks(region)
        ):
            out.append({
                "iso3": ISO3,
                "region": region,
                "year": YEAR,
                "gross": gross,
                "net": net,
                "source_id": "es_tax_law_2026",
            })
    return out


# ---- 4. Household deposit rate (ECB MIR Spain) ----

def parse_deposit(text: str) -> dict:
    """Latest monthly average rate on new household term deposits in Spain (ECB MIR)."""
    rows = list(csv.DictReader(io.StringIO(text)))
    want = "MIR.M.ES.B.L22.A.R.A.2250.EUR.N"
    if not rows or {r.get("KEY") for r in rows} != {want}:
        raise ValueError(f"ECB MIR deposit ES: unexpected series key (expected {want})")
    seen = sorted((r["TIME_PERIOD"], r["OBS_VALUE"]) for r in rows if r.get("OBS_VALUE"))
    if not seen:
        raise ValueError("ECB MIR deposit ES: no observations")
    period, rate = seen[-1]
    return {
        "iso3": ISO3,
        "kind": "savings_account",
        "rate_pct": round(float(rate), 2),
        "period": period,
        "label": "new term deposits of households, average",
        "source_id": "ecb_deposit_rates_es",
    }


def fetch_deposit(cache) -> dict:
    return parse_deposit(cache.text(ECB_DEPOSIT_URL, ECB_DEPOSIT_FILE))

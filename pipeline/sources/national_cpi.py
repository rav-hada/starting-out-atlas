"""Consumer prices of Austria and Poland after the OECD's copy ends (December 2025), from the office's own files.

Both offices changed their index base in 2026, so what is taken is the office's own 12-month change for each month of
2026, applied to the same month of 2025. Nothing else is worked out. Keyless, tested 26 December 2026:
- Statistics Austria, open data set OGD_vpi25c18_VPI_2025COICOP18_1: the index and the same month a year before.
- Statistics Poland (GUS), monthly indexes since 1982 (CSV): "same month of the previous year = 100".
The OECD's national series for both stop at 2025-12; its series for 2026 are the harmonised ones, a different index."""
from __future__ import annotations

import csv
import io

SOURCE_AT = {"id": "statat_vpi", "name": "Statistics Austria, consumer price index (VPI 2025)",
             "url": "https://data.statistik.gv.at/web/meta.jsp?dataset=OGD_vpi25c18_VPI_2025COICOP18_1"}
SOURCE_PL = {"id": "gus_cpi", "name": "Statistics Poland, monthly consumer price indices since 1982",
             "url": "https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/"
                    "wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/"
                    "miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/"}
SOURCES = (SOURCE_AT, SOURCE_PL)
AT_URL = "https://data.statistik.gv.at/data/OGD_vpi25c18_VPI_2025COICOP18_1.csv"
PL_URL = ("https://stat.gov.pl/download/gfx/portalinformacyjny/pl/defaultstronaopisowa/4741/1/1/"
          "miesieczne_wskazniki_cen_towarow_i_uslug_konsumpcyjnych_od_1982_roku__3.csv")
PL_YEAR_ON_YEAR = "Analogiczny miesiąc poprzedniego roku = 100"


def _number(text: str) -> float:
    return float(text.replace(",", "."))


def parse_at(text: str) -> dict[str, float]:
    """{"YYYY-MM": this month / the same month a year before} of the all-items index."""
    out = {}
    for r in csv.DictReader(io.StringIO(text), delimiter=";"):
        if r["C-VPICOICOP18_5-0"] == "VPICOICOP18-0":
            when = r["C-VPIZR-0"].removeprefix("VPIZR-")
            if len(when) == 6:
                out[f"{when[:4]}-{when[4:]}"] = _number(r["F-VPIMZBM"]) / _number(r["F-VPIMZVJM"])
    if not out:
        raise ValueError("Statistics Austria: no all-items rows; the layout changed")
    return out


def parse_pl(text: str) -> dict[str, float]:
    out = {}
    for r in csv.DictReader(io.StringIO(text), delimiter=";"):
        if r.get("Sposób prezentacji") == PL_YEAR_ON_YEAR and (r.get("Wartość") or "").strip():
            out[f"{r['Rok']}-{int(r['Miesiąc']):02d}"] = _number(r["Wartość"]) / 100
    if not out:
        raise ValueError("Statistics Poland: no year-on-year rows; the layout changed")
    return out


def extend(series: dict[str, float], change: dict[str, float]) -> dict[str, float]:
    """The months after `series` ends, each the same month a year before times the office's 12-month change."""
    out = dict(series)
    for month in sorted(change):
        before = f"{int(month[:4]) - 1}{month[4:]}"
        if month > max(series) and before in out:
            out[month] = out[before] * change[month]
    return out


def fetch_at(cache) -> dict[str, float]:
    return parse_at(cache.text(AT_URL, "statat_vpi25.csv"))


def fetch_pl(cache) -> dict[str, float]:
    body = cache.get(PL_URL, "gus_cpi_monthly.csv")
    try:
        return parse_pl(body.decode("utf-8-sig"))
    except UnicodeDecodeError:  # the office publishes it in the Windows code page
        return parse_pl(body.decode("cp1250"))

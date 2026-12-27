"""Eurostat dissemination API (JSON-stat 2.0, no key)."""
import json

from ..config import EU2

SOURCE = {"id": "eurostat", "name": "Eurostat", "url": "https://ec.europa.eu/eurostat/data/database"}
API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data"
SES_WAVES = ("10", "14", "18", "22")  # Structure of Earnings Survey, every four years


def decode(text: str) -> list[dict]:
    """JSON-stat to a list of {dimension: code, ..., 'value': float, 'status': flag or ''}.

    Status 'b' marks a break in time series (the survey method changed that year)."""
    d = json.loads(text)
    status = d.get("status") or {}
    dims, sizes = d["id"], d["size"]
    index = {k: {i: c for c, i in d["dimension"][k]["category"]["index"].items()} for k in dims}
    out = []
    for key, val in d["value"].items():
        k, pos = int(key), {}
        for dim, s in reversed(list(zip(dims, sizes))):
            pos[dim] = index[dim][k % s]
            k //= s
        pos["value"] = float(val)
        pos["status"] = status.get(key, "")
        out.append(pos)
    return out


def _geo() -> str:
    return "&".join(f"geo={g}" for g in EU2.values())


def ses_url(wave: str) -> str:
    return (f"{API}/earn_ses{wave}_28?format=JSON&lang=EN&{_geo()}"
            "&sex=T&isco08=TOTAL&indic_se=ERN&sizeclas=GE10")


def parse_ses(texts: dict[str, str]) -> dict[tuple[str, int, str], float]:
    """Mean annual gross earnings in euros: {(geo, year, age): value}."""
    out = {}
    for text in texts.values():
        for p in decode(text):
            if p.get("currency", p.get("unit", "EUR")) != "EUR":
                continue
            out[(p["geo"], int(p["time"]), p["age"])] = p["value"]
    return out


def fetch_ses(cache):
    return parse_ses({w: cache.text(ses_url(w), f"eurostat_ses{w}.json") for w in SES_WAVES})


LVPS08_URL = f"{API}/ilc_lvps08?format=JSON&lang=EN&{{geo}}&sex=T&age=Y18-34&age=Y25-34"
POP_URL = f"{API}/demo_pjangroup?format=JSON&lang=EN&{{geo}}&sex=T&age=Y25-29&age=Y30-34"


def parse_lvps08(text: str) -> dict[tuple[str, int, str], tuple[float, bool]]:
    """Share of young adults living with their parents: {(geo, year, age): (pct, break_in_series)}."""
    return {(p["geo"], int(p["time"]), p["age"]): (p["value"], "b" in p["status"]) for p in decode(text)
            if p.get("sex", "T") == "T"}


def parse_population(text: str) -> dict[tuple[str, int], float]:
    """Population aged 25-34 on 1 January: {(geo, year): people}."""
    out: dict[tuple[str, int], float] = {}
    parts: dict[tuple[str, int], set] = {}
    for p in decode(text):
        k = (p["geo"], int(p["time"]))
        out[k] = out.get(k, 0.0) + p["value"]
        parts.setdefault(k, set()).add(p["age"])
    return {k: v for k, v in out.items() if parts[k] == {"Y25-29", "Y30-34"}}


def parse_population_breaks(text: str) -> set[tuple[str, int]]:
    """(geo, year) where Eurostat flags a break in the head count, such as a new census."""
    return {(p["geo"], int(p["time"])) for p in decode(text) if "b" in p["status"]}


def fetch_lvps08(cache):
    return parse_lvps08(cache.text(LVPS08_URL.format(geo=_geo()), "eurostat_ilc_lvps08.json"))


def fetch_population(cache):
    return parse_population(cache.text(POP_URL.format(geo=_geo()), "eurostat_demo_pjangroup.json"))


def fetch_population_breaks(cache):
    return parse_population_breaks(cache.text(POP_URL.format(geo=_geo()), "eurostat_demo_pjangroup.json"))


LVPS08_YOUNG_URL = f"{API}/ilc_lvps08?format=JSON&lang=EN&{{geo}}&sex=T&age=Y18-24"


def fetch_lvps08_young(cache):
    """The 18-24 band of ilc_lvps08, in the same shape as fetch_lvps08."""
    return parse_lvps08(cache.text(LVPS08_YOUNG_URL.format(geo=_geo()), "eurostat_ilc_lvps08_1824.json"))


# Ireland only: the OECD's CP041 for Ireland is the national item "actual rentals for housing and mortgage
# interest" (CSO CPM18 041042), 148.6 in 2025 with 2019 = 100. Actual rents alone are 133.6 in both the HICP
# and the CSO's own item 0411 (checked 25 Dec 2026).
RENT_IE_URL = f"{API}/prc_hicp_ainr?format=JSON&lang=EN&geo=IE&coicop18=CP041&unit=INX_A_AVG"


def parse_rent_index(text: str) -> dict[int, float]:
    """{year: annual average HICP actual-rentals index} for the one country asked for."""
    return {int(p["time"]): p["value"] for p in decode(text) if p["unit"] == "INX_A_AVG"}


def fetch_rent_ie(cache):
    return parse_rent_index(cache.text(RENT_IE_URL, "eurostat_hicp_rent_ie.json"))


# Monthly harmonised actual rentals (ECOICOP version 2), for the countries whose national rent series the OECD stops
# at the end of 2025 (Austria, Italy, Poland) and for Ireland.
RENT_M_GEOS = {"AUT": "AT", "IRL": "IE", "ITA": "IT", "POL": "PL"}
RENT_M_URL = (f"{API}/prc_hicp_minr?format=JSON&lang=EN&{'&'.join('geo=' + g for g in RENT_M_GEOS.values())}"
              "&coicop18=CP041&unit=I15&sinceTimePeriod=2019-01")


def parse_rent_monthly(text: str) -> dict[str, dict[str, float]]:
    iso = {geo: iso3 for iso3, geo in RENT_M_GEOS.items()}
    out: dict[str, dict[str, float]] = {}
    for p in decode(text):
        out.setdefault(iso[p["geo"]], {})[p["time"]] = p["value"]
    return out


def fetch_rent_monthly(cache) -> dict[str, dict[str, float]]:
    return parse_rent_monthly(cache.text(RENT_M_URL, "eurostat_hicp_rent_monthly.json"))

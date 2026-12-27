"""Eurostat youth NEET rate and break flags for the EU Labour Force Survey countries (API, no key).

The ILO series for Germany, France and Italy come from the same survey but do not carry every break
Eurostat marks (France 2021, for example), so the flags are used for every measure. The values are used for one: people not in
work, education or training, where the ILO's own processing of the French and Swiss records points the other way
(Switzerland 2019 to 2025: ILO 77 to 70 per 1,000, Eurostat 62 to 86; the Swiss statistics office agrees with Eurostat).
"""
from ..config import EU2, FIRST_YEAR
from .eurostat import API, SOURCE, decode  # noqa: F401  (SOURCE re-exported)

ISO = {geo: iso for iso, geo in EU2.items()}


def url() -> str:
    geo = "&".join(f"geo={g}" for g in EU2.values())
    return (f"{API}/edat_lfse_20?format=JSON&lang=EN&{geo}&sex=T&age=Y15-24&wstatus=NEMP"
            f"&training=NO_FE_NO_NFE&unit=PC&sinceTimePeriod={FIRST_YEAR}")


def parse_breaks(text: str) -> set[tuple[str, int]]:
    """{(iso3, year)} where Eurostat marks a break in the youth NEET series (status contains 'b')."""
    return {(ISO[p["geo"]], int(p["time"])) for p in decode(text) if "b" in p["status"]}


def parse_neet(text: str) -> dict[tuple[str, int], float]:
    """{(iso3, year): people per 1,000 aged 15-24 not in employment, education or training}."""
    return {(ISO[p["geo"]], int(p["time"])): round(10 * p["value"], 1) for p in decode(text)}


def fetch_neet(cache):
    return parse_neet(cache.text(url(), "eurostat_step1_edat_lfse_20.json"))


def quarterly_url() -> str:
    """The quarterly Labour Force Survey rate. Its definition is the same; not seasonally adjusted."""
    geo = "&".join(f"geo={g}" for g in EU2.values())
    return (f"{API}/lfsi_neet_q?format=JSON&lang=EN&{geo}&sex=T&age=Y15-24&s_adj=NSA&unit=PC_POP"
            f"&sinceTimePeriod={FIRST_YEAR}-Q1")


def parse_neet_quarterly(text: str) -> dict[str, dict[str, float]]:
    """{iso3: {"2026-Q3": people per 1,000 aged 15-24 not in employment, education or training}}."""
    out: dict[str, dict[str, float]] = {}
    for p in decode(text):
        out.setdefault(ISO[p["geo"]], {})[p["time"]] = 10 * p["value"]
    return out


def fetch_neet_quarterly(cache):
    return parse_neet_quarterly(cache.text(quarterly_url(), "eurostat_step1_lfsi_neet_q.json"))


LONG_BANDS = ("M12-17", "M18-23", "M24-47", "M_GE48")  # together: looking for 12 months or more


def _long_url(table: str, extra: str = "") -> str:
    geo = "&".join(f"geo={g}" for g in EU2.values())
    return f"{API}/{table}?format=JSON&lang=EN&{geo}&sex=T&age=Y15-24{extra}&sinceTimePeriod=2010-Q1"


def parse_long_share(text: str) -> dict[str, dict[str, float]]:
    """{iso3: {"2026-Q3": long-term jobless per 100 jobless, 15-24}}; quarters Eurostat marks unreliable ("u")
    are left out."""
    out: dict[str, dict[str, float]] = {}
    for p in decode(text):
        if "u" not in p["status"]:
            out.setdefault(ISO[p["geo"]], {})[p["time"]] = p["value"]
    return out


def parse_long_counts(text: str) -> dict[str, dict[str, float]]:
    """{iso3: {"2026-Q3": long-term jobless people, 15-24}}: the sum of the four duration bands, only where all four
    are published (a withheld band would make the sum too small)."""
    bands: dict[tuple[str, str], dict[str, float]] = {}
    for p in decode(text):
        bands.setdefault((ISO[p["geo"]], p["time"]), {})[p["duration"]] = p["value"]
    out: dict[str, dict[str, float]] = {}
    for (iso, period), found in bands.items():
        if set(found) == set(LONG_BANDS):
            out.setdefault(iso, {})[period] = 1000 * sum(found.values())
    return out


def fetch_long_share(cache):
    return parse_long_share(cache.text(_long_url("lfsq_upgal"), "eurostat_step1_lfsq_upgal.json"))


def fetch_long_counts(cache):
    extra = "&unit=THS_PER" + "".join(f"&duration={b}" for b in LONG_BANDS)
    return parse_long_counts(cache.text(_long_url("lfsq_ugad", extra), "eurostat_step1_lfsq_ugad.json"))


def fetch_breaks(cache):
    return parse_breaks(cache.text(url(), "eurostat_step1_edat_lfse_20.json"))

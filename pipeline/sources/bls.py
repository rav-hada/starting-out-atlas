"""US Bureau of Labor Statistics, consumer price index CPI-U (public API v1, no key).

Used only to put rents in the same dollars as the NY Fed wage series. The World Bank CPI
stops a year earlier than the NY Fed wages, so it cannot do this job.

Second route: when BLS refuses or does not answer and FRED_API_KEY is set, the same public-domain series is read from
FRED (pipeline/sources/fred.py). Years already saved from BLS are kept as they are; FRED only supplies the others.
Without the key nothing changes: the saved BLS copy is used and the run says so."""
import json
import os
from datetime import date

from ..cache import MissingRaw, SourceUnavailable
from . import fred

SOURCE = {"id": "bls_cpi", "name": "US Bureau of Labor Statistics, CPI-U all items (CUUR0000SA0)",
          "url": "https://www.bls.gov/cpi/"}
URL = "https://api.bls.gov/publicAPI/v1/timeseries/data/"
URL_KEYED = "https://api.bls.gov/publicAPI/v2/timeseries/data/"  # with a free key: 500 requests a day
SERIES = "CUUR0000SA0"
RENT_SERIES = "CUUR0000SEHA"  # CPI-U rent of primary residence


def request(start: int, end: int, series: str = SERIES) -> dict:
    body = {"seriesid": [series], "startyear": str(start), "endyear": str(end), "annualaverage": True}
    if key := os.environ.get("BLS_API_KEY"):
        body["registrationkey"] = key
    return body


def api_url() -> str:
    """v2 when a key is set, else the keyless v1. The key travels only in the POST body."""
    return URL_KEYED if os.environ.get("BLS_API_KEY") else URL


def parse(texts: list[str]) -> dict[int, float]:
    """Annual average CPI-U: {year: index}.

    Uses the BLS annual average (period M13) when published. Otherwise only years with all 12 months
    count, so a part year is never mistaken for a full one. (October 2025 was never collected because
    of the federal shutdown; BLS still publishes a 2025 annual average.)"""
    months: dict[int, dict[str, float]] = {}
    annual: dict[int, float] = {}
    for text in texts:
        d = json.loads(text)
        if d.get("status") != "REQUEST_SUCCEEDED":
            why = f"BLS: {d.get('status')} {d.get('message')}"
            if key := os.environ.get("BLS_API_KEY"):
                why = why.replace(key, "***")  # a refusal may quote the key; errors are logged
            raise ValueError(why)
        for s in d["Results"]["series"]:
            for p in s["data"]:
                v = p.get("value", "").strip()
                if not v or v == "-":
                    continue
                if p["period"] == "M13":
                    annual[int(p["year"])] = float(v)
                elif p["period"].startswith("M"):
                    months.setdefault(int(p["year"]), {})[p["period"]] = float(v)
    for y, m in months.items():
        if y not in annual and len(m) == 12:
            annual[y] = round(sum(m.values()) / 12, 3)
    return dict(sorted(annual.items()))


def _blocks(cache, series: str, name, first: int, last: int, saved_ok: bool = True) -> list[str]:
    """Fixed 10-year blocks (the API's limit), so saved file names do not change with the date.
    Offline, only a later block that starts this year may be missing (the year has just turned)."""
    texts = []
    for start in range(first, last + 1, 10):
        try:
            texts.append(cache.text(api_url(), name(start), post_json=request(start, start + 9, series),
                                    check=lambda body: parse([body.decode()]), saved_ok=saved_ok))
        except MissingRaw:
            if start == first or start < date.today().year:
                raise
    return texts


def _full_years(monthly: dict[str, float], first: int) -> dict[int, float]:
    """The same rule as `parse`: a year counts only with all 12 months."""
    months: dict[int, list[float]] = {}
    for period, value in monthly.items():
        months.setdefault(int(period[:4]), []).append(value)
    return {y: round(sum(v) / 12, 3) for y, v in months.items() if y >= first and len(v) == 12}


def _saved(cache, name, first: int, last: int) -> dict[int, float]:
    paths = [cache.raw_dir / name(start) for start in range(first, last + 1, 10)]
    texts = [p.read_text(encoding="utf-8-sig") for p in paths if p.exists()]
    return parse(texts) if texts else {}


def _annual(cache, series: str, name, first: int, last: int) -> dict[int, float]:
    if getattr(cache, "offline", False):  # what an earlier download took from FRED is read back, so a second build gives the same bytes
        extra = (_full_years(fred.fetch(cache, series), first)
                 if (cache.raw_dir / f"fred_{fred.ALLOWED[series]}.json").exists() else {})
        try:
            own = parse(_blocks(cache, series, name, first, last))
        except MissingRaw:
            if not extra:
                raise
            own = {}
        return dict(sorted({**extra, **own}.items()))
    if not os.environ.get("FRED_API_KEY", "").strip():
        return parse(_blocks(cache, series, name, first, last))
    try:
        return parse(_blocks(cache, series, name, first, last, saved_ok=False))
    except (SourceUnavailable, ValueError) as refused:
        saved = _saved(cache, name, first, last)
        try:
            second = _full_years(fred.fetch(cache, series), first)
        except Exception as exc:  # both routes are down: the saved copy, and both reasons in the run's report
            if not saved:
                raise refused
            cache.stale.append(f"bls_cpi {series}")
            cache.note("bls_cpi", f"BLS did not answer ({refused}) and neither did FRED ({exc}); used the saved copy")
            return saved
        cache.note("bls_cpi", f"BLS did not answer ({refused}); used the same series from FRED")
        return dict(sorted({**second, **saved}.items()))


def fetch(cache, first: int = 2007, last: int | None = None) -> dict[int, float]:
    return _annual(cache, SERIES, lambda s: f"bls_cpi_{s}_{s + 9}.json", first, last or date.today().year)


def fetch_rent(cache, first: int = 2017, last: int | None = None) -> dict[int, float]:
    """Annual CPI-U rent of primary residence, from 2017. The first block keeps its original saved name."""
    def name(start):
        return "bls_cpi_rent_seha.json" if start == first else f"bls_cpi_rent_seha_{start}_{start + 9}.json"

    return _annual(cache, RENT_SERIES, name, first, last or date.today().year)


# --- monthly, for the newest four quarters ----------------------------------------------------------------------
MONTHLY_FIRST = 2017  # the block that holds 2019


def parse_monthly(texts: list[str]) -> dict[str, float]:
    """{"YYYY-MM": index}. A month the bureau never collected (October 2025) is simply absent."""
    out = {}
    for text in texts:
        parse([text])  # the same refusal check
        for s in json.loads(text)["Results"]["series"]:
            for p in s["data"]:
                v = p.get("value", "").strip()
                if p["period"].startswith("M") and p["period"] != "M13" and v and v != "-":
                    out[f"{p['year']}-{p['period'][1:]}"] = float(v)
    return dict(sorted(out.items()))


def fetch_monthly(cache) -> dict[str, float]:
    return parse_monthly(_blocks(cache, SERIES, lambda s: f"bls_cpi_{s}_{s + 9}.json", MONTHLY_FIRST,
                                 date.today().year))


def fetch_rent_monthly(cache) -> dict[str, float]:
    def name(start):
        return "bls_cpi_rent_seha.json" if start == MONTHLY_FIRST else f"bls_cpi_rent_seha_{start}_{start + 9}.json"

    return parse_monthly(_blocks(cache, RENT_SERIES, name, MONTHLY_FIRST, date.today().year))

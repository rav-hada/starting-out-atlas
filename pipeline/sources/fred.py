"""Optional second route for a few public-domain US federal series, through the St. Louis Fed's FRED API.

Only series made by a federal agency and listed in ALLOWED are asked for: FRED also carries private series whose terms
forbid republishing, and those are refused before any request. The key comes from the environment variable
FRED_API_KEY and nowhere else. FRED takes it in the address, so the download does not go through Cache.file (which
writes the address next to the saved file): only the reply is handed to the cache, and every error is rewritten
without the key."""
from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request

from ..cache import MissingRaw, open_url
from ..config import USER_AGENT

SOURCE = {"id": "fred_federal", "name": "US federal series via FRED, Federal Reserve Bank of St. Louis",
          "url": "https://fred.stlouisfed.org/"}
URL = "https://api.stlouisfed.org/fred/series/observations"
# id at the agency -> id on FRED
ALLOWED = {"CUUR0000SA0": "CPIAUCNS",            # BLS consumer prices, all items, not seasonally adjusted
           "CUUR0000SEHA": "CUUR0000SEHA",       # BLS rent of primary residence
           "JTS000000000000000JOL": "JTSJOL"}    # BLS job openings, total nonfarm, seasonally adjusted
TIMEOUT = 60


class NoKey(RuntimeError):
    """FRED_API_KEY is not set: the route is simply not available."""


class NotAllowed(ValueError):
    """The series is not on the public-domain list."""


def parse(text: str) -> dict[str, float]:
    """{'YYYY-MM': value}; FRED writes a missing value as '.'."""
    out = {o["date"][:7]: float(o["value"]) for o in json.loads(text)["observations"] if o["value"] != "."}
    if not out:
        raise ValueError("FRED: no observations")
    return out


def fetch(cache, series: str) -> dict[str, float]:
    """`series` is the agency's id or FRED's id of a series on the list."""
    fred_id = ALLOWED.get(series) or (series if series in ALLOWED.values() else None)
    if fred_id is None:
        raise NotAllowed(f"FRED: {series} is not on the public-domain list")
    name = f"fred_{fred_id}.json"
    if cache.offline:
        saved = cache.raw_dir / name
        if not saved.exists():
            raise MissingRaw(f"{name} is not in {cache.raw_dir}")
        return parse(saved.read_text())
    key = os.environ.get("FRED_API_KEY", "").strip()
    if not key:
        raise NoKey("FRED: no key (FRED_API_KEY is not set)")
    query = urllib.parse.urlencode({"series_id": fred_id, "api_key": key, "file_type": "json"})
    try:
        request = urllib.request.Request(f"{URL}?{query}", headers={"User-Agent": USER_AGENT})
        with open_url(request, TIMEOUT) as reply:
            body = reply.read()
        if key.encode() in body:
            raise ValueError("the reply repeats the key")
        values = parse(body.decode("utf-8-sig"))
    except Exception as exc:  # whatever failed, its text must not carry the address
        why = f"{type(exc).__name__}: {exc}".replace(key, "***").replace(urllib.parse.quote_plus(key), "***")
        raise RuntimeError(f"FRED {fred_id}: {why}") from None  # no chained traceback with the address in it
    cache.put(name, body)
    return values

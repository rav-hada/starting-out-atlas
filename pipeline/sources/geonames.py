"""GeoNames cities15000 (CC BY 4.0, no key): where each city of "Can I buy?" is, to name the nearest ones a buyer can afford."""
from __future__ import annotations

import io
import zipfile
from pathlib import Path

from .archive import archive

SOURCE = {"id": "geonames", "name": "GeoNames, city coordinates (CC BY 4.0)", "url": "https://www.geonames.org/"}
URL = "https://download.geonames.org/export/dump/cities15000.zip"
ISO2 = {
    "USA": "US", "DEU": "DE", "CHE": "CH", "IND": "IN", "GBR": "GB", "NLD": "NL", "FRA": "FR", "IRL": "IE",
    "ESP": "ES", "PRT": "PT", "CAN": "CA", "AUT": "AT", "POL": "PL", "SWE": "SE", "ITA": "IT", "JPN": "JP",
}
# Names the price sources use -> GeoNames' own. Suburbs of Kolkata are not listed there apart from it.
NAMES = {("DEU", "Frankfurt"): "Frankfurt am Main", ("IND", "Bidhan Nagar"): "Kolkata", ("IND", "New Town Kolkata"): "Kolkata",
         ("IND", "Kalyan Dombivali"): "Kalyan", ("IND", "Vasai Virar"): "Virar", ("IND", "Mira Bhayander"): "Bhayandar",
         ("IND", "Pimpri Chinchwad"): "Pimpri", ("IND", "Greater Noida"): "Noida", ("GBR", "Brighton"): "Brighton",
         ("GBR", "Hull"): "Kingston upon Hull", ("IND", "Gurugram"): "Gurgaon", ("USA", "New York"): "New York City"}


def parse(data: bytes | Path, wanted: list[tuple[str, str]]) -> list[dict]:
    """The largest place of that name in the country. `wanted`: (iso3, city)."""
    with zipfile.ZipFile(data if isinstance(data, Path) else io.BytesIO(data)) as z:
        best: dict[tuple[str, str], tuple[int, float, float]] = {}
        for line in z.read(z.namelist()[0]).decode().splitlines():
            p = line.split("\t")
            size = int(p[14])
            for name in {p[1], p[2], *p[3].split(",")}:
                # The official name beats an alternative one, then the larger place wins.
                rank = (name in (p[1], p[2]), size)
                if rank > best.get((p[8], name), ((False, -1),))[0]:
                    best[p[8], name] = (rank, float(p[4]), float(p[5]))
    out = []
    for iso, city in wanted:
        hit = best.get((ISO2[iso], NAMES.get((iso, city), city)))
        if hit is None:
            raise ValueError(f"GeoNames: {city} ({iso}) not found")
        out.append({"iso3": iso, "city": city, "lat": round(hit[1], 2), "lon": round(hit[2], 2), "source_id": SOURCE["id"]})
    return out


def fetch(cache, wanted: list[tuple[str, str]]) -> list[dict]:
    return parse(archive(cache, URL, "geonames_cities15000.zip"), wanted)

"""US Census Bureau, American Community Survey (1-year), bulk table files: home values, rents, pay, property tax
and insurance for 30 big metro areas. No key (the API needs one, the files do not).

Routes tested (December 2026), AGENTS.md rule 6:
- ACS 1-year "table-based summary files" 2021 to 2025, and the 2019 prototype of the same format: work. The 2019
  values match the official sequence-based files (4 tables, 30 metros). 2020 was published as experimental, so skipped.
- HUD Fair Market Rents: huduser.gov answers scripts with a browser check; a programme estimate, not a series.
- FHFA metro house price index: an index without a dollar level, and 13 of the 30 appear only as divisions.

What the tables are (the Bureau's shells files):
- B25077 "Median Value (Dollars)": E001, the owner's own estimate of what an owned home is worth, not a sale price.
- B25031 "Median Gross Rent by Bedrooms": E005 is three bedrooms; rent with utilities, paid by all tenants, not the
  asking rent of a new lease.
- B24021 "Occupation by Median Earnings": E001 is all occupations; yearly pay before tax of people of 16 and over who
  work full-time all year. Not a figure for young people alone.
- B25103 "Median Real Estate Taxes Paid": E001 for all owned homes. It stops at $10,000: 10001 means "or more".
- B25141 "Homeowners Insurance Costs (Yearly)": NOT an amount. It counts homes in twelve cost bands, from "Less than
  $100" to "$4000 or more". The middle home among those with a mortgage (E003 to E014) is read from the bands,
  spread evenly inside its band.
Metro areas are matched by their CBSA code, which is the same in all these years. Their county make-up changed for
New York, Chicago, Houston, Washington, Atlanta, Pittsburgh and Nashville between 2019 and 2023.
Raw files stay in data/raw/, out of git.
"""
from __future__ import annotations

import re

from .archive import archive
from .newest import completed_years

SOURCE = {"id": "census_acs_homes", "name": "US Census Bureau, American Community Survey, 2019 to the newest year: "
          "home value (B25077), rent (B25031), pay (B24021), property tax (B25103) and insurance (B25141)",
          "url": "https://www.census.gov/programs-surveys/acs/data/summary-file.html",
          "publisher": "US Census Bureau",
          "license": "Open data, free for use and re-use by the public",
          "license_url": "https://www.census.gov/about/policies/open-gov.html",
          "datasets": ["B25077", "B25031", "B24021", "B25103", "B25141"]}
FIRST, SKIPPED = 2019, (2020,)  # no one-year estimates were published for 2020
FILES = "https://www2.census.gov/programs-surveys/acs/summary_file/"
TAX_TOP = 10_000  # B25103's top code: a median of TAX_TOP + 1 means "at least" this much
FLOORS = (0, 100, 300, 500, 800, 1000, 1500, 2000, 2500, 3000, 3500, 4000)  # B25141's bands; the last is open
# CBSA code -> (short city name, state of the principal city), biggest metro area first (ACS 2025 population)
METROS = {
    "35620": ("New York", "NY"), "31080": ("Los Angeles", "CA"), "16980": ("Chicago", "IL"),
    "19100": ("Dallas", "TX"), "26420": ("Houston", "TX"), "47900": ("Washington", "DC"),
    "37980": ("Philadelphia", "PA"), "33100": ("Miami", "FL"), "12060": ("Atlanta", "GA"), "14460": ("Boston", "MA"),
    "38060": ("Phoenix", "AZ"), "41860": ("San Francisco", "CA"), "40140": ("Riverside", "CA"),
    "19820": ("Detroit", "MI"), "42660": ("Seattle", "WA"), "33460": ("Minneapolis", "MN"),
    "41740": ("San Diego", "CA"), "45300": ("Tampa", "FL"), "19740": ("Denver", "CO"), "12580": ("Baltimore", "MD"),
    "16740": ("Charlotte", "NC"), "12420": ("Austin", "TX"), "36740": ("Orlando", "FL"),
    "41700": ("San Antonio", "TX"), "38900": ("Portland", "OR"), "40900": ("Sacramento", "CA"),
    "29820": ("Las Vegas", "NV"), "38300": ("Pittsburgh", "PA"), "34980": ("Nashville", "TN"),
    "39580": ("Raleigh", "NC"),
}
CODES = {city: code for code, (city, _) in METROS.items()}


def metros(ids) -> dict[str, str]:
    """{CBSA code: GEO_ID} for the metro area rows of a table (summary level 310, component 00)."""
    return {m[1]: g for g in ids if (m := re.fullmatch(r"310M\d00US(\d{5})", g))}


def table(text: str, name: str) -> dict[str, list[float]]:
    """{GEO_ID: [estimate 1, estimate 2, ...]}; every second column is a margin of error."""
    lines = text.splitlines()
    if not lines or not lines[0].startswith(f"GEO_ID|{name}_E001|{name}_M001"):
        raise ValueError(f"{name}: unexpected columns {lines[0][:60] if lines else ''!r}")
    return {p[0]: [float(x) if x else -1 for x in p[1::2]] for p in (ln.split("|") for ln in lines[1:])}


def pick(text: str, name: str, column: int, codes) -> dict[str, float]:
    """{CBSA code: estimate number `column` of table `name`}. A missing metro or a negative code raises."""
    data = table(text, name)
    ids, out = metros(data), {}
    for code in codes:
        value = data[ids[code]][column - 1] if code in ids else -1
        if value <= 0:
            raise ValueError(f"{name}: no value for the {METROS[code][0]} metro area ({code})")
        out[code] = value
    return out


def median_band(counts: list[float]) -> float:
    """The middle home's cost from counts per band."""
    half, below = sum(counts) / 2, 0.0
    for i, n in enumerate(counts):
        if below + n >= half:
            if i == len(FLOORS) - 1:
                raise ValueError("B25141: the middle home is in the open top band; no amount can be read")
            return FLOORS[i] + (half - below) / n * (FLOORS[i + 1] - FLOORS[i])
        below += n
    raise ValueError("B25141: empty bands")


def rows(taxes: str, values: str, insurance: str, cities: list[tuple[str, str]], year: int) -> list[dict]:
    unknown = [city for city, _ in cities if city not in CODES]
    if unknown:
        raise ValueError(f"Census: no metro area code for {', '.join(unknown)}")
    codes = [CODES[city] for city, _ in cities]
    tax, value = pick(taxes, "B25103", 1, codes), pick(values, "B25077", 1, codes)
    insured = table(insurance, "B25141")
    ids = metros(insured)
    out = []
    for (city, _), code in zip(cities, codes):
        paid = tax[code]
        if paid > TAX_TOP + 1:
            raise ValueError(f"B25103: {city} reads {paid:.0f}, above the table's top code")
        at_least, paid = int(paid > TAX_TOP), min(paid, TAX_TOP)
        if code not in ids:
            raise ValueError(f"B25141: no value for the {city} metro area ({code})")
        out.append({"iso3": "USA", "city": city, "date": str(year), "property_tax_year": round(paid),
                    "home_value": round(value[code]), "property_tax_share": round(100 * paid / value[code], 2),
                    "insurance_year": round(median_band(insured[ids[code]][2:14])),
                    "property_tax_at_least": at_least, "source_id": SOURCE["id"]})
    return out


def _text(cache, year: int, name: str) -> str:
    base = f"{FILES}{year}/" + ("prototype/" if year == 2019 else "table-based-SF/data/")
    return archive(cache, f"{base}1YRData/acsdt1y{year}-{name}.dat", f"acs{year}_{name}.dat").read_text("utf-8-sig")


def _each_year(cache, name: str, column: int) -> dict[int, dict[str, float]]:
    """{year: {metro: value}} for every year published since 2019; only the newest may still be missing."""
    out = completed_years(FIRST, lambda y: None if y in SKIPPED else pick(_text(cache, y, name.lower()), name, column, METROS))
    return {y: v for y, v in out.items() if v is not None}


def fetch_prices(cache) -> list[dict]:
    """[{'city','state','date': 'YYYY','value': median home value in USD}], all METROS, all years."""
    out = _each_year(cache, "B25077", 1)
    return [{"city": city, "state": state, "date": str(y), "value": round(out[y][code])}
            for code, (city, state) in METROS.items() for y in out]


def fetch_rents(cache) -> list[dict]:
    """Median gross rent of a three-bedroom home, USD a month, all METROS, all years."""
    out = _each_year(cache, "B25031", 5)
    return [{"iso3": "USA", "city": city, "date": str(y), "value": round(out[y][code]), "unit": "usd_per_month",
             "source_id": SOURCE["id"]} for code, (city, _) in METROS.items() for y in out]


def fetch_pay(cache) -> list[dict]:
    """Median yearly pay before tax of full-time, year-round workers, USD of that year, all METROS."""
    newest = max(_each_year(cache, "B25077", 1))
    out = {y: pick(_text(cache, y, "b24021"), "B24021", 1, METROS) for y in (FIRST, newest)}
    return [{"iso3": "USA", "city": city, "date": str(y), "value": round(out[y][code]), "unit": "usd_per_year",
             "source_id": SOURCE["id"]} for code, (city, _) in METROS.items() for y in out]


def fetch(cache, cities: list[tuple[str, str]]) -> list[dict]:
    """Property tax and insurance in the newest year for the given (city, state) pairs."""
    year = max(_each_year(cache, "B25077", 1))
    return rows(*(_text(cache, year, t) for t in ("b25103", "b25077", "b25141")), cities, year)

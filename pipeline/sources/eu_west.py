"""City home prices and rents in the Netherlands, France and Ireland, from the statistics offices and open registers.

Netherlands (Statistics Netherlands CBS, StatLine, CC BY 4.0):
- prices: table 83625NED, average sale price of existing owner-occupied homes, by municipality, a year. Whole homes.
- rents: table 85950NED, housing costs of households by municipality, a year: renters (all landlords), the median net
  housing cost (rent with service costs, after any housing benefit). The newest year is provisional.
France (Licence Ouverte 2.0):
- prices: Etalab "Statistiques DVF", built from the government's open register of property sales (Demandes de valeurs
  foncières), median price per m2 of flats sold, by commune, each month. Marseille is published only by arrondissement:
  its figure is the sales-weighted mean of the 16 arrondissement medians, so it is our estimate. The file starts five
  years back (the register's legal window), so there is no 2019 figure.
- rents: the ecology ministry's "Carte des loyers" 2025 (ANIL and the housing directorate DHUP), the modelled rent per m2,
  charges included, of a flat advertised in the commune. Paris and Lyon are published by arrondissement: their figure is
  the mean of arrondissement figures weighted by the adverts behind each, so it is our estimate.
Ireland (Central Statistics Office CSO, PxStat, CC BY 4.0):
- prices: table HPM07, median price paid by first-time buyers who will live in the home, rolling 12 months, all
  dwellings, by stamp-duty filing (Executions), by property-price region. Whole homes.
- rents: table RIQ02, the Residential Tenancies Board's average monthly rent of new tenancies, all bedrooms and types,
  by town or county, a quarter.

Routes tested (27 December 2026), AGENTS.md rule 6: CBS OData v3 works; CBS has no table of rent levels by
municipality other than 85950NED (its rent tables 83162NED, 84823NED are indices). data.gouv.fr API and its S3 files work.
The DVF commune file is 270 MB; it is read line by line. The OECD and Eurostat have no city prices for these countries.
CSO PxStat JSON-stat works; HPM09 is an index, not a price.
"""
from __future__ import annotations

import csv
import io
import json
from collections import defaultdict

SOURCES = {
    "cbs_prices": {"id": "cbs_prices", "name": "Statistics Netherlands (CBS), average sale price of existing homes by "
                   "municipality, table 83625NED (CC BY 4.0)", "url": "https://opendata.cbs.nl/statline/#/CBS/nl/dataset/83625NED"},
    "cbs_housing_costs": {"id": "cbs_housing_costs", "name": "Statistics Netherlands (CBS), housing costs of households "
                          "by municipality, table 85950NED (CC BY 4.0)", "url": "https://opendata.cbs.nl/statline/#/CBS/nl/dataset/85950NED"},
    "dvf_stats": {"id": "dvf_stats", "name": "Etalab, statistics from the French open register of property sales (DVF), "
                  "Licence Ouverte 2.0", "url": "https://www.data.gouv.fr/datasets/statistiques-dvf"},
    "carte_loyers": {"id": "carte_loyers", "name": "French ecology ministry, ANIL and DHUP, rent map 2025 (Carte des "
                     "loyers), Licence Ouverte 2.0", "url": "https://www.data.gouv.fr/datasets/carte-des-loyers-indicateurs-de-loyers-dannonce-par-commune-en-2025"},
    "cso_rppr": {"id": "cso_rppr", "name": "Central Statistics Office Ireland, median price paid by first-time buyers, "
                 "table HPM07 (CC BY 4.0)", "url": "https://data.cso.ie/table/HPM07"},
    "cso_rtb_rents": {"id": "cso_rtb_rents", "name": "Residential Tenancies Board and CSO Ireland, average monthly rent of "
                      "new tenancies, table RIQ02 (CC BY 4.0)", "url": "https://data.cso.ie/table/RIQ02"},
    "ecb_deposits_eu_west": {"id": "ecb_deposits_eu_west", "name": "European Central Bank, bank interest rates on "
                             "household term deposits, Netherlands, France, Ireland and Italy",
                             "url": "https://data.ecb.europa.eu/data/datasets/MIR"},
}
FIRST_YEAR = 2019

# ---- Netherlands ----

CBS = "https://opendata.cbs.nl/ODataApi/odata/{table}/TypedDataSet?$filter={filter}&$format=json"
NLD_CITIES = {"GM0363": ("Amsterdam", "NH"), "GM0599": ("Rotterdam", "ZH"), "GM0518": ("The Hague", "ZH"),
              "GM0344": ("Utrecht", "UT"), "GM0772": ("Eindhoven", "NB")}
RENTERS, ALL_HOUSEHOLDS = "A025404", "T001139"


def _regions() -> str:
    return "(" + "%20or%20".join(f"RegioS%20eq%20'{k}'" for k in NLD_CITIES) + ")"


def _cbs_rows(text: str) -> list[dict]:
    rows = json.loads(text)["value"]
    if not rows:
        raise ValueError("CBS: empty reply")
    return rows


def parse_cbs_prices(text: str) -> list[dict]:
    out = []
    for r in _cbs_rows(text):
        year = int(r["Perioden"][:4])
        if r["RegioS"].strip() in NLD_CITIES and year >= FIRST_YEAR and r["GemiddeldeVerkoopprijs_1"]:
            city, state = NLD_CITIES[r["RegioS"].strip()]
            out.append({"city": city, "state": state, "date": str(year), "value": float(r["GemiddeldeVerkoopprijs_1"])})
    if {r["city"] for r in out} != {c for c, _ in NLD_CITIES.values()}:
        raise ValueError("CBS 83625NED: a city is missing")
    return out


def nld_prices(cache) -> list[dict]:
    url = CBS.format(table="83625NED", filter=_regions())
    return parse_cbs_prices(cache.text(url, "cbs_83625NED_cities.json"))


def cbs_provisional(text: str) -> set[str]:
    """The years Statistics Netherlands still calls provisional ("Voorlopig") in a table's period list."""
    return {p["Key"][:4] for p in json.loads(text)["value"] if p["Status"] != "Definitief"}


def parse_cbs_rents(text: str, provisional: set[str] = frozenset()) -> list[dict]:
    out = []
    for r in _cbs_rows(text):
        code = r["RegioS"].strip()
        if code in NLD_CITIES and r["EigenaarHuurder"] == RENTERS and r["HuishoudensEnWoningkenmerken"] == ALL_HOUSEHOLDS \
                and r["NettoWoonlasten_7"]:
            year = r["Perioden"][:4]
            out.append({"city": NLD_CITIES[code][0], "date": year, "value": float(r["NettoWoonlasten_7"]),
                        "provisional": int(year in provisional)})
    if {r["city"] for r in out} != {c for c, _ in NLD_CITIES.values()}:
        raise ValueError("CBS 85950NED: a city is missing")
    return out


def nld_rents(cache) -> list[dict]:
    url = CBS.format(table="85950NED", filter=f"EigenaarHuurder%20eq%20'{RENTERS}'%20and%20HuishoudensEnWoningkenmerken"
                                               f"%20eq%20'{ALL_HOUSEHOLDS}'%20and%20{_regions()}")
    periods = cache.text("https://opendata.cbs.nl/ODataApi/odata/85950NED/Perioden?$format=json", "cbs_85950NED_periods.json")
    return parse_cbs_rents(cache.text(url, "cbs_85950NED_cities.json"), cbs_provisional(periods))


# ---- France ----

DVF_URL = "https://data-pipeline-open.s3.sbg.io.cloud.ovh.net/dvf/stats_dvf.csv"
LOYERS_URL = ("https://static.data.gouv.fr/resources/carte-des-loyers-indicateurs-de-loyers-dannonce-par-commune-en-2025/"
              "20251211-145010/pred-app-mef-dhup.csv")
LOYERS_PERIOD = "2025"
# city -> (department, the commune code, or the codes of its arrondissements)
FRA_CITIES = {
    "Paris": ("75", ("75056",), tuple(f"751{n:02d}" for n in range(1, 21))),
    "Lyon": ("69", ("69123",), tuple(f"6938{n}" for n in range(1, 10))),
    "Marseille": ("13", tuple(f"132{n:02d}" for n in range(1, 17)), tuple(f"132{n:02d}" for n in range(1, 17))),
    "Toulouse": ("31", ("31555",), ("31555",)),
    "Bordeaux": ("33", ("33063",), ("33063",)),
    "Lille": ("59", ("59350",), ("59350",)),
}


def parse_dvf(lines) -> list[dict]:
    """The newest month in which every city has sales: the median price per m2 of flats."""
    want = {code: city for city, (_, codes, _) in FRA_CITIES.items() for code in codes}
    got: dict[tuple[str, str], list[tuple[int, float]]] = defaultdict(list)
    reader = csv.reader(lines)
    head = next(reader)
    i = {k: head.index(k) for k in ("code_geo", "nb_ventes_appartement", "med_prix_m2_appartement", "annee_mois",
                                     "echelle_geo")}
    for row in reader:
        city = want.get(row[i["code_geo"]])
        if city and row[i["echelle_geo"]] == "commune" and row[i["med_prix_m2_appartement"]] and row[i["nb_ventes_appartement"]]:
            got[city, row[i["annee_mois"]]].append((int(row[i["nb_ventes_appartement"]]), float(row[i["med_prix_m2_appartement"]])))
    months = sorted({m for _, m in got})
    full = [m for m in months if all((c, m) in got for c in FRA_CITIES)]
    if not full:
        raise ValueError("DVF statistics: no month with every city")
    out = []
    for month in full[-24:]:  # two years, so the file keeps the trend as well as the newest month
        for city, (dep, codes, _) in FRA_CITIES.items():
            parts = got[city, month]
            sales = sum(n for n, _ in parts)
            value = sum(n * v for n, v in parts) / sales
            out.append({"city": city, "state": dep, "date": month, "value": round(value), "sales": sales,
                        "estimate": int(len(codes) > 1)})
    return out


def fra_prices(cache) -> list[dict]:
    path = cache.file(DVF_URL, "dvf_stats_communes.csv")
    with open(path, encoding="utf-8", newline="") as f:
        return parse_dvf(f)


def parse_loyers(data: bytes) -> list[dict]:
    rows = list(csv.DictReader(io.StringIO(data.decode("latin-1")), delimiter=";"))
    by_code = {r["INSEE_C"]: r for r in rows}
    out = []
    for city, (_, _, codes) in FRA_CITIES.items():
        parts = [by_code[c] for c in codes if c in by_code]
        if len(parts) != len(codes):
            raise ValueError(f"Carte des loyers: {city} is incomplete")
        weight = [max(1, int(p["nbobs_com"] or 0)) for p in parts]
        value = sum(w * float(p["loypredm2"].replace(",", ".")) for w, p in zip(weight, parts)) / sum(weight)
        out.append({"city": city, "date": LOYERS_PERIOD, "value": round(value, 2), "estimate": int(len(codes) > 1)})
    return out


def fra_rents(cache) -> list[dict]:
    return parse_loyers(cache.get(LOYERS_URL, "carte_loyers_2025_appartements.csv"))


# ---- Ireland ----

CSO = "https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset/{table}/JSON-stat/2.0/en"
# our name -> (CSO price region, RTB rent area, county code)
IRL_CITIES = {"Dublin": ("Dublin", "Dublin", "D"), "Cork": ("Cork City", "Cork City", "CO"),
              "Galway": ("Galway City", "Galway City", "G"), "Limerick": ("Limerick City", "Limerick City", "L")}
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November",
          "December"]


def _cube(text: str):
    """(dimension ids, {dimension: {label: position}}, value at a dict of labels)."""
    d = json.loads(text)
    ids, sizes, values = d["id"], d["size"], d["value"]
    labels = {}
    for k in ids:
        cat = d["dimension"][k]["category"]
        index = cat["index"]
        order = index if isinstance(index, list) else sorted(index, key=index.get)
        labels[k] = {cat["label"][code]: n for n, code in enumerate(order)}

    def at(want: dict[str, str]):
        pos = 0
        for k, size in zip(ids, sizes):
            pos = pos * size + labels[k][want[k]]
        return values[pos] if isinstance(values, list) else values.get(str(pos))
    return ids, labels, at


def parse_rppr(text: str) -> list[dict]:
    ids, labels, at = _cube(text)
    stat, month, status, event, region, buyer = ids
    out = []
    for name, (where, _, county) in IRL_CITIES.items():
        for label in labels[month]:
            year, mon = label.split(" ")
            if int(year) < FIRST_YEAR:
                continue
            v = at({stat: "Moving 12 Month Median Sale Price", month: label, status: "All Dwelling Statuses",
                    event: "Executions", region: where, buyer: "Household Buyer - First-Time Buyer Owner-Occupier"})
            if v:
                out.append({"city": name, "state": county, "date": f"{year}-{MONTHS.index(mon) + 1:02d}", "value": float(v)})
    if {r["city"] for r in out} != set(IRL_CITIES):
        raise ValueError("CSO HPM07: a city is missing")
    return out


def irl_prices(cache) -> list[dict]:
    return parse_rppr(cache.text(CSO.format(table="HPM07"), "cso_hpm07.json"))


def parse_rtb(text: str) -> list[dict]:
    ids, labels, at = _cube(text)
    stat, quarter, beds, kind, where = ids
    out = []
    for name, (_, area, _) in IRL_CITIES.items():
        for label in labels[quarter]:
            if int(label[:4]) < FIRST_YEAR:
                continue
            v = at({stat: "RTB Average Monthly Rent Report", quarter: label, beds: "All bedrooms",
                    kind: "All property types", where: area})
            if v:
                out.append({"city": name, "date": f"{label[:4]}-Q{label[-1]}", "value": round(float(v), 2)})
    if {r["city"] for r in out} != set(IRL_CITIES):
        raise ValueError("CSO RIQ02: a city is missing")
    return out


def irl_rents(cache) -> list[dict]:
    return parse_rtb(cache.text(CSO.format(table="RIQ02"), "cso_riq02.json"))


# ---- What savings earn: the average new term deposit of households ----

ECB_DEPOSIT = ("https://data-api.ecb.europa.eu/service/data/MIR/M.{cc}.B.L22.A.R.A.2250.EUR.N"
               "?format=csvdata&lastNObservations=1")
DEPOSIT_AREAS = {"NLD": "NL", "FRA": "FR", "IRL": "IE", "ITA": "IT"}


def parse_deposit(text: str, iso: str) -> dict:
    rows = [r for r in csv.DictReader(io.StringIO(text)) if r.get("OBS_VALUE")]
    if not rows or rows[-1]["KEY"] != f"MIR.M.{DEPOSIT_AREAS[iso]}.B.L22.A.R.A.2250.EUR.N":
        raise ValueError(f"ECB MIR deposits: no figure for {iso}")
    last = rows[-1]
    return {"iso3": iso, "kind": "savings_account", "rate_pct": round(float(last["OBS_VALUE"]), 2),
            "period": last["TIME_PERIOD"], "label": "new term deposits of households, average",
            "source_id": "ecb_deposits_eu_west"}


def deposits(cache) -> list[dict]:
    return [parse_deposit(cache.text(ECB_DEPOSIT.format(cc=cc), f"ecb_mir_deposits_{cc}.csv"), iso)
            for iso, cc in DEPOSIT_AREAS.items()]

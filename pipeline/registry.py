"""Two lookup files for anyone who wants to check a figure, built from the finished public files and clean tables.

Public files:
  public/data/sources.json   every source: publisher, exact datasets, licence, newest period, where it is used
  public/data/glossary.json  every measure per country and every city: meaning, source, dataset, newest period

Licences are read by hand from each publisher's own page into data/manual/source_licences.json; no feed exists for them.
A source shown on the site without an entry there stops the build.
"""
from __future__ import annotations

import json
import re

from .config import MANUAL, PUBLIC
from .home import SOURCES as HOME_SOURCES

USE = ("Text, charts and this compiled data: free for learning and other non-commercial use with credit. Commercial use needs prior "
       "written approval. Each source keeps its own terms, given in 'licence'.")
STEP_FILES = ("getting-a-job", "getting-a-real-job", "getting-paid", "getting-a-life")
# Pay figures divide by a second series; its source is the one behind that series for the same country.
DIVIDED_BY = {"real_pay_index_2019": ("cpi_index_2019",), "housing_squeeze_index_2019": ("house_price_index_2019",),
              "rent_squeeze_index_2019": ("rent_index_2019",), "payment_index_2019": ("house_price_index_2019",),
              "payment_squeeze_index_2019": ("house_price_index_2019", "nominal_pay_index_2019")}

# Measures of the home tool: id, unit, meaning, and where the country file holds them.
HOME_MEASURES = {
    "home_loan_rate": ("percent_a_year", "Average interest rate on a new home loan, percent a year. The kind of loan differs by country."),
    "take_home_pay": ("local_currency_per_year", "What is left of a single person's yearly pay after income tax and social contributions."),
    "typical_pay": ("local_currency_per_month", "Typical pay of young adults a month before tax (the age band differs by country), "
                    "shown until the reader types their own."),
    "savings_fund_return": ("percent_a_year", "Long-run yearly return assumed for money put in a share fund, before tax and costs."),
    "savings_account_rate": ("percent_a_year", "Current yearly rate on a savings account, before tax."),
}


def _load(name: str, public_dir=PUBLIC) -> dict:
    return json.loads((public_dir / f"{name}.json").read_text())


def _parts(datasets) -> list[str]:
    """Table ids without the survey code in brackets; a figure made from two tables names both."""
    out = []
    for d in datasets:
        for part in re.split(r"\s+/\s+|;\s*", re.sub(r"\s*\(B[AX]:\d+\)", "", d)):
            if part.strip() and part.strip() not in out:
                out.append(part.strip())
    return out


# Tables that only ever appear beside another one, so no row says alone whose they are.
OWNERS = {"POP_XWAP_SEX_AGE_NB_A": "ilostat", "Detailed tabulation III-3": "estat_japan", "I-5": "estat_japan"}


def _owners(docs: dict) -> dict[str, str]:
    """{table id: its source}. A ratio lists the tables of both its sources, so the owner is read from the rows made from
    one table of one source."""
    found = dict(OWNERS)
    for name in STEP_FILES:
        for row in docs[name]["comparison"]:
            tables = _parts(row["datasets"])
            if len(tables) == 1 and len(row["source_ids"]) == 1:
                found[tables[0]] = row["source_ids"][0]
    return found


def _owned(sid: str, datasets, owners: dict) -> list[str]:
    return [d for d in _parts(datasets) if sid == ("bis_rpp" if d.startswith("BIS ") else owners.get(d, sid))]


def _step_metrics(name: str, doc: dict, owners: dict) -> list[dict]:
    meaning = {m["id"]: m for m in doc["measures"]}
    source = {(r["measure"], r["country"]): r["source_ids"] for r in doc["comparison"]}
    out: dict[str, dict] = {}
    for row in doc["comparison"]:
        behind = [i for other in DIVIDED_BY.get(row["measure"], ()) for i in source.get((other, row["country"]), [])]
        ids = list(dict.fromkeys(row["source_ids"] + behind))
        m = meaning[row["measure"]]
        metric = out.setdefault(row["measure"], {"id": row["measure"], "file": f"{name}.json", "unit": m["unit"],
                                                 "definition": m["definition"], "countries": []})
        metric["countries"].append({
            "iso3": row["country"], "source_ids": ids, "datasets": _parts(row["datasets"]),
            "latest": str(max(p["year"] for p in row["points"])), "estimate": row["estimate"],
            "comparable": row["comparable"], "national_definition": row.get("national_definition") or None})
    for s in doc["series"]:
        if s["id"] in out and s["country"] in {c["iso3"] for c in out[s["id"]]["countries"]}:
            continue
        datasets = next(x["datasets"] for x in doc["meta"]["sources"] if x["id"] == s["source_id"])
        metric = out.setdefault(s["id"], {"id": s["id"], "file": f"{name}.json", "unit": s["unit"], "definition": s["label"],
                                          "countries": []})
        metric["countries"].append({"iso3": s["country"], "source_ids": [s["source_id"]], "datasets": _owned(s["source_id"], datasets, owners),
                                    "latest": str(max(p["year"] for p in s["points"])), "estimate": s["estimate"],
                                    "national_definition": s["label"]})
    return list(out.values())


# One Census survey gives four kinds of figure; each names its own tables.
CITY_TABLES = {("census_acs_homes", "price"): ["B25077"], ("census_acs_homes", "rent"): ["B25031"],
               ("census_acs_homes", "pay"): ["B24021"], ("census_acs_homes", "costs"): ["B25103", "B25077", "B25141"]}


def _use(ids, datasets: dict, latest, **more) -> dict:
    ids = list(dict.fromkeys(ids))
    return {"source_ids": ids, "datasets": [d for i in ids for d in datasets[i]], "latest": latest, **more}


def _home_metrics(home: dict, datasets: dict) -> list[dict]:
    rows: dict[str, list] = {k: [] for k in HOME_MEASURES}
    for c in home["countries"]:
        rate, pay = c.get("rate"), c["typical_pay"]
        if rate:  # Japan: no loan rate may be shown
            rows["home_loan_rate"].append({"iso3": c["iso3"], **_use([rate["source_id"]], datasets, rate["period"]),
                                           "national_definition": rate["product"]})
        parts = c["tax_bands"] or c["take_home"]
        rows["take_home_pay"].append({"iso3": c["iso3"], **_use([p["source_id"] for p in parts], datasets,
                                                               max(p["period_label"] for p in parts))})
        rows["typical_pay"].append({"iso3": c["iso3"], **_use([pay["source_id"]], datasets, pay["period_label"]),
                                    "national_definition": pay["who"]})
        for r in c["savings_returns"]:
            key = "savings_fund_return" if r["kind"] == "fund" else "savings_account_rate"
            rows[key].append({"iso3": c["iso3"], **_use([r["source_id"]], datasets, r["period_label"]),
                              "national_definition": r["label"]})
    return [{"id": k, "file": "home-affordability.json", "unit": unit, "definition": text, "countries": rows[k]}
            for k, (unit, text) in HOME_MEASURES.items()]


def _cities(home: dict, datasets: dict) -> list[dict]:
    out = []
    for c in home["countries"]:
        for x in c["cities"]:
            city = {"iso3": c["iso3"], "name": x["name"], "region": x["region"]}
            if "value" in x:
                city["price"] = _use([x["source_id"]], datasets, x["period"], estimate=x.get("estimate", False))
            for part in ("rent", "pay", "costs"):
                if part in x:
                    city[part] = _use([x[part]["source_id"]], datasets, x[part]["period_label"])
            for part in ("price", "rent", "pay", "costs"):
                if tables := CITY_TABLES.get((city.get(part, {}).get("source_ids", [None])[0], part)):
                    city[part]["datasets"] = tables
            out.append(city)
    return out


def _latest(docs: dict) -> dict[str, str]:
    """{source id: newest period shown}; years and months sort as text."""
    seen: dict[str, str] = {}

    def add(sid, when):
        if when and str(when) > seen.get(sid, ""):
            seen[sid] = str(when)
    for name in STEP_FILES:
        for row in docs[name]["comparison"]:
            for sid in row["source_ids"]:
                add(sid, max(p["year"] for p in row["points"]))
        for s in docs[name]["series"]:
            add(s["source_id"], max(p["year"] for p in s["points"]))
    for c in docs["home-affordability"]["countries"]:
        if c.get("rate"):
            add(c["rate"]["source_id"], c["rate"]["period"])
        for x in [c["typical_pay"], *c["tax_bands"], *c["take_home"], *c["savings_returns"]]:
            add(x["source_id"], x["period_label"])
        for x in c["cities"]:
            add(x.get("source_id"), x.get("period"))
            for part in ("rent", "pay", "costs"):
                if part in x:
                    add(x[part]["source_id"], x[part]["period_label"])
    for c in docs["price-checks"]["countries"]:
        iso = c["iso3"].lower()
        add(f"imf_{iso}", c["imf_date"])
        add(f"pay_{iso}", c["pay_check"]["to_year"])
    return seen


def make(public_dir, built: str) -> dict[str, dict]:
    """{'sources': ..., 'glossary': ...} from the other public files."""
    docs = {n: _load(n, public_dir) for n in (*STEP_FILES, "home-affordability", "price-checks")}
    terms = json.loads((MANUAL / "source_licences.json").read_text())["sources"]
    own = {s["id"]: s.get("datasets", []) for s in HOME_SOURCES}
    owners = _owners(docs)
    found: dict[str, dict] = {}
    for name, doc in docs.items():
        for s in doc["meta"]["sources"]:
            f = found.setdefault(s["id"], {"id": s["id"], "name": s["name"], "url": s["url"], "datasets": [], "used_in": []})
            f["datasets"] += [d for d in _owned(s["id"], s.get("datasets", []), owners) if d not in f["datasets"]]
            f["used_in"].append(f"{name}.json")
    unread = sorted(set(found) - set(terms))
    if unread:
        raise ValueError(f"no licence read for {', '.join(unread)}: add them to data/manual/source_licences.json")
    latest = _latest(docs)
    entries = []
    for sid, f in found.items():
        t = terms[sid]
        entries.append({**f, "datasets": f["datasets"] or own.get(sid) or t["datasets"],
                        **{k: t[k] for k in ("publisher", "licence", "licence_url", "status")},
                        "note": t.get("note") or None, "latest_period": latest.get(sid)})
    datasets = {e["id"]: e["datasets"] for e in entries}
    metrics = [m for n in STEP_FILES for m in _step_metrics(n, docs[n], owners)] + _home_metrics(docs["home-affordability"], datasets)
    cities = _cities(docs["home-affordability"], datasets)
    named = {i for m in metrics for c in m["countries"] for i in c["source_ids"]}
    named |= {i for c in cities for p in ("price", "rent", "pay", "costs") if p in c for i in c[p]["source_ids"]}
    meta = {"built": built, "use": USE}
    return {"sources": {"meta": {**meta, "sources": entries}},
            "glossary": {"meta": {**meta, "sources": [e for e in entries if e["id"] in named]}, "metrics": metrics, "cities": cities}}

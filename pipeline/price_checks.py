"""How each country makes its inflation figure, and whether a second official count of pay agrees with ours.

The tables are read by hand from the linked pages into data/manual/price_checks.json: no office publishes them as data.
A second count matters because two official pay figures for one country can differ by several percent: Germany's own real pay
index was 0.5% below 2019 in 2025 while the OECD wage used on the site, set against the same prices, is 2.9% above.

  inflation_methods.csv   who makes the figure, how owning a home is treated, the IMF's mark, one dated problem if found
  inflation_counts.csv    what that figure counts and leaves out, one row a fact, with the office's own sentence and page
  pay_checks.csv          pay after inflation from another official count, 2019 = 100 (India: 2017-18 to 2023-24)

A second count an office serves as data (pipeline/sources/pay_second.py, the OECD's yearly pay, Eurostat's quarterly
index for Sweden) replaces the typed row and runs to its own newest period, `through`, against the prices of the same
period. The typed rows stay for the others and are what a failed reply falls back to on a first build.

Public file: public/data/price-checks.json (schema: schemas/price-checks.schema.json).
"""
from __future__ import annotations

import json
import sys

from .adapters.steps import take
from .config import CLEAN, COUNTRIES, MANUAL
from .fallback import last_good_tables
from .windows import same_quarters
from .harmonise.periods import Line, ratio, ratio_since
from .harmonise.step3_paid import _cpi_lines
from .metric import metric
from .sources import eurostat_lci, oecd_wages, pay_second

TABLES = ("inflation_methods", "inflation_counts", "pay_checks")


# The all-ages yearly pay of the OECD is the second count where the Eurostat index is the first.
OECD_SECOND = ("FRA", "ITA", "IRL", "AUT", "NLD", "ESP", "PRT", "POL", "DEU")


def _second(cache, iso: str) -> tuple[Line, str, str, str]:
    """(line of money or index, who, source name, url) of one country's second count."""
    if iso in OECD_SECOND:
        wages = {y: v for (c, y), (v, _) in take(cache, "oecd_wages").items() if c == iso}
        return (Line(annual=wages), "Yearly pay per full-time job", "OECD, average annual wages",
                oecd_wages.SOURCE["url"])
    if iso == "SWE":
        index, _, early = take(cache, "lci")
        return (Line(index["SWE"], provisional=early.get("SWE", ())), "Hourly pay in industry and services",
                eurostat_lci.SOURCE["name"], eurostat_lci.SOURCE["url"])
    source = pay_second.SOURCES[iso]
    return Line(pay_second.fetch(cache, iso)), source["who"], source["name"], source["url"]


def _live(cache, rows: list[dict]) -> list[dict]:
    """The typed rows, each replaced by the newest figure of the office's own data where there is such a route."""
    prices = _cpi_lines(*(take(cache, i) for i in ("cpi_monthly", "at_cpi", "pl_cpi", "us_cpi_monthly", "in_cpi")))
    out = []
    for typed in rows:
        iso = typed["iso3"]
        if iso not in (*OECD_SECOND, "SWE", *pay_second.SOURCES):
            out.append(typed)
            continue
        try:
            line, who, source, url = _second(cache, iso)
            after = iso in pay_second.AFTER_INFLATION
            values = line.index() if after else ratio(line, prices[iso][0])
            year = max(values)
            real, through = values[year]
            since = line.since(year) if after else ratio_since(line, prices[iso][0], year)
            value_to = line.between(since, through) if since else line.at(through) if "-Q" in through else line.cal[year]
            value_from = line.between(*same_quarters(since, through, 2019)) if since else line.cal[2019]
            out.append({"iso3": iso, "who": who, "source": source, "url": url, "from": "2019", "to": str(year),
                        "value_from": round(value_from, 2), "value_to": round(value_to, 2), "after_inflation": int(after),
                        "real_pay_index": round(real, 2), "through": through, "since": since,
                        "provisional": int(line.early(year, through, since))})
        except Exception as exc:  # a failed source never stops the build
            print(f"warning: pay_checks {iso}: {exc}; kept the last good row", file=sys.stderr)
            saved = last_good_tables(CLEAN, ["pay_checks"]).get("pay_checks", [])
            out.append(next((r for r in saved if r["iso3"] == iso and r.get("through")), typed))
    return out


def clean_tables(cpi: list[dict], cache=None) -> dict[str, list[dict]]:
    """`cpi` is the comparable pay table; pay that is not yet after inflation is divided by the price index on the site."""
    raw = json.loads((MANUAL / "price_checks.json").read_text())
    prices = {(r["iso3"], str(r["year"])): float(r["value"]) for r in cpi if r["measure"] == "cpi_index_2019"}
    pay = []
    for r in raw["pay_checks"]:
        index = 100 * r["value_to"] / r["value_from"]
        if not r["after_inflation"]:
            index = 100 * index / prices[(r["iso3"], r["to"])]
        pay.append({"iso3": r["iso3"], "who": r["who"], "source": r["source"], "url": r["url"], "from": r["from"], "to": r["to"],
                    "value_from": r["value_from"], "value_to": r["value_to"],
                    "after_inflation": int(r["after_inflation"]), "real_pay_index": round(index, 2),
                    "through": r["to"], "since": "", "provisional": 0})
    if cache is not None:
        pay = _live(cache, pay)
    return {"inflation_methods": raw["methods"], "inflation_counts": raw["counts"], "pay_checks": pay}


def make(t: dict[str, list[dict]], built: str) -> dict:
    checks = {r["iso3"]: r for r in t["pay_checks"]}
    sources = [{"id": f"cpi_{m['iso3'].lower()}", "name": f"{m['office']}, how inflation is made", "url": m["office_url"]} for m in t["inflation_methods"]]
    sources += [{"id": f"imf_{m['iso3'].lower()}", "name": f"IMF report on {COUNTRIES[m['iso3']]}, page {m['imf_page']}: mark for price figures",
                 "url": m["imf_url"]} for m in t["inflation_methods"]]
    sources += [{"id": f"note_{m['iso3'].lower()}", "name": f"{COUNTRIES[m['iso3']]}: {m['note']}", "url": m["note_url"]}
                for m in t["inflation_methods"] if m["note_url"] and m["note_url"] not in (m["imf_url"], m["office_url"])]
    sources += [{"id": f"pay_{r['iso3'].lower()}", "name": r["source"], "url": r["url"]} for r in t["pay_checks"]]
    facts = lambda iso, side: [
        {
            **{k: r[k] or None for k in ("label", "topics", "means", "quote", "url")},
            **({"partial": True} if "nothing on the rest" in (r.get("means") or "") else {}),
        }
        for r in t["inflation_counts"] if (r["iso3"], r["side"]) == (iso, side)
    ]
    return {"meta": {"built": built, "sources": sources}, "countries": [{
        "iso3": m["iso3"], "name": COUNTRIES[m["iso3"]], "office": m["office"], "office_url": m["office_url"],
        "own_home": m["own_home"], "imf_mark": m["imf_mark"], "imf_date": m["imf_date"], "imf_page": int(m["imf_page"]),
        "imf_url": m["imf_url"], "counts": facts(m["iso3"], "counts"), "leaves_out": facts(m["iso3"], "leaves_out"),
        "note": m["note"] or None, "note_url": m["note_url"] or None,
        "pay_check": {"who": (c := checks[m["iso3"]])["who"], "source": c["source"], "url": c["url"], "from_year": c["from"], "to_year": c["to"],
                      "real_pay_index": float(c["real_pay_index"]), "through": c["through"],
                      **({"since": c["since"]} if c.get("since") else {}),
                      **({"names_pay": True} if "pay" in c["who"].lower() else {}),
                      "metric": metric(unit="index_2019", through=c["through"], since=c.get("since") or "", estimate=False,
                                       provisional=str(c.get("provisional")) == "1")},
    } for m in t["inflation_methods"]]}

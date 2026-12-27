"""Brazil IPCA residential rent (IBGE SIDRA, no key).

Table 1419 covers 2019; table 7060 covers January 2020 onward. Both publish the monthly change
for item 2101001.Aluguel residencial (classification 315, code 7448). The monthly changes are
chained into an index and averaged to years.
"""
from __future__ import annotations

import json

SOURCE = {"id": "ibge_ipca", "name": "IBGE, IPCA residential rent",
          "url": "https://sidra.ibge.gov.br/tabela/7060"}
URL_2019 = ("https://apisidra.ibge.gov.br/values/t/1419/n1/all/v/63/p/201901-201912/"
            "c315/7448?formato=json")
URL_LATER = ("https://apisidra.ibge.gov.br/values/t/7060/n1/all/v/63/p/202001-203012/"
             "c315/7448?formato=json")


def parse(text: str) -> list[tuple[str, float]]:
    """[('YYYY-MM', monthly percent change)], oldest first."""
    rows = json.loads(text)
    out = []
    for r in rows[1:]:
        period = r.get("D3C") or ""
        value = r.get("V")
        if len(period) == 6 and value not in (None, "", "..", "..."):
            out.append((f"{period[:4]}-{period[4:]}", float(value)))
    if not out:
        raise ValueError("IBGE IPCA: no residential-rent rows; the table layout changed")
    return sorted(out)


def chain(changes: list[tuple[str, float]], base: float = 100.0) -> dict[str, float]:
    """Index level after each month's change. The level before the first month is `base`.

    The months must run without a gap: a month that drops out would leave its price change out of every later level."""
    months = [int(p[:4]) * 12 + int(p[5:]) for p, _ in changes]
    for (period, _), before, month in zip(changes[1:], months, months[1:]):
        if month != before + 1:
            raise ValueError(f"IBGE IPCA: residential rent has a gap or a repeat before {period}")
    level = base
    out = {}
    for period, pct in changes:
        level *= 1 + pct / 100
        out[period] = level
    return out


def annual_means(levels: dict[str, float]) -> dict[int, float]:
    months: dict[int, list[float]] = {}
    for period, value in levels.items():
        months.setdefault(int(period[:4]), []).append(value)
    return {y: sum(v) / 12 for y, v in months.items() if len(v) == 12}


def fetch(cache) -> dict[int, float]:
    changes = parse(cache.text(URL_2019, "ibge_ipca_rent_2019.json"))
    changes += parse(cache.text(URL_LATER, "ibge_ipca_rent_later.json"))
    return annual_means(chain(changes))


def fetch_monthly(cache) -> dict[str, float]:
    changes = parse(cache.text(URL_2019, "ibge_ipca_rent_2019.json"))
    changes += parse(cache.text(URL_LATER, "ibge_ipca_rent_later.json"))
    return chain(changes)

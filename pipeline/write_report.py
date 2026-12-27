"""Write docs/project-overview-report.html from the real Step 1 and Step 3 data.

Every figure in the report is read from the files in public/data/. Run after the pipeline:
  python3 pipeline/write_report.py
"""
from __future__ import annotations

import csv
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if __package__ in (None, ""):  # run as a script: make `pipeline` importable
    sys.path.insert(0, str(ROOT))
from pipeline.config import write_text  # noqa: E402
from pipeline.steps import source_registry  # noqa: E402

DATA = ROOT / "public" / "data" / "getting-a-job.json"
PAID = ROOT / "public" / "data" / "getting-paid.json"
OUT = ROOT / "docs" / "project-overview-report.html"
ORDER = ["USA", "CAN", "CHN", "DEU", "JPN", "IND", "GBR", "FRA", "ITA", "BRA", "CHE",
         "IRL", "AUT", "NLD", "ESP", "PRT", "SWE", "POL"]
WALL_GAP = 10
TOKENS = json.loads((ROOT / "design.tokens.json").read_text())
COLOR, FONT = TOKENS["color"], TOKENS["font"]
INK, MUTED, RULE, CANVAS, ACCENT = (COLOR[k] for k in ("text", "muted", "line", "canvas", "accent"))
BETTER, WORSE = "#2B4BF2", "#C9361A"  # data colours: the direction of a change

SOURCES = {
    "USA": "ILOSTAT, Current Population Survey BA:453",
    "CAN": "ILOSTAT, Labour Force Survey BA:147; long-term from Statistics Canada 14-10-0342-01",
    "CHN": "ILO modelled estimate UNE_2UNE; no national survey on ILO terms",
    "DEU": "ILOSTAT, EU Labour Force Survey BA:2242",
    "JPN": "ILOSTAT BA:259 to 2017; Statistics Bureau detailed tables from 2018; 25-34 from ILOSTAT BA:259",
    "IND": "ILOSTAT, Periodic Labour Force Survey BA:14121",
    "GBR": "Office for National Statistics, Labour Force Survey (tables A05, UNEM01 and NEET)",
    "FRA": "ILOSTAT, Employment Survey BA:148",
    "ITA": "ILOSTAT, labour force survey BA:2238",
    "BRA": "ILOSTAT, PNAD Continua BX:6355",
    "CHE": "ILOSTAT, Swiss Labour Force Survey BA:253",
    "IRL": "ILOSTAT, Irish Labour Force Survey BA:772",
    "AUT": "ILOSTAT, Austrian Microcensus Labour Force Survey BA:103",
    "NLD": "ILOSTAT, Dutch Labour Force Survey BA:2236",
    "ESP": "ILOSTAT, Economically Active Population Survey BA:2244",
    "PRT": "ILOSTAT, Portuguese Labour Force Survey BA:2252",
    "SWE": "ILOSTAT, Swedish Labour Force Survey BA:2519",
    "POL": "ILOSTAT, Polish Labour Force Survey BA:432",
}
CAVEATS = {
    "USA": "Survey starts at age 16. Breaks in 2020 and 2025.",
    "CAN": "Long-term count uses Statistics Canada, because the ILO band stops at 24 months.",
    "CHN": "Modelled, not comparable. No 25-34 looking-for-work series.",
    "DEU": "Survey breaks include 2020, 2021 and 2024.",
    "JPN": "ILO search window from 2018. Before that, looking during the survey week only.",
    "IND": "No comparable year-long duration series. Break in 2025.",
    "GBR": "ONS warns that estimates from 2023 are less reliable.",
    "FRA": "Survey breaks include 2021 and 2024.",
    "ITA": "Survey break in 2021.",
    "BRA": "Survey break in 2012.",
    "CHE": "Survey breaks in 2010 and 2021.",
    "IRL": "Survey breaks include 2021 and 2024.",
    "AUT": "Survey break in 2021.",
    "NLD": "Survey break in 2021.",
    "ESP": "Survey break in 2021.",
    "PRT": "Survey break in 2021.",
    "SWE": "Survey breaks include 2021.",
    "POL": "Survey breaks in 2019, the base year, and 2021.",
}


def series(doc, measure, iso):
    return next((s for s in doc["comparison"] if s["measure"] == measure and s["country"] == iso), None)


def index_of(s):
    if not s:
        return None
    by = {p["year"]: p["value"] for p in s["points"]}
    if 2019 not in by or not by[2019]:
        return None
    latest = max(by)
    if latest <= 2019:
        return None
    return latest, by[latest], by[2019], 100 * by[latest] / by[2019]


def kind(youth, early):
    if youth is None or early is None:
        return "missing"
    if youth < 100:
        return "improved"
    if youth - early >= WALL_GAP:
        return "wall"
    return "broad"


def fmt_people(n):
    if n >= 1_000_000:
        return f"{n / 1_000_000:.2f} million".replace(".00", "")
    if n >= 10_000:
        return f"{round(n / 1000):,} thousand"
    return f"{round(n):,}"


def chart(rows):
    width, left, row_h, top = 920, 150, 36, 28
    height = top + row_h * len(rows) + 28
    max_idx = max(160, max((r["youth"] or 0) for r in rows), max((r["early"] or 0) for r in rows))
    scale = 680 / max_idx
    parts = [
        f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="Looking for work per 1,000 of each age, 2019 = 100, ages 15-24 and 25-34">',
        f'<line x1="{left + 100 * scale:.1f}" y1="12" x2="{left + 100 * scale:.1f}" y2="{height - 16}" stroke="{INK}" stroke-width="1"/>',
        f'<text x="{left + 100 * scale:.1f}" y="{height - 4}" text-anchor="middle" font-size="11" fill="{MUTED}">2019 = 100</text>',
    ]
    for i, r in enumerate(rows):
        y = top + i * row_h
        parts.append(f'<text x="0" y="{y + 16}" font-size="13" fill="{INK}">{html.escape(r["name"])}</text>')
        if r["youth"] is None:
            parts.append(f'<text x="{left}" y="{y + 16}" font-size="12" fill="{MUTED}">no comparable data</text>')
            continue
        parts.append(
            f'<rect x="{left}" y="{y + 4}" width="{r["youth"] * scale:.1f}" height="10" fill="{ACCENT}"/>'
        )
        label_y = y + 28
        if r["early"] is None:
            parts.append(f'<text x="{left}" y="{label_y}" font-size="12" fill="{MUTED}">25-34: no comparable data</text>')
        else:
            parts.append(
                f'<rect x="{left}" y="{y + 18}" width="{r["early"] * scale:.1f}" height="10" fill="{MUTED}"/>'
            )
            parts.append(
                f'<text x="{left + max(r["youth"], r["early"]) * scale + 8:.1f}" y="{y + 20}" font-size="11" fill="{MUTED}">'
                f'{r["youth"]:.0f} / {r["early"]:.0f}</text>'
            )
    parts.append("</svg>")
    return "\n".join(parts)


def _latest(s):
    if not s:
        return None, None
    p = max(s["points"], key=lambda x: x["year"])
    return p["year"], p["value"]


def paid_chart(rows):
    """Real pay, 2019 = 100: a bar from the 2019 line to each economy's latest value."""
    width, left, right, row_h, top = 920, 150, 860, 30, 12
    height = top + row_h * len(rows) + 24
    vals = [r["real"] for r in rows if r["real"] is not None]
    lo, hi = min(90, min(vals) - 5), max(110, max(vals) + 5)
    x = lambda v: left + (v - lo) / (hi - lo) * (right - left)  # noqa: E731
    parts = [f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="Real pay, 2019 = 100, {len(ORDER)} economies">',
             f'<line x1="{x(100):.1f}" y1="4" x2="{x(100):.1f}" y2="{height - 16}" stroke="{INK}" stroke-width="1"/>',
             f'<text x="{x(100):.1f}" y="{height - 4}" text-anchor="middle" font-size="11" fill="{MUTED}">2019 = 100</text>']
    for i, r in enumerate(rows):
        y = top + i * row_h
        parts.append(f'<text x="0" y="{y + 14}" font-size="13" fill="{INK}">{html.escape(r["name"])}</text>')
        if r["real"] is None:
            parts.append(f'<text x="{left}" y="{y + 14}" font-size="12" fill="{MUTED}">no comparable data</text>')
            continue
        a, b = sorted((x(100), x(r["real"])))
        colour = BETTER if r["real"] > 101 else WORSE if r["real"] < 99 else MUTED
        opacity = 1 if r["age"] == "25-34" else 0.5
        parts.append(f'<rect x="{a:.1f}" y="{y + 4}" width="{max(b - a, 1):.1f}" height="12" fill="{colour}" '
                     f'fill-opacity="{opacity}"/>')
        parts.append(f'<text x="{b + 6:.1f}" y="{y + 14}" font-size="11" fill="{MUTED}">{r["real"]:.1f}</text>')
    parts.append("</svg>")
    return "\n".join(parts)


def paid_section():
    doc = json.loads(PAID.read_text())
    names = {c["iso3"]: c["name"] for c in doc["countries"]}
    rows, table = [], []
    for iso in ORDER:
        pay = series(doc, "nominal_pay_index_2019", iso)
        year, real = _latest(series(doc, "real_pay_index_2019", iso))
        _, homes = _latest(series(doc, "housing_squeeze_index_2019", iso))
        _, rent = _latest(series(doc, "rent_squeeze_index_2019", iso))
        _, cpi = _latest(series(doc, "cpi_index_2019", iso))
        _, nominal = _latest(pay)
        age = pay["age"] if pay else "—"
        rows.append({"name": names[iso], "real": real, "age": age})
        src = {"ilostat": "ILOSTAT monthly earnings", "oecd_wages": "OECD average annual wage",
               "nbs_wages": "NBS urban non-private wage"}.get(pay["source_ids"][0], pay["source_ids"][0]) if pay else "—"
        f = lambda v: "no comparable data" if v is None else f"{v:.1f}"  # noqa: E731
        table.append(
            "<tr>"
            f'<td data-label="Economy">{html.escape(names[iso])}</td>'
            f'<td data-label="Pay series">{html.escape(src)} ({html.escape(age)})</td>'
            f'<td data-label="Pay / prices">{f(nominal)} / {f(cpi)}</td>'
            f'<td data-label="Real pay"><strong>{f(real)}</strong></td>'
            f'<td data-label="Home price to pay">{f(homes)}</td><td data-label="Rent to pay">{f(rent)}</td>'
            f'<td data-label="Why this series">{html.escape(pay["adjustment"] if pay else "")}</td>'
            "</tr>")
    latest = max(r for r in (_latest(s)[0] for s in doc["comparison"] if s["measure"] == "real_pay_index_2019"))
    up = [r["name"] for r in rows if r["real"] is not None and r["real"] > 101]
    down = [r["name"] for r in rows if r["real"] is not None and r["real"] < 99]
    even = [r["name"] for r in rows if r["real"] is not None and 99 <= r["real"] <= 101]
    early = [r["name"] for r in rows if r["age"] == "25-34"]
    squeezed = [names[iso] for iso in ORDER
                if (_latest(series(doc, "housing_squeeze_index_2019", iso))[1] or 0) > 101]
    return f"""
  <h2>4. Step 3, getting paid: did pay keep up with prices and homes?</h2>
  <p><strong>Pay beat prices in {len(up)} of {len(rows)} economies by {latest}; prices beat pay in {len(down)} ({html.escape(", ".join(down))});
  {len(even)} were about even, within 1 point ({html.escape(", ".join(even))}).
  Home prices outran pay in {len(squeezed)} ({html.escape(", ".join(squeezed))}).</strong>
  Blue bars: pay beat prices; orange bars: prices beat pay; grey: about even. Full-strength bars are ages 25–34
  ({len(early)}: {html.escape(", ".join(early))}); paler bars are the all-worker fallback.
  Built {html.escape(doc["meta"]["built"])}.</p>
  <p class="legend"><span><i class="swatch" style="background:{BETTER}"></i>Pay beat prices</span><span><i class="swatch" style="background:{WORSE}"></i>Prices beat pay</span><span><i class="swatch" style="background:{MUTED}"></i>About even</span></p>
  <div class="chart">{paid_chart(rows)}</div>
  <p>Formulas, all 2019 = 100 and in local currency: pay index = 100 × pay ÷ 2019 pay; price index = 100 × CPI ÷ 2019 CPI;
  real pay = 100 × pay index ÷ price index; home price to pay = 100 × BIS house price index ÷ pay index;
  rent to pay = 100 × rent index ÷ pay index. No salary is converted between currencies.</p>
  <p>Pay rule: ILOSTAT 25–34 monthly earnings where one survey covers 2019 to the latest year with no break;
  India is kept on ILOSTAT although its survey changed in 2025, because no all-worker series exists to fall back on, and is marked not comparable;
  otherwise the OECD average annual wage; China from the NBS yearly release. Prices: World Bank CPI (the US 2025 value
  carried forward with BLS CPI-U). Homes: BIS selected residential property prices. Rent: national or OECD rent indexes;
  China has none, and India's is a consumer-price housing series, not rent, so both show no comparable data.</p>
  <div style="overflow-x:auto">
  <table>
    <thead><tr><th>Economy</th><th>Pay series</th><th>Pay / prices</th><th>Real pay</th><th>Home price to pay</th><th>Rent to pay</th><th>Why this series</th></tr></thead>
    <tbody>{''.join(table)}</tbody>
  </table>
  </div>
  <p>Definition traps flagged on each row of the page: every pay figure is an average (mean), not a median; India counts employees only;
  China counts urban non-private units only, the most flattering of them; Canada's and India's house price
  series changed source in 2022; price baskets differ in how they treat owners' housing.
  Full notes: <a href="comparability/step3_paid.md">Step 3 source definitions</a>.</p>
  <p>Page proofs: <a href="proofs/step3/desktop-1440-real-pay-full.png">desktop 1440</a> ·
  <a href="proofs/step3/tablet-834-real-pay-full.png">tablet 834</a> ·
  <a href="proofs/step3/phone-390-real-pay-full.png">phone 390</a>.</p>
"""


HOME = ROOT / "public" / "data" / "home-affordability.json"
PRICE = {"USA": ("$", "each city with its suburbs, median value of owned homes as their owners report it, whole home"), "DEU": ("€", "average sale price of flats, per m²"),
         "CHE": ("CHF ", "the middle sale price of flats, per m²"),
         "GBR": ("£", "average price first-time buyers paid, whole home"),
         "IND": ("₹", "average bank valuation of flats, per sq ft of floor area inside the walls"),
         "NLD": ("€", "average sale price of existing homes, whole home"),
         "FRA": ("€", "median sale price of flats, per m² (Marseille: our sales-weighted mean of its districts)"),
         "IRL": ("€", "median price first-time buyers paid, rolling 12 months, whole home"),
         "ESP": ("€", "appraised value of free-market homes, per m²"),
         "PRT": ("€", "middle sale price of homes over the past 12 months, per m²"),
         "CAN": ("C$", "middle value of owned homes as their owners report it, whole home (2021 census)"),
         "AUT": ("€", "middle sale price of flats from the land register, per m²"),
         "POL": ("zł ", "average transaction price of resale flats, per m²"),
         "SWE": ("SEK ", "middle sale price of tenant-owned flats, whole home"),
         "ITA": ("€", "value of all homes sold in a year divided by their floor area, per m² (estimate)"),
         "JPN": ("¥", "middle sale price of second-hand flats, per m²")}
RATE_NOTE = {"GBR": "A smaller deposit costs more: the tool uses the bank's own figure for each size of deposit.",
             "CHE": "This is the average of the rates banks advertise; the agreed rate can be lower.",
             "IND": "Specialist housing lenders are not included; the figure is provisional."}


def link(url, text):
    return f'<a href="{html.escape(url, quote=True)}">{html.escape(text)}</a>'


def periods(cities):
    """'July to September 2026 for 13 cities; the year 2025 for Berlin; ...', newest first."""
    by = {}
    for c in cities:
        by.setdefault((c["period"], c["period_label"].replace("the year ", "")), []).append(c["name"])
    groups = sorted(by.items(), key=lambda kv: -len(kv[1]))
    if len(groups) == 1:
        return groups[0][0][1]
    return "; ".join(f"{label} for {len(n)} cities" if len(n) > 3 else f"{label} for {', '.join(n)}"
                     for (_, label), n in groups)


def home_section():
    doc = json.loads(HOME.read_text())
    src = {s["id"]: s for s in doc["meta"]["sources"]}
    rows = []
    priced = [c for c in doc["countries"] if all("value" in x for x in c["cities"])]
    for c in priced:
        sign, what = PRICE[c["iso3"]]
        hi, lo = max(c["cities"], key=lambda x: x["value"]), min(c["cities"], key=lambda x: x["value"])
        same = lo["period"] == hi["period"]
        when = lambda x, same=same: "" if same else ", " + x["period_label"]  # noqa: E731
        ids = dict.fromkeys(x["source_id"] for x in c["cities"])
        rate = c.get("rate")
        was = "" if not rate else f"; 2019 average {rate['value_2019']:.2f}%" if rate.get("value_2019") else "; no 2019 figure in this source"
        said = ("No official average rate may be shown; the reader types one." if not rate else
                f'<strong>{rate["value"]:.2f}%</strong> a year in {rate["period_label"]}{was}. '
                f'{html.escape(rate["product"].capitalize())}. {RATE_NOTE.get(c["iso3"], "")} {link(src[rate["source_id"]]["url"], src[rate["source_id"]]["name"])}')
        rows.append(
            f'<tr><td data-label="Country">{html.escape(c["name"])}</td>'
            f'<td data-label="New home-loan rate">{said}</td>'
            f'<td data-label="Home prices">{len(c["cities"])} cities, {what}: from {sign}{lo["value"]:,.0f} ({html.escape(lo["name"] + when(lo))}) '
            f'to {sign}{hi["value"]:,.0f} ({html.escape(hi["name"] + when(hi))}). Period: {html.escape(periods(c["cities"]))}. '
            f'{"; ".join(link(src[i]["url"], src[i]["name"]) for i in ids)}</td></tr>')
    unpriced = ", ".join(c["name"] for c in doc["countries"] if c not in priced)
    # A country without an average loan rate (Japan) is named, never counted as having one.
    unrated = [c["name"] for c in priced if not c.get("rate")]
    rated = f"{len(priced) - len(unrated)} of them have a sourced loan rate" + (
        f"; {' and '.join(unrated)} {'has' if len(unrated) == 1 else 'have'} none, so the reader types it" if unrated else "")
    return f"""
  <h2>5. Home prices and loan rates, for the "Can I buy this home?" tool</h2>
  <p><strong>{len(priced)} countries have city prices and a lending limit, so the tool offers them; {rated}.</strong>
  Prices are measured differently in each country, so compare a city only with others in the same country. {unpriced}: loan
  rates, rules and taxes are in the data, but no city price may be republished.</p>
  <table>
    <thead><tr><th>Country</th><th>New home-loan rate</th><th>Home prices</th></tr></thead>
    <tbody>{''.join(rows)}</tbody>
  </table>
"""


USED_FOR = [("getting-a-job", "comparable_step1_job", "Step 1, getting a job"),
            ("getting-a-real-job", "comparable_step2_real_job", "Step 2, getting a real job (page not built)"),
            ("getting-paid", "comparable_step3_paid", "Step 3, getting paid"),
            ("getting-a-life", "comparable_step4_life", "Step 4, getting a life (page not built)"),
            ("home-affordability", None, "Home prices and loan rates"),
            ("price-checks", None, "How inflation is made, and a second count of pay")]


def exact_tables(source_id, texts):
    """Direct links to the tables used, where the publisher gives each table its own address."""
    text = " ".join(texts)
    if source_id == "eurostat":
        return [("https://ec.europa.eu/eurostat/databrowser/view/" + c + "/default/table", c)
                for c in sorted(set(re.findall(r"\b(?:edat|ilc|demo|earn|lfsa)_\w+", text)))]
    if source_id == "statcan":
        return [("https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=" + c.replace("-", "")[:8] + "01", c)
                for c in sorted(set(re.findall(r"\b\d\d-10-\d{4}(?:-01)?", text)))]
    if source_id == "worldbank":
        return [("https://data.worldbank.org/indicator/" + c, c) for c in sorted(set(re.findall(r"\bFP\.CPI\.TOTL\b", text)))]
    return []


def credited():
    """(title, sources, datasets) per step: the published file's sources plus any the clean table behind it uses."""
    registry = source_registry()
    for name, table, title in USED_FOR:
        doc = json.loads((ROOT / "public" / "data" / f"{name}.json").read_text())
        sources = {s["id"]: s for s in doc["meta"]["sources"]}
        datasets = []
        if table:
            with (ROOT / "data" / "clean" / f"{table}.csv").open() as f:
                rows = list(csv.DictReader(f))
            datasets = sorted({r["dataset"] for r in rows})
            sources |= {i: registry[i] for i in sorted({r["source_id"] for r in rows}) if i not in sources}
        if name == "home-affordability":  # some rows are kept but not shown, such as Canada's loan rates
            for f in sorted((ROOT / "data" / "clean").glob("home_*.csv")):
                with f.open() as fh:
                    sources |= {r["source_id"]: registry[r["source_id"]] for r in csv.DictReader(fh)
                                if r.get("source_id") and r["source_id"] not in sources}
        yield title, sorted(sources.values(), key=lambda s: s["name"].lower()), datasets


def credits_section():
    """Every publisher behind the figures, with a direct link."""
    blocks = []
    for title, sources, datasets in credited():
        items = []
        for s in sources:
            extra = exact_tables(s["id"], datasets)
            items.append(f'<li>{link(s["url"], s["name"])}'
                         + (f' (tables {", ".join(link(u, t) for u, t in extra)})' if extra else "") + "</li>")
        blocks.append(f"<h3>{html.escape(title)}</h3><ul>{''.join(items)}</ul>")
    return f"""
  <h2 id="credits">7. Thank you to the people who make these numbers</h2>
  <p><strong>Every figure here rests on work done by others. Each name below links to the publisher's own page.</strong>
  They run the surveys, record the sales and publish the results. Any mistake in how we use them is ours.</p>
  {''.join(blocks)}
  <p>Lending rules and buying taxes come from laws, bank rules and typical values, named beside each rule in the
  <a href="comparability/home.md">home data notes</a> and the data file.</p>
"""


def build():
    doc = json.loads(DATA.read_text())
    names = {c["iso3"]: c["name"] for c in doc["countries"]}
    rows = []
    table = []
    for iso in ORDER:
        youth = index_of(series(doc, "jobless_per_1000", iso))
        early = index_of(series(doc, "jobless_per_1000_25_34", iso))
        count = index_of(series(doc, "jobless_people", iso))
        y_idx = None if youth is None else youth[3]
        e_idx = None if early is None else early[3]
        rows.append({"name": names[iso], "youth": y_idx, "early": e_idx})
        latest = youth[0] if youth else "—"
        head = (f"{youth[1]:.1f} in every 1,000; head count {fmt_people(count[1])}" if youth and count
                else "no comparable data")
        idx = f"{y_idx:.1f}" if y_idx is not None else "—"
        early_txt = f"{e_idx:.1f}" if e_idx is not None else "no comparable data"
        table.append(
            "<tr>"
            f"<td>{html.escape(names[iso])}</td>"
            f"<td>{html.escape(SOURCES[iso])}</td>"
            f"<td>2019 = 100</td>"
            f"<td>{latest}</td>"
            f"<td>{html.escape(head)}; index {idx}</td>"
            f"<td>{html.escape(early_txt)}</td>"
            f"<td>{html.escape(CAVEATS[iso])}</td>"
            "</tr>"
        )
    groups = {"wall": [], "broad": [], "improved": [], "missing": []}
    for iso in ORDER:
        youth = index_of(series(doc, "jobless_per_1000", iso))
        early = index_of(series(doc, "jobless_per_1000_25_34", iso))
        groups[kind(None if youth is None else youth[3], None if early is None else early[3])].append(names[iso])

    def names_of(key):
        return ", ".join(groups[key]) if groups[key] else "none"

    page = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <meta name="robots" content="noindex"/>
  <title>Starting Out Atlas — project overview</title>
  <style>
    :root {{ color: {INK}; background: {CANVAS}; }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      font-family: {FONT["body"]};
      line-height: 1.45;
    }}
    main {{ max-width: 980px; margin: 0 auto; padding: 48px 24px 80px; }}
    h1, h2, h3 {{ font-family: {FONT["heading"]}; }}
    h1 {{ font-size: clamp(2.2rem, 4vw, 3.4rem); line-height: 1.05; letter-spacing: -0.03em; margin: 8px 0 16px; }}
    h3 {{ font-size: 1.05rem; margin: 24px 0 4px; }}
    h2 {{ font-size: 1.6rem; letter-spacing: -0.02em; margin: 48px 0 12px; }}
    p, li {{ color: {MUTED}; max-width: 68ch; }}
    .eyebrow {{ font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase; color: {MUTED}; font-weight: 600; }}
    a {{ color: {INK}; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 0.92rem; }}
    th, td {{ text-align: left; vertical-align: top; padding: 10px 8px; border-bottom: 1px solid {RULE}; }}
    th {{ font-size: 0.75rem; letter-spacing: 0.04em; text-transform: uppercase; color: {MUTED}; }}
    .chart {{ margin-top: 16px; overflow-x: auto; }}
    .chart svg {{ width: 100%; height: auto; }}
    .legend span {{ display: inline-block; margin-right: 16px; color: {MUTED}; font-size: 0.85rem; }}
    .swatch {{ display: inline-block; width: 12px; height: 12px; margin-right: 6px; vertical-align: -1px; }}
    .flow {{ display: grid; gap: 12px; margin-top: 16px; }}
    .flow article {{ border-top: 1px solid {INK}; padding-top: 10px; }}
    .flow strong {{ display: block; margin-bottom: 4px; }}
    @media (max-width: 720px) {{
      main {{ padding: 32px 16px 64px; }}
      table, thead, tbody, th, td, tr {{ display: block; }}
      thead {{ display: none; }}
      tr {{ padding: 12px 0; border-bottom: 1px solid {RULE}; }}
      td {{ border: 0; padding: 2px 0; }}
      td[data-label]::before {{ content: attr(data-label) ": "; font-weight: 600; color: {INK}; }}
      .chart svg {{ min-width: 640px; }}
    }}
  </style>
</head>
<body>
<main>
  <p class="eyebrow">Project overview</p>
  <h1>What is built, how the numbers are made, and how they stay current</h1>
  <p>It describes the private repository. Nothing here is a public site. Every source is linked and thanked in <a href="#credits">section 7</a>.</p>

  <h2>1. What is built, and what is next</h2>
  <p>Pull request 8 puts all economies on one story and replaces the placeholder home page with Step 1, drawn from the real data.</p>
  <ul>
    <li>A data backbone for the United States, Canada, China, Germany, Japan, India, the United Kingdom, France, Italy, Brazil, Switzerland, Ireland, Austria, the Netherlands, Spain, Portugal, Sweden and Poland.</li>
    <li>Step 1, getting a job: young people looking for work per 1,000 of their age, with the head count beside it, on a 2019 = 100 index, and a 15–24 against 25–34 entry-gap view.</li>
    <li>Offline pipeline tests, schema checks, and browser checks at 1440, 1280, 390 and 320 pixels.</li>
    <li>A refresh that retries a busy server and falls back to the last good saved copy.</li>
  </ul>
  <p>Step 3, getting paid, is on <a href="https://github.com/rav-hada/starting-out-atlas/pull/9">pull request 9</a>, built on pull request 8: real pay, home prices and rent against pay, all 2019 = 100, for all {len(ORDER)} economies (section 4).</p>
  <p>Still to come: Step 2, getting a real job, including a test of graduate against non-graduate unemployment; Step 4, getting a life. Those pages are not built yet.</p>
  <p>
    <a href="https://github.com/rav-hada/starting-out-atlas/pull/8">Pull request 8</a> ·
    <a href="https://github.com/rav-hada/starting-out-atlas/pull/7">Pull request 7</a> ·
    <a href="https://github.com/rav-hada/starting-out-atlas/actions/workflows/ci.yml">CI workflow</a> ·
    <a href="https://github.com/rav-hada/starting-out-atlas/actions/workflows/refresh-data.yml">Refresh workflow</a> ·
    <a href="comparability/step1_job.md">Step 1 source definitions</a>
  </p>

  <h2>2. Where the Step 1 numbers come from</h2>
  <p>Each looking-for-work figure counts people with no job who are available and looking, per 1,000 people of that age, students included. Dividing by the age group takes out population change, so a growing generation does not look like a weaker job market. It is not the unemployment rate, which divides by those working or looking only. The head count stays beside it.</p>
  <p>Per 1,000 = 1,000 × survey count ÷ the same survey's population of that age. Index = 100 × latest ÷ 2019.</p>
  <div style="overflow-x:auto">
  <table>
    <thead>
      <tr><th>Economy</th><th>Source</th><th>Baseline</th><th>Latest</th><th>15–24 now</th><th>25–34 index</th><th>Caveat</th></tr>
    </thead>
    <tbody>
      {''.join(table)}
    </tbody>
  </table>
  </div>

  <h2>3. The entry-gap chart</h2>
  <p>Blue is ages 15–24. Grey is ages 25–34. Both are per 1,000 of their age, 2019 = 100. Counted this way the two bands moved almost together in most economies; the wider gaps in head counts came mostly from population change. China has a modelled 15–24 count and no 25–34 series.</p>
  <p>Hiring wall: {html.escape(names_of("wall"))}. Broader slowdown: {html.escape(names_of("broad"))}. Improved: {html.escape(names_of("improved"))}. Missing 25–34: {html.escape(names_of("missing"))}.</p>
  <p class="legend"><span><i class="swatch" style="background:{ACCENT}"></i>15–24</span><span><i class="swatch" style="background:{MUTED}"></i>25–34</span></p>
  <div class="chart">{chart(rows)}</div>

{paid_section()}
{home_section()}
  <h2>6. How the data updates after this is merged</h2>
  <p>The refresh workflow is already on main. It runs monthly, on the 8th, and it can be started by hand. Pull request 7 proposes retries when a server is busy. Pull request 8 includes those retries and a fallback to the last good clean tables.</p>
  <div class="flow">
    <article><strong>1. Start</strong> The schedule fires, or someone presses Run workflow.</article>
    <article><strong>2. Fetch</strong> Each source is downloaded. A busy reply is tried again. If it still fails, the last saved copy is used.</article>
    <article><strong>3. Rebuild</strong> Clean tables and the four step files are written from those downloads.</article>
    <article><strong>4. Check</strong> Tests, schemas and the site build run. A large unexplained move holds the data for review.</article>
    <article><strong>5. Publish or hold</strong> A routine update can go to main after the checks. A suspicious update stays on a review branch. The site is not deployed.</article>
  </div>
  <p>To start automatic updates: merge pull request 7 and pull request 8, keep the repository private, and confirm that GitHub Actions may write contents, issues and pull requests. Do not turn on a public deploy.</p>
{credits_section()}
  <p>Built from the files in public/data, dated {html.escape(doc["meta"]["built"])}.</p>
</main>
</body>
</html>
"""
    write_text(OUT, page)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    build()

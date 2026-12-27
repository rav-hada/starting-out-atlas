"""Federal Reserve Bank of New York, The Labor Market for Recent College Graduates (CSV, no key).

Recent graduates: ages 22-27 with a bachelor's degree or higher. Underemployed: working in a job
that typically does not require a degree. Rates are monthly, 12-month moving averages (NY Fed).
Wages are annual, recent graduates, read as constant dollars of the latest year (inferred; see docs/sources.md).
"""
import csv
import io
from datetime import datetime

SOURCE = {"id": "nyfed", "name": "Federal Reserve Bank of New York, Labor Market for Recent College Graduates",
          "url": "https://www.newyorkfed.org/research/college-labor-market"}
BASE = "https://www.newyorkfed.org/medialibrary/research/interactives/data/college-labor-market"
FILES = ("underemployment", "unemployment", "wages")

COLUMNS = {
    "underemployment": {"Recent graduates": "recent_grad_underemployed_pct",
                        "College graduates": "college_grad_underemployed_pct"},
    "unemployment": {"Young workers": "young_worker_unemployed_pct", "All workers": "all_worker_unemployed_pct",
                     "Recent graduates": "recent_grad_unemployed_pct",
                     "College graduates": "college_grad_unemployed_pct"},
    "wages": {"Bachelor's degree 25th percentile": "bachelor_p25", "Bachelor's degree median": "bachelor_median",
              "Bachelor's degree 75th percentile": "bachelor_p75",
              "High school diploma: median": "high_school_median"},
}


def url(name: str) -> str:
    return f"{BASE}/college-labor-{name}-data.csv"


def parse(name: str, text: str) -> list[dict]:
    """Rows of {'date': 'YYYY-MM-DD', <clean column>: float}. Unknown columns are an error."""
    reader = csv.DictReader(io.StringIO(text))
    cols = COLUMNS[name]
    missing = set(cols) - set(reader.fieldnames or [])
    if missing:
        raise ValueError(f"NY Fed {name}: columns missing {sorted(missing)}; the file layout changed")
    out = []
    for r in reader:
        if not r.get("Date"):
            continue
        row = {"date": datetime.strptime(r["Date"].strip(), "%m/%d/%Y").strftime("%Y-%m-%d")}
        for src, dst in cols.items():
            v = (r.get(src) or "").strip()
            row[dst] = float(v) if v else None
        out.append(row)
    return out


def fetch(cache, name: str) -> list[dict]:
    return parse(name, cache.text(url(name), f"nyfed_college_labor_{name}.csv"))

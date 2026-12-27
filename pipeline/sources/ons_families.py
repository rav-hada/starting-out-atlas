"""UK Office for National Statistics, "Young adults living with their parents" (Labour Force Survey, Excel, no key).

The workbook is .xlsx, read here with the standard library (a zip of XML files). Sheet "People" has one row
per single year of age (15 to 34) and, for each year since 1996, five columns: people living with parents
(thousands), its coefficient of variation and confidence interval, the total population and the percentage.
The file name carries the latest year, so the URL changes with each annual release.
"""
import io
import re
import xml.etree.ElementTree as ET
import zipfile

SOURCE = {"id": "ons_families", "name": "Office for National Statistics (Labour Force Survey)",
          "url": "https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/"
                 "youngadultslivingwiththeirparents"}
URL = ("https://www.ons.gov.uk/file?uri=/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/"
       "youngadultslivingwiththeirparents/current/youngadults2025.xlsx")
_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
_REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"


def _sheet(content: bytes, wanted: str) -> list[dict[str, str]]:
    """Rows of one sheet as {column letters: cell text}."""
    with zipfile.ZipFile(io.BytesIO(content)) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            shared = ["".join(t.text or "" for t in si.iter(f"{_NS}t"))
                      for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall(f"{_NS}si")]
        targets = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
        for s in ET.fromstring(z.read("xl/workbook.xml")).iter(f"{_NS}sheet"):
            if s.get("name") != wanted:
                continue
            path = targets[s.get(f"{_REL}id")].lstrip("/")
            path = path if path.startswith("xl/") else f"xl/{path}"
            rows = []
            for row in ET.fromstring(z.read(path)).iter(f"{_NS}row"):
                cells = {}
                for c in row.findall(f"{_NS}c"):
                    v = c.find(f"{_NS}v")
                    if c.get("t") == "inlineStr":
                        text = "".join(t.text or "" for t in c.iter(f"{_NS}t"))
                    elif v is None:
                        continue
                    else:
                        text = shared[int(v.text)] if c.get("t") == "s" else v.text
                    cells[re.match("[A-Z]+", c.get("r")).group()] = text
                rows.append(cells)
            return rows
    raise ValueError(f"ONS workbook has no sheet {wanted!r}")


def parse(content: bytes) -> list[dict]:
    """[{year, age (single year), at_home, total}] for both sexes, in thousands."""
    rows = _sheet(content, "People")
    head = next((r for r in rows if r.get("A", "").startswith("Age (years)")), None)
    if head is None or "thousands" not in head["A"]:
        raise ValueError("ONS layout changed: no 'Age (years) (thousands)' header row")
    cols: dict[int, dict[str, str]] = {}
    for col, label in head.items():
        m = re.match(r"(\d{4}) (Living with parents estimate|Total population estimate)", label)
        if m:
            cols.setdefault(int(m.group(1)), {})["at_home" if m.group(2)[0] == "L" else "total"] = col
    out = []
    for r in rows:
        age = r.get("A", "").strip()
        if not age.isdigit():
            continue
        for year, c in sorted(cols.items()):
            out.append({"year": year, "age": int(age), "at_home": float(r[c["at_home"]]),
                        "total": float(r[c["total"]])})
    if not out:
        raise ValueError("ONS layout changed: no single-year age rows")
    return out


def band(rows: list[dict], lo: int, hi: int) -> dict[int, tuple[float, float]]:
    """Add single years of age into one band: {year: (at_home, total)}, only when every age is present."""
    acc: dict[int, list] = {}
    for r in rows:
        if lo <= r["age"] <= hi:
            a = acc.setdefault(r["year"], [0.0, 0.0, set()])
            a[0] += r["at_home"]
            a[1] += r["total"]
            a[2].add(r["age"])
    return {y: (h, t) for y, (h, t, ages) in acc.items() if len(ages) == hi - lo + 1}


PAGE = ("https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/"
        "youngadultslivingwiththeirparents")


def latest_url(page: str) -> str:
    """The newest workbook linked from the dataset page (its name carries the year)."""
    m = re.search(r'href="(/file\?uri=[^"]*youngadultslivingwiththeirparents/current/[^"]+\.xlsx)"', page)
    if not m:
        raise ValueError("ONS young adults: no workbook link on the dataset page; the page layout changed")
    return "https://www.ons.gov.uk" + m.group(1)


def fetch(cache) -> list[dict]:
    url = latest_url(cache.text(PAGE, "ons_young_adults_page.html",
                                  check=lambda b: latest_url(b.decode("utf-8", "replace"))))
    return parse(cache.get(url, "ons_young_adults_with_parents.xlsx"))

"""Japan Population Census, household members by relationship to the household head and age (e-Stat, no key).

The e-Stat API needs an application ID, but the published table files download without one:
  2025  table 13-2, Excel (published 29 September 2026; same layout as 2020)
  2020  table 13-2, Excel (about 30 MB, the sheet is 280 MB unpacked, so it is read as a stream)
  2015  table 14-2, CSV in Shift-JIS (cp932)
  2010  table 14-2, CSV in Shift-JIS (cp932)
All four count private ("general") households only. Relationship "子" is a child of the household head;
a child's spouse ("子の配偶者") is listed separately and is not counted.
"""
import csv
import io
import re
import xml.etree.ElementTree as ET
import zipfile

SOURCE = {"id": "estat_census", "name": "Statistics Bureau of Japan, Population Census (e-Stat)",
          "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200521"}
FILE_URL = "https://www.e-stat.go.jp/stat-search/file-download?statInfId={id}&fileKind={kind}"
FILES = {2025: ("000040506472", 0, "estat_jp_census2025_13_2.xlsx"),
         2020: ("000032142511", 0, "estat_jp_census2020_13_2.xlsx"),
         2015: ("000031473231", 1, "estat_jp_census2015_14_2.csv"),
         2010: ("000012460683", 1, "estat_jp_census2010_14_2.csv")}
AGES = {"20～24歳": "20-24", "25～29歳": "25-29", "30～34歳": "30-34"}
_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def parse_csv(content: bytes) -> list[dict]:
    """2010 and 2015 layout: [{age, total, child}] head counts, national, both sexes."""
    rows = list(csv.reader(io.StringIO(content.decode("cp932"))))
    child = next((r.index("子") for r in rows if "子" in r), None)
    total = next((r.index("総数（世帯人員）") for r in rows if "総数（世帯人員）" in r), None)
    if child is None or total is None:
        raise ValueError("e-Stat CSV layout changed: no '子' or '総数（世帯人員）' column")
    out = []
    for r in rows:
        # column 2 is the area code (00000 = Japan), 4 the sex (danjo.0000 = both), 8 the age label
        if len(r) > max(child, total) and r[2] == "00000" and r[4] == "danjo.0000" and r[8].strip() in AGES:
            out.append({"age": AGES[r[8].strip()], "total": int(r[total]), "child": int(r[child])})
    if sorted(x["age"] for x in out) != sorted(AGES.values()):
        raise ValueError(f"e-Stat CSV: expected one row per age band, got {[x['age'] for x in out]}")
    return out


def parse_xlsx(content: bytes) -> list[dict]:
    """2020 and 2025 layout: [{age, total, child}] head counts, national, both sexes, all household types."""
    with zipfile.ZipFile(io.BytesIO(content)) as z:
        shared = ["".join(t.text or "" for t in si.iter(f"{_NS}t"))
                  for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall(f"{_NS}si")]
        head: dict[str, str] = {}
        out: dict[str, dict] = {}
        with z.open("xl/worksheets/sheet1.xml") as f:
            for _, el in ET.iterparse(f):
                if el.tag != f"{_NS}row":
                    continue
                cells = {}
                for c in el.findall(f"{_NS}c"):
                    v = c.find(f"{_NS}v")
                    if v is not None:
                        text = shared[int(v.text)] if c.get("t") == "s" else v.text
                        cells[re.match("[A-Z]+", c.get("r")).group()] = text
                el.clear()
                if "03_子" in cells.values():
                    head = {name: col for col, name in cells.items()}
                    continue
                # B area, D sex, E household type, F age
                age = cells.get("F", "").partition("_")[2]
                if (head and cells.get("B") == "00_全国" and cells.get("D") == "0_総数"
                        and cells.get("E") == "0_総数" and age in AGES):
                    out[AGES[age]] = {"age": AGES[age], "total": int(cells[head["00_総数"]]),
                                      "child": int(cells[head["03_子"]])}
                    if len(out) == len(AGES):  # national rows come first; stop before the prefectures
                        break
    if len(out) != len(AGES):
        raise ValueError(f"e-Stat xlsx: expected {sorted(AGES.values())}, got {sorted(out)}")
    return [out[a] for a in sorted(out)]


def fetch(cache) -> list[dict]:
    """[{year, age, total, child}] for the 2010, 2015, 2020 and 2025 censuses."""
    out = []
    for year, (stat_id, kind, name) in sorted(FILES.items()):
        content = cache.get(FILE_URL.format(id=stat_id, kind=kind), name)
        parse = parse_xlsx if name.endswith(".xlsx") else parse_csv
        out += [{"year": year, **r} for r in parse(content)]
    return out

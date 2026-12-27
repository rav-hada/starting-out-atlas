"""Japan, Employment Status Survey (Statistics Bureau, e-Stat file download, no key).

Table 15 of each five-yearly survey: persons engaged in work by sex, age, education and occupation
(Japan Standard Occupational Classification), national. The e-Stat API needs an application id;
the file download does not. The sheet is large, so it is read as a stream.
"""
import io
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

from .archive import archive

SOURCE = {"id": "estat_jp", "name": "Statistics Bureau of Japan, Employment Status Survey (e-Stat)",
          "url": "https://www.stat.go.jp/english/data/shugyou/index.html"}
TABLES = {2017: "000031738322", 2022: "000040077273"}  # survey year -> e-Stat statInfId of table 15
_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def url(year: int) -> str:
    return f"https://www.e-stat.go.jp/stat-search/file-download?statInfId={TABLES[year]}&fileKind=0"


def name(year: int) -> str:
    return f"estat_ess{year}_table15.xlsx"


def _rows(data: bytes | Path):
    """Rows of the first sheet as {column letter: text}."""
    with zipfile.ZipFile(data if isinstance(data, Path) else io.BytesIO(data)) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            for si in ET.fromstring(z.read("xl/sharedStrings.xml")):
                shared.append("".join(t.text or "" for t in si.iter(_NS + "t")))
        with z.open("xl/worksheets/sheet1.xml") as f:
            for _, el in ET.iterparse(f):
                if el.tag != _NS + "row":
                    continue
                row = {}
                for c in el.findall(_NS + "c"):
                    col = re.match(r"[A-Z]+", c.get("r")).group()
                    v, kind = c.find(_NS + "v"), c.get("t")
                    if kind == "inlineStr":
                        row[col] = "".join(t.text or "" for t in c.iter(_NS + "t"))
                    elif v is not None:
                        row[col] = shared[int(v.text)] if kind == "s" else v.text
                el.clear()
                yield row


def parse(data: bytes) -> dict[tuple[str, str, str], float]:
    """Both sexes, national: {(age, education code, occupation letter): persons}.

    Age is "25-29", "30-34" or "total". Education code is the survey's number ("18" university).
    Occupation letter is the major group A-L, or "total". A dash in the file means zero."""
    columns, value_col, out = {}, None, {}
    for row in _rows(data):
        if not columns:  # header: a row naming the value columns, then one naming the label columns
            if value_col is None and "1_うち雇用者" in row.values():
                value_col = next(k for k, v in row.items() if v == "0_総数")
            found = {v: k for k, v in row.items() if v in ("男女", "年齢", "教育", "職業")}
            if len(found) == 4:
                if value_col is None:
                    raise ValueError("e-Stat table 15: no total column; the file layout changed")
                columns = found
            continue
        if row.get(columns["男女"]) != "0_総数":
            continue
        age_label = row.get(columns["年齢"], "")
        age = "total" if age_label == "00_総数" else {"25～29歳": "25-29", "30～34歳": "30-34"}.get(
            age_label.split("_")[-1])
        education = row.get(columns["教育"], "").split("_")[0]
        occupation_label = row.get(columns["職業"], "")
        major = re.match(r"\d\d_([Ａ-Ｌ])", occupation_label)
        if not age or not (major or occupation_label == "00_総数"):
            continue
        letter = chr(ord(major.group(1)) - ord("Ａ") + ord("A")) if major else "total"
        text = row.get(value_col, "-")
        out[(age, education, letter)] = 0.0 if text in ("-", "") else float(text)
    if not out:
        raise ValueError("e-Stat table 15: no rows read; the file layout changed")
    return out


def fetch(cache) -> dict[int, dict[tuple[str, str, str], float]]:
    return {y: parse(archive(cache, url(y), name(y))) for y in TABLES}

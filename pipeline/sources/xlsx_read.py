"""A small .xlsx reader (stdlib only) for statistics office workbooks.

Reads one sheet as rows of {column number: value}. Phonetic guides (the kana that Japanese workbooks
attach to each string) are left out. Legacy .xls files are not handled here; use xlrd for those."""
from __future__ import annotations

import io
import posixpath
import re
import zipfile
import xml.etree.ElementTree as ET

_M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
_R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"


def _text(el) -> str:
    """Text of a shared or inline string: plain <t> and rich-text runs, not phonetic <rPh>."""
    return "".join((t.text or "") for t in el.findall(f"{_M}t") + el.findall(f"{_M}r/{_M}t"))


def column(ref: str) -> int:
    """'A1' -> 0, 'AB7' -> 27."""
    n = 0
    for ch in re.match(r"[A-Z]+", ref).group():
        n = n * 26 + ord(ch) - 64
    return n - 1


def rows(data: bytes, sheet: str | None = None):
    """Yield {column: str | float} for each row of `sheet` (default: the first sheet)."""
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        names = set(z.namelist())
        shared = []
        if "xl/sharedStrings.xml" in names:
            shared = [_text(si) for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall(f"{_M}si")]
        sheets = list(ET.fromstring(z.read("xl/workbook.xml")).iter(f"{_M}sheet"))
        chosen = sheets[0] if sheet is None else next((s for s in sheets if s.get("name") == sheet), None)
        if chosen is None:
            raise ValueError(f"no sheet {sheet!r}; the workbook layout changed")
        targets = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
        target = targets[chosen.get(f"{_R}id")]
        path = target.lstrip("/") if target.startswith("/") else posixpath.join("xl", target)
        with z.open(path) as f:
            for _, el in ET.iterparse(f):
                if el.tag != f"{_M}row":
                    continue
                out = {}
                for c in el.findall(f"{_M}c"):
                    kind, v = c.get("t"), c.find(f"{_M}v")
                    if kind == "inlineStr":
                        out[column(c.get("r"))] = _text(c.find(f"{_M}is"))
                    elif v is None or v.text is None:
                        continue
                    elif kind == "s":
                        out[column(c.get("r"))] = shared[int(v.text)]
                    elif kind in ("str", "e"):
                        out[column(c.get("r"))] = v.text
                    else:
                        out[column(c.get("r"))] = float(v.text)
                el.clear()
                yield out

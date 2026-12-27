"""Saved source files must carry no e-mail address, telephone number or key: publishers' pages often do."""
import gzip
import html
import io
import re
import urllib.parse
import zipfile
from pathlib import Path

import pytest
from pypdf import PdfReader
from pypdf.generic import ArrayObject, DictionaryObject, IndirectObject, StreamObject

FIXTURES = Path(__file__).resolve().parents[1] / "fixtures"
ROOTS = [FIXTURES, Path(__file__).resolve().parent / "fixtures"]

EMAIL_RX = re.compile(
    r"(?<![\w.+-])[\w.+-]+@(?:[A-Za-z0-9-]+\.)+(?!(?:png|jpe?g|gif|svg|webp)\b)[A-Za-z]{2,}\b"
)
HIDDEN_EMAIL_RX = re.compile(r'data-cfemail="[0-9a-f]{8,}|email-protection#[0-9a-f]{8,}')
PHONE_TEL_RX = re.compile(r"tel:\s*\+?[\d()\- ]{7,}\d")
PHONE_PLUS_RX = re.compile(
    r"(?<![\w.+-])\+(?=(?:[ ()\-]{0,3}\d){9})\d{1,3}[ ()\-]{1,3}\d{2,7}(?:[ ()\-]{1,2}\d{2,7}){0,4}(?![\d.,])"
)
PHONE_WORD_RX = re.compile(r"\b(?:telephone|phone|tel|fax|ffôn|telefon)\b[\s:.]{0,4}\(?\+?\d[\d() \-]{7,}\d", re.I)
PHONE_UK_RX = re.compile(r"(?<![\w.,\-])0(?:[123]\d{2,3}|[389]00) \d{3} ?\d{3,4}(?![\w.,])")
KEY_EXACT_RX = re.compile(
    r"\b(?:AIza[\w-]{30,}|AKIA[0-9A-Z]{16}|gh[pousr]_\w{30,}|[ps]k_(?:live|test)_\w{10,}|pk\.eyJ[\w.-]{20,}"
    r"|eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}|GTM-[A-Z0-9]{5,}|UA-\d{5,}-\d+|G-(?=[A-Z0-9]*\d)[A-Z0-9]{10}\b)"
)
KEY_NAMED_RX = re.compile(
    r"(?:api[_-]?key|client[_-]?secret|access[_-]?token|registrationkey|subscription[_-]?key"
    r"|authenticity[_-]?token|csrf[_-]?token)[\"']?\s*(?:[:=]|content=)\s*[\"']?(?!REDACTED)[\w+/\-]{16,}",
    re.I,
)
_KEY_PREFIXES = ("AIza", "AKIA", "ghp_", "gho_", "ghu_", "ghs_", "ghr_", "pk_", "sk_", "eyJ", "GTM-", "UA-", "G-")
_HAS_ALPHA = re.compile(r"[A-Za-z]")


def _pdf_parts(data: bytes):
    """Page text, metadata and every object with its stream unpacked."""
    reader = PdfReader(io.BytesIO(data))
    yield "text", "\n".join(page.extract_text() or "" for page in reader.pages)
    yield "metadata", " ".join(str(v) for v in (reader.metadata or {}).values())
    if reader.xmp_metadata is not None:
        yield "xmp", reader.xmp_metadata.stream.get_data().decode("utf-8", "replace")

    def strings(obj):
        if isinstance(obj, StreamObject):
            yield obj.get_data().decode("latin-1")
        if isinstance(obj, DictionaryObject):
            for v in obj.values():
                yield from strings(v)
        elif isinstance(obj, ArrayObject):
            for v in obj:
                yield from strings(v)
        elif not isinstance(obj, IndirectObject) and isinstance(obj, str):
            yield obj

    numbers = {n for table in reader.xref.values() for n in table} | set(reader.xref_objStm)
    for n in sorted(numbers - {0}):
        yield f"object {n}", "\n".join(strings(reader.get_object(n)))


def parts(name: str, data: bytes):
    """(where, text) for a file and for everything packed inside it."""
    yield name, data.decode("utf-8", "replace")
    if data.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            for member in z.namelist():
                yield from parts(f"{name}/{member}", z.read(member))
    elif data.startswith(b"\x1f\x8b"):
        yield from parts(f"{name} (unpacked)", gzip.decompress(data))
    elif data.startswith(b"%PDF"):
        for where, text in _pdf_parts(data):
            yield f"{name} {where}", text


def findings(name: str, data: bytes) -> list[str]:
    out = set()
    for where, text in parts(name, data):
        texts = (text,)
        if "%" in text or "&" in text:
            decoded = html.unescape(text) if "&" in text else text
            decoded = urllib.parse.unquote(decoded) if "%" in decoded else decoded
            if decoded != text:
                texts = (text, decoded)
        for t in texts:
            if "@" in t:
                out.update(f"{where}: email: {m.group()[:60]}" for m in EMAIL_RX.finditer(t))
            if "email" in t:
                out.update(f"{where}: hidden email: {m.group()[:60]}" for m in HIDDEN_EMAIL_RX.finditer(t))
            if "tel:" in t:
                out.update(f"{where}: phone: {m.group()[:60]}" for m in PHONE_TEL_RX.finditer(t))
            if "+" in t:
                out.update(f"{where}: phone: {m.group()[:60]}" for m in PHONE_PLUS_RX.finditer(t))
            if "0" in t:
                out.update(f"{where}: phone: {m.group()[:60]}" for m in PHONE_UK_RX.finditer(t))
            if _HAS_ALPHA.search(t):
                tl = t.lower()
                if "tel" in tl or "phone" in tl or "fax" in tl or "ffôn" in tl:
                    out.update(f"{where}: phone: {m.group()[:60]}" for m in PHONE_WORD_RX.finditer(t))
                if "key" in tl or "secret" in tl or "token" in tl:
                    out.update(f"{where}: key: {m.group()[:60]}" for m in KEY_NAMED_RX.finditer(t))
                if any(p in t for p in _KEY_PREFIXES):
                    out.update(f"{where}: key: {m.group()[:60]}" for m in KEY_EXACT_RX.finditer(t))
    return sorted(out)


@pytest.mark.parametrize("sample", ["write to jo.bloggs@example.org", "jo%40example.org", "jo&#64;example.org",
                                    "call +44 1633 000000", '<a href="tel:03000000000">', "Telephone: 0131 000 0000",
                                    "x0123 456 0123 456 789", 'apiKey":"0123456789abcdef0123', "GTM-AB12CD3"])
def test_the_scan_sees_what_it_should(sample):
    assert findings("x", sample.encode())


def test_the_scan_leaves_figures_alone():
    assert not findings("x", b'{"value": "+12 400", "a": 0.12, "b": "2019 2020", "img": "logo@2x.png"}')


def test_no_fixture_carries_contact_details_or_keys():
    found = [f for root in ROOTS if root.is_dir() for p in sorted(root.rglob("*")) if p.is_file()
             for f in findings(str(p.relative_to(root)), p.read_bytes())]
    assert not found, "\n".join(found[:80])

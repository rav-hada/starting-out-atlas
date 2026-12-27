"""New-loan mortgage rates: the readers on small real extracts, the adapters, and the FRED route's key handling."""
import io
import json
import urllib.error
import zipfile

import pytest

from pipeline.adapters import ContractError, rates, run
from pipeline.cache import Cache
from pipeline.sources import bls, fred, mortgage_rates

from .conftest import FIXTURES

RATES = FIXTURES.parent / "v2" / "rates"
KEY = "0123456789abcdef0123456789abcdef"


def read(name):
    return (RATES / name).read_text(encoding="utf-8-sig")


def nmdb_zip() -> io.BytesIO:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("new.csv", read("fhfa_nmdb_extract.csv"))
    out.seek(0)
    return out


def test_ecb_reads_the_named_series_and_no_other():
    rows = mortgage_rates.parse_ecb(read("ecb_mir_new_SE.csv"), "SWE")
    assert rows[0] == {"date": "2019-01", "rate": 1.58, "provisional": False}
    with pytest.raises(ValueError, match="not the series"):
        mortgage_rates.parse_ecb(read("ecb_mir_new_SE.csv"), "POL")


def test_bcb_dates():
    rows = mortgage_rates.parse_bcb(read("bcb_sgs_20774.json"))
    assert rows[0]["date"] == "2019-01" and rows[-1] == {"date": "2026-10", "rate": 10.69}


def test_nmdb_takes_conventional_home_purchase_from_2019():
    rows = mortgage_rates.parse_nmdb(nmdb_zip())
    assert rows == [{"date": "2019-03", "rate": 4.8}, {"date": "2019-06", "rate": 4.4},
                    {"date": "2026-03", "rate": 6.0}]


def test_boc_takes_all_uninsured_new_loans():
    rows = mortgage_rates.parse_boc_total(read("boc_mortgage_rates.csv"))
    assert [r["date"] for r in rows] == ["2019-01", "2026-10"] and rows[-1]["rate"] == 4.43
    with pytest.raises(ValueError, match="no longer"):
        mortgage_rates.parse_boc_total(read("boc_mortgage_rates.csv").replace("uninsured, Total", "something else"))


def test_china_is_one_value_a_quarter_without_a_gap():
    rows = mortgage_rates.china()
    assert rows[0] == {"date": "2019-03", "rate": 5.68}
    months = [int(r["date"][:4]) * 12 + int(r["date"][5:]) for r in rows]
    assert {b - a for a, b in zip(months, months[1:])} == {3}
    assert all(r["report"].endswith(".pdf") for r in json.loads(mortgage_rates.CHINA_FILE.read_text())["rates"])


def test_one_adapter_a_country_japan_left_out():
    countries = [a.countries[0] for a in rates.ADAPTERS]
    assert len(countries) == len(set(countries)) == 17 and "JPN" not in countries
    assert all(a.max_age_months and a.table.name == "mortgage_rates" for a in rates.ADAPTERS)


def test_adapter_rows_keep_the_contract(tmp_path):
    (tmp_path / "raw").mkdir()
    (tmp_path / "raw" / "ecb_mir_new_SE.csv").write_text(read("ecb_mir_new_SE.csv"))
    swe = [a for a in rates.ADAPTERS if a.countries == ("SWE",)]
    rows = run(swe, Cache(tmp_path / "raw", offline=True), tmp_path / "none")["mortgage_rates"]
    assert rows[0]["iso3"] == "SWE" and rows[0]["source_id"] == "ecb_mir" and swe[0].owns(rows[0])
    with pytest.raises(ContractError):
        rates.TABLE.check([dict(rows[0], rate_pct=99)], "test")


class Reply(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


BODY = b'{"observations":[{"date":"2019-01-01","value":"251.712"},{"date":"2019-02-01","value":"."}]}'


def on_disk(folder) -> bytes:
    return b"".join(p.read_bytes() + p.name.encode() for p in folder.rglob("*") if p.is_file())


def test_fred_without_a_key_says_so(tmp_path, monkeypatch):
    monkeypatch.delenv("FRED_API_KEY", raising=False)
    monkeypatch.setattr(fred, "open_url", lambda *a: pytest.fail("no request without a key"))
    with pytest.raises(fred.NoKey, match="no key"):
        fred.fetch(Cache(tmp_path), "CUUR0000SA0")


@pytest.mark.parametrize("series", ["MORTGAGE30US", "OBMMIC30YF", "CSUSHPINSA"])
def test_fred_refuses_series_not_on_the_list(tmp_path, monkeypatch, series):
    monkeypatch.setenv("FRED_API_KEY", KEY)
    monkeypatch.setattr(fred, "open_url", lambda *a: pytest.fail("refused before any request"))
    with pytest.raises(fred.NotAllowed):
        fred.fetch(Cache(tmp_path), series)


def test_fred_key_never_reaches_disk_or_output(tmp_path, monkeypatch, capsys):
    asked = []
    monkeypatch.setenv("FRED_API_KEY", KEY)
    monkeypatch.setattr(fred, "open_url", lambda req, t: asked.append(req.full_url) or Reply(BODY))
    cache = Cache(tmp_path)
    assert fred.fetch(cache, "CUUR0000SA0") == {"2019-01": 251.712}
    assert KEY in asked[0] and "series_id=CPIAUCNS" in asked[0]
    cache.commit()
    assert (tmp_path / "fred_CPIAUCNS.json").exists()
    assert KEY.encode() not in on_disk(tmp_path)
    assert KEY not in json.dumps([cache.warnings, cache.notes]) + "".join(capsys.readouterr())
    monkeypatch.delenv("FRED_API_KEY")
    assert fred.fetch(Cache(tmp_path, offline=True), "CPIAUCNS") == {"2019-01": 251.712}


@pytest.mark.parametrize("fail", [
    lambda url: urllib.error.HTTPError(url, 400, f"Bad Request {url}", {}, None),
    lambda url: urllib.error.URLError(f"cannot reach {url}"),
])
def test_fred_errors_are_scrubbed(tmp_path, monkeypatch, fail):
    def boom(req, t):
        raise fail(req.full_url)

    monkeypatch.setenv("FRED_API_KEY", KEY)
    monkeypatch.setattr(fred, "open_url", boom)
    cache = Cache(tmp_path)
    with pytest.raises(RuntimeError) as caught:
        fred.fetch(cache, "JTS000000000000000JOL")
    assert KEY not in str(caught.value) and caught.value.__suppress_context__
    cache.commit()
    assert KEY.encode() not in on_disk(tmp_path)


def test_fred_reply_repeating_the_key_is_not_saved(tmp_path, monkeypatch):
    monkeypatch.setenv("FRED_API_KEY", KEY)
    monkeypatch.setattr(fred, "open_url", lambda req, t: Reply(KEY.encode()))
    cache = Cache(tmp_path)
    with pytest.raises(RuntimeError, match="repeats the key"):
        fred.fetch(cache, "CUUR0000SEHA")
    cache.commit()
    assert not list(tmp_path.glob("fred_*"))


def test_bls_refusing_falls_back_to_fred_only_with_a_key_and_never_leaks_it(tmp_path, monkeypatch, capsys):
    refusal = json.dumps({"status": "REQUEST_NOT_PROCESSED", "message": ["daily threshold reached"]})
    saved = json.dumps({"status": "REQUEST_SUCCEEDED", "Results": {"series": [
        {"data": [{"year": "2025", "period": "M13", "value": "321.943"}]}]}})
    months = lambda y, v, n=12: [{"date": f"{y}-{m:02d}-01", "value": str(v)} for m in range(1, n + 1)]  # noqa: E731
    body = json.dumps({"observations": months(2024, 310) + months(2025, 320) + months(2026, 330, 11)}).encode()
    asked = []

    def download(self, req, dest, name):
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(refusal)
        return {}

    monkeypatch.setattr(Cache, "_download", download)
    monkeypatch.setattr(fred, "open_url", lambda req, t: asked.append(req.full_url) or io.BytesIO(body))
    monkeypatch.delenv("BLS_API_KEY", raising=False)
    monkeypatch.delenv("FRED_API_KEY", raising=False)
    (tmp_path / "bls_cpi_2017_2026.json").write_text(saved)

    assert bls.fetch(Cache(tmp_path), first=2017, last=2026) == {2025: 321.943} and not asked  # no key: saved copy

    monkeypatch.setenv("FRED_API_KEY", KEY)
    cache = Cache(tmp_path)
    got = bls.fetch(cache, first=2017, last=2026)
    assert got == {2024: 310.0, 2025: 321.943}  # 2026 has 11 months; 2025 stays as BLS gave it
    cache.commit()
    assert bls.fetch(Cache(tmp_path, offline=True), first=2017, last=2026) == got
    out = capsys.readouterr()
    assert KEY.encode() not in on_disk(tmp_path) and KEY not in out.out + out.err + json.dumps([cache.notes, cache.warnings])

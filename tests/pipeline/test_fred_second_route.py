"""BLS refuses, FRED answers: only with a key, and the key never reaches a file or a message. No network."""
import io
import json
import urllib.error

import pytest

from pipeline.cache import Cache
from pipeline.sources import bls, fred

KEY = "k3ySECRET0123456789abcdef0123456"
REFUSAL = {"status": "REQUEST_NOT_PROCESSED", "message": ["daily threshold reached"]}


def _months(year, value, n=12):
    return [{"date": f"{year}-{m:02d}-01", "value": str(value)} for m in range(1, n + 1)]


def _bls(year, value):
    return json.dumps({"status": "REQUEST_SUCCEEDED", "Results": {"series": [
        {"data": [{"year": str(year), "period": "M13", "value": str(value)}]}]}})


class Net:
    """BLS always refuses (HTTP 200 with a refusal); FRED answers, or fails quoting its address."""

    def __init__(self, fred_works=True):
        self.fred_works, self.asked = fred_works, []

    def bls(self, req, dest, name):
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(REFUSAL))
        return {}

    def fred(self, request, timeout):
        self.asked.append(request.full_url)
        if not self.fred_works:
            raise urllib.error.URLError(f"cannot open {request.full_url}")
        body = {"observations": _months(2024, 310) + _months(2025, 320) + _months(2026, 330, 11)}
        return io.BytesIO(json.dumps(body).encode())


@pytest.fixture
def net(monkeypatch):
    fake = Net()
    monkeypatch.setattr(Cache, "_download", lambda self, req, dest, name: fake.bls(req, dest, name))
    monkeypatch.setattr(fred, "open_url", fake.fred)
    monkeypatch.delenv("BLS_API_KEY", raising=False)
    monkeypatch.delenv("FRED_API_KEY", raising=False)
    return fake


def _everything(folder):
    return b"".join(p.name.encode() + p.read_bytes() for p in folder.rglob("*") if p.is_file())


def test_without_a_key_fred_is_never_asked_and_the_saved_copy_answers(tmp_path, net):
    (tmp_path / "bls_cpi_2017_2026.json").write_text(_bls(2025, 321.9))
    cache = Cache(tmp_path)
    assert bls.fetch(cache, first=2017, last=2026) == {2025: 321.9}
    assert not net.asked and cache.stale == ["bls_cpi_2017_2026.json"]


def test_with_a_key_fred_answers_saved_years_stay_and_a_second_build_agrees(tmp_path, net, monkeypatch, capsys):
    monkeypatch.setenv("FRED_API_KEY", KEY)
    (tmp_path / "bls_cpi_2017_2026.json").write_text(_bls(2025, 321.943))
    cache = Cache(tmp_path)
    got = bls.fetch(cache, first=2017, last=2026)
    assert got == {2024: 310.0, 2025: 321.943}  # 2026 has 11 months; 2025 stays as BLS gave it
    assert any("from FRED" in why for _, why in cache.notes)
    cache.commit()
    assert bls.fetch(Cache(tmp_path, offline=True), first=2017, last=2026) == got
    out = capsys.readouterr()
    assert KEY.encode() not in _everything(tmp_path)
    assert KEY not in out.out + out.err + json.dumps([cache.notes, cache.warnings])
    assert not (tmp_path / "fred_CPIAUCNS.json.etag").exists()


def test_both_routes_down_uses_the_saved_copy_and_hides_the_key(tmp_path, net, monkeypatch, capsys):
    monkeypatch.setenv("FRED_API_KEY", KEY)
    net.fred_works = False
    (tmp_path / "bls_cpi_2017_2026.json").write_text(_bls(2025, 321.9))
    cache = Cache(tmp_path)
    assert bls.fetch(cache, first=2017, last=2026) == {2025: 321.9}
    cache.commit()
    assert net.asked and cache.stale and "***" in cache.notes[0][1]
    out = capsys.readouterr()
    assert KEY not in out.out + out.err + json.dumps([cache.notes, cache.warnings])
    assert KEY.encode() not in _everything(tmp_path)

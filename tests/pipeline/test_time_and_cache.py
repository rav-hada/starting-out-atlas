"""Later years, raw files that no parser has passed yet, and several sources writing at once."""
import datetime as dt
import threading

import pytest

from pipeline import cache as cache_module
from pipeline.cache import Cache, MissingRaw
from pipeline.sources import archive, bls, home_prices, job_openings, mospi_cpi, worldbank_ppp

from .conftest import FIXTURES


def _in_year(monkeypatch, module, year):
    class Later(dt.date):
        @classmethod
        def today(cls):
            return cls(year, 6, 1)

    monkeypatch.setattr(module, "date", Later)


class Asked:
    """Stands in for the cache: notes what each source would request."""

    def __init__(self):
        self.calls = []

    def text(self, url, name, post_json=None, **kw):
        self.calls.append((url, name, post_json))
        return '{"status": "REQUEST_SUCCEEDED", "Results": {"series": []}}'


@pytest.mark.parametrize("year", [2027, 2030, 2040])
def test_bls_never_asks_for_more_than_ten_years(monkeypatch, year):
    monkeypatch.delenv("BLS_API_KEY", raising=False)
    _in_year(monkeypatch, bls, year)
    asked = Asked()
    bls.fetch_rent(asked)
    spans = [(int(b["startyear"]), int(b["endyear"])) for _, _, b in asked.calls]
    assert all(end - start <= 9 for start, end in spans)
    assert spans[0][0] == 2017 and spans[-1][1] >= year
    assert asked.calls[0][1] == "bls_cpi_rent_seha.json"  # the saved name the offline build already has


def test_job_openings_use_the_keyed_address_and_reach_later_years(monkeypatch):
    monkeypatch.setenv("BLS_API_KEY", "k" * 32)
    _in_year(monkeypatch, job_openings, 2040)
    asked = Asked()
    with pytest.raises(Exception):  # the stand-in has no answer for the other countries
        job_openings.fetch(asked)
    jolts = [c for c in asked.calls if c[1].startswith("bls_jolts")]
    assert [c[1] for c in jolts] == ["bls_jolts_2015_2024.json", "bls_jolts_2025_2034.json", "bls_jolts_2035_2044.json"]
    assert {c[0] for c in jolts} == {bls.URL_KEYED} and jolts[0][2]["registrationkey"] == "k" * 32


def test_a_refusal_that_quotes_the_key_does_not_repeat_it(monkeypatch):
    monkeypatch.setenv("BLS_API_KEY", "secret-key-value")
    with pytest.raises(ValueError) as caught:
        bls.parse(['{"status": "REQUEST_NOT_PROCESSED", "message": ["the key secret-key-value is invalid"]}'])
    assert "secret-key-value" not in str(caught.value)


def _figures():
    cache = Cache(FIXTURES, offline=True)
    return bls.fetch_rent(cache), mospi_cpi.fetch(cache), job_openings.fetch(cache)


def test_offline_just_after_the_year_turns_gives_the_same_figures(monkeypatch):
    now = _figures()
    for module in (bls, mospi_cpi, job_openings):
        _in_year(monkeypatch, module, 2027)
    assert _figures() == now


@pytest.mark.parametrize("module, fetch, gone, year", [
    (mospi_cpi, mospi_cpi.fetch, "mospi_cpi_housing_2022_", 2026),
    (mospi_cpi, mospi_cpi.fetch, "mospi_cpi_housing_2027_", 2028),
    (job_openings, job_openings.fetch, "bls_jolts_2025_2034", 2026),
    (bls, bls.fetch_rent, "bls_cpi_rent_seha_2027_2036", 2028),
    (bls, bls.fetch, "bls_cpi_2017_2026", 2026),
])
def test_a_missing_file_for_a_year_that_has_begun_stops_the_series(monkeypatch, tmp_path, module, fetch, gone, year):
    for path in FIXTURES.iterdir():
        if not path.name.startswith(gone):
            (tmp_path / path.name).symlink_to(path)
    _in_year(monkeypatch, module, year)
    with pytest.raises(MissingRaw):
        fetch(Cache(tmp_path, offline=True))


def test_a_refusal_for_this_year_never_replaces_the_saved_months(monkeypatch, tmp_path):
    name = "mospi_cpi_housing_2026_p1.json"
    good = (FIXTURES / name).read_bytes()
    (tmp_path / name).write_bytes(good)
    _downloads(monkeypatch, b'{"error": "rate limited"}')
    cache = Cache(tmp_path)
    _in_year(monkeypatch, mospi_cpi, 2026)
    monkeypatch.setattr(mospi_cpi, "FIRST", 2026)
    rows = mospi_cpi.fetch_year(cache, 2026)  # the saved reply is read instead
    cache.commit()
    assert rows == mospi_cpi.parse_page(good.decode())[0]
    assert (tmp_path / name).read_bytes() == good and name in cache.stale


def test_world_bank_years_follow_the_calendar(monkeypatch):
    _in_year(monkeypatch, worldbank_ppp, 2030)
    assert "date=2017:2030" in worldbank_ppp.url()


def _downloads(monkeypatch, body):
    def download(self, req, dest, name):
        self._make_staging(dest.parent)
        dest.write_bytes(body)
        return {}

    monkeypatch.setattr(Cache, "_download", download)


@pytest.mark.parametrize("name, fetch", [
    ("survey.csv", lambda c: archive.archive(c, "https://example.invalid/s", "survey.csv").read_bytes()),
    ("zurich_od5157.csv", home_prices.fetch_ch),
])
def test_a_file_whose_parser_fails_is_never_saved(monkeypatch, tmp_path, name, fetch):
    _downloads(monkeypatch, b"not,what,was,expected\n1,2,3,4\n")

    def job():
        fetch(cache)
        raise ValueError("the parser refused it")

    cache = Cache(tmp_path)
    assert cache.run({"source": job})["source"][1] is not None
    assert not (tmp_path / name).exists()
    cache.commit()
    assert not (tmp_path / name).exists()


def test_a_parsed_published_file_is_saved_at_commit(monkeypatch, tmp_path):
    _downloads(monkeypatch, b"a,b\n")
    cache = Cache(tmp_path)
    assert archive.archive(cache, "https://example.invalid/s", "s.csv").read_bytes() == b"a,b\n"
    assert not (tmp_path / "s.csv").exists()
    cache.commit()
    assert (tmp_path / "s.csv").read_bytes() == b"a,b\n"


def test_sources_writing_at_once_lose_nothing_and_clean_up_once(monkeypatch, tmp_path):
    registered = []
    monkeypatch.setattr(cache_module.atexit, "register", lambda *a: registered.append(a[1]))
    cache = Cache(tmp_path)
    threads = [threading.Thread(target=lambda i=i: [cache.put(f"{i}-{j}.csv", b"x") for j in range(20)])
               for i in range(8)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    assert len(cache.pending) == 160 and registered == [cache._staging]
    cache.commit()
    assert len(list(tmp_path.glob("*.csv"))) == 160

"""The source registry and the glossary: every figure on the site can be traced to a source with stated terms."""
import json

import pytest

from pipeline import registry
from pipeline.config import MANUAL, PUBLIC

FILES = (*registry.STEP_FILES, "home-affordability", "price-checks")


@pytest.fixture(scope="module")
def docs(committed_public):
    return {n: committed_public[n] for n in (*FILES, "sources", "glossary")}


def test_every_source_on_the_site_has_its_terms(docs):
    listed = {s["id"]: s for s in docs["sources"]["meta"]["sources"]}
    for name in FILES:
        for s in docs[name]["meta"]["sources"]:
            assert f"{name}.json" in listed[s["id"]]["used_in"] and listed[s["id"]]["url"] == s["url"]
    assert all(s["licence"] and s["licence_url"] and s["datasets"] for s in listed.values())


def test_no_source_without_a_reading_of_its_terms_reaches_the_site(docs, monkeypatch, tmp_path):
    terms = json.loads((MANUAL / "source_licences.json").read_text())
    del terms["sources"]["ilostat"]
    (tmp_path / "source_licences.json").write_text(json.dumps(terms))
    monkeypatch.setattr(registry, "MANUAL", tmp_path)
    with pytest.raises(ValueError, match="ilostat"):
        registry.make(PUBLIC, "2026-12-25")


def test_the_glossary_covers_every_measure_and_every_city(docs):
    metrics = {m["id"]: m for m in docs["glossary"]["metrics"]}
    for name in registry.STEP_FILES:
        for row in docs[name]["comparison"]:
            entry = next(c for c in metrics[row["measure"]]["countries"] if c["iso3"] == row["country"])
            assert entry["latest"] == str(max(p["year"] for p in row["points"]))
    cities = {(c["iso3"], c["name"]): c for c in docs["glossary"]["cities"]}
    wanted = {(c["iso3"], x["name"]) for c in docs["home-affordability"]["countries"] for x in c["cities"]}
    assert set(cities) == wanted
    charlotte = cities["USA", "Charlotte"]
    assert {"price", "rent", "pay", "costs"} <= set(charlotte) and charlotte["pay"]["latest"] == "2025"
    assert charlotte["price"]["datasets"] == ["B25077"] and charlotte["pay"]["datasets"] == ["B24021"]


def test_a_ratio_names_both_of_its_sources(docs):
    real = next(m for m in docs["glossary"]["metrics"] if m["id"] == "real_pay_index_2019")
    prices = {"oecd_cpi", "bls_cpi", "mospi_cpi"}
    assert all(prices & set(c["source_ids"]) and len(c["source_ids"]) == 2 for c in real["countries"])


def test_a_source_lists_only_its_own_tables(docs):
    owners = registry._owners({n: docs[n] for n in registry.STEP_FILES})
    listed = {s["id"]: s["datasets"] for s in docs["sources"]["meta"]["sources"]}
    wrong = [(sid, d) for sid, ds in listed.items() for d in ds if d not in registry._owned(sid, [d], owners)]
    assert not wrong
    assert listed["bis_rpp"] == ["WS_SPP Q.N.628"]
    assert listed["eurostat_lci"] and listed["statat_vpi"] and listed["gus_cpi"]


def test_the_notice_on_commercial_use_is_in_both_files(docs):
    for name in ("sources", "glossary"):
        assert "Commercial use needs prior written approval" in docs[name]["meta"]["use"]

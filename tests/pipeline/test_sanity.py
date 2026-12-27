"""Known facts the offline fixture build must reproduce exactly. The same facts hold on the committed tables, within a
margin, in `npm run verify:data` (pipeline/data_checks.py known_values)."""
from pipeline import build, data_checks


def test_the_fixture_build_reproduces_the_known_facts(built):
    assert data_checks.known_values(build.read_clean(built[0]), exact=True) == []


def test_the_known_facts_notice_a_wrong_figure(built):
    tables = build.read_clean(built[0])
    for r in tables["living_with_parents"]:
        if r["iso3"] == "USA" and r["year"] == "2026":
            r["at_home_thousands"] = "9000"
    assert data_checks.known_values(tables, exact=True)

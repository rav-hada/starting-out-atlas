"""ASHE pay by age and by city, and two-bedroom rents, on real extracts of the ONS files (December 2026)."""
import io
import json
import zipfile

import pytest

from pipeline.sources import uk_pay, uk_rents_like, xlsx_read

from .conftest import FIXTURES

PAY = FIXTURES.parent / "v2" / "pay"


def rows(name):
    return [{int(k): v for k, v in r.items()} for r in json.loads((PAY / name).read_text())]


@pytest.mark.parametrize("year, annual, weekly", [("2019", 25078, 494.6), ("2022", 27538, 548.1),
                                                   ("2026", 33677.6, 676.8)])
def test_pay_at_22_to_29(year, annual, weekly):
    assert uk_pay.parse_age(rows(f"ashe6_annual_{year}.json"), "Annual pay - Gross") == annual
    assert uk_pay.parse_age(rows(f"ashe6_weekly_{year}.json"), "Weekly pay - Gross") == weekly


def test_the_wrong_table_is_refused():
    with pytest.raises(ValueError, match="unexpected table"):
        uk_pay.parse_age(rows("ashe6_weekly_2026.json"), "Annual pay - Gross")


def test_city_pay_both_years_with_the_old_sheffield_code():
    old, left_old = uk_pay.parse_city(rows("ashe8_annual_2019.json"))
    new, left_new = uk_pay.parse_city(rows("ashe8_annual_2026.json"))
    assert len(old) == len(new) == 24 and not left_old and not left_new
    assert old["Sheffield"] == 28438 and old["London"] == 36851 and new["London"] == 49788.5


def test_a_suppressed_city_is_left_out_and_named():
    table = rows("ashe8_annual_2026.json")
    next(r for r in table if str(r.get(1, "")).strip(" '") == "E07000178")[3] = "x"
    values, left = uk_pay.parse_city(table)
    assert "Oxford" not in values and left == ["Oxford"]


def test_a_missing_city_row_raises():
    table = [r for r in rows("ashe8_annual_2026.json") if str(r.get(1, "")).strip(" '") != "E07000178"]
    with pytest.raises(ValueError, match="Oxford"):
        uk_pay.parse_city(table)


def test_the_revised_edition_wins():
    found = uk_pay.editions((PAY / "ashe6_page.html").read_text())
    assert min(found) == 2019 and found[2025][0] == "revised" and found[2026][0] == "provisional"
    assert found[2025][1].startswith("https://www.ons.gov.uk/file?uri=")


def test_empty_inline_cells_are_dropped():
    ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
    rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    book = io.BytesIO()
    with zipfile.ZipFile(book, "w") as z:
        z.writestr("xl/workbook.xml", f'<workbook xmlns="{ns}" xmlns:r="{rel}"><sheets><sheet name="A" r:id="r1"/>'
                                      "</sheets></workbook>")
        z.writestr("xl/_rels/workbook.xml.rels", '<R><Relationship Id="r1" Target="worksheets/sheet1.xml"/></R>')
        z.writestr("xl/worksheets/sheet1.xml", f'<worksheet xmlns="{ns}"><sheetData><row><c r="A1" t="inlineStr"/>'
                                               '<c r="B1"><v>2</v></c></row></sheetData></worksheet>')
    assert list(xlsx_read.rows(uk_pay.clean(book.getvalue()), "A")) == [{1: 2.0}]


def test_two_bedroom_rent_beside_all_sizes():
    got = {r["city"]: r for r in uk_rents_like.parse_rows(rows("pipr_two_bed.json"))}
    assert len(got) == 24
    london = got["London"]
    assert london["two_bed"] == 2253 and london["all_sizes"] == 2351 and london["flat"] == 2072
    shaped = uk_rents_like.home_rents(list(got.values()))
    assert len(shaped) == 24 and shaped[0]["source_id"] == "ons_pipr" and shaped[0]["value"] == 2253

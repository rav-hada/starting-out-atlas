"""German official flat prices and rents. Fixtures are cut from the real downloads of 25 December 2026; the PDF
snippets below are the text pypdf reads from the report pages."""
import pytest
from tests.pipeline.conftest import FIXTURES

from pipeline.sources import deutschlandatlas as atlas
from pipeline.sources import german_boards as boards

HAMBURG = """Die folgenden Zahlen geben die Mittelwerte der in den jeweiligen Jahren verkauften Eigentumswohnungen an.
Jahr Gesamtkaufpreis [Euro] Alter [Jahre] Wohnfläche [m²] Quadratmeterpreis [Euro] Größe der Stichprobe Anzahl
2019 461.000 38 81 5.310 3.095
2025 515.000 53 76 6.345 3.115
Preise für Standardwohnungen
2025 441.000 674.000
"""
POTSDAM = """Eigentumswohnungen Weiterveräußerungen (in Mehrfamilienhäusern)
durchschnittliche Preise im Vergleich zum Vorjahr
2024 2025 2024 2025 2024 2025 2024 2025
Land Brandenburg 1.032 1.210 69 71 2.945 2.903 208.000  210.000
Stadt Potsdam 250 287 66 73 4.084 4.131 277.000  308.000
Eigentumswohnungen Weiterveräußerungen (in Ein- und Zweifamilienhäusern)
"""
LUEBECK = """Erstverkauf - Wohnungseigentum
2025 59 36.076.685 6.956 4.814 10.974 92
Weiterverkauf - Wohnungseigentum
Jahr Anzahl Verträge Geldvolumen (€) Kaufpreis €/m² Wfl Mittelwert Min* Max* Ø m² Wfl
2024 618 139.436.281 3.377 1.365 7.406 62
2025 723 168.974.816 3.679 1.538 7.715 63
Ø 588 132.506.328 3.367
"""


COLOGNE = """Durchschnittliche Preisentwicklung seit 1989 (stadtweit)
Grundlage der Auswertung bilden alle geeigneten Kauffälle aus den Teilmärkten Weiterverkauf, Erstver-
kauf aus Neubau und Erstverkauf aus Umwandlung im jeweiligen Berichtszeitraum.
2019 3.805 +13,7 % 358
2025 4.709 +4,2 % 443
"""
COLOGNE_CASES = """Von insgesamt 4.772 Kauffällen für Wohnungs- und
Teileigentum im Berichtszeitraum wurden 4.067 Kauffälle (ca. 85%) als „geeignet“ eingestuft."""
WUPPERTAL = """Im Jahr 2025 wurden insgesamt 1.499 Kaufverträge über wiederverkaufte Eigentumswohnungen in der
Für 632 Kaufverträge der insgesamt 1.499 Eigentumswohnungen standen Angaben über Wohnfläche
preis für einen Quadratmeter Eigentumswohnung im Wiederverkauf liegt bei rd. 1.785 €/m² Wohnfläche"""
WUPPERTAL_2019 = """Im Jahr 2019 wurden insgesamt 1.969 Kaufverträge über wiederverkaufte Eigentumswohnungen in der
Für 456 Kaufverträge der insgesamt 1.969 Eigentumswohnungen standen Angaben über Wohnfläche. Der
durchschnittliche Kaufpreis beträgt 1.340 €/m² Wohnfläche bei einer Standardabweichung"""


MUENSTER = """Im Berichtsjahr 2025 wurden 173 Kauffälle aus dem Ersterwerb, 845 Kauffälle aus dem Weiterverkauf
Tabelle 42: Durchschnittspreise nach Art der Veräußerung (nur Normaleigentum)
Jahr
Ersterwerb
€/m² WF
Weiterverkauf
€/m² WF
Umwandlung
€/m² WF
2019 4.834 2.845 4.611
2025 6.615 3.980 6.290"""


def test_nrw_report_texts():
    assert boards.parse_muenster(MUENSTER) == ({2019: 2845, 2025: 3980}, 2025, 845)
    assert boards.parse_cologne(COLOGNE) == {2019: 3805, 2025: 4709}
    assert boards.parse_cologne_cases(COLOGNE_CASES) == 4067
    assert boards.parse_wuppertal(WUPPERTAL) == (2025, 1785, 632)
    assert boards.parse_wuppertal(WUPPERTAL_2019) == (2019, 1340, 456)


def test_report_tables():
    assert boards.parse_hamburg(HAMBURG) == {2019: (5310, 3095), 2025: (6345, 3115)}
    assert boards.parse_brandenburg(POTSDAM) == (2025, 4131, 287)
    assert boards.parse_luebeck(LUEBECK)[2025] == (3679, 723)
    with pytest.raises(ValueError):
        boards.parse_brandenburg(LUEBECK)


def test_a_failure_names_the_city():
    class Gone:
        def get(self, *a, **kw):
            raise OSError("gone")

        file = get

    for fetch, city in ((boards.fetch_hamburg, "Hamburg"), (boards.fetch_potsdam, "Potsdam"),
                        (boards.fetch_luebeck, "Lübeck"), (boards.fetch_nrw, "Cologne")):
        with pytest.raises(ValueError, match=city):
            fetch(Gone())


def test_atlas_rents():
    year = atlas.year_in((FIXTURES / "deutschlandatlas_strings.xml").read_bytes())
    rows = {r["city"]: r["value"] for r in atlas.parse_rents((FIXTURES / "deutschlandatlas_krs.csv").read_bytes(), year)}
    assert year == "2025" and len(rows) == 7 and rows["Berlin"] == 14.09 and rows["Cologne"] == 13.79
    csv_url, book_url = atlas.newest_files((FIXTURES / "deutschlandatlas_page.html").read_text())
    assert csv_url.endswith("KRS1224_HA26.csv") and book_url.endswith("Daten_HA26.xlsx")

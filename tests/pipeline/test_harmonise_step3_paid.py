"""Getting paid: parsers, the standardisation formulas and facts checked on the publishers' own pages."""

import json

import pytest

from pipeline.config import COUNTRIES, MANUAL
from pipeline.harmonise import step3_paid
from pipeline.sources import (destatis_earnings, estat_bsws, eurostat_overburden, oecd_earnings, oecd_wages, ons_rents,
                              xlsx_read)

from .conftest import FIXTURES

NEW = {"IRL", "AUT", "NLD", "ESP", "PRT", "SWE", "POL"}


def raw(name, encoding="utf-8-sig"):
    return (FIXTURES / name).read_text(encoding=encoding)


@pytest.fixture(scope="module")
def rows(built_comparable):
    return {(r["measure"], r["iso3"], r["year"]): r for r in built_comparable("step3_paid")}


def get(rows, measure, iso3, year):
    return rows[(measure.id, iso3, year)]


# --- parsers ----------------------------------------------------------------------------------------

def test_destatis_pay_and_job_tables():
    text = raw("step3_destatis_62361-0047.csv", "latin-1")
    assert destatis_earnings.parse_pay(text) == {2026: {"under25": 14.74, "all": 25.99}}
    jobs = destatis_earnings.parse_jobs(raw("step3_destatis_62111-0003.csv", "latin-1"))
    assert jobs == {2018: {"under25": 2373.0, "all": 38029.0}}
    with pytest.raises(ValueError, match="layout changed"):
        destatis_earnings.parse_pay("Tabelle: x\n2018;unter 20 Jahre;1,0\n")


def test_destatis_matches_press_release_of_16_december_2026():
    # https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/12/PD26_438_621.html
    # April 2026, EU definition: women 23.80 euros an hour, men 27.92.
    line = next(x for x in raw("step3_destatis_62361-0047.csv", "latin-1").splitlines()
                if x.startswith("04/2026;Insgesamt;"))
    assert line.split(";")[3:5] == ["27,92", "23,80"]


def test_bsws_matches_mhlw_summary_for_2025():
    # https://www.mhlw.go.jp/toukei/itiran/roudou/chingin/kouzou/z2025/dl/12.pdf (table 11)
    # Short-time workers, both sexes, yen an hour: up to 19: 1,192; 20-24: 1,287; 25-29: 1,513.
    short = estat_bsws.parse((FIXTURES / "step3_estat_bsws_short_2025.bin").read_bytes(), "short")
    assert [short[a]["hourly_pay"] for a in ("~19", "20~24", "25~29")] == [1192, 1287, 1513]
    assert set(short) == set(estat_bsws.AGES)


def test_bsws_age_labels_and_group_means():
    assert [estat_bsws._age_label(s) for s in ("　　～１９歳", "２０～２４歳", "７０歳～", "男女計", 3.0)] == [
        "~19", "20~24", "70~", None, None]
    general = {a: {"scheduled_pay": 0.0, "hours": 0.0, "workers": 0.0, "bonus": 0.0} for a in estat_bsws.AGES}
    short = {a: {"hourly_pay": 0.0, "workers": 0.0} for a in estat_bsws.AGES}
    general["20~24"] = {"scheduled_pay": 160.0, "hours": 160.0, "workers": 1.0, "bonus": 192.0}  # 1,000 yen
    short["~19"] = {"hourly_pay": 800.0, "workers": 1.0}
    short["25~29"] = {"hourly_pay": 1800.0, "workers": 3.0}
    groups = estat_bsws.hourly_by_group(general, short)
    assert groups == {"youth": (900.0, 20.0), "adult": (1800.0, 30.0)}
    assert estat_bsws.hourly_by_group(general, short, with_bonus=True)["youth"][0] == pytest.approx(950.0)


def test_ons_one_bed_rent_matches_the_bulletin():
    # https://www.ons.gov.uk/economy/inflationandpriceindices/bulletins/privaterentandhousepricesuk/latest
    # Average UK one-bedroom private rent, November 2026: 1,147 pounds a month.
    rents = ons_rents.parse((FIXTURES / "step3_ons_pipr.xlsx").read_bytes())
    by_month = {r["date"]: r["rent"] for r in rents}
    assert rents[0]["date"] == "2015-01" and by_month["2026-11"] == 1147
    assert ons_rents.latest_url(raw("step3_ons_pipr_page.html")).endswith(".xlsx")
    with pytest.raises(ValueError):
        ons_rents.latest_url("<html></html>")


def test_xlsx_column_numbers():
    assert [xlsx_read.column(r) for r in ("A1", "Z3", "AA1", "AB7")] == [0, 25, 26, 27]


def test_oecd_gap_and_german_prices():
    gaps = oecd_earnings.parse_wage_gap(raw("step3_oecd_age_wage_gap.csv"))
    assert {"USA", "CAN", "DEU", "JPN", "FRA", "ITA", "GBR", "BRA", "CHE"} | NEW == {iso for iso, _ in gaps}
    cpi = oecd_earnings.parse_cpi(raw("step3_oecd_cpi_deu.csv"))
    assert cpi["2018-04"] < cpi["2021"] < cpi["2026-04"]


def test_eurostat_overburden_keeps_break_flags():
    data = eurostat_overburden.parse(raw("step3_eurostat_ilc_lvho07a.json"))
    assert {iso for iso, _ in data} == {"DEU", "FRA", "ITA", "GBR", "CHE"} | NEW
    assert max(y for iso, y in data if iso == "GBR") == 2018
    assert data[("DEU", 2020)][1] is True  # EU-SILC moved into the German microcensus


# --- standardisation --------------------------------------------------------------------------------

def test_adult_mean_takes_the_young_out():
    assert destatis_earnings.adult_mean(19.0, 10.0, 0.1) == pytest.approx(20.0)


def test_us_prices_are_carried_one_year_with_bls():
    out = step3_paid._us_cpi({("USA", 2023): 100.0, ("USA", 2024): 110.0, ("CAN", 2025): 1.0},
                             {2024: 300.0, 2025: 330.0})
    assert out[2025] == pytest.approx(121.0) and out[2023] == 100.0


def test_ppp_formula_and_net_pay_flag():
    common = dict(source_id="ilostat", national_definition="x", age=None, break_in_series=False)
    pay = [(iso, 2019, 10.0, "d", common) for iso in ("CAN", "FRA")]
    cpi = {(iso, y): v for iso in ("CAN", "FRA") for y, v in ((2019, 100.0), (2021, 110.0))}
    out = step3_paid._ppp_rows(pay, cpi | {("USA", 2024): 1.0}, {}, {}, {("CAN", 2021): 2.0, ("FRA", 2021): 0.5})
    assert [(r["iso3"], r["value"], r["comparable"]) for r in out] == [("CAN", 5.5, 1), ("FRA", 22.0, 0)]


def test_germany_uses_the_same_definition_in_both_years(rows):
    # 2018: under 25 = 10.56, all = 19.66, under-25 share of jobs 2,373 of 38,029 thousand
    r = get(rows, step3_paid.PAY, "DEU", 2018)
    adult = (19.66 - 2373 / 38029 * 10.56) / (1 - 2373 / 38029)
    assert r["value"] == pytest.approx(100 * 10.56 / adult, abs=0.05)
    assert r["estimate"] == 1 and r["comparable"] == 0 and r["break_in_series"] == 0  # scope mismatch, see adjustment
    assert get(rows, step3_paid.PAY, "DEU", 2026)["break_in_series"] == 1


def test_japan_counts_part_timers(rows):
    r = get(rows, step3_paid.PAY, "JPN", 2025)
    assert 60 < r["value"] < 75 and r["estimate"] == 1
    assert get(rows, step3_paid.PAY, "JPN", 2020)["break_in_series"] == 1


def test_us_age_band_breaks_and_rent(rows):
    r = get(rows, step3_paid.PAY, "USA", 2025)
    assert r["age"] == "16-24" and r["break_in_series"] == 1 and "11-month" in r["adjustment"]
    rent = get(rows, step3_paid.RENT, "USA", 2019)
    assert rent["comparable"] == 0 and rent["estimate"] == 1 and 30 < rent["value"] < 45
    assert 35 < get(rows, step3_paid.RENT, "CAN", 2019)["value"] < 50
    assert get(rows, step3_paid.RENT_INDEX, "USA", 2019)["value"] == 100
    assert get(rows, step3_paid.HOUSE_INDEX, "USA", 2019)["value"] == 100
    assert get(rows, step3_paid.PAY_INDEX, "USA", 2019)["value"] == 100


def test_china_has_no_rows_and_values_are_plausible(rows):
    china = {measure for measure, iso, _ in rows if iso == "CHN"}
    # BIS covers China; NBS gives an all-worker urban pay series; there is no rent or youth-pay series.
    assert china == {step3_paid.HOUSE_INDEX.id, step3_paid.NOMINAL_PAY.id, step3_paid.CPI_INDEX.id,
                     step3_paid.REAL_PAY.id, step3_paid.HOUSING_SQUEEZE.id, step3_paid.MORTGAGE_RATE.id,
                     step3_paid.PAYMENT_INDEX.id, step3_paid.PAYMENT_SQUEEZE.id}
    for (measure, _, _), r in rows.items():
        if "cents_per_adult" in measure:
            assert 30 < r["value"] < 100, r
        if measure == step3_paid.OVERBURDEN.id:
            assert 0 < r["value"] < 40, r
        if measure.endswith("index_2019") and r["year"] == 2019:
            assert r["value"] == 100


def test_committed_table_covers_the_countries_and_story(committed_clean):
    table = committed_clean["comparable_step3_paid"]
    have = {}
    for r in table:
        have.setdefault(r["measure"], set()).add(r["iso3"])
    assert have[step3_paid.PAY.id] == {"USA", "CAN", "DEU", "JPN", "IND", "GBR", "FRA", "ITA", "BRA", "CHE"}
    assert have[step3_paid.PPP.id] == have[step3_paid.PAY.id]
    assert have[step3_paid.FULLTIME.id] == {"USA", "CAN", "DEU", "JPN", "GBR", "FRA", "ITA", "BRA", "CHE"} | NEW
    assert have[step3_paid.RENT.id] == {"USA", "CAN", "GBR"}
    assert have[step3_paid.OVERBURDEN.id] == {"DEU", "FRA", "ITA", "GBR", "CHE"} | NEW
    assert have[step3_paid.HOUSE_INDEX.id] == ALL
    assert "CHN" not in have.get(step3_paid.RENT_INDEX.id, set())
    assert "CHN" not in have.get(step3_paid.PAY_INDEX.id, set())
    for m in (step3_paid.NOMINAL_PAY, step3_paid.CPI_INDEX, step3_paid.REAL_PAY, step3_paid.HOUSING_SQUEEZE):
        assert have[m.id] == ALL, m.id
    assert have[step3_paid.RENT_SQUEEZE.id] == ALL - {"CHN", "IND"}


def test_ireland_pay_check_and_rent_series(committed_clean):
    """Ireland: typed fallback pay check must not repeat main pay series, and rent must come from Eurostat."""
    typed = next(r for r in json.loads((MANUAL / "price_checks.json").read_text())["pay_checks"] if r["iso3"] == "IRL")
    live = next(r for r in committed_clean["pay_checks"] if r["iso3"] == "IRL")
    assert (typed["who"], typed["source"], typed["url"]) == (live["who"], live["source"], live["url"])
    irl = [r for r in committed_clean["comparable_step3_paid"] if r["iso3"] == "IRL"]
    main = {r["source_id"] for r in irl if r["measure"] == "nominal_pay_index_2019"}
    assert main == {"eurostat_lci"} and "lc_lci" not in typed["url"]
    rent = [r for r in irl if r["measure"] == "rent_index_2019"]
    assert rent and {r["source_id"] for r in rent} == {"eurostat"}


# --- Step 3 story: nominal pay, CPI, real pay and the squeeze (2019 = 100) ----------------------------

ALL = set(COUNTRIES)


def test_nbs_release_parser_and_derived_years():
    from pipeline.sources import nbs_wages
    assert nbs_wages.parse(raw("step3_nbs_wage_2025.html")) == (2025, 129441.0, 5331.0)
    parsed = {y: nbs_wages.parse(raw(f"step3_nbs_wage_{y}.html")) for y in nbs_wages.RELEASES}
    wages = nbs_wages.combine(parsed)
    # Published NBS figures: 2019 90,501; 2020 97,379; 2022 114,029 (the last two read from the next release).
    assert {y: v for y, (v, _) in wages.items() if y >= 2019} == {
        2019: 90501, 2020: 97379, 2021: 106837, 2022: 114029, 2023: 120698, 2024: 124110, 2025: 129441}
    assert "2021 release" in wages[2020][1]
    with pytest.raises(ValueError, match="layout changed"):
        nbs_wages.parse("<html>nothing here</html>")
    revised = {**parsed, 2024: (2024, 124110.0, 9999.0)}  # 2023 read two ways must agree
    with pytest.raises(ValueError, match="2023"):
        nbs_wages.combine(revised)


def test_oecd_average_wage_keeps_current_prices_in_national_currency():
    w = oecd_wages.parse(raw("step3_oecd_av_an_wage.csv"))
    assert w[("DEU", 2019)] == (pytest.approx(43670.057), "EUR")
    assert w[("JPN", 2025)][1] == "JPY" and w[("USA", 2019)][1] == "USD"
    assert all(cur != "USD_PPP" for _, cur in w.values())


def test_ilo_25_34_is_used_only_when_one_clean_series_spans_2019_to_latest():
    assert step3_paid._ilo_clean({2018: 1, 2020: 2, 2025: 3}, set(), 2025) == "the ILO series has no 2019 figure"
    assert step3_paid._ilo_clean({y: 1 for y in range(2019, 2023)}, set(), 2025) == "the ILO series stops in 2022"
    assert "changed in 2020, 2025" in step3_paid._ilo_clean({y: 1 for y in range(2019, 2026)}, {2020, 2025}, 2025)
    assert step3_paid._ilo_clean({y: 1 for y in range(2019, 2026)}, {2015}, 2025) is None


def _fake_inputs():
    young = {(iso, y, step3_paid.AGE_25_34, ""): 100.0 + y for iso in ("CAN", "FRA", "IND", "BRA")
             for y in range(2019, 2026)}
    young.update({("DEU", y, step3_paid.AGE_25_34, ""): 1.0 for y in range(2019, 2023)})
    src = {"CAN": "BA:147", "FRA": "BA:148", "IND": "BA:14121", "BRA": "BX:6355", "DEU": "BB:5863"}
    oecd = {(iso, y): (1.0 + y, "X") for iso in ("USA", "DEU", "JPN", "GBR", "ITA", "FRA", "CHE", *NEW) for y in range(2019, 2026)}
    nbs = {y: (1.0 + y, "release") for y in range(2019, 2026)}
    return young, src, oecd, nbs


def test_one_economy_with_a_newer_year_does_not_flip_the_others():
    young, src, oecd, nbs = _fake_inputs()
    young[("CAN", 2026, step3_paid.AGE_25_34, "")] = 200.0
    pay = step3_paid._pay_levels(young, src, set(), oecd, nbs)
    assert pay["CAN"][2] == pay["FRA"][2] == pay["BRA"][2] == "ilostat"  # one year behind CAN: still used
    assert pay["DEU"][2] == "oecd_wages" and "stops in 2022" in pay["DEU"][5]


def test_a_survey_break_falls_back_but_never_drops_an_economy():
    young, src, oecd, nbs = _fake_inputs()
    pay = step3_paid._pay_levels(young, src, {("FRA", 2021), ("IND", 2025)}, oecd, nbs)
    assert set(pay) == ALL
    assert pay["FRA"][2] == "oecd_wages" and "changed in 2021" in pay["FRA"][5]
    # India has no OECD wage: its ILO series stays, not comparable, and stops before the unlinked survey of 2025.
    assert pay["IND"][2] == "ilostat" and pay["IND"][6] is False and pay["IND"][7] == set()
    assert max(pay["IND"][0]) == 2024
    del oecd[("JPN", 2019)]
    with pytest.raises(ValueError, match="JPN"):
        step3_paid._pay_levels(young, src, set(), oecd, nbs)


def test_every_economy_has_one_pay_route_and_the_fallbacks_say_so(rows):
    pay = {}
    for (m, iso, year), r in sorted(rows.items()):
        if m == step3_paid.NOMINAL_PAY.id:
            pay[iso] = r  # the newest year
    assert set(pay) == ALL
    quarterly = {"FRA", "ITA", "ESP", "PRT", "NLD", "AUT", "IRL", "POL"}
    assert {iso: r["year"] for iso, r in pay.items() if r["year"] != 2025} == {
        "IND": 2024, **{iso: 2026 for iso in quarterly | {"GBR", "DEU", "USA"}}}
    by = lambda source: {iso for iso, r in pay.items() if r["source_id"] == source}  # noqa: E731
    assert by("ilostat") == {"CAN", "IND", "BRA"}
    national = {"GBR": "ons_ashe6", "USA": "bls_cps_earnings", "JPN": "estat_bsws", "SWE": "scb_salary"}
    assert {iso: pay[iso]["source_id"] for iso in national} == national
    assert by("eurostat_lci") == quarterly and by("oecd_wages") == {"CHE"} and by("destatis_wage_index") == {"DEU"}
    assert pay["CHN"]["source_id"] == "nbs_wages" and "NON-PRIVATE" in pay["CHN"]["national_definition"]
    for iso, r in pay.items():
        if iso in national:
            assert r["age"] == ("22-29" if iso == "GBR" else "25-34") and r["comparable"] == int(iso != "GBR")
        elif r["source_id"] == "ilostat":
            assert r["age"] == "25-34" and r["comparable"] == int(iso != "IND")
        else:
            assert r["age"] == "all workers" and r["comparable"] == 0 and "All-worker" in r["adjustment"]
    assert "changed in 2021, 2024" in pay["FRA"]["adjustment"]  # Eurostat LFS flags, the same survey
    assert "kept although" in pay["IND"]["adjustment"] and "ends before 2025" in pay["IND"]["adjustment"]
    assert "self-employed" in pay["IND"]["national_definition"]


def test_story_formulas(rows):
    def v(measure, iso, year):
        return rows[(measure.id, iso, year)]["value"]
    for iso in ALL:
        for year in range(2019, 2025 if iso == "IND" else 2026):
            pay, cpi = v(step3_paid.NOMINAL_PAY, iso, year), v(step3_paid.CPI_INDEX, iso, year)
            real = rows[step3_paid.REAL_PAY.id, iso, year]
            assert real["value"] == pytest.approx(100 * real["pay_index"] / real["cost_index"], abs=0.02)
            if iso in ("GBR", "JPN"):  # April and June pay: costs move over the matching twelve months, not calendar years
                q = "Q1" if iso == "GBR" else "Q2"
                assert (real["through"], real["base_through"]) == (f"{year}-{q}", f"2019-{q}")
                assert real["pay_index"] == pytest.approx(pay, abs=0.01)
                continue
            assert real["value"] == pytest.approx(100 * pay / cpi, abs=0.02)
            house = v(step3_paid.HOUSE_INDEX, iso, year)
            assert v(step3_paid.HOUSING_SQUEEZE, iso, year) == pytest.approx(100 * house / pay, abs=0.02)
            if iso not in ("CHN", "IND"):
                rent = v(step3_paid.RENT_INDEX, iso, year)
                assert v(step3_paid.RENT_SQUEEZE, iso, year) == pytest.approx(100 * rent / pay, abs=0.02)
        assert v(step3_paid.REAL_PAY, iso, 2019) == 100
    assert not any(m == step3_paid.REAL_PAY.id and iso == "IND" and year > 2024 for m, iso, year in rows)
    # China has no rent index; India's is CPI housing, a proxy, so it is kept out of the rent squeeze.
    assert not any(m == step3_paid.RENT_SQUEEZE.id and iso in ("CHN", "IND") for m, iso, _ in rows)
    assert (step3_paid.RENT_INDEX.id, "IND", 2025) in rows
    # China, worked by hand: NBS 129,441 / 90,501 yuan; World Bank CPI 132.6 / 125.08.
    assert v(step3_paid.REAL_PAY, "CHN", 2025) == pytest.approx(100 * (129441 / 90501) / (132.6 / 125.08), abs=0.05)


def test_payment_index_moves_with_the_price_and_the_rate(rows):
    payment = {(iso, y) for (m, iso, y) in rows if m == step3_paid.PAYMENT_INDEX.id}
    assert not {iso for iso, _ in payment} & {"IND", "JPN"}  # no 2019 home-loan rate
    for iso, year in payment:
        r = rows[step3_paid.PAYMENT_INDEX.id, iso, year]
        assert r["estimate"] == 1 and (year != 2019 or r["value"] == 100)
        pay = rows.get((step3_paid.NOMINAL_PAY.id, iso, year))
        if pay:
            squeeze = rows.get((step3_paid.PAYMENT_SQUEEZE.id, iso, year))
            if squeeze is None:  # one quarter of loan rates after the US gap is not enough
                assert (iso, year) == ("USA", 2026)
                continue
            if not pay["through"] == r["through"] == squeeze["through"]:
                continue  # the ratio averages the longer series again over its own window (test_periods)
            squeeze = squeeze["value"]
            assert squeeze == pytest.approx(100 * r["value"] / pay["value"], abs=0.02)
    # United States 2025: dearer homes and a rate that rose from 4.33 to 6.42 percent.
    assert rows[step3_paid.PAYMENT_INDEX.id, "USA", 2025]["value"] > rows[step3_paid.HOUSE_INDEX.id, "USA", 2025]["value"]


def test_us_cpi_is_the_bureaus_own_and_bis_breaks_are_marked(rows):
    us = rows[(step3_paid.CPI_INDEX.id, "USA", 2025)]
    assert us["estimate"] == 0 and "bureau's own annual average" in us["adjustment"]
    assert us["through"] == "2025" and us["since"] == ""
    now = rows[(step3_paid.CPI_INDEX.id, "USA", 2026)]  # October 2025 was never collected
    assert (now["since"], now["through"]) == ("2026-Q1", "2026-Q3") and "same months of 2019" in now["adjustment"]
    assert "owners' equivalent rent" in us["national_definition"]
    assert rows[(step3_paid.REAL_PAY.id, "USA", 2024)]["estimate"] == 0
    assert rows[(step3_paid.HOUSE_INDEX.id, "CAN", 2022)]["break_in_series"] == 1
    assert rows[(step3_paid.HOUSE_INDEX.id, "IND", 2022)]["break_in_series"] == 1
    assert rows[(step3_paid.HOUSING_SQUEEZE.id, "IND", 2022)]["break_in_series"] == 1
    assert "70 cities" in rows[(step3_paid.HOUSE_INDEX.id, "CHN", 2025)]["national_definition"]

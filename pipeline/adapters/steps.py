"""The inputs of the four step tables and of their clean tables: one declaration per reply (see pipeline/adapters).

The harmonisers read a reply with `take()` and their fixed survey breaks with `breaks()`, so a new break is declared
here and nowhere else. Flags a publisher sends with the figures (ILO, Eurostat) stay in the data.
`max_age_months` follows data/refresh_schedule.json; `has_2019=False` marks censuses and surveys not run in 2019.
"""
from __future__ import annotations

from ..config import COUNTRIES, EU2
from ..sources import (bis_rpp, bls, census, census_hvs, cps, destatis_earnings, destatis_index, dfe, estat_bsws, estat_census,
                       estat_japan, estat_jp, eurostat, eurostat_lci, eurostat_overburden, eurostat_overqual, eurostat_youth,
                       ibge_census, ibge_ipca, ilostat, ilostat_edu, ilostat_youth, japan_cpi, job_openings, lfs_ca,
                       mortgage_rates, mospi_cpi, national_cpi, nbs_wages, nyfed, oecd_cpi, oecd_earnings, oecd_wages, ons_cpi, ons_lfs,
                       ons_families, ons_rents, pnadc, statcan, statcan_duration, uk_pay, worldbank, worldbank_ppp,
                       youth_pay)
from . import Break, Input, years
from .pay import BREAKS as PAY_BREAKS

HOURLY_AGES = {"AGE_YTHADULT_Y15-24", "AGE_YTHADULT_YGE25"}
ALL, EU = tuple(COUNTRIES), tuple(EU2)


def _input(id, source, countries, module, fetch, max_age_months=None, **kw) -> Input:
    """`source` is the name a failure is reported under; `module.SOURCE` is what the site credits."""
    credits = tuple(module.SOURCES) if hasattr(module, "SOURCES") else (module.SOURCE,)
    return Input(id, source, (countries,) if isinstance(countries, str) else countries, credits, fetch,
                 max_age_months=max_age_months, **kw)


def _ilo(key, *args):
    return lambda cache: ilostat.series(ilostat.fetch(cache, key), *args)


def _ilo_first(key, *args):
    return lambda cache: ilostat.series(ilostat.fetch(cache, key), *args)[0]


def _ilo_youth(key):
    return lambda cache: ilostat_youth.fetch(cache, key)


def _youth(iso3: str):
    return lambda cache: youth_pay.FETCH[iso3](cache)


def _mortgage_rates(cache) -> dict:
    """{iso3: monthly or quarterly rates} of every country whose series reaches back to 2019 (India's does not)."""
    return {iso: mortgage_rates.fetch(cache, iso) for iso in sorted(mortgage_rates.SERIES) if iso != "IND"}


_JAPAN_WINDOW = Break("JPN", "2018", "Job search window goes from the past week to the past month")
_INDIA_PLFS = Break("IND", "2025", "New PLFS sample design (MoSPI press note, 14 May 2025)")
# From 2022 the ILO's Austrian tables use the older ISCED-97 levels, so "advanced" no longer means ISCED 5-8.
_AUSTRIA_ISCED = Break("AUT", "2022", "ILO education tables switch to the older ISCED-97 levels")

INPUTS = (
    # --- clean tables (pipeline/tables.py) ---
    _input("youth_rate", "worldbank", ALL, worldbank, lambda c: worldbank.fetch(c, "youth_rate"), 20),
    _input("all_rate", "worldbank", ALL, worldbank, lambda c: worldbank.fetch(c, "all_rate"), 20),
    _input("neet_share", "worldbank", ALL, worldbank, lambda c: worldbank.fetch(c, "neet_share"), 20),
    _input("cpi_wb", "worldbank", ALL, worldbank, lambda c: worldbank.fetch(c, "cpi"), 20),
    _input("une", "ilostat", ALL, ilostat, _ilo_first("unemployed", {"AGE_YTHADULT_Y15-24"}), 22),
    _input("neet", "ilostat", ALL, ilostat, _ilo_first("neet"), 22),
    _input("hourly_pay", "ilostat", ALL, ilostat, _ilo("hourly_pay", HOURLY_AGES), 22,
           breaks=(Break("PRT", "2021", "Labour force survey redesigned (Eurostat flags it, the ILO pay table does not)"),
                   _INDIA_PLFS)),
    _input("duration", "ilostat", ALL, ilostat,
           _ilo("unemployed_duration", {"AGE_YTHADULT_Y15-24"}, {"DUR_AGGREGATE_TOTAL", "DUR_AGGREGATE_MGE12"}), 22),
    _input("ses", "eurostat", EU, eurostat, lambda c: eurostat.fetch_ses(c), 76, has_2019=False),
    _input("lvps08", "eurostat", EU, eurostat, lambda c: eurostat.fetch_lvps08(c), 22),
    _input("pop_eu", "eurostat", EU, eurostat, lambda c: eurostat.fetch_population(c), 22),
    _input("under", "nyfed", "USA", nyfed, lambda c: nyfed.fetch(c, "underemployment"), 6),
    _input("unemp", "nyfed", "USA", nyfed, lambda c: nyfed.fetch(c, "unemployment"), 6),
    _input("wages", "nyfed", "USA", nyfed, lambda c: nyfed.fetch(c, "wages"), 27),  # yearly
    _input("ad1", "census_ad1", "USA", census, lambda c: census.fetch(c), 15),
    _input("us_rent", "census_hvs", "USA", census_hvs, lambda c: census_hvs.fetch(c), 7),
    _input("cpi_u", "bls_cpi", "USA", bls, lambda c: bls.fetch(c), 16),
    _input("ca_living", "statcan", "CAN", statcan, lambda c: statcan.fetch_living(c), 96, has_2019=False),
    _input("ca_overqual", "statcan", "CAN", statcan, lambda c: statcan.fetch_overqualification(c), 96, has_2019=False),
    _input("ca_rent", "statcan", "CAN", statcan, lambda c: statcan.fetch_rent(c), 6),
    # --- Step 1, getting a job ---
    _input("ilo_unemployed", "ilostat", ALL, ilostat_youth, _ilo_youth("unemployed"), 22,
           breaks=(_JAPAN_WINDOW, _INDIA_PLFS)),
    *[_input(f"ilo_{key}", "ilostat", ALL, ilostat_youth, _ilo_youth(key),
             None if key.startswith(("model_", "un_")) else 22)  # modelled series run into the future
      for key in ilostat_youth.QUERIES if key != "unemployed"],
    *[_input(f"ilo_{key}", "ilostat", ALL, ilostat_youth,
             lambda c, key=key: ilostat_youth.fetch_quarterly(c, key), 16,
             breaks=(_JAPAN_WINDOW, _INDIA_PLFS) if key == "q_unemployed" else ())
      for key in ilostat_youth.QUARTERLY],
    _input("eurostat_neet_q", "eurostat", EU, eurostat_youth, lambda c: eurostat_youth.fetch_neet_quarterly(c), 12),
    _input("eurostat_long_share", "eurostat", EU, eurostat_youth,
           lambda c: eurostat_youth.fetch_long_share(c), 12),
    _input("eurostat_long_counts", "eurostat", EU, eurostat_youth,
           lambda c: eurostat_youth.fetch_long_counts(c), 12),
    _input("ca_duration_months", "statcan", "CAN", statcan_duration,
           lambda c: statcan_duration.fetch_months(c), 6),
    _input("eurostat_breaks", "eurostat", EU, eurostat_youth, lambda c: eurostat_youth.fetch_breaks(c), figures=False),
    _input("eurostat_neet", "eurostat", EU, eurostat_youth, lambda c: eurostat_youth.fetch_neet(c), 22),
    _input("ca_duration", "statcan", "CAN", statcan_duration, lambda c: statcan_duration.fetch(c), 22),
    _input("jp_survey", "estat_japan", "JPN", estat_japan, lambda c: estat_japan.fetch(c), 16),
    _input("jp_survey_q", "estat_japan", "JPN", estat_japan, lambda c: estat_japan.fetch_quarters(c), 8),
    _input("uk_lfs", "ons_lfs", "GBR", ons_lfs, lambda c: ons_lfs.fetch(c), 8,
           breaks=(Break("GBR", "2019", "ONS reweighted the survey from January to March 2019: a step against "
                                        "earlier years"),)),
    _input("job_openings", "bls_jolts", ALL, job_openings, lambda c: job_openings.fetch(c), 16,
           breaks=(Break("SWE", "2024", "Eurostat flags a break in the vacancy series (jvs_q_r21)"),)),
    # --- Step 2, getting a real job ---
    _input("oq_rate", "eurostat_oq", EU, eurostat_overqual, lambda c: eurostat_overqual.fetch_rate(c), 22),
    _input("oq_employed", "eurostat_oq", EU, eurostat_overqual, lambda c: eurostat_overqual.fetch_employed(c), 22),
    _input("cps", "census_cps", "USA", cps, lambda c: cps.fetch(c), 22,
           breaks=(Break("USA", "2020", "New Census occupation list"),)),
    _input("lfs_ca", "statcan_lfs", "CAN", lfs_ca, lambda c: lfs_ca.fetch(c), 22),
    _input("pnadc", "ibge_pnadc", "BRA", pnadc, lambda c: pnadc.fetch(c), 22),
    _input("jp_ess", "estat_jp", "JPN", estat_jp, lambda c: estat_jp.fetch(c), 96, has_2019=False),
    _input("ilo_edu_occupation", "ilostat", ALL, ilostat_edu,
           lambda c: ilostat_edu.fetch(c, ilostat_edu.OCCUPATION), 22, breaks=(_AUSTRIA_ISCED,)),
    _input("ilo_edu_jobless", "ilostat", ALL, ilostat_edu,
           lambda c: ilostat_edu.fetch(c, ilostat_edu.JOBLESS), 22, breaks=(_AUSTRIA_ISCED,)),
    _input("dfe", "dfe_glms", "GBR", dfe, lambda c: dfe.fetch(c)),
    # --- Step 3, getting paid ---
    _input("median_hourly_pay", "ilostat", ALL, ilostat,
           _ilo_first("median_hourly_pay", {"AGE_YTHADULT_Y15-24"}), 22),
    _input("monthly_pay_age", "ilostat", ALL, ilostat,
           _ilo("monthly_pay_age", {"AGE_10YRBANDS_Y25-34"}), 22, breaks=(_INDIA_PLFS,)),
    # Young adults' pay from each country's own statistics, for the countries where it replaces the series above.
    Input("gb_youth_pay", "ons_ashe6", ("GBR",), (uk_pay.SOURCE_AGE,),
          uk_pay.fetch_age, max_age_months=24,  # the newest April figure may be provisional
          breaks=PAY_BREAKS["GBR"]),
    Input("us_youth_pay", "bls_cps_earnings", ("USA",), (youth_pay.SOURCES["USA"],), _youth("USA"), max_age_months=24),
    Input("us_pay_quarters", "bls_cps_earnings", ("USA",), (youth_pay.SOURCES["USA"],), youth_pay.fetch_usa_series,
          max_age_months=9),
    Input("de_wage_index", "destatis_wage_index", ("DEU",), (destatis_index.SOURCE,), destatis_index.fetch,
          max_age_months=9, breaks=(Break("DEU", "2022", "Destatis joined the old and new earnings survey with the "
                                          "ten-year average rate of change", spliced=True),)),
    Input("jp_youth_pay", "estat_bsws", ("JPN",), (youth_pay.SOURCES["JPN"],), _youth("JPN"), max_age_months=24,
          breaks=PAY_BREAKS["JPN"]),
    Input("se_youth_pay", "scb_salary", ("SWE",), (youth_pay.SOURCES["SWE"],), _youth("SWE"), max_age_months=24,
          breaks=PAY_BREAKS["SWE"]),
    Input("mortgage_rates", "mortgage_rates", tuple(sorted(set(mortgage_rates.SERIES) - {"IND"})),
          tuple(mortgage_rates.SOURCES.values()), _mortgage_rates, max_age_months=6),
    _input("de_pay", "destatis_earnings", "DEU", destatis_earnings, lambda c: destatis_earnings.fetch_pay(c),
           has_2019=False, breaks=(Break("DEU", "2022", "Structure of Earnings Survey replaced by the Earnings Survey"),)),
    _input("jp_pay", "estat_bsws", "JPN", estat_bsws, lambda c: estat_bsws.fetch(c),
           breaks=(Break("JPN", "2020", "New estimation method; 2019 is the ministry's own re-working on it",
                        spliced=True),)),
    _input("cpi_de", "oecd_earnings", "DEU", oecd_earnings, lambda c: oecd_earnings.fetch_cpi_de(c), 20),
    _input("wage_gap", "oecd_earnings", ALL, oecd_earnings, lambda c: oecd_earnings.fetch_wage_gap(c), 20),
    _input("ppp", "worldbank", ALL, worldbank_ppp, lambda c: worldbank_ppp.fetch(c), 20),
    _input("uk_rent", "ons_pipr", "GBR", ons_rents, lambda c: ons_rents.fetch(c), 4),
    # Monthly rents and consumer prices, so that each runs to its own newest month.
    _input("oecd_rent", "oecd_cpi", ALL, oecd_cpi, lambda c: oecd_cpi.fetch_rent_monthly(c), 16),
    _input("us_rent_index", "bls_cpi", "USA", bls,
           lambda c: {"monthly": bls.fetch_rent_monthly(c), "annual": bls.fetch_rent(c)}, 4),
    _input("ca_rent_index", "statcan", "CAN", statcan, lambda c: statcan.fetch_cpi_rent_monthly(c), 4),
    _input("uk_rent_index", "ons_cpi", "GBR", ons_cpi, lambda c: ons_cpi.fetch_monthly(c), 4),
    _input("jp_rent_index", "japan_cpi", "JPN", japan_cpi, lambda c: japan_cpi.fetch_monthly(c), 4),
    _input("br_rent_index", "ibge_ipca", "BRA", ibge_ipca, lambda c: ibge_ipca.fetch_monthly(c), 4),
    _input("in_rent_index", "mospi_cpi", "IND", mospi_cpi, lambda c: mospi_cpi.fetch_rent_monthly(c), 16),
    _input("ie_rent_index", "eurostat", tuple(eurostat.RENT_M_GEOS), eurostat,
           lambda c: eurostat.fetch_rent_monthly(c), 4),
    _input("cpi_monthly", "oecd_cpi", ALL, oecd_cpi, lambda c: oecd_cpi.fetch_cpi_monthly(c), 16),
    Input("at_cpi", "statat_vpi", ("AUT",), (national_cpi.SOURCE_AT,), national_cpi.fetch_at, has_2019=False,
          max_age_months=4),
    _input("pl_cpi", "gus_cpi", "POL", national_cpi, lambda c: national_cpi.fetch_pl(c), 4),
    _input("us_cpi_monthly", "bls_cpi", "USA", bls,
           lambda c: {"monthly": bls.fetch_monthly(c), "annual": bls.fetch(c)}, 4),
    _input("in_cpi", "mospi_cpi", "IND", mospi_cpi, lambda c: mospi_cpi.fetch_all_items_monthly(c), 4),
    Input("lci", "eurostat_lci", tuple(eurostat_lci.GEOS), (eurostat_lci.SOURCE,), eurostat_lci.fetch,
          max_age_months=9, breaks=(Break("DEU", "2022", "Destatis changed the earnings survey behind the index "
                                          "and says the effect cannot be quantified"),)),
    _input("house_prices", "bis_rpp", ALL, bis_rpp, lambda c: bis_rpp.fetch_quarterly(c), 9,
           breaks=(Break("CAN", "2022", "BIS links the price index to the MLS index", spliced=True),
                   Break("IND", "2022", "BIS links 10 cities to 18 cities (second quarter)", spliced=True))),
    _input("oecd_wages", "oecd_wages", ALL, oecd_wages, lambda c: oecd_wages.fetch(c), 20),
    _input("nbs_wages", "nbs_wages", "CHN", nbs_wages, lambda c: nbs_wages.fetch(c), 19),
    _input("overburden", "eurostat", EU, eurostat_overburden, lambda c: eurostat_overburden.fetch(c), 22),
    # --- Step 4, getting a life ---
    _input("lvps08_young", "eurostat", EU, eurostat, lambda c: eurostat.fetch_lvps08_young(c), 22),
    _input("pop_breaks", "eurostat", EU, eurostat, lambda c: eurostat.fetch_population_breaks(c), figures=False),
    _input("ca_parents", "statcan", "CAN", statcan, lambda c: statcan.fetch_parent_presence(c), 96, has_2019=False),
    _input("jp_census", "estat_census", "JPN", estat_census, lambda c: estat_census.fetch(c), 96, has_2019=False),
    _input("br_census", "ibge_census", "BRA", ibge_census, lambda c: ibge_census.fetch(c), 96, has_2019=False),
    _input("uk_families", "ons_families", "GBR", ons_families, lambda c: ons_families.fetch(c), 17),
)
BY_ID = {i.id: i for i in INPUTS}
# The inputs of the Step 1 table (getting a job). A break declared on one of them that the publisher does not link
# ends that country's figures from the same source (pipeline/steps.py).
JOBS_INPUTS = (*[f"ilo_{key}" for key in (*ilostat_youth.QUERIES, *ilostat_youth.QUARTERLY)], "eurostat_neet",
               "eurostat_neet_q", "eurostat_long_share",
               "eurostat_long_counts", "ca_duration", "ca_duration_months", "jp_survey",
               "jp_survey_q", "uk_lfs", "job_openings")


def take(cache, id: str):
    """Fetch one input and check it. The newest period it held goes into the manifest."""
    declared = BY_ID[id]
    data = declared.fetch(cache)
    if declared.figures:
        vars(cache).setdefault("newest_of", {})[id] = declared.check(data)
    return data


def breaks(*ids: str) -> set[tuple[str, int]]:
    """{(iso3, year)} of the fixed breaks declared on these inputs."""
    return years(b for i in ids for b in BY_ID[i].breaks)

"""Getting paid: comparable rows for all 18 countries. See pipeline/harmonise/__init__.py for the contract
and docs/comparability/step3_paid.md for the definitions and country notes."""
from __future__ import annotations

import calendar

from ..adapters.steps import BY_ID, take
from ..adapters import first_unlinked
from ..adapters.steps import breaks as declared_breaks
from ..config import BASE_YEAR, COUNTRIES
from ..sources import (bis_rpp, bls, census_hvs, destatis_earnings, destatis_index, estat_bsws, eurostat, eurostat_lci, eurostat_overburden,
                       ibge_ipca, ilostat, japan_cpi, mortgage_rates, mospi_cpi, national_cpi, nbs_wages, oecd_cpi,
                       oecd_earnings, ons_cpi, oecd_wages, ons_rents, statcan, uk_pay, youth_pay)
from ..tables import annual_mean
from . import Measure, row
from .payment import annual_means, monthly_payment, payment_index
from ..windows import NOT_COLLECTED
from .periods import Line, ratio_parts, ratio_since

PAY = Measure("youth_pay_cents_per_adult_dollar", "cents_per_dollar", "15-24",
              "Cents that employees aged 15-24 earn an hour for every 1.00 that employees aged 25 and over "
              "earn: mean gross hourly pay, full-time and part-time, without annual or one-off bonuses.")
FULLTIME = Measure("youth_fulltime_pay_cents_per_adult_dollar", "cents_per_dollar", "15-24",
                   "Cents that full-time employees aged 15-24 earn for every 1.00 that full-time employees "
                   "aged 25-54 earn: mean gross earnings (OECD definition).")
PPP = Measure("youth_hourly_pay_ppp", "ppp_usd_per_hour", "15-24",
              "Mean gross hourly pay of employees aged 15-24 in PPP dollars (household consumption) at 2021 "
              "prices: local pay x (CPI 2021 / CPI of the pay year) / PPP factor 2021.")
RENT = Measure("rent_cents_per_young_dollar", "cents_per_dollar", "15-24",
               "Cents of each dollar of gross pay that the monthly rent of one home takes, for someone aged "
               "15-24 working full time (40 hours a week, 52 weeks a year) at the mean youth hourly pay.")
OVERBURDEN = Measure("young_housing_overburden_per_100", "per_100", "20-29",
                     "People per 100 aged 20-29 who live in a household that spends more than 40% of its "
                     "disposable income on housing (EU-SILC housing cost overburden).")
RENT_INDEX = Measure("rent_index_2019", "index_2019", "all households",
                     "Rent index, 2019 = 100. Actual rentals (COICOP 04.1) where the national office or the "
                     "OECD publishes them; otherwise the closest official rent or housing-rent series.")
HOUSE_INDEX = Measure("house_price_index_2019", "index_2019", "all dwellings",
                      "BIS selected residential property price index, nominal, rebased so that 2019 = 100.")
PAY_INDEX = Measure("youth_pay_index_2019", "index_2019", "15-24",
                    "Youth pay index, 2019 = 100. Median hourly pay of employees aged 15-24 where ILOSTAT "
                    "publishes it; otherwise mean hourly pay, or the national youth pay series.")
# The Step 3 story (Gaurav's approved spec, 22 Dec 2026): five indexes, 2019 = 100, local currency.
NOMINAL_PAY = Measure("nominal_pay_index_2019", "index_2019", "25-34",
                      "Nominal pay index, 2019 = 100: 100 x pay this year / pay in 2019, in local currency, from "
                      "one national series per economy. Ages 25-34 where a clean series exists; otherwise all "
                      "workers, and the row says so.")
CPI_INDEX = Measure("cpi_index_2019", "index_2019", "all households",
                    "Consumer prices, 2019 = 100: 100 x national consumer price index / its 2019 average. A year, or "
                    "the newest four quarters.")
REAL_PAY = Measure("real_pay_index_2019", "index_2019", "25-34",
                   "Real pay, 2019 = 100: 100 x nominal pay index / CPI index. Above 100: pay outpaced prices "
                   "since 2019. Below 100: prices ate into pay.")
HOUSING_SQUEEZE = Measure("housing_squeeze_index_2019", "index_2019", "25-34",
                          "Home price to pay, 2019 = 100: 100 x BIS house price index / nominal pay index. Above "
                          "100: home prices outran pay since 2019. Below 100: pay outran home prices.")
RENT_SQUEEZE = Measure("rent_squeeze_index_2019", "index_2019", "25-34",
                       "Rent to pay, 2019 = 100: 100 x rent index / nominal pay index. Above 100: rents outran "
                       "pay since 2019. Below 100: pay outran rents.")
MORTGAGE_RATE = Measure("mortgage_rate", "percent_a_year", "all borrowers",
                        "Average interest rate on new home loans, percent a year: the mean of a year or of the newest "
                        "four quarters. Which loan differs by country and is named.")
PAYMENT_INDEX = Measure("payment_index_2019", "index_2019", "all dwellings",
                        "Monthly loan payment for the same home, 2019 = 100: the house price index times the payment "
                        "on 1 borrowed over 30 years at that year's loan rate. The deposit share is the same in both "
                        "years.")
PAYMENT_SQUEEZE = Measure("payment_squeeze_index_2019", "index_2019", "25-34",
                          "Monthly loan payment to pay, 2019 = 100: 100 x payment index / nominal pay index. Above "
                          "100: the payment for the same home outran pay since 2019.")
MEASURES: dict[str, Measure] = {m.id: m for m in (REAL_PAY, HOUSING_SQUEEZE, RENT_SQUEEZE, MORTGAGE_RATE,
                                                 PAYMENT_INDEX, PAYMENT_SQUEEZE, NOMINAL_PAY, CPI_INDEX,
                                                 HOUSE_INDEX, RENT_INDEX, PAY, FULLTIME, PPP, RENT, OVERBURDEN,
                                                 PAY_INDEX)}

PPP_YEAR = 2021  # the latest International Comparison Program benchmark
HOURS_PER_MONTH = 40 * 52 / 12  # a full-time month, the same in every country
YOUNG, ADULT = "AGE_YTHADULT_Y15-24", "AGE_YTHADULT_YGE25"
ILO_DATASET = "EAR_EHRA_SEX_AGE_NB_A"
NET_PAY = {"FRA", "ITA", "PRT"}  # these surveys record take-home pay

ILO_DEFINITION = {
    "USA": "Current Population Survey: usual gross pay of employees aged 16-24 and 25 and over, per hour "
           "as derived by the ILO.",
    "CAN": "Labour Force Survey: usual gross hourly wages of employees aged 15-24 and 25 and over.",
    "GBR": "Labour Force Survey: gross pay per hour of employees aged 15-24 and 25 and over (the survey "
           "asks about work from age 16).",
    "FRA": "INSEE Employment Survey: monthly NET pay (after social contributions) as reported by "
           "employees, per hour as derived by the ILO.",
    "IND": "Periodic Labour Force Survey: earnings of employees per hour as derived by the ILO.",
    "ITA": "Istat Labour Force Survey: monthly NET take-home pay of employees, per hour as derived by the "
           "ILO. The series stops in 2020.",
    "CHE": "Swiss Labour Force Survey: gross earnings of employees, per hour as derived by the ILO. Apprentices "
           "count as employees, and many people aged 15-24 are apprentices on low pay.",
    "BRA": "Continuous PNAD household survey: usual pay of employees from the main job, per hour as derived "
           "by the ILO.",
}
DE_DEFINITION = {
    2018: "Structure of Earnings Survey, April: mean gross hourly pay without special payments, all "
          "employees including part-time (gender pay gap definition: firms with 10 or more employees, "
          "public administration left out).",
}
DE_LATER = ("Earnings Survey (Verdiensterhebung), April: mean gross hourly pay without special payments, all "
            "employees including part-time (gender pay gap definition: firms with 10 or more employees, "
            "public administration left out).")
JP_DEFINITION = ("Basic Survey on Wage Structure, June: scheduled cash pay (no overtime, no annual bonus) of "
                 "general and short-time workers at private workplaces with 10 or more employees.")
US_2025 = " 2025 is the ILO's 11-month average: October was not collected (federal shutdown)."


def _pay_rows(values, breaks, de, jp):
    """The reference ratio, plus the youth hourly pay behind it for the PPP measure."""
    ratios, pay = [], []
    for iso in ILO_DEFINITION:
        for year in sorted({k[1] for k in values if k[0] == iso}):
            young, adult = values.get((iso, year, YOUNG, "")), values.get((iso, year, ADULT, ""))
            if not young or not adult:
                continue
            note = "Youth hourly mean divided by the 25-and-over hourly mean."
            if iso in NET_PAY:
                note += " Net pay: progressive tax makes the ratio a little higher than on gross pay."
            if iso == "USA":
                note += " The survey starts at 16, so the young group is 16-24."
                note += US_2025 if year == 2025 else ""
            common = dict(source_id=ilostat.SOURCE["id"], national_definition=ILO_DEFINITION[iso],
                          age="16-24" if iso == "USA" else None, break_in_series=(iso, year) in breaks)
            if iso in NET_PAY:  # progressive tax narrows net gaps, so a net ratio is not a gross one
                note = (note + " " if note else "") + "Net (take-home) pay in this survey; the reference is gross pay."
            ratios.append(row(PAY, iso, year, round(100 * young / adult, 1), dataset=ILO_DATASET,
                              adjustment=note, comparable=iso not in NET_PAY, **common))
            pay.append((iso, year, young, ILO_DATASET, common))

    new_survey = max(y for _, y in declared_breaks("de_pay"))  # its first year in the data carries the break
    for year, d in sorted(de.items()):
        share = d["jobs_under25"] / d["jobs_all"]
        adult = destatis_earnings.adult_mean(d["all"], d["under25"], share)
        common = dict(source_id=destatis_earnings.SOURCE["id"], age=None, through=f"{year}-04",  # April pay
                      national_definition=DE_DEFINITION.get(year, DE_LATER),
                      break_in_series=year == min(y for y in de if y >= new_survey))
        ratios.append(row(PAY, "DEU", year, round(100 * d["under25"] / adult, 1), dataset=d["tables"],
                          estimate=True, comparable=False,
                          adjustment="Under-25 mean divided by the 25-and-over mean, which is "
                          "worked out from the all-ages mean and the under-25 share of jobs (share taken "
                          "without apprentices). Not comparable: the pay tables cover firms with 10 or more "
                          "staff outside farming and public administration, while the job shares cover the "
                          "whole economy, and jobs rather than paid hours weight the means.", **common))
        pay.append(("DEU", year, d["under25"], d["tables"].split(" ")[0], common))

    for year, d in sorted(jp.items()):
        groups = estat_bsws.hourly_by_group(d["general"], d["short"])
        dataset = f"BSWS {year} table 1, general and short-time workers (statInfId {', '.join(d['ids'])})"
        common = dict(source_id=estat_bsws.SOURCE["id"], age=None, national_definition=JP_DEFINITION,
                      break_in_series=("JPN", year) in declared_breaks("jp_pay"))
        ratios.append(row(PAY, "JPN", year, round(100 * groups["youth"][0] / groups["adult"][0], 1),
                          dataset=dataset, estimate=True, adjustment="General workers: scheduled pay divided "
                          "by scheduled hours in each age band. Combined with short-time workers' hourly pay, "
                          "weighted by head count. Under 25 divided by 25 and over. Annual bonuses, large in "
                          "Japan, are left out; counting them would widen the gap. The survey covers firms "
                          "with 10 or more regular employees.", **common))
        pay.append(("JPN", year, groups["youth"][0], dataset, common))
    return ratios, pay


def _fulltime_rows(gaps):
    return [row(FULLTIME, iso, year, round(100 - gap, 1), source_id=oecd_earnings.SOURCE["id"],
                dataset="DSD_EARNINGS@AGE_WAGE_GAP, Y_PA_WP, mean",
                national_definition="OECD earnings database: gross earnings of full-time dependent employees; "
                                    "national survey, pay period and full-time cut-off differ by country.",
                adjustment="100 minus the OECD youth to prime-age wage gap (percent).")
            for (iso, year), gap in sorted(gaps.items())]


def _us_cpi(cpi_wb, cpi_u):
    """World Bank CPI for the USA stops a year early; carry it forward with BLS CPI-U (the same index)."""
    out = {y: v for (iso, y), v in cpi_wb.items() if iso == "USA"}
    last = max(out)
    for y in sorted(cpi_u):
        if y > last and last in cpi_u:
            out[y] = out[last] * cpi_u[y] / cpi_u[last]
    return out


def _ppp_rows(pay, cpi_wb, cpi_u, cpi_de, ppp):
    out = []
    cpi_us = _us_cpi(cpi_wb, cpi_u)
    for iso, year, young, dataset, common in pay:
        factor = ppp.get((iso, PPP_YEAR))
        if iso == "DEU":  # April pay, April prices
            base, now = cpi_de.get(str(PPP_YEAR)), cpi_de.get(f"{year}-04")
            prices = "OECD CPI, April of the pay year"
        else:
            series = cpi_us if iso == "USA" else {y: v for (i, y), v in cpi_wb.items() if i == iso}
            base, now = series.get(PPP_YEAR), series.get(year)
            prices = "World Bank CPI" + (", carried to 2025 with BLS CPI-U" if iso == "USA" and year > 2024 else "")
        if not (factor and base and now):
            continue
        note = f"Youth hourly pay x CPI {PPP_YEAR} / CPI {year} ({prices}) / World Bank PPP factor {PPP_YEAR}."
        if iso in NET_PAY:
            note += " Net pay, so the level is lower than gross pay elsewhere."
        out.append(row(PPP, iso, year, round(young * base / now / factor, 2),
                       dataset=f"{dataset}; CPI; PA.NUS.PRVT.PP", adjustment=note,
                       comparable=iso not in NET_PAY, estimate=True, **common))
    return out


def _rent_rows(values, breaks, us_rent, ca_rent, uk_rent):
    sources = {
        "USA": (annual_mean(us_rent, "date", "rent", 4), census_hvs.SOURCE["id"], "histtab11.xlsx, Table 11A",
                "Census Bureau Housing Vacancy Survey: median asking rent of vacant homes for rent, all sizes, not one bedroom."),
        "CAN": (annual_mean([r for r in ca_rent if r["measure"] == "asking"], "date", "rent", 4),
                statcan.SOURCE["id"], "46-10-0092",
                "Statistics Canada: average asking rent of a one-bedroom apartment in all census "
                "metropolitan areas (experimental series)."),
        "GBR": (annual_mean(uk_rent, "date", "rent", 12), ons_rents.SOURCE["id"], "PIPR Table 1, one bedroom",
                "ONS Price Index of Private Rents: average rent paid for a one-bedroom private tenancy, "
                "new and ongoing."),
    }
    out = []
    for iso, (rents, source_id, dataset, definition) in sources.items():
        for year, (rent, _, full_year) in rents.items():
            hourly = values.get((iso, year, YOUNG, ""))
            if not full_year or not hourly:
                continue
            out.append(row(RENT, iso, year, round(100 * rent / (hourly * HOURS_PER_MONTH), 1),
                           source_id=source_id, dataset=f"{dataset}; ILOSTAT {ILO_DATASET}",
                           national_definition=definition,
                           adjustment="Year average of monthly rent divided by youth mean hourly pay (ILOSTAT) "
                                      "x 40 hours x 52 weeks / 12. Gross pay, one earner. The rent concept "
                                      "differs between the three countries." + (US_2025 if (iso, year) ==
                                                                                ("USA", 2025) else ""),
                           age="16-24" if iso == "USA" else None, comparable=False, estimate=True,
                           break_in_series=(iso, year) in breaks))
    return out


def _spliced(breaks, iso: str) -> set[int]:
    """Years of breaks the publisher links itself: kept, and flagged in the row."""
    return {int(b.period[:4]) for b in breaks if b.iso3 == iso and b.spliced}


def _until_break(levels: dict[int, float], breaks, iso: str) -> dict[int, float]:
    end = first_unlinked(breaks, iso)
    return levels if end is None else {y: v for y, v in levels.items() if y < end}


def _rebase(levels: dict[int, float]) -> dict[int, float]:
    """Rebase a year -> level map so that 2019 = 100. Years before 2019 are kept for the series."""
    base = levels.get(2019)
    if not base:
        return {}
    return {y: 100.0 * v / base for y, v in levels.items() if v}


def _index_rows(measure, iso, levels, *, source_id, dataset, definition, adjustment,
                comparable=True, estimate=False, breaks=frozenset()):
    out = []
    for year, value in sorted(_rebase(levels).items()):
        if year < 2019:
            continue
        out.append(row(measure, iso, year, round(value, 2), source_id=source_id, dataset=dataset,
                       national_definition=definition, adjustment=adjustment,
                       comparable=comparable, estimate=estimate, break_in_series=year in breaks))
    return out


OECD_RENT = ("DEU", "CHE", "FRA", "ESP", "NLD", "PRT", "SWE")
HICP_RENT = ("ITA", "AUT", "POL", "IRL")
_REBASED = "Rebased so that 2019 = 100."


US_GAP = ("October 2025 was never collected, so 2026 is January to the newest quarter against the same months of "
          "2019.")


def _rent_lines(oecd, hicp, us, ca, uk, jp, br, ind):
    """{iso: (line, source_id, dataset, definition, adjustment, comparable)}: one rent index per country, month by
    month. China has no open 2019 rent index."""
    out = {
        "USA": (Line(us["monthly"], us["annual"], gap=NOT_COLLECTED["USA"]), bls.SOURCE["id"], "CUUR0000SEHA",
                "BLS CPI-U rent of primary residence, monthly.",
                _REBASED + " " + US_GAP + " 2025 is the bureau's own annual average.", True),
        "CAN": (Line(ca), statcan.SOURCE["id"], "18-10-0004-01 v41691052", "Statistics Canada CPI rent, monthly.",
                _REBASED, True),
        "GBR": (Line(uk), ons_cpi.SOURCE["id"], "D7CE", "ONS CPI 04.1 actual rentals for housing, monthly.",
                _REBASED, True),
        "JPN": (Line(jp), japan_cpi.SOURCE["id"], "CPI 家賃, 2015-base spliced to 2020-base",
                "Statistics Bureau CPI national rent (家賃), monthly.",
                "2015-base and 2020-base files spliced on 2020, then rebased so that 2019 = 100.", True),
        "BRA": (Line(br), ibge_ipca.SOURCE["id"], "IPCA 2101001 Aluguel residencial",
                "IBGE IPCA residential rent, monthly changes chained to an index.",
                "Monthly changes chained from January 2019, then rebased so that 2019 = 100.", True),
        "IND": (Line(ind), mospi_cpi.SOURCE["id"], "CPI 2012 Housing, Urban, All India",
                "MOSPI CPI Housing group, Urban, All India. Rural Housing is unpublished.",
                _REBASED + " Housing, not COICOP 04.1 actual rentals. The 2012 base ends in December 2025 and is not "
                "chained to the 2024 base.", False),
    }
    for iso in OECD_RENT:
        out[iso] = (Line(oecd.get(iso, {})), oecd_cpi.SOURCE["id"], "DSD_PRICES CP041, monthly",
                    "OECD CPI CP041 actual rentals for housing, national index, monthly.", _REBASED, True)
    for iso in HICP_RENT:
        why = (" The OECD series is not used for Ireland: it also contains mortgage interest." if iso == "IRL"
               else " The national rent series the OECD carries stops at December 2025." if iso != "ITA" else "")
        out[iso] = (Line(hicp.get(iso, {})), eurostat.SOURCE["id"], "prc_hicp_minr CP041",
                    "Eurostat harmonised CPI CP041 actual rentals for housing, monthly.", _REBASED + why, True)
    return out


def _line_rows(measure, iso, line, *, source_id, dataset, definition, adjustment, comparable=True, estimate=False,
               breaks=frozenset(), age=None):
    """2019 = 100 rows of one line: full years, and the newest four quarters."""
    return [row(measure, iso, year, round(value, 2), age=age, source_id=source_id, dataset=dataset,
                national_definition=definition, adjustment=adjustment, comparable=comparable, estimate=estimate,
                break_in_series=year in breaks, through=through, since=line.since(year),
                provisional=line.early(year, through, line.since(year)))
            for year, (value, through) in line.index().items()]


def _rent_index_rows(lines):
    out = []
    for iso, (line, source_id, dataset, definition, adjustment, comparable) in lines.items():
        out.extend(_line_rows(RENT_INDEX, iso, line, source_id=source_id, dataset=dataset, definition=definition,
                              adjustment=adjustment, comparable=comparable, estimate=iso in {"BRA", "JPN"}))
    return out


# What the BIS "selected" series is in each economy (BIS data documentation, pp_selected_documentation.pdf,
# read 22 Dec 2026), and the year its compilation changed inside the 2019-latest window.
BIS_COVERAGE = {
    "USA": ("national", "existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR)"),
    "CAN": ("national", "Residential Property Price Index to 2021, MLS Home Price Index from 2022"),
    "CHN": ("70 cities", "existing homes in 70 large and medium cities (BIS from NBS city indexes)"),
    "DEU": ("national", "Destatis House Price Index, all dwellings"),
    "JPN": ("national", "all dwellings, quality-adjusted (MLIT)"),
    "IND": ("10 cities, then 18", "new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI)"),
    "GBR": ("national", "all dwellings, per dwelling (ONS)"),
    "FRA": ("national", "all dwellings, quality-adjusted (INSEE)"),
    "ITA": ("national", "all dwellings, quality-adjusted (Bank of Italy, Istat)"),
    "BRA": ("metropolitan areas", "new and existing homes in metropolitan areas (Central Bank of Brazil)"),
    "CHE": ("national", "all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office)"),
    "IRL": ("national", "all dwellings, quality-adjusted (Central Statistics Office)"),
    "AUT": ("national", "all dwellings (Central Bank of Austria)"),
    "NLD": ("national", "all dwellings, quality-adjusted (Statistics Netherlands, NVM)"),
    "ESP": ("national", "all dwellings, quality-adjusted (Eurostat on INE data)"),
    "PRT": ("national", "all dwellings, based on sales (INE)"),
    "SWE": ("national", "all dwellings (Statistics Sweden)"),
    "POL": ("national", "new and existing flats only (Statistics Poland)"),
}


def _house_lines(bis):
    """{iso: line} of the quarterly BIS index, ended before any unlinked break."""
    breaks = BY_ID["house_prices"].breaks
    return {iso: Line(bis[iso]).until(first_unlinked(breaks, iso)) for iso in COUNTRIES if iso in bis}


def _house_index_rows(lines):
    out, breaks = [], BY_ID["house_prices"].breaks
    for iso, line in lines.items():
        area, what = BIS_COVERAGE[iso]
        out.extend(_line_rows(
            HOUSE_INDEX, iso, line, source_id=bis_rpp.SOURCE["id"], dataset="WS_SPP Q.N.628",
            definition=f"BIS selected residential property prices, nominal, quarterly; {area}: {what}.",
            adjustment=_REBASED, estimate=True, breaks=_spliced(breaks, iso)))
    return out


# --- Step 3 story: nominal pay, prices, real pay and the housing squeeze, all 2019 = 100 ------------

AGE_25_34, AGE_ALL = "AGE_10YRBANDS_Y25-34", "AGE_YTHADULT_YGE15"
EMTA = "EAR_EMTA_SEX_AGE_NB_A"
# The sneaky definition checks behind each economy's pay series (gross or net, mean or median, who is in).
ILO_PAY_DEFINITION = {
    "USA": "Current Population Survey: usual gross pay of employees, mean, full- and part-time.",
    "CAN": "Labour Force Survey: usual gross pay of employees, mean, full- and part-time, monthly as derived "
           "by the ILO.",
    "FRA": "INSEE Employment Survey: monthly NET pay (after social contributions) reported by employees, mean, "
           "full- and part-time.",
    "IND": "Periodic Labour Force Survey: earnings of employees (regular salaried and casual), mean. The "
           "self-employed, about half of Indian workers, are not in it.",
    "BRA": "Continuous PNAD: usual gross pay of employees from the main job, mean, full- and part-time.",
    "GBR": "Labour Force Survey: gross pay of employees, mean.",
    "CHE": "Swiss Labour Force Survey: gross pay of employees, apprentices included, mean.",
    "ITA": "Istat Labour Force Survey: monthly net pay of employees, mean.",
    "DEU": "EU-SILC: gross monthly earnings of employees, mean.",
}
OECD_PAY_DEFINITION = ("OECD average annual wage: national-accounts wage bill per full-time-equivalent employee, "
                       "gross, mean, all ages and sectors. Part-time work is counted as a share of a full-time "
                       "job, so a shift to part-time does not lower it.")
NBS_PAY_DEFINITION = ("NBS average yearly wage of employed persons in urban NON-PRIVATE units (state, collective, "
                      "joint-stock and foreign-invested units with 5 or more staff), gross, mean, all ages. Private "
                      "firms, the self-employed and rural work are left out.")
LCI_PAY_DEFINITION = ("Eurostat labour cost index, wages and salaries per hour worked, gross, all ages, industry, "
                      "construction and services (NACE B to S), public sector included in most of them.")
# Basket differences worth knowing when reading the CPI and real-pay rows.
CPI_BASKET = {
    "USA": "CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent).",
    "CAN": "Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, "
           "so rate rises in 2022-2023 lifted it.",
    "CHN": "China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.",
    "DEU": "German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.",
    "JPN": "Japan's CPI includes an imputed rent for owner-occupied homes.",
    "IND": "India's CPI prices housing (rents) in towns only; rural housing is not priced.",
    "GBR": "For the UK the index is CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).",
    "FRA": "French CPI leaves out owner-occupied housing.",
    "ITA": "Italian CPI leaves out owner-occupied housing.",
    "BRA": "IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.",
    "CHE": "Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory "
           "health-insurance premiums, which rose sharply, are not in it.",
    "IRL": "Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; "
           "the EU HICP leaves it out.",
    "AUT": "Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.",
    "NLD": "Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.",
    "ESP": "Spanish CPI leaves out owner-occupied housing.",
    "PRT": "Portuguese CPI leaves out owner-occupied housing.",
    "SWE": "Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate "
           "rises in 2022-2023 lifted it.",
    "POL": "Polish CPI leaves out owner-occupied housing.",
}


def _ilo_clean(levels: dict[int, float], breaks: set[int], latest_needed: int, source: str = "") -> str | None:
    """None when the ILO 25-34 series is usable for 2019-latest, else the reason it is not."""
    if 2019 not in levels:
        return "the ILO series has no 2019 figure"
    years = sorted(y for y in levels if y >= 2019)
    if years[-1] < latest_needed:
        return f"the ILO series stops in {years[-1]}"
    if years != list(range(2019, years[-1] + 1)):
        return "the ILO series has gaps after 2019"
    if source.startswith("BB:"):
        return "the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros"
    inside = sorted(y for y in breaks if 2019 < y <= years[-1])
    if inside:
        return f"the survey changed in {', '.join(map(str, inside))}"
    return None


# Countries whose own statistics give young adults' pay year by year with 2019 in it: these replace the rules below.
# iso3 -> (input, ages, source, dataset, definition, comparable)
YOUTH_SERIES = {
    "GBR": ("gb_youth_pay", "22-29", uk_pay.SOURCE_AGE, "ASHE table 6, ages 22 to 29",
            "Annual Survey of Hours and Earnings: median gross annual pay of full-time employees aged 22 to 29 in the "
            "same job for over a year.", False),
    "USA": ("us_youth_pay", "25-34", youth_pay.SOURCES["USA"], "LEU0252888500, annual average",
            "Current Population Survey: median usual weekly pay of full-time wage and salary workers aged 25 to 34, "
            "gross.", True),
    "JPN": ("jp_youth_pay", "25-34", youth_pay.SOURCES["JPN"], "BSWS general workers, ages 25 to 34",
            "Basic Survey on Wage Structure: mean pay of full-time employees aged 25 to 34 at private firms of 10 or "
            "more, June pay times 12 plus bonuses.", True),
    "SWE": ("se_youth_pay", "25-34", youth_pay.SOURCES["SWE"], "AM0110 LonYrkeAlder4A and 4AN, ages 25 to 34",
            "Salary structure statistics: mean monthly salary at full time of employees aged 25 to 34, all sectors.",
            True),
}


def _youth_pay_levels(replies: dict[str, list[dict]]) -> dict:
    """The entries of `_pay_levels` for YOUTH_SERIES, from {iso3: reply of its input}."""
    out = {}
    for iso, rows in replies.items():
        input_id, age, source, dataset, definition, comparable = YOUTH_SERIES[iso]
        key = "annual" if iso == "GBR" else "value"
        breaks = BY_ID[input_id].breaks
        levels = _until_break({r["year"]: r[key] for r in rows if r.get("age", age) == age}, breaks, iso)
        notes = [f"{b.period}: {b.what}." for b in breaks if b.iso3 == iso]
        early = sorted(r["year"] for r in rows if r.get("edition") == "provisional")
        if early:
            notes.append(f"The {', '.join(map(str, early))} figure is provisional.")
        note = " ".join([f"Ages {age} from the national statistics. Rebased so that 2019 = 100.", *notes])
        out[iso] = (levels, age, source["id"], dataset, definition, note, comparable, _spliced(breaks, iso))
    return out


def _pay_levels(emta, emta_src, emta_breaks, oecd, nbs, youth=None, lci=None, lci_breaks=frozenset(),
                national=None):
    """One nominal pay series per economy:
    {iso: (levels, age, source_id, dataset, definition, note, comparable, breaks)}.

    Rule (one consistent series per economy, 2019 to the latest year): ILOSTAT mean monthly earnings at
    25-34 when one survey covers 2019-latest with no break; otherwise the OECD average annual wage; for
    China, which neither covers, the NBS urban non-private wage. An economy with no all-worker fallback
    keeps its ILOSTAT 25-34 series, marked not comparable with its breaks, rather than being dropped.
    `emta_breaks` holds (iso, year) survey changes: ILO flags plus the same labour-force surveys' breaks
    known from Step 1 (Eurostat LFS flags, India's 2025 PLFS redesign)."""
    # One year of slack, so a single economy publishing a newer year does not flip the others to the
    # fallback; a series that stopped earlier (Germany's ends in 2022) still fails.
    latest_needed = max(y for (_, y, _, _) in emta) - 1
    out = dict(youth or {})
    declared = BY_ID["monthly_pay_age"].breaks
    for iso in COUNTRIES:
        if iso in out:
            continue
        young = {y: v for (c, y, a, _), v in emta.items() if c == iso and a == AGE_25_34}
        why_not = (_ilo_clean(young, {y for (c, y) in emta_breaks if c == iso}, latest_needed, emta_src.get(iso, ""))
                   if young else "the ILO publishes no 25-34 earnings series")
        net = (" Net (take-home) pay: tax and contribution changes move it, so it is not on the gross "
               "reference." if iso in NET_PAY else "")
        if why_not is None:
            out[iso] = (young, "25-34", ilostat.SOURCE["id"], f"{EMTA}, {AGE_25_34} ({emta_src[iso]})",
                        ILO_PAY_DEFINITION[iso], "Ages 25-34 from ILOSTAT. Rebased so that 2019 = 100." + net,
                        iso not in NET_PAY, set())
            continue
        if national and iso in national:  # a national quarterly pay index its publisher links over 2019 to now
            series, source_id, dataset, definition, linked = national[iso]
            out[iso] = (Line(series).cal, "all workers", source_id, dataset, definition,
                        f"All-worker pay, not 25-34: {why_not}. Rebased so that 2019 = 100. {linked}", False, {2022})
            continue
        quarterly = (lci or {}).get(iso, {})
        broken = sorted(int(q[:4]) for c, q in lci_breaks if c == iso and int(q[:4]) > 2019)
        index = Line(quarterly).cal
        if 2019 in index and not broken:
            out[iso] = (index, "all workers", eurostat_lci.SOURCE["id"],
                        "lc_lci_r2_q, B-S, D11 wages and salaries, I20, calendar adjusted", LCI_PAY_DEFINITION,
                        f"All-worker pay per hour, not 25-34: {why_not}. Rebased so that 2019 = 100.", False, set())
            continue
        levels = {y: v for (c, y), (v, _) in oecd.items() if c == iso}
        if 2019 in levels:
            cur = next(u for (c, _), (_, u) in oecd.items() if c == iso)
            out[iso] = (levels, "all workers", oecd_wages.SOURCE["id"],
                        f"DSD_EARNINGS@AV_AN_WAGE, {cur}, current prices", OECD_PAY_DEFINITION,
                        f"All-worker fallback, not 25-34: {why_not}. Rebased so that 2019 = 100.", False, set())
        elif iso == "CHN" and 2019 in nbs:
            out[iso] = ({y: v for y, (v, _) in nbs.items()}, "all workers", nbs_wages.SOURCE["id"],
                        "Average wage of employed persons in urban non-private units (yearly releases)",
                        NBS_PAY_DEFINITION, "All-worker fallback, not 25-34: no 25-34 pay series is published. "
                        "2020 and 2022 are read from the next year's release (figure minus its increase). "
                        "Rebased so that 2019 = 100.", False, set())
        elif young and 2019 in young:
            breaks = {y for (c, y) in emta_breaks if c == iso and y > 2019}
            end = first_unlinked(declared, iso)
            stopped = f" It ends before {end}, when the survey changed with no link to the old figures." if end else ""
            out[iso] = (_until_break(young, declared, iso), "25-34", ilostat.SOURCE["id"],
                        f"{EMTA}, {AGE_25_34} ({emta_src[iso]})", ILO_PAY_DEFINITION[iso],
                        f"Ages 25-34 from ILOSTAT, kept although {why_not}: there is no all-worker series to fall "
                        f"back on. Rebased so that 2019 = 100." + stopped + net, False,
                        {y for y in breaks if end is None or y < end})
    missing = sorted(set(COUNTRIES) - set(out))
    if missing:  # never drop an economy silently; the build falls back to the last good table
        raise ValueError(f"Step 3 pay: no usable series for {', '.join(missing)}")
    return out


def _cpi_lines(oecd, at, pl, us, india):
    """{iso: (line, source_id, dataset, note)}: the national consumer price index of each country, month by month."""
    out = {iso: (Line(series), oecd_cpi.SOURCE["id"], "DSD_PRICES CPI _T, national, monthly", "")
           for iso, series in oecd.items()}
    for iso, change, office, name in (("AUT", at, "Statistics Austria", national_cpi.SOURCE_AT["name"]),
                                      ("POL", pl, "Statistics Poland", national_cpi.SOURCE_PL["name"])):
        out[iso] = (Line(national_cpi.extend(oecd[iso], change)), oecd_cpi.SOURCE["id"],
                    f"DSD_PRICES CPI _T, national, monthly; {name}",
                    f" The months of 2026 are {office}'s own 12-month change on the same month of 2025.")
    out["USA"] = (Line(us["monthly"], us["annual"], gap=NOT_COLLECTED["USA"]), bls.SOURCE["id"], "CUUR0000SA0, monthly",
                  f" {US_GAP} 2025 is the bureau's own annual average.")
    out["IND"] = (Line(india), mospi_cpi.SOURCE["id"], "CPI base 2024, all items, combined, monthly",
                  " The years before 2025 are MOSPI's own linked back series.")
    missing = sorted(set(COUNTRIES) - set(out))
    if missing:
        raise ValueError(f"Step 3 prices: no consumer price index for {', '.join(missing)}")
    return out


def _pay_lines(pay, lci, labels, national=None, us_quarters=None, provisional=None):
    """{iso: line} behind each pay series: quarterly where the publisher is, else its years. `provisional`:
    {(iso, source): the periods the publisher marks so}."""
    early = provisional or {}
    out = {}
    for iso, (levels, age, source_id, *_) in pay.items():
        if source_id == eurostat_lci.SOURCE["id"]:
            out[iso] = Line(lci[iso], provisional=early.get((iso, source_id), ()))
        elif national and iso in national and source_id == national[iso][1]:
            out[iso] = Line(national[iso][0])
        elif iso == "USA" and us_quarters:
            out[iso] = Line(us_quarters, annual={y: v for y, v in levels.items() if v}, gap=NOT_COLLECTED["USA"])
        else:
            out[iso] = Line(annual={y: v for y, v in levels.items() if v}, labels=labels.get(iso),
                            month=SURVEY_MONTH.get(source_id), provisional=early.get((iso, source_id), ()))
    return out


# Yearly pay surveys taken in one month, by source: the month (see Line.month). Sweden's salary survey is not here: its
# sectors are measured in different autumn months, so its costs stay calendar years.
SURVEY_MONTH = {uk_pay.SOURCE_AGE["id"]: 4, youth_pay.SOURCES["JPN"]["id"]: 6}


def _ratio_rows(measure, iso, num, den, *, age, source_id, dataset, definition, adjustment, comparable,
                estimate, breaks=frozenset()):
    """100 x num / den for every year both lines have, over one period. The row carries the two figures it divides."""
    out = []
    month = num.month or den.month
    if month:
        end = {4: "March", 6: "June"}[month]
        adjustment += (f" Pay is a {calendar.month_name[month]} survey, so prices and costs run from the year to "
                       f"{end} {BASE_YEAR} to the year to {end} of the survey year.")
    for year, (through, first, second, base) in ratio_parts(num, den).items():
        since = ratio_since(num, den, year)
        pay, cost = (first, second) if measure is REAL_PAY else (second, first)
        out.append(row(measure, iso, year, round(100 * first / second, 2), age=age, source_id=source_id,
                       dataset=dataset, national_definition=definition, adjustment=adjustment, comparable=comparable,
                       estimate=estimate, break_in_series=year in breaks, through=through,
                       since=since, pay_index=round(pay, 2), cost_index=round(cost, 2),
                       base_through=base,
                       provisional=num.early(year, through, since) or den.early(year, through, since)))
    return out


class _Payment(Line):
    """The monthly payment for the same home: the house price index times the payment on 1 at the loan rate, both
    averaged over the same year or the same four quarters."""

    def __init__(self, prices: Line, rates: Line):
        self.prices, self.rates = prices, rates
        super().__init__()
        self.sub = {"both": True}
        self.provisional = prices.provisional | rates.provisional
        start = prices.cal.get(2019), rates.cal.get(2019)
        self.cal = ({y: v for y, v in payment_index(prices.cal, rates.cal).items()} if all(start) else {})

    def window(self):
        ends = [w[1] for w in (self.prices.window(), self.rates.window()) if w]
        if len(ends) < 2 or not self.cal:
            return None
        value = self.at(min(ends))
        return None if value is None else (value, min(ends))

    def at(self, quarter):
        price, rate = self.prices.at(quarter), self.rates.at(quarter)
        if price is None or rate is None or not self.cal:
            return None
        start = self.prices.cal[2019] * monthly_payment(self.rates.cal[2019])
        return 100 * price * monthly_payment(rate) / start


def _rate_line(rates: list[dict]) -> Line:
    """One country's loan rate. A series dated only at quarter ends is quarterly."""
    by_month = {r["date"]: float(r["rate"]) for r in rates if r.get("rate") not in (None, "")}
    if all(int(d[5:7]) in (3, 6, 9, 12) for d in by_month):
        by_month = {f"{d[:4]}-Q{int(d[5:7]) // 3}": v for d, v in by_month.items()}
    early = {f"{r['date'][:4]}-Q{(int(r['date'][5:7]) + 2) // 3}" for r in rates if r.get("provisional")}
    line = Line(by_month, provisional=early)
    line.cal = annual_means([{"date": r["date"], "rate_pct": r["rate"]} for r in rates])
    return line


RATE_DATASET = {
    "USA": "National Mortgage Database, AVE_INTRATE, conventional home purchase",
    "CAN": "V122667781", "CHN": "Monetary Policy Report, new personal housing loans", "GBR": "IUMBV42",
    "CHE": "zikrepro, 10-year fixed mortgage", "BRA": "SGS 20774",
    **{iso: f"MIR.M.{area}.B.A2C.A.R.A.2250.{currency}.N"
       for iso, (area, currency) in mortgage_rates.ECB_AREAS.items()},
}


def _payment_rows(rates, pay, pay_lines, house):
    """The loan rate, the monthly payment for the same home and that payment against pay. A country without a 2019
    rate (India) or without any open rate (Japan) gets no rows."""
    out = []
    flagged_breaks = BY_ID["house_prices"].breaks
    for iso in COUNTRIES:
        line = _rate_line(rates.get(iso, []))
        if 2019 not in line.cal:
            continue
        source_id, product = mortgage_rates.SERIES[iso]
        loan, dataset = f"New home loan rate: {product}.", RATE_DATASET[iso]
        like_for_like = iso in mortgage_rates.ECB_AREAS
        for year, (value, through) in sorted(line.points().items()):
            if year >= 2019:
                out.append(row(MORTGAGE_RATE, iso, year, round(value, 2), source_id=source_id, dataset=dataset,
                               national_definition=loan, comparable=like_for_like, through=through,
                               provisional=line.early(year, through),
                               adjustment="Mean of the published months or quarters of the period."))
        if iso not in house:
            continue
        payment = _Payment(house[iso], line)
        homes = f"Homes: BIS {BIS_COVERAGE[iso][0]}, {BIS_COVERAGE[iso][1]}."
        flagged = _spliced(flagged_breaks, iso)
        out.extend(_line_rows(
            PAYMENT_INDEX, iso, payment, source_id=source_id, dataset=f"{dataset}; BIS WS_SPP Q.N.628",
            definition=f"{loan} {homes}", estimate=True, breaks=flagged,
            adjustment="House price index times the monthly payment on a 30-year loan at the rate of the same "
                       "period, rebased so that 2019 = 100."))
        _, age, _, pay_dataset, definition, note, comparable, pay_breaks = pay[iso]
        out.extend(_ratio_rows(
            PAYMENT_SQUEEZE, iso, payment, pay_lines[iso], age=age, source_id=source_id,
            dataset=f"{dataset}; BIS WS_SPP Q.N.628; {pay_dataset}", definition=f"{definition} {loan} {homes}",
            adjustment=f"100 x payment index / nominal pay index, over the same period. {note}",
            comparable=comparable, estimate=True, breaks=flagged | pay_breaks))
    return out


def _story_rows(pay, pay_lines, cpi, house, rent):
    """Nominal pay, CPI, real pay and the two squeeze indexes for every economy with the inputs."""
    out = []
    house_breaks = declared_breaks("house_prices")
    for iso in COUNTRIES:
        if iso not in pay:
            continue
        _, age, source_id, dataset, definition, note, comparable, pay_breaks = pay[iso]
        paid = pay_lines[iso]
        out.extend(_line_rows(NOMINAL_PAY, iso, paid, source_id=source_id, dataset=dataset, definition=definition,
                              adjustment=note, comparable=comparable, breaks=pay_breaks, age=age))
        if iso not in cpi:
            continue
        prices, cpi_source, cpi_dataset, cpi_note = cpi[iso]
        out.extend(_line_rows(CPI_INDEX, iso, prices, source_id=cpi_source, dataset=cpi_dataset,
                              definition=f"National consumer price index. {CPI_BASKET[iso]}",
                              adjustment=_REBASED + cpi_note))
        both = f"{definition} Prices: {CPI_BASKET[iso]}"
        out.extend(_ratio_rows(REAL_PAY, iso, paid, prices, age=age, source_id=source_id,
                               dataset=f"{dataset}; {cpi_dataset}", definition=both,
                               adjustment=f"100 x nominal pay index / CPI index, over the same period. {note}{cpi_note}",
                               comparable=comparable, estimate=False, breaks=pay_breaks))
        if iso in house:
            out.extend(_ratio_rows(
                HOUSING_SQUEEZE, iso, house[iso], paid, age=age, source_id=source_id,
                dataset=f"{dataset}; BIS WS_SPP Q.N.628",
                definition=f"{definition} Homes: BIS {BIS_COVERAGE[iso][0]}, {BIS_COVERAGE[iso][1]}.",
                adjustment=f"100 x house price index / nominal pay index, both nominal in local currency, over the "
                           f"same period. {note}",
                comparable=comparable, estimate=True,
                breaks={y for c2, y in house_breaks if c2 == iso} | pay_breaks))
        # Only a true rent index feeds the rent squeeze; a proxy (India's CPI housing) shows as
        # no comparable data rather than being mixed in.
        if iso in rent and rent[iso][5]:
            line, _, rent_dataset, rent_definition, _, _ = rent[iso]
            out.extend(_ratio_rows(RENT_SQUEEZE, iso, line, paid, age=age, source_id=source_id,
                                   dataset=f"{dataset}; {rent_dataset}",
                                   definition=f"{definition} Rent: {rent_definition}",
                                   adjustment=f"100 x rent index / nominal pay index, both nominal in local "
                                              f"currency, over the same period. {note}",
                                   comparable=comparable, estimate=True, breaks=pay_breaks))
    return out


def _pay_index_rows(median, mean, de, jp):
    """Youth pay index. Prefer ILOSTAT median hourly pay at 15-24; 25-34 is not published."""
    levels: dict[str, tuple[dict[int, float], str, str, str, str, bool]] = {}
    for iso in COUNTRIES:
        med = {y: v for (c, y, age, _), v in median.items()
               if c == iso and age == YOUNG}
        avg = {y: v for (c, y, age, _), v in mean.items()
               if c == iso and age == YOUNG}
        if 2019 in med:
            levels[iso] = (med, ilostat.SOURCE["id"], "EAR_EHRM_SEX_AGE_NB_A",
                           "ILOSTAT median hourly earnings of employees aged 15-24, local currency.",
                           "Median preferred. Rebased so that 2019 = 100. ILOSTAT has no 25-34 pay band.",
                           True)
        elif 2019 in avg:
            levels[iso] = (avg, ilostat.SOURCE["id"], ILO_DATASET,
                           "ILOSTAT mean hourly earnings of employees aged 15-24, local currency.",
                           "Median missing for 2019; mean used. Rebased so that 2019 = 100.",
                           True)
    if 2019 not in (levels.get("DEU") or ({},))[0]:
        de_levels = {y: d["under25"] for y, d in de.items()}
        if 2018 in de_levels and 2019 not in de_levels:
            pass  # no 2019 figure: do not fake a 2019 trend
        elif 2019 in de_levels:
            levels["DEU"] = (de_levels, destatis_earnings.SOURCE["id"], "Verdiensterhebung",
                             "Destatis youth hourly pay, under 25.",
                             "Rebased so that 2019 = 100.", False)
    jp_levels = {}
    for year, d in jp.items():
        groups = estat_bsws.hourly_by_group(d["general"], d["short"])
        jp_levels[year] = groups["youth"][0]
    if 2019 in jp_levels:
        levels["JPN"] = (jp_levels, estat_bsws.SOURCE["id"], "BSWS table 1",
                         "Japan Basic Survey on Wage Structure, youth hourly pay, under 25.",
                         "Rebased so that 2019 = 100.", True)
    out = []
    declared = (*BY_ID["hourly_pay"].breaks, *BY_ID["jp_pay"].breaks)
    for iso, (vals, source_id, dataset, definition, adjustment, comparable) in levels.items():
        vals = _until_break(vals, declared, iso)
        out.extend(_index_rows(PAY_INDEX, iso, vals, source_id=source_id, dataset=dataset,
                               definition=definition + (" Net (take-home) pay." if iso in NET_PAY else ""),
                               adjustment=adjustment, comparable=comparable and iso not in NET_PAY,
                               estimate=iso in {"DEU", "JPN"}, breaks=_spliced(declared, iso)))
    return out


def _overburden_rows(data):
    return [row(OVERBURDEN, iso, year, round(value, 1), source_id=eurostat_overburden.SOURCE["id"],
                dataset="ilc_lvho07a, age Y20-29", break_in_series=brk,
                national_definition="EU-SILC: household housing costs above 40% of disposable income, both net "
                                    "of housing allowances; people aged 20-29, wherever they live.")
            for (iso, year), (value, brk) in sorted(data.items())]


def build(cache) -> list[dict]:
    values, _, breaks = take(cache, "hourly_pay")
    breaks = breaks | declared_breaks("hourly_pay")
    median = take(cache, "median_hourly_pay")
    de, jp = take(cache, "de_pay"), take(cache, "jp_pay")
    ratios, pay = _pay_rows(values, breaks, de, jp)
    ppp = _ppp_rows(pay, take(cache, "cpi_wb"), take(cache, "cpi_u"), take(cache, "cpi_de"), take(cache, "ppp"))
    rent = _rent_rows(values, breaks, take(cache, "us_rent"), take(cache, "ca_rent"), take(cache, "uk_rent"))
    rent_lines = _rent_lines(*(take(cache, i) for i in (
        "oecd_rent", "ie_rent_index", "us_rent_index", "ca_rent_index", "uk_rent_index", "jp_rent_index",
        "br_rent_index", "in_rent_index")))
    house = _house_lines(take(cache, "house_prices"))
    pay_index = _pay_index_rows(median, values, de, jp)
    emta, emta_src, emta_breaks = take(cache, "monthly_pay_age")
    # A survey change is a property of the survey, so take the breaks Step 1 knows for the same
    # labour-force surveys too (the ILO flags them on unemployment, not always on earnings).
    survey_breaks = emta_breaks | declared_breaks("ilo_unemployed") | take(cache, "eurostat_breaks")
    youth_replies = {iso: take(cache, series[0]) for iso, series in YOUTH_SERIES.items()}
    youth = _youth_pay_levels(youth_replies)
    # The newest figure of a one-month survey names its month. The years before stand for the calendar year, so that
    # 2019 = 100 holds.
    labels = {iso: {(year := max(r["year"] for r in youth_replies[iso])): f"{year}-{month:02d}"}
              for iso, month in ((i, SURVEY_MONTH.get(s[2]["id"])) for i, s in YOUTH_SERIES.items()) if month}
    lci, lci_flags, lci_early = take(cache, "lci")
    # A flag belongs to the series that carries it: Sweden's own salary survey does not take over the Eurostat one's.
    early = {(iso, eurostat_lci.SOURCE["id"]): quarters for iso, quarters in lci_early.items()}
    early["GBR", uk_pay.SOURCE_AGE["id"]] = {str(r["year"]) for r in youth_replies["GBR"]
                                             if r.get("edition") == "provisional"}
    national = {"DEU": (take(cache, "de_wage_index"), destatis_index.SOURCE["id"], destatis_index.DATASET,
                        destatis_index.DEFINITION, destatis_index.LINKED)}
    pay = _pay_levels(emta, emta_src, survey_breaks, take(cache, "oecd_wages"), take(cache, "nbs_wages"), youth,
                      lci, lci_flags, national)
    pay_lines = _pay_lines(pay, lci, labels, national, take(cache, "us_pay_quarters"), early)
    cpi = _cpi_lines(*(take(cache, i) for i in ("cpi_monthly", "at_cpi", "pl_cpi", "us_cpi_monthly", "in_cpi")))
    return (ratios + _fulltime_rows(take(cache, "wage_gap")) + ppp + rent
            + _overburden_rows(take(cache, "overburden"))
            + _rent_index_rows(rent_lines) + _house_index_rows(house) + pay_index
            + _story_rows(pay, pay_lines, cpi, house, rent_lines)
            + _payment_rows(take(cache, "mortgage_rates"), pay, pay_lines, house))

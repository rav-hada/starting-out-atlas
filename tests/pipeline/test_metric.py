"""The contract of a shown figure: its period in words, its marks from the publisher's own flags, no field left out."""
import csv
import json

import pytest
from pydantic import ValidationError

from pipeline import metric, schemas
from pipeline.config import CLEAN
from pipeline.harmonise.periods import Line, quarter_before
from pipeline.sources import eurostat_lci, home_rates, job_openings


@pytest.mark.parametrize("through, since, kind, label", [
    ("2026-Q3", "2026-Q3", "quarter", "Jul–Sep 2026"),       # one quarter is never "2026"
    ("2026-Q3", "2026-Q1", "quarters", "Jan–Sep 2026"),
    ("2026-Q3", "", "four_quarters", "year to Sep 2026"),
    ("2025-Q4", "", "year", "2025"),
    ("2026-04", "", "month", "April 2026"),
    ("2025", "", "year", "2025"),
    ("2023-24", "", "year", "2023-24"),
])
def test_a_period_is_named_for_what_it_covers(through, since, kind, label):
    assert metric.period(through, since) == (kind, label)


@pytest.mark.parametrize("through, since", [("2026-Q5", ""), ("26", ""), ("2026-Q1", "2026-Q3"), ("2026-Q3", "2025-Q1")])
def test_what_is_not_a_period_stops_the_build(through, since):
    with pytest.raises(ValueError):
        metric.period(through, since)


@pytest.mark.parametrize("field", ["period_type", "period_label", "is_estimate", "is_provisional", "unit", "axis_baseline"])
def test_no_field_may_be_left_out(field):
    whole = metric.metric(unit="per_1000", through="2026-Q3", estimate=False, provisional=False)
    schemas.Metric(**whole)
    with pytest.raises(ValidationError):
        schemas.Metric(**{k: v for k, v in whole.items() if k != field})


def test_a_survey_month_stands_beside_the_last_finished_quarter():
    assert [quarter_before(m) for m in ("2026-04", "2025-06", "2026-02")] == ["2026-Q1", "2025-Q2", "2025-Q4"]


def test_one_provisional_quarter_makes_its_figure_provisional_and_no_other():
    line = Line({f"{y}-Q{q}": 1.0 for y in (2019, 2025, 2026) for q in (1, 2, 3, 4)}, provisional={"2026-Q3"})
    assert line.early(2026, "2026-Q3") and line.early(2026, "2026-Q3", "2026-Q3")
    assert not line.early(2026, "2026-Q2") and not line.early(2025, "2025")
    assert Line(annual={2026: 1.0}, provisional={"2026"}).early(2026, "2026-04")


def _eurostat(status: dict) -> str:
    dims = {"geo": ["ES", "SE"], "time": ["2026-Q2", "2026-Q3"]}
    return json.dumps({"id": list(dims), "size": [2, 2], "value": {str(i): 100.0 + i for i in range(4)}, "status": status,
                       "dimension": {d: {"category": {"index": {k: i for i, k in enumerate(v)}}} for d, v in dims.items()}})


def test_eurostats_provisional_flags_are_kept():
    text = _eurostat({"1": "p", "3": "bp"})
    assert eurostat_lci.parse(text)[1:] == ({("SWE", "2026-Q3")}, {"ESP": {"2026-Q3"}, "SWE": {"2026-Q3"}})
    assert job_openings.jvs_provisional(text) == {"ES": {"2026-Q3"}, "SE": {"2026-Q3"}}


def test_the_ecbs_provisional_month_is_kept():
    rows = home_rates.parse_ecb("TIME_PERIOD,OBS_VALUE,OBS_STATUS\n2026-09,3.5,A\n2026-10,3.6,P\n")
    assert [r["provisional"] for r in rows] == [False, True]


def _newest(table: str, iso: str, name: str = "") -> dict:
    with open(CLEAN / f"{table}.csv", newline="") as f:
        return [r for r in csv.DictReader(f) if r["iso3"] == iso and (not name or r["measure"] == name)][-1]


def test_a_flag_stays_with_its_own_source():
    """Eurostat marks Sweden's pay provisional. Our Swedish pay is the national office's; the second count is Eurostat's."""
    assert _newest("comparable_step3_paid", "SWE", "nominal_pay_index_2019")["provisional"] == "0"
    assert _newest("pay_checks", "SWE")["provisional"] == "1"

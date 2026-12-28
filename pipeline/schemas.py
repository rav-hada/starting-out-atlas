"""The shape of every JSON file in public/data/, written once here.

`python3 pipeline/build.py --schemas` exports each model to schemas/<file>.schema.json; the site
validates the same files against those JSON Schemas with zod (src/lib/data.ts, tests/schema.test.ts).

Units follow AGENTS.md rule 5: people, money or time. Shares are written per 100 people or cents per
dollar, never as bare percentage points.
"""
from __future__ import annotations

from datetime import date
from typing import Generic, Literal, TypeVar

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .config import COUNTRIES
from .harmonise import step1_job, step2_real_job, step3_paid, step4_life
from .metric import period

Iso3 = Literal["USA", "CAN", "CHN", "DEU", "JPN", "IND", "GBR", "FRA", "ITA", "BRA", "CHE",
               "IRL", "AUT", "NLD", "ESP", "PRT", "SWE", "POL"]
Unit = Literal[
    "people",            # head count (not thousands)
    "per_1000",          # people per 1,000 in the age group
    "per_100",           # people per 100 in the group named by the label
    "cents_per_dollar",  # cents of one currency unit
    "usd_per_year", "usd_per_month", "cad_per_month",
    "ppp_usd_per_year", "ppp_usd_per_month", "ppp_usd_per_hour",  # purchasing-power dollars
    "index_2019",
    "percent_a_year",     # an interest rate
    "jobs",              # unfilled job openings (vacancies)
    "per_100_openings",   # people for every 100 unfilled job openings
    "years", "months", "hours",
]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


CoverageState = Literal["live", "pending_permission", "pending_files", "partial", "unavailable"]


class Coverage(Strict):
    """Availability and scope status of a series or country dataset."""
    state: CoverageState
    reason: str | None = None
    source: str | None = None
    until: int | None = Field(default=None, ge=2010, le=2100)


class Source(Strict):
    id: str = Field(description="Short source key, used by series and headline")
    name: str
    url: str
    datasets: list[str] = Field(min_length=1, description="Exact dataset ids used from this source")


class Country(Strict):
    iso3: Iso3
    name: str


class Point(Strict):
    year: int = Field(ge=1960, le=2100)
    value: float = Field(ge=0, description="Head counts, rates per 100, cents and money are never negative")
    note: str | None = Field(default=None, description="For example 'January to September average'")
    through: str | None = Field(default=None, pattern=r"^\d{4}(-Q[1-4]|-(0[1-9]|1[0-2]))?$", description=(
        "Last period the figure covers: '2025', '2026-Q3' (the four quarters ending then) or '2026-04'"))
    since: str | None = Field(default=None, pattern=r"^\d{4}-Q[1-4]$", description=(
        "The first quarter covered, where that is not four quarters: after a period never collected (set against the "
        "same quarters of 2019), or one quarter alone, equal to `through` (never set against 2019)"))
    pay_index: float | None = Field(default=None, gt=0, description=(
        "Only on a ratio of pay and a cost: pay against 2019 = 100 over the period the ratio names"))
    cost_index: float | None = Field(default=None, gt=0, description=(
        "Only on a ratio: the price, rent, home price or loan payment against 2019 = 100 over the matching period"))
    base_through: str | None = Field(default=None, pattern=r"^2019(-Q[1-4])?$", description=(
        "Only on a ratio: where the 2019 window of both parts ends; '2019' is the calendar year, '2019-Q1' the year "
        "to March 2019 (for an April pay survey)"))
    provisional: Literal[True] | None = Field(default=None, description=(
        "Only where the publisher marks any part of this figure as provisional"))


class Metric(Strict):
    """What a shown figure says about itself (pipeline/metric.py). The site draws the period, the "estimate" and
    "provisional" marks and the start of the axis from it, so no field may be left out."""
    period_type: Literal["year", "four_quarters", "quarters", "quarter", "month"]
    period_label: str = Field(min_length=4, description="English name of the period, for example 'Jul–Sep 2026'")
    is_estimate: bool = Field(description="Worked out by us or modelled, not published as it stands")
    is_provisional: bool = Field(description="The publisher marks any part of the figure as provisional")
    unit: str = Field(min_length=4)
    axis_baseline: Literal[0, 100] = Field(description="Where a bar of this figure starts: 100 for an index against 2019")

    @model_validator(mode="after")
    def _baseline_fits_unit(self):
        if (self.axis_baseline == 100) != (self.unit == "index_2019"):
            raise ValueError("only an index against 2019 is drawn from 100")
        return self


class NewSurvey(Point):
    """The newest level on a changed survey: a figure of its own, with its own marks."""
    metric: Metric
    age: str | None = Field(default=None, description="Age band of the new survey when it differs from the series")


class Headline(Strict):
    label: str = Field(description="Plain sentence naming what is counted")
    country: Iso3
    unit: Unit
    value: float = Field(ge=0)
    year: int = Field(ge=1960, le=2100)
    baseline_value: float = Field(ge=0)
    baseline_year: int = Field(ge=1960, le=2100)
    change: float = Field(description="value minus baseline_value, same unit")
    source_id: str
    clean_table: str = Field(pattern=r"^data/clean/[a-z0-9_]+\.csv$")
    estimate: bool = False
    note: str | None = Field(default=None, description="Caveat on the latest value, for example a part year")

    @model_validator(mode="after")
    def _change_adds_up(self):
        if abs(self.value - self.baseline_value - self.change) > 0.011:
            raise ValueError("change must equal value minus baseline_value")
        if self.year <= self.baseline_year:
            raise ValueError("year must come after baseline_year")
        return self


SeriesId = TypeVar("SeriesId")


class Series(Strict, Generic[SeriesId]):
    id: SeriesId
    label: str
    country: Iso3
    unit: Unit
    source_id: str
    clean_table: str = Field(pattern=r"^data/clean/[a-z0-9_]+\.csv$")
    estimate: bool = Field(default=False, description="True when derived by us, not published as is")
    points: list[Point] = Field(min_length=1)

    @field_validator("points")
    @classmethod
    def _years_rise(cls, pts):
        years = [p.year for p in pts]
        if years != sorted(set(years)):
            raise ValueError("points must have one value per year, oldest first")
        return pts

    @model_validator(mode="after")
    def _per_100_at_most_100(self):
        if self.unit == "per_100" and any(p.value > 100 for p in self.points):
            raise ValueError("a per_100 value cannot exceed 100")
        return self


class Meta(Strict):
    slug: str
    title: str
    question: str
    built: str = Field(pattern=r"^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$")
    base_year: int
    sources: list[Source] = Field(min_length=1)

    @field_validator("built")
    @classmethod
    def _real_date(cls, v):
        date.fromisoformat(v)
        return v


class Step1Meta(Meta):
    step: Literal[1]
    slug: Literal["getting-a-job"]


class Step2Meta(Meta):
    step: Literal[2]
    slug: Literal["getting-a-real-job"]


class Step3Meta(Meta):
    step: Literal[3]
    slug: Literal["getting-paid"]


class Step4Meta(Meta):
    step: Literal[4]
    slug: Literal["getting-a-life"]


MeasureId = TypeVar("MeasureId")


class Measure(Strict, Generic[MeasureId]):
    """The reference definition every country is compared against."""
    id: MeasureId
    unit: Unit
    age: str
    definition: str
    lead: bool = Field(description="True for the one measure the step leads with")


class ComparisonSeries(Strict, Generic[MeasureId]):
    """One country on one reference measure, from data/clean/comparable_<step>.csv."""
    measure: MeasureId
    country: Iso3
    unit: Unit
    age: str = Field(description="Age band actually covered; differs from the measure's when adjusted")
    source_ids: list[str] = Field(min_length=1)
    datasets: list[str] = Field(min_length=1)
    national_definition: str = Field(min_length=1, description="How this country defines it, in plain words")
    adjustment: str = Field(description="What was done to make it comparable; empty when nothing")
    comparable: bool = Field(description="False when the figure still differs from the reference in a way that matters")
    estimate: bool
    clean_table: str = Field(pattern=r"^data/clean/comparable_[a-z0-9_]+\.csv$")
    points: list[Point] = Field(min_length=1)
    survey_changed: int | None = Field(default=None, ge=2020, le=2100, description=(
        "First year of a survey change the publisher does not link; the points stop before it"))
    metric: Metric = Field(description="The newest point: its period, marks, unit and axis")
    new_survey: NewSurvey | None = Field(default=None, description=(
        "Newest level from the new survey, after that change: not comparable with 2019 or with the points"))
    coverage: Coverage = Field(description="Availability and comparability state of this series")
    geo_scope: Literal["national", "urban"] | None = Field(
        default=None, description="Explicit geographic coverage when restricted, such as 'urban'")
    min_age: Literal[16] | None = Field(
        default=None, description="Lowest age surveyed when the national survey starts above 15")
    uses_un_population: Literal[True] | None = Field(
        default=None, description="True when UN population figures fill an uncounted age or weight")
    extra_source_ids: list[str] | None = Field(
        default=None, description="Extra source ids spliced into the series beyond source_ids")

    @field_validator("points")
    @classmethod
    def _years_rise(cls, pts):
        years = [p.year for p in pts]
        if years != sorted(set(years)):
            raise ValueError("points must have one value per year, oldest first")
        return pts

    @model_validator(mode="after")
    def _metric_is_of_the_newest_point(self):
        last = self.points[-1]
        said = (self.metric.period_type, self.metric.period_label, self.metric.is_provisional, self.metric.unit)
        if said != (*period(last.through or str(last.year), last.since or ""), bool(last.provisional), self.unit):
            raise ValueError(f"{self.country} {self.measure}: the metric block is not of the newest point")
        return self

    @model_validator(mode="after")
    def _per_100_at_most_100(self):
        if self.unit == "per_100" and any(p.value > 100 for p in self.points):
            raise ValueError("a per_100 value cannot exceed 100")
        if self.unit == "per_1000" and any(p.value > 1000 for p in self.points):
            raise ValueError("a per_1000 value cannot exceed 1000")
        return self


class Compared(Strict):
    """Lead measure for one country: latest value against 2019 (or the nearest earlier year from 2010)."""
    country: Iso3
    unit: Unit
    year: int | None = Field(default=None, ge=1960, le=2100)
    value: float | None = Field(default=None, ge=0)
    baseline_year: int | None = Field(default=None, ge=2010, le=2019)
    baseline_value: float | None = Field(default=None, ge=0)
    change: float | None = None
    index_2019: float | None = Field(default=None, ge=0, description="Latest value as an index, 2019 = 100")
    people: float | None = Field(default=None, ge=0, description="Head count when the lead measure is people")
    comparable: bool = Field(description="Both the baseline and the latest figure are on the reference definition")
    estimate: bool
    no_comparable_data: bool = Field(default=False, description="True when this country has no comparable series")
    breaks_since_baseline: list[int] = Field(default_factory=list, description="Survey changes after the baseline")
    caveats: list[str] = Field(description="Plain reasons the change could mislead; empty when none")
    trend_reliable: bool = Field(description="A change exists, with no survey change in the window, a latest year "
                                             "after 2020 and at most 8 years between the figures")
    coverage: Coverage = Field(description="Availability and comparability state of the lead measure")
    note: str | None = None

    @model_validator(mode="after")
    def _change_adds_up(self):
        if self.no_comparable_data:
            if self.note != "no comparable data":
                raise ValueError("a missing country must be labelled 'no comparable data'")
            return self
        if self.year is None or self.value is None:
            raise ValueError("a compared country needs a year and a value")
        if self.unit == "per_100" and self.value > 100:
            raise ValueError("a per_100 value cannot exceed 100")
        if self.trend_reliable and (self.change is None or self.breaks_since_baseline):
            raise ValueError("a trend with no change or with a survey change inside it is not reliable")
        if self.breaks_since_baseline and not self.caveats:
            raise ValueError("a survey change inside the window needs a caveat")
        if self.baseline_year is not None:
            if self.baseline_year >= self.year:
                raise ValueError("baseline_year must come before year")
            if self.baseline_value is None or self.change is None:
                raise ValueError("a baseline needs its value and the change")
            if abs(self.value - self.baseline_value - self.change) > 0.011:
                raise ValueError("change must equal value minus baseline_value")
        return self


class StepChecks(Strict):
    """Cross-field rules JSON Schema cannot state; tests/site/schema.test.ts repeats them for zod."""

    @model_validator(mode="after")
    def _consistent(self):
        ids = {src.id for src in self.meta.sources}
        named = [s.source_id for s in self.series] + [self.headline.source_id]
        named += [i for s in self.comparison for i in s.source_ids]
        named += [i for s in self.comparison for i in (s.extra_source_ids or ())]
        if unknown := sorted(set(named) - ids):
            raise ValueError(f"source_id not listed in meta.sources: {unknown}")
        keys = [(s.id, s.country) for s in self.series]
        if len(keys) != len(set(keys)):
            raise ValueError("one series per id and country")
        ckeys = [(s.measure, s.country) for s in self.comparison]
        if len(ckeys) != len(set(ckeys)):
            raise ValueError("one comparison series per measure and country")
        covered = {s.country for s in self.series} | {s.country for s in self.comparison}
        if covered != {c.iso3 for c in self.countries}:
            raise ValueError("countries must list exactly the countries the series cover")
        if sum(m.lead for m in self.measures) != 1:
            raise ValueError("exactly one lead measure")
        units = {m.id: m.unit for m in self.measures}
        if bad := [(s.measure, s.country) for s in self.comparison if units.get(s.measure) != s.unit]:
            raise ValueError(f"comparison unit differs from its measure: {bad}")
        if {m.id for m in self.measures} != {s.measure for s in self.comparison}:
            raise ValueError("measures must define exactly the measures used in the comparison")
        lead = next(m.id for m in self.measures if m.lead)
        if sorted(c.country for c in self.compared) != sorted(COUNTRIES):
            raise ValueError(f"compared must list all {len(COUNTRIES)} economies, with 'no comparable data' where needed")
        have = {s.country for s in self.comparison if s.measure == lead}
        for c in self.compared:
            if c.no_comparable_data and c.country in have:
                raise ValueError(f"{c.country} is marked no comparable data but has a lead-measure series")
            if not c.no_comparable_data and c.country not in have:
                raise ValueError(f"{c.country} is missing from the lead measure without a no-comparable-data label")
        return self


def _measure_ids(mod) -> type:
    return Literal[tuple(mod.MEASURES)]  # type: ignore[valid-type]


Step1Series = Literal["jobless_12m_plus_15_24", "jobless_15_24", "neet_15_24"]
Step2Series = Literal["recent_grad_underemployed", "college_grad_underemployed",
                      "recent_grad_unemployed", "overqualified_25_34"]
Step3Series = Literal["youth_cents_per_adult_dollar", "recent_grad_median_pay", "typical_rent",
                      "rent_cents_per_grad_dollar"]
Step4Series = Literal["living_with_parents_25_34", "living_with_parents_25_34_per_100"]
Step1Measure = _measure_ids(step1_job)
Step2Measure = _measure_ids(step2_real_job)
Step3Measure = _measure_ids(step3_paid)
Step4Measure = _measure_ids(step4_life)


class GettingAJob(StepChecks):
    """Step 1: can I find work at all?"""
    meta: Step1Meta
    headline: Headline
    countries: list[Country] = Field(min_length=1)
    series: list[Series[Step1Series]] = Field(min_length=1)
    measures: list[Measure[Step1Measure]] = Field(min_length=1)
    compared: list[Compared] = Field(min_length=1)
    comparison: list[ComparisonSeries[Step1Measure]] = Field(min_length=1)


class GettingARealJob(StepChecks):
    """Step 2: will my degree get me a graduate job?"""
    meta: Step2Meta
    headline: Headline
    countries: list[Country] = Field(min_length=1)
    series: list[Series[Step2Series]] = Field(min_length=1)
    measures: list[Measure[Step2Measure]] = Field(min_length=1)
    compared: list[Compared] = Field(min_length=1)
    comparison: list[ComparisonSeries[Step2Measure]] = Field(min_length=1)


class LongYear(Strict):
    year: int
    ratio: float = Field(gt=0, description="Years of pay a home takes this year, as a multiple of from_year")


class LongView(Strict):
    """Buying's long view: a home's price against average pay since 1995 (pipeline/steps.py, long_view)."""
    country: Iso3
    from_year: int = Field(description="The year the long view starts from: 1995")
    homes_from: int | None = Field(default=None, description="First full year of the home price series; none where there is no series")
    pay_from: int | None = Field(default=None, description="First year of the average pay series; none where there is no series")
    to_year: int | None = Field(default=None, description="Newest year both series have; only where both reach back to from_year")
    homes: list[float] | None = Field(default=None, min_length=2, max_length=2, description="Home price index, from_year and to_year")
    pay: list[float] | None = Field(default=None, min_length=2, max_length=2, description="Average yearly pay, from_year and to_year")
    currency: str | None = None
    ratio: float | None = Field(default=None, gt=0, description="Years of pay a home takes in to_year, as a multiple of from_year")
    source_ids: list[str] | None = None
    metric: Metric | None = None
    years: list[LongYear] | None = Field(default=None, description="Every year both series have, from from_year to to_year")


class GettingPaid(StepChecks):
    """Step 3: is the pay enough to live on?"""
    meta: Step3Meta
    headline: Headline
    countries: list[Country] = Field(min_length=1)
    series: list[Series[Step3Series]] = Field(min_length=1)
    measures: list[Measure[Step3Measure]] = Field(min_length=1)
    compared: list[Compared] = Field(min_length=1)
    comparison: list[ComparisonSeries[Step3Measure]] = Field(min_length=1)
    long_view: list[LongView] | None = None


class GettingALife(StepChecks):
    """Step 4: can I move out?"""
    meta: Step4Meta
    headline: Headline
    countries: list[Country] = Field(min_length=1)
    series: list[Series[Step4Series]] = Field(min_length=1)
    measures: list[Measure[Step4Measure]] = Field(min_length=1)
    compared: list[Compared] = Field(min_length=1)
    comparison: list[ComparisonSeries[Step4Measure]] = Field(min_length=1)


# public/data/<name>.json -> model. One schema per file.
FILES: dict[str, type[Strict]] = {
    "getting-a-job": GettingAJob,
    "getting-a-real-job": GettingARealJob,
    "getting-paid": GettingPaid,
    "getting-a-life": GettingALife,
}


class HomeSource(Strict):
    id: str
    name: str
    url: str
    kind: Literal["official", "market", "estimate"] | None = Field(
        default=None, description="Public office; company, portal or research group; a guide. Home tool only")


class HomeRateStep(Strict):
    loan_share: float = Field(gt=0, le=100, description="The loan covers at most this percent of the price")
    value: float = Field(gt=0, lt=30)


class HomeRate(Strict):
    value: float = Field(gt=0, lt=30, description="Interest rate in percent a year")
    period: str = Field(pattern=r"^\d{4}-\d{2}$")
    period_label: str
    product: str = Field(description="Which loan, for example '30-year fixed mortgage'")
    value_2019: float | None = Field(default=None, description="2019 average, for 'against 2019'")
    steps: list[HomeRateStep] = Field(description="The rate by size of deposit, where published")
    source_id: str
    clean_table: Literal["data/clean/home_rates.csv"]
    metric: Metric


class HomeRule(Strict):
    rule: str
    region: str | None = Field(default=None, description="State code when the rule differs by state")
    value: float = Field(ge=0)
    unit: Literal["percent", "years", "times", "chf", "usd", "gbp", "inr", "eur", "cad", "sek"]
    estimate: bool = Field(description="True for a typical value, false for a rule set in law or regulation")
    source: str = Field(min_length=20, description="Where the rule is set down")


class HomeCityRent(Strict):
    value: float = Field(gt=0)
    unit: Literal["usd_per_month", "gbp_per_month", "eur_per_month", "eur_per_sqm", "jpy_per_sqm", "cad_per_month", "sek_per_sqm",
                  "chf_3_rooms", "inr_per_sqft"] = Field(description="A month: whole home, per m2 or sq ft, or a 3-room flat")
    period_label: str
    source_id: str
    clean_table: Literal["data/clean/home_rents.csv"]
    metric: Metric


class HomeCityPay(Strict):
    value: float = Field(gt=0, description="Median pay a year, before tax")
    unit: Literal["usd_per_year", "gbp_per_year"]
    value_2019: float | None = Field(default=None, gt=0, description="In money of 2019, not adjusted for prices")
    who: str
    age: str
    period_label: str
    source_id: str
    clean_table: Literal["data/clean/home_pay.csv"]
    metric: Metric


class HomeCityCosts(Strict):
    property_tax_share: float = Field(gt=0, lt=5, description="Median tax paid a year as a percent of the median home value")
    property_tax_at_least: bool = Field(description="The Census stops at $10,000: the real tax is this much or more")
    insurance_year: float = Field(gt=0, description="Middle owner's yearly insurance, read from cost bands")
    period_label: str
    source_id: str
    clean_table: Literal["data/clean/home_us_costs.csv"]
    metric: Metric


class HomeTaxBand(Strict):
    """A `surcharge` row (India) raises the income tax itself by `rate` percent when taxable income is above `over`, with
    marginal relief. Other bands apply to the part above `over`, except India's stamp duty and registration and Portugal's
    `stamp_duty_flat`: the rate of the row with the largest `over` below the price applies to the whole price."""
    kind: Literal["income_tax", "national_insurance", "student_loan", "stamp_duty", "stamp_duty_first",
                  "stamp_first_limit", "stamp_duty_flat", "registration", "surcharge"]
    region: str | None = Field(default=None, description="Nation, state or student-loan plan; none means everywhere")
    over: float = Field(ge=0, description="The amount above which this row applies, a year or of the price")
    rate: float = Field(ge=0, le=70)
    cap: float | None = Field(default=None, gt=0, description="The most this charge can come to, where the law sets one")
    estimate: bool = Field(default=False, description="India: not read on an official page")
    period_label: str
    source_id: str


class HomeTakeHome(Strict):
    """One point of pay before and after tax; join the points of one region with straight lines."""
    region: str | None = Field(default=None, description="State, canton or State/City; none means national taxes only")
    gross: float = Field(ge=0, description="Yearly pay before tax, single person without children")
    net: float = Field(ge=0, description="What is left after income tax and the employee's social contributions")
    period_label: str
    source_id: str


class HomeTypicalPay(Strict):
    value: float = Field(gt=0, description="A month, before tax")
    age: Literal["22-29", "25-34", "25-39", "25-54", "up to 29", "all"]
    who: str
    period_label: str
    source_id: str
    metric: Metric


class HomeSavingsReturn(Strict):
    kind: Literal["fund", "account"]
    rate: float = Field(ge=-2, le=20, description="Percent a year, nominal, before tax")
    label: str
    period_label: str
    source_id: str


class HomeCitySize(Strict):
    """What the home behind a city's price is like. `kind` names which homes its source describes."""
    kind: Literal["owner_homes", "certified_homes", "sold_mean", "sold_homes_mean", "sold_median",
                  "owner_homes_england", "all_homes", "flats"]
    sqm: float | None = Field(default=None, gt=0, description="Mean or median floor area, m²")
    flat_sqm: float | None = Field(default=None, gt=0, description="Mean floor area of the flats (apartments) "
                                   "among the same homes, m²")
    rooms: float | None = Field(default=None, gt=0, description="Typical rooms: US with the kitchen, France without, "
                                "Sweden rooms beside the kitchen")
    bedrooms: int | None = Field(default=None, ge=0, description="Bedrooms of the middle owner home")
    band_sqm: list[int] | None = Field(default=None, min_length=2, max_length=2,
                                       description="The floor-area class holding the middle home, m²")
    period_label: str
    source_id: str
    clean_table: Literal["data/clean/home_prices.csv"]


class HomeCity(Strict):
    name: str
    region: str
    unit: Literal["usd_typical_home", "gbp_first_home", "eur_first_home", "eur_average_home", "eur_per_sqm",
                  "jpy_per_sqm", "cad_median_home", "pln_per_sqm", "sek_typical_home", "inr_per_sqft_carpet", "chf_per_sqm",
                  "own_typed"] = Field(description="own_typed: no open city price, the reader types one")
    whole_country: bool = Field(default=False, description="The whole country as one place: no open city price exists")
    value: float | None = Field(default=None, gt=0, description="Missing where no official price may be shown")
    period: str | None = None
    period_label: str | None = None
    estimate: bool = Field(default=False, description="True when we worked the figure out as a sales-weighted mean of the office's own averages")
    value_2019: float | None = Field(default=None, gt=0)
    typical_size_sqm: float | None = Field(default=None, gt=0, description="Average size of flats sold, if published")
    size: HomeCitySize | None = Field(default=None, description="Missing where no official size was found")
    rent: HomeCityRent | None = Field(default=None, description="Missing where no source was found")
    pay: HomeCityPay | None = Field(default=None, description="United States and United Kingdom: pay in the same place")
    costs: HomeCityCosts | None = Field(default=None, description="United States only")
    lat: float | None = Field(default=None, ge=-90, le=90, description="Missing only for the whole country")
    lon: float | None = Field(default=None, ge=-180, le=180)
    source_id: str | None = None
    metric: Metric | None = Field(default=None, description="Of the home price; missing only where the price is")
    clean_table: Literal["data/clean/home_prices.csv"] | None = None

    @model_validator(mode="after")
    def _priced_in_full_or_not_at_all(self):
        parts = (self.value, self.period, self.period_label, self.source_id, self.clean_table, self.metric)
        if any(v is None for v in parts) and any(v is not None for v in parts):
            raise ValueError(f"{self.name}: a price needs its value, period and source, or none of them")
        return self


class HomeCountry(Strict):
    iso3: Literal["USA", "DEU", "IND", "CHE", "GBR", "AUT", "BRA", "CAN", "CHN", "ESP", "FRA", "IRL", "ITA", "JPN", "NLD",
                  "POL", "PRT", "SWE"]
    name: str
    currency: Literal["USD", "EUR", "INR", "CHF", "GBP", "BRL", "CAD", "CNY", "JPY", "PLN", "SEK"]
    coverage: Coverage = Field(description="Availability state of official city home prices for this country")
    rate: HomeRate | None = Field(default=None, description="Missing where no loan rate may be shown (Japan): the reader types one")
    typical_pay: HomeTypicalPay
    tax_bands: list[HomeTaxBand] = Field(description="Used for take-home pay where the country's own bands are known")
    take_home: list[HomeTakeHome] = Field(description="Otherwise: points of pay before and after tax, by region")
    savings_returns: list[HomeSavingsReturn] = Field(description="Empty where no source is read yet: no rent-or-buy sum")
    rules: list[HomeRule] = Field(min_length=3)
    rules_checked: str = Field(description="When the rules were last read against their sources")
    cities: list[HomeCity] = Field(min_length=1, description="A price only where it is openly licensed and official")


class HomeMeta(Strict):
    built: date
    sources: list[HomeSource] = Field(min_length=1)


class HomeAffordability(Strict):
    """public/data/home-affordability.json: inputs for the 'Can I buy this home?' tool."""
    meta: HomeMeta
    countries: list[HomeCountry] = Field(min_length=2)

    @model_validator(mode="after")
    def sources_resolve(self):
        ids = {s.id for s in self.meta.sources if s.kind}
        for c in self.countries:
            if not any(b.kind == "income_tax" for b in c.tax_bands) and len(c.take_home) < 2:
                raise ValueError(f"{c.iso3}: no way to work out take-home pay")
            named = [c.rate and c.rate.source_id, c.typical_pay.source_id, *(b.source_id for b in c.tax_bands),
                     *(h.source_id for h in c.take_home), *(r.source_id for r in c.savings_returns)]
            for x in c.cities:
                named += [x.source_id, x.rent and x.rent.source_id, x.pay and x.pay.source_id,
                          x.costs and x.costs.source_id]
            for sid in filter(None, named):
                if sid not in ids:
                    raise ValueError(f"{c.iso3}: source {sid} is not in meta.sources")
        return self


class SummaryFile(Strict):
    layout: str
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    bytes: int = Field(gt=0)


class SummaryRow(Strict):
    region: str  # "" is the whole country
    area: Literal["all", "urban"]
    median: float = Field(gt=0)  # rupees a month
    sample: int = Field(ge=100)  # unweighted answers; never a record


class MicrodataSummary(Strict):
    """data/manual/mospi_summary/<survey>-<version>.json: medians worked out on the owner's computer."""
    survey: str
    script_version: int
    files: list[SummaryFile] = Field(min_length=1)
    rows: list[SummaryRow] = Field(min_length=1)


class PayCheck(Strict):
    who: str = Field(max_length=40, description="Whose pay it counts, as printed on the page")
    source: str = Field(min_length=10)
    url: str = Field(pattern=r"^https://")
    from_year: str = Field(pattern=r"^\d{4}(-\d{2})?$")
    to_year: str = Field(pattern=r"^\d{4}(-\d{2})?$")
    real_pay_index: float = Field(gt=50, lt=200, description="Pay after inflation in to_year, from_year = 100")
    through: str = Field(pattern=r"^\d{4}(-Q[1-4]|-\d{2})?$", description="The last period the count covers")
    since: str | None = Field(default=None, pattern=r"^\d{4}-Q[1-4]$",
                              description="The first quarter covered, where a period was never collected")
    names_pay: Literal[True] | None = Field(
        default=None, description="True when `who` already names pay or wages explicitly")
    metric: Metric


class CountedFact(Strict):
    label: str = Field(max_length=50, description="In plain words, as printed on the page")
    topics: str = Field(pattern=r"^(rent|own|health|loan|buy|people|other)( (rent|own|loan))*$", description="Which questions on the page it answers")
    means: str | None = Field(default=None, max_length=70, description="What it means for the reader, where that differs by country")
    partial: Literal[True] | None = Field(
        default=None, description="True when the office covers part of the topic and leaves the rest unstated")
    quote: str = Field(description="The statistics office's own sentence, with a translation where needed")
    url: str = Field(pattern=r"^https://")


class PriceCheck(Strict):
    iso3: Iso3
    name: str
    office: str
    office_url: str = Field(pattern=r"^https?://")
    own_home: Literal["as_if_rented", "owner_costs", "rents_in_towns", "not_counted"] = Field(
        description="How the inflation figure treats people who own their home")
    imf_mark: Literal["A", "B", "C", "D"] = Field(description="The IMF's mark for the country's price figures; A is best")
    imf_date: str = Field(pattern=r"^\d{4}-\d{2}$")
    imf_page: int = Field(ge=1)
    imf_url: str = Field(pattern=r"^https://")
    counts: list[CountedFact] = Field(min_length=1, description="What the inflation figure includes, beyond everyday shopping")
    leaves_out: list[CountedFact] = Field(min_length=1, description="What it does not include")
    note: str | None = Field(default=None, description="One documented problem, if one was found")
    note_url: str | None = None
    pay_check: PayCheck


class PriceChecks(Strict):
    """public/data/price-checks.json: how inflation is made in each country, and a second official count of pay."""
    meta: HomeMeta
    countries: list[PriceCheck] = Field(min_length=len(COUNTRIES), max_length=len(COUNTRIES))


class RegistrySource(Strict):
    """One source, and on what terms its figures are used here."""
    id: str
    name: str
    publisher: str
    url: str = Field(pattern=r"^https?://")
    datasets: list[str] = Field(min_length=1, description="Exact table, series or file ids")
    licence: str = Field(min_length=3)
    licence_url: str = Field(pattern=r"^https?://", description="Page that states the terms")
    status: Literal["open", "share_alike", "non_commercial", "quoted_with_credit", "reference_only"] = Field(
        description="open: free reuse with credit. quoted_with_credit: official figures, no open licence stated")
    note: str | None = None
    latest_period: str | None = Field(default=None, description="Newest period of this source on the site")
    used_in: list[str] = Field(min_length=1, description="Files in public/data that show it")


class RegistryMeta(Strict):
    built: date
    use: str = Field(description="How this site and its compiled data may be used")
    sources: list[RegistrySource] = Field(min_length=1)

    @model_validator(mode="after")
    def ids_are_unique(self):
        if len({s.id for s in self.sources}) != len(self.sources):
            raise ValueError("a source id appears twice")
        return self


class SourceRegistry(Strict):
    """public/data/sources.json: every source behind the site, its datasets, licence and newest period."""
    meta: RegistryMeta


class GlossaryUse(Strict):
    """Where one figure comes from. `source_ids` point to meta.sources in the same file."""
    source_ids: list[str] = Field(min_length=1)
    datasets: list[str] = Field(min_length=1)
    latest: str
    estimate: bool = False


class GlossaryCountry(GlossaryUse):
    iso3: Iso3
    comparable: bool = True
    national_definition: str | None = None


class GlossaryMetric(Strict):
    id: str
    file: str = Field(description="File in public/data that shows it")
    unit: str
    definition: str = Field(min_length=15)
    countries: list[GlossaryCountry] = Field(min_length=1)


class GlossaryCity(Strict):
    iso3: Iso3
    name: str
    region: str
    price: GlossaryUse | None = None
    rent: GlossaryUse | None = None
    pay: GlossaryUse | None = None
    costs: GlossaryUse | None = None


class Glossary(Strict):
    """public/data/glossary.json: what each measure and each city's figures mean and where they come from."""
    meta: RegistryMeta
    metrics: list[GlossaryMetric] = Field(min_length=1)
    cities: list[GlossaryCity] = Field(min_length=1)

    @model_validator(mode="after")
    def sources_resolve(self):
        ids = {s.id for s in self.meta.sources}
        uses = [u for m in self.metrics for u in m.countries] + [u for c in self.cities for u in (c.price, c.rent, c.pay, c.costs) if u]
        missing = {i for u in uses for i in u.source_ids} - ids
        if missing:
            raise ValueError(f"sources without an entry: {sorted(missing)}")
        return self


TOOLS: dict[str, type[Strict]] = {"home-affordability": HomeAffordability, "price-checks": PriceChecks,
                                  "sources": SourceRegistry, "glossary": Glossary}


def json_schema(name: str) -> dict:
    model = FILES.get(name) or TOOLS[name]
    schema = model.model_json_schema()
    schema["$schema"] = "https://json-schema.org/draft/2020-12/schema"
    schema["$id"] = f"{name}.schema.json"
    return schema

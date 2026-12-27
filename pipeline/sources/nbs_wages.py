"""China, National Bureau of Statistics: average yearly wage in urban non-private units (no key).

One press release a year (each May) on www.stats.gov.cn. Each states that year's figure and the
increase on the year before, so the year before can be read from the same official page:
  2020 = 2021 figure - 2021 increase; 2022 = 2023 figure - 2023 increase.
Where a year is read both ways (2023 and 2024 from their own release and the next), the two must
agree, or the parse stops: NBS would have revised the figure. Checked 22 Dec 2026.

Scope (NBS's own note): legal-entity units in towns with 5 or more staff, state-owned, collective,
joint-stock, foreign-invested and so on. Private firms, the self-employed and rural work are not in
this figure. NBS's data portal (data.stats.gov.cn) answered 403 from this host; the releases answer.
"""
from __future__ import annotations

import html
import re

SOURCE = {"id": "nbs_wages", "name": "National Bureau of Statistics of China, average wage of employed persons",
          "url": "https://www.stats.gov.cn/sj/zxfb/"}
# release year -> page. The 2019 and 2021 releases are NBS's own 2023 re-posts of the originals.
RELEASES = {
    2019: "https://www.stats.gov.cn/sj/zxfb/202302/t20230203_1900727.html",
    2021: "https://www.stats.gov.cn/sj/zxfb/202302/t20230203_1901472.html",
    2023: "https://www.stats.gov.cn/sj/zxfb/202405/t20240520_1950434.html",
    2024: "https://www.stats.gov.cn/sj/zxfb/202505/t20250516_1959826.html",
    2025: "https://www.stats.gov.cn/sj/zxfb/202605/t20260515_1963707.html",
}
_FIGURE = re.compile(r"(\d{4})年[，,]?全国城镇非私营单位就业人员年平均工资为?(\d+)元[，,]比上年增加(\d+)元")


def parse(page: str) -> tuple[int, float, float]:
    """(year, yuan a year, increase on the year before) from one release."""
    text = re.sub(r"\s+", "", html.unescape(re.sub(r"<[^>]+>", "", page)))
    m = _FIGURE.search(text)
    if not m:
        raise ValueError("NBS wage release: headline sentence not found; the page layout changed")
    return int(m.group(1)), float(m.group(2)), float(m.group(3))


def combine(parsed: dict[int, tuple[int, float, float]]) -> dict[int, tuple[float, str]]:
    """{year: (yuan, how it was read)} from the parsed releases."""
    out: dict[int, tuple[float, str]] = {}
    derived: dict[int, float] = {}
    for release, (year, value, rise) in sorted(parsed.items()):
        if year != release:
            raise ValueError(f"NBS release listed for {release} reports {year}")
        out[year] = (value, f"{year} release")
        derived[year - 1] = value - rise
    for year, value in derived.items():
        if year in out:
            if abs(out[year][0] - value) > 1:
                raise ValueError(f"NBS {year}: {out[year][0]} in its own release, {value} from the next")
        else:
            out[year] = (value, f"{year + 1} release, {year + 1} figure minus its increase on {year}")
    return dict(sorted(out.items()))


def fetch(cache) -> dict[int, tuple[float, str]]:
    def check(body: bytes):
        parse(body.decode("utf-8", "ignore"))
    return combine({y: parse(cache.get(u, f"step3_nbs_wage_{y}.html", check=check).decode("utf-8", "ignore"))
                    for y, u in RELEASES.items()})

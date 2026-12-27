"""England, Department for Education, Graduate labour market statistics (no key).

Labour Force Survey estimates for people living in England, 2007-2024. DfE stopped the series after
2024. The release page carries the id of the current release; its "all files" zip holds the CSVs.
"""
import csv
import io
import re
import zipfile

SOURCE = {"id": "dfe_glms", "name": "UK Department for Education, Graduate labour market statistics",
          "url": "https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-statistics"}
PAGE = SOURCE["url"]
FILES = "https://content.explore-education-statistics.service.gov.uk/api/releases/{}/files"


def parse_release_id(html: str) -> str:
    m = re.search(r'"releaseVersionId":"([0-9a-f-]{36})"', html)
    if not m:
        raise ValueError("DfE release page: no releaseVersionId; the page layout changed")
    return m.group(1)


def parse(data: bytes) -> list[dict]:
    """First-degree graduates aged 21-30 (postgraduates are a separate group in the file):
    [{year, employment_rate, high_skill_employment_rate}], percent of all such graduates."""
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        member = next(n for n in z.namelist() if re.search(r"data/employment_rates_by_graduate_type.*\.csv$", n)
                      and "/pt_" not in n)
        rows = csv.DictReader(io.StringIO(z.read(member).decode("utf-8-sig")))
        out = [{"year": int(r["time_period"]), "employment_rate": float(r["employment_rate"]),
                "high_skill_employment_rate": float(r["hs_employment_rate"])}
               for r in rows if r["age_group"] == "21-30" and r["graduate_type"] == "Graduate"]
    return sorted(out, key=lambda r: r["year"])


def fetch(cache) -> list[dict]:
    release = parse_release_id(cache.text(PAGE, "dfe_glms_page.html"))
    return parse(cache.get(FILES.format(release), "dfe_glms_files.zip"))

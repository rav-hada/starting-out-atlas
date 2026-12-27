"""SYNTHETIC India survey files for tests: invented records in the real layouts. No real respondent, no real figure.
They are written into temporary folders only and never reach data/ or public/."""
from pathlib import Path

from pipeline.sources import microdata_in as micro


def record(layout: str, constants: dict, **values) -> bytes:
    spec = micro.LAYOUTS[layout]
    line = bytearray(b" " * spec.length)
    for (a, b), text in constants.items():
        line[a - 1:b] = text.encode()
    for name, value in values.items():
        a, b = spec.fields[name]
        width = b - a + 1
        line[a - 1:b] = str(value).rjust(width, "0").encode()
    return bytes(line)


def person(year: str, earnings: int, age=30, status="31", state="27", sector="2", mult=10000) -> bytes:
    name = f"plfs_{year}"
    constants = {(8, 10): "104", (11, 12): "Q3"} if year == "2024" else {(6, 8): "104", (9, 10): "Q1"}
    extra = {"nss": 4, "nsc": 4, "quarters": 4} if year == "2024" else {}
    return record(name, constants, sector=sector, state=state, age=age, status=status, earnings=earnings, mult=mult,
                  **extra)


def dwelling(n: int, state="27", sector="2", kind="2") -> bytes:
    return record("hces_2023_dwelling", {(1, 4): "HCES", (40, 41): "03"}, fsu=n, stratum2=1, household=1,
                  sector=sector, state=state, dwelling=kind, mult=10000)


def item(n: int, value: int, code="520", sector="2") -> bytes:
    return record("hces_2023_items", {(1, 4): "HCES", (40, 41): "09"}, fsu=n, stratum2=1, household=1, sector=sector,
                  item=code, value=value, mult=10000)


def write(path: Path, lines: list[bytes]) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b"".join(line + b"\r\n" for line in lines))
    return path


def folder(base: Path, years=("2024", "2025"), rents=True) -> Path:
    """A folder as a person might fill it, under the publisher's own file names."""
    for year in years:
        # 150 urban and 120 rural earners in Maharashtra, 40 urban in Delhi: Delhi is below the smallest sample.
        lines = [person(year, 20_000 + 100 * i) for i in range(150)]
        lines += [person(year, 10_000 + 10 * i, sector="1") for i in range(120)]
        lines += [person(year, 50_000, state="07") for _ in range(40)]
        lines += [person(year, 999_999, age=40), person(year, 999_999, status="51"), person(year, 0)]
        write(base / f"calendar {year}" / "CPERV1.TXT", lines)
    if rents:
        write(base / "hces24_lvl_03.txt", [dwelling(n) for n in range(120)] + [dwelling(n, kind="1") for n in range(120, 140)])
        write(base / "hces24_lvl_09.txt", [item(n, 5_000 + 10 * n) for n in range(120)]
              + [item(1, 99_999, code="539"), item(130, 99_999)])  # imputed rent, and an owner: never counted
    return base

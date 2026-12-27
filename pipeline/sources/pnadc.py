"""Brazil, PNAD Continua annual microdata, first visit (IBGE, no key).

A fixed-width file per year; column positions are read from IBGE's own SAS input file, which is
downloaded with the data (they move between years). File names carry the revision date, so they
are looked up in IBGE's folder listing. V4010 is the COD occupation code, built on ISCO-08: its
first digit is the ISCO major group (0 armed forces). VD3004 = 7 is completed higher education.
"""
import io
import re
import zipfile
from pathlib import Path

from .archive import archive

SOURCE = {"id": "ibge_pnadc", "name": "IBGE, PNAD Continua annual microdata (first visit)",
          "url": "https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html"}
BASE = ("https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/"
        "Anual/Microdados/Visita/Visita_1")
YEARS = (2019, 2025)  # the baseline and the latest; each file is about 190 MB
VARIABLES = ("Ano", "V1032", "V2009", "V4010", "VD3004", "VD4002")


def parse_listing(html: str, pattern: str) -> str:
    """The newest file in an IBGE folder listing that matches `pattern`."""
    names = sorted(set(re.findall(f'href="({pattern})"', html)))
    if not names:
        raise ValueError(f"IBGE listing: nothing matches {pattern}")
    return names[-1]


def parse_layout(text: str) -> dict[str, slice]:
    """SAS input lines such as '@0103 V2009   3.' to {variable: slice of the record}."""
    out = {}
    for start, var, width in re.findall(r"@(\d+)\s+(\w+)\s+\$?(\d+)\.", text):
        if var in VARIABLES:
            out[var] = slice(int(start) - 1, int(start) - 1 + int(width))
    missing = set(VARIABLES) - set(out)
    if missing:
        raise ValueError(f"PNADC layout: variables missing {sorted(missing)}")
    return out


def parse(data: bytes | Path, layout: dict[str, slice], year: int) -> dict[tuple[str, int], float]:
    """Occupied people with completed higher education: {(age group, ISCO major group): people}.

    Age group is "25-34" or "other". The weight V1032 is calibrated to the population."""
    age, edu, occupied, occ, weight, ano = (layout[v] for v in
                                            ("V2009", "VD3004", "VD4002", "V4010", "V1032", "Ano"))
    out: dict[tuple[str, int], float] = {}
    with zipfile.ZipFile(data if isinstance(data, Path) else io.BytesIO(data)) as z:
        with z.open(z.namelist()[0]) as f:
            for line in io.BufferedReader(f, 1 << 20):
                if line[occupied] != b"1" or line[edu] != b"7":
                    continue
                if int(line[ano]) != year:
                    raise ValueError(f"PNADC {year}: record for {line[ano]!r}")
                code = line[occ].strip()
                key = ("25-34" if 25 <= int(line[age]) <= 34 else "other", int(code[:1]) if code else -1)
                out[key] = out.get(key, 0.0) + float(line[weight])
    if not out:
        raise ValueError(f"PNADC {year}: no records; the file layout changed")
    return out


def fetch(cache) -> dict[int, dict[tuple[str, int], float]]:
    data_dir = cache.get(f"{BASE}/Dados/", "pnadc_visit1_data_listing.html").decode("latin-1")
    doc_dir = cache.get(f"{BASE}/Documentacao/", "pnadc_visit1_doc_listing.html").decode("latin-1")
    out = {}
    for year in YEARS:
        layout_name = parse_listing(doc_dir, rf"input_PNADC_{year}_visita1_\d+\.txt")
        zip_name = parse_listing(data_dir, rf"PNADC_{year}_visita1_\d+\.zip")
        layout = parse_layout(archive(cache, f"{BASE}/Documentacao/{layout_name}", layout_name).read_text("latin-1"))
        out[year] = parse(archive(cache, f"{BASE}/Dados/{zip_name}", zip_name), layout, year)
    return out

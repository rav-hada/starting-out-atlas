"""Brazil demographic census, residents by condition in the household and age (IBGE SIDRA API, no key).

  2010  table 1378 (full count): all residents, including people living alone in collective households
  2022  table 10186 (census sample): people aged 10 and over in private households
"Condição no domicílio" is the relationship to the person responsible for the household. Children are
"filho(a)" (of the responsible person, with or without the spouse) plus "enteado(a)" (stepchild).
"""
import gzip
import json

SOURCE = {"id": "ibge_census", "name": "IBGE, Censo Demográfico (SIDRA)",
          "url": "https://sidra.ibge.gov.br/pesquisa/censo-demografico/series-temporais"}
API = "https://servicodados.ibge.gov.br/api/v3/agregados"
URL_2010 = (f"{API}/1378/periodos/2010/variaveis/93?localidades=N1%5Ball%5D&classificacao="
            "1%5B0%5D%7C2%5B0%5D%7C287%5B93087,93088,93089%5D%7C455%5B0,11951,11952,11977%5D")
URL_2022 = (f"{API}/10186/periodos/2022/variaveis/1326?localidades=N1%5Ball%5D&classificacao="
            "464%5B50292%5D%7C58%5B1144,1145,1146%5D%7C11603%5B31654,9669,9670,93330%5D")
AGES = {"20 a 24 anos": "20-24", "25 a 29 anos": "25-29", "30 a 34 anos": "30-34"}
CHILD = {"Filho(a)", "Filho(a) do responsável e do cônjuge", "Filho(a) somente do responsável", "Enteado(a)"}
COLLECTIVE = "Individual em domicílio coletivo"


def parse(content: bytes) -> list[dict]:
    """[{year, age, total, child, collective}] head counts, Brazil. `collective` is 0 for 2022."""
    if content[:2] == b"\x1f\x8b":  # the server sometimes compresses without being asked
        content = gzip.decompress(content)
    acc: dict[tuple[int, str], dict] = {}
    for variable in json.loads(content):
        for result in variable["resultados"]:
            cats = [next(iter(c["categoria"].values())) for c in result["classificacoes"]]
            age = next((AGES[c] for c in cats if c in AGES), None)
            if age is None:
                continue
            for series in result["series"]:
                for year, value in series["serie"].items():
                    r = acc.setdefault((int(year), age),
                                       {"year": int(year), "age": age, "total": 0, "child": 0, "collective": 0})
                    condition = cats[-1]  # condition in the household is the last classification
                    if condition == "Total":
                        r["total"] = int(value)
                    elif condition in CHILD:
                        r["child"] += int(value)
                    elif condition == COLLECTIVE:
                        r["collective"] = int(value)
    out = [r for _, r in sorted(acc.items())]
    if not out or not all(r["total"] and r["child"] for r in out):
        raise ValueError("IBGE: missing totals or children; table layout changed?")
    return out


def fetch(cache) -> list[dict]:
    return (parse(cache.get(URL_2010, "ibge_censo2010_1378.json"))
            + parse(cache.get(URL_2022, "ibge_censo2022_10186.json")))

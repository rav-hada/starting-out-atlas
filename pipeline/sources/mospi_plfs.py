"""India, Periodic Labour Force Survey quarterly bulletin (MoSPI), a hand-copied file: the bulletin is a PDF at a new
address each quarter.

The bulletin gives, for ages 15-29 on current weekly status, how many of every 100 people are in the labour force
(paragraph 2.1.4) and how many are working (2.2.4). The difference is how many are jobless and looking. It is another
age band and another status rule than the rest of the jobs page, so it is never set against 2019.
"""
import json

from ..config import MANUAL

SOURCE = {"id": "mospi_plfs", "name": "India's statistics ministry (MoSPI), Periodic Labour Force Survey",
          "url": "https://www.mospi.gov.in/"}
FILE = MANUAL / "india_plfs_quarter.json"


def quarter() -> dict:
    """{'year', 'since', 'through', 'per_1000', 'bulletin'} of the newest bulletin copied. One quarter alone, not the
    four that `through` by itself stands for, so `since` names the same quarter."""
    d = json.loads(FILE.read_text())
    return {"year": int(d["through"][:4]), "since": d["through"], "through": d["through"],
            "bulletin": d["bulletin"],
            "per_1000": round(10 * (d["labour_force_per_100"] - d["workers_per_100"]), 1)}

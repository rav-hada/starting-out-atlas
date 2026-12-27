import json
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from pipeline import build as pipeline_build  # noqa: E402
from pipeline.config import CLEAN, PUBLIC  # noqa: E402
from pipeline.fallback import read_csv  # noqa: E402

FIXTURES = Path(__file__).parent / "fixtures" / "raw"
BUILT = "2026-12-21"
_INT_COLS = ("year", "comparable", "estimate", "break_in_series", "provisional")


def _typed_comparable(path: Path) -> list[dict]:
    rows = []
    for r in read_csv(path):
        row = dict(r)
        for col in _INT_COLS:
            row[col] = int(row[col])
        v = row["value"]
        row["value"] = int(v) if "." not in v else float(v)
        for col in ("pay_index", "cost_index"):
            if row[col] != "":
                row[col] = float(row[col])
        rows.append(row)
    return rows


@pytest.fixture(scope="session")
def built(tmp_path_factory):
    """Run the whole pipeline offline on the fixtures once; return (clean_dir, public_dir, docs)."""
    out = tmp_path_factory.mktemp("build")
    clean, public = out / "clean", out / "public"
    docs = pipeline_build.build(raw_dir=FIXTURES, clean_dir=clean, public_dir=public, offline=True, built=BUILT)
    return clean, public, docs


@pytest.fixture(scope="session")
def built_comparable(built):
    """Typed comparable_* rows produced by the single session fixture build."""
    clean = built[0]
    cache: dict[str, list[dict]] = {}

    def get(step: str) -> list[dict]:
        if step not in cache:
            cache[step] = _typed_comparable(clean / f"comparable_{step}.csv")
        return cache[step]

    return get


@pytest.fixture(scope="session")
def committed_clean():
    """All committed data/clean/*.csv tables read once per session (read-only)."""
    return pipeline_build.read_clean(CLEAN)


@pytest.fixture(scope="session")
def committed_public():
    """All committed public/data/*.json documents read once per session (read-only)."""
    return {p.stem: json.loads(p.read_text()) for p in sorted(PUBLIC.glob("*.json"))}

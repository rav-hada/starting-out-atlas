"""Every check in checks.py over the committed files."""
import os
from pathlib import Path

import pytest

from . import checks

ROOT = Path(os.environ.get("INVARIANTS_ROOT") or Path(__file__).resolve().parents[2])


@pytest.fixture(scope="module")
def data():
    return checks.Data.load(ROOT)


@pytest.mark.parametrize("check", checks.CHECKS, ids=lambda c: c.__name__)
def test_invariant(data, check):
    faults = check(data)
    assert not faults, f"{len(faults)} faults:\n" + "\n".join(faults[:40])


@pytest.mark.parametrize("shape", ["payment squeeze measures", "mortgage_rates table", "home_pay table",
                                   "city pay in the home tool", "take-home by region"])
def test_the_planned_shape_is_there(data, shape):
    assert checks.present(data)[shape], f"{shape}: not in the data yet (docs/v2/plan.md)"

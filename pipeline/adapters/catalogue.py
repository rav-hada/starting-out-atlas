"""Every module that declares sources. The build, the manifest and `--verify` read only these."""
from __future__ import annotations

from . import home, india, long_view, microdata, own_currency, pay, rates, steps, take_home

MODULES = (
    home,
    india,
    long_view,
    microdata,
    own_currency,
    pay,
    rates,
    steps,
    take_home,
    # Add further adapter modules here (and import them above).
)

ADAPTERS = tuple(a for m in MODULES for a in getattr(m, "ADAPTERS", ()))
INPUTS = tuple(i for m in MODULES for i in getattr(m, "INPUTS", ()))

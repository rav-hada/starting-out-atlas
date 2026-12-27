"""India's income tax for salaried people, new regime, income year 2025-26 (the page calls it
assessment year 2026-27; no official page for 2026-27 was found). Read by a person on 25 December 2026: the site has no data file. A surcharge comes on top of the tax of a
high income (10% above Rs 50 lakh, 15% above 1 crore, 25% above 2 crore in the new regime), with marginal relief: tax and
surcharge together rise by no more than the income over the line. The 4% cess is on tax and surcharge together. Read
25 December 2026 on the page below; the Finance Bill 2026 memorandum (https://www.indiabudget.gov.in/doc/memo.pdf) states
the same rates, surcharge and marginal relief, unchanged, for tax year 2026-27. The standard deduction (Rs 75,000, government budget release, https://www.pib.gov.in/PressReleasePage.aspx?PRID=2098406), the tax-free limit and the 4% cess are rules in pipeline/home.py."""
from __future__ import annotations

SOURCE = {"id": "india_income_tax", "name": "Income Tax Department of India, tax for salaried people",
          "url": "https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1"}
# Yearly income, after the standard deduction, above the first figure is taxed at the second (percent).
BANDS = ((0, 0), (400_000, 5), (800_000, 10), (1_200_000, 15), (1_600_000, 20), (2_000_000, 25), (2_400_000, 30))
# Taxable income above the first figure: the income tax is raised by the second (percent of the tax, not of the income).
SURCHARGE = ((5_000_000, 10), (10_000_000, 15), (20_000_000, 25))


def rows() -> list[dict]:
    return [{"iso3": "IND", "kind": kind, "region": "", "over": over, "rate_pct": float(rate), "period": "2025-26",
             "source_id": SOURCE["id"]}
            for kind, table in (("income_tax", BANDS), ("surcharge", SURCHARGE)) for over, rate in table]

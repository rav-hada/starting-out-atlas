# Starting Out Atlas, on one page

Is starting adult life harder than before 2019? The site checks work, pay, homes and rent in 18 countries. It is not publicly launched yet.

## What the data says

Each country's 2025 against its own 2019. Data built on 25 December 2026; figures can change monthly.

- **Looking for work:** out of every 1,000 people aged 15 to 24, students included, more had no job and
  were looking in 13 of 17 countries. Germany: 39, up from 30.
- **Open jobs:** more people of any age were looking for work per 10 open jobs in 8 of the 12 countries we can
  compare. Germany: 15 people, up from 10.
- **Pay:** average pay before tax beat living costs (prices of everyday shopping and bills) in 7 of 17
  countries, fell behind in 3, and is unclear in 7 (about even, or official figures disagree).
- **Homes:** a home takes more years of average pay before tax in 8 of 15 countries.
- **Rent:** for all tenants, rent takes a smaller share of average pay before tax in 9 of 16 countries and a
  bigger share in 2. New leases often cost more.

Pay is for all ages, except ages 25 to 34 in Canada, Brazil and India.

## Why you can trust it

- Only statistics offices, international bodies, central banks, public registers and open data are used. The
  licence of each source is recorded; a few allow only non-commercial use or quoting with credit.
- The code and method are in this repository.
- No AI model takes part in refreshing the figures.
- Gaps stay visible: China is not counted above, and the site says where a survey changed after 2019.

## How it stays up to date

A monthly program downloads the sources, rebuilds the figures and tests the site. By default, a person
approves new figures. A failed test changes nothing; a failed source leaves its figures as they were. A few
inputs, such as India's home-loan rate, are saved by hand.

English, German, Spanish, French, Italian and Hindi pages all update together.

[How it works](ARCHITECTURE.md) · [Sources](docs/sources.md) · [Run it yourself](README.md#quick-start)

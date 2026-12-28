# Buying since 1995: the long view

Added 28 Dec 2026. On **Own a home → Buying → Home price**, a switch shows **Since 2019** (the site's usual view) or
**Since 1995**. The 1995 view answers one question honestly: *does a home take more years of pay than it did when our
parents were starting out?*

## What is compared

| | Series | Source |
|---|---|---|
| Home prices | Selected residential property prices, nominal, quarterly; a year is the mean of its four quarters | Bank for International Settlements (`WS_SPP`, `bis_rpp`) |
| Pay | Average annual wage per full-time-equivalent employee, all ages and sectors, national currency, current prices | OECD (`DSD_EARNINGS@AV_AN_WAGE`, `oecd_wages`) |

The figure is `(price now ÷ price in 1995) ÷ (pay now ÷ pay in 1995)`, shown as years of pay for the site's one example
home (five years' pay in the first year). "Now" is the newest year both series have in full: 2025 at the time of writing.
Within 1% either way is "about the same", as everywhere on the site. Built in `pipeline/adapters/long_view.py` and
`pipeline/steps.py` (`long_view`); the clean table is `data/clean/home_long_view.csv`.

## What it is not

- **Not young people's pay.** No official pay series for 25-year-olds reaches back to 1995 in these countries, so none is
  made up. The pay is everyone's average, and the page says so.
- **Not spliced by us.** Each series is one published series. BIS itself links older national indexes into its selected
  series; that is BIS's own published series, shown as it stands.
- **Not filled in.** A country whose series start after 1995 has no figure, and the page names the year its series starts.

## Coverage (checked 28 Dec 2026)

| Since 1995 | Countries |
|---|---|
| Both series from 1995 | United States, Canada, Germany, Japan, United Kingdom, France, Italy, Switzerland, Ireland, Austria, Netherlands, Spain, Portugal, Sweden |
| Home prices start later | China (2006), India (2009), Brazil (2001), Poland (2010) |
| No OECD average-pay series | China, India, Brazil |

Findings, 1995 to 2025: a home takes **fewer** years of pay in Germany (about 4.1 years for a home of five years' pay in
1995), Japan (4.3) and Italy (4.7), and more in the eleven others, most in the Netherlands (11.5). Germany and Japan were
both coming off price peaks in 1995 (Japan's bubble, Germany's reunification boom); the figure says how far pay has moved
against prices since then, not that homes there are cheap.

## Routes tested

- BIS API, `startPeriod=1995`: answered 503 on 28 Dec 2026, as on 24 Dec. The bulk zip of the same dataset worked and is
  the second route in the code (`bis_rpp.fetch_long`), then the saved copy.
- OECD SDMX, `startPeriod=1995`: worked; every OECD country here has 1995 (Germany from 1991, Poland and Portugal from 1995).

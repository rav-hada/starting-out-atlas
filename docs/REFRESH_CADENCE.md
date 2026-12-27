# Refresh cadence

How often each official source publishes, and how overdue ones are found. How a refresh works, what it
checks and what happens on failure: [how the refresh behaves](development.md#how-the-refresh-behaves).

## The schedule

- **On GitHub, every Monday at 06:17 UTC** (`.github/workflows/refresh-data.yml`): a full refresh. A pull request
  opens only when every check passes; nothing is ever pushed to main. See [docs/v2/refresh.md](v2/refresh.md).
- **On a Mac, the 8th at 07:30** (optional, not loaded): reads how fresh every source is and downloads only
  when an automatic source is overdue. It never commits, pushes or publishes.

A release is picked up within a week of being published.

| Command | What it does |
|---|---|
| `npm run refresh-data` | Download every source, rebuild, review, run every gate. |
| `npm run refresh-data -- --dry-run` | The plan only. No network, writes nothing. |
| `npm run refresh:offline` | The same from saved downloads. |
| `npm run refresh:check` | Freshness only. No network, no rebuild. |
| `npm run refresh:local` | The hand-saved files: what is expected, then rebuild and check. `-- --add FILE` adds one. |
| `npm run refresh-data -- --scheduled` | What the Mac job runs. |

## Enable the monthly job (macOS)

The file `scripts/launchd/local.starting-out-atlas.refresh.plist` is ready and not loaded. Run `npm run setup` in that checkout first: the job uses its packages. It holds
placeholders for the checkout folder and the home folder; run these from the checkout the job should use:

    sed -e "s|__PROJECT_DIR__|$PWD|g" -e "s|__HOME__|$HOME|g" scripts/launchd/local.starting-out-atlas.refresh.plist > ~/Library/LaunchAgents/local.starting-out-atlas.refresh.plist
    launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/local.starting-out-atlas.refresh.plist

Turn it off with `launchctl bootout gui/$(id -u)/local.starting-out-atlas.refresh`.
The installed copy keeps pointing at that checkout. If it is moved or removed, run the commands again from
the new one (turn the old job off first).

## Each source

The machine-readable version is `data/refresh_schedule.json`; this table is made from it. "Overdue after"
counts months from the end of the newest period in the clean table. "By hand" means a new release needs a
person; the file says what to do.

| Source | Publishes | Fetched | Overdue after |
|---|---|---|---|
| World Bank, World Development Indicators (youth jobless rate, NEET share, CPI) | yearly | automatic | 20 months |
| ILOSTAT (ILO): jobless, long-term jobless, NEET, pay by age | yearly | automatic | 22 months |
| Eurostat: NEET, living with parents, population (European countries) | yearly | automatic | 22 months |
| Statistics Bureau of Japan, Labour Force Survey | yearly | by hand | 16 months |
| OECD, average annual wages | yearly | automatic | 20 months |
| OECD, CPI actual rentals (European countries) | monthly | automatic | 20 months |
| China NBS, yearly wage release (urban non-private units) | yearly | by hand | 19 months |
| BIS, residential property prices | quarterly | automatic | 20 months |
| Rent price indices: BLS (USA), StatCan (CAN), ONS (GBR), Japan CPI, IBGE IPCA (BRA), MoSPI (IND) | monthly | automatic | 16 months |
| US BLS, job openings (JOLTS) | monthly | automatic | 16 months |
| Statistics Canada, job vacancies (JVWS) | monthly | automatic | 16 months |
| Eurostat, job vacancy statistics | quarterly | automatic | 16 months |
| ONS, vacancy survey | monthly | automatic | 16 months |
| Japan MHLW, openings-to-applicants ratio (e-Stat) | monthly | automatic | 16 months |
| New York Fed, college labour market (underemployment, unemployment, graduate pay) | quarterly | automatic | 6 months |
| US Census, table AD-1 adults living with parents | yearly | automatic | 15 months |
| Eurostat Structure of Earnings Survey (German pay by age) | every four years | automatic | 76 months |
| US Census Bureau, Housing Vacancy Survey: median asking rent | quarterly | automatic | 7 months |
| Statistics Canada 46-10-0092 rents | quarterly | automatic | 6 months |
| ECB, German home-loan rate (Bundesbank fallback) | monthly | automatic | 3 months |
| HUD, FHA Single Family Portfolio Snapshot: US home-loan rate | monthly | automatic | 4 months |
| Swiss National Bank, 10-year fixed mortgage rate | monthly | automatic | 3 months |
| US Census Bureau, American Community Survey: home values, rents, property tax and insurance by metro area | yearly | by hand | 22 months |
| German valuation boards: North Rhine-Westphalia, Hamburg, Brandenburg, Lübeck | yearly | automatic | 20 months |
| Berlin valuation board yearly market report | yearly | automatic | 17 months |
| Zurich and Geneva city prices | yearly | automatic | 17 months |
| ONS, young adults living with parents | yearly | automatic | 17 months |
| Survey microdata listed by year in code: US CPS ASEC, Canada LFS, Brazil PNAD Continua, Japan e-Stat | yearly | by hand | 22 months |
| Censuses: Statistics Canada, Brazil IBGE, Japan | every five years | by hand | 96 months |
| Reserve Bank of India, housing-loan rate (Table 9) | monthly | by hand | 3 months |
| National Housing Bank RESIDEX city prices | quarterly | automatic | 6 months |
| Deutschlandatlas, asking rents by district | yearly | automatic | 22 months |
| Swiss Federal Statistical Office, rents in the largest cities | yearly | by hand | 30 months |
| Second official pay counts, how inflation is made, what inflation counts | yearly | by hand | 16 months |
| Lending rules, taxes and buying costs | when a rule changes | by hand | not tracked |
| Bank of England, UK home-loan rates by size of deposit | monthly | automatic | 3 months |
| Bank of Canada, new home-loan rates | monthly | automatic | 4 months |
| HM Land Registry, prices first-time buyers paid | monthly | automatic | 4 months |
| UK income tax, National Insurance and purchase tax bands (GOV.UK, Wales, Scotland) | yearly | automatic | 17 months |
| OECD Taxing Wages, take-home pay | yearly | automatic | 18 months |
| ONS, Price Index of Private Rents, UK city rents | monthly | automatic | 4 months |
| India income tax bands, new regime | when a rule changes | by hand | not tracked |
| GeoNames, city coordinates | when a rule changes | automatic | not tracked |

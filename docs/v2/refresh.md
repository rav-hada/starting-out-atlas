# Keeping the data current

## On GitHub, every Monday (and by hand)

`.github/workflows/refresh-data.yml`; by hand under Actions, "Refresh data", "Run workflow" (`dry_run` prints the plan).

| Job | What it does |
|---|---|
| Download, build and review | Every public source; a second build from the downloads must give the same bytes; the files must match the manifest; every changed figure is reviewed. |
| Gates, side by side | Python lint, data tests and invariants; site tests, type check and build; browser checks in two halves. |
| Open the refresh pull request | Only when every gate passed. The title ends in "needs review" when a figure moved beyond the review limit, and the text lists those moves. |
| Report failure | A failed check opens or updates the issue "Data refresh failed" with the job and step. |

Nothing new: nothing happens. The same figures already waiting in an open refresh pull request: nothing happens.
Nothing is ever pushed to main.

A source that does not answer keeps its last figures and is named in the report. After three runs in a row it is flagged
for review, or gets the issue "Data refresh: a source keeps failing" when nothing else changed. Downloads are kept in
the runner's cache between weeks; every source is still asked again, so a saved copy never stands in silently.

Optional: secrets `BLS_API_KEY`, `FRED_API_KEY`; variables `SITE_URL`, `ENABLE_NHB_RESIDEX`. With the FRED key, US
price series are read from FRED when BLS refuses. A pull request opened by a workflow does not start CI again (a GitHub
rule); the refresh run is its record. "Allow GitHub Actions to create pull requests" must be on, otherwise an issue
names the branch.

## On your own computer: the hand-saved files

    npm run refresh:local                       # list them, rebuild, check, install
    npm run refresh:local -- --list             # list only
    npm run refresh:local -- --add ~/Downloads/file

A file is recognised by its content, checked by the code that reads it in every build, and copied in only after the
rebuild, manifest check, invariants and tests pass in a temporary copy of the project. Nothing is committed. It stops if
the downloads saved in `data/raw/` are older than the figures in the project; run `npm run refresh-data` first.

## India survey files (optional)

Free login at [microdata.gov.in](https://microdata.gov.in/NADA/index.php/catalog), then the text files of:

| Study | Files needed |
|---|---|
| [Labour force survey 2024](https://microdata.gov.in/NADA/index.php/catalog/254) | `CPERV1.TXT` |
| [Labour force survey 2025](https://microdata.gov.in/NADA/index.php/catalog/284) | `CPERV1.TXT` |
| [Consumption survey 2023-24](https://microdata.gov.in/NADA/index.php/catalog/237) | levels 03 and 09 |

Add each with `--add`; they are kept in `data/microdata/` (or `MOSPI_MICRODATA_DIR`), which is never committed. Only
medians and sample sizes are written to the data, for groups of at least 100 answers. Without the files the build keeps
the rows last made with them.

The portal's terms allow use "for statistical and scientific research purposes only" and the reporting of "aggregated
information", and forbid passing the files on. They do not name the Government Open Data Licence.

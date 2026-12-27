Small copies of real downloads from 21 Dec 2026, named as the pipeline saves them in `data/raw/`.
ILOSTAT and World Bank files are cut to USA, CAN, DEU, FRA, ITA from 2008 and to the age groups the
pipeline uses; The World Bank CPI file keeps every economy from 2008 (Step 3 needs every one). The NBS
wage releases (`step3_nbs_wage_*.html`, 22 Dec 2026) keep only the paragraph with the headline figure. Everything
else is the full file. Tests run the whole pipeline offline from here.

Ireland, Austria, the Netherlands, Spain, Portugal, Sweden and Poland (25 Dec 2026): their rows from 2008 were
added to the ILOSTAT, World Bank, OECD and BIS files; the Eurostat files are the full downloads of that day.

US official sources, cut from downloads of 25 Dec 2026: `acs{year}_*.dat` keep the header and the 30 metro areas of
`census_homes.METROS`; `census_hvs_histtab11.xlsx` keeps both blocks of the sheet from 2015 (plus 1988).

German and Japanese official data (25 Dec 2026), cut down: `deutschlandatlas_*` keeps the download links, the rent column of the cities used and the one workbook
string that names the year; `mhlw_openings_list.html` keeps one entry of e-Stat's list page and
`mhlw_openings_table1.xlsx` the headings, the yearly rows from 2015 and the quarters of 2019.

Pay by age and city, new home-loan rates, savings and Scottish tax (25 Dec 2026): the small downloads (`bcb_*`, `bfs_*`,
`bls_*`, `cbs_*`, `ecb_mir_new_*`, `ine_*`, `savings_*`, `scb_*`, `uk_scottish_*`, `uk_student_loans`) are whole. The
large ones keep only what is read: `ons_ashe*` the headings and the rows used, saved as `.xlsx`; `ons_ashe*_page.html`
the download links; `ba_entgelt_*` sheet 3.2; `fhfa_nmdb_*` the national average interest rate; `step3_ons_pipr.xlsx`
the United Kingdom rows and each city's newest month.

Step 1 up to the newest quarter (26 Dec 2026): `ilo_step1_*_Q.csv`, `eurostat_step1_lfsi_neet_q.json`,
`eurostat_jvs_q_r21.json` and `mhlw_openings_table1.xlsx` (now with its monthly rows) are whole downloads of that day.

Newest months and quarters (26 Dec 2026): `eurostat_hicp_rent_monthly.json`, `eurostat_lci_wages_q.json`,
`fred_ces0500000003.csv`, `ibge_pnadc_pay_6390.json`, `mospi_cpi2024_*`, `oecd_cpi_monthly_*`, `ons_kab9.csv` and
`statcan_seph_14100203.json` are whole downloads of that day. `statat_vpi25.csv` keeps the all-items rows and
`gus_cpi_monthly.csv` the 12-month changes from 2019.
`destatis_wages_page.html` keeps the report links, `destatis_verdienste_quarter.xlsx` the sheet 62361-b01 and
`mhlw_wage_index.csv` the all-industry rows of firms with 5 or more, from 2019.

United Kingdom job counts (26 Dec 2026): `ons_lfs_a05.xls` and `ons_lfs_unem01.xls` keep the People sheet's headings
and calendar quarters from 2000, `ons_lfs_neet.xlsx` the same for the sheet "People - NSA"; the three
`ons_lfs_*_page.html` keep the download link; `nomis_uk_age_15.csv` is the whole reply. Contact lines are left out.

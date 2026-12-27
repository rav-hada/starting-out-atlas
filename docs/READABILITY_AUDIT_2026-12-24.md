# Readability audit and simplification plan, 24 December 2026

**Status:** plan for approval. No app code was changed.
**Checked:** all 9 tabs in 30 states, each at 1440 and 390 pixels wide (60 full-page pictures in `audit-screenshots/`, kept out of git).

- [1. Summary](#1-summary)
- [2. Fixes that apply everywhere](#2-fixes-that-apply-everywhere)
- [3. Tab by tab](#3-tab-by-tab)
- [4. `Can I buy?` data and realism audit](#4-can-i-buy-home-loan-tool--data--realism-audit)
- [5. Missing datasets manifest](#5-missing-datasets-manifest)
- [6. Official public APIs audit](#6-official-public-apis-audit)
- [7. Build order, tests and decisions](#7-build-order-tests-and-decisions)
- [8. What was not checked](#8-what-was-not-checked)

---

## 1. Summary

The site's numbers are careful, but a first-time reader has to work out what each one is measured against. Six causes explain most of the confusion:

| # | Problem | Fix |
|---|---|---|
| 1 | Text stops at half the page while the right side is empty | Remove the width limits and cut filler; most headings then fit one line at 1440 |
| 2 | "35 left over" does not say left over from what | Show pay and costs beside every result |
| 3 | Gains and losses both grow to the right; grey, blue and orange change meaning | One bar: a line in the middle, short to the left in orange, left over to the right in blue |
| 4 | Five different ways to label the same bar, and "Towns only" | One legend; "Urban areas only" everywhere |
| 5 | Repeated filler ("may be different", orphan "Not shown") | Cut it, or move it into Details |
| 6 | A black box appears around a tab after a mouse click | Show a focus ring for keyboard users only |

**`Can I buy?`** has a sound core but covers only 4 of the site's 11 countries, never shows take-home pay, and leaves out debts, a second income and most running costs. Its default buyer cannot buy in the default city of any of the four countries. Section 4 lists what to add and section 5 where each figure comes from.

**Data sources:** most gaps can be filled by free official sources that answered without an API key or VPN. Three are worth adding first: OECD take-home pay, the Bank of England and the Bank of Canada.

---

## 2. Fixes that apply everywhere

### 2.1 Use the width of the page

The content column is 1,120 px wide at 1440. Every heading that wrapped used only 542–627 px, leaving 493–578 px empty. The "Who is counted" text left 193–257 px empty.

- Remove `max-w-[48ch] text-balance` from the heading (`src/components/Chart.tsx:58`) and `max-w-[76ch]` from the setup text (`Chart.tsx:68`).
- Cap the heading at 32 px instead of 34 px (`src/styles/global.css:42`).
- Shorten the words as below. These were tested in the real page: one line at 1440 and 1280, and three lines on a phone instead of five or six.

| Tab | Proposed heading |
|---|---|
| Job-hunting | In 7 of 10 countries, more young people are looking for work than in 2019 |
| Open jobs | More people compete for each open job than in 2019, in all 5 countries |
| Pay | Pay beat the cost of living in 3 of 10 countries and fell behind in 2 |
| Renting | Rent took a bigger share of pay in 1 of 9 countries and a smaller one in 4 |
| Buying | A home costs more years of pay than in 2019 in 4 of 10 countries |
| Inflation | In Switzerland, what cost 1,000 francs in 2019 cost 1,062 francs in 2025 |

The counts must keep coming from the data, never typed. Long "Your country" headings (Germany, India, United States) still need two lines at 32 px; that is fine if the lines are balanced.

| Tab | Proposed setup line |
|---|---|
| Job-hunting | Out of every 1,000 people aged 15–24, how many had no job and were looking for one. Students count too. |
| Open jobs | How many people of any age were looking for work, for every 10 open jobs. |
| Pay | In 2019 you earned 1,000 a month and spent all of it on living costs. Both then rose at your country's official rate. |
| Renting | In 2019 you earned 1,000 a month and paid 300 of it in rent. Both then rose at your country's official rate. |
| Buying | In 2019 you earned 1,000 a month and a home cost 60,000. Both then rose at your country's official rate. |

### 2.2 Say what the number is compared with

Countries with one pay figure show pay and costs. Countries with two (Germany, India, the UK, Switzerland) lose both columns, which is why "€35 a month left over" floats free (`src/components/PaidStory.tsx:14-39`).

| Before | After |
|---|---|
| Germany · €35 a month left over | Germany, full-time jobs · pay 1,256 · costs 1,221 · **35 left over** |
| India · About ₹87 a month short | India, salaried men, 2017–18 to 2023–24 · **about 87 short** · no yearly figure |

India's second source has no true 2025 pay figure, so the row must say so and not invent one.

### 2.3 One bar with one meaning

Today every bar starts at the left (`PaidStory.tsx:85`), so 51 short and 56 left over look alike. Grey means "about even" for both 6 short and 6 left over.

- **Pay:** the middle line is "pay equals costs". Left and orange is short; right and blue is left over.
- **Renting:** the middle line is 30%, the 2019 share. Current bars are about 90% the same grey, so 31% against 30% cannot be seen. Label it "31%, was 30%".
- **Buying:** the middle line is the 5 years of pay a home cost in 2019.
- **No grey for results.** The group title "About even, within 1%" does that job. This reverses a recent choice (commit `c9ab8de`).
- **China gets its bars on the same scale.** `PaidStory.tsx:28` drops them because the longest bar is measured without China (`step3.ts:183-185`).

A mock-up with the real figures works at both widths: `audit-screenshots/pay-mock-1440.png` and `pay-mock-390.png`.

| Country | Pay 2025 | Costs 2025 | Result |
|---|---:|---:|---|
| Brazil | 1,501 | 1,400 | 101 left over |
| United States | 1,328 | 1,259 | 69 left over |
| Canada | 1,263 | 1,207 | 56 left over |
| Italy | 1,141 | 1,192 | 51 short |
| Japan | 1,107 | 1,119 | 12 short |
| France | 1,164 | 1,160 | 4 left over |
| Germany: full-time / all employees | 1,256 / 1,215 | 1,221 | 35 left over / 6 short |
| UK: full-time / average weekly | 1,271 / 1,353 | 1,280 | 9 short / 73 left over |
| Switzerland: full-time / same mix of jobs | 1,103 / 1,068 | 1,062 | 41 / 6 left over |
| India: workers 25–34 | 1,436 | 1,358 | 78 left over |
| China, urban: non-private / private firms | 1,430 / 1,336 | 1,060 | 370 / 276 left over |

### 2.4 One legend

The same bar has several legends ("In both years / More / Fewer", "2019 / Added since / Gone since", "In both / Worse / Better") and none on Pay and Inflation.

- Use **Same as 2019 · Added since · Gone since** on head-count charts, and show only the keys in use.
- The grey part is labelled "2019", which is wrong where the figure fell: there it is the 2025 level.
- Bug: a slight worsening gets a sliver of blue, the "better" colour (`Chart.tsx:145`). It affects rent in the UK (30.09%) and Switzerland (30.17%).

### 2.5 Words

| Before | After |
|---|---|
| Towns only / in towns only / Only in towns / Rent, in towns | Urban areas only |
| Your own situation may be different. / Your living situation may be different. | Cut |
| We picked that amount… | Cut; the setup line already says it is an example |
| Not shown: Income tax. | Put "before income tax" in the setup line |
| Not shown: People with even an hour of paid work… | Move to Details; it is a definition, not a gap |
| Measured differently, so not in the count above | Not counted in the 5: France counts this another way |
| It depends whose pay you count | Two official pay figures disagree, so both are shown |

Keep one line only where a country is missing: "No figure: China".
"Towns" appears at `Inflation.tsx:117`, `PaidStory.tsx:102` and `step3.ts:51, 222, 223, 270`; the filler is at `src/lib/example.ts:35-38`.

### 2.6 Currency signs on an invented amount

"¥1,107 a month" reads as a real Japanese salary, though it is about $7. The bars also compare euros, yen and rupees on one scale. Recommended: drop currency signs on Pay, Renting and Buying, and keep them on the one-country tabs.

### 2.7 The black box, and finding your way

- `:focus-visible` (`global.css:147`) draws a 2 px black box on tabs even after a mouse click; this was reproduced. Track whether the last input was the keyboard, and draw a soft rounded ring only then. Never remove the keyboard ring.
- Nothing says what the site is. Add one line above the tabs: "How work, pay and housing changed for young people since 2019, in 11 countries."
- "Your country" and "Your pay" sound alike. Suggested: "Jobs in your country" and "Check your pay".
- The link at the foot should lead to the next tab, not only the other page.

---

## 3. Tab by tab

### Job-hunting
- **Confusing:** "stuck without work" and "job-hunting" for the same thing; the buttons mix ages and situations; China has figures but no bar; the bar column has no header; the change disappears on a phone.
- **Fix:** use "looking for work" throughout. Split the buttons into Age (15–24, 25–34) and Situation (looking for work, looking for over a year, not in work or study). Give China a bar, titled "Urban areas only, not counted in the 10". Keep the change on phones. Widen the count column (`JobStory.tsx:142`).

### Open jobs
- **Confusing:** the heading leaves out the comparison with 2019. France, measured differently, fell from 63 to 52, and the heading does not hint at it. "Chase" is slang. Three kinds of exclusion are listed.
- **Fix:** the new heading and setup line above, one group for France, and one line for countries with no figure.

### Your country (jobs)
- **Confusing:** the heading has no 2019 comparison. Long figures ("2.42 million fewer", "1.31 million more") overflow their column by up to 16 px at 1440. On a phone the age runs into the number: "aged 25–347.49 million". Young-people bars are tiny because they share a scale with all ages. "240,000 fewer" open jobs in orange is hard to read as good or bad. Two loose closing sentences repeat Job-hunting.
- **Fix:** heading "In Germany, 158,000 more people aged 15–34 were looking for work than in 2019". Widen the number column, stack age and number on phones, and give young people their own scale. Cut the closing sentences. Replace the six-year slider with a simple year menu.

### Pay
- **Confusing:** everything in 2.2, 2.3 and 2.6. "Clearly" is explained only behind an "i".
- **Fix:** the mock-up. Groups in this order: beat, fell behind, about even within 1%, two figures disagree, urban areas only.

### Inflation
- **Confusing:** each year says the same thing twice ("€221 more, +22.1%" beside the cost). "Rise that year alone" and "Total rise" compete. The 2019 row shows a dash and "Start". It is 1,770 px tall on a phone. In "What it counts", the IMF text is the same for every country, and "In the figure?" is unclear.
- **Fix:** three columns: year, what 1,000 now costs, rise that year. Rename the second view's column "Counted in inflation?". Move the IMF text to Details. Replace "We found no official page that says" with one "Not stated" label and a note.

### Renting
- **Confusing:** grey bars hide the result.
- **Fix:** the middle line at 30%. Canada 31.05% goes right in orange; Germany 26.6% goes left in blue. Here right means worse, so label both ends: "smaller share" and "bigger share".
- **India:** both rent figures are urban only, so the row says "urban areas only" once.

### Buying
- **Confusing:** "Home price in 2025 – our example" and "Years of full pay to cover the price". The phone page is about 2,500 px tall.
- **Fix:** one row reads "United States · 5 years 9 months of pay, was 5 years", with the middle line at 5 years. State once that this is the whole salary, before tax, loan interest and living costs.

### Can I buy?
- **Confusing:** the verdict joins two ideas: "Too much for this pay, and €88,384 short in cash." It then says "ready in 10 years 7 months", which contradicts the first half. Orange means "what you have" in one bar and "what you spend" in the next. The limit mark has no label. There are seven "i" buttons, 32 px each. On a phone the answer starts 788 px down, below the first screen.
- **Fix:** the answer goes first and stays visible while typing, as two separate lines:

  > **Monthly cost: too high.** It would take 63% of your pay. Banks usually stop at 35–40%.
  > **Cash: €88,384 short.** At your monthly saving, the deposit is ready in 10 years 7 months. The loan would still be too high.

  Every figure comes from the tool's own maths. Then the biggest home this buyer could afford, and three ways to close the gap.

### Your pay
- **Confusing:** two lines of heading size. The bar's scale changes by country, so Germany's +22% and China's +6% are the same length (`PaidCountry.tsx:27`). A fall ("fell 14%") has no bar (`:102-103`). Two pay boxes start empty.
- **Fix:** a fixed scale for all countries, bars that go left for a fall, one heading, and an example already filled in and marked "Example".

---

## 4. `Can I buy?` Home Loan Tool — Data & Realism Audit

### 4.1 What it uses today

It covers Germany, the United States, Switzerland and India. Missing from the site's 11: **the UK, France, Italy, Canada, Japan, Brazil and China**. The Netherlands is not on the site at all.

| | Loan rate | Home prices | Rents |
|---|---|---|---|
| Germany | ECB, fixed over 10 years: 4.30% Oct 2026 (1.54% in 2019). Official | 20 cities, price per m², Q4 2024 to Q3 2026 | Immowelt, Mar 2026. Property portal |
| United States | Freddie Mac 30-year: 7.20% Nov 2026 (3.93%) | 20 metro areas, Zillow, whole home | Zillow, includes flats |
| Switzerland | SNB 10-year: 2.09% Oct 2026 (1.34%). Official | 5 cities, 2025 | Statistics office 2024, no Lucerne |
| India | RBI: 7.72% Oct 2026, saved by hand, starts Apr 2020 | 50 cities, housing bank index, Q3 2026 | Magicbricks, 13 of 50 cities |

**Typed-in rules** (`pipeline/home.py`) and how many are marked as estimates: Germany 28 (12), United States 30 (all 30), Switzerland 18 (9), India 14 (11).

**What the default buyer sees**, from the tool's own maths:

| Default buyer | Share of pay for the loan and costs | Limit | Can buy in |
|---|---:|---:|---|
| Berlin, €3,500 a month | 63% | 35–40% | 1 of 20 cities |
| Chicago, $6,500 | 41% | 28–35% | 1 of 20 |
| Zurich, CHF 9,000 | 90% | 33.3% | 0 of 5 |
| Bengaluru, ₹90,000 | 68% | 50% | 18 of 50 |

These pay amounts are invented, so the default "no" is not a finding about young buyers. Use a sourced typical pay, and say what it is.

### 4.2 Where it falls short of a good calculator

| Input | Today | Needed |
|---|---|---|
| Take-home pay | Not calculated. US and Swiss limits use pay before tax; Germany and India use pay after tax | One box for pay before tax; show both, and apply each country's own limit |
| Who is buying | One person | Second income; existing monthly debts |
| Loan length | Fixed per country | Choice within the country's limits |
| End of the fixed rate | Not shown | "If the rate is 2 points higher when it ends, you pay X" |
| Small deposits | Deposit fixed at the norm; the rate does not follow it | Rate and mortgage insurance by deposit size |
| Running costs | Upkeep; US tax and insurance as flat estimates | Property tax, building insurance, and flat-owner fees in every country |
| Buying costs | Correct German transfer tax by state; US 3% and India 7% flat nationwide | By state, province or department; first-time-buyer relief |
| Home | "Typical" home | Starter home (about 50 m²) and typical home; label asking price or sale price |
| Swiss cash | Cash only | Pension savings (pillars 2 and 3a), with the 10% own-cash rule |
| Rent or buy | Included | Compare the same kind of home; US prices are whole homes, rents include flats |

### 4.3 Rules by country

"Second-hand" means found on an advice or news page and **to be confirmed against the official text before it goes on the site**.

| Country | Bank's limit | Deposit and length | One-off costs |
|---|---|---|---|
| Germany | 35–40% of take-home pay; a guideline, not law | 20% plus costs is usual; 2% repaid a year | [Transfer tax 3.5–6.5% by state](https://tabelle.net/grunderwerbsteuer-tabelle) (second-hand); notary and registry about 2%; agent up to 3.57% |
| UK | 4.5 times income is not a cap per person. The [15% limit for each lender ended in October 2026](https://www.mpamag.com/uk/news/general/bank-of-england-scraps-the-cap-on-high-loan-to-income-mortgages/593886); a [market-wide 15% limit remains](https://regreportingdesk.com/pra-high-lti-lending-ps19-26-loan-to-income-flow-limit/) (second-hand) | 5–10% is possible at a higher rate | [Stamp duty](https://www.gov.uk/stamp-duty-land-tax/residential-property-rates): first-time buyers pay none up to £300,000, on homes up to £500,000. Wales and Scotland have their own taxes |
| US | 28% for housing, 35% with debts, before tax: guideline | From 3–3.5% with insurance (from memory) | Differ by state; 3% flat today |
| France | [35% of income including insurance, up to 25 years (27 in some cases); banks may exceed it for 20% of loans](https://prettymo.fr/blog/hcsf-15-septembre-2026-regles-maintenues) (second-hand) | About 10% plus costs is usual (from memory) | [Transfer duty up to 6.32% by department](https://www.toutsurmesfinances.com/immobilier/droits-de-mutation-a-titre-onereux-taux-par-departement-calcul.html); [first-time buyers are spared the recent rise](https://www.icitoo.com/guides/achat/droits-de-mutation-taux-par-departement-calcul) (second-hand); plus notary |
| Italy | Official limit not found | 80% loan is usual; [state guarantee until end 2027](https://notaionline.it/guida/mutuo-prima-casa-under-36-agevolazioni/) (second-hand) | [First home: 2% of cadastral value, or 4% VAT from a builder](https://www.idealista.it/news/immobiliare/residenziale/2026/07/29/412973-imposta-di-registro-per-la-prima-casa-under-36-le-regole-2026) (second-hand) |
| Canada | [Test at your rate plus 2 points, or 5.25% if higher](https://wealthnorth.ca/mortgages/rules-and-regulations/) (second-hand) | [Insured below CAD 1.5m; 30 years for first-time buyers](https://canadianmoneyhelp.ca/articles/what-changed-mortgage-rules-2026/) (second-hand) | Land transfer tax by province |
| Japan | [30% of income under ¥4m, 35% above](https://housingloan-hikaku.com/kiso/syurui_flat35.html), Flat 35 loan (second-hand) | [3.85% in Dec 2026 when borrowing up to 90%](https://media.crefty.jp/realestate/flat35-rate-december-2026-record/) (second-hand) | Registration tax, agent |
| Switzerland | [33% before tax or 38% after tax, tested at 5%](https://www.finma.ch/en/~/media/finma/dokumente/dokumentencenter/myfinma/faktenblaetter/fb-hypothekarmarkt.pdf) (regulator) | 20%, half of it outside the pension fund; down to two-thirds in 15 years | By canton. [Tax on imputed rent ends 1 Jan 2029](https://everon.swiss/en/insights/mortgage-amortization-or-pension-provision) (second-hand) |
| Brazil | [30% of income before tax](https://larya.com.br/blog/financiamento-caixa-imovel-usado/) (second-hand) | [20% deposit, up to 420 months](https://www.imobibrasil.com.br/blog/financiamento-caixa-2026-novas-regras-de-credito/) (second-hand) | City transfer tax and registry |
| China | Not found | [15% minimum deposit](https://x.com/WindInfoUS/status/2090590790477394256) (second-hand, weak) | [Deed tax 1% up to 140 m², 1.5% above, first home](https://www.dh-realting.com/en/insights/china-property-taxes-and-fees-for-foreign-buyers) (second-hand) |
| India | 50% of take-home pay, today's estimate | [Loan up to 90/80/75% by loan size](https://www.oquilia.com/loans/home-loan-eligibility) (second-hand) | Stamp duty and registration by state; [not normally covered by the loan](https://moneykarma.com/blog/how-much-home-loan-can-i-get-on-my-salary/) (second-hand) |
| Netherlands (if added) | Yearly official income tables, not checked | Loan up to 100% of value (from memory) | [Ages 18–35 pay no transfer tax up to €555,000, €615,000 from 2027](https://www.crypto-insiders.nl/nieuws/belastingen/grens-startersvrijstelling-stijgt-in-2027-naar-615000-euro/) (second-hand) |

### 4.4 What the upgraded tool should do

1. **Ask four things:** country and city, pay before tax, savings, monthly saving. Everything else sits under "Change the details" with sourced defaults.
2. **Answer three things:** can the bank lend it, do you have the cash, what is left to live on each month.
3. **Say what would work:** the highest price this buyer can afford, and the nearest cities on the list within it.
4. **Test it:** what the payment becomes if the rate rises 2 points when the fix ends.
5. **Mark every figure** as official, market source or estimate, with its date. A country without a sourced rate, price and limit is not offered.

---

## 5. Missing Datasets Manifest

Tested on 24 December 2026, without an API key or VPN. **Works** means data or the official page came back; it does not mean the pipeline can read it yet. A VPN was not used, so "try" is a suggestion, not a confirmed cure.

### Loan rates

| Country | Source and series | Result | VPN |
|---|---|---|---|
| UK | [Bank of England](https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=01/Jan/2019&Dateto=now&SeriesCodes=IUMBV34,IUMBV42,IUMB482&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N): `IUMBV34` 2-year fix, 75% loan; `IUMBV42` 5-year, 75%; `IUMB482` 2-year, 90% | Works: 5.30 / 5.17 / 5.55% Nov 2026 | No |
| Canada | [Bank of Canada](https://www.bankofcanada.ca/valet/observations/group/A4_RATES_MORTGAGES/csv): `V122667780` insured, 5 years and over; `V122667786` uninsured, 5 years and over | Works: 4.29 / 4.73%, latest period shown 1 Oct 2026 | No |
| Brazil | Central bank [`20773`](https://api.bcb.gov.br/dados/serie/bcdata.sgs.20773/dados/ultimos/2?formato=json) regulated and `20772` market rates | Works: 10.26 / 14.05% Oct 2026. Which code is which came from catalogue search; confirm | No |
| China | [5-year loan prime rate](https://www.chinamoney.com.cn/ags/ms/cm-u-bk-currency/LprHis?lang=CN&strStartDate=2026-10-01&strEndDate=2026-12-20) | Works with a short date range: 3.50% on 20 Nov 2026. A benchmark, not the rate buyers pay | No |
| Japan | [Flat 35 rate history](https://www.flat35.com/kinri/kinri_suii.html) | Page works; needs a page reader | No |
| France, Italy, Netherlands | ECB `MIR/M.FR.B.A2C.P.R.A.2250.EUR.N`, and the same with `IT` and `NL` | ECB data service timed out on every try today, including an exchange-rate test, so these are untested | Not a region sign; retry |
| France, spare | Banque de France `MIR1.M.FR.B.A2C.P.R.A.2250U6.EUR.N` | Listed, but returns no figures without signing in | No |
| Germany, spare | [Bundesbank](https://api.statistiken.bundesbank.de/rest/data/BBIM1/M.DE.B.A2C.P.R.A.2250.EUR.N?format=csv&lang=en), already in the pipeline | Works: 4.30% Oct 2026, provisional | No |
| India | [RBI release](https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080) | Release works; the spreadsheet sits behind a browser check | Try India |

### Prices and rents

| Country | Source | Result | VPN |
|---|---|---|---|
| UK | [House price index, first-time buyers by area](https://publicdata.landregistry.gov.uk/market-trend-data/house-price-index-data/First-Time-Buyer-Former-Owner-Occupied-2026-09.csv) | Works: London £465,648, Great Britain £229,110, Sept 2026. **Best starter-home figure found** | No |
| UK rents | [ONS private rents](https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics), already downloaded | Works | No |
| France | [Every recorded sale, by department](https://files.data.gouv.fr/geo-dvf/latest/csv/2025/departements/75.csv.gz); [sales statistics](https://www.data.gouv.fr/api/1/datasets/statistiques-dvf/) | Works | No |
| France rents | ["Carte des loyers" 2025, by commune](https://www.data.gouv.fr/api/1/datasets/?q=carte+des+loyers), advertised rents | Works | No |
| Italy | [Tax agency price ranges, sale and rent](https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/omi/banche-dati/quotazioni-immobiliari) | Page works; bulk download may need a login (unverified) | No |
| Canada | [CREA price index](https://www.crea.ca/housing-market-stats/mls-home-price-index/hpi-tool/) (industry body); [StatCan 34-10-0145](https://www150.statcan.gc.ca/n1/tbl/csv/34100145-eng.zip) | Both answer; contents not checked | No |
| Japan | [Land ministry sale prices](https://www.reinfolib.mlit.go.jp/help/apiManual/) | Manual works; needs a free key (from memory) | No |
| Brazil | [FipeZap city prices](https://downloads.fipe.org.br/indices/fipezap/fipezap-serieshistoricas.xlsx), asking prices | Works | No |
| China | [Statistics office releases](https://www.stats.gov.cn/sj/zxfb/): 70-city index, changes only | Chinese page works; one guessed English page was refused (403). **No official price level by city found** | Try Hong Kong only if the Chinese page fails |
| India | [Housing bank index](https://residex.nhbonline.org.in/) | Timed out three times today, but it worked on 23 Dec | **Try India** |
| Switzerland | Better coverage than 5 cities; Lucerne rent | Not found yet | Unknown |
| Netherlands | [Average sale price by municipality](https://opendata.cbs.nl/ODataApi/odata/83625NED/TypedDataSet) | Works | No |

### Take-home pay, taxes and running costs

| Need | Source | Result | VPN |
|---|---|---|---|
| Take-home pay, 8 of 11 countries | [OECD Taxing Wages](https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_TAX_WAGES_COMP@DF_TW_COMP,/DEU+FRA+GBR+USA+CAN+JPN+ITA+CHE.NIAT+GEBT..S_C0.AW67+AW100..A?startPeriod=2019&format=csvfile): `NIAT` after tax, `GEBT` before tax | Works, 2019–2025 | No |
| Brazil, China, India tax | Not in that OECD table. Needs each country's tax bands | Not researched | Unknown |
| German tax at any pay | [Finance ministry calculator interface](https://www.bmf-steuerrechner.de/interface/einganginterface.xhtml) | Page works | No |
| Swiss tax by place | [Federal calculator](https://swisstaxcalculator.estv.admin.ch/#/home) | Page works | No |
| UK tax | [gov.uk income tax rates](https://www.gov.uk/api/content/income-tax-rates) | Works | No |
| UK stamp duty | [England and N. Ireland](https://www.gov.uk/api/content/stamp-duty-land-tax/residential-property-rates), [Wales](https://www.gov.wales/land-transaction-tax-rates-and-bands), [Scotland](https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property) | Works | No |
| UK council tax | [gov.uk statistics](https://www.gov.uk/government/collections/council-tax-statistics) | Page works | No |
| French buying costs | [Service-Public](https://www.service-public.gouv.fr/particuliers/vosdroits/F17701); department rates in open data (`dmto`) | Works; the data set was not read | No |
| French lending limit | HCSF pages at economie.gouv.fr | Refused (403) | **Try France** |
| Canadian transfer tax | [Ontario](https://www.ontario.ca/document/land-transfer-tax/calculating-land-transfer-tax); other provinces to add | Works | No |
| Canadian stress test | [OSFI minimum qualifying rate](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages) | Works | No |
| US property tax by area | [Census `B25103`](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/1YRData/acsdt1y2024-b25103.dat) | Works | No |
| US home insurance | [Census `B25141`](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/1YRData/acsdt1y2024-b25141.dat) | File works; table meaning to confirm | No |
| US closing costs, real loans | [FFIEC loan-level data](https://ffiec.cfpb.gov/data-browser/) | Refused (403) | **Try US** |
| US low-deposit rules | Fannie Mae and HUD | Fannie Mae refused; HUD address wrong | **Try US** |
| German notary fees | [Fee law table](https://www.gesetze-im-internet.de/gnotkg/anlage_2.html) | Works | No |
| German property tax, flat-owner fees | Regional statistics portal | Timed out | Retry, then Germany |
| Japanese registration tax | [Tax agency](https://www.nta.go.jp/taxes/shiraberu/taxanswer/inshi/7191.htm) | Works | No |
| Brazilian transfer tax | [São Paulo](https://prefeitura.sp.gov.br/web/fazenda/w/servicos/itbi/2512) works; Rio timed out | Partly | Try Brazil for Rio |
| Indian stamp duty by state | igrmaharashtra.gov.in, igr.karnataka.gov.in, kaverionline.karnataka.gov.in, tnreginet.gov.in | All timed out; [Delhi](https://revenue.delhi.gov.in/) works | **Try India** |
| Dutch transfer tax | Belastingdienst page | Works | No |

**One VPN session covers it:** India first (prices, stamp duty, RBI file), then the US, then France. Save the files in `data/manual/` with their date, as the RBI file is today.

---

## 6. Official Public APIs Audit

The pipeline already uses more official APIs than it may seem: World Bank, ILO, Eurostat, OECD, BIS house prices, ECB, SNB, StatCan, US labour statistics, ONS, Brazil's IBGE and India's MoSPI. So the question is mostly which **new series** to take from them.

### Add now

| API | Gap it fills | Access | Why |
|---|---|---|---|
| **OECD Taxing Wages** | Take-home pay for 8 countries, 2019–2025, on `Can I buy?`; could replace "before tax" on Pay. Example: a single person in Germany on two-thirds of the average wage earned €44,689 before tax and €29,434 after it in 2025 | No key; no VPN | The biggest gap in the tool, and one request covers 8 countries |
| **Bank of England** | UK mortgage rates by deposit size, monthly | No key; no VPN | Opens the UK, with an official first-time-buyer price |
| **Bank of Canada** | Canadian mortgage rates | No key; no VPN | One small file |
| **ECB, more countries** | France and Italy rates; the pipeline already reads Germany's | No key; no VPN | Reuses existing code. Down today, so test first |
| **BIS file download** | A spare for house prices when the API fails, as it does today (503). Same [data as a zip](https://data.bis.org/static/bulk/WS_SPP_csv_flat.zip) | No key; no VPN | Fixes a real failure in today's refresh |

### Add when that country is built

| API | Gap it fills | Access |
|---|---|---|
| **Banco Central do Brasil** | Brazilian mortgage rates | No key; no VPN |
| **China loan prime rate** | Chinese benchmark rate | No key; short date ranges only |
| **UK Land Registry** | First-time-buyer prices by area | No key; monthly file |
| **data.gouv.fr** | French sale prices and rents | No key; large files |
| **US Census** | Property tax and insurance by area; replaces two flat estimates | Bulk file needs no key; the API does |
| **CBS Netherlands** | Dutch prices | No key; only if the Netherlands is added |

### Skip for now

| API | Why |
|---|---|
| **BIS debt-service ratios** | Works, but household figures exist for only 7 of 11 countries (not Switzerland, China, India or Brazil). They average all households, including those with no loan (Germany 5.3% of income), so they are not a limit for a buyer |
| **BIS residential property prices** | Already used; only the spare route above is new |
| **OECD house prices and affordability** | Works and covers all 11, but overlaps BIS. Good for a yearly cross-check, not a second series on the page |
| **OECD NEET** | ILO and Eurostat already supply it; the project keeps one source per series |
| **FRED** | Needs a key, and the site already reads the original US sources |
| **IMF** | The structure service answers, but inflation already comes from the World Bank and national offices |
| **World Bank, more series** | In use; nothing missing that national sources do not do better |
| **Eurostat take-home pay** | Works, but the UK returned nothing, and Switzerland, the US and Japan stop at 2023. OECD is better |
| **Eurostat monthly youth unemployment** | Fresh to November 2026, but only 3 of 11 countries. Mixing monthly and yearly figures would confuse the main chart |
| **SNB, more series** | Already used for the Swiss rate |
| **RBI data portal (DBIE)** | The page opens, but no scriptable route was found. Keep the monthly file |
| **Japan e-Stat API** | Needs a free key; direct files already work. Worth it only if those files start to break |
| **ONS and Nomis APIs** | Work without a key, but the ONS files in use cover today's needs |

**Limits to respect:** no source above stated a rate limit in its reply, and published limits were not looked up. The refresh runs at most a few times a week and keeps saved copies, so load should be low.

**What stays manual:** the RBI file, the Indian housing index when it times out, Magicbricks rents, and lending rules. Lending rules have no API, so give each one a "last checked" date and a yearly reminder. Today they are not tracked at all (`docs/REFRESH_CADENCE.md`).

---

## 7. Build order, tests and decisions

### Order

1. **Reading fixes on all tabs** (section 2). No new data needed.
2. **Tab fixes** (section 3), then a fresh cold reader at both widths.
3. **Data for the tool:** OECD take-home pay, BIS spare route, UK and Canada rates, UK prices. Confirm every second-hand rule against its official text.
4. **Upgrade `Can I buy?`** for the four current countries, then add the UK.
5. **Then France and Canada; then Italy, Japan and Brazil.** China last: no official city price level was found.

### Tests and rules that must change with step 1

Some tests enforce the wording this plan removes:

- `tests/e2e/layout.ts:46-49` requires "may be different" and one "Not shown".
- `tests/site/step3-summary.test.ts:39, 67-68, 84, 110-113` checks the old "left over", "short" and "in towns" wording.
- `docs/page-template.md:12-18, 40-41` sets the filler sentences as the rule.

New checks to add: every result row on Pay shows pay and costs unless marked "no yearly figure"; short bars go left; the words "in towns" and "Towns only" never appear; no number overflows its column at 1440 or 390.

### Decisions, with recommended defaults

| Decision | Recommended |
|---|---|
| Currency signs on the invented 1,000 | Drop them on Pay, Renting and Buying |
| Grey for "about even" | Replace with the middle-line bar; reverses the recent change |
| First new country in the tool | The UK |
| Add the Netherlands | Not now: it is not on the other eight tabs |

---

## 8. What was not checked

- No independent reviewer has read this plan or the pages for this audit.
- ECB series for France, Italy and the Netherlands, because the service was down.
- Rules marked "second-hand" or "from memory" in section 4.3 against the official texts.
- Any VPN route. A timeout or refusal can also mean a busy server or a block on scripts.
- Phones other than a 390 px wide window, and screen readers.
- The mock-up covers Pay only; Renting and Buying were not drawn.

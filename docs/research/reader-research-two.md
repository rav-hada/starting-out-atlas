# Why our chart pages feel heavy, and what the evidence says to change

## The five changes that matter most

1. **One 880 px grid and 4 text sizes.** Step 1 has 11 right edges and Step 3 has 13 across 8 sizes (`20ch` headings, `62ch` prose, `60rem` charts, `1360px` cards). Locking every block to one column removes visual noise immediately.
2. **Move the first chart above the fold by cutting 60–75% of default prose.** Users spend 57% of viewing time above the fold and read ~20% of words (NN/g). Today, Step 1 stacks 110+ words and 6 buttons above row 1; Step 3 stacks 131 intro words plus 4 KPI cards (~1,500 px on phone).
3. **Cut repeated boilerplate; keep only non-redundant labels beside the data.** Readers welcome context *without redundancy* (Stokes & Hearst, 2022). Delete Step 3's 4 KPI cards, 11 identical row sentences, 7 repeated all-worker caveats, and collapse its 284-word essay.
4. **Fix chart encoding: numeric axes, arrowheads, sorting, and outlier handling.** Step 1 dumbbells lack x-axis ticks and direction arrows (small shifts like Switzerland `53→58` blur) and style China's model identically to surveys. Step 3 leaves rows unsorted and lets China's non-typical `+34.9%` outlier squash 10 countries into 1–14 px slivers.
5. **Simplify controls for scrollers.** Roughly 85% of readers never click tabs or year buttons (Tse, 2016; Aisch, 2017). Collapse Step 1's two button rows into one bar plus a quiet age toggle, shrink Step 3's 6 year buttons to a dropdown, and move Step 1's detached reading box inline under the active row.

---

## Part A. Research

### 1. How people read charts and pages

* **Working memory & visual communication — Franconeri, Padilla, Shah, Zacks & Hullman (2021)** ([PDF](https://gwern.net/doc/design/visualization/2021-franconeri.pdf)): Global patterns read fast, but subset comparisons run at "a handful per second." Replace legends with direct labels, place annotations beside marks, and highlight the key comparison to beat the "curse of knowledge." Natural frequencies (`58 in every 1,000`) beat percentages for lay audiences. Static beats animated: Kriz & Hegarty (2007) found 4× more errors in animated than static diagrams (20% vs. 5%) due to transient-information load (Sweller et al., 2011). The review also synthesizes Ajani et al. (2021/2022) — decluttering raises professionalism while focusing (titles, highlight color, annotations) raises clarity and recall — Borkin et al. (2013, 2016) on titles/redundancy driving recall, Bateman et al. (2010) on relevant embellishments aiding recall without hurting accuracy, Kong et al. (2018, 2019) on titles steering recall, Tversky (2001, 2002) on spatial proximity, and Cairo (2016, 2019) on honest framing.
* **Against dogmatic minimalism — Stokes, Setlur, Cogley, Satyanarayan & Hearst (2022/2023)** ([arXiv:2208.01780](https://arxiv.org/pdf/2208.01780), *n* = 302) & **Stokes & Hearst (2022)** ([arXiv:2209.10789](https://arxiv.org/pdf/2209.10789)): Heavily annotated charts were *not* penalized and outranked sparse or text-only charts, though 14% (42/302) preferred standalone text. Readers favored more text "when it contributes context to the chart **without redundancy**." Placement rule (Guideline 3): trends in the **title**, encodings/units by the **axis**, values and context **by the data point**.
* **Narrative order — Segel & Heer (2010)** ([PDF](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf)): "Martini glass" stories give a tight author-driven takeaway first, then open to exploration, noting that "terminology-heavy paragraphs that are difficult to parse" lose general readers.
* **Web eye-tracking — Nielsen Norman Group**: 79% scan; 16% read word-by-word ([1997](https://www.nngroup.com/articles/how-users-read-on-the-web/)). Visitors read ≤ 28% of words, typically ~20% ([2008](https://www.nngroup.com/articles/how-little-do-users-read/)). Across 130,000+ fixations (*n* = 120), 57% of viewing time fell above the fold and 74% in the first two screenfuls ([2018](https://www.nngroup.com/articles/scrolling-and-attention/)). Prose walls cause F-pattern skipping ([2017](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)); clear headings support layer-cake scanning ([2019](https://www.nngroup.com/articles/layer-cake-pattern-scanning/)).
* **Interaction counter-evidence — Archie Tse (NYT, 2016)** ([slides PDF](https://raw.githubusercontent.com/archietse/malofiej-2016/master/tse-malofiej-2016-slides.pdf)) & **Gregor Aisch (2017)** ([vis4.net](https://www.vis4.net/blog/in-defense-of-interactive-graphics/)): NYT cut steppers, tabs, and sliders because "Readers just want to scroll." Tse's rules: require clicks only when "something spectacular" happens; assume nobody sees rollovers. Aisch confirmed ~85% skip buttons, while the ~15% who interact verify their own country — *only* if the static default stands alone.

### 2. Newsroom chart anatomy (opened sources)

* **Datawrapper** ([Muth, 2022](https://www.datawrapper.de/blog/text-in-data-visualizations)): Direct labels; units on axes/headers; few font sizes; parallel left/right edges; "conversational first and precise later"; inline outlier notes; muted small source lines; mobile notes folded below.
* **FT Visual Vocabulary** ([PDF](https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/Visual-vocabulary-en.pdf)): Use **Deviation** (diverging bar from a clear baseline) and **Ranking** (ordered bars with highlights), not unsorted rows.
* **Pew Research Center** ([Bell, 2018](https://www.pewresearch.org/decoded/2018/12/20/how-pew-research-center-uses-small-multiple-charts/)), applying **Dona Wong's *WSJ Guide***: Eliminate legends so attention stays on findings; keep shared scales; avoid crowded overlays on phone.
* **Reuters Graphics** ([style repo](https://github.com/reuters-graphics/style)): Phone-first narrow-column chart modules.
* **Common anatomy**: Takeaway headline (8–14 words) → 1-line dek with who, unit, baseline (10–20 words) → ordered, directly labeled chart with numeric ticks and 1–2 callouts → muted source + missing-data line flush to the same edges.

### 3. Engagement vs. abandonment

Readers stay when screen 1 shows the change visually (57% above-fold time) with concise, non-redundant callouts (Stokes et al., 2022). They leave when hit with pre-chart prose (~20% read rate), hidden essentials (~85% non-click), or split-attention boxes.

*Could not open directly:* `wsj.com/news/types/graphics` (HTTP 401); Dona Wong's book text (catalog only, [archive.org](https://archive.org/details/wallstreetjourna0000wong)); primary PDFs of Mayer (2020), Sweller et al. (2019), Borkin et al. (2016), Ajani et al. (2022), Kong et al. (2018) (paywalled/404; cited via Franconeri 2021); Boy et al. (2015) (HAL proof-of-work gate, not bypassed); *The Economist* Medium essay (SSL timeout) and PDF style guide (HTML redirect).

---

## Part B. Diagnosis of our two pages

Audited live at `http://localhost:8801/` (570 visible words; 992 total) and `/getting-paid/` (939 visible; 2,221 total), plus `docs/proofs/switzerland/step{1,3}-{desktop,tablet,phone}.png`.

* **Alignment & grid (Blocker):** `<main max-w-[1360px]>` mixes `h1 max-w-[24ch]`/`20ch`, `p max-w-[62ch]` at two sizes, Step 1 `<Dumbbell max-w-[60rem]>`, `<Reading max-w-[62ch]>`, and `1360px` cards/Step 3 rows → 11 right edges on Step 1, 13 on Step 3, 8 text sizes (breaks Muth, 2022).
* **Story order & phone fold (Blocker):** Step 1 puts 56-word definition + 6 tabs + H2 + bold strip + caption above row 1. Step 3 puts a 32-word H1 + 131-word double intro + 4 KPI cards above row 1 (~1,500 px scroll on 390 px phone, plus 5 stacked blocks per row; breaks NN/g 2018 & Segel & Heer 2010).
* **Step 3 scale & order (Blocker):** Unsorted story order scatters gains (`Brazil +7.2%` at #10, `Italy −4.3%` at #9). China's non-typical `+34.9%` outlier stretches the axis, squashing France (`+0.3%`), UK (`−0.7%`), and Japan (`−1.1%`) into 1–4 px slivers (breaks FT Visual Vocabulary & Franconeri 2021).
* **Step 1 encoding & detached box (High):** Dumbbells lack numeric x-axis ticks and arrowheads (Switzerland `53→58` and Japan `23→25` blur); China (`model, not a survey`) uses the same solid cobalt dot as surveys; the reading box sits 4–10 rows below the selected country (breaks Franconeri 2021 & Stokes 2022).
* **Controls & open notes (High):** Step 1 stacks 2 tab rows (6 buttons); Step 3 shows 3 view buttons + 6 year buttons (`2020–2025`), cites rent counts absent from the default view, and leaves `"How to read the eleven economies"` (284 words + 8 bullets) uncollapsed above `"Methodology, by economy"` (breaks Tse 2016 & house Level 3 rule).

### Words to cut (exact quote → action)

1. Step 1 hero definition (56 words): *"In the headline, young people means everyone aged 15 to 24, students included. Out of work and looking means no job... It is not the unemployment rate."* → **Replace** with 18-word dek below.
2. Step 1 duplicate chart header (39 words): *"Out of every 1,000 people aged 15–24, how many are out of work... The number per 1,000 rose since 2019 in 8 countries and fell in 3. Counts everyone aged 15–24..."* → **Delete**.
3. Step 1 openings notes (78 words): *"Japan, 2025: 82 people registered... France, 2025: 518... \* The survey of job seekers changed..."* → **Replace** with a 2-line footnote (Japan `62→82` public centres; France `631→518` own definition) + keep *"No count of job openings: China, India, Italy, Brazil."* visible; move break years into `<details>`.
4. Step 3 H1 (32 words): *"In 7 of 11 economies, a year's average pay buys at least 1% more than in 2019. In 4, a home costs at least 1% more months of that pay than in 2019."* → **Replace** with 15-word H1 below.
5. Step 3 double intro (131 words): *"Whose pay: young workers aged 25 to 34..."* + *"The headline is for 2025; the cards and chart follow..."* → **Replace** with 20-word dek; move rent summary to the Rent tab.
6. Step 3 four KPI cards (82 words, including `"0 economies"`) → **Delete**.
7. Step 3 row boilerplate (184 words): *"In 2025, a year's pay buys 5.4% more than in 2019."* (×11) and *"All workers' average per full-time job, not ages 25–34"* (×7) → **Delete**; encode `25–34` vs. `all workers` once in the color key and keep only China/India scope flags.
8. Step 3 open `"How to read the eleven economies"` (284 words) → **Move** inside `<details>`.

---

## Part C. What to change

### 1. Seven testable principles

1. **One grid, ≤ 2 right edges:** All blocks share one `max-w-[880px]` track (DOM check; Muth, 2022).
2. **≤ 4 text sizes per page:** H1, H2, body/row, caption/source only (computed-style count ≤ 4; Muth, 2022).
3. **Chart visible above the fold:** Row 1 starts at `y < 520 px` (1440×900) and `y < 680 px` (390×844) (Playwright; NN/g, 2018).
4. **Hard visible word cap:** ≤ 220 words on Step 1, ≤ 240 on Step 3 outside `<details>` (word count; NN/g, 2008).
5. **One home per fact:** Zero country lists or caveats duplicated between summaries and rows (yes/no; Stokes & Hearst, 2022).
6. **Direct encoding:** Numeric x-axis ticks, arrowheads on two-point shifts, hollow marks for models (yes/no; Franconeri, 2021).
7. **Complete without clicking; detail inline:** Default stands alone; tapping a row opens its sentence directly below that row (yes/no; Tse, 2016; Stokes, 2022).

### 2. Redesigned pages

#### Step 1 (`/` — Getting a job) · Cap: **220 visible words** (was 570)
**Order:** Nav → Eyebrow + H1 → 1-line Dek → Control bar (3 measures + `15–24 | 25–34 | Compare`) → Chart 1 (Ordered arrow-dumbbell, 11 rows, inline reading) → Divider → Chart 2 H2 + Dek → Chart 2 (5 comparable economies + 1-line Japan/France/missing footer) → Next link → Collapsed `<details>`.
* **Headline:** `In 8 of 11 economies, more young people are out of work and looking than in 2019.`
* **Dek:** `Out of every 1,000 people aged 15–24 (students included; not the unemployment rate), 2019 vs. 2025. Ordered by rise.`
* **Annotations:** UK (`59→83`, `+24, largest rise`); China (`53→72`, hollow dot: `ILO model, not a survey`); Brazil (`154→74`, `−81, steepest fall`).
* **Source line:** `Sources:` [ILOSTAT](https://ilostat.ilo.org/data/), [Statistics Canada](https://www150.statcan.gc.ca/n1/en/type/data), [Eurostat](https://ec.europa.eu/eurostat/data/database), [Japan LFS](https://www.stat.go.jp/english/data/roudou/index.html); openings: [BLS](https://www.bls.gov/jlt/), [ONS](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms), [JILPT](https://www.jil.go.jp/kokunai/statistics/timeseries/html/g0301.html). `Notes & survey breaks ▾`

#### Step 3 (`/getting-paid/`) · Cap: **240 visible words** (was 939)
**Order:** Nav → Eyebrow + H1 → 1-line Dek → Control row (`What pay buys | Homes vs. pay | Rent vs. pay` + `2019→2025 ▾`) → Inline colour key (`■ Ages 25–34: 3` · `■ All workers: 8`) → Sorted diverging bars (11 rows, axis `−10% · 0% (2019) · +10%`, `//` break for China `+34.9%`, inline reading) → 1-line missing/scope footer → Collapsed `<details>`.
* **Headline:** `Pay beat inflation in 7 of 11 economies since 2019—yet homes outpaced pay in 4.`
* **Dek:** `Change in what a year's average pay buys after prices, 2019 to 2025, in each economy's own currency. Sorted high to low.`
* **Annotations:** China (`+34.9% // break — urban state & large firms only`); India (`+5.8% — employees only`); Italy (`−4.3% — largest drop`). Rent tab footer: `No comparable rent index since 2019: China, India.`
* **Source line:** `Sources:` [ILOSTAT](https://ilostat.ilo.org/data/), [OECD](https://data-explorer.oecd.org/), [NBS China](https://www.stats.gov.cn/sj/zxfb/), [World Bank](https://data.worldbank.org/indicator), [BIS](https://data.bis.org/topics/RPP), [BLS](https://www.bls.gov/cpi/), [ONS](https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23), [StatCan](https://www150.statcan.gc.ca/n1/en/type/data), [IBGE](https://sidra.ibge.gov.br/tabela/7060), [MOSPI](https://esankhyiki.mospi.gov.in/macroindicators?product=cpi), [Japan CPI](https://www.stat.go.jp/english/data/cpi/index.html). `Notes & methodology ▾`

#### Layout (1440 px and 390 px)

```text
1440 px (one 880 px column)               390 px (358 px column)
+--------------------------------------+  +----------------------+
| Youth jobs reality  1·Job 2 3·Paid 4 |  | Youth jobs   1·Job ▾ |
+--------------------------------------+  +----------------------+
| STEP 1 · GETTING A JOB               |  | STEP 1 · GETTING A JOB|
| In 8 of 11 economies, more young     |  | In 8 of 11 economies,|
| people are looking for work vs 2019. |  | more young people    |
| Per 1,000 aged 15–24 (students incl.)|  | look vs 2019.        |
| [Looking][1yr+][No work]  [15–24 ▾]  |  | Per 1,000 aged 15–24.|
| ○ 2019 ● 2025 ◌ Model  0 50 100 150  |  | [Looking|1yr+|Other] |
| United Kingdom  --○─▶●-----  59→83   |  | United Kingdom 59→83 |
|  └─ 684,000 (450,000 in 2019).       |  | --○─▶●-------------- |
| China (model)   --○─▶◌-----  53→72   |  | China (model)  53→72 |
| ... (11 rows) · Sources & notes ▾    |  | --○─▶◌-------------- |
+--------------------------------------+  +----------------------+
```

### 3. One idea better than the newspaper version

**A persistent "My country" lens synced across Steps 1–4.** Newspapers highlight one home market; we serve eleven equally. Tapping any row pins that economy in the URL hash: it stays accented in every chart and expands *one inline line* beneath its bar with its real head count and country-specific caveat (e.g., Switzerland: `52,000 aged 15–24, up from 47,000 in 2019; 2021 survey break`). The 85% who never click get a clean static graphic; the 15% who tap get a personal dossier across the whole story with zero detached boxes.

### 4. Uncertainties and mixed evidence

* **`Per 1,000` clarity:** Cutting the 56-word definition speeds scanning, but first-time readers may still confuse `50 per 1,000` with a 5% unemployment rate; test in think-aloud sessions.
* **Axis break for China (`+34.9%`):** Restores resolution for 10 countries, but Franconeri et al. (2021) warn breaks distort proportion; placing China in a separate "non-comparable scope" band below a hairline is an honest alternative.
* **Annotation count:** Stokes et al. (2022/2023) tested single line charts, not 11-row comparisons; optimal callout count needs reader testing.
* **Centered 880 px vs. left-aligned 1360 px:** If the `1360 px` outer header stays for sibling-site consistency, lock every inner block to one `880 px` left-aligned track so edges still match.

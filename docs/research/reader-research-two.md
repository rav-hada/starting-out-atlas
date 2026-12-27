# Why our chart pages feel heavy, and what the evidence says to change

## Five changes that matter most

1. **One 880 px grid, 4 text sizes.** Step 1 has 11 right edges and Step 3 has 13 across 8 sizes (`20ch` headings, `62ch` prose, `60rem` charts, `1360px` cards). Lock every block to one column.
2. **Put row 1 above the fold.** Users spend 57% of time above the fold and read ~20% of words (NN/g). Cut 60–75% of default prose so charts appear on screen 1.
3. **Cut boilerplate; keep non-redundant labels near data.** Readers welcome context *without redundancy* (Stokes & Hearst, 2022). Delete Step 3's 4 KPI cards, 11 identical row sentences, 7 repeated caveats, and collapse its 284w essay.
4. **Fix encoding: ticks, arrowheads, sorting, outlier break.** Add numeric axes, direction arrows on Step 1 (`53→58` blurs), hollow styling for China's model, value-sorting on Step 3, and a break/band for China's `+34.9%`.
5. **Simplify controls for scrollers.** ~85% never click buttons (Tse, 2016; Aisch, 2017). Merge Step 1's two tab rows into one bar plus an age toggle, shrink Step 3's 6 year buttons to a dropdown, and move Step 1's reading box inline beneath the active row.

---

## Part A. Research

### 1. How people read charts and pages

* **Franconeri et al. (2021)** ([PDF](https://gwern.net/doc/design/visualization/2021-franconeri.pdf)): Subset comparisons run at "a handful per second." Use direct labels over legends, inline notes, and highlight color to beat the "curse of knowledge." Natural frequencies (`58 in every 1,000`) beat percentages. Static beats animated (Kriz & Hegarty 2007: 20% vs. 5% errors; Sweller et al. 2011 transient load). Reviews Ajani et al. (2021/2022: declutter raises professionalism; focus raises clarity/recall), Borkin et al. (2013/2016: titles/redundancy drive recall), Bateman et al. (2010: relevant embellishments aid recall), Kong et al. (2018/2019: titles steer recall), Tversky (2001/2002: proximity), and Cairo (2016/2019).
* **Stokes et al. (2022/2023)** ([arXiv:2208.01780](https://arxiv.org/pdf/2208.01780), *n* = 302) & **Stokes & Hearst (2022)** ([arXiv:2209.10789](https://arxiv.org/pdf/2209.10789)): Against dogmatic minimalism—heavily annotated charts outranked sparse or text-only variants (14% preferred text-only), *when text adds context without redundancy*. Placement: trends in **title**, units by **axis**, values/context **by data point**.
* **Segel & Heer (2010)** ([PDF](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf)): "Martini glass" gives a tight takeaway first, then exploration; "terminology-heavy paragraphs" lose general readers.
* **Nielsen Norman Group**: 79% scan vs. 16% read word-by-word ([1997](https://www.nngroup.com/articles/how-users-read-on-the-web/)); users read ~20% of words, ≤28% max ([2008](https://www.nngroup.com/articles/how-little-do-users-read/)); 57% of time falls above the fold, 74% in two screenfuls (130,000+ fixations, *n* = 120, [2018](https://www.nngroup.com/articles/scrolling-and-attention/)). Prose walls cause F-pattern skipping ([2017](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)); headings support layer-cake scanning ([2019](https://www.nngroup.com/articles/layer-cake-pattern-scanning/)).
* **Archie Tse (NYT, 2016)** ([PDF](https://raw.githubusercontent.com/archietse/malofiej-2016/master/tse-malofiej-2016-slides.pdf)) & **Gregor Aisch (2017)** ([vis4.net](https://www.vis4.net/blog/in-defense-of-interactive-graphics/)): NYT cut tabs and sliders ("Readers just want to scroll"); assume nobody sees rollovers. Aisch confirmed ~85% skip buttons, while ~15% inspect their country—*only* if the static view stands alone.

### 2. Newsroom chart anatomy

* **Datawrapper** ([Muth, 2022](https://www.datawrapper.de/blog/text-in-data-visualizations)): Direct labels; units on axes/headers; few font sizes; parallel edges; "conversational first and precise later"; outlier callouts; muted sources; mobile notes below.
* **FT Visual Vocabulary** ([PDF](https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/Visual-vocabulary-en.pdf)): **Deviation** (diverging bars from baseline) and **Ranking** (ordered bars), never unsorted rows.
* **Pew Research** ([Bell, 2018](https://www.pewresearch.org/decoded/2018/12/20/how-pew-research-center-uses-small-multiple-charts/)), applying **Dona Wong's *WSJ Guide***: Drop legends; shared scales; clean mobile panels.
* **Reuters Graphics** ([repo](https://github.com/reuters-graphics/style)): Phone-first narrow-column modules.
* **Common anatomy**: Takeaway headline (8–14w) → 1-line dek (who, unit, baseline) → ordered, directly labeled chart with ticks and 1–2 callouts → muted source/missing line on the same edges.

### 3. Engagement vs. abandonment

Readers stay when screen 1 shows change visually (57% above-fold time) with concise outlier notes; they leave on pre-chart prose (~20% read rate), hidden essentials (~85% non-click), or detached boxes.

*Unopened:* `wsj.com/news/types/graphics` (HTTP 401); Dona Wong book text ([archive.org](https://archive.org/details/wallstreetjourna0000wong) catalog only); primary PDFs of Mayer (2020), Sweller et al. (2019), Borkin et al. (2016), Ajani et al. (2022), Kong et al. (2018) (paywalled/404; cited via Franconeri 2021); Boy et al. (2015) (HAL bot gate, not bypassed); *Economist* Medium post (SSL timeout) and PDF guide (HTML redirect).

---

## Part B. Diagnosis of our two pages

Audited at `http://localhost:8801/` (570 visible words) and `/getting-paid/` (939 visible), plus `docs/proofs/switzerland/step{1,3}-{desktop,tablet,phone}.png`.

* **Grid & type (Blocker):** `<main max-w-[1360px]>` mixes `24ch`/`20ch` headings, `62ch` leads, `60rem` dumbbells, `62ch` reading box, and `1360px` cards/rows → 11 edges on Step 1, 13 on Step 3, 8 sizes (Muth, 2022).
* **Fold & phone (Blocker):** Step 1 stacks 56w definition + 6 tabs + H2 + summary + caption above row 1; Step 3 stacks 32w H1 + 131w intro + 4 KPI cards (~1,500 px on phone; 5 blocks/row; NN/g 2018).
* **Step 3 scale & order (Blocker):** Unsorted rows scatter gains (`Brazil +7.2%` #10, `Italy −4.3%` #9). China's non-typical `+34.9%` crushes France (`+0.3%`), UK (`−0.7%`), and Japan (`−1.1%`) into 1–4 px slivers (FT Vocabulary; Franconeri 2021).
* **Step 1 encoding & box (High):** No ticks or arrowheads (`53→58` blurs); China's model matches surveyed dots; reading box sits 4–10 rows below its row (Franconeri 2021; Stokes 2022).
* **Controls & notes (High):** Step 1 stacks 6 tabs; Step 3 adds 6 year buttons, cites absent rent counts, and leaves `"How to read the eleven economies"` (284w + 8 bullets) open above `"Methodology, by economy"` (Tse 2016; Level 3 rule).

### Words to cut (quote → action)

1. Step 1 definition (56w): *"In the headline, young people means everyone aged 15 to 24... It is not the unemployment rate."* → **Replace** with 18w dek.
2. Step 1 duplicate header (39w): *"Out of every 1,000 people aged 15–24... rose since 2019 in 8 countries..."* → **Delete**.
3. Step 1 openings notes (78w): *"Japan, 2025: 82... France, 2025: 518... \* The survey changed..."* → **Trim** to 2-line Japan/France note + keep missing-country line; move breaks to `<details>`.
4. Step 3 H1 (32w): *"In 7 of 11 economies, a year's average pay buys at least 1% more... In 4, a home costs..."* → **Replace** with 15w H1.
5. Step 3 intro (131w): *"Whose pay..."* + *"The headline is for 2025..."* → **Replace** with 20w dek; move rent summary to Rent tab.
6. Step 3 KPI cards (82w, including `"0 economies"`) → **Delete**.
7. Step 3 row boilerplate (184w): *"In 2025, a year's pay buys 5.4% more than in 2019."* (×11) & *"All workers' average per full-time job..."* (×7) → **Delete**; show age once in key, keeping China/India flags.
8. Step 3 open `"How to read"` (284w) → **Move** to `<details>`.

---

## Part C. What to change

### 1. Seven testable principles

1. **One grid, ≤2 right edges:** All blocks share one `max-w-[880px]` track (Muth, 2022).
2. **≤4 text sizes:** H1, H2, body/row, caption/source only (Muth, 2022).
3. **Chart above fold:** Row 1 starts `y < 520 px` (1440×900) and `y < 680 px` (390×844) (NN/g, 2018).
4. **Visible word cap:** ≤220 words on Step 1, ≤240 on Step 3 outside `<details>` (NN/g, 2008).
5. **One home per fact:** Zero country lists or caveats repeated across summaries and rows (Stokes & Hearst, 2022).
6. **Direct encoding:** Numeric ticks, arrowheads on shifts, hollow marks for models (Franconeri, 2021).
7. **Complete without clicking; detail inline:** Default stands alone; tapping a row expands its sentence beneath it (Tse, 2016; Stokes, 2022).

### 2. Redesigned pages

#### Step 1 (`/`) · Cap: **220 visible words** (was 570)
**Order:** Nav → Eyebrow + H1 → Dek → Controls (3 measures + `15–24 | 25–34 | Compare`) → Chart 1 (Ordered arrow-dumbbell, 11 rows, inline reading) → Chart 2 H2 + Dek → Chart 2 (5 comparable + Japan/France/missing footer) → Next link → `<details>`.
* **Headline:** `In 8 of 11 economies, more young people are out of work and looking than in 2019.`
* **Dek:** `Out of every 1,000 people aged 15–24 (students included; not the unemployment rate), 2019 vs. 2025. Ordered by rise.`
* **Annotations:** UK (`59→83`, `+24, largest rise`); China (`53→72`, hollow: `ILO model, not a survey`); Brazil (`154→74`, `−81, steepest fall`).
* **Source:** [ILOSTAT](https://ilostat.ilo.org/data/), [StatCan](https://www150.statcan.gc.ca/n1/en/type/data), [Eurostat](https://ec.europa.eu/eurostat/data/database), [Japan LFS](https://www.stat.go.jp/english/data/roudou/index.html); openings: [BLS](https://www.bls.gov/jlt/), [ONS](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms), [JILPT](https://www.jil.go.jp/kokunai/statistics/timeseries/html/g0301.html). `Notes & breaks ▾`

#### Step 3 (`/getting-paid/`) · Cap: **240 visible words** (was 939)
**Order:** Nav → Eyebrow + H1 → Dek → Controls (`What pay buys | Homes vs. pay | Rent vs. pay` + `2019→2025 ▾`) → Key (`■ 25–34: 3` · `■ All workers: 8`) → Sorted diverging bars (11 rows, axis `−10% · 0% (2019) · +10%`, `//` break for China `+34.9%`, inline reading) → missing/scope footer → `<details>`.
* **Headline:** `Pay beat inflation in 7 of 11 economies since 2019—yet homes outpaced pay in 4.`
* **Dek:** `Change in what a year's average pay buys after prices, 2019 to 2025, in each economy's own currency. Sorted high to low.`
* **Annotations:** China (`+34.9% // break — urban state & large firms only`); India (`+5.8% — employees only`); Italy (`−4.3% — largest drop`). Rent tab: `No comparable rent index since 2019: China, India.`
* **Source:** [ILOSTAT](https://ilostat.ilo.org/data/), [OECD](https://data-explorer.oecd.org/), [NBS China](https://www.stats.gov.cn/sj/zxfb/), [World Bank](https://data.worldbank.org/indicator), [BIS](https://data.bis.org/topics/RPP), [BLS](https://www.bls.gov/cpi/), [ONS](https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23), [StatCan](https://www150.statcan.gc.ca/n1/en/type/data), [IBGE](https://sidra.ibge.gov.br/tabela/7060), [MOSPI](https://esankhyiki.mospi.gov.in/macroindicators?product=cpi), [Japan CPI](https://www.stat.go.jp/english/data/cpi/index.html). `Notes & methodology ▾`

#### Layout (1440 px and 390 px)

```text
1440 px (880px)           390 px (358px)
+-----------------------+ +---------------+
| Youth jobs 1·Job 3·Pd | | Youth  1·Job▾ |
+-----------------------+ +---------------+
| STEP 1 · GETTING A JOB| | STEP 1 · JOB  |
| In 8 of 11 economies, | | In 8 of 11,   |
| more look vs 2019.    | | more look now.|
| Per 1,000, 15–24.     | | Per 1,000.    |
| [Looking][1yr+][15–24]| | [Looking|...] |
| ○19 ●25 ◌Mod  0 50 150| | UK      59→83 |
| UK   --○─▶●---  59→83 | | --○─▶●------- |
|  └ 684k (450k in '19) | | China   53→72 |
| China--○─▶◌---  53→72 | | --○─▶◌------- |
| ...(11 rows) Sources▾ | +---------------+
+-----------------------+
```

### 3. One idea better than the newspaper version

**A persistent "My country" lens across Steps 1–4.** Newspapers highlight one domestic market; we serve eleven equally. Tapping any row pins that economy in the URL hash: it stays accented in every chart and opens *one inline line* beneath its bar with its real head count and caveat (Switzerland: `52,000 aged 15–24, up from 47,000 in 2019; 2021 break`). Scrollers get a clean chart; tappers get a personal dossier with zero detached boxes.

### 4. Uncertainties and mixed evidence

* **`Per 1,000` clarity:** Trimming the definition speeds scanning, yet readers may confuse `50 per 1,000` with a 5% unemployment rate; test in think-aloud sessions.
* **China axis break (`+34.9%`):** Restores resolution for 10 countries, though Franconeri et al. (2021) warn breaks distort proportion; a separate non-comparable band below a hairline is safer.
* **Annotation count:** Stokes et al. (2022/2023) tested single line charts, not 11-row comparisons; test 1 vs. 3 callouts.
* **880 px centered vs. left-aligned:** If the `1360 px` header stays for sibling-site consistency, lock inner blocks to one `880 px` left-aligned track.

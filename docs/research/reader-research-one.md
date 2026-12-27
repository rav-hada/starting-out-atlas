# Why the chart pages feel heavy, and what to change

## The five changes that matter most
1. **Data in the first screen.** At 390×844 the first row starts at 1,433 px (Step 1) and 2,324 px (Step 3). Cut the openings to a headline and one-line dek.
2. **Say each thing once.** Delete Step 3's four cards and row sentences.
3. **Sort and highlight.** Order rows by the change; annotate two comparisons.
4. **One Step 3 chart, two answers per country:** what pay buys, and homes against pay. The rest goes behind a tap.
5. **Fix "8 of 11".** It counts China, marked "model, not a survey". Say 7 of 10 surveyed economies; show China as an estimate.

## A. Evidence

**Reading and attention**
- [Franconeri et al. 2021](https://par.nsf.gov/servlets/purl/10350294): comparisons are slow, so annotate and highlight "the single most important comparison"; use direct labels instead of legends; keep words next to the data.
- [Ajani et al.](https://par.nsf.gov/servlets/purl/10350268): readers were 2.5–3× more likely to recall the relevant conclusion from focused charts than from the others. Decluttering alone did not significantly help recall (OR 1.19, p=.67). Lab study.
- [Borkin et al. 2016](https://vcg.seas.harvard.edu/publications/20150101-beyond-memorability-visualization-recognition-and-recall/paper): titles were fixated 59% of the time and were the element most often described from memory.
- [Kong et al. 2019](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1145/3290605.3300576?fields=title,abstract) (abstract only): readers' recalled message followed the title more than the chart, so a title must not overreach.
- [NN/g on reading](https://www.nngroup.com/articles/how-little-do-users-read/): at most 28% of words get read on an average visit, about 20% realistically. [NN/g on scrolling](https://www.nngroup.com/articles/scrolling-and-attention/): 57% of viewing time is above the fold, 74% in the first two screenfuls (2018).

**Against "just strip it down"**
- [Stokes et al. 2022](https://arxiv.org/html/2208.01780v3): readers preferred the most annotated line charts; the authors advise relevant text over maximal minimalism.
- [Bateman et al. 2010](https://sites.stat.columbia.edu/gelman/communication/Bateman2010.pdf): illustrated charts were read no less accurately and were remembered better after 2–3 weeks.

So cut repetition, not annotation.

**Engagement**
- [Chartbeat, in Time](https://time.com/12933/what-you-think-you-know-about-the-web-is-wrong/): 55% of visits had under 15 active seconds; 66% of attention on media pages was below the fold. (2014).
- [Reuters Institute](https://reutersinstitute.politics.ox.ac.uk/visual-storytelling-mobile-phone-news-audiences): NYT's Archie Tse reported only about 15% engaged with interactive features ("Readers just want to scroll"). Others there value interaction.
- [A 25-person study](https://arxiv.org/html/2607.03023): scrollytelling raised engagement ratings, not comprehension. Do not build it for its own sake.
- [Segel and Heer 2010](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf): "martini glass", guided message then exploration. [Tversky 2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf): animation's case is "not encouraging".

**How newsrooms build one chart**
- [Pew chart](https://www.pewresearch.org/short-reads/2026/08/19/after-a-long-fade-is-teen-summer-employment-in-the-us-rebounding/), viewed: finding headline (12 words), dek giving unit and population (9 words), direct labels, only end values printed, in-place labels, note and source, one left edge.
- [Our World in Data](https://ourworldindata.org/grapher/unemployment-rate-for-young-people), viewed at 390 px: title, two-line definition, sorted bars with values at the bar end, source.
- [Datawrapper on text](https://www.datawrapper.de/blog/text-in-data-visualizations/): label directly, words beside the element, type above 12px, move or hide minor annotations on phones. [Arrow plots](https://www.datawrapper.de/blog/new-arrow-and-range-plots) suit "change matters more than level".
- [FT Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md): deviation charts for change from a fixed point; sort when rank matters.
- **Wall Street Journal: not verified.** Its graphics page needs a login and I did not open Dona Wong's book. Secondhand summaries credit it with ranked bars and direct labels.

## B. What is wrong on our pages

| Severity | Where | Problem (finding broken) | Fix |
|---|---|---|---|
| High | Step 1 dek: "In the headline, young people means… It is not the unemployment rate." (~70 words) | Definitions before data (NN/g) | "Out of every 1,000 aged 15–24, students included: no job and looking." Rest behind "How we count" |
| High | Step 3 headline, 9 lines on a phone | Two messages; "at least 1% more months of that pay" needs rereading | See C |
| High | Step 3: "Whose pay: …" and "The headline is for 2025; … rent figures." | ~130 words of method, including a rent finding with no chart | Delete. Keep one key line; rent goes behind a tap |
| High | Step 3 cards, incl. "0 economies · All 11 have comparable figures." | Second summary of the same chart | Delete all four |
| High | Every Step 3 row: "In 2025, a year's pay buys 5.4% more than in 2019." beside "+5.4%" | 11 duplicates; the bare signed number also fails our own rule | Column header carries the sentence once; value reads "5.4% more" |
| High | Step 3 rows: "All workers' average per full-time job, not ages 25–34" | Repeated on most rows | Hollow marker plus one key line |
| High | Step 3 order: US, Canada, China, Germany, Japan… | No ranking (FT) | Sort by change |
| High | Step 1 headline counts China | A model estimate used as evidence | 7 of 10 |
| Medium | Step 3 colour: blue for ages 25–34, grey for the rest | Colour shows data source, not the finding; 8 rows look secondary | Colour by better/worse; marker shape for age |
| Medium | China's +34.9% bar | It sets the scale, so France's +0.3% nearly vanishes | Separate China below a rule, marked "state and large firms only", with its number |
| Medium | Both charts | No axis values or annotation on the marks; the reader decodes positions | Label the end values; annotate two rows |
| Medium | "Pay against prices" tab | Same values as "What pay buys", more row text | Behind a tap |
| Medium | Six year buttons; three tabs plus sub-tabs; Step 1's two button rows before the chart | Choices before any answer | One default view; controls under the chart |
| Medium | 11 and 13 right edges, 8 type sizes, two chart widths | No shared grid | One column, 4 sizes |
| Medium | Open "How to read" plus closed "Methodology" | Explained twice | One closed drawer |
| Low | Three-line phone nav with "coming" steps | Pushes data down | Live steps only |
| Low | 11px text; boxed country sentence under each chart | Too small; long | 13px minimum; sentence on tap |

Step 1's story order is sound; keep it. Phones do not overflow; the fault is length (Step 3 is 6,391 px).

## C. What to change

### Principles (the thresholds are my judgement; sources support the direction)
1. Headline states the finding in ≤14 words; dek ≤20 (Borkin, Kong, Pew).
2. First data row is visible without scrolling at 390×844 and 1440×900 (NN/g).
3. Each chart has one highlighted comparison and at most two annotations, on the data (Franconeri, Ajani).
4. Rows are sorted by the plotted change: yes/no (FT).
5. No per-row sentences; a caveat shared by rows is one mark plus one key line (Datawrapper).
6. Headline and any caveat that changes its reading are visible without a tap (Tse).
7. Zero bare signed changes; unit and baseline sit once in the header (house rule).
8. One left edge, ≤3 right edges at 1440, ≤4 type sizes, none under 13px.

### Step 1 (≤200 visible words, closed drawers excluded)
Order:
1. Kicker: **Getting a job**
2. Headline: **A bigger share of young people is job-hunting in 7 of 10 economies**
3. Dek: **No job and looking, per 1,000 people aged 15–24, students included.**
4. Chart, sorted by change, "2019 → 2025"
5. Annotations: **UK rose most: 59 to 83.** / **Brazil moved most, downward: 154 to 74.**
6. Key: **China is a model estimate, not counted. US starts at 16 (estimate). Some surveys changed; tap a country.**
7. Source: **Source: ILOSTAT, Eurostat, Statistics Canada, Japan Statistics Bureau.** (linked)
8. Controls: measure and age
9. Headline 2: **All 5 comparable countries have more jobseekers per opening**
10. Dek: **Jobseekers of all ages per 100 openings, 2019 → 2025.**
11. Note: **France (fell) and Japan (rose) count differently. No count: China, India, Italy, Brazil.** Survey-change asterisks stay.
12. Next: **Does pay still go far enough? →**
13. Closed: **How we count, and sources**

```
1440 (960px column)                    390
Headline                               Headline (3 lines)
Dek                                    Dek
UK      o----*         59 → 83         UK        59 → 83
...11 rows                               o----*
Brazil      *------o  154 → 74         ...11 rows
Key · Source · [measure] [age]         Key · Source · controls
```

### Step 3 (≤220 visible words)
Order:
1. Kicker: **Getting paid**
2. Headline: **Pay buys more than in 2019 in 7 of 11 economies**
3. Dek: **But homes take more pay in 4. Average yearly pay, 2025 against 2019.**
4. One table-chart, two columns: **A year's pay buys** | **A home, against pay**; sorted by the first. Values read "7% more", "8% less". Under 1% reads "about the same".
5. Annotations: **Japan and Italy: pay buys less and homes take more.** / **US and Switzerland: pay buys more, yet homes take more.**
6. Key: **● ages 25–34 (Canada, India, Brazil) · ○ all workers. China: town state and large firms only. Each economy against itself, after its own prices.** Keep short marks for survey or home-price source changes and for cities-only home prices (China, India, Brazil).
7. Source: **Source: OECD, ILOSTAT, China statistics bureau (pay); national price indexes; BIS and national agencies (homes).**
8. Buttons: **Rent** · **Pay and prices** · **Other years**. The rent view opens with: **Rent's share of pay rose over 1% only in Canada; no data for China, India.**
9. Next, then closed **Method and sources**

```
1440                                   390
Headline / Dek                         Headline / Dek
          Pay buys      Home vs pay            Pay buys  Homes
Brazil ●   |■■ 7% more  ■■| 8% less    Brazil●  7% more  8% less
Italy  ○ ■■| 4% less      |■ 3% more   Italy ○  4% less  3% more
---                                    ---
China  ○   35% more      40% less      China ○  35% more 40% less
Key · Source · [Rent] [Prices] [Years] Key · Source · buttons
```
On phone, drop the bars and colour the words; 11 rows fit about one screen.

## One idea that beats the newspaper version
**"Start with my country."** One picker, remembered across all four steps, pins that country on every chart and writes one line, for example: *Italy: a year's pay buys 4% less than in 2019, and a home takes 3% more pay.* It can be shared. The page must still answer fully without picking. Evidence is one practitioner's comment (Reuters Institute), so test it.

## D. Unsure, weak or mixed
- Limits and edge counts are judgement, not research.
- Studies are mostly short lab tasks; none tests this audience on phones.
- Hiding controls may frustrate explorers; the 15% figure is old.
- "A home, against pay" may confuse; test it against two stacked charts.
- Not checked: WSJ, Economist, NYT and FT published graphics (blocked or not attempted beyond the FT vocabulary); Cairo, Sweller and Mayer originals; effect sizes for signalling or coherence (only search summaries, so not used).
- I did not exercise Step 1's other measures, dark mode, live tablet or touch.

# Brief: why do our chart pages feel heavy, and what does the evidence say to change?

Read-only on the code: write only the one output file named in your task. No commits, no deploys, no other agents.

Review feedback on the live pages (23 Dec 2026): "the pages are not well aligned and you have added too much words in
places where it should have been simplified. When the Wall Street Journal publishes a chart or diagram, they make it super
clear, and our job is to take those same ideas and get even better, with explanations, stacking them in a way that makes
sense and is intuitive for the reader and doesn't put cognitive load."

Live pages: http://localhost:8801/ (Step 1, getting a job) and http://localhost:8801/getting-paid/ (Step 3).
Screenshots (1440, 834, 390 px wide): docs/proofs/switzerland/*.png. Report: docs/project-overview-report.html, shots in docs/proofs/report/.
Reader: a young adult, a graduate or a parent, about one minute, often on a phone.
Measured at 1440 px: Step 1 has 570 words, 11 different right-hand edges, 8 text sizes; Step 3 has 941 words, 13 edges, 8 sizes.
Page heights are 3,652 and 3,988 px.
Existing house rules: the human-first UI blueprint, design gate and design references documents (kept outside this repository).

## Part A. Research (open every source you cite; quote or paraphrase accurately; give the link; mark anything you could not open)
1. Professors and researchers on how people read charts and pages: for example Franconeri, Padilla, Shah, Zacks and Hullman,
   "The Science of Visual Data Communication" (2021); Borkin et al. on what makes a visualization memorable and recognised; Heer on
   titles, annotations and storytelling; Segel and Heer, "Narrative Visualization"; Sweller, and Mayer, on cognitive load and the
   signalling, coherence and spatial contiguity principles; Tversky; Cairo; eye-tracking work on web reading. Find others and newer
   work, including evidence that contradicts common advice (such as scrollytelling, interaction rates, minimalism).
2. How the Wall Street Journal's graphics desk builds one chart (Dona Wong's Guide to Information Graphics; published WSJ graphics),
   then the Financial Times (visual vocabulary), The Economist, Reuters, NYT, Pew, Datawrapper's guidance. Exact anatomy: headline, dek,
   direct labels, annotation, source line, ordering, colour, number of words, alignment, phone version. Open real examples.
3. What keeps readers engaged and what makes them leave, with evidence and effect sizes where published.

## Part B. Diagnosis of our two pages
Look at the screenshots yourself and use the pages. Name each problem, where it is (quote it), which finding it breaks, how bad.
Cover alignment and grid, words to cut (quote the sentence, then its replacement or "delete"), chart form, order of the story,
controls, notes and caveats (what stays visible, what moves behind a tap), phone.

## Part C. What to change
1. At most 8 principles, each one line, testable (a number or a yes/no check), with its source.
2. For each page: the section order from top to bottom, with exact words for headline, one-line dek, annotation and source line,
   and a hard word limit. A small ASCII layout for 1440 and 390 px.
3. One idea that would make this better than the newspaper version, not just equal.
4. What you are unsure of, and where the evidence is weak or mixed.

Honesty rules stay: each number says who, out of how many, unit and baseline, but in the fewest words; estimates are marked;
missing countries are named; eleven economies stay; sources are credited with links.
Keep the file under 1,800 words. Lead with the five changes that matter most.

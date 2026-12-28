/**
 * Every word a reader sees, in English. This file is the source of the type: each other language file (de.ts, es.ts,
 * fr.ts, it.ts) has the same two exports with the same keys, and `npm run lint` fails when one is missing.
 *
 * FOR TRANSLATORS
 * - Change only your own file. Start from a copy of the two objects below, and keep every key.
 * - Address the reader informally: du, tú, tu (French), tu (Italian).
 * - Use one word for one thing on every tab (see GLOSSARY below).
 * - A sentence with figures is a function. It gets figures already written for your language ("1.234", "12 %") and, where
 *   the grammar needs it, the number itself for plurals. Return a whole sentence, in any word order you like.
 *   Never drop a figure, and never type a figure that is passed in.
 * - *Stars* around words make them bold. Keep a pair around the same figure.
 * - "data" and "people" keys are the English texts of the data files: translate the value, never the key.
 * - Names of publishers, laws, banks and quotes in their own language stay as they are.
 * - Check your work: npm run lint && npx vitest run tests/site/i18n.test.ts (take your code out of tests/pending.ts first),
 *   then npm run build && npx playwright test languages.
 *
 * GLOSSARY, the same everywhere: pay (before tax, a month) · take-home pay (after tax) · raise · average ·
 * living costs (the consumer price index; the news says "inflation") · rent · home / home price · years of pay ·
 * loan · deposit · savings · looking for work · open jobs · not in work or study · official statistics ·
 * two official pay figures / counts · your country · urban areas only · not counted · about the same.
 */

const plural = new Intl.PluralRules("en-GB");
const one = (n: number) => plural.select(n) === "one";
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** "a" or "an" before a home's name: "a typical home", "an average home". */
const an = (home: string) => `${/^[aeiou]/i.test(home) ? "an" : "a"} ${home}`;
/** "fell" or "rose", before a size. */
const moved = (down: boolean, size: string) => `${down ? "fell" : "rose"} ${size}`;

/** What grey means where a chart holds both kinds of it. The key of a chart says it alone; a caption with no swatch names the colour. */
const EITHER = "about the same, or two official pay figures differ";

/** Sent to the browser with the charts. */
export const en = {
  /** The top of every page. `name` sits beside the language button: up to 20 characters fit a small phone. */
  site: {
    name: "Starting Out Atlas",
    /** The subtitle beside the name: in the footer, the structured data and the feed. */
    tagline: "The Open Data Atlas of Starting Out",
    line: (countries: string) => `Work, pay and housing for young people since 2019, in ${countries} countries`,
    skip: "Skip to content",
    /** The name of the language button, read out only. */
    languageButton: (name: string) => `Language: ${name}`,
  },
  /** The three chapters of the site, in the bar at the top (on a phone at the foot): up to 13 characters each. */
  pages: { label: "Chapters", job: "Get a job", pay: "Pay & living", home: "Own a home" },
  /** The form behind "Report an error" (components/Feedback.tsx). */
  feedback: {
    title: "Send us a note",
    category: "What is it about?",
    categories: { data_error: "A figure looks wrong", country_request: "A country or dataset is missing", ui_bug: "Something does not work", idea: "An idea" },
    country: "Country",
    noCountry: "No one country",
    leftOut: "Not on the site yet",
    place: "Which part of the site?",
    places: { sources: "Method and sources", site: "The whole site" },
    note: "Your note",
    left: (n: string, count: number) => `${n} ${one(count) ? "character left" : "characters left"}`,
    link: "Link to a source (optional)",
    privacy: "Anonymous note — please leave out names or contact details.",
    careful: "No cookies stored · Spam check by Cloudflare.",
    send: "Send",
    sending: "Sending…",
    tooShort: (n: string) => `Write at least ${n} characters.`,
    badLink: (n: string) => `Use a full address that starts with https:// and has at most ${n} characters, or leave this empty.`,
    check: "The robot check is not finished yet. Wait a moment, then send again.",
    refused: {
      invalid: "This could not be accepted. Check your note and link, then send again.",
      robot: "The robot check did not pass. Please try again.",
      busy: "Many notes are arriving right now. Wait a minute, then send again.",
      failed: "Your note could not be sent right now. It is still here: please try again in a moment.",
      not_connected: "Sending is not connected in this copy of the site yet. Nothing was sent.",
    },
    copy: "Copy my note",
    copied: "Copied",
    thanks: "Thank you. Your note was sent.",
  },
  /** Words used on many tabs. */
  common: {
    yourCountry: "Your country",
    otherCountries: "Other countries",
    /** Right after a change: "↑ 7 since 2019". As short as possible. */
    since2019: "since 2019",
    sinceYear: (year: number) => `since ${year}`,
    sameAs2019: "Same as 2019",
    sameAsYear: (year: number) => `Same as ${year}`,
    aboutSame: "About the same",
    noChange: "no change",
    /** What a bar shows, for someone who hears the page. */
    barFor: (name: string, value: string) => `Bar for ${name}: ${value}`,
    /** The small line under each chart: "Sources: … · Details". */
    sources: (names: string) => `Sources: ${names}`,
    details: "Details",
    detailsAbout: (title: string) => `Details: ${title}`,
    close: "Close",
    report: "Report an error",
    updated: "Data updated",
    /** The button at the end of a tab. */
    next: (label: string) => `Next: ${label}`,
    /** In a chart’s footer, where every one of its figures is worked out by us. */
    allEstimates: "Every figure here is our estimate, worked out from official statistics",
    noFigureList: (names: string) => `No figure: ${names}`,
    noFigureFor: (country: string) => `${country}: no figure.`,
    noFigure: "no figure",
    moreThan: (size: string) => `more than ${size}`,
  },
  /** The key above the bars: what blue, orange, grey and the black line mean. Short. */
  legend: {
    better: (year: number) => `Easier than ${year}`, worse: (year: number) => `Harder than ${year}`, same: "About the same", sameOrSplit: EITHER.charAt(0).toUpperCase() + EITHER.slice(1),
    line: (year: number) => `${year} level`,
    barIsLatest: "Bar & number = latest",
    barIsYear: "Bar = year shown",
  },
  /** The Flip Card, Fact-Check banner, Liquid Glass selector, Details panel and Report card. */
  flip: {
    factCheck: "Fact check",
    flipToTrend: (span: string) => `Flip for ${span} trend`,
    backToSummary: "Back to summary",
    dragHint: "Drag across years to inspect",
    scrubHintPinned: "Tap outside to return to latest",
    baselineLegend: (year: number, value: string) => `${year} baseline (${value})`,
    baselineTag: (year: number) => `${year} baseline`,
    baselineShort: (year: number, value: string) => `In ${year}: ${value}`,
    /** The card's label over its figure, with the period beside it. */
    now: "Now",
    /** The word beside the earlier figure on a card front. */
    word: { better: "Easier", worse: "Harder", same: "About the same" },
    /** The card's own line, as a worked example a 15-year-old gets at once. `up` is null where nothing changed. */
    worked: {
      pay: (base: string, amount: string, sign: -1 | 0 | 1, hours: boolean) => `Imagine you earned ${base} a month in 2019${hours ? " and still work the same hours" : ""}. Today that pay leaves ${sign === 0 ? "the same" : `${amount} ${sign > 0 ? "more" : "less"}`} after the same bills.`,
      rent: (now: string, of: string, was: string, up: boolean | null) => `${now} of every ${of} of pay goes on rent in our example${up === null ? ", the same as in 2019" : `, ${up ? "up" : "down"} from ${was} in 2019`}`,
      buyLoan: (now: string, of: string, was: string, up: boolean | null) => `${now} of every ${of} of pay goes on a new home loan in our example${up === null ? ", the same as in 2019" : `, ${up ? "up" : "down"} from ${was} in 2019`}`,
      buyPrice: (who: string) => `of pay for the same home in our example · ${who}`,
    },
    exampleWas: {
      rent: (year: number, value: string) => `We start every country at rent taking ${value} of pay in ${year}, so countries compare fairly.`,
      buyLoan: (year: number, value: string) => `We start every country at a loan taking ${value} of pay in ${year}, so countries compare fairly.`,
      buyPrice: (year: number, value: string) => `We start every country at a home costing ${value} in ${year}, so countries compare fairly.`,
    },
    exampleLegend: (year: number, value: string) => `Our example, ${year} (${value})`,
    /** Under a row's figure: where it started. */
    fromShort: (year: number, value: string) => `From ${value} in ${year}`,
    /** In a comparison header, so no row repeats "All ages". */
    allAgesUnlessNoted: "All ages unless noted",
    /** Said once, not under every row: every country's example home starts at the same years of pay. */
    homeExample: (n: string, y: number) => `Example home everywhere: ${n} years’ pay in ${y}`,
    /** A change and its baseline in this language's order: "↑ 11 per 1,000 since 2019", Hindi "2019 से ↑ 11 प्रति 1,000". */
    withSince: (delta: string, since: string) => `${delta} ${since}`,
    /** The unit written right beside a figure, so it never stands bare: "41 per 1,000". */
    units: { per1000: (n: string) => `per ${n}`, inEvery: (n: string) => `in every ${n}`, perJobs: (n: string) => (/^1([.,]0)?$/.test(n) ? "person per open job" : "people per open job"), people: "people", jobs: "jobs" },
    /** The card's line under a figure that already carries its unit. */
    heroWho: {
      jobless_per_1000: (ages: string) => `people aged ${ages} are looking for work`,
      jobless_per_1000_25_34: (ages: string) => `people aged ${ages} are looking for work`,
      long_jobless_per_1000: (ages: string) => `people aged ${ages} have looked for work for a year or more`,
      neet_per_1000: (ages: string) => `people aged ${ages} are not in work or study`,
      openings: "people looking for work, all ages",
      heads: (ages: string) => `aged ${ages}, looking for work`,
    },
    pills: {
      pendingSource: (source: string) => `Pending: ${source}`,
      urbanOnly: "Urban only",
      iloEstimate: "ILO estimate",
      differentRule: "Different rule",
      shownTo: (year: number) => `Shown to ${year}`,
      priceOnly: "Price only",
      splitCounts: "Two pay counts differ",
    },
    keptPaceHighInflation: (pct: string) => `Even after ${pct} price rise`,
    breakBadge: "Survey method changed",
    noTrend: "Not enough years to show a trend",
    compareAll: (count: string) => `All ${count} countries`,
    compareCountryTitle: (country: string, ages: string) => `${country}: ages ${ages}`,
    compareOpeningsTitle: "People looking and open jobs",
    compareInflationTitle: (country: string) => `${country}: year by year`,
    compareCountsTitle: (office: string) => `What ${office} counts`,
    compareLatest: (period: string) => `Latest: ${period}`,
    compareTick: (year: number) => `Tick = ${year}`,
    markExplain: {
      estimate: "Worked out from official figures rather than one direct survey.",
      provisional: "Early official release; may be revised in later updates.",
    },
    footnote: {
      estimate: "Estimate: worked out from official figures.",
      provisional: "Provisional: early official release, subject to revision.",
    },
    sourcesHeading: "Sources & methodology",
    officialSources: "Official statistical sources",
    metaLabels: {
      ageGroup: "Age group",
      coverage: "Coverage",
      baseline: "2019 baseline",
      latest: "Latest",
      status: "Status",
      updated: "Last updated",
      currency: "Currency",
      payGroup: "Pay group",
      basket: "Official basket",
    },
    studentsIncluded: "Students included",
    studentsExcluded: "Not in work, school or training",
    allAgesCoverage: "All ages (vacancies not split by age)",
    statusOfficial: "Official survey",
    statusJobCentres: "Public job-centre records",
    provisionalNote: "This figure is provisional and may be revised.",
    reportTitle: "Report an error",
    reportPrompt: "Spot a wrong figure or translation? Send a quick note for this country and view.",
    reportPromptShort: "Spot a wrong figure or translation?",
    reportCta: "Flag this figure",
    selectorLabel: "Choose age group or metric",
    sliceLabels: {
      ages1524: "Ages 15–24",
      ages2534: "Ages 25–34",
      ages1534: "Ages 15–34",
      long1524: "1+ yr · 15–24",
      neet1524: "Not in work/study",
      inflationCosts: "Your costs",
      inflationCounts: "What it counts",
      buyLoan: "Loan payment",
      buyPrice: "Home price",
    },
    subtitles: {
      jobless_per_1000: (ages: string) => `per 1,000 aged ${ages} looking for work`,
      jobless_per_1000_25_34: (ages: string) => `per 1,000 aged ${ages} looking for work`,
      long_jobless_per_1000: (ages: string) => `per 1,000 aged ${ages} looking for a year or more`,
      neet_per_1000: (ages: string) => `per 1,000 aged ${ages} not in work or study`,
      openings: (_ten: string) => "people looking for work per open job (all ages)",
      heads: (ages: string) => `people aged ${ages} looking for work`,
      pay: (base: string, who: string) => `each month from a 2019 pay of ${base}, after the same living costs · ${who}`,
      rent: (who: string) => `of monthly pay goes on rent · ${who}`,
      buyLoan: (who: string) => `of monthly pay for a new home loan · ${who}`,
      buyPrice: (who: string) => `of pay for a home worth 5 years’ pay in 2019 · ${who}`,
      inflation: (base: string) => `a month now for what cost ${base} in 2019`,
    },
    chartUnits: {
      per1000: (ages: string) => `Looking for work, per 1,000 · Ages ${ages}`,
      openings: (_ten: string) => "People looking for work per open job · All ages",
      people: (ages: string) => `People · Ages ${ages}`,
      pay: (currency: string, who: string) => `${currency} at 2019 prices · ${who}`,
      rent: (who: string) => `% of pay · ${who}`,
      buyLoan: (who: string) => `% of pay · ${who}`,
      buyPrice: (who: string) => `Years of pay · ${who}`,
      inflation: (base: string) => `What cost ${base} in 2019, a month`,
    },
    compareScope: {
      hunting: (ages: string, students: boolean) => `Per 1,000 aged ${ages}${students ? " · Students included" : ""}`,
      openings: (_ten: string) => "People per open job · All ages",
      pay: () => `Our example: starting from 1,000 a month in 2019 · Own currency`,
      rent: () => `Our example: starting from 1,000 a month in 2019, 30% of it on rent · Own currency`,
      buyLoan: () => `Our example: starting from 1,000 a month in 2019, 30% of it on a new loan · Own currency`,
      buyPrice: () => `Home price in years of pay · 5 in 2019`,
      jobCountry: (latest: string) => `${latest} · People looking for work`,
      jobCountryOpenings: (latest: string, _ten: string, baseline: string) => `${latest} · Per open job · ${baseline}`,
      inflationCosts: (base: string, from: number) => `${base}/month in ${from} · Own currency`,
      inflationCounts: () => `Official consumer price basket`,
    },
    dirPhrase: (dir: "up" | "down" | "same", was: string) => (dir === "up" ? `up from ${was}` : dir === "down" ? `down from ${was}` : `unchanged at ${was}`),
    dirFromBase: (dir: "up" | "down" | "same", was: string, year: number) =>
      dir === "up" ? `up from ${was} in ${year}` : dir === "down" ? `down from ${was} in ${year}` : `unchanged from ${was} in ${year}`,
    fact: {
      rateHeadline: (p: { worse: string; total: string; more: string; inCountry: string; value: string; per: string; dir: string; caveat?: string }) =>
        `In **${p.worse} of ${p.total} comparable countries**, more _${p.more}_ than in **2019** — ${p.inCountry}, **${p.value} per ${p.per}** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rateMissing: (p: { worse: string; total: string; more: string; country: string }) =>
        `In **${p.worse} of ${p.total} comparable countries**, more _${p.more}_ than in **2019** — **${p.country}** has _no comparable figure_ for this view.`,
      rateScrubbed: (p: { when: string; value: string; subtitle: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, **${p.value}** _${p.subtitle}_ ${p.inCountry} (_2019 baseline_).`
          : `**${capital(p.when)}**, **${p.value}** _${p.subtitle}_ ${p.inCountry} (_${p.dir}_).`,
      openingsHeadline: (p: { rose: string; total: string; all: boolean; ten: string; inCountry: string; value: string; dir: string; caveat?: string }) =>
        `In **${p.all ? `all ${p.total}` : `${p.rose} of ${p.total}`} comparable countries**, more people compete for _each open job_ than in **2019** — ${p.inCountry}, **${p.value} ${/^1(\.0)?$/.test(p.value) ? "person" : "people"} per open job** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      openingsMissing: (p: { rose: string; total: string; all: boolean; ten: string; country: string }) =>
        `In **${p.all ? `all ${p.total}` : `${p.rose} of ${p.total}`} comparable countries**, more people compete for _each open job_ than in **2019** — **${p.country}** has _no comparable figure_.`,
      openingsScrubbed: (p: { when: string; value: string; ten: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, **${p.value} ${/^1(\.0)?$/.test(p.value) ? "person" : "people"}** competed for _each open job_ ${p.inCountry} (_2019 baseline_).`
          : `**${capital(p.when)}**, **${p.value} ${/^1(\.0)?$/.test(p.value) ? "person" : "people"}** competed for _each open job_ ${p.inCountry} (_${p.dir}_).`,
      countryHeadline: (p: { inCountry: string; value: string; ages: string; when: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `${capital(p.inCountry)}, **${p.value}** people aged ${p.ages} were _looking for work_ **${p.when}** (_2019 baseline_).`
          : `${capital(p.inCountry)}, **${p.value}** people aged ${p.ages} were _looking for work_ **${p.when}** (_${p.dir}_).`,
      countryMissing: (p: { country: string; ages: string }) =>
        `**${capital(p.country)}** has _no comparable head count_ for ages ${p.ages}.`,
      payHeadline: (p: { up: string; down: string; total: string; inCountry: string; base: string; gap: { sign: -1 | 0 | 1; amount: string } | null; result: string; currency: string; caveat?: string; cpiPct?: string | null; tone?: "better" | "worse" | "same" }) => {
        const prices = p.cpiPct && p.tone === "same" ? ` prices rose **${p.cpiPct}** and pay only kept pace:` : p.cpiPct && p.tone === "worse" ? ` prices rose **${p.cpiPct}** and pay fell behind:` : "";
        const now = !p.gap
          ? `the example pay: **${p.result}** a month`
          : `a 2019 pay of **${p.base}** a month, grown with average pay, ${p.gap.sign > 0 ? `now leaves **${p.gap.amount}** a month after the same living costs` : p.gap.sign < 0 ? `now falls **${p.gap.amount}** a month short of the same living costs` : "now just covers the same living costs, with nothing left"}`;
        return `Since **2019**, pay has outrun living costs in **${p.up} of ${p.total} comparable countries** and fallen behind in **${p.down}**. ${capital(p.inCountry)},${prices} ${now}${p.caveat ? ` (_${lowerFirst(p.caveat)}_)` : ""}.`;
      },
      payScrubbed: (p: { when: string; value: string; currency: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, the example pay ${p.inCountry} went entirely on living costs (_2019 baseline_).`
          : `**${capital(p.when)}**, the example pay ${p.inCountry}: **${p.value}** after the same living costs (_${p.dir}_).`,
      rentHeadline: (p: { leadCount: string; total: string; more: boolean; inCountry: string; value: string; dir: string; caveat?: string }) =>
        `Rent takes **${p.more ? "more" : "less"}** of pay than in **2019** in **${p.leadCount} of ${p.total} comparable countries** — ${p.inCountry}, **${p.value}** of pay in our example (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rentMissing: (p: { leadCount: string; total: string; more: boolean; country: string }) =>
        `Rent takes **${p.more ? "more" : "less"}** of pay than in **2019** in **${p.leadCount} of ${p.total} comparable countries** — **${p.country}** has _no comparable rent series_.`,
      rentScrubbed: (p: { when: string; value: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, rent took **${p.value}** of pay ${p.inCountry} in our example (_2019 baseline_).`
          : `**${capital(p.when)}**, rent took **${p.value}** of pay ${p.inCountry} in our example (_${p.dir}_).`,
      buyLoanHeadline: (p: { up: string; total: string; inCountry: string; value: string; dir: string; priceOnly: boolean; caveat?: string }) =>
        p.priceOnly
          ? `A new home loan takes more of pay than in **2019** in **${p.up} of ${p.total} comparable countries** — ${p.inCountry}, a home costs **${p.value}** of pay in our example (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`
          : `A new home loan takes more of pay than in **2019** in **${p.up} of ${p.total} comparable countries** — ${p.inCountry}, **${p.value}** of pay in our example (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyLoanScrubbed: (p: { when: string; value: string; inCountry: string; dir: string; isBase: boolean; priceOnly: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, ${p.priceOnly ? `a home cost **${p.value}** of pay` : `a new home loan took **${p.value}** of pay`} ${p.inCountry} in our example (_2019 baseline_).`
          : `**${capital(p.when)}**, ${p.priceOnly ? `a home cost **${p.value}** of pay` : `a new home loan took **${p.value}** of pay`} ${p.inCountry} in our example (_${p.dir}_).`,
      buyPriceHeadline: (p: { up: string; total: string; inCountry: string; value: string; dir: string; caveat?: string }) =>
        `Home prices outpaced pay since **2019** in **${p.up} of ${p.total} comparable countries** — ${p.inCountry}, a home costs **${p.value}** of pay in our example (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyPriceScrubbed: (p: { when: string; value: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, a home cost **${p.value}** of pay ${p.inCountry} in our example (_2019 baseline_).`
          : `**${capital(p.when)}**, a home cost **${p.value}** of pay ${p.inCountry} in our example (_${p.dir}_).`,
      inflationCostsHeadline: (p: { inCountry: string; base: string; cost: string; when: string }) =>
        `${capital(p.inCountry)}, living costs that took **${p.base}** a month in **2019** took **${p.cost}** _${p.when}_.`,
      inflationCostsScrubbed: (p: { when: string; cost: string; base: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, monthly living costs stood at **${p.base}** ${p.inCountry} (_2019 baseline_).`
          : `**${capital(p.when)}**, what cost **${p.base}** in **2019** cost **${p.cost}** ${p.inCountry} (_${p.dir}_).`,
      inflationCountsHeadline: (p: { inCountry: string; rentUrbanOnly: boolean; homeStated: boolean }) =>
        p.homeStated
          ? `${capital(p.inCountry)}, official inflation counts _${p.rentUrbanOnly ? "urban rent only" : "your rent"}_ — and **leaves out** _the price of buying a home_.`
          : `${capital(p.inCountry)}, official inflation counts _your rent_; there is _no official statement on home prices_.`,
    },
  },
  /** The card "Your country", beside every chart. */
  passport: {
    paths: {
      job: (ages: string) => `Of every 1,000 aged ${ages}`,
    },
    jobEstimate: "This figure is an estimate.",
    noRentSeries: "We found no official rent series back to 2019 that we could compare.",
    otherCount: (result: string) => `A second official pay count, for other years: ${result}.`,
    secondPeriod: (period: string) => `The second pay count covers ${period}.`,
    before: "Previous country",
    after: "Next country",
    share: "Share ticket",
    shared: "Saved",
    making: "Making your ticket…",
    sharedDone: "Shared",
    savedCopied: "Saved to Downloads · link copied",
    savedOnly: "Saved to Downloads",
    seeYours: "See your country:",
    pricesIn: (period: string) => `Prices: ${period}`,
    /** The ticket's one sentence. `where` is "In Germany"; `now` the figure with its unit; `what` who and doing what. */
    sentence: (p: { where: string; now: string; what: string; was: string; year: number; dir: "up" | "down" | "same" }) =>
      `${p.where}, ${p.now}${p.what ? ` ${p.what}` : ""}, ${p.dir === "same" ? `about the same as in ${p.year}` : `${p.dir === "up" ? "up" : "down"} from ${p.was} in ${p.year}`}.`,
    /** Short plain verdict inside the Passport delta pill. */
    verdict: { better: "Easier", worse: "Harder", same: "Same" },
    /** Two official pay counts, two answers: "27% or 31%". */
    either: (a: string, b: string) => `${a} or ${b}`,
    was: {
      job: (was: string) => `It was ${was} in 2019.`,
      pay: (_: string) => "In 2019 pay and living costs were both 1,000.",
      rent: (was: string) => `It was ${was} in 2019.`,
      buy: (was: string) => `It was ${was} in 2019.`,
    },
    /** A share ticket is read by someone else: no "your country", and nothing about what the page counts. */
    ticket: {
      estimate: "An estimate, not a survey",
      broke: (last: number) => `Survey changed: shown to ${last}`,
    },
    badges: {
      from16: "survey from age 16",
      secondPeriod: (period: string) => `second count: ${period}`,
      otherCount: "second count: other years",
    },
    meaning: {
      job: "People aged 15–24 with no job who were looking for one, out of every 1,000 of that age.",
      pay: "An example: 1,000 a month before tax in 2019, all of it spent on living. What the average raise leaves over, or short, once living costs have risen too.",
      rent: "An example: rent of 300 out of 1,000 a month in 2019, then the average rises of rent and pay.",
      buy: "An example: a new 30-year home loan that took 30% of pay in 2019, at each year’s average rate, then the average rises of home prices and pay. Years of pay is the price of a home worth five years’ pay in 2019.",
    },
  },
  /** The card at the end of a chapter, which leads to the next one. */
  handoff: {
    /** What the chapter showed. `inCountry` is "in Germany". */
    seen: {
      job: (p: { inCountry: string; value: string; was: string; when: string; ages: string }) => `${capital(p.inCountry)}, ${p.value} of every 1,000 people aged ${p.ages} were looking for work ${p.when}, against ${p.was} in 2019.`,
      rent: (p: { inCountry: string; value: string; was: string; when: string }) => `${capital(p.inCountry)}, rent takes ${p.value} of pay in our example, against ${p.was} in 2019.`,
      buy: (p: { inCountry: string; value: string; was: string; when: string }) => `${capital(p.inCountry)}, a new home loan takes ${p.value} of pay in our example, against ${p.was} in 2019.`,
    },
    /** The same where there is no single figure to name. */
    plain: {
      job: (inCountry: string) => `You have seen the job market ${inCountry}.`,
      rent: (inCountry: string) => `You have seen pay, prices and rent ${inCountry}.`,
      buy: (inCountry: string) => `You have seen what a home takes ${inCountry}.`,
    },
    /** The question the next chapter answers. */
    ask: {
      pay: "Once you have a job, does the pay keep up with prices and rent?",
      home: "Can you buy a home on your own pay?",
      job: "Back to the start: is it harder to find a job?",
    },
  },
  /** Shown where every publisher is a national office: a footer line. */
  officialStatistics: "official statistics",
  unPopulation: "UN population figures",
  /** The same source by its full name, in the list of sources. */
  unPopulationFull: "United Nations, World Population Prospects",
  /** Publishers, short, for the footer line of a chart. Keep proper names; translate descriptions. */
  publishers: {
    oecd_taxing_wages: "OECD", br_tax_law_2026: "Brazilian tax law", cn_tax_law: "Chinese tax law", ibge_sidra_5437: "Brazil’s statistics office", cbs_prices: "Statistics Netherlands", omi_report: "Revenue Agency property market observatory", omi_rents: "Revenue Agency property market observatory", mlit_reinfolib: "Ministry of Land, Infrastructure, Transport and Tourism", estat_retail_rent: "Statistics Bureau of Japan", cbs_housing_costs: "Statistics Netherlands", dvf_stats: "French property sales register", carte_loyers: "French ecology ministry", cso_rppr: "Ireland’s statistics office", cso_rtb_rents: "Residential Tenancies Board", ecb_deposits_eu_west: "European Central Bank",
    ilostat: "UN labour office", statcan: "Statistics Canada", statcan_jvws: "Statistics Canada", estat_japan: "Statistics Bureau of Japan", japan_cpi: "Statistics Bureau of Japan",
    eurostat: "Eurostat", eurostat_jvs: "Eurostat", eurostat_lci: "Eurostat", destatis_wage_index: "German statistics office", bls_jolts: "US Bureau of Labor Statistics", bls_cpi: "US Bureau of Labor Statistics", ons_vacancies: "UK statistics office", ons_lfs: "UK statistics office", ons_cpi: "UK statistics office",
    oecd_wages: "OECD", oecd_cpi: "OECD", nbs_wages: "National Bureau of Statistics of China", worldbank: "World Bank", bis_rpp: "Bank for International Settlements",
    mospi_cpi: "India’s statistics office", ibge_ipca: "Brazil’s statistics office",
    ecb_mir: "European Central Bank", snb_rates: "Swiss National Bank", rbi_walr: "Reserve Bank of India", boc_rates: "Bank of Canada", boe_rates: "Bank of England",
    berlin_gaa: "Berlin valuation board", zurich_sales: "City of Zurich",
    geneva_ocstat: "Geneva statistics office", nhb_residex: "National Housing Bank",
    bfs_rents: "Swiss statistics office", uk_hpi_ftb: "HM Land Registry", uk_income_tax: "GOV.UK",
    uk_national_insurance: "GOV.UK", uk_stamp_duty: "GOV.UK", wales_ltt: "Welsh Government", scotland_lbtt: "Scottish Government", ons_pipr: "UK statistics office", india_income_tax: "India’s tax department", 
    census_acs_homes: "US Census Bureau", mhlw_openings: "Japan’s labour ministry", estat_bsws: "Japan’s labour ministry", census_hvs: "US Census Bureau", deutschlandatlas_rents: "Deutschlandatlas", nrw_boards: "North Rhine-Westphalia valuation boards", hamburg_board: "Hamburg valuation board", brandenburg_board: "Brandenburg valuation boards", luebeck_board: "Lübeck valuation board", mospi_plfs_cities: "India’s statistics office",
    bls_cps_earnings: "US Bureau of Labor Statistics", ons_ashe6: "UK statistics office", ons_ashe8: "UK statistics office", ba_entgelt: "German employment agency", bfs_lse: "Swiss statistics office", cbs_income: "Statistics Netherlands", scb_salary: "Statistics Sweden", ine_eaes: "Spain’s statistics office", fhfa_nmdb: "US Federal Housing Finance Agency", bcb_sgs: "Central Bank of Brazil", pboc_mpr: "People’s Bank of China", de_tax_law_2026: "German tax law", us_tax_2026: "US tax offices", estv_tax_calculator: "Swiss Federal Tax Administration", scottish_income_tax: "GOV.UK", uk_student_loans: "GOV.UK", ecb_deposit_rates: "European Central Bank", boe_deposit_rates: "Bank of England", snb_deposit_rates: "Swiss National Bank", rbi_deposit_rates: "Reserve Bank of India", fdic_national_rates: "US deposit insurer", bmf_fund_example: "German Finance Ministry", fca_projection_rate: "UK financial regulator", philadelphia_fed_spf: "Federal Reserve Bank of Philadelphia", estv_return_estimate: "Swiss Federal Tax Administration", epfo_interest_rate: "Indian government", india_stamp_duty: "Indian state registration offices", statat_vpi: "Statistics Austria", gus_cpi: "Statistics Poland", mospi_plfs: "India’s statistics office",
    mivau_valor_tasado: "Spain’s housing ministry", mivau_serpavi: "Spain’s housing ministry", es_tax_law_2026: "Spanish tax law", ecb_deposit_rates_es: "European Central Bank", esma_costs_perf_2025: "European securities regulator",
    ine_prt_sales: "Statistics Portugal", ine_prt_rents: "Statistics Portugal", pt_tax_law_2026: "Portuguese tax law", pt_cimt_2026: "Portuguese tax law", on_ltt: "Ontario Ministry of Finance", toronto_mltt: "City of Toronto", bc_ptt: "Government of British Columbia", montreal_mutation: "City of Montreal", ab_land_titles: "Government of Alberta", ecb_deposit_rates_prt: "European Central Bank",
    statcan_census_homes: "Statistics Canada", statcan_cmhc_rents: "Statistics Canada and Canada Mortgage and Housing Corporation", ca_tax_law_2026: "Canadian tax law", boc_deposit_rates: "Bank of Canada", ifp_fpcanada_pag: "Canadian financial-planning institutes",
    statistik_at_prices: "Statistics Austria", statistik_at_rents: "Statistics Austria", at_tax_law_2026: "Austrian tax law", ecb_deposit_rates_aut: "European Central Bank",
    nbp_barn: "National Bank of Poland", pl_tax_law_2026: "Polish tax law", ecb_deposit_rates_pol: "European Central Bank",
    scb_brf_prices: "Statistics Sweden", census_acs_rooms: "US Census Bureau", statcan_census_bedrooms: "Statistics Canada", cso_ber_floor_area: "Ireland’s statistics office", geo_dvf: "French property sales register", ehs_stock_profile: "UK housing ministry", cbs_stock_size: "Statistics Netherlands", scb_dwelling_rooms: "Statistics Sweden", se_tax_law_2026: "Swedish tax law", ecb_deposit_rates_swe: "European Central Bank", svensk_forsakring_prognos: "Swedish insurance and pensions agencies",
  },
  /**
   * The countries, in the forms sentences need. `name`: in a list, a row or a menu. `subject`: as who did something
   * ("the United States changed …"). `object`: after "for" ("for the United States"). `in`: with "in".
   */
  countries: {
    USA: { name: "United States", subject: "the United States", object: "the United States", in: "in the United States" },
    CAN: { name: "Canada", subject: "Canada", object: "Canada", in: "in Canada" },
    CHN: { name: "China", subject: "China", object: "China", in: "in China" },
    DEU: { name: "Germany", subject: "Germany", object: "Germany", in: "in Germany" },
    JPN: { name: "Japan", subject: "Japan", object: "Japan", in: "in Japan" },
    IND: { name: "India", subject: "India", object: "India", in: "in India" },
    GBR: { name: "United Kingdom", subject: "the United Kingdom", object: "the United Kingdom", in: "in the United Kingdom" },
    FRA: { name: "France", subject: "France", object: "France", in: "in France" },
    ITA: { name: "Italy", subject: "Italy", object: "Italy", in: "in Italy" },
    BRA: { name: "Brazil", subject: "Brazil", object: "Brazil", in: "in Brazil" },
    CHE: { name: "Switzerland", subject: "Switzerland", object: "Switzerland", in: "in Switzerland" },
    IRL: { name: "Ireland", subject: "Ireland", object: "Ireland", in: "in Ireland" },
    AUT: { name: "Austria", subject: "Austria", object: "Austria", in: "in Austria" },
    NLD: { name: "Netherlands", subject: "the Netherlands", object: "the Netherlands", in: "in the Netherlands" },
    ESP: { name: "Spain", subject: "Spain", object: "Spain", in: "in Spain" },
    PRT: { name: "Portugal", subject: "Portugal", object: "Portugal", in: "in Portugal" },
    SWE: { name: "Sweden", subject: "Sweden", object: "Sweden", in: "in Sweden" },
    POL: { name: "Poland", subject: "Poland", object: "Poland", in: "in Poland" },
  },
  /** Cities that have another name in some language (Munich / München). A city not listed keeps its name. */
  cities: {} as Record<string, string>,
  /** A month of one currency in a sentence: "1,221 euros". `n` is the number, `text` how it is written. */
  money: {
    USD: (n: number, text: string) => `${text} ${one(n) ? "dollar" : "dollars"}`,
    CAD: (n: number, text: string) => `${text} Canadian ${one(n) ? "dollar" : "dollars"}`,
    EUR: (n: number, text: string) => `${text} ${one(n) ? "euro" : "euros"}`,
    JPY: (_: number, text: string) => `${text} yen`,
    INR: (n: number, text: string) => `${text} ${one(n) ? "rupee" : "rupees"}`,
    GBP: (n: number, text: string) => `${text} ${one(n) ? "pound" : "pounds"}`,
    BRL: (n: number, text: string) => `${text} ${one(n) ? "real" : "reais"}`,
    CHF: (n: number, text: string) => `${text} ${one(n) ? "franc" : "francs"}`,
    CNY: (_: number, text: string) => `${text} yuan`,
    SEK: (n: number, text: string) => `${text} ${one(n) ? "krona" : "kronor"}`,
    PLN: (n: number, text: string) => `${text} ${one(n) ? "zloty" : "zlotys"}`,
  },
  /** The currencies on their own, many of them: "in dollars". */
  currencies: {
    USD: "dollars", CAD: "Canadian dollars", EUR: "euros", JPY: "yen", INR: "rupees", GBP: "pounds", BRL: "reais", CHF: "francs", CNY: "yuan", SEK: "kronor", PLN: "zlotys",
  },
  /** Words a reader may type beside an amount, besides the codes and signs: "2,500 francs". */
  moneyWords: ["francs", "franc", "euros", "euro", "pounds", "pound", "dollars", "dollar", "yen", "rupees", "rupee", "reais", "real", "kronor", "krona", "zlotys", "zloty", "złoty"],
  /** Units. `text` is the number as written; keep the non-breaking space (\u00a0) between number and unit. */
  units: {
    years: (n: number, text: string) => `${text}\u00a0${one(n) ? "year" : "years"}`,
    months: (n: number, text: string) => `${text}\u00a0${one(n) ? "month" : "months"}`,
    /** 57 months written as years and months. */
    yearsAndMonths: (years: string, months: string) => `${years} ${months}`,
    /** Millions of people, in a chart: "1.69 million". */
    million: (n: number, text: string) => (n ? `${text} million` : text),
    /** Very large amounts of money. */
    billion: (text: string) => `${text}\u00a0billion`,
    trillion: (text: string) => `${text}\u00a0trillion`,
    crore: (text: string) => `${text}\u00a0crore`,
    lakhCrore: (text: string) => `${text}\u00a0lakh\u00a0crore`,
    /** After a number on a narrow scale: as short as possible. */
    short: { thousand: "k", million: "m", billion: "b", trillion: "t", lakh: " lakh", crore: " crore", lakhCrore: " lakh crore" },
    squareMetres: (text: string) => `${text} m²`,
    squareFeet: (text: string) => `${text} sq ft`,
    miles: (text: string) => `${text} miles`,
    kilometres: (text: string) => `${text} km`,
  },
  /** A quarter or half a year of figures: "April to June 2026". The months are written by the computer. */
  /** Keep the year last. */
  period: { baseIs: (who: string, base: string) => `Where pay is set beside costs, for ${who} “2019” means ${base}.`, to: (month: string, year: string) => `to ${month} ${year}`, months: (from: string, to: string, year: string) => `${from}–${to} ${year}`, sameMonths: (now: string, then: string) => `Where a figure is for ${now}, “2019” means ${then}: a month in between was never collected.`, range: (from: string, to: string, year: string) => `${from} to ${to} ${year}`, yearTo: (month: string, year: string) => `year to ${month} ${year}`, named: (label: string, kind: "year" | "month" | "months" | "quarters") => (kind === "quarters" ? `the ${label}` : `${label}`), when: (label: string, kind: "year" | "month" | "months" | "quarters") => kind === "quarters" ? `in the ${label}` : `in ${label}` },
  /**
   * The one line under each title on Pay, Renting and Buying: who, unit and baseline. At most 35 words.
   * `ownMoney` ends the first three.
   */
  setup: {
    ownMoney: "Amounts are per month, in each country’s own currency.",
    pay: (pay: string, from: number) => `An example: ${pay} a month before tax in ${from}, all spent on living, then the average raise. Money left: newest figures, each dated. Amounts are per month, in each country’s own currency.`,
    rent: (rent: string, pay: string, from: number) => `Our example starts every country the same in ${from}: rent of ${rent} out of ${pay} pay before tax. Shares use the newest figures. Amounts are per month, in each country’s own currency.`,
    buy: (years: string, share: string, from: number) => `Our example starts every country the same in ${from}: a home worth ${years} years of pay, and a new 30-year loan taking ${share} of pay. Amounts are per month, in each country’s own currency.`,
    own: (pay: string, from: number, last: string) => `Type your own pay. The grey figures are an example: ${pay} a month in ${from}, and the average raise up to the newest official figure, which covers ${last}.`,
  },

  /** The page "Getting a job". */
  job: {
    estimated: "estimate",
    fifteen: "15-year-olds are counted as not looking: the survey asks about work only from age 16.",
    /** The three tabs, in one row that scrolls on a phone. */
    tabs: { hunting: "Looking for work", openings: "Open jobs", yourCountry: "Jobs in your country" },
    /** Above the first headline of the home page: what the site answers. */
    opening: (year: string, countries: string) => `Is starting adult life harder than in ${year}? ${countries} countries, official figures.`,
    /** The four views of the first chart. `label` names it in a list; `more` and `line` finish two sentences below. */
    rates: {
      jobless_per_1000: { label: "Looking for work", more: "young people are looking for work", line: "had no job and were looking for one" },
      jobless_per_1000_25_34: { label: "Looking for work", more: "people aged 25–34 are looking for work", line: "had no job and were looking for one" },
      long_jobless_per_1000: { label: "Looking for a year or more", more: "young people have been looking for a year or more", line: "had been looking for work for a year or more" },
      neet_per_1000: { label: "Not in work or study", more: "young people are not in work or study", line: "were not in work, school or training" },
    },
    /** The title of the chart. At most 19 words. */
    rateHeading: (worse: string, total: string, more: string) => `In ${worse} of ${total} countries, more ${more} than in 2019`,
    /** The line under it. `age` is "15–24" or "25–34"; `students` says that students are counted. */
    rateLine: (p: { per: string; age: string; line: string; students: boolean }) =>
      `Out of every ${p.per} people aged ${p.age}, how many ${p.line}, newest figures against 2019, each with its date.${p.students ? " Students included." : ""}`,
    show: "Show",
    showOption: (label: string, age: string) => `${label}, aged ${age}`,
    /** Read out for a bar. */
    bar: (name: string, was: string, now: string, when: string) => `Bar for ${name}: ${was} in 2019, ${now} ${when}`,
    /** Why a country is not counted like the others. A short line in its row. */
    why: {
      CHN: "UN labour office estimate, not a survey",
      JPN: "Counts only people and jobs signed up at public job centres.",
      FRA: "Defines an open job in its own way, says the EU’s statistics office.",
    },
    whyNote: (name: string, why: string) => `${name}: ${why}`,
    surveyChanged: (names: string) => `Part of the change may come from a new survey method: ${names}`,
    surveyChangedHere: (inCountry: string) => `${capital(inCountry)}, part of the change may come from a new survey method.`,
    estimate: (total: number) => ({ mine: `Your country: an estimate, not counted in the ${total}`, group: `An estimate, not counted in the ${total}` }),
    otherWay: (total: number) => ({ mine: `Your country: counted another way, not counted in the ${total}`, group: `Counted another way, not counted in the ${total}` }),
    aboutHunting: "About this chart: looking for work",
    openingsHeading: (rose: string, total: string, all: boolean) => `More people compete for each open job than in 2019 in ${all ? "all" : `${rose} of`} ${total} countries we can compare`,
    /** Spain and Portugal: their official vacancy surveys list few open jobs, so many people per job. */
    fewVacancies: "Official survey lists few vacancies",
    openingsLine: (_ten: string) => `How many people of any age were looking for work for each open job (vacancies are not split by age), newest figures against 2019, each dated.`,
    aboutOpenings: "About this chart: open jobs",

    /** The tab "Jobs in your country". */
    newSurvey: (p: { country: string; when: string; value: string; per: string; ages: string }) => `${p.country}, new survey: ${p.value} in ${p.per} aged ${p.ages} ${p.when}. Not comparable with 2019.`,
    noCountHeading: (country: string) => `We have no count for ${country} that we can compare`,
    noCountEstimate: (name: string) => `${name} publishes no survey counted this way. The UN labour office’s estimate is under “Looking for work”.`,
    noCountOther: "Other countries are shown under “Looking for work”.",
    goHunting: "Go to Looking for work",
    aboutCountry: "About this chart: your country",
    compareWith: "Compare 2019 with",
    howMany: (inCountry: string, when: string) => `How many young people were looking for work ${inCountry} ${when}?`,
    asMany: (inCountry: string, when: string, ages: string) => `${capital(inCountry)}, about as many people aged ${ages} were looking for work ${when} as in 2019`,
    /** `year` is null for the newest year, which needs no naming. */
    gap: (p: { inCountry: string; gap: string; up: boolean; when: string | null; ages: string }) =>
      `${capital(p.inCountry)}, ${p.gap} ${p.up ? "more" : "fewer"} people aged ${p.ages} were looking for work${p.when === null ? "" : ` ${p.when}`} than in 2019`,
    countryLine: (when: string) => `Entry-age (15–24) and early-career (25–34) head counts of people looking for work, ${when} against 2019.`,
    aged: (ages: string) => `Aged ${ages}`,
    ofAged: (now: string, was: string, per: string, ages: string) => `${now} per ${per} aged ${ages} · was ${was} in 2019`,
    agedNoFigure: (ages: string) => `Aged ${ages}: no figure we can compare.`,
    bothAges: (ages: string) => `Both ages, ${ages}`,
    indiaNote: "India’s survey misses some people, so real head counts are probably higher",
    openElsewhere: (inCountry: string) => `Open jobs ${inCountry} are counted another way: see “Open jobs”`,
    openMissing: (inCountry: string) => `No figure we can compare: open jobs ${inCountry}`,
    aboutYoung: "About this chart: young people looking for work",
    perOpenings: (now: string, was: string, _ten: string) => `${now} people looking for work for each open job, ${was} in 2019`,
    openingsCountryLine: (when: string) => `People of any age who were looking for work, and open jobs (not split by age), ${when} against 2019.`,
    everyone: "People looking, any age",
    openJobs: "Open jobs",
    aboutPeopleJobs: "About this chart: people and open jobs",
  },

  /** The page "Getting paid". */
  paid: {
    /** Beside whose pay a row counts. */
    urbanOnly: "urban areas only",
    provisional: "provisional",
    provisionalNote: "The pay figure is provisional.",
    shownTo: (year: number) => `shown to ${year}`,
    /** Six tabs, in one row that scrolls on a phone. */
    tabs: { pay: "Pay", inflation: "Prices", renting: "Rent", buying: "Home price & loan", canIBuy: "Can I afford it?", myPay: "Type your own pay" },
    /** Under Pay: "Full-time job" etc. `ours` whose pay our figure counts; `short` beside a country in a row. */
    ours: { china: "State, foreign and shareholder firms", young: "Workers aged 25–34", younger: "Workers aged 22–29", all: "All ages, full-time job" },
    short: { china: "State, foreign and shareholder firms", young: "Ages 25–34", younger: "Ages 22–29", all: "All ages" },
    /** The same groups, and a second count of pay, written after "Pay: …" or "pay of …": no capital needed. */
    afterColon: (who: string) => lowerFirst(who),
    otherYears: "Other years",
    amountsIn: (currency: string) => `Amounts in ${currency}`,
    keptUpWithPrices: "pay kept up with prices",
    payAfterPrices: (up: boolean, size: string) => `pay ${up ? "up" : "down"} ${size} after prices`,
    /** Before an amount under a country's name: "Pay 1,256". */
    earns: "Pay",
    /** After a change of a percentage: "↓ 3 pts". Short for percentage points. */
    points: (text: string, one: boolean) => `${text} ${one ? "pt" : "pts"}`,
    /** The same with the word in full, for a chart's rows, and what it means, for its key. */
    pointsLong: (text: string, one: boolean) => `${text}\u00a0${one ? "point" : "points"}`,
    pointsNote: "A change in points means percentage points",
    /** A second count of other years: another survey, named first. */
    otherSurvey: (who: string) => `Another survey (${lowerFirst(who)})`,
    /** After a change in years of pay: "↓ 0.3 yrs". */
    shortYears: (text: string, one: boolean) => `${text} ${one ? "yr" : "yrs"}`,
    bar: (name: string, who: string | undefined, result: string) => `Bar for ${name}${who ? `, ${who}` : ""}: ${result}`,
    nothingLeft: "nothing left",
    justCovered: (pay: string) => `${pay} just covered the bills`,
    hourlyIndex: "The pay figure is an official index of pay per hour worked, so the example keeps the same hours as in 2019.",
    left: (sum: string) => `${sum} left`,
    short_: (sum: string) => `${sum} short`,
    /** Group titles inside the three charts. */
    group: {
      broke: (next: number, last: number) => `Survey changed in ${next}: shown to ${last}, not counted`,
      yourCountryBroke: (next: number, last: number) => `Your country: survey changed in ${next}, shown to ${last}, not counted`,
      priceOnly: "No 2019 loan rate, so price only",
      noRate: "No open loan rate, so price only",
      yourCountryPriceOnly: "Your country: no 2019 loan rate, so price only",
      yourCountryNoRate: "Your country: no open loan rate, so price only",
      yourCountryPriceOnlyUrban: "Your country: no 2019 loan rate, so only the urban price",
      yourCountryNoRateUrban: "Your country: no open loan rate, so only the urban price",
      secondSays: "Second pay count: about the same",
      even: "About even, within 1%",
      same: "About the same as in 2019",
      split: "Two official pay figures differ",
      yourCountrySplit: "Your country: two official pay figures differ",
    },
    whoseNote: (young: string, younger: string) => `Pay is for ages 25–34 in ${young}${younger && `, ages 22–29 in ${younger}`}, all ages elsewhere.`,
    /** The three charts. `columns` head the columns: short. `costShort` stands before a figure on a phone, one word. */
    pay: {
      heading: (p: { up: string; down: string; unclear: string; total: string; apart: boolean; year: number; upCount: number; downCount: number }) =>
        `Pay beat living costs in ${p.up} of ${p.apart ? "the " : ""}${p.total} countries${p.apart ? " we can compare" : ""}, fell behind in ${p.down}; ${p.unclear} are unclear`,
      up: "Pay beat living costs", down: "Pay fell behind",
      otherUp: "Other countries: pay beat living costs", otherDown: "Other countries: pay fell behind", otherSame: "Other countries: about even, within 1%",
      urban: "Urban areas only, so not counted", yourCountryUrban: "Your country: urban areas only, so not counted",
      /** The key above the bars: orange is money short, blue is money left over. */
      left: "Short each month", right: "Left over each month",
      costShort: "Costs",
      footTitle: "Pay and living costs",
    },
    rent: {
      /** Leads with the side that has more countries (`downFirst`). */
      heading: (p: { up: string; down: string; unclear: string; total: string; apart: boolean; year: number; upCount: number; downCount: number }) =>
        p.downCount > p.upCount
          ? `Rent takes less of pay than in ${p.year} in ${p.down} of ${p.apart ? "the " : ""}${p.total} countries${p.apart ? " we can compare" : ""}, and more in ${p.up}`
          : `Rent takes more of pay than in ${p.year} in ${p.up} of ${p.apart ? "the " : ""}${p.total} countries${p.apart ? " we can compare" : ""}, and less in ${p.down}`,
      up: "Rent takes a bigger share of pay", down: "Rent takes a smaller share of pay",
      otherUp: "Other countries: rent takes a bigger share of pay", otherDown: "Other countries: rent takes a smaller share of pay", otherSame: "Other countries: about the same as in 2019",
      urban: "Rent in urban areas only, so not counted", yourCountryUrban: "Your country: rent in urban areas only, so not counted",
      costShort: "Rent",
      footTitle: "Pay and rent",
    },
    buy: {
      heading: (p: { up: string; down: string; unclear: string; total: string; apart: boolean; year: number; upCount: number; downCount: number }) =>
        `A new home loan takes more of pay than in ${p.year} in ${p.up} of ${p.apart ? "the " : ""}${p.total} countries${p.apart ? " we can compare" : ""}`,
      up: "A new home loan takes more of pay", down: "A new home loan takes less of pay",
      otherUp: "Other countries: a new home loan takes more of pay", otherDown: "Other countries: a new home loan takes less of pay", otherSame: "Other countries: about the same as in 2019",
      /** Beside each row: the price against a year's pay, the hurdle of the deposit. `years` is a number. */
      price: (years: string) => `Price: ${years} years of pay`,
      priceWas: (years: string, year: number) => `Was ${years} in ${year}`,
      urban: "Not counted: home prices cover cities only", yourCountryUrban: "Your country: not counted, home prices cover cities only",
      costShort: "Loan\u00a0payment",
      footTitle: "Pay and home prices",
    },
    /** A row's result on Buying: "4.8 years". */
    yearsOfPay: (text: string) => `${text} years`,
    rentNote: "Rent is for all tenants; new leases often cost more",
    noRentFigure: (names: string) => `No rent figure: ${names}`,
    /** A very large percentage in words: "1.2 million%". */
    percentWords: (text: string) => `${text}%`,
  },

  /** The tab "Inflation". */
  inflation: {
    viewsLabel: "What to show",
    /** The two halves of the switch: about 26 characters each. */
    views: { costs: "What it did to your costs", countries: "What it counts" },
    next: "What inflation counts",
    start: "Start",
    thatYear: " that year",
    up: (size: string) => `up ${size}`,
    down: (size: string) => `down ${size}`,
    bar: (when: string, cost: string, base: string, from: number) => `Bar: ${cost} ${when}, against ${base} in ${from}`,
    costsHeading: (p: { inCountry: string; base: string; from: number; cost: string; when: string }) =>
      `${capital(p.inCountry)}, what cost ${p.base} in ${p.from} cost ${p.cost} ${p.when}`,
    countsHeading: (inCountry: string, rentUrbanOnly: boolean, homeStated: boolean) =>
      homeStated
        ? `${capital(inCountry)}, inflation counts ${rentUrbanOnly ? "rent in urban areas only, and" : "your rent but"} not the price of a home`
        : `${capital(inCountry)}, inflation counts your rent; we found no official word on home prices`,
    /** `base` is "1,000 euros". */
    costsLine: (base: string, from: number, homeStated: boolean) => `A typical household’s shopping and bills, ${base} a month in ${from}, at each later year’s prices.${homeStated ? " Buying a home is not included." : ""}`,
    countsLine: "Inflation is the price rise of what a typical household buys. If you buy other things, your costs rise differently.",
    fromYear: "From year",
    toYear: "To year",
    heads: { costs: "Your costs", counted: "Counted?", means: "What that means for you" },
    counted: { yes: "Counted", part: "Partly", no: "Not counted", unknown: "Not stated" },
    daily: { label: "Food, energy, transport, going out", means: "The everyday bills and shopping of a typical household." },
    /** The same five questions for every country, with what each answer means for the reader. */
    questions: {
      rent: { label: "Your rent", yes: "What tenants pay on average. A new lease can cost more.", part: "Urban areas only. Village rents are not in it.", no: "" },
      own: { label: "Living in a home you own", yes: "Counted as the rent the home would fetch, not as loan payments.", part: "Urban areas only, as the rent the home would fetch.", no: "What it costs you does not move this figure." },
      health: { label: "Health insurance", yes: "", part: "", no: "" },
      loan: { label: "Interest on a home loan", yes: "When loan rates rise, this figure rises too.", part: "", no: "When loan rates rise, this figure does not show it." },
      buy: { label: "The price of a home", yes: "", part: "", no: "Home prices can jump without moving this figure." },
    },
    ownerCosts: "Counted at its real cost: loan interest, tax and repairs.",
    ownAustria: "Some owners’ costs are in. The rent the home would fetch is not.",
    ownIreland: "Counted through the interest on home loans.",
    ownChina: "A cost for it is in. We found no page that says how.",
    notStated: "We found no official page that says so either way.",
    everywhere: "Income tax and savings are left out everywhere",
    alsoLeaves: (country: string, who: string) => `${capital(country)} also leaves out ${lowerFirst(who)}`,
    /** Who the figure does not cover. Keys are the data's words. */
    people: { "Rural areas": "People in rural areas", "People who live alone": "People who live alone", "Housing in villages": "Housing in villages" },
    footCosts: "Living costs",
    footCounts: "What inflation counts",
  },

  /** The tab "My pay". */
  myPay: {
    heading: "Did your pay keep up with the cost of living?",
    compareTitle: "Your pay and living costs",
    compareScope: (pay: string, from: number) => `Type your pay · Grey: our example, starting from ${pay} a month in ${from}`,
    splitNote: "Grey: the two official pay counts differ",
    field: (period: string, currency: string) => `Monthly pay ${period}, before tax\u00a0(${currency})`,
    fieldNow: (currency: string) => `Monthly pay now, before tax\u00a0(${currency})`,
    /** The slider under the two amounts, read out only. */
    slide: (when: string) => `Slide to change your pay ${when}`,
    compare: (period: string) => `Compare ${period}\u00a0with`,
    wrong: (like: string) => `Type a full amount above 0, like ${like}`,
    /** The verdict. It may start with `example`, so it begins in lower case; the page capitalises it. */
    example: (text: string) => `Example: ${text}`,
    justAbout: (sum: string, spare: boolean) => `just about, with ${sum} a month ${spare ? "to spare" : "missing"}`,
    exactly: "yes, exactly",
    spare: (sum: string) => `yes, with ${sum} a month to spare`,
    missing: (sum: string) => `no, ${sum} a month short`,
    twoAnswers: (example: boolean) => `${example ? "Example: two" : "Two"} official pay figures, two answers`,
    inOtherYears: (bought: string) => `in other years, ${bought}`,
    paidWho: (sum: string, cost: string, who: string) => `Pay *${sum}*, costs *${cost}*: ${lowerFirst(who)}`,
    neededBoth: (then: string, from: number) => `Costs are what ${then} a month paid for in ${from}, at each answer’s prices.`,
    typeBoth: (year: number) => `Type your pay in ${year} too`,
    check: "Check the amount marked above",
    needed: (then: string, from: number, needed: string, when: string) => `What ${then} a month paid for in ${from} cost *${needed}* a month ${when}.`,
    steepInflationEven: (pct: string) => `Prices jumped ${pct}: even keeping up leaves almost no real gain — any smaller raise falls behind.`,
    steepInflationBehind: (pct: string) => `Prices jumped ${pct} and this pay fell behind.`,
    reached: (now: string) => `With the average raise, pay reached *${now}*.`,
    earned: (now: string) => `You earned *${now}*.`,
    /**
     * The title over the bars. `costs` and each `size` come without a sign; `down` says they fell.
     * `second` is absent when there is one pay figure; `otherYears` when the second count is of other years.
     * `whose`: "example" the made-up pay, "pay" two official counts, "yours" the reader's own.
     */
    finding: (p: {
      inCountry: string; costsDown: boolean; costs: string; from: number;
      whose: "example" | "pay" | "yours";
      /** `flat`: not a percent up or down. */
      pay: { down: boolean; size: string; flat?: boolean } | null;
      /** `costs`: given where the second count's own living costs print differently, over its own period. */
      second: { down: boolean; size: string; equal: boolean; costs: { down: boolean; size: string } | null } | null;
      otherYears: string | null;
      apart: boolean;
    }) => {
      const { pay, second } = p;
      const who = p.whose === "pay" ? "pay" : p.whose === "example" ? "the example pay" : "your pay";
      /** A rise or fall that goes the same way as the one before it needs no verb of its own. */
      const after = (x: { down: boolean; size: string }, before: boolean) => (x.down === before ? x.size : moved(x.down, x.size));
      // Two counts over two periods: each pay stands with its own living costs.
      if (pay && second?.costs) {
        const other = pay.down === second.down && p.costsDown === second.costs.down
          ? `${second.size} against ${second.costs.size}` : `pay ${moved(second.down, second.size)} against costs that ${moved(second.costs.down, second.costs.size)}`;
        return `${capital(p.inCountry)}, pay ${moved(pay.down, pay.size)} while living costs ${moved(p.costsDown, p.costs)}, or ${other} by the other count, since ${p.from}`;
      }
      let said = "";
      if (pay) {
        if (p.otherYears) said = ` and pay of ${p.otherYears} ${moved(pay.down, pay.size)}`;
        else if (!second) said = ` and ${who} ${pay.flat ? "did not change" : p.whose === "yours" ? moved(pay.down, pay.size) : after(pay, p.costsDown)}`;
        else if (second.equal) said = ` and pay ${after(pay, p.costsDown)} ${p.apart ? "by both counts, over different dates" : "by both official counts"}`;
        else said = ` and pay ${after(pay, p.costsDown)} or ${after(second, pay.down)}, by two official counts`;
      }
      return `${capital(p.inCountry)}, living costs ${moved(p.costsDown, p.costs)}${said}, since ${p.from}`;
    },
    since: (from: number) => `Change since ${from}, in percent.`,
    /** What the colours of the bars say, after the line above. */
    colours: (p: { more: boolean; less: boolean; split: boolean; same: boolean; whose: "example" | "pay" | "yours" }) => {
      const who = p.whose === "pay" ? "pay" : p.whose === "example" ? "the example pay" : "your pay";
      return [
        `Black: ${who}`,
        [...(p.more ? [`Orange rose more than ${who}`] : []), ...(p.less ? [p.more ? "blue rose less" : `Blue rose less than ${who}`] : [])].join(", "),
        p.split && p.same ? `Grey: ${EITHER}` : p.split ? "Grey: two official pay figures differ" : p.same ? "Grey: about the same" : "",
      ].filter(Boolean).join(". ");
    },
    /** The names of the bars. Up to about 25 characters stay on one line. */
    bars: {
      /** The second count of this name is a raise before prices here, so it is named by whom it counts. */
      afterPrices: "Pay after prices, all ages", allAges: "Pay: all ages",
      pay: (who: string) => `Pay: ${who}`,
      example: "Example pay", average: "Average pay", yours: "Your pay",
      costs: "Living costs", rent: "Rent alone", rentUrban: "Rent, urban areas only", homes: "Home prices", homesUrban: "Home prices, urban areas only",
      payment: "New home loan payment", paymentUrban: "Loan payment, urban areas only",
    },
    /** Under the second pay count, where its living costs are not the ones the costs row shows. `change` is "up 27%". */
    costsThen: (change: string) => `living costs then ${change}`,
    /** A bar whose figures end in the compare year or before it: there is nothing to set against that year. */
    noNewer: (year: number) => `No figure newer than ${year}`,
    fell: (size: string) => `fell ${size}`,
    up: (size: string) => `up ${size}`,
    bar: (label: string, change: string) => `Bar for ${label}: ${change}`,
    footAverage: (who: string) => `Average pay: ${lowerFirst(who)}`,
    footYours: "Your pay is as you typed it, before tax",
    footTitle: "My pay",
  },

  /** The tab "Can I buy?". */
  buy: {
    heading: "Can you buy this home?",
    /** The home a city's price stands for. `whole` says it is a whole home, not a size we picked. */
    home: { eur_per_sqm: "75 m² flat", jpy_per_sqm: "60 m² flat", chf_per_sqm: "75 m² flat", pln_per_sqm: "75 m² flat", inr_per_sqft_carpet: "600 sq ft flat", usd_typical_home: "typical home", gbp_first_home: "typical first home", eur_first_home: "typical first home", eur_average_home: "average home", own_typed: "home", cad_median_home: "typical home", sek_typical_home: "typical flat" },
    /** A size of home where the source counts every dwelling sold, not only flats (Italy). */
    soldHome: "75 m² home",
    costsAbout: (home: string, city: string, price: string, period: string) => `${capital(an(home))} in ${city} costs about ${price} (${period}).`,
    aroundAbout: (home: string, city: string, price: string, period: string) => `${capital(an(home))} in and around ${city} costs about ${price} (${period}).`,
    /** US and Canadian prices are what owners say, city with suburbs: never "costs". */
    ownersSay: (city: string, price: string, period: string) => `Owners around ${city} value a typical home at about ${price} (${period}).`,
    /** Spanish prices are bank/official appraisals, not deed sale prices. */
    appraisedSay: (home: string, city: string, price: string, period: string) => `Appraisers valued a ${home} in ${city} at about ${price} (${period}).`,
    /** Indian prices are lenders' valuations, never sale prices. */
    lendersSay: (home: string, city: string, price: string, period: string) => `Lenders valued a ${home} in ${city}, inside the walls, at about ${price} (${period}).`,
    homeOf: (price: string, city: string, size: string | null) => `A home of ${price} in ${city}${size ? `, about ${size}` : ""}.`,
    homeIn: (city: string) => `A home in ${city}.`,
    /** `whose` says whose pay the grey figure is: one of the three `whose…` below. */
    greyBoth: (whose: string) => `The grey figures are an example: ${whose}, and a year’s take-home saved.`,
    greySavings: "The grey savings figure is an example: a year of take-home pay.",
    greyPay: (whose: string) => `The grey pay figure is an example: ${whose}.`,
    whoseCity: (p: { city: string; year: string; usa: boolean }) => `full-time pay ${p.usa ? "around" : "in"} ${p.city}, all ages (${p.year})`,
    /** `from` is null where the figure is for everyone up to an age. */
    whoseNation: (p: { where: string; from: string | null; to: string; year: string }) => `full-time pay ${p.where}, ${p.from ? `ages ${p.from}–${p.to}` : `ages up to ${p.to}`} (${p.year})`,
    whoseNationAnyHours: (p: { where: string; from: string; to: string; year: string }) => `average pay ${p.where}, ages ${p.from}–${p.to}, part-time and part-year work counted (${p.year})`,
    whoseNationAll: (p: { where: string; year: string }) => `average full-time pay ${p.where}, all ages (${p.year})`,
    whoseIndia: (year: string) => `average salaried pay in big cities, all ages (${year})`,
    whoseAll: (p: { where: string; year: string }) => `average full-time pay ${p.where}, all ages (${p.year})`,
    /** The one-tap choice of where a US or UK pay starts: two short buttons. */
    payStart: "Example pay",
    startCity: (city: string, year: string) => `${city}, all ages, ${year}`,
    startYoung: (p: { nation: string; ages: string; year: string }) => `${p.nation}, ages ${p.ages}, ${p.year}`,
    shortNation: { GBR: "UK", USA: "US" },
    /** Where a city has no official price. */
    noPriceYet: (city: string) => `We have no official home price for ${city}, so type one.`,
    pendingPrices: (_source: string, city: string) => `Official city prices not cleared yet · Type a price for ${city}`,
    pendingDetail: (source: string) => `Official city home prices from ${source} await publisher permission before reproduction.`,
    typeHere: "Type a price",
    typePrice: "Type the home’s price",
    typeRate: "Type your loan rate",
    ownRate: "Loan rate a year",
    noRate: (country: string) => `No official average rate for new home loans in ${country} may be shown here, so type the rate your bank offers.`,
    reach: (most: string, city: string) => `Today this pay and these savings allow a home of up to about ${most} in ${city}.`,
    reachNone: "No home fits yet: the deposit and fees have to come from savings.",
    clearPrice: "Clear",
    noCity: (country: { name: string; object: string }, city: string) => `No open city prices for ${country.object} · Showing ${city}`,
    cityCoverage: (priced: string, total: string) => `City prices in ${priced} of ${total} countries`,
    seeHomePrices: (total: string) => `See all ${total}`,
    country: "Country",
    city: "City",
    /** The labels of the boxes: one line on a phone's half is about 20 characters; two lines are fine. */
    field: {
      price: "Home price", pay: "Monthly pay before tax", savings: "Savings", monthly: "You save each month", rent: "Your rent a month",
      second: "Second person’s monthly pay before tax", debts: "Other loans you repay each month", net: "Monthly pay after tax", running: "Cost of the home each month",
    },
    isYear: (month: string) => `Is this a year? = ${month} a month`,
    payBasis: { label: "Your pay is", gross: "Before tax", net: "After tax" },
    beforeTaxIs: (money: string) => `≈ ${money} a month before tax`,
    homeSize: {
      ownerHomes: (rooms: string | null, bedrooms: string, year: string) => `Owners’ homes here typically have ${rooms ? `${rooms} rooms (kitchen counted), ` : ""}${bedrooms} bedrooms · ${year}`,
      certifiedHomes: (size: string, place: string, year: string, flats: string | null) => `All energy-rated homes in ${place} average ${size}${flats ? ` (flats: ${flats})` : ""}, not only those first-time buyers bought · ${year}`,
      soldMean: (size: string, year: string) => `Homes sold here in ${year} averaged ${size}; the price is for a home that size`,
      soldMedian: (size: string, rooms: string | null, year: string) => `Half the flats sold here in ${year} were under ${size}${rooms ? `, typically with ${rooms} rooms besides the kitchen` : ""}; the price is for ${size}`,
      ownerHomesEngland: (size: string, year: string) => `Owners’ homes in England average ${size}, all owners; no official figure for first-time buyers · ${year}`,
      allHomes: (size: string, place: string, year: string) => `A typical home in ${place} is ${size}, counting all homes, not only those sold · ${year}`,
      flats: (rooms: string, place: string, year: string) => `A typical flat in ${place} has ${rooms} rooms and a kitchen · ${year}`,
      noneExample: (size: string) => `We found no official size for homes sold here; we use ${size} as an example`,
      none: "We found no official size for homes sold here",
    },
    writeLike: (like: string) => `Write it in full, like ${like}`,
    rateLike: (like: string) => `Type a yearly rate under 30%, like ${like}`,
    more: "Change monthly saving, second income, debts or loan",
    rate: "Loan rate",
    rateNow: (rate: string) => `Loan rate *${rate}* a year`,
    startFrom: "Start from",
    average: (period: string) => `${period} average`,
    mark: (label: string, rate: string) => `${label} ${rate}`,
    backTo: (label: string, rate: string) => `Back to the ${label}, ${rate}`,
    loanYears: "Years to repay the loan",
    yearsOption: (n: number, text: string) => `${text} ${one(n) ? "year" : "years"}`,
    repayShare: "Part of the loan you pay back in year one",
    studentLoan: "Student loan",
    noStudentLoan: "None",
    planOption: (name: string, rate: string, over: string) => `${name}: ${rate} of pay above ${over} a year`,
    planNote: "Taken from your own pay, not a second person’s.",
    checkFigure: "Check the figure marked above.",
    targetHome: (home: string, city: string) => `${/^(typical|average)\b/i.test(home) ? capital(home) : `Typical ${home}`} in ${city}`,
    /** The label on the share ticket: today's answer, not a comparison with 2019. */
    ticketVerdict: { better: "Within reach", worse: "Out of reach", same: "A tight fit" },
    customHome: (city: string) => `Your target home in ${city}`,
    resetPrice: "Use typical",
    adjust: (label: string) => `Adjust ${lowerFirst(label)}`,
    share: "Share ticket",
    shared: "Saved",
    flipsBlue: (city: string, price: string) => `Fits in ${city} (${price})`,
    loanFitsCity: (city: string, price: string) => `Loan fits in ${city} (${price})`,
    trendSplit: {
      easierNational: (city: string) => `National prices eased since 2019; ${city} still misses bank rules.`,
      harderNational: (city: string) => `National prices outpaced pay since 2019; ${city} still fits.`,
    },
    /** The three numbers under the verdict: a label, the figure, one short line. */
    loanLabel: { none: "Loan", gbp: "Loan needed", usd: "Loan, tax and insurance a month", other: "Loan payment a month" },
    noLoan: "No loan needed",
    savingsCover: "your savings cover it",
    swissTest: (counted: string, limit: string) => `the bank tests a higher rate, ${counted} a month; it usually stops at ${limit}`,
    canTest: (counted: string, limit: string) => `the bank tests a higher rate, ${counted} a month; it usually stops at ${limit}`,
    stopAt: (limit: string) => `banks usually allow repayments up to ${limit} a month`,
    stopAtLoan: (limit: string) => `banks usually lend up to ${limit}`,
    cashNeeded: "Cash needed",
    cashStill: "Cash you still need",
    youHave: (p: { savings: string; need: string | null; wait: string | null }) =>
      `you have ${p.savings}${p.need ? ` of the ${p.need} for deposit, taxes and fees` : ""}${p.wait ? `; ${p.wait} to go` : ""}`,
    shortMonth: "Short each month",
    leftMonth: "Left to live on, a month",
    costWords: { loan: "loan", tax: "tax", insurance: "insurance", upkeep: "upkeep", debts: "other loans" },
    afterCosts: (p: { short: boolean; list: string; uk: boolean }) =>
      `${p.short ? "take-home pay does not cover" : "after"} ${p.list}${p.uk ? ", before council tax" : ", once you own it"}`,
    afterStudentLoan: (plan: string) => `; the ${plan} student loan comes out of pay first`,
    /** India's state fees, inside the line under "cash". */
    stampIn: (costs: string, estimate: boolean) => `; this counts ${costs} state stamp duty and registration${estimate ? ", an estimate" : ""}`,
    lookAt: "What to look at",
    /** The three views under the answer: about 15 characters each on a phone. */
    views: { rent: "Buy or rent?", time: "Over time", near: "Cheaper cities" },
    /** The sentences of the answer. `pay` says whose pay: India's example is salaried big-city pay. */
    verdict: {
      tooBig: (p: { example: boolean; salaried: boolean; short: string | null }) => {
        const pay = p.example ? (p.salaried ? "average salaried pay" : "average pay") : "this pay";
        if (!p.short) return `No. The loan is too big for ${pay}.`;
        return p.example ? `No. The loan is too big for ${pay}, and ${p.short} in cash is missing.` : `No. The loan is too big for this pay, and you are ${p.short} short in cash.`;
      },
      noLoanNoUpkeep: (p: { example: boolean; salaried: boolean }) => `Yes, without a loan, but ${p.example ? (p.salaried ? "average salaried pay" : "average pay") : "this pay"} does not cover the upkeep.`,
      noLoan: (example: boolean) => (example ? "Yes. A year’s savings cover it without a loan." : "Yes. Your savings cover it without a loan."),
      tooDear: (example: boolean) => `No. It would cost more a month than ${example ? "average take-home pay" : "you take home"}.`,
      stretch: (p: { example: boolean; salaried: boolean; short: string | null }) => {
        const pay = p.salaried ? "average salaried pay" : "average pay";
        if (p.example) return p.short ? `A stretch on ${pay}, even after saving the missing ${p.short}.` : `Possible on ${pay} and a year’s savings, but a stretch.`;
        return p.short ? `A stretch, even once you save the missing ${p.short}.` : "Possible, but a stretch.";
      },
      notYet: (p: { example: boolean; salaried: boolean; short: string }) =>
        p.example ? `Not yet. ${p.salaried ? "Average salaried pay" : "Average pay"} is enough, but ${p.short} in cash is missing.` : `Not yet. You are ${p.short} short in cash.`,
      yes: (p: { example: boolean; salaried: boolean }) => (p.example ? `Yes, on ${p.salaried ? "average salaried pay" : "average pay"} and a year’s savings.` : "Yes, on this pay and these savings."),
    },
    /** The view "Buy or rent?". */
    typeRent: "Type a rent to compare buying with renting",
    averageRent: (own: string, rent: string) => `This home costs ${own} a month to buy; a two-bedroom home rents for ${rent}`,
    /** The Dutch and Irish rent: a city's average, the same whatever the price. */
    cityAverageRent: (own: string, rent: string, city: string, renters: boolean) =>
      renters ? `This home costs ${own} a month to buy; renting households in ${city} pay ${rent} a month, the middle figure` : `This home costs ${own} a month to buy; a new tenancy in ${city} rents for ${rent} a month on average`,
    sameRent: "Renting costs the same each month as buying",
    rentDiff: (diff: string, less: boolean) => `Renting costs ${diff} a month ${less ? "less" : "more"} than buying`,
    rentLine: (p: {
      city: string; currency: string; loan: boolean; usa: boolean;
      against: "yours" | "average" | "asking_same_size" | "three_bed_bills" | "three_rooms" | "all_leases" | "new_leases" | "two_bed_cma" | "net_stock" | "renters_pay" | "new_tenancies";
      scaled: boolean;
      /** When the city's rent was counted. */
      period: string;
    }) => {
      const costs = p.usa ? `${p.loan ? "loan, " : ""}tax, insurance and upkeep, without bills,` : p.loan ? "loan and upkeep" : "upkeep only, as there is no loan,";
      const against = {
        yours: "your rent",
        average: `the average rent of a two-bedroom home (${p.period})`,
        asking_same_size: "the average asking rent for a flat of the same size",
        three_bed_bills: "the middle rent, bills included, that tenants now pay for a three-bedroom home",
        three_rooms: "rent for 3 rooms",
        renters_pay: "what renting households in the city pay, the middle figure after any housing benefit",
        new_tenancies: "the average rent of new tenancies",
        all_leases: `the middle rent on tax returns for existing and new leases (${p.period})`,
        new_leases: `the middle rent per m² on new lease contracts (${p.period})`,
        two_bed_cma: `the average rent of a two-bedroom apartment in the metro area (${p.period})`,
        net_stock: `the average net rent across all rentals, including public and co-op housing (${p.period})`,
      }[p.against];
      return `Cost a month in ${p.city}, in ${p.currency}: ${costs} against ${against}${p.scaled ? ", scaled to your price" : ""}.`;
    },
    noRent: (city: string) => `We found no official rent figure for ${city}.`,
    noRentWhy: { SWE: "Statistics Sweden publishes rent only per square metre, and its flat prices give no flat size, so type the rent you would pay." } as Partial<Record<string, string>>,
    /** The two bars' names, one word. */
    buyRow: "Buy",
    rentRow: "Rent",
    /** The key over the two bars: black is buying, grey renting. */
    buyKey: (loan: boolean) => (loan ? "Buying: loan and running costs" : "Buying: running costs"),
    rentKey: "Renting: the rent",
    differentHomes: "A first home is often bigger than a two-bedroom flat. Type the rent of a home like this one to see which wins over time.",
    otherHomes: "That rent is what the city's renters pay in general, not the rent of a home like this one. Type the rent of a home like this one to see which wins over time.",
    /** The mortgage rate, said under the rent comparison. */
    rateSaid: {
      yours: (rate: string) => `Loan rate: ${rate} a year, your own figure.`,
      usa: (rate: string, period: string) => `Loan rate: ${rate} a year, the US average for new conventional home-purchase loans, ${period}, used for every US city.`,
      gbr: (rate: string, period: string) => `Loan rate: ${rate} a year, the UK average for a loan fixed for 5 years with this deposit, ${period}.`,
      national: (rate: string, period: string) => `Loan rate: ${rate} a year, the national average for new home loans, ${period}.`,
    },
    /** What the renter's savings earn: two buttons and one line. */
    earnLabel: "While renting, savings go into",
    earnName: { fund: "Share fund", provident: "Provident fund", account: "Savings account" },
    earnSaid: (p: { name: string; rate: string; from: string; period: string }) => `${p.name}: ${p.rate} a year before tax, ${p.from} (${p.period}).`,
    earnFromOwn: { fund: "the average new term deposit", account: "the average new term deposit" },
    earnFrom: {
      DEU: { fund: "the Finance Ministry’s example for funds", account: "the average new term deposit" },
      GBR: { fund: "the financial regulator’s middle guess for tax-free accounts", account: "the average one-year fixed bond" },
      USA: { fund: "forecasters’ view of US shares over 10 years", account: "the average 12-month deposit" },
      CHE: { fund: "the tax office’s estimate for fund units", account: "the average two-year deposit" },
      IND: { fund: "the Employees’ Provident Fund rate: mostly bonds, not shares", account: "the average new term deposit" },
      ESP: { fund: "EU retail equity funds’ 10-year average after costs", account: "the average new term deposit" },
      PRT: { fund: "EU retail equity funds’ 10-year average after costs", account: "the average new term deposit" },
      CAN: { fund: "Canadian financial planners’ long-run equity guide", account: "the average one-year guaranteed deposit" },
      AUT: { fund: "EU retail equity funds’ 10-year average after costs", account: "the average new term deposit" },
      POL: { fund: "EU retail equity funds’ 10-year average after costs", account: "the average new term deposit up to 1 year" },
      SWE: { fund: "Sweden’s pension-forecast standard for global shares", account: "the average new term deposit up to 1 year" },
    },
    wins: (p: { counting: boolean; rise: string; years: number | null; yearsText: string; horizon: string }) => {
      const start = p.counting ? "Counting buying fees and what your savings could earn, if" : "If";
      const end = p.years === null ? `renting and saving the difference still wins after ${p.horizon} years.` : `buying beats renting and saving the difference after ${p.years === 1 ? "a year" : `${p.yearsText} years`}.`;
      return `${start} prices and rents rise ${p.rise} a year, ${end}`;
    },
    /** The view "Over time". */
    fromDayOne: "It is yours from day one",
    noLoanLine: "Your savings pay the whole price, so there is no loan to repay.",
    timeHeading: (p: { sure: boolean; share: string | null; fromStart: boolean; years: number; yearsText: string }) => {
      const lead = p.sure ? "" : "If you got this loan: ";
      if (p.share !== null) return `${lead}${p.share} yours ${p.fromStart ? "from day one" : "after 15 years"}; the rest can stay a loan`;
      return `${lead}${p.sure ? "All" : "all"} yours after ${p.yearsText} ${one(p.years) ? "year" : "years"}`;
    },
    timeLine: (rate: string) => `Your share of the home’s price each year, if the price and the ${rate} loan rate stay the same.`,
    riseIf: (p: { rate: string; years: number; yearsText: string; payment: string; more: string; first: string }) =>
      `${p.years ? `If the rate rises to ${p.rate} after ${p.yearsText} years` : `If the rate rises to ${p.rate}`}, the loan would cost *${p.payment} a month, ${p.more} more* than the ${p.first} at first.`,
    riseLeft: (sum: string) => `That leaves ${sum} to live on, at today’s pay.`,
    riseShort: (sum: string) => `You would be ${sum} a month short, at today’s pay.`,
    riseNothing: (p: { usa: boolean; rate: string }) =>
      p.usa ? "If loan rates rise later, nothing changes for you: the usual loan here keeps its rate for all 30 years." : `If the rate rises to ${p.rate}, nothing changes for you: this loan is paid off before its rate can change.`,
    yearReadout: (year: string, share: string, owed: string) => `Year ${year}: *${share} yours*, ${owed} owed`,
    shareChart: (today: string, last: string, span: string) => `Your share of the home, year by year: ${today} today, ${last} after ${span} years`,
    stillOwed: "Still owed",
    yours: "Yours",
    today: "Today",
    spanYears: (text: string) => `${text} years`,
    yearsAfter: "Years after buying",
    yearValue: (year: string, share: string) => `${year} years: ${share} yours`,
    /** The view "Cheaper cities". */
    noCheaper: "No cheaper city on our list fits this pay",
    cheaperStill: (city: string) => `${city} is cheaper still, and would also be a yes`,
    averageCould: (city: string) => `Average pay and a year’s savings could buy in ${city} today`,
    youCould: (city: string) => `You could buy in ${city} today`,
    payCovers: (p: { example: boolean; here: string; there: string }) => `${p.example ? "Average" : "Your"} pay already covers the loan in ${p.here}; ${p.there} is cheaper`,
    nearest: (p: { example: boolean; city: string }) => `${p.city} is the nearest city where ${p.example ? "average" : "your"} pay could cover the loan, once the deposit is saved`,
    checkedYours: (cities: string, n: number) => `We checked what a home like yours would cost in ${cities} other ${one(n) ? "city" : "cities"}.`,
    checked: (home: string, cities: string, n: number) => `We checked the price of ${an(home)} in ${cities} other ${one(n) ? "city" : "cities"}.`,
    /** On the share ticket, where the pay or savings are the example's. */
    ticket: { pay: "Example pay", savings: "Example savings", yearSaved: "one year of take-home pay" },
    nearYours: (p: { currency: string; dated: boolean; city: string }) =>
      `Your price, and what a home like it would cost elsewhere: scaled by each city’s typical price${p.dated ? " in the year shown" : ""}, in ${p.currency}. Straight-line distance from ${p.city}.`,
    nearTypical: (p: { by: "owners" | "lenders" | "appraised" | null; home: string; whole: boolean; currency: string; dated: boolean; city: string }) =>
      `${p.by === "owners" ? "What owners say a typical home is worth, city with suburbs" : p.by === "lenders" ? `Lenders’ valuation of ${an(p.home)}` : p.by === "appraised" ? `Appraised value of ${an(p.home)}` : `${p.whole || /^(typical|average)\b/i.test(p.home) ? "Price" : "Typical price"} of ${an(p.home)}`}, in ${p.currency}${p.dated ? ", in the year shown" : ""}. Straight-line distance from ${p.city}.`,
    footNote: "Bank limit, take-home pay and upkeep are estimates, not an offer",
    footTitle: "How this is worked out",

    /** Everything behind "Details" on this tab. Long sentences are fine here. */
    loanTitle: "The loan",
    testTitle: "The loan test",
    test: {
      DEU: () => "The loan payment is the interest plus the part paid back.",
      GBR: () => "British lenders look at the size of the loan against your yearly pay. Loans above 4.5 times pay count as high; some lenders allow them.",
      USA: (city: string) => `The payment on a 30-year loan, plus ${city}’s property tax and insurance. The bank does not count upkeep.`,
      CHE: (_: string, rate: string) => `Swiss banks do not test today’s rate. They count ${rate} interest, or yours if higher, plus upkeep and paying back part of the loan.`,
      IND: () => "The payment on the loan.",
      ESP: () => "The payment on the loan against take-home pay, following the central bank’s prudence guideline.",
      PRT: () => "The payment on the loan against take-home pay, under the central bank’s 2026 limit.",
      CAN: (_: string, rate: string, n: { points: string; years: string; repay: string }) => `Canadian banks stress-test the payment at ${n.points} percentage points above your rate, or at least ${rate}.`,
      AUT: () => "The payment on the loan against take-home pay, following the regulator’s 2025 benchmark.",
      POL: (_: string, __: string, n: { points: string; years: string; repay: string }) => `The payment on the loan against take-home pay, tested over at most ${n.years} years under the regulator’s guideline.`,
      SWE: (_: string, __: string, n: { points: string; years: string; repay: string }) => `The interest plus ${n.repay} of the loan paid back each year, the legal minimum for a large loan.`,
      IRL: () => "Irish banks look at the size of the loan against your yearly pay before tax: first-time buyers may usually borrow up to 4 times it.",
      own: () => "The payment on the loan, repaid in equal monthly amounts.",
    },
    timesLimit: (times: string, afterDebts: boolean, limit: string) => `The usual limit is ${times} times your yearly pay${afterDebts ? " after other loans" : ""}: ${limit}.`,
    /** Whose pay the bank measures, inside the sentences below. */
    beforeTax: "pay before tax",
    takeHome: "take-home pay",
    comfortable: (share: string, most: string, pay: string) => `Up to ${share} of ${pay} is comfortable, up to ${most} is a stretch.`,
    mostStop: (share: string, pay: string) => `Most banks stop at ${share} of ${pay}.`,
    allDebtsMost: (share: string) => `With all other debts, at most ${share}.`,
    limitAll: (p: { limit: string; share: string; pay: string; debts: string }) => `Your limit is ${p.limit} a month: ${p.share} of ${p.pay} for all debts, less your ${p.debts} of other loans.`,
    limitShare: (p: { limit: string; share: string; pay: string; lessDebts: boolean }) => `Your limit is ${p.limit} a month: ${p.share} of ${p.pay}${p.lessDebts ? ", less other loans" : ""}.`,
    debtsOff: (debts: string, first: boolean) => `Your other loans of ${debts} a month ${first ? "are taken off your pay first" : "use up part of the limit"}.`,
    nothingToLive: "The loan is within the limit, but nothing would be left to live on.",
    needsPay: (p: { comfortable: boolean; own: boolean; need: string; second: string | null }) =>
      `${p.comfortable ? "To be comfortable, this" : "This"} home needs ${p.own ? "your own pay to be" : "pay of"} about *${p.need} a month* before tax${p.second ? `, on top of the second pay of ${p.second}` : ""}.`,
    loanAt: (p: { loan: string; rate: string; years: string | null; yours: boolean }) => `Loan: ${p.loan} at ${p.rate}${p.years ? ` for ${p.years} years` : ""}.${p.yours ? " Your rate." : ""}`,
    cashTitle: "The cash",
    cashFromSavings: (loan: boolean) => (loan ? "Banks rarely lend the deposit or the buying costs, so both come from your savings." : "Your savings pay the price and the fees."),
    priceAndFees: (costs: string) => `The price plus ${costs} taxes and fees.`,
    depositAndFees: (deposit: string, costs: string) => `A ${deposit} deposit plus ${costs} taxes and fees.`,
    allSavings: "We put all your savings in, so you borrow less. Keep some back for repairs and emergencies.",
    waitFor: (p: { example: boolean; monthly: string; wait: string; stillBig: boolean }) =>
      `Saving ${p.example ? "an example " : ""}${p.monthly} a month, you have it in *${p.wait}*, if the price stays the same.${p.stillBig ? " The loan would still be too big." : ""}`,
    saySaving: "Say what you save each month to see how long it takes.",
    walesDeposit: "Wales has no tax discount for first-time buyers. A 5% deposit is possible at a higher rate.",
    ukDeposit: "Taxes are for a first-time buyer. A 5% deposit is possible at a higher rate.",
    usDeposit: "Smaller deposits exist, at extra cost.",
    swissCash: (sum: string) => `At least ${sum} of it must come from outside your workplace pension.`,
    liveTitle: "What is left to live on",
    liveBands: (period: string) => `worked out from the ${period} tax bands`,
    liveOecd: (period: string) => `estimated from the tax rules of ${period}`,
    liveBut: { IND: ", before provident fund payments", CHE: ", before workplace pension payments", GBR: ", before pension payments. Scottish cities use Scotland’s income tax", USA: ", before health insurance. State and city income taxes where the city is are counted", DEU: "", ESP: ". Regional income tax scales apply; Bilbao uses Bizkaia’s schedule", PRT: ". Standard adult scale; youth tax relief and receipt credits are left out", CAN: ". Federal and provincial income taxes and payroll contributions are counted", AUT: ". Vienna’s housing contribution is included", POL: ". Standard adult scale (over age 26); under-26 tax exemption is left out", SWE: ". Average municipal and regional tax rate applied" },
    liveOn: (how: string, but: string) => `For food, heating, transport and everything else. Take-home pay is for a single person without children, ${how}${but}.`,
    secondTaxed: "A second pay is taxed on its own.",
    costIs: (usa: boolean) => `The cost of the home is ${usa ? "property tax, insurance and upkeep" : "upkeep only, 1% of the price a year"}, an estimate, unless you type your own.`,
    withDeposit: "This is with the full deposit saved.",
    addsTitle: "How the money adds up",
    sum: {
      price: "Home price", fees: "+ Taxes and fees", savings: "− Your savings", toSave: "− Still to save", loan: "= Loan", left: "= Savings left, no loan",
      takeHome: "Take-home pay a month", payment: "− Loan payment", costsUsa: "− Property tax, insurance, upkeep", upkeep: "− Upkeep of the home", debts: "− Other loans",
      leftUk: "= Left, before council tax", leftMonth: "= Left each month",
    },
    mostTitle: "The most you can pay",
    mostNoPay: (most: string, city: string) => `Without pay no bank lends. Your savings alone buy a home of up to about *${most}* in ${city}.`,
    mostStretch: (most: string, stretch: string, city: string) => `In ${city} today, up to about *${most}* is comfortable and up to about *${stretch}* is a stretch.`,
    mostLimited: (most: string, city: string, byPay: boolean) => `The most you can pay in ${city} today is about *${most}*, limited by your ${byPay ? "pay" : "savings"}.`,
    saveFirst: "Save for a deposit first.",
    mustCover: "Your savings must cover the whole price, taxes and fees.",
    covers: (cash: string, pay: string) => `Your savings cover the deposit and fees of a home up to ${cash}. Your pay carries the loan for one up to ${pay}, once its deposit is saved. The lower one counts today.`,
    guide: "This is a guide, not a loan offer. Each bank decides for itself.",
    rateTitle: "The loan rate",
    rateAverage: (from: string) => `What the bank charges a year on the money you owe. The average is from ${from}.`,
    rateFrom: {
      IND: (period: string) => `${period}, for new housing loans across commercial banks`,
      GBR: (period: string) => `${period}, for loans fixed for 5 years. A smaller deposit costs more, so it moves with your savings until you set it yourself`,
      other: (period: string, product: string) => `${period}: ${product}`,
    },
    rateGermany: "A bigger deposit often lowers it. The slider does not follow your savings: set it yourself. At a lower rate the loan here takes longer to pay off, as you pay back 2% of it a year plus the interest you save.",
    depositRate: (deposit: string, rate: string) => `Deposit of ${deposit}: ${rate}`,
    rateUsa: "This average is for new conventional home-purchase loans (no government insurance), published by quarter, so it is some months old. Your own rate can differ.",
    rateSwiss: (test: string) => `Banks test you at about ${test}. Below that, moving the slider changes what you pay, not their answer. The average is of the rates banks publish; the rate you agree on can be lower.`,
    rateIndia: "Most Indian home loans have a floating rate, which can change after you buy. Your bank may quote more or less than this average, which leaves out housing finance companies.",
    rateNote: {
      BRA: "Brazil’s average leaves out the inflation or reference-rate adjustment most loans add to what is owed, so the real cost is higher.",
      CHN: "China’s figure is the average for new personal housing loans in the last month of each quarter.",
    },
    scoreTitle: (germany: boolean) => (germany ? "Does my credit score (SCHUFA) matter?" : "Does a credit score matter?"),
    schufa: "Banks may check it before they lend. SCHUFA’s score runs from 100 to 999:",
    schufaBands: {
      top: { label: "776 or more", means: "Excellent: the best chance of a loan." },
      good: { label: "709 to 775", means: "Good: a good chance of a loan." },
      fair: { label: "642 to 708", means: "Acceptable: still a good chance of a loan." },
      low: { label: "Under 642", means: "Satisfactory: a loan may be harder to get." },
      debts: { label: "Unpaid debts on file", means: "No score until they are settled." },
    },
    schufaBand: (label: string, means: string) => `${label}: ${means}`,
    swissScore: "No. Swiss banks use no score for home buyers. They ask for an extract from the debt collection register, under six months old. An open debt there makes a loan unlikely.",
    scoreOther: "Often yes: lenders look at your score and may charge more for a low one. We have no official figure for the rate at each score, so we show none.",
    cheaperTitle: "Cheaper cities",
    cheaperText: (city: string) => `If you type a price, each other city shows it scaled by its typical price against ${city}’s. That is an estimate of a like home, not the price of one for sale.`,
    rentOrBuyTitle: "Rent or buy",
    rentOrBuy: "Two people have the same cash and spend the same each month. One buys. The other rents and saves the rest. We look for the first year the buyer, after selling, has more.",
    assume: (rise: string, earn: string, sell: string) => `We assume prices and rents rise ${rise} a year, savings earn ${earn} and selling costs ${sell}. These are estimates.`,
    flat: (years: number | null, text: string) => `If home prices stay flat instead: ${years === null ? "the renter stays ahead" : `the buyer is ahead after ${text} ${one(years) ? "year" : "years"}`}.`,
    cityRent: {
      NLD: "The city’s rent: what renting households pay a month, the middle figure after any housing benefit. Most of them rent a social home; a new private rent is usually higher.",
      FRA: "The city’s rent: the rent per m² of flats on offer, charges included (rent map 2025).",
      IRL: "The city’s rent: the average monthly rent of new tenancies registered with the Residential Tenancies Board.",
      DEU: "The city’s rent: the average rent per m² asked for homes on offer, before heating and other bills.",
      GBR: "The city’s rent: the average rent of a two-bedroom home. A typical first home is often bigger.",
      USA: "The city’s rent: the middle rent, bills included, that tenants now pay for a three-bedroom home.",
      CHE: "The city’s rent: typical for recent tenants.",
      ESP: "The city’s rent: the middle rent declared on tax returns for existing and new flat leases (all contracts together, not only new lets).",
      PRT: "The city’s rent: the middle rent per m² on new lease contracts over the past 12 months.",
      CAN: "The city’s rent: the average rent of a two-bedroom apartment in the metro area (Ottawa includes Gatineau).",
      AUT: "The city’s rent: the average net rent per m² across all rentals in Vienna, including municipal and co-op housing (excluding operating costs). Separate official rents for Graz and Linz are not published. Someone renting on the open market today usually pays more.",
    },
    sourcesTitle: "Every figure, its source and date",
    row: {
      price: (city: string) => `Home price in ${city}`,
      rent: (city: string) => `Rent in ${city}`,
      size: (city: string) => `Size of the home behind the price in ${city}`,
      rooms: (n: string) => `${n} rooms`,
      bedrooms: (n: string) => `${n} bedrooms`,
      flats: (size: string) => `flats ${size}`,
      rate: "Loan rate",
      lendersValue: (city: string) => `Lenders’ valuation in ${city}, inside the walls`,
      ownersValue: (city: string) => `Home value in and around ${city}, as owners estimate it`,
      appraisedValue: (city: string) => `Appraised home value in ${city}`,
      pay: (who: string) => `Typical pay: ${who}`,
      cityPay: (city: string) => `Middle full-time pay in ${city}, all ages`,
      studentLoan: (plan: string) => `${plan} student loan repayment`,
      above: (rate: string, over: string) => `${rate} of pay above ${over} a year`,
      stamp_duty: "State stamp duty",
      registration: "State registration fee",
      byPrice: (rates: string) => `${rates}, by price`,
      earns: (name: string) => `${name}, yearly return`,
      takeHome: "Take-home pay",
      fromBands: "From the tax bands",
      between: "Between pay levels worked from the tax rules",
      buyerTax: "Tax on buying, first-time buyer",
      buyerTaxWales: "Tax on buying (Wales has no first-time buyer discount)",
      propertyTax: (city: string) => `Property tax in ${city}`,
      ofValue: (share: string) => `${share} of the home’s value a year`,
      insurance: (city: string) => `Home insurance in ${city}`,
      buyTax: (city: string) => `Tax on buying in ${city}`,
      perSquareMetre: (price: string) => `${price} per m²`,
      perSquareFoot: (price: string) => `${price} per sq ft`,
      threeRooms: (rent: string) => `${rent} for 3 rooms a month`,
      aMonth: (sum: string) => `${sum} a month`,
      aYear: (sum: string) => `${sum} a year`,
      none: "None",
      times: (n: string) => `${n} times`,
    },
    /** The bank rules and buying costs the sums use, named as a person would. */
    /** Where a country's fixed buying fee is not legal work. */
    rulesFor: { PRT: { buying_fees: "Deed and land registry fee, one-stop service" }, SWE: { buying_fees: "Housing association transfer and pledge fees" }, CAN: { buying_fees: "Legal, title insurance and closing costs" } } as Partial<Record<string, Record<string, string>>>,
    rules: {
      buying_cost_share: "Taxes and fees when buying, of the price", starter_price_limit: "Buyers under 35 pay no transfer tax on a first home up to",
      max_payment_share_net: "Most the loan may take of take-home pay", max_payment_share_gross: "Most the home may take of pay before tax",
      max_debt_share_gross: "Most the home and all debts may take of pay before tax", max_loan_income_multiple: "Largest loan, in years of pay before tax",
      deposit_share: "Deposit, of the price", loan_years: "Length of the loan", fix_years: "Years the rate stays the same", initial_repayment_share: "Part of the loan paid back in the first year",
      test_rate: "Rate the bank tests you at", upkeep_share: "Upkeep a year, of the price", buying_fees: "Legal work, not survey or lender fees", notary_registry_share: "Notary and land registry, of the price",
      agent_share: "Agent, of the price", closing_cost_share: "Fees when buying, of the price", stamp_duty_registration_share: "Stamp duty and registration, of the price",
      max_loan_share_upto_30l: "Largest loan up to ₹30 lakh, of the price", max_loan_share_30l_75l: "Largest loan of ₹30 to 75 lakh, of the price", max_loan_share_over_75l: "Largest loan above ₹75 lakh, of the price",
      price_rent_growth: "Yearly rise in prices and rents", savings_return: "Yearly return on savings", selling_cost_share: "Cost of selling, of the price",
      stamp_duty_share: "Acquisition stamp duty, of the price", registry_share: "Land registry fee, of the price",
      mortgage_lien_share: "Mortgage lien registration fee, of the loan", notary_share: "Notary and contract fee, of the price",
     
      max_loan_years_upto_35: "Longest loan term (age 35 or under)", max_loan_years_over_35: "Longest loan term (over age 35)",
    },
    undated: "no date on the official page",
    dateNote: "The date on a bank rule is when we last checked it. The wording and source of each rule are under “Bank rules and buying costs” at the foot of this page.",
    kindsTitle: "What Official and Estimate mean",
    kind: { official: "Official", market: "Market", estimate: "Estimate" },
    kinds: (uk: boolean) =>
      `*Official*: a public office or central bank. *Estimate*: an assumption, or a figure we worked out. Not counted: ${uk ? "council tax, service charges" : "house-management fees"}, moving costs and energy bills.`,
  },
  /** Buying, Home price: the switch between since 2019 and the long view since 1995 (pipeline/adapters/long_view.py). */
  longView: {
    switchLabel: "Compare with",
    parents: (year: number) => `When your parents started out (${year})`,
    sinceLower: (year: number) => `since ${year}`,
    cardLine: "of average pay, all workers, for a home",
    scopeLine: "Home price against average pay of all workers, not only young people. Loan rates and rent not included.",
    allWorkers: "Average pay, all workers",
    noFigureCard: (from: number, year: number, noPay: boolean) => `No ${from} figure: official prices start in ${year}${noPay ? ", and there is no official average-pay series" : ""}`,
    noFigureNone: (from: number, hasHomes: boolean) => `No ${from} figure: ${hasHomes ? "no official average-pay series" : "no official home price series"}`,
    backTo: (year: number) => `Back to ${year}`,
    exampleNote: (n: string, year: number) => `We start every country at a home costing ${n} years of pay in ${year}, so countries compare fairly.`,
    fact: (title: string, inCountry: string, value: string, was: string, from: number) => `${title} — ${inCountry}, a home takes ${value} of average pay (${was} in ${from}).`,
    factYear: (inCountry: string, year: number, value: string) => `${inCountry.charAt(0).toUpperCase()}${inCountry.slice(1)} in ${year}, a home took ${value} of average pay.`,
    since: (year: number) => `Since ${year}`,
    title: (more: string, total: string, year: number) => `Since ${year}, a home takes more years of pay in ${more} of ${total} countries`,
    scope: (n: string, from: number) => `Home price in years of average pay, all workers · Example home everywhere: ${n} years’ pay in ${from}`,
    fromTo: (start: string, now: string) => `${start} → ${now} years`,
    more: (year: number) => `A home takes more years of pay than in ${year}`,
    less: (year: number) => `A home takes fewer years of pay than in ${year}`,
    same: (year: number) => `About the same as in ${year}, within 1%`,
    later: (year: number) => `No figure since ${year}: an official series starts later`,
    noFigure: "No figure",
    homesFrom: (year: number) => `Home prices start in ${year}`,
    payNone: "no official average-pay series",
    homesNone: "no home price series",
    sources: "Bank for International Settlements, Organisation for Economic Co-operation and Development (OECD)",
    whose: (from: number) =>
      `Pay here is the average yearly wage of all full-time employees, all ages, from the Organisation for Economic Co-operation and Development (OECD): no official pay series for young people goes back to ${from}. Home prices are the Bank for International Settlements’ residential property prices. Both are in local money at each year’s prices; the years of pay are our own sum of the two.`,
  },
  /** "Can I buy?": buying alone or with someone. */
  split: {
    label: "Buying alone or with someone",
    solo: "On my own",
    two: "Split in two",
    line: "Split in two: a partner or flatmate earns and saves what you do (or the second person’s pay under “Change monthly saving”). The loan, cash and costs are shared half and half.",
    kicker: "For the two of you together",
    each: (payment: string, cash: string) => `Each of you: ${payment} a month for the loan and upkeep, and ${cash} of the cash needed.`,
    eachNoLoan: (cash: string, upkeep: string) => `Each of you: ${cash} of the cash needed, and ${upkeep} a month for upkeep.`,
  },
  /** "Can I buy?", view "Move check": monthly money left after tax and rent in two cities of one country. */
  move: {
    instead: (name: string) => `Here it is for ${name}; tap a country to switch.`,
    view: "Move check",
    pay: "Monthly pay before tax, the same in both cities",
    from: "From",
    to: "To",
    heading: (there: string, more: string) => `In ${there} you keep ${more} more a month`,
    same: (a: string, b: string) => `${a} and ${b} leave about the same each month`,
    line: (p: { pay: string; rent: string; split: boolean }) =>
      `Money left a month: pay after tax, less ${p.rent}, from the same ${p.pay} a month before tax${p.split ? ", with the rent split in two" : ""}.`,
    key: "Left after tax and rent",
    parts: (net: string, rent: string) => `Take-home ${net} · rent ${rent}`,
    left: (v: string) => `${v} left`,
    short: (v: string) => `${v} short`,
    rent: {
      GBR: "the average rent of a two-bedroom home",
      USA: "the middle rent, bills included, that tenants pay for a three-bedroom home",
      CHE: "the average rent of a 3-room flat",
      ESP: "the middle rent on tax returns for leases",
      CAN: "the average rent of a two-bedroom apartment",
      IRL: "the average rent of new tenancies",
    } as Partial<Record<string, string>>,
    taxSame: (where: string) => `Tax is the same everywhere ${where}, so only the rent differs.`,
    taxRegion: "Tax follows each city’s own state, province, canton or region, worked out from tax law: an estimate.",
    missing: (list: string) => `No official rent for ${list}, so left out.`,
    none: (where: string, why: "perSqm" | "benefit" | "none" | "one") =>
      ({
        perSqm: `No move check ${where}: its cities’ official rents are per square metre, and a flat size would have to be guessed.`,
        benefit: `No move check ${where}: its official city rent is what all renting households pay after housing benefit, not the rent of a home you could move into.`,
        none: `No move check ${where}: we found no official monthly rent for a home in its cities.`,
        one: `No move check ${where}: only one city has an official monthly rent.`,
      })[why],
  },
  /** "Test your city": a link that opens "Can I buy?" on the same country, city and price. */
  link: {
    shared: (reach: boolean) => `Someone shared this check with you: this home was ${reach ? "within" : "out of"} their reach. Type your own pay and savings.`,
    ticket: (host: string) => `Test your city: ${host}`,
    text: (city: string, verdict: string) => `${city}: ${verdict} Test your city:`,
  },
};

/** English shows a data text as it stands. */
function asWritten<K extends string>(texts: readonly K[]): Record<K, string> {
  return Object.fromEntries(texts.map((t) => [t, t])) as unknown as Record<K, string>;
}

function capital(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Read only while the site is built: the pages themselves, the long notes and the texts of the data files. */
export const enPages = {
  /** The browser tab and search results. */
  meta: {
    job: { title: "Getting a job · Starting Out Atlas", description: (countries: string) => `Is it harder for young people to find a job than in 2019? ${countries} countries, each compared with its own 2019.` },
    paid: { title: "Getting paid · Starting Out Atlas", description: (countries: string) => `Has pay kept up with the cost of living, rent and home prices since 2019? ${countries} countries, each compared with its own 2019, in money.` },
    home: { title: "Own a home · Starting Out Atlas", description: (countries: string) => `Can a young person still afford a home? Home prices and loans against pay since 2019, and since your parents started out, in ${countries} countries.` },
    credits: { title: "Credits and licence · Starting Out Atlas", description: "Who the figures come from, on what terms, and how you may use this site." },
    notFound: { title: "Page not found · Starting Out Atlas", description: "There is no page at this address." },
    imageAlt: "Starting Out Atlas: is starting adult life harder than in 2019?",
  },
  notFound: { heading: "Page not found", text: "There is no page at this address, so choose Getting a job or Getting paid above." },
  /** The foot of every page. */
  footer: {
    line: "Official statistics, each country against its own 2019.",
    updated: (date: string) => `Data updated ${date}.`,
    sources: "Built on published figures from the UN labour office, the World Bank, the OECD, Eurostat, the Bank for International Settlements, national statistics offices and other public bodies. Each chart names its own.",
    licence: "© 2026 Gaurav Hada. Free for learning and other non-commercial use with credit; commercial use needs prior written approval.",
    credits: "Credits and licence",
    codeLicence: "Code licence",
    contentLicence: "Content licence",
    follow: "Follow updates:",
  },
  method: "Full method and all sources",
  /** The countries tested and left out, folded under the method. */
  missing: {
    title: "Missing countries and datasets",
    intro: "Eight more countries were tested on 25 December 2026 and left out. “Missing” means our tests did not find it that day, not that the country publishes none; a new release may change this.",
    country: "Country",
    what: "What is missing",
    know: "Know this dataset?",
    rows: {
      DNK: "A figure for 2025 that can be compared with 2019 (the way of counting changed in 2025); an official count of open jobs. Its two official pay figures also disagree.",
      BEL: "A 2025 figure from the second official source on pay. In the figures there are, the two sources give opposite answers.",
      FIN: "A reliable count of people aged 15–24 who have been looking for work for a year or more, for 2019 and for the latest year.",
      CZE: "A figure for 2022, a year that one of its sets of figures skips. Its two official pay figures also disagree.",
      NOR: "A count of people aged 15–24 looking for work for a year or more that is published, not withheld.",
      KOR: "A count of people aged 15–24 looking for work for a year or more that is published, not withheld; a count by the UN labour office (ILO) of people aged 15–24 neither in work nor in education.",
      NZL: "A 2025 figure for people aged 15–24 looking for work for a year or more.",
      AUS: "An official yearly rent index that reaches 2025: none was found in the routes tested.",
    },
  },
  /** The notes behind "Details" on "Getting a job". */
  jobNotes: {
    dates: { label: "Dates", text: "Each figure is the newest official one and has its date. Monthly and quarterly figures are averaged over the last four quarters, so every season counts once. Some countries stop earlier: their figure is yearly, or their survey changed." },
    who: (per: string) => ({ label: `Who the ${per} are`, text: `Everyone of that age, including students. Each age group has its own ${per}, so the two figures cannot be added; the people can.` }),
    news: { label: "Why the news says more", text: "News reports usually give the unemployment rate: out of those working or looking, how many are looking. We count out of everyone that age. Many students do neither, so our figure is lower, from the same surveys." },
    looking: { label: "Looking for work", text: "No job, ready to start, and searched in the past four weeks. Anyone with even one hour of paid work a week counts as working. The heading counts countries with a survey made the same way. The United States and Canada also count people on temporary layoff. The United States and the United Kingdom ask from age 16." },
    care: (countries: string) => ({ label: "Compare with care", text: `${countries} changed their survey after 2019, so part of the change may come from that. The UK’s statistics office warns that its figures from 2023 are less reliable.` }),
    openJobs: { label: "Open jobs", text: "The average of four quarters, or of the calendar year, from each country’s survey of employers. The people looking are of any age from 15 or 16 up. Germany’s employment agency counts more people for each open job, because it counts everyone registered with it, not only those who searched in the past four weeks. Spain and Portugal report far fewer open jobs than their neighbours, and Sweden changed its survey of employers in 2024, so read those three with care." },
    china: { label: "China", text: "China publishes no survey counted this way. The figure shown is an estimate by the UN’s labour office, which says such estimates should not be used to compare countries, so it stays out of the count. China’s own figure covers urban areas only." },
    neet: { label: "Not in work or study", text: "Without a job and not in school, university or training, whether looking for work or not." },
    india: { label: "India", text: "Its survey covers fewer people than live there, so the real head counts are probably higher. The figures out of 1,000 are not affected." },
  },
  /** The notes behind "Details" on "Getting paid". */
  paidNotes: {
    dates: { label: "Dates", text: "Each figure is the newest official one and has its date. Monthly and quarterly figures are averaged over the last four quarters, so every season counts once. Some countries stop earlier: their figure is yearly, or their survey changed." },
    example: (p: { pay: string; rent: string; home: string; share: string }) => ({ label: "The example person", text: `The same person on every tab: ${p.pay} a month before tax in 2019, all of it needed to live, ${p.rent} of rent, a home of ${p.home} in mind, or a new home loan that took ${p.share} of pay. These are round amounts we made up, not averages, and they are in each country’s own currency, never converted. The changes applied to them are the official figures, and their raises are the average ones. “Can I buy?” starts from each country’s typical pay instead, because real homes have real prices.` }),
    pay: { label: "Pay", text: "Average pay before tax, of all ages or, in some countries, of ages 25–34; India’s survey does not say whether it is before tax. Each country is compared with its own 2019, in its own money." },
    twoPay: { label: "Two pay figures", text: "Statistics offices count pay in more than one way, so we check ours against a second official figure. A country gets one answer only when the two agree; otherwise both are shown. On Pay, a country counts as ahead or behind only when both put pay more than 1% away from costs. Pay for a full-time job spreads the country’s whole wage bill over full-time jobs." },
    chinaIndia: { label: "China and India", text: "China’s two pay figures and India’s rent figure cover urban areas only, so they are not in the headlines. India’s second pay figure runs from 2017–18 to 2023–24, so Pay shows how much less it buys, not an amount since 2019. Home prices for Brazil, China and India cover cities only. India changed its pay survey in January 2025, so its pay, rent and home figures stop at 2024." },
    living: { label: "Living costs", text: "Each country’s consumer price index: what a typical household buys, from food and energy to rent, clothes, phone, transport and going out. The news calls its rise “inflation”. Buying a home is not in it, so home prices have their own chart. Some offices count homeowners’ costs as the rent their home would fetch; Canada, Ireland and Sweden count loan interest; others leave these costs out." },
    counts: { label: "What inflation counts", text: "Income tax and savings are left out everywhere because the figure covers only what households buy to use; Italy and India say this for spending in general, not by name. We found no current official page on home-loan interest for China, Italy or Spain, on buying a home for Portugal, or on health insurance for China, Sweden or the United Kingdom, so the page says “not stated” there. China’s and Germany’s sentences on buying a home or loan interest come from older papers by the offices." },
    imf: (p: { good: string; countries: string; notes: string }) => ({ label: "The IMF’s check", text: `The International Monetary Fund grades the price figures it gets from each country from A to D. ${p.good} countries here have an A: adequate for its work. ${p.countries} have a B: some shortcomings, but broadly adequate. ${p.notes}` }),
    imfNote: (country: string, note: string) => `${country}: ${note}`,
    rent: { label: "Rent", text: "The average of what all tenants pay, old and new leases together, so it moves slower than the rent asked for an empty flat. A new lease often costs more." },
    homeYears: (share: string) => ({ label: "Buying: the loan and the price", text: `The loan figures use the monthly payment on a new 30-year loan at that year’s average rate; in 2019 it took ${share} of pay before tax. For a later year we multiply that share by how much home prices rose and by how much the payment on the same loan changed with the rate, then divide by how much pay rose. We assume the deposit is the same share of the price in both years, so it cancels out. Years of pay is the price against a year’s whole pay before tax: the hurdle for saving a deposit.` }),
    same: { label: "About the same", text: "On the rent and home charts: changed by about 1% or less. The small bars there show the exact direction." },
    canIBuy: (pending: boolean) => ({
      label: "Can I buy?",
      text: `The loan is the price plus taxes and fees, minus your savings, once the deposit is saved. The price and the loan rate are assumed to stay the same while you save. Take-home pay is for a single person without children: worked out from the tax bands in the UK and India, and read between pay levels worked from each country’s tax rules in Germany, the United States, Switzerland, Spain, Portugal, Canada, Austria, Poland and Sweden. Taxes on buying in England and Scotland are for a first-time buyer; Wales has no discount for one. Scottish pay is taxed with Scotland’s bands. A UK student loan is taken off only if you pick one. In Switzerland the loan must fall to two thirds of the price within 15 years; the rest can stay. US property tax and insurance are what owners in each city’s area typically paid in 2025. US home prices are the middle value owners give for their own home, city with suburbs (2025). German prices are average sale prices from official valuation boards. ${pending ? "India’s city home prices are still being built: the National Housing Bank (NHB) has to confirm that we may show its official figures. Until then you type the price; state stamp duty and registration are added, some of them estimates." : "Indian city prices are National Housing Bank (NHB) lenders’ valuations per square foot inside the walls; state stamp duty and registration are added, some of them estimates."} City prices in Spain, Portugal, Canada, Austria, Poland and Sweden come from their statistics offices, Spain’s housing ministry and Poland’s central bank; Dutch, French and Irish ones from their statistics offices and France’s open register of home sales. Italian city prices are estimates from the Revenue Agency property market observatory: the value of all homes sold in a year divided by their floor area; rents come from its open data. Japanese city prices are the middle price per square metre of second-hand flats sold, from the Ministry of Land, Infrastructure, Transport and Tourism; rents come from the Statistics Bureau of Japan’s Retail Price Survey. Japan has no official average loan rate, so you type it. Where no open official city price exists, you type the price; pay, tax and the loan rate are still that country’s own, while the lending limits and buying costs are our own assumption, marked as such.`,
    }),
    rateUp: { label: "If the rate goes up", text: "What is still owed when the fixed years end, paid off over the years that remain, at a rate two points higher. It is a test, not a forecast." },
    rentOrBuy: { label: "Rent or buy", text: "Left out: income tax on either side, house-management fees and moving costs. The rise in prices and the return on savings are assumptions, not forecasts; a small change moves the answer by years." },
    payCare: (countries: string) => ({ label: "Pay: compare with care", text: `${countries} changed the pay survey after 2019.` }),
    homesCare: (countries: string) => ({ label: "Homes: compare with care", text: `${countries} changed how home prices are tracked after 2019.` }),
    rentCare: (countries: string) => ({ label: "Rent: compare with care", text: `${countries} changed how rents are tracked after 2019.` }),
  },
  /** The headings of the source lists behind "Details". */
  credits: {
    loanRate: "Source: home loan rates",
    people: "Source: people", openings: "Source: open jobs", germanyOther: "Germany’s other count",
    iab: "Institute for Employment Research (IAB), open jobs, third quarter of 2025",
    pay: "Source: pay", living: "Source: living costs", how: "Source: how inflation is made", secondPay: "Source: second pay count", homes: "Source: home prices",
    rent: "Source: rent", canIBuy: "Source: Can I buy?", bankRules: "Source: bank rules, credit scores, rent or buy",
  },
  /** The four folded parts at the foot of "Getting paid". */
  foot: {
    second: "Do other official figures agree with ours?",
    secondLine: () => "How much more or less average pay bought than in 2019, by the figure on this page and by another official one, each with its date.",
    here: (value: string) => `Here: ${value}`,
    other: (value: string, years: string | null) => `Other count: ${value}${years ? ` (${years})` : ""}.`,
    years: (from: string, to: string) => `${from} to ${to}`,
    more: (size: string) => `${size} more`,
    less: (size: string) => `${size} less`,
    facts: "What each country’s inflation figure counts, in its office’s own words",
    /** An item inside that list, after "Counts:". English writes it small; keep the capital where your grammar needs it. */
    inList: (label: string) => label.toLowerCase().replace("national insurance", "National Insurance"),
    counts: (label: string) => `Counts: ${label}`,
    leavesOut: (label: string) => `Leaves out: ${label}`,
    method: "Full method, country by country",
    methodRows: { pay: "Pay", living: "Living costs", homes: "Homes", rent: "Rent" },
    noComparable: "No comparable figure.",
    rules: "Bank rules and buying costs behind “Can I buy?”",
    loanRate: (rate: string, product: string, period: string) => `Loan rate: ${rate}, ${product}, ${period}.`,
    rule: (amount: string, source: string) => `${amount}: ${source}.`,
    range: (from: string, to: string) => `${from} to ${to}`,
    times: (range: string) => `${range} times`,
    years_: (range: string) => `${range} years`,
  },
  /**
   * The credits page. Empty means CREDITS.md, the English. A translation puts the whole of that file here as markdown, in
   * its own language, with the same links (headings, paragraphs, lists, bold, links, <details>/<summary>).
   */
  creditsPage: "",
  licences: { code: "Full licence for the code", content: "Full licence for text, charts and compiled data" },

  /**
   * Texts that come from the data files. Each key is the exact English text in the data; the build stops and lists any
   * text that has no entry. Translate the values only.
   */
  data: /*#__PURE__*/ asWritten([
    "Gross monthly earnings of all employees, full-time, part-time and marginal, including special payments (nominal wage index).",
    "All-worker pay, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100. The office links the old and new survey over 2022 and says the break cannot be fully removed.",
    "Rebased so that 2019 = 100. October 2025 was never collected, so 2026 is January to the newest quarter against the same months of 2019. 2025 is the bureau's own annual average.",
    "Pay after prices, all ages",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff. The 2026 figure is provisional.",
    "Eurostat labour cost index, wages and salaries per hour worked, gross, all ages, industry, construction and services (NACE B to S), public sector included in most of them.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.",
    "National consumer price index. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent).",
    "Rebased so that 2019 = 100. October 2025 was not collected; 2025 is the bureau's own annual average.",
    "National consumer price index. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.",
    "National consumer price index. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.",
    "National consumer price index. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.",
    "National consumer price index. Japan's CPI includes an imputed rent for owner-occupied homes.",
    "National consumer price index. India's CPI prices housing (rents) in towns only; rural housing is not priced.",
    "Rebased so that 2019 = 100. The years before 2025 are MOSPI's own linked back series.",
    "National consumer price index. For the UK the index is CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).",
    "National consumer price index. French CPI leaves out owner-occupied housing.",
    "National consumer price index. Italian CPI leaves out owner-occupied housing.",
    "National consumer price index. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.",
    "National consumer price index. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.",
    "National consumer price index. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.",
    "National consumer price index. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Austria's own 12-month change on the same month of 2025.",
    "National consumer price index. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.",
    "National consumer price index. Spanish CPI leaves out owner-occupied housing.",
    "National consumer price index. Portuguese CPI leaves out owner-occupied housing.",
    "National consumer price index. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.",
    "National consumer price index. Polish CPI leaves out owner-occupied housing.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Poland's own 12-month change on the same month of 2025.",
    "BIS selected residential property prices, nominal, quarterly; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, quarterly; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.",
    "BIS selected residential property prices, nominal, quarterly; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).",
    "BIS selected residential property prices, nominal, quarterly; national: Destatis House Price Index, all dwellings.",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (MLIT).",
    "BIS selected residential property prices, nominal, quarterly; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, per dwelling (ONS).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (INSEE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Bank of Italy, Istat).",
    "BIS selected residential property prices, nominal, quarterly; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Central Statistics Office).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Central Bank of Austria).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Eurostat on INE data).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, based on sales (INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Statistics Sweden).",
    "BIS selected residential property prices, nominal, quarterly; national: new and existing flats only (Statistics Poland).",
    "BLS CPI-U rent of primary residence, monthly.",
    "Statistics Canada CPI rent, monthly.",
    "OECD CPI CP041 actual rentals for housing, national index, monthly.",
    "Statistics Bureau CPI national rent (家賃), monthly.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals. The 2012 base ends in December 2025 and is not chained to the 2024 base.",
    "ONS CPI 04.1 actual rentals for housing, monthly.",
    "Eurostat harmonised CPI CP041 actual rentals for housing, monthly.",
    "IBGE IPCA residential rent, monthly changes chained to an index.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest.",
    "Rebased so that 2019 = 100. The national rent series the OECD carries stops at December 2025.",
    "Yearly pay per full-time job",
    // How each country's figures are made ("Full method, country by country").
    "OECD average annual wage: national-accounts wage bill per full-time-equivalent employee, gross, mean, all ages and sectors. Part-time work is counted as a share of a full-time job, so a shift to part-time does not lower it.",
    "All-worker fallback, not 25-34: the survey changed in 2020, 2025. Rebased so that 2019 = 100.",
    "Labour Force Survey: usual gross pay of employees, mean, full- and part-time, monthly as derived by the ILO.",
    "Ages 25-34 from ILOSTAT. Rebased so that 2019 = 100.",
    "NBS average yearly wage of employed persons in urban NON-PRIVATE units (state, collective, joint-stock and foreign-invested units with 5 or more staff), gross, mean, all ages. Private firms, the self-employed and rural work are left out.",
    "All-worker fallback, not 25-34: no 25-34 pay series is published. 2020 and 2022 are read from the next year's release (figure minus its increase). Rebased so that 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO publishes no 25-34 earnings series. Rebased so that 2019 = 100.",
    "Periodic Labour Force Survey: earnings of employees (regular salaried and casual), mean. The self-employed, about half of Indian workers, are not in it.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series has no 2019 figure. Rebased so that 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.",
    "Continuous PNAD: usual gross pay of employees from the main job, mean, full- and part-time.",
    "All-worker fallback, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.",
    "World Bank consumer price index, annual average. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent). The World Bank series ends in 2024; 2025 is carried forward with BLS CPI-U, the same index.",
    "Rebased so that 2019 = 100. 2025 carried forward with BLS CPI-U (the World Bank series ends earlier).",
    "World Bank consumer price index, annual average. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.",
    "Rebased so that 2019 = 100.",
    "World Bank consumer price index, annual average. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.",
    "World Bank consumer price index, annual average. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.",
    "World Bank consumer price index, annual average. Japan's CPI includes an imputed rent for owner-occupied homes.",
    "World Bank consumer price index, annual average. India's CPI prices housing (rents) in towns only; rural housing is not priced.",
    "World Bank consumer price index, annual average. For the UK the World Bank carries CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).",
    "World Bank consumer price index, annual average. French CPI leaves out owner-occupied housing.",
    "World Bank consumer price index, annual average. Italian CPI leaves out owner-occupied housing.",
    "World Bank consumer price index, annual average. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.",
    "World Bank consumer price index, annual average. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Destatis House Price Index, all dwellings.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (MLIT).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, per dwelling (ONS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (INSEE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Bank of Italy, Istat).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).",
    "BLS CPI-U rent of primary residence, annual average.",
    "Statistics Canada CPI rent, annual mean of the monthly index.",
    "OECD CPI CP041 actual rentals for housing, annual index.",
    "Statistics Bureau CPI national rent (家賃), annual mean.",
    "2015-base and 2020-base files spliced on 2020, then rebased so that 2019 = 100.",
    "MOSPI CPI Housing group, Urban, All India. Rural Housing is unpublished.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals.",
    "ONS CPI 04.1 actual rentals for housing, annual index.",
    "IBGE IPCA residential rent, monthly changes chained to an index, then annual mean.",
    "Monthly changes chained from January 2019, then rebased so that 2019 = 100.",
    // Bank rules and buying costs ("Can I buy?", at the foot of the page).
    "Notary and land registry fees under the GNotKG fee law, about 1.5-2% of the price",
    "Agent fee: by law (BGB sections 656c-656d) a buyer of a flat or house pays at most half; usually 3.57% of the price, VAT included, lower in some states (about 2.98% in Bremen and Hesse)",
    "Grunderwerbsteuer rate set by each state (Grunderwerbsteuergesetz section 11 and state laws)",
    "Typical German initial repayment (Tilgung): 2% of the loan a year, on top of interest",
    "Our assumption: fixed for 10 years. The rate shown is for loans fixed for over 10 years; the borrower may leave after 10 years (BGB section 489)",
    "Assumption: the seller pays the same agent fee as the buyer",
    "Bank of England and FCA, policy statement PS19/26, October 2026: a loan of 4.5 times yearly pay before tax or more counts as high, and such loans should stay within 15% of new lending. Some lenders go higher for some buyers",
    "A 10% deposit. English Housing Survey 2025-26: 63% of first-time buyers put down less than 20%. 5% is possible at a higher rate",
    "A 30-year loan. English Housing Survey 2025-26: 62% of first-time buyers with a mortgage took 30 years or more",
    "The Bank of England rate shown is for loans fixed for 5 years",
    "Assumption: agent and legal fees of about 2% of the price when selling",
    "The rate of the 30-year fixed mortgage never changes",
    "US consumer regulator CFPB: consider keeping the mortgage at 28 to 35% of pay before tax",
    "The rate shown is for a mortgage fixed for 10 years",
    "Typical Swiss bank expectation: own funds of 20% of the price, as banks lend up to 80%",
    "Swiss Bankers Association minimum requirements for mortgages, recognised by the regulator FINMA: at least 10% own funds, measured on the value the bank accepts for the home; money from the workplace pension does not count towards it",
    "Swiss Bankers Association minimum requirements: the loan must fall to two thirds of the value the bank accepts for the home",
    "Swiss Bankers Association minimum requirements: two thirds must be reached within 15 years",
    "Typical notary and land registry fees, about 0.2% (Zurich) to 0.7% of the price; set by each canton",
    "Canton of Zurich: no property transfer tax since 2005",
    "Canton of Geneva registration duty (LDE art. 33): 3%; a rebate for lower-priced main homes (Casatax) is not counted",
    "Typical Swiss agent fee paid by the seller, 2-3% of the price",
    "Most Indian home loans have a floating rate, which can change at any time",
    "Reserve Bank of India loan-to-value cap: up to 90% of the price for loans up to Rs 30 lakh",
    "Reserve Bank of India loan-to-value cap: up to 80% for loans of Rs 30-75 lakh",
    "Reserve Bank of India loan-to-value cap: up to 75% for loans above Rs 75 lakh",
    "Income tax, new regime, tax year 2025-26: standard deduction for employees, taken off yearly pay before the bands",
    "Income tax, new regime, tax year 2025-26: no tax up to Rs 12 lakh of taxable income; just above it, never more tax than the income over the limit",
    "Health and education cess: 4% on top of the income tax",
    "Assumption: agent fee of 2% when selling; no official figure found",
    // The kind of loan, and whose pay the example uses.
    "new housing loan, rate fixed over 10 years",
    "loan of up to 75% of the price, rate fixed for 5 years",
    "mortgage with the rate fixed for 10 years",
    "new housing loan, average across commercial banks",
    "average full-time job in the whole country",
    "average salaried job in a city of over a million",
    "Current Population Survey: median usual weekly pay of full-time wage and salary workers aged 25 to 34, gross.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100.",
    "Basic Survey on Wage Structure: mean pay of full-time employees aged 25 to 34 at private firms of 10 or more, June pay times 12 plus bonuses.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the ministry re-worked 2019 on it (all-age scheduled pay 306.0 thousand yen against 307.7 first published). The 2019 figure here is the first published one.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the 2019 figure here is the ministry's own re-working of 2019 on it.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2023: new table: the survey's upper age limit rose from 66 to 68, which does not touch ages 25 to 34.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100. It ends before 2025, when the survey changed with no link to the old figures.",
    "Annual Survey of Hours and Earnings: median gross annual pay of full-time employees aged 22 to 29 in the same job for over a year.",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff.",
    "Salary structure statistics: mean monthly salary at full time of employees aged 25 to 34, all sectors.",
    "full-time employees in social insurance, trainees left out, median gross monthly pay times 12",
    "full-time employees aged 22 to 29, median gross annual pay (same job over a year)",
    "new conventional home-purchase loans, all terms (average contract rate, quarterly)",
    "full-time wage and salary workers aged 25 to 34, median usual weekly pay times 52",
    "employees aged up to 29, median gross monthly pay at full time, times 12",
    // Statistics offices, short.
    "Bureau of Labor Statistics",
    "Statistics Canada",
    "National Bureau of Statistics",
    "Destatis",
    "Statistics Bureau",
    "Statistics ministry (MoSPI)",
    "Office for National Statistics",
    "Insee",
    "Istat",
    "IBGE",
    "Federal Statistical Office",
    // Items in the list of what inflation counts, or leaves out.
    "Rent",
    "What owners’ homes would rent for",
    "Health insurance you buy",
    "Buying a home",
    "Home-loan interest",
    "Owners’ real costs, with loan interest",
    "Health insurance",
    "A cost for owners’ homes",
    "Private health insurance",
    "Public health insurance",
    "Rent, urban areas only",
    "What owners’ homes in urban areas would rent for",
    "Housing in villages",
    "Rural areas",
    "People who live alone",
    "Council tax",
    "National Insurance",
    "Top-up health insurance",
    "Owners’ homes",
    "Accident insurance",
    "Private health plans",
    "Yearly car tax",
    "Extra hospital insurance",
    "Compulsory health insurance",
    // What an item means for the reader ("What it counts").
    "What you pay yourself is in. What your employer pays is not.",
    "Eye and dental care are in. Insurance is not.",
    "Private insurance is in. Public insurance is not.",
    "What you pay into public insurance does not show.",
    "A higher premium does not show.",
    "Top-up insurance is in. Public insurance is not.",
    "Accident insurance is in. We found nothing on the rest.",
    "Private health plans are in.",
    "Extra hospital insurance is in. The compulsory one is not.",
    // Whose pay the second official count is of.
    "Hourly pay in private firms",
    "Weekly pay, all ages",
    "Private firms",
    "All employees, bonuses included",
    "The labour ministry’s pay index",
    "Salaried men, 2017–18 to 2023–24",
    "Average weekly pay",
    "Take-home pay in private firms",
    "Pay set in union contracts",
    "Pay from all jobs",
    "The same mix of jobs each year",
    // Notes on a country's price figures.
    "No prices were collected in October 2025: government shutdown.",
    "It does not publish how much each item counts, says the IMF, so nobody outside can check.",
    "Until February 2026 its shopping list dated from 2011–12.",
    "The news quotes a version without homeowners’ costs: 3.4% in 2025 alone.",
    "Compulsory health insurance is left out.",
    "World Bank consumer price index, annual average. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.",
    "World Bank consumer price index, annual average. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.",
    "World Bank consumer price index, annual average. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.",
    "World Bank consumer price index, annual average. Spanish CPI leaves out owner-occupied housing.",
    "World Bank consumer price index, annual average. Portuguese CPI leaves out owner-occupied housing.",
    "World Bank consumer price index, annual average. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.",
    "World Bank consumer price index, annual average. Polish CPI leaves out owner-occupied housing.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Central Statistics Office).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Central Bank of Austria).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Eurostat on INE data).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, based on sales (INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Statistics Sweden).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: new and existing flats only (Statistics Poland).",
    "Eurostat HICP CP041 actual rentals for housing, annual index.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest (148.6 in 2025, against 133.6 for rents alone).",
    "Our assumption: the loan payment at most 35% of take-home pay. No law sets a limit. Deutsche Bundesbank, Financial Stability Report 2025: new loans take 31% of income on average",
    "Our assumption: own funds of 20% of the price, plus all buying costs. Deutsche Bundesbank, Financial Stability Report 2025: buyers put in a little more than a fifth on average",
    "Our assumption: above 40% of take-home pay is too much. No law sets a limit; the regulator BaFin (notice 12/2026) counts 41% of new loans above 40% of income",
    "Assumption: prices and rents rise with the central bank's inflation goal (euro area, US and UK 2%, India 4%, Switzerland under 2%, taken as 1%)",
    "Assumption: savings left in the bank earn one point more than prices rise",
    "Assumption: upkeep costs 1% of the price a year",
    "Legal work, about £1,540 for a buyer (UK government, home buying and selling reform consultation). A survey and lender fees are not included",
    "fixed-rate loan to buy a home, insured by the government (FHA)",
    "US consumer regulator CFPB, home loan toolkit: housing payment (loan, tax, insurance) at or below 28% of pay before tax",
    "US consumer regulator CFPB: with 20% down, a conventional loan needs no private mortgage insurance",
    "US consumer regulator CFPB: closing costs are usually 2-5% of the price; we use 3%",
    "A 30-year loan with a fixed rate, the most common US home loan",
    "US consumer regulator CFPB, debt-to-income tool: the housing payment and all other monthly debts together at most 36% of pay before tax",
    "Agent commission when selling: 5-6% of the price up to 2024, says the US Department of Justice; we use 6%",
    "Federal Office for Housing, on Swiss banks' usual limit: housing costs, counted at the test rate below, at most a third of pay before tax",
    "Federal Office for Housing, on Swiss banks' usual test: whether you could still pay at a rate of about 5%",
    "Federal Office for Housing, on Swiss banks' usual allowance for upkeep and running costs: 1% of the price a year",
    "Our assumption: loan payments at most 50% of take-home pay. No official limit was found",
    "Stamp duty and registration together, 5-7% of the price (NITI Aayog, the government's policy institute, December 2025); each state sets its own. We use the top of the range",
    "Our assumption: a 20-year loan",
    "Central Statistics Office",
    "Hourly pay in industry and services",
    "Statistics Austria",
    "Statistics Netherlands",
    "Top-up insurance is in. The compulsory one is not.",
    "Statistics Spain (INE)",
    "Statistics Portugal",
    "Statistics Sweden",
    "Statistics Poland",
    "new home loans to households, all fixation periods (annualised agreed rate)",
    "average full-time wage, all ages",
    "Our assumption, used for every country that sets no such rule: the loan payment at most 35% of take-home pay",
    "Our assumption, used for every country that sets no such rule: above 40% of take-home pay is too much",
    "Our assumption, used for every country that sets no such rule: own funds of 20% of the price, plus the buying costs",
    "Our assumption, used for every country that sets no such rule: a loan over 25 years, repaid in equal monthly amounts",
    "Our assumption, used for every country that sets no such rule: the rate stays the same for the first 5 years",
    "Our assumption, used for every country that sets no such rule: taxes and fees when buying of about 5% of the price; the real figure depends on the region and the home",
    "Assumption: agent and legal fees of about 3% of the price when selling",
    "Assumption: prices and rents rise with the central bank's inflation goal (European Central Bank, Riksbank, Bank of Canada and Bank of Japan 2%, Narodowy Bank Polski 2.5%, Banco Central do Brasil 3%; China: the government's consumer price goal of about 2%)",
    "new real-estate loans to households, market and regulated rates, without the inflation or reference-rate adjustment added to the balance",
    "people aged 25 to 39 with work, average usual monthly earnings from the main job, times 12",
    "new uninsured mortgage, rate fixed for 5 years or more",
    "new personal housing loans (weighted average, quarter's last month)",
    "average wage in urban non-private units (state and large firms in towns), all ages",
    "employees aged 25 to 34, part-time and part-year included, mean gross yearly earnings",
    "High Council for Financial Stability (HCSF), decision D-HCSF-2021-7, binding since January 2022: loan payments, insurance included, at most 35% of net income",
    "HCSF decision D-HCSF-2021-7: banks may go above 35% for only 20% of their new loans, mostly first homes; we count 35% as the limit",
    "Our assumption: French banks usually ask for about 10% of the price as own funds, enough to pay the notary fees",
    "HCSF decision D-HCSF-2021-7: at most 25 years (27 for a new home)",
    "Most French home loans have a rate fixed for the whole loan (Banque de France)",
    "Notaires de France: buying an older home costs about 7% to 8% of the price in transfer taxes and notary fees (about 2% to 3% for a new home)",
    "Our assumption: an agent's fee of about 5% of the price when selling",
    "Central Bank of Ireland mortgage measures: first-time buyers may borrow up to 90% of the price",
    "Our assumption: a 30-year loan, common for first-time buyers in Ireland",
    "Our assumption: the rate is fixed for 4 years",
    "Our assumption: legal, valuation and survey fees of about 1% of the price",
    "Our assumption: agent and legal fees of about 2% of the price when selling",
    "Central Bank of Ireland mortgage measures (since January 2023): first-time buyers may borrow up to 4 times their yearly pay before tax; banks may go higher for some loans",
    "Irish stamp duty on homes (Revenue): 1% up to €1 million",
    "full-time employees aged 25 to 34, private firms of 10 or more: mean June pay times 12 plus bonuses",
    "people aged 25 to 34 with a wage, part-time and part-year included, median yearly wage",
    "Our assumption: the loan payment at most 35% of take-home pay. Dutch lenders follow tables set each year by the government (Nibud housing-cost ratios) by income and rate; they are not modelled here",
    "Dutch mortgage rules (Tijdelijke regeling hypothecair krediet): a loan of up to 100% of the home's value; the buying costs come from savings",
    "Revenue Agency property market observatory and Italian Banking Association (Rapporto Immobiliare 2026): a home counts as affordable when the loan payment takes at most 30% of a household's disposable income. No law sets a limit",
    "Our assumption: above 35% of take-home pay is too much; Italian banks usually stop at about a third of income",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): in 2025 loans covered about 79% of the value of the homes bought with one, so buyers brought about a fifth themselves",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): new home loans ran 25.6 years on average in 2025",
    "Our estimate: about 6% of the price. A first home bought from a private seller pays 2% registration tax on its land-registry value, usually far below the price, plus €50 mortgage and €50 cadastral tax (Revenue Agency); notary fees of about 1.5% to 2.5%; and an agent's fee of about 3% plus VAT, which in Italy the buyer pays too. A second home pays 9%; a new first home bought from a builder pays VAT of 4% instead",
    "Our assumption: an agent's fee of about 3% plus 22% VAT when selling",
    "Our assumption: the loan payment at most 35% of take-home pay. Japan Housing Finance Agency, Flat 35: all loan payments at most 35% of yearly pay before tax (30% below ¥4 million); private banks set their own tests",
    "Japan Housing Finance Agency, Flat 35: a home loan of up to 35 years, the usual length in Japan",
    "Our estimate: about 7% of the price for a pre-owned flat. The agent's fee is at most 3% of the price plus ¥60,000 plus consumption tax (Ministry of Land, Infrastructure, Transport and Tourism ceiling); registration and licence tax, real estate acquisition tax and stamp duty are charged on the assessed value, below the price (National Tax Agency); loan fees and insurance come on top",
    "Our assumption: the agent's fee when selling, at most 3% plus ¥60,000 plus consumption tax",
    "Dutch tax law (Wet IB 2001, art. 3.119c): mortgage interest is deductible only on a loan repaid in full within 30 years. The deduction itself is not counted here",
    "Our assumption: the rate is fixed for 10 years, the most common Dutch choice",
    "Our assumption: notary, valuation and advice fees of about 1% of the price",
    "Our assumption: agent fees of about 1.5% of the price when selling",
    "Dutch transfer tax (Wet op belastingen van rechtsverkeer, art. 14): 2% on a home the buyer will live in",
    "Dutch transfer tax, starters' exemption 2026 (art. 15, first paragraph, under p): a buyer under 35 pays none on a first home worth up to €555,000",
    "employees aged 25 to 34, mean monthly salary at full time, times 12",
    "Act on Tax on Civil Law Transactions (art. 7): 2% transfer tax on secondary-market purchases. First-time buyers are exempt under art. 9 pkt 17 since 31 August 2023; primary-market purchases carry VAT instead",
    "Andalusia property transfer tax on resale homes: 7% (reduced 3.5% exists for qualifying under-35 buyers up to price caps)",
    "Assumption: prices and rents rise with the Bank of Canada's 2% inflation-control target midpoint",
    "Assumption: prices and rents rise with the National Bank of Poland's continuous inflation target (2.5%)",
    "Assumption: prices and rents rise with the Riksbank inflation target of 2% a year",
    "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)",
    "Assumption: prices and rents rise with the euro-area inflation goal (2%)",
    "Assumption: typical Austrian seller estate-agent commission (3% plus 20% VAT)",
    "Assumption: typical Canadian seller brokerage commission and legal costs, about 5% of the price",
    "Assumption: typical estate-agent fee paid by the seller in Poland (no statutory rate)",
    "Assumption: typical estate-agent fee paid by the seller in Spain (about 3-5% plus VAT; no statutory rate)",
    "Assumption: typical estate-agent fee paid by the seller when selling",
    "Assumption: typical estate-agent fee paid by the seller when selling (no statutory rate)",
    "Assumption: typical legal, title insurance and closing disbursements (about CAD 1,500)",
    "Assumption: upkeep allowance of 1% of price a year (tenant-owned flats also pay a monthly association fee)",
    "Austrian mortgages mix fixed and variable terms; the European Central Bank rate shown covers all fixation periods",
    "Banco de España prudence guideline: monthly debt payments (mortgage plus other debts) should stay within 30-35% of net monthly income; no statutory cap applies",
    "Banco de Portugal macroprudential guideline: average new-loan maturity convergence target of 30 years. Maximum allowed maturity is 40 years for borrowers aged 35 or under and 35 years for borrowers over 35 (Recommendation n. 1/2026)",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (effective 1 August 2026): limit on debt payments lowered from 50% to 45% of net monthly income, with up to 10% of new lending volume per half-year permitted above the limit as documented exceptions",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: loans of at most 90% of the home's value for a main residence (80% for other purposes), measured on the lower of purchase price and bank valuation",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 35 years where the oldest borrower is over 35",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 40 years where the oldest borrower is aged 35 or under",
    "Bank of Canada rate shown is for residential mortgages fixed for 5 years and over",
    "Bizkaia (Basque Country) property transfer tax on residential homes: 4% (2.5% reduced rate exists for qualifying main homes/families)",
    "Buyer's purchase-deed notary fee (Real Decreto 1426/1989), land registry fee (Real Decreto 1427/1989), paperwork agency and appraisal under Law 5/2019 (the bank pays the loan deed, its registry, paperwork agency and stamp duty); typically about 1.0-1.5% of the price",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: housing costs at most 39% of gross household income. We hold only the loan payment at the test rate against it; property tax and heating, which the official test adds, have no official figure for each city and are left out, so the real limit is lower",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: total debt service (housing costs plus all other debts) at most 44% of gross household income",
    "Casa Pronta one-stop deed service (Institute of Registries and Notary) statutory fee: EUR 700 for purchase plus mortgage registration (EUR 375 for purchase only), single property; does not include bank appraisal or mortgage arrangement fees",
    "Catalonia property transfer tax on resale homes, by slices of the price: 10% up to EUR 600,000 (11% EUR 600,000-900,000, 12% EUR 900,000-1,500,000, 13% over EUR 1,500,000; reduced 5% exists for qualifying under-35 buyers)",
    "Comunidad de Madrid property transfer tax on resale homes: 6% (a 10% rebate on tax applies for main homes up to EUR 250,000, not modelled)",
    "Comunitat Valenciana property transfer tax on resale homes: 9% from 1 June 2026 (Law 5/2025; 11% over EUR 1,000,000; reduced 6% exists for qualifying under-35 buyers)",
    "Equivalent linear term at the statutory 2% annual amortisation above 70% of the home's value (no statutory final maturity; amortisation drops to 1% between 50% and 70% and to 0% at or below 50%)",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending: supervisory maximum maturity benchmark of 35 years",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending (26 June 2025, after the binding home-lending regulation expired on 30 June 2025): non-binding supervisory benchmark of 40% debt-service-to-net-income (including 13th/14th salaries); banks may deviate with documented credit assessment",
    "Federal insured-mortgage purchase price cap (raised from CAD 1.0M to CAD 1.5M effective Dec 15, 2024)",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 1: 1.1% land-register ownership entry fee (temporary main-home exemption expired 30 June 2026); a 1.2% lien fee also applies on any mortgage registered",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 4: 1.2% land-register mortgage lien fee on the registered lien amount (temporary main-home exemption expired 30 June 2026)",
    "Real Estate Transfer Tax Act 1987 (Grunderwerbsteuergesetz) s.7: standard real estate transfer tax of 3.5% of the purchase price",
    "National Statistics Institute, mortgage statistics (2025-2026): about 63-64% of new residential mortgages are fixed-rate for the full term; the European Central Bank rate shown covers all fixations",
    "National Statistics Institute, mortgage statistics (2025-2026): average term of newly originated residential mortgages is about 25 years (up to 30 years standard maximum)",
    "Immobilienmaklerverordnung maximum buyer commission above EUR 48,448.52: 3% plus 20% VAT = 3.6% (when an agent is involved)",
    "Stamp duty (Imposto do Selo, General Stamp Duty Table item 1.1): 0.8% on acquisition price (or the property's tax value if higher). Exempt up to EUR 330,539 for eligible first-home buyers aged 35 or under under the young buyers' relief (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Separate 0.6% stamp duty on mortgage principal (>5 yr) is not included in the acquisition share",
    "In Spain the seller normally pays the estate-agent commission on resale homes; no statutory fee is imposed on buyers",
    "Polish Financial Supervision Authority, Recommendation S (7.2): recommended repayment term and mandatory creditworthiness-test cap of 25 years (contracts may run up to 35 years, but affordability must still pass on a 25-year schedule)",
    "Polish Financial Supervision Authority, Recommendation S (Resolution 242/2023): loans standardly capped at 80% of the home's value (20% deposit); 90% (10% deposit) allowed only with additional collateral or insurance for the portion above 80%",
    "Polish Financial Supervision Authority, Recommendation S: prudential guideline on debt payments against income, typically 40-50% of net income tested with an interest-rate stress buffer; we use 40% conservatively",
    "Lag (2026:226) om begränsning av bostadskrediter § 4 (in force 1 April 2026): loans for buying a home may cover at most 90% of market value (raised from 85%; top-ups capped at 80% under § 5)",
    "Lag (2026:226) § 7: loans above 70% of market value must be repaid by at least 2% a year (1% between 50% and 70%); the former extra 1% debt-to-income surcharge above 4.5 times gross pay was repealed on 1 April 2026",
    "Lantmäteriet lagfart stamp duty for freehold houses (småhus) only: 1.5% of price (or tax value if higher) plus 825 SEK fee; does not apply to tenant-owned flats",
    "Lantmäteriet pantbrev stamp duty for new mortgage deeds on freehold houses (småhus) only: 2.0% of new deed amount plus 375 SEK fee; does not apply to tenant-owned flats",
    "Maximum notary tariff under Ministry of Justice Regulation of 28 June 2004 (Dz.U. 2024 poz. 1566): PLN 1,010 + 0.4% above PLN 60,000 (up to PLN 1,000,000) plus 23% VAT and court registration fees (~0.5% typical estimate)",
    "Minimum insured down payment on the first CAD 500,000 of the purchase price (Canada Mortgage and Housing Corporation and federal rules)",
    "Minimum insured down payment on the portion from CAD 500,000 to CAD 1,500,000 (effective Dec 15, 2024)",
    "Most Swedish home loans carry a 3-month variable rate; the European Central Bank series shown covers all fixation periods",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): 2 percentage points added to the contract rate when contract rate + 2% exceeds 5.25%",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): the greater of the mortgage contract rate plus 2% or the 5.25% floor",
    "Our assumption: no statutory payment-to-income cap exists in Sweden; banks run a stressed disposable-income test (kvar-att-leva-på). 40% of take-home pay is used as an estimate",
    "Polish mortgages are variable or periodically fixed (typically 5 years); the European Central Bank rate shown covers all fixation periods",
    "Portuguese mortgages are predominantly variable or mixed-rate; the European Central Bank rate shown covers all fixation periods",
    "Real Decreto 716/2009 (implementing Law 2/1981): eligible covered-bond residential mortgages generally lend up to 80% of appraised value, so buyers typically bring a 20% deposit plus buying costs",
    "Standard 25-year amortization for uninsured/conventional loans; 30 years is available for first-time buyers and new builds on insured mortgages since Dec 15, 2024",
    "Standard uninsured conventional mortgage down payment of 20%. With mortgage insurance from the Canada Mortgage and Housing Corporation (homes up to CAD 1.5M since Dec 15, 2024): 5% on the first CAD 500,000 and 10% on CAD 500,000 to 1,500,000",
    "Typical buyer assumption: 20% own funds plus buying costs. Circular 02/2025 of the Austrian Financial Market Authority sets a benchmark of loans up to 90% of the home's value (10% minimum own funds plus buying costs), and Austrian banks commonly ask for 20%",
    "Typical lawyer/notary contract drafting and escrow fee, about 1.5-2.0% of the price plus 20% VAT; we use 2.0%",
    "Typical tenant-owned flat (bostadsrätt) association fees in 2026: transfer fee 2.5% of price base amount (1,480 SEK) plus pledge fee 1.0% (592 SEK). No lagfart or pantbrev stamp duty applies to tenant-owned flats",
    "all-ages full-time equivalent average annual wage, gross",
  ] as const),
};

export type Widen<T> = T extends (...args: infer A) => infer R
  ? (...args: A) => Widen<R>
  : T extends string
    ? string
    : T extends readonly (infer E)[]
      ? Widen<E>[]
      : { [K in keyof T]: Widen<T[K]> };
export type Dictionary = Widen<typeof en>;
export type PagesDictionary = Widen<typeof enPages>;

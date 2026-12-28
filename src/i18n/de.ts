/**
 * German (Germany), informal "du". Same keys as en.ts; see the notes there.
 * One word for one thing: Gehalt (pay), Netto (take-home), Gehaltserhöhung, im Schnitt, Lebenskosten, Miete, Immobilie,
 * Kaufpreis, Jahresgehälter, Kredit, Eigenkapital, Erspartes, Jobsuche, offene Stellen, amtlich, nur Städte.
 */
import type { Dictionary, PagesDictionary } from "./en";

const plural = new Intl.PluralRules("de-DE");
const one = (n: number) => plural.select(n) === "one";
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** "stiegen" or "sanken", for the plural "die Lebenskosten". */
const costsMoved = (down: boolean) => (down ? "sanken" : "stiegen");
/** "stieg um 4 %" or "sank um 4 %", for the singular "das Gehalt". */
const payMoved = (down: boolean, size: string) => `${down ? "sank" : "stieg"} um ${size}`;

/** What grey means where a chart holds both kinds of it. The key of a chart says it alone; a caption with no swatch names the colour. */
const EITHER = "etwa gleich, oder zwei amtliche Gehaltszahlen weichen voneinander ab";

export const de: Dictionary = {
  site: {
    name: "Starting Out Atlas",
    tagline: "Der offene Datenatlas zum Start ins Erwachsenenleben",
    line: (countries) => `Job, Gehalt und Wohnen für junge Leute seit 2019 in ${countries} Ländern`,
    skip: "Zum Inhalt springen",
    languageButton: (name) => `Sprache: ${name}`,
  },
  pages: { label: "Kapitel", job: "Job finden", pay: "Geld & Miete", home: "Eigenheim" },
  /** The form behind "Fehler melden" (components/Feedback.tsx). */
  feedback: {
    title: "Schreib uns",
    category: "Worum geht es?",
    categories: { data_error: "Eine Zahl wirkt falsch", country_request: "Ein Land oder ein Datensatz fehlt", ui_bug: "Etwas funktioniert nicht", idea: "Eine Idee" },
    country: "Land",
    noCountry: "Kein bestimmtes Land",
    leftOut: "Noch nicht auf der Seite",
    place: "Welcher Teil der Seite?",
    places: { sources: "Methode und Quellen", site: "Die ganze Seite" },
    note: "Deine Nachricht",
    left: (n, count) => `${n} ${count === 1 ? "Zeichen übrig" : "Zeichen übrig"}`,
    link: "Link zu einer Quelle (freiwillig)",
    privacy: "Anonyme Nachricht – bitte ohne Namen und Kontaktdaten.",
    careful: "Keine Cookies gespeichert · Spamschutz von Cloudflare.",
    send: "Senden",
    sending: "Wird gesendet…",
    tooShort: (n) => `Schreib mindestens ${n} Zeichen.`,
    badLink: (n) => `Gib eine ganze Adresse an, die mit https:// beginnt und höchstens ${n} Zeichen hat, oder lass das Feld leer.`,
    check: "Die Roboter-Prüfung ist noch nicht fertig. Warte kurz und sende dann noch einmal.",
    refused: {
      invalid: "Das konnte nicht angenommen werden. Prüfe Nachricht und Link und sende noch einmal.",
      robot: "Die Roboter-Prüfung hat nicht geklappt. Bitte versuch es noch einmal.",
      busy: "Gerade kommen viele Nachrichten an. Warte eine Minute und sende noch einmal.",
      failed: "Deine Nachricht konnte gerade nicht gesendet werden. Sie ist noch da: Versuch es gleich noch einmal.",
      not_connected: "Das Senden ist in dieser Kopie der Seite noch nicht eingerichtet. Es wurde nichts gesendet.",
    },
    copy: "Nachricht kopieren",
    copied: "Kopiert",
    thanks: "Danke. Deine Nachricht wurde gesendet.",
  },
  common: {
    yourCountry: "Dein Land",
    otherCountries: "Andere Länder",
    since2019: "seit 2019",
    sinceYear: (year) => `seit ${year}`,
    sameAs2019: "Wie 2019",
    sameAsYear: (year) => `Wie ${year}`,
    aboutSame: "Etwa gleich",
    noChange: "gleich",
    barFor: (name, value) => `Balken, ${name}: ${value}`,
    sources: (names) => `Quellen: ${names}`,
    details: "Details",
    detailsAbout: (title) => `Details: ${title}`,
    close: "Schließen",
    report: "Fehler melden",
    updated: "Daten aktualisiert",
    next: (label) => `Weiter: ${label}`,
    allEstimates: "Alle Werte hier sind unsere Schätzungen aus amtlichen Zahlen",
    noFigureList: (names) => `Keine Zahl: ${names}`,
    noFigureFor: (country) => `${country}: keine Zahl.`,
    noFigure: "keine Zahl",
    moreThan: (size) => `mehr als ${size}`,
  },
  legend: {
    better: (year) => `Leichter als ${year}`, worse: (year) => `Schwerer als ${year}`, same: "Etwa gleich", sameOrSplit: EITHER.charAt(0).toUpperCase() + EITHER.slice(1),
    line: (year) => `Stand ${year}`,
    barIsLatest: "Balken & Zahl = aktuell",
    barIsYear: "Balken = jeweiliges Jahr",
  },
  flip: {
    factCheck: "Faktencheck",
    flipToTrend: (s) => `Trend ${s} ansehen`,
    backToSummary: "Zur Übersicht",
    dragHint: "Über Jahre ziehen zum Prüfen",
    scrubHintPinned: "Außen tippen für neuesten Stand",
    baselineLegend: (y, v) => `Basis ${y} (${v})`,
    baselineTag: (y) => `Basis ${y}`,
    baselineShort: (y, v) => `${y}: ${v}`,
    now: "Jetzt",
    word: { better: "Leichter", worse: "Schwerer", same: "Etwa gleich" },
    worked: {
      pay: (base, amount, sign, hours) => `Angenommen, du hast 2019 ${base} im Monat verdient${hours ? " und arbeitest gleich viele Stunden" : ""}. Heute ${sign === 0 ? "bleibt davon nach denselben Ausgaben gleich viel" : `bleiben davon nach denselben Ausgaben ${amount} ${sign > 0 ? "mehr" : "weniger"}`} übrig.`,
      rent: (now, of, was, up) => `${now} von jeden ${of} Gehalt gehen in unserem Beispiel für Miete drauf${up === null ? ", so viel wie 2019" : `; 2019 waren es ${was}`}`,
      buyLoan: (now, of, was, up) => `${now} von jeden ${of} Gehalt gehen in unserem Beispiel an einen neuen Immobilienkredit${up === null ? ", so viel wie 2019" : `; 2019 waren es ${was}`}`,
      buyPrice: (who) => `Gehalt für dasselbe Zuhause in unserem Beispiel · ${who}`,
    },
    exampleWas: {
      rent: (y, v) => `Wir lassen jedes Land ${y} bei einer Miete von ${v} des Gehalts starten, damit sich die Länder fair vergleichen lassen.`,
      buyLoan: (y, v) => `Wir lassen jedes Land ${y} bei einer Kreditrate von ${v} des Gehalts starten, damit sich die Länder fair vergleichen lassen.`,
      buyPrice: (y, v) => `Wir lassen jedes Land ${y} bei einem Zuhause für ${v} starten, damit sich die Länder fair vergleichen lassen.`,
    },
    exampleLegend: (y, v) => `Unser Beispiel, ${y} (${v})`,
    fromShort: (y, v) => `Von ${v} im Jahr ${y}`,
    allAgesUnlessNoted: "Alle Altersgruppen, wenn nicht anders vermerkt",
    homeExample: (n, y) => `Beispielimmobilie überall: ${n} Jahresgehälter im Jahr ${y}`,
    withSince: (delta, since) => `${delta} ${since}`,
    units: { per1000: (n) => `je ${n}`, inEvery: (n) => `von je ${n}`, perJobs: (_n) => "Suchende je offene Stelle", people: "Menschen", jobs: "Stellen" },
    heroWho: {
      jobless_per_1000: (a) => `Menschen im Alter von ${a} suchen Arbeit`,
      jobless_per_1000_25_34: (a) => `Menschen im Alter von ${a} suchen Arbeit`,
      long_jobless_per_1000: (a) => `Menschen im Alter von ${a} suchen seit einem Jahr oder länger Arbeit`,
      neet_per_1000: (a) => `Menschen im Alter von ${a} sind weder in Arbeit noch in Ausbildung`,
      openings: "Suchende, alle Altersgruppen",
      heads: (a) => `im Alter von ${a} auf Jobsuche`,
    },
    pills: {
      pendingSource: (source) => `Ausstehend: ${source}`,
      urbanOnly: "Nur Städte",
      iloEstimate: "ILO-Schätzung",
      differentRule: "Andere Zählweise",
      shownTo: (year) => `Bis ${year}`,
      priceOnly: "Nur Kaufpreis",
      splitCounts: "Zwei Gehaltszahlen uneins",
    },
    keptPaceHighInflation: (pct) => `Trotz ${pct} Preisanstieg`,
    breakBadge: "Umfragemethode geändert",
    noTrend: "Zu wenige Jahre für einen Trend",
    compareAll: (count) => `Alle ${count} Länder`,
    compareCountryTitle: (country, ages) => `${country}: ${ages} Jahre`,
    compareOpeningsTitle: "Jobsuchende und offene Stellen",
    compareInflationTitle: (country) => `${country}: Jahr für Jahr`,
    compareCountsTitle: (office) => `Was ${office} mitzählt`,
    compareLatest: (period) => `Aktuell: ${period}`,
    compareTick: (year) => `Marke = ${year}`,
    markExplain: {
      estimate: "Aus amtlichen Zahlen berechnet statt aus einer einzelnen Umfrage.",
      provisional: "Frühe amtliche Veröffentlichung; spätere Korrektur möglich.",
    },
    footnote: {
      estimate: "Schätzung: aus amtlichen Zahlen berechnet.",
      provisional: "Vorläufig: frühe amtliche Veröffentlichung, noch änderbar.",
    },
    sourcesHeading: "Quellen & Methodik",
    officialSources: "Amtliche Statistikquellen",
    metaLabels: {
      ageGroup: "Altersgruppe",
      coverage: "Abdeckung",
      baseline: "Basis 2019",
      latest: "Aktuell",
      status: "Art der Zahl",
      updated: "Zuletzt aktualisiert",
      currency: "Währung",
      payGroup: "Gehaltsgruppe",
      basket: "Warenkorb",
    },
    studentsIncluded: "Studierende eingeschlossen",
    studentsExcluded: "Weder in Arbeit noch Ausbildung",
    allAgesCoverage: "Alle Altersgruppen (freie Stellen ohne Altersangabe)",
    statusOfficial: "Amtliche Umfrage",
    statusJobCentres: "Öffentliche Arbeitsvermittlung",
    provisionalNote: "Diese Zahl ist vorläufig und kann sich noch ändern.",
    reportTitle: "Fehler melden",
    reportPrompt: "Eine Zahl oder Übersetzung wirkt falsch? Melde sie für dieses Land und diese Ansicht.",
    reportPromptShort: "Zahl oder Übersetzung falsch?",
    reportCta: "Zahl melden",
    selectorLabel: "Altersgruppe oder Kennzahl wählen",
    sliceLabels: {
      ages1524: "15–24 Jahre",
      ages2534: "25–34 Jahre",
      ages1534: "15–34 Jahre",
      long1524: "1+ J. · 15–24",
      neet1524: "Ohne Job/Schule",
      inflationCosts: "Deine Kosten",
      inflationCounts: "Was mitzählt",
      buyLoan: "Kreditrate",
      buyPrice: "Kaufpreis",
    },
    subtitles: {
      jobless_per_1000: (a) => `je 1.000 (${a} Jahre) auf Jobsuche`,
      jobless_per_1000_25_34: (a) => `je 1.000 (${a} Jahre) auf Jobsuche`,
      long_jobless_per_1000: (a) => `je 1.000 (${a} Jahre) seit 1+ Jahr suchend`,
      neet_per_1000: (a) => `je 1.000 (${a} Jahre) ohne Arbeit oder Ausbildung`,
      openings: (_t) => "Arbeitssuchende je offene Stelle (alle Altersgruppen)",
      heads: (a) => `Menschen (${a} Jahre) auf Jobsuche`,
      pay: (base, who) => `im Monat von ${base} Gehalt (2019), nach denselben Lebenskosten · ${who}`,
      rent: (who) => `des Gehalts gehen für Miete drauf · ${who}`,
      buyLoan: (who) => `des Gehalts für einen neuen Immobilienkredit · ${who}`,
      buyPrice: (who) => `Gehalt für eine Immobilie im Wert von 5 Jahresgehältern (2019) · ${who}`,
      inflation: (base) => `im Monat heute für das, was 2019 ${base} kostete`,
    },
    chartUnits: {
      per1000: (a) => `Auf Arbeitssuche, je 1.000 · ${a} Jahre`,
      openings: (_t) => "Arbeitssuchende je offene Stelle · Alle Altersgruppen",
      people: (a) => `Personen · ${a} Jahre`,
      pay: (currency, who) => `${currency} in Preisen von 2019 · ${who}`,
      rent: (who) => `% vom Gehalt · ${who}`,
      buyLoan: (who) => `% vom Gehalt · ${who}`,
      buyPrice: (who) => `Jahresgehälter · ${who}`,
      inflation: (base) => `Was 2019 ${base} kostete, im Monat`,
    },
    compareScope: {
      hunting: (ages, students) => `Je 1.000 (${ages} Jahre)${students ? " · Studierende mitgezählt" : ""}`,
      openings: (_ten) => "Menschen je offene Stelle · Alle Altersgruppen",
      pay: () => `Unser Beispiel: 2019 ab 1.000 im Monat · Landeswährung`,
      rent: () => `Unser Beispiel: 2019 ab 1.000 im Monat, davon 30\u00a0% Miete · Landeswährung`,
      buyLoan: () => `Unser Beispiel: 2019 ab 1.000 im Monat, davon 30\u00a0% für einen neuen Kredit · Landeswährung`,
      buyPrice: () => `Kaufpreis in Jahresgehältern · 5 (2019)`,
      jobCountry: (latest) => `${latest} · Jobsuchende`,
      jobCountryOpenings: (latest, _ten, baseline) => `${latest} · Je offene Stelle · ${baseline}`,
      inflationCosts: (base, from) => `${base}/Monat (${from}) · Landeswährung`,
      inflationCounts: () => `Amtlicher Verbraucherpreis-Warenkorb`,
    },
    // "von" takes the dative: "von 5 Jahren gestiegen", never "von 5 Jahre".
    dirPhrase: (d, w) => { const v = w.replace(/(\s)Jahre$/, "$1Jahren"); return d === "up" ? `von ${v} gestiegen` : d === "down" ? `von ${v} gesunken` : `unverändert bei ${v}`; },
    dirFromBase: (d, w, y) => (d === "up" ? `gestiegen, ${y}: ${w}` : d === "down" ? `gesunken, ${y}: ${w}` : `gleich wie ${y}: ${w}`),
    fact: {
      rateHeadline: (p) =>
        `In **${p.worse} von ${p.total} vergleichbaren Ländern** _${p.more}_ als **2019** — ${p.inCountry} **${p.value} je ${p.per}** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rateMissing: (p) =>
        `In **${p.worse} von ${p.total} vergleichbaren Ländern** _${p.more}_ als **2019** — **${p.country}** ${/^die (USA|Niederlande)$/i.test(p.country) ? "haben" : "hat"} hierfür _keine vergleichbare Zahl_.`,
      rateScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}** ${p.inCountry}: **${p.value}** _${p.subtitle}_ (_Basis 2019_).`
          : `**${capital(p.when)}** ${p.inCountry}: **${p.value}** _${p.subtitle}_ (_${p.dir}_).`,
      openingsHeadline: (p) =>
        `In **${p.all ? `allen ${p.total}` : `${p.rose} von ${p.total}`} vergleichbaren Ländern** bewerben sich mehr Menschen um _jede offene Stelle_ als **2019** — ${p.inCountry} **${p.value} je Stelle** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      openingsMissing: (p) =>
        `In **${p.all ? `allen ${p.total}` : `${p.rose} von ${p.total}`} vergleichbaren Ländern** bewerben sich mehr Menschen um _jede offene Stelle_ als **2019** — **${p.country}** ${/^die (USA|Niederlande)$/i.test(p.country) ? "haben" : "hat"} _keine vergleichbare Zahl_.`,
      openingsScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}** kamen ${p.inCountry} **${p.value} Menschen** auf _jede offene Stelle_ (_Basis 2019_).`
          : `**${capital(p.when)}** kamen ${p.inCountry} **${p.value} Menschen** auf _jede offene Stelle_ (_${p.dir}_).`,
      countryHeadline: (p) =>
        p.isBase
          ? `${capital(p.inCountry)} suchten **${p.when}** **${p.value}** Menschen (${p.ages} Jahre) _Arbeit_ (_Basis 2019_).`
          : `${capital(p.inCountry)} suchten **${p.when}** **${p.value}** Menschen (${p.ages} Jahre) _Arbeit_ (_${p.dir}_).`,
      countryMissing: (p) =>
        `**${capital(p.country)}** ${/^die (USA|Niederlande)$/i.test(p.country) ? "haben" : "hat"} _keine vergleichbare Zahl_ für ${p.ages} Jahre.`,
      payHeadline: (p) => {
        const prices = p.cpiPct && p.tone === "same" ? ` stiegen die Preise um **${p.cpiPct}**, und das Gehalt hielt nur Schritt:` : p.cpiPct && p.tone === "worse" ? ` stiegen die Preise um **${p.cpiPct}**, und das Gehalt blieb zurück:` : ":";
        const now = !p.gap
          ? `Das Beispielgehalt: **${p.result}** im Monat`
          : `Ein Gehalt von **${p.base}** im Monat aus 2019, gestiegen wie der Durchschnittslohn, ${p.gap.sign > 0 ? `lässt nach denselben Lebenskosten heute **${p.gap.amount}** im Monat übrig` : p.gap.sign < 0 ? `reicht heute um **${p.gap.amount}** im Monat nicht für dieselben Lebenskosten` : "deckt heute gerade dieselben Lebenskosten, ohne Rest"}`;
        return `Seit **2019** ist das Gehalt in **${p.up} von ${p.total} vergleichbaren Ländern** stärker gestiegen als die Lebenskosten, in **${p.down}** blieb es zurück. ${capital(p.inCountry)}${prices} ${now}${p.caveat ? ` (_${p.caveat}_)` : ""}.`;
      },
      payScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}** ging das Beispielgehalt ${p.inCountry} ganz für die Lebenskosten drauf (_Basis 2019_).`
          : `**${capital(p.when)}**, Beispielgehalt ${p.inCountry} nach denselben Lebenskosten: **${p.value}** (_${p.dir}_).`,
      rentHeadline: (p) =>
        `Die Miete macht in **${p.leadCount} von ${p.total} vergleichbaren Ländern** **${p.more ? "mehr" : "weniger"}** vom Gehalt aus als **2019** — ${p.inCountry}: **${p.value}** des Gehalts in unserem Beispiel (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rentMissing: (p) =>
        `Die Miete macht in **${p.leadCount} von ${p.total} vergleichbaren Ländern** **${p.more ? "mehr" : "weniger"}** vom Gehalt aus als **2019** — **${p.country}** ${/^die (USA|Niederlande)$/i.test(p.country) ? "haben" : "hat"} _keine vergleichbare Mietreihe_.`,
      rentScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}** gingen ${p.inCountry} **${p.value}** des Gehalts für Miete drauf in unserem Beispiel (_Basis 2019_).`
          : `**${capital(p.when)}** gingen ${p.inCountry} **${p.value}** des Gehalts für Miete drauf in unserem Beispiel (_${p.dir}_).`,
      buyLoanHeadline: (p) =>
        p.priceOnly
          ? `Ein neuer Immobilienkredit kostet in **${p.up} von ${p.total} vergleichbaren Ländern** mehr vom Gehalt als **2019** — ${p.inCountry} kostet eine Immobilie **${p.value}** Gehalt in unserem Beispiel (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`
          : `Ein neuer Immobilienkredit kostet in **${p.up} von ${p.total} vergleichbaren Ländern** mehr vom Gehalt als **2019** — ${p.inCountry}: **${p.value}** des Gehalts in unserem Beispiel (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyLoanScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}** ${p.priceOnly ? `kostete eine Immobilie ${p.inCountry} **${p.value}** Gehalt` : `kostete ein neuer Immobilienkredit ${p.inCountry} **${p.value}** des Gehalts`} in unserem Beispiel (_Basis 2019_).`
          : `**${capital(p.when)}** ${p.priceOnly ? `kostete eine Immobilie ${p.inCountry} **${p.value}** Gehalt` : `kostete ein neuer Immobilienkredit ${p.inCountry} **${p.value}** des Gehalts`} in unserem Beispiel (_${p.dir}_).`,
      buyPriceHeadline: (p) =>
        `Kaufpreise stiegen seit **2019** in **${p.up} von ${p.total} vergleichbaren Ländern** stärker als Gehälter — ${p.inCountry} kostet eine Immobilie **${p.value}** Gehalt in unserem Beispiel (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyPriceScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}** kostete eine Immobilie ${p.inCountry} **${p.value}** Gehalt in unserem Beispiel (_Basis 2019_).`
          : `**${capital(p.when)}** kostete eine Immobilie ${p.inCountry} **${p.value}** Gehalt in unserem Beispiel (_${p.dir}_).`,
      inflationCostsHeadline: (p) =>
        `${capital(p.inCountry)}: Lebenshaltung, die **2019** **${p.base}** im Monat kostete, kostete _${p.when}_ **${p.cost}**.`,
      inflationCostsScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}** lagen die monatlichen Lebenskosten ${p.inCountry} bei **${p.base}** (_Basis 2019_).`
          : `**${capital(p.when)}** kostete ${p.inCountry} das, was **2019** **${p.base}** gekostet hat, **${p.cost}** (_${p.dir}_).`,
      inflationCountsHeadline: (p) =>
        p.homeStated
          ? `${capital(p.inCountry)} zählt die amtliche Inflation _${p.rentUrbanOnly ? "nur städtische Mieten" : "deine Miete"}_ mit — und lässt _den Kaufpreis einer Immobilie_ **außen vor**.`
          : `${capital(p.inCountry)} zählt die amtliche Inflation _deine Miete_ mit; _eine amtliche Angabe zu Kaufpreisen gibt es nicht_.`,
    },
  },
  passport: {
    paths: {
      job: (ages) => `Von 1.000 (${ages} Jahre)`,
    },
    jobEstimate: "Diese Zahl ist eine Schätzung.",
    noRentSeries: "Wir haben keine amtliche Mietreihe ab 2019 gefunden, die sich vergleichen lässt.",
    otherCount: (result) => `Eine zweite amtliche Gehaltszahl, für andere Jahre: ${result}.`,
    secondPeriod: (period) => `Die zweite Gehaltszahl erfasst ${period}.`,
    before: "Vorheriges Land",
    after: "Nächstes Land",
    share: "Ticket teilen",
    shared: "Gespeichert",
    making: "Ticket wird erstellt…",
    sharedDone: "Geteilt",
    savedCopied: "In Downloads gespeichert · Link kopiert",
    savedOnly: "In Downloads gespeichert",
    seeYours: "Dein Land ansehen:",
    pricesIn: (period) => `Preise: ${period}`,
    sentence: (p) => `${p.where}: ${p.now}${p.what ? ` ${p.what}` : ""}${p.dir === "same" ? `, etwa so wie ${p.year}` : `; ${p.year} waren es ${p.was}`}.`,
    verdict: { better: "Leichter", worse: "Schwerer", same: "Gleich" },
    either: (a, b) => `${a} oder ${b}`,
    was: {
      job: (was) => `2019 waren es ${was}.`,
      pay: (_) => "2019 lagen Gehalt und Lebenskosten beide bei 1.000.",
      rent: (was) => `2019 waren es ${was}.`,
      buy: (was) => `2019 waren es ${was}.`,
    },
    /** A share ticket is read by someone else: no "your country", and nothing about what the page counts. */
    ticket: {
      estimate: "Eine Schätzung, keine Umfrage",
      broke: (last) => `Neue Umfrage: gezeigt bis ${last}`,
    },
    badges: {
      from16: "Umfrage ab 16 Jahren",
      secondPeriod: (period) => `zweite Zahl: ${period}`,
      otherCount: "zweite Zahl: andere Jahre",
    },
    meaning: {
      job: "Menschen im Alter von 15–24 Jahren ohne Job, die einen suchten, von je 1.000 in dem Alter.",
      pay: "Ein Beispiel: 1.000 brutto im Monat (2019), alles zum Leben gebraucht. Was nach der durchschnittlichen Erhöhung und gestiegenen Lebenskosten übrig bleibt oder fehlt.",
      rent: "Ein Beispiel: 300 Miete bei 1.000 brutto im Monat (2019), dann die durchschnittlichen Anstiege von Miete und Gehalt.",
      buy: "Ein Beispiel: ein neuer Immobilienkredit über 30 Jahre, der 2019 30\u00a0% des Gehalts kostete, zum Durchschnittszins jedes Jahres, dann die durchschnittlichen Anstiege von Kaufpreisen und Gehalt. Jahresgehälter: der Preis einer Immobilie, die 2019 fünf Jahresgehälter kostete.",
    },
  },
  handoff: {
    seen: {
      job: (p) => `${capital(p.inCountry)} suchten ${p.when} ${p.value} von je 1.000 Menschen (${p.ages} Jahre) einen Job, gegenüber ${p.was} im Jahr 2019.`,
      rent: (p) => `${capital(p.inCountry)} kostet Miete in unserem Beispiel ${p.value} des Gehalts, gegenüber ${p.was} im Jahr 2019.`,
      buy: (p) => `${capital(p.inCountry)} kostet ein neuer Immobilienkredit in unserem Beispiel ${p.value} des Gehalts; 2019 waren es ${p.was}.`,
    },
    plain: {
      job: (inCountry) => `Du hast den Arbeitsmarkt ${inCountry} gesehen.`,
      rent: (inCountry) => `Du hast Gehalt, Preise und Miete ${inCountry} gesehen.`,
      buy: (inCountry) => `Du hast gesehen, was eine Immobilie ${inCountry} kostet.`,
    },
    ask: {
      pay: "Wenn du einen Job hast: Hält das Gehalt mit Preisen und Miete mit?",
      home: "Kannst du dir von deinem Gehalt eine Immobilie leisten?",
      job: "Zurück zum Anfang: Ist es schwerer geworden, einen Job zu finden?",
    },
  },
  officialStatistics: "amtliche Statistik",
  unPopulation: "UN-Bevölkerungsdaten",
  unPopulationFull: "Vereinte Nationen, World Population Prospects",
  publishers: {
    oecd_taxing_wages: "OECD", br_tax_law_2026: "brasilianisches Steuerrecht", cn_tax_law: "chinesisches Steuerrecht", ibge_sidra_5437: "Statistikamt Brasiliens", cbs_prices: "Statistikamt der Niederlande", omi_report: "Immobilienmarkt-Beobachtungsstelle der italienischen Steuerbehörde", omi_rents: "Immobilienmarkt-Beobachtungsstelle der italienischen Steuerbehörde", mlit_reinfolib: "japanisches Ministerium für Land, Infrastruktur, Verkehr und Tourismus", estat_retail_rent: "Statistikamt Japans", cbs_housing_costs: "Statistikamt der Niederlande", dvf_stats: "französisches Immobilienverkaufsregister", carte_loyers: "französisches Umweltministerium", cso_rppr: "Statistikamt Irlands", cso_rtb_rents: "Residential Tenancies Board", ecb_deposits_eu_west: "Europäische Zentralbank",
    ilostat: "UN-Arbeitsorganisation", statcan: "Statistics Canada", statcan_jvws: "Statistics Canada", estat_japan: "Statistikbüro Japan", japan_cpi: "Statistikbüro Japan",
    eurostat: "Eurostat", eurostat_jvs: "Eurostat", eurostat_lci: "Eurostat", destatis_wage_index: "Deutsches Statistikamt", bls_jolts: "US Bureau of Labor Statistics", bls_cpi: "US Bureau of Labor Statistics", ons_vacancies: "Britisches Statistikamt", ons_lfs: "Britisches Statistikamt", ons_cpi: "Britisches Statistikamt",
    oecd_wages: "OECD", oecd_cpi: "OECD", nbs_wages: "Nationales Statistikamt Chinas", worldbank: "Weltbank", bis_rpp: "Bank für Internationalen Zahlungsausgleich",
    mospi_cpi: "Indiens Statistikamt", ibge_ipca: "Brasiliens Statistikamt",
    ecb_mir: "Europäische Zentralbank", snb_rates: "Schweizerische Nationalbank", rbi_walr: "Reserve Bank of India", boc_rates: "Kanadische Zentralbank", boe_rates: "Bank of England",
    berlin_gaa: "Gutachterausschuss Berlin", zurich_sales: "Stadt Zürich",
    geneva_ocstat: "Genfer Statistikamt", nhb_residex: "National Housing Bank",
    bfs_rents: "Schweizer Bundesamt für Statistik", uk_hpi_ftb: "HM Land Registry", uk_income_tax: "GOV.UK",
    uk_national_insurance: "GOV.UK", uk_stamp_duty: "GOV.UK", wales_ltt: "Walisische Regierung", scotland_lbtt: "Schottische Regierung", ons_pipr: "Britisches Statistikamt", india_income_tax: "Indiens Steuerbehörde", 
    census_acs_homes: "US Census Bureau", mhlw_openings: "Japans Arbeitsministerium", estat_bsws: "Japans Arbeitsministerium", census_hvs: "US Census Bureau", deutschlandatlas_rents: "Deutschlandatlas", nrw_boards: "Gutachterausschüsse Nordrhein-Westfalen", hamburg_board: "Gutachterausschuss Hamburg", brandenburg_board: "Gutachterausschüsse Brandenburg", luebeck_board: "Gutachterausschuss Lübeck", mospi_plfs_cities: "Indiens Statistikamt",
    bls_cps_earnings: "US-Arbeitsstatistikamt", ons_ashe6: "Britisches Statistikamt", ons_ashe8: "Britisches Statistikamt", ba_entgelt: "Bundesagentur für Arbeit", bfs_lse: "Schweizer Bundesamt für Statistik", cbs_income: "Statistikamt der Niederlande", scb_salary: "Statistikamt Schwedens", ine_eaes: "Spaniens Statistikamt", fhfa_nmdb: "US-Wohnungsfinanzaufsicht (FHFA)", bcb_sgs: "Zentralbank Brasiliens", pboc_mpr: "Chinesische Volksbank", de_tax_law_2026: "Deutsches Steuerrecht", us_tax_2026: "US-Steuerbehörden", estv_tax_calculator: "Eidgenössische Steuerverwaltung", scottish_income_tax: "GOV.UK", uk_student_loans: "GOV.UK", ecb_deposit_rates: "Europäische Zentralbank", boe_deposit_rates: "Bank of England", snb_deposit_rates: "Schweizerische Nationalbank", rbi_deposit_rates: "Reserve Bank of India", fdic_national_rates: "US-Einlagensicherung (FDIC)", bmf_fund_example: "Bundesfinanzministerium", fca_projection_rate: "Britische Finanzaufsicht", philadelphia_fed_spf: "Notenbank von Philadelphia", estv_return_estimate: "Eidgenössische Steuerverwaltung", epfo_interest_rate: "Indische Regierung", india_stamp_duty: "Registerämter der indischen Bundesstaaten", statat_vpi: "Statistik Austria", gus_cpi: "Statistikamt Polens", mospi_plfs: "Indiens Statistikamt",
    mivau_valor_tasado: "Spaniens Wohnungsministerium", mivau_serpavi: "Spaniens Wohnungsministerium", es_tax_law_2026: "Spanisches Steuerrecht", ecb_deposit_rates_es: "Europäische Zentralbank", esma_costs_perf_2025: "Europäische Wertpapieraufsicht",
    ine_prt_sales: "Statistikamt Portugals", ine_prt_rents: "Statistikamt Portugals", pt_tax_law_2026: "Portugiesisches Steuerrecht", pt_cimt_2026: "Portugiesisches Steuerrecht", on_ltt: "Finanzministerium von Ontario", toronto_mltt: "Stadt Toronto", bc_ptt: "Regierung von British Columbia", montreal_mutation: "Stadt Montreal", ab_land_titles: "Regierung von Alberta", ecb_deposit_rates_prt: "Europäische Zentralbank",
    statcan_census_homes: "Statistikamt Kanadas", statcan_cmhc_rents: "Statistikamt Kanadas und kanadische Wohnungsbaugesellschaft", ca_tax_law_2026: "Kanadisches Steuerrecht", boc_deposit_rates: "Kanadische Zentralbank", ifp_fpcanada_pag: "Kanadische Finanzplanungsinstitute",
    statistik_at_prices: "Statistik Austria", statistik_at_rents: "Statistik Austria", at_tax_law_2026: "Österreichisches Steuerrecht", ecb_deposit_rates_aut: "Europäische Zentralbank",
    nbp_barn: "Polnische Nationalbank", pl_tax_law_2026: "Polnisches Steuerrecht", ecb_deposit_rates_pol: "Europäische Zentralbank",
    scb_brf_prices: "Statistikamt Schwedens", census_acs_rooms: "US Census Bureau", statcan_census_bedrooms: "Statistikamt Kanadas", cso_ber_floor_area: "Statistikamt Irlands", geo_dvf: "französisches Immobilienverkaufsregister", ehs_stock_profile: "britisches Wohnungsministerium", cbs_stock_size: "Statistikamt der Niederlande", scb_dwelling_rooms: "Statistikamt Schwedens", se_tax_law_2026: "Schwedisches Steuerrecht", ecb_deposit_rates_swe: "Europäische Zentralbank", svensk_forsakring_prognos: "Schwedische Versicherungs- und Rentenstellen",
  },
  countries: {
    USA: { name: "USA", subject: "die USA", object: "die USA", in: "in den USA" },
    CAN: { name: "Kanada", subject: "Kanada", object: "Kanada", in: "in Kanada" },
    CHN: { name: "China", subject: "China", object: "China", in: "in China" },
    DEU: { name: "Deutschland", subject: "Deutschland", object: "Deutschland", in: "in Deutschland" },
    JPN: { name: "Japan", subject: "Japan", object: "Japan", in: "in Japan" },
    IND: { name: "Indien", subject: "Indien", object: "Indien", in: "in Indien" },
    GBR: { name: "Großbritannien", subject: "Großbritannien", object: "Großbritannien", in: "in Großbritannien" },
    FRA: { name: "Frankreich", subject: "Frankreich", object: "Frankreich", in: "in Frankreich" },
    ITA: { name: "Italien", subject: "Italien", object: "Italien", in: "in Italien" },
    BRA: { name: "Brasilien", subject: "Brasilien", object: "Brasilien", in: "in Brasilien" },
    CHE: { name: "Schweiz", subject: "die Schweiz", object: "die Schweiz", in: "in der Schweiz" },
    IRL: { name: "Irland", subject: "Irland", object: "Irland", in: "in Irland" },
    AUT: { name: "Österreich", subject: "Österreich", object: "Österreich", in: "in Österreich" },
    NLD: { name: "Niederlande", subject: "die Niederlande", object: "die Niederlande", in: "in den Niederlanden" },
    ESP: { name: "Spanien", subject: "Spanien", object: "Spanien", in: "in Spanien" },
    PRT: { name: "Portugal", subject: "Portugal", object: "Portugal", in: "in Portugal" },
    SWE: { name: "Schweden", subject: "Schweden", object: "Schweden", in: "in Schweden" },
    POL: { name: "Polen", subject: "Polen", object: "Polen", in: "in Polen" },
  },
  cities: {
    "The Hague": "Den Haag",
    Cologne: "Köln", Munich: "München", Geneva: "Genf", Lucerne: "Luzern", Zurich: "Zürich", Kolkata: "Kalkutta", "New Town Kolkata": "New Town Kalkutta",
    Seville: "Sevilla", Lisbon: "Lissabon", Vienna: "Wien", Warsaw: "Warschau", Kraków: "Krakau", Wrocław: "Breslau", Gothenburg: "Göteborg",
    Rome: "Rom", Milan: "Mailand", Naples: "Neapel", Genoa: "Genua", Florence: "Florenz", Tokyo: "Tokio",
  },
  money: {
    USD: (_, text) => `${text} Dollar`,
    CAD: (n, text) => `${text} ${one(n) ? "kanadischer" : "kanadische"} Dollar`,
    EUR: (_, text) => `${text} Euro`,
    JPY: (_, text) => `${text} Yen`,
    INR: (n, text) => `${text} ${one(n) ? "Rupie" : "Rupien"}`,
    GBP: (_, text) => `${text} Pfund`,
    BRL: (n, text) => `${text} ${one(n) ? "Real" : "Reais"}`,
    CHF: (_, text) => `${text} Franken`,
    CNY: (_, text) => `${text} Yuan`,
    SEK: (n, text) => `${text} ${one(n) ? "Krone" : "Kronen"}`,
    PLN: (_, text) => `${text} Złoty`,
  },
  currencies: {
    USD: "Dollar", CAD: "Kanada-Dollar", EUR: "Euro", JPY: "Yen", INR: "Rupien", GBP: "Pfund", BRL: "Reais", CHF: "Franken", CNY: "Yuan", SEK: "Kronen", PLN: "Złoty",
  },
  moneyWords: ["Franken", "Franc", "Euros", "Euro", "Pfund", "Pfunds", "Dollars", "Dollar", "Yen", "Rupien", "Rupie", "Reais", "Real", "Kronen", "Krone", "Złoty", "Zloty"],
  units: {
    years: (n, text) => `${text}\u00a0${one(n) ? "Jahr" : "Jahre"}`,
    months: (n, text) => `${text}\u00a0${one(n) ? "Monat" : "Monate"}`,
    yearsAndMonths: (years, months) => `${years} ${months}`,
    million: (n, text) => (n ? `${text}\u00a0Mio.` : text),
    billion: (text) => `${text}\u00a0Mrd.`,
    trillion: (text) => `${text}\u00a0Bio.`,
    crore: (text) => `${text}\u00a0Crore`,
    lakhCrore: (text) => `${text}\u00a0Lakh\u00a0Crore`,
    short: { thousand: "\u00a0Tsd.", million: "\u00a0Mio.", billion: "\u00a0Mrd.", trillion: "\u00a0Bio.", lakh: "\u00a0Lakh", crore: "\u00a0Crore", lakhCrore: "\u00a0Lakh Crore" },
    squareMetres: (text) => `${text} m²`,
    squareFeet: (text) => `${text} Quadratfuß`,
    miles: (text) => `${text} Meilen`,
    kilometres: (text) => `${text} km`,
  },
  period: { baseIs: (who, base) => `Wo Gehalt neben Kosten steht, heißt „2019“ für ${who}: ${base}.`, to: (month, year) => `bis ${month} ${year}`, months: (from, to, year) => `${from}–${to} ${year}`, sameMonths: (now, then) => `Wo eine Zahl für ${now} gilt, heißt „2019“ ${then}: Ein Monat dazwischen wurde nie erhoben.`, range: (from, to, year) => `${from} bis ${to} ${year}`, yearTo: (month, year) => `Jahr bis ${month} ${year}`, named: (label, kind) => kind === "quarters" ? `das ${label}` : kind === "months" ? `den Zeitraum ${label}` : `${label}`, when: (label, kind) => kind === "months" ? `im Zeitraum ${label}` : kind === "quarters" ? `im ${label}` : kind === "month" ? `im ${label}` : `im Jahr ${label}` },
  setup: {
    ownMoney: "Beträge pro Monat, in der jeweiligen Landeswährung.",
    pay: (pay, from) => `Ein Beispiel: ${pay} brutto im Monat (${from}), alles zum Leben gebraucht, dann die durchschnittliche Erhöhung. Was übrig bleibt: neueste Zahlen mit Datum. Beträge pro Monat, in der jeweiligen Landeswährung.`,
    rent: (rent, pay, from) => `Unser Beispiel startet ${from} in jedem Land gleich: ${rent} Miete bei ${pay} brutto. Anteile heute: neueste Zahlen. Beträge pro Monat, in der jeweiligen Landeswährung.`,
    buy: (years, share, from) => `Unser Beispiel startet ${from} in jedem Land gleich: Immobilie für ${years} Jahresgehälter, neuer 30-Jahre-Kredit mit ${share} vom Gehalt. Beträge pro Monat, in der jeweiligen Landeswährung.`,
    own: (pay, from, last) => `Gib dein Gehalt ein. Die grauen Zahlen sind ein Beispiel: ${pay} im Monat ${from} und die durchschnittliche Erhöhung bis zur neuesten amtlichen Zahl, die ${last} erfasst.`,
  },

  job: {
    estimated: "Schätzung",
    fifteen: "15-Jährige werden als nicht arbeitsuchend gezählt: Die Umfrage stellt diese Fragen erst ab 16 Jahren.",
    tabs: { hunting: "Jobsuche", openings: "Offene Stellen", yourCountry: "Jobs in deinem Land" },
    /** Above the first headline of the home page: what the site answers. */
    opening: (year: string, countries: string) => `Ist der Start ins Erwachsenenleben schwerer als ${year}? ${countries} Länder, amtliche Zahlen.`,
    rates: {
      jobless_per_1000: { label: "Auf Jobsuche", more: "suchen mehr junge Leute einen Job", line: "hatten keinen Job und suchten einen" },
      jobless_per_1000_25_34: { label: "Auf Jobsuche", more: "suchen mehr 25- bis 34-Jährige einen Job", line: "hatten keinen Job und suchten einen" },
      long_jobless_per_1000: { label: "Ab 1 Jahr auf Jobsuche", more: "suchen mehr junge Leute seit mindestens einem Jahr einen Job", line: "suchten seit mindestens einem Jahr einen Job" },
      neet_per_1000: { label: "Ohne Job und Ausbildung", more: "haben mehr junge Leute weder Job noch Ausbildung", line: "hatten keinen Job und waren nicht in Schule oder Ausbildung" },
    },
    rateHeading: (worse, total, more) => `In ${worse} von ${total} Ländern ${more} als 2019`,
    rateLine: (p) => `Wie viele von je ${p.per} Menschen im Alter von ${p.age} Jahren ${p.line}? Neueste Zahlen mit Datum, im Vergleich zu 2019.${p.students ? " Studierende mitgezählt." : ""}`,
    show: "Anzeigen",
    showOption: (label, age) => `${label}, ${age} Jahre`,
    bar: (name, was, now, when) => `Balken, ${name}: ${was} im Jahr 2019, ${now} ${when}`,
    why: {
      CHN: "Schätzung der UN-Arbeitsorganisation, keine Umfrage",
      JPN: "Zählt nur Menschen und Jobs, die bei staatlichen Arbeitsämtern gemeldet sind.",
      FRA: "Zählt offene Stellen auf eigene Art, sagt das EU-Statistikamt.",
    },
    whyNote: (name, why) => `${name}: ${why}`,
    surveyChanged: (names) => `Ein Teil der Änderung kann an einer neuen Umfragemethode liegen: ${names}`,
    surveyChangedHere: (inCountry) => `${capital(inCountry)} kann ein Teil der Änderung an einer neuen Erhebungsmethode liegen.`,
    estimate: (total) => ({ mine: `Dein Land: eine Schätzung, zählt nicht zu den ${total}`, group: `Eine Schätzung, zählt nicht zu den ${total}` }),
    otherWay: (total) => ({ mine: `Dein Land: anders gezählt, zählt nicht zu den ${total}`, group: `Anders gezählt, zählt nicht zu den ${total}` }),
    aboutHunting: "Zu diesem Diagramm: Jobsuche",
    openingsHeading: (rose, total, all) => `${all ? `In allen ${total}` : `In ${rose} von ${total}`} vergleichbaren Ländern kommen mehr Jobsuchende auf eine offene Stelle als 2019`,
    /** Spain and Portugal: their official vacancy surveys list few open jobs, so many people per job. */
    fewVacancies: "Amtliche Erhebung erfasst wenige offene Stellen",
    openingsLine: (_ten) => `Wie viele Menschen jeden Alters pro offene Stelle einen Job suchten (offene Stellen gibt es nicht nach Alter), neueste Zahlen mit Datum gegen 2019.`,
    aboutOpenings: "Zu diesem Diagramm: offene Stellen",

    newSurvey: (p) => `${p.country}, neue Umfrage: ${p.value} von ${p.per} (${p.ages} Jahre) ${p.when}. Nicht mit 2019 vergleichbar.`,
    noCountHeading: (country) => `Für ${country} haben wir keine Zahl, die man vergleichen kann`,
    noCountEstimate: (name) => `${name}: Hier gibt es keine Umfrage, die so zählt. Die Schätzung der UN-Arbeitsorganisation steht unter „Jobsuche“.`,
    noCountOther: "Andere Länder findest du unter „Jobsuche“.",
    goHunting: "Zur Jobsuche",
    aboutCountry: "Zu diesem Diagramm: dein Land",
    compareWith: "2019 vergleichen mit",
    howMany: (inCountry, when) => `Wie viele junge Leute suchten ${when} ${inCountry} einen Job?`,
    asMany: (inCountry, when, ages) => `${capital(inCountry)} suchten ${when} etwa so viele Menschen (${ages} Jahre) einen Job wie 2019`,
    gap: (p) => p.when === null ? `${capital(p.inCountry)} suchten ${p.gap} junge Leute (${p.ages}) ${p.up ? "mehr" : "weniger"} einen Job als 2019` : `${capital(p.when)} suchten ${p.inCountry} ${p.gap} junge Leute (${p.ages}) ${p.up ? "mehr" : "weniger"} einen Job als 2019`,
    countryLine: (when) => `Berufseinstieg (15–24) und frühe Laufbahn (25–34): Menschen ohne Job auf Arbeitssuche, ${when} gegen 2019.`,
    aged: (ages) => `${ages} Jahre`,
    ofAged: (now, was, per, ages) => `${now} von je ${per} (${ages} Jahre) · war ${was} im Jahr 2019`,
    agedNoFigure: (ages) => `${ages} Jahre: keine vergleichbare Zahl.`,
    bothAges: (ages) => `Beide Gruppen, ${ages}`,
    indiaNote: "Indiens Umfrage erfasst nicht alle; die echten Zahlen sind wohl höher",
    openElsewhere: (inCountry) => `Offene Stellen ${inCountry} werden anders gezählt: siehe „Offene Stellen“`,
    openMissing: (inCountry) => `Keine vergleichbare Zahl: offene Stellen ${inCountry}`,
    aboutYoung: "Zu diesem Diagramm: junge Leute auf Jobsuche",
    perOpenings: (now, was, _ten) => `${now} Jobsuchende pro offene Stelle; 2019 waren es ${was}`,
    openingsCountryLine: (when) => `Jobsuchende jeden Alters und offene Stellen (nicht nach Alter getrennt), ${when} gegen 2019.`,
    everyone: "Jobsuchende, jedes Alter",
    openJobs: "Offene Stellen",
    aboutPeopleJobs: "Zu diesem Diagramm: Suchende und offene Stellen",
  },

  paid: {
    urbanOnly: "nur Städte",
    provisional: "vorläufig",
    provisionalNote: "Die Gehaltszahl ist vorläufig.",
    shownTo: (year) => `gezeigt bis ${year}`,
    tabs: { pay: "Gehalt", inflation: "Preise", renting: "Miete", buying: "Preis & Kredit", canIBuy: "Kann ich es mir leisten?", myPay: "Eigenes Gehalt eingeben" },
    ours: { china: "Staats-, Auslands- und Aktienfirmen", young: "Beschäftigte, 25–34 Jahre", younger: "Beschäftigte, 22–29 Jahre", all: "Alle Altersgruppen, Vollzeitjob" },
    short: { china: "Staats-, Auslands- und Aktienfirmen", young: "25–34 Jahre", younger: "22–29 Jahre", all: "Alle Altersgruppen" },
    afterColon: (who) => `${who}`,
    otherYears: "Andere Jahre",
    amountsIn: (currency) => `Beträge in ${currency}`,
    keptUpWithPrices: "Gehalt hielt mit den Preisen mit",
    payAfterPrices: (up, size) => `${size} ${up ? "mehr" : "weniger"} Kaufkraft`,
    earns: "Gehalt",
    points: (text, one) => `${text}\u00a0${one ? "Pkt." : "Pkt."}`,
    pointsLong: (text, one) => `${text}\u00a0${one ? "Punkt" : "Punkte"}`,
    pointsNote: "Änderung in Punkten: Prozentpunkte",
    /** A second count of other years: another survey, named first. */
    otherSurvey: (who) => `Andere Umfrage (${who})`,
    shortYears: (text, _one) => `${text}\u00a0J.`,
    bar: (name, who, result) => `Balken, ${name}${who ? `, ${who}` : ""}: ${result}`,
    nothingLeft: "nichts übrig",
    justCovered: (pay) => `${pay} deckten gerade die Kosten`,
    hourlyIndex: "Die Gehaltszahl ist ein amtlicher Index des Lohns je geleisteter Arbeitsstunde; das Beispiel behält die Arbeitsstunden von 2019.",
    left: (sum) => `${sum} übrig`,
    short_: (sum) => `${sum} zu wenig`,
    group: {
      broke: (next, last) => `Umfrage ${next} geändert: bis ${last} gezeigt, nicht mitgezählt`,
      yourCountryBroke: (next, last) => `Dein Land: Umfrage ${next} geändert, bis ${last} gezeigt, nicht mitgezählt`,
      priceOnly: "Kein Kreditzins für 2019, deshalb nur der Preis",
      noRate: "Kein offener Kreditzins, deshalb nur der Preis",
      yourCountryPriceOnly: "Dein Land: kein Kreditzins für 2019, deshalb nur der Preis",
      yourCountryNoRate: "Dein Land: kein offener Kreditzins, deshalb nur der Preis",
      yourCountryPriceOnlyUrban: "Dein Land: kein Kreditzins für 2019, deshalb nur der Preis in Städten",
      yourCountryNoRateUrban: "Dein Land: kein offener Kreditzins, deshalb nur der Preis in Städten",
      secondSays: "Zweite Gehaltszahl: etwa gleich",
      even: "Etwa gleichauf, höchstens 1\u00a0% Abstand",
      same: "Etwa wie 2019",
      split: "Zwei amtliche Gehaltszahlen weichen ab",
      yourCountrySplit: "Dein Land: zwei amtliche Gehaltszahlen weichen ab",
    },
    whoseNote: (young, younger) => `Gehalt von 25- bis 34-Jährigen: ${young}.${younger && ` Von 22- bis 29-Jährigen: ${younger}.`} Sonst alle Altersgruppen.`,
    pay: {
      heading: (p) => `In ${p.up} von ${p.total} ${p.apart ? "vergleichbaren " : ""}Ländern stieg das Gehalt stärker als die Lebenskosten, in ${p.down} blieb es zurück; in ${p.unclear} ist es unklar`,
      up: "Gehalt stieg stärker als Kosten", down: "Gehalt blieb zurück",
      otherUp: "Andere Länder: Gehalt stieg stärker als Kosten", otherDown: "Andere Länder: Gehalt blieb zurück", otherSame: "Andere Länder: etwa gleichauf, höchstens 1\u00a0% Abstand",
      urban: "Nur Städte, deshalb nicht mitgezählt", yourCountryUrban: "Dein Land: nur Städte, deshalb nicht mitgezählt",
      left: "Fehlt im Monat", right: "Bleibt im Monat",
      costShort: "Kosten",
      footTitle: "Gehalt und Lebenskosten",
    },
    rent: {
      heading: (p) =>
        p.downCount > p.upCount
          ? `In ${p.down} von ${p.total} ${p.apart ? "vergleichbaren " : ""}Ländern ist der Mietanteil am Gehalt kleiner als ${p.year}, in ${p.up} größer`
          : `In ${p.up} von ${p.total} ${p.apart ? "vergleichbaren " : ""}Ländern ist der Mietanteil am Gehalt größer als ${p.year}, in ${p.down} kleiner`,
      up: "Mietanteil am Gehalt gestiegen", down: "Mietanteil am Gehalt gesunken",
      otherUp: "Andere Länder: Mietanteil am Gehalt gestiegen", otherDown: "Andere Länder: Mietanteil am Gehalt gesunken", otherSame: "Andere Länder: etwa wie 2019",
      urban: "Miete nur aus Städten, deshalb nicht mitgezählt", yourCountryUrban: "Dein Land: Miete nur aus Städten, deshalb nicht mitgezählt",
      costShort: "Miete",
      footTitle: "Gehalt und Miete",
    },
    buy: {
      heading: (p) => `In ${p.up} von ${p.total} ${p.apart ? "vergleichbaren " : ""}Ländern kostet ein neuer Immobilienkredit mehr vom Gehalt als ${p.year}`,
      up: "Neuer Kredit kostet mehr vom Gehalt", down: "Neuer Kredit kostet weniger vom Gehalt",
      otherUp: "Andere Länder: neuer Kredit kostet mehr vom Gehalt", otherDown: "Andere Länder: neuer Kredit kostet weniger vom Gehalt", otherSame: "Andere Länder: etwa wie 2019",
      price: (years) => `Preis: ${years} Jahresgehälter`,
      priceWas: (years, year) => `War ${years} im Jahr ${year}`,
      urban: "Nicht mitgezählt: Kaufpreise nur aus Städten", yourCountryUrban: "Dein Land: nicht mitgezählt, Kaufpreise nur aus Städten",
      costShort: "Rate",
      footTitle: "Gehalt und Kaufpreise",
    },
    yearsOfPay: (text) => `${text} Jahre`,
    rentNote: "Miete aller Mietverträge; neue sind oft teurer",
    noRentFigure: (names) => `Keine Mietdaten: ${names}`,
    percentWords: (text) => `${text}\u00a0%`,
  },

  inflation: {
    viewsLabel: "Was anzeigen",
    views: { costs: "Deine Kosten im Verlauf", countries: "Was mitzählt" },
    next: "Was die Inflation mitzählt",
    start: "Start",
    thatYear: " in dem Jahr",
    up: (size) => `plus ${size}`,
    down: (size) => `minus ${size}`,
    bar: (when, cost, base, from) => `Balken: ${cost} ${when}, gegenüber ${base} im Jahr ${from}`,
    costsHeading: (p) => `${capital(p.inCountry)}: Was du ${p.from} für ${p.base} bekamst, kostete später ${p.cost} (${p.when})`,
    countsHeading: (inCountry, rentUrbanOnly, homeStated) =>
      homeStated
        ? `${capital(inCountry)} zählt die Inflation ${rentUrbanOnly ? "Miete nur in Städten und" : "deine Miete, aber"} nicht den Kaufpreis einer Immobilie`
        : `${capital(inCountry)} zählt die Inflation deine Miete; zum Kaufpreis einer Immobilie fanden wir nichts Amtliches`,
    costsLine: (base, from, homeStated) => `Einkäufe und Rechnungen eines typischen Haushalts (${from}: ${base} im Monat), zu den Preisen jedes späteren Jahres.${homeStated ? " Ohne Immobilienkauf." : ""}`,
    countsLine: "Inflation ist der Preisanstieg dessen, was ein typischer Haushalt kauft. Kaufst du anderes, steigen deine Kosten anders.",
    fromYear: "Von",
    toYear: "Bis",
    heads: { costs: "Deine Kosten", counted: "Zählt mit?", means: "Was das für dich heißt" },
    counted: { yes: "Zählt mit", part: "Teilweise", no: "Zählt nicht", unknown: "Keine Angabe" },
    daily: { label: "Essen, Energie, Verkehr, Ausgehen", means: "Die Rechnungen und Einkäufe des Alltags in einem typischen Haushalt." },
    questions: {
      rent: { label: "Deine Miete", yes: "Was Mieter im Schnitt zahlen. Ein neuer Vertrag kann teurer sein.", part: "Nur Städte. Mieten auf dem Land fehlen.", no: "" },
      own: { label: "Wohnen im Eigentum", yes: "Gezählt als Miete, die die Immobilie bringen würde, nicht als Kreditraten.", part: "Nur Städte, als Miete, die die Immobilie bringen würde.", no: "Was es dich kostet, bewegt diese Zahl nicht." },
      health: { label: "Krankenversicherung", yes: "", part: "", no: "" },
      loan: { label: "Zinsen für den Immobilienkredit", yes: "Steigen die Kreditzinsen, steigt auch diese Zahl.", part: "", no: "Steigen die Kreditzinsen, zeigt diese Zahl das nicht." },
      buy: { label: "Kaufpreis einer Immobilie", yes: "", part: "", no: "Kaufpreise können stark steigen, ohne dass sich diese Zahl bewegt." },
    },
    ownerCosts: "Mit den echten Kosten gezählt: Kreditzinsen, Steuer und Reparaturen.",
    ownAustria: "Ein Teil der Eigentümerkosten ist drin. Die Miete, die die Immobilie bringen würde, nicht.",
    ownIreland: "Über die Zinsen auf Immobilienkredite mitgezählt.",
    ownChina: "Ein Wert dafür ist drin. Wir fanden keine Seite, die sagt, wie.",
    notStated: "Wir fanden keine amtliche Seite, die das eine oder das andere sagt.",
    everywhere: "Einkommensteuer und Sparen fehlen überall",
    alsoLeaves: (country, who) => `${capital(country)} ${country === "die USA" || country === "die Niederlande" ? "erfassen" : "erfasst"} außerdem nicht: ${who}`,
    people: { "Rural areas": "Menschen auf dem Land", "People who live alone": "Alleinlebende", "Housing in villages": "Wohnen auf dem Dorf" },
    footCosts: "Lebenskosten",
    footCounts: "Was die Inflation mitzählt",
  },

  myPay: {
    heading: "Hat dein Gehalt mit den Lebenskosten mitgehalten?",
    compareTitle: "Dein Gehalt und die Lebenskosten",
    compareScope: (pay, from) => `Gib dein Gehalt ein · Grau: unser Beispiel, ${from} ab ${pay} im Monat`,
    splitNote: "Grau: Die zwei amtlichen Gehaltszahlen weichen ab",
    field: (period, currency) => `Monatsgehalt ${period}, brutto\u00a0(${currency})`,
    fieldNow: (currency) => `Monatsgehalt heute, brutto\u00a0(${currency})`,
    slide: (when) => `Schieben, um dein Gehalt ${when} zu ändern`,
    compare: (period) => `${capital(period)} vergleichen\u00a0mit`,
    wrong: (like) => `Gib einen vollständigen Betrag über 0 ein, z. B. ${like}`,
    example: (text) => `Beispiel: ${text}`,
    justAbout: (sum, spare) => `gerade so, ${sum} im Monat ${spare ? "übrig" : "zu wenig"}`,
    exactly: "ja, ganz genau",
    spare: (sum) => `ja, ${sum} im Monat übrig`,
    missing: (sum) => `nein, ${sum} im Monat zu wenig`,
    twoAnswers: (example) => `${example ? "Beispiel: zwei" : "Zwei"} amtliche Gehaltszahlen, zwei Antworten`,
    inOtherYears: (bought) => `in anderen Jahren: ${bought}`,
    paidWho: (sum, cost, who) => `Gehalt *${sum}*, Kosten *${cost}*: ${who}`,
    neededBoth: (then, from) => `Kosten: was du dir ${from} von ${then} im Monat leisten konntest, zu den Preisen der jeweiligen Antwort.`,
    typeBoth: (year) => `Gib auch dein Gehalt ${year} ein`,
    check: "Prüf den markierten Betrag",
    needed: (then, from, needed, when) => `Was du dir ${from} von ${then} im Monat leisten konntest, kostete *${needed}* im Monat ${when}.`,
    steepInflationEven: (pct) => `Die Preise sprangen um ${pct}: Selbst wer mithält, gewinnt real kaum dazu – jede kleinere Erhöhung fällt zurück.`,
    steepInflationBehind: (pct) => `Die Preise sprangen um ${pct}, und dieses Gehalt fiel zurück.`,
    reached: (now) => `Mit der durchschnittlichen Erhöhung kam das Gehalt auf *${now}*.`,
    earned: (now) => `Du hast *${now}* verdient.`,
    finding: (p) => {
      const { pay, second } = p;
      const who = p.whose === "pay" ? "das Gehalt" : p.whose === "example" ? "das Beispielgehalt" : "dein Gehalt";
      const after = (x: { down: boolean; size: string }, before: boolean) => (x.down === before ? `um ${x.size}` : payMoved(x.down, x.size));
      if (pay && second?.costs) {
        const other = pay.down === second.down && p.costsDown === second.costs.down
          ? `${second.size} zu ${second.costs.size}` : `Gehalt ${second.down ? "minus" : "plus"} ${second.size}, Kosten ${second.costs.down ? "minus" : "plus"} ${second.costs.size}`;
        return `${capital(p.inCountry)}: Gehalt ${pay.down ? "minus" : "plus"} ${pay.size}, Kosten ${p.costsDown ? "minus" : "plus"} ${p.costs} (andere Zählung: ${other}), seit ${p.from}`;
      }
      let said = "";
      if (pay) {
        if (p.otherYears) said = ` und das Gehalt (${p.otherYears}) ${payMoved(pay.down, pay.size)}`;
        else if (!second) said = ` und ${who} ${pay.flat ? "blieb gleich" : payMoved(pay.down, pay.size)}`;
        else if (second.equal) said = ` und das Gehalt ${payMoved(pay.down, pay.size)}, ${p.apart ? "nach beiden Zählungen, für verschiedene Zeiträume" : "nach beiden amtlichen Zählungen"}`;
        else said = ` und das Gehalt ${payMoved(pay.down, pay.size)} oder ${after(second, pay.down)}, je nach amtlicher Zählung`;
      }
      return `${capital(p.inCountry)} ${costsMoved(p.costsDown)} die Lebenskosten um ${p.costs}${said}, seit ${p.from}`;
    },
    since: (from) => `Änderung seit ${from} in Prozent.`,
    colours: (p) => {
      const who = p.whose === "pay" ? "das Gehalt" : p.whose === "example" ? "das Beispielgehalt" : "dein Gehalt";
      return [
        `Schwarz: ${who}`,
        [...(p.more ? [`Orange: stärker gestiegen als ${who}`] : []), ...(p.less ? [p.more ? "Blau: schwächer" : `Blau: schwächer gestiegen als ${who}`] : [])].join(", "),
        p.split && p.same ? `Grau: ${EITHER}` : p.split ? "Grau: Zwei amtliche Gehaltszahlen weichen voneinander ab" : p.same ? "Grau: etwa gleich" : "",
      ].filter(Boolean).join(". ");
    },
    bars: {
      /** The second count of this name is a raise before prices here, so it is named by whom it counts. */
      afterPrices: "Lohn nach Preisen, alle Altersgruppen", allAges: "Gehalt: alle Altersgruppen",
      pay: (who) => `Gehalt: ${who}`,
      example: "Beispielgehalt", average: "Durchschnittsgehalt", yours: "Dein Gehalt",
      costs: "Lebenskosten", rent: "Nur Miete", rentUrban: "Miete, nur Städte", homes: "Kaufpreise", homesUrban: "Kaufpreise, nur Städte",
      payment: "Rate für neuen Hauskredit", paymentUrban: "Kreditrate, nur Städte",
    },
    costsThen: (change) => `Lebenskosten damals ${change}`,
    noNewer: (year) => `Keine neuere Zahl als ${year}`,
    fell: (size) => `minus ${size}`,
    up: (size) => `plus ${size}`,
    bar: (label, change) => `Balken, ${label}: ${change}`,
    footAverage: (who) => `Durchschnittsgehalt: ${who}`,
    footYours: "Dein Gehalt, brutto, wie du es eingegeben hast",
    footTitle: "Mein Gehalt",
  },

  buy: {
    heading: "Kannst du diese Immobilie kaufen?",
    home: { eur_per_sqm: "75-m²-Wohnung", jpy_per_sqm: "60-m²-Wohnung", chf_per_sqm: "75-m²-Wohnung", inr_per_sqft_carpet: "600-Quadratfuß-Wohnung", usd_typical_home: "typische Immobilie", gbp_first_home: "typische erste Immobilie", eur_first_home: "typische erste Immobilie", eur_average_home: "durchschnittliche Immobilie", own_typed: "Immobilie", pln_per_sqm: "75-m²-Wohnung", cad_median_home: "typische Immobilie", sek_typical_home: "typische Wohnung" },
    soldHome: "75-m²-Wohnung",
    costsAbout: (home, city, price, period) => `Eine ${home} in ${city} kostet etwa ${price} (${period}).`,
    aroundAbout: (home, city, price, period) => `Eine ${home} in und um ${city} kostet etwa ${price} (${period}).`,
    appraisedSay: (home, city, price, period) => `Gutachter bewerteten eine ${home} in ${city} mit etwa ${price} (${period}).`,
    lendersSay: (home, city, price, period) => `Kreditgeber bewerteten eine ${home} in ${city}, innerhalb der Wände, mit etwa ${price} (${period}).`,
    ownersSay: (city, price, period) => `Eigentümer in und um ${city} schätzen eine typische Immobilie auf etwa ${price} (${period}).`,
    homeOf: (price, city, size) => `Eine Immobilie für ${price} in ${city}${size ? `, etwa ${size}` : ""}.`,
    homeIn: (city) => `Eine Immobilie in ${city}.`,
    greyBoth: (whose) => `Die grauen Zahlen sind ein Beispiel: ${whose}, und ein gespartes Jahresnetto.`,
    greySavings: "Das graue Ersparte ist ein Beispiel: ein Jahresnetto.",
    greyPay: (whose) => `Das graue Gehalt ist ein Beispiel: ${whose}.`,
    whoseCity: (p) => `das mittlere Vollzeitgehalt der Menschen, die ${p.usa ? "in und um" : "in"} ${p.city} wohnen, alle Altersgruppen (${p.year})`,
    whoseNation: (p) => `typisches Vollzeitgehalt ${p.where}, ${p.from ? `${p.from} bis ${p.to} Jahre` : `bis ${p.to} Jahre`} (${p.year})`,
    whoseNationAnyHours: (p) => `Durchschnittsgehalt ${p.where}, ${p.from} bis ${p.to} Jahre, Teilzeit und unterjährige Arbeit mitgezählt (${p.year})`,
    whoseNationAll: (p) => `mittleres Vollzeitgehalt ${p.where}, alle Altersgruppen (${p.year})`,
    whoseIndia: (year) => `Angestelltengehalt in Großstädten, alle Altersgruppen, Stadtdurchschnitt (${year})`,
    whoseAll: (p) => `durchschnittliches Vollzeitgehalt ${p.where}, alle Altersgruppen (${p.year})`,
    payStart: "Beispielgehalt",
    startCity: (city, year) => `${city}, alle Altersgruppen, ${year}`,
    startYoung: (p) => `${p.nation}, ${p.ages} Jahre, ${p.year}`,
    shortNation: { GBR: "UK", USA: "USA" },
    noPriceYet: (city) => `Für ${city} haben wir keinen amtlichen Kaufpreis. Gib deshalb einen ein.`,
    pendingPrices: (_source, city) => `Amtliche Stadtpreise noch nicht freigegeben · Preis für ${city} eingeben`,
    pendingDetail: (source) => `Amtliche Städtepreise (${source}) warten noch auf die schriftliche Freigabe zur Wiedergabe.`,
    typeHere: "Preis eingeben",
    typePrice: "Gib den Kaufpreis ein",
    typeRate: "Gib deinen Kreditzins ein",
    ownRate: "Kreditzins pro Jahr",
    noRate: (country) => `Für ${country} dürfen wir keinen amtlichen Durchschnittszins für neue Immobilienkredite zeigen. Gib den Zins ein, den deine Bank anbietet.`,
    reach: (most, city) => `Heute reichen dieses Gehalt und dieses Ersparte für eine Immobilie bis etwa ${most} in ${city}.`,
    reachNone: "Noch passt keine Immobilie: Eigenkapital und Nebenkosten müssen aus Erspartem kommen.",
    clearPrice: "Löschen",
    noCity: (country, city) => `Keine offenen Städtepreise: ${country.object} · Zeige ${city}`,
    cityCoverage: (priced, total) => `Städtepreise in ${priced} von ${total} Ländern`,
    seeHomePrices: (total) => `Alle ${total} ansehen`,
    country: "Land",
    city: "Stadt",
    field: {
      price: "Kaufpreis", pay: "Bruttogehalt im Monat", savings: "Erspartes", monthly: "Du sparst im Monat", rent: "Deine Miete im Monat",
      second: "Brutto der zweiten Person im Monat", debts: "Andere Kreditraten im Monat", net: "Nettogehalt im Monat", running: "Kosten der Immobilie im Monat",
    },
    isYear: (month) => `Ist das ein Jahresgehalt? = ${month} im Monat`,
    payBasis: { label: "Dein Gehalt ist", gross: "Brutto", net: "Netto" },
    beforeTaxIs: (money) => `≈ ${money} brutto im Monat`,
    homeSize: {
      ownerHomes: (rooms, bedrooms, year) => `Selbst bewohnte Eigentumshäuser und -wohnungen haben hier meist ${rooms ? `${rooms} Räume (mit Küche) und ` : ""}${bedrooms} Schlafzimmer · ${year}`,
      certifiedHomes: (size, place, year, flats) => `Alle Wohnungen und Häuser mit Energieausweis in ${place} haben im Schnitt ${size}${flats ? ` (nur Wohnungen: ${flats})` : ""}, nicht nur die von Erstkäufern · ${year}`,
      soldMean: (size, year) => `Hier ${year} verkaufte Wohnungen hatten im Schnitt ${size}; der Preis gilt für eine Wohnung dieser Größe`,
      soldMedian: (size, rooms, year) => `Die Hälfte der hier ${year} verkauften Wohnungen hatte unter ${size}${rooms ? `, meist ${rooms} Zimmer ohne Küche` : ""}; der Preis gilt für ${size}`,
      ownerHomesEngland: (size, year) => `Selbst bewohntes Eigentum in England hat im Schnitt ${size}, alle Eigentümer; keine amtliche Zahl für Erstkäufer · ${year}`,
      allHomes: (size, place, year) => `Eine typische Wohnung in ${place} hat ${size}, gezählt über alle Wohnungen, nicht nur verkaufte · ${year}`,
      flats: (rooms, place, year) => `Eine typische Wohnung in ${place} hat ${rooms} Zimmer und Küche · ${year}`,
      noneExample: (size) => `Wir haben keine amtliche Größe der hier verkauften Wohnungen gefunden; wir rechnen beispielhaft mit ${size}`,
      none: "Wir haben keine amtliche Größe der hier verkauften Wohnungen und Häuser gefunden",
    },
    writeLike: (like) => `Schreib den vollen Betrag, z. B. ${like}`,
    rateLike: (like) => `Gib einen Jahreszins unter 30 % ein, etwa ${like}`,
    more: "Sparrate, Zweitgehalt, Schulden oder Kredit ändern",
    rate: "Kreditzins",
    rateNow: (rate) => `Kreditzins *${rate}* pro Jahr`,
    startFrom: "Startwert",
    average: (period) => `Schnitt ${period}`,
    mark: (label, rate) => `${label}: ${rate}`,
    backTo: (label, rate) => `Zurück auf ${rate} (${label})`,
    loanYears: "Jahre zum Abbezahlen",
    yearsOption: (n, text) => `${text} ${one(n) ? "Jahr" : "Jahre"}`,
    repayShare: "Tilgung im ersten Jahr",
    studentLoan: "Studienkredit",
    noStudentLoan: "Keiner",
    planOption: (name, rate, over) => `${name}: ${rate} vom Gehalt über ${over} im Jahr`,
    planNote: "Geht von deinem eigenen Gehalt ab, nicht von dem einer zweiten Person.",
    checkFigure: "Prüf die markierte Zahl.",
    targetHome: (home, city) => `${/^(typisch|durchschnittlich)/i.test(home) ? capital(home) : `Typische ${home}`} in ${city}`,
    ticketVerdict: { better: "Machbar", worse: "Nicht machbar", same: "Knapp machbar" },
    customHome: (city) => `Dein Wunschpreis in ${city}`,
    resetPrice: "Typischen Preis nutzen",
    adjust: (label) => `${label} anpassen`,
    share: "Ergebnis teilen",
    shared: "Gespeichert",
    flipsBlue: (city, price) => `Passt in ${city} (${price})`,
    loanFitsCity: (city, price) => `Kredit passt in ${city} (${price})`,
    trendSplit: {
      easierNational: (city) => `Bundesweit sanken Preise seit 2019; ${city} reicht noch nicht.`,
      harderNational: (city) => `Bundesweit stiegen Preise seit 2019; ${city} passt trotzdem.`,
    },
    loanLabel: { none: "Kredit", gbp: "Nötiger Kredit", usd: "Rate, Steuer, Versicherung im Monat", other: "Kreditrate im Monat" },
    noLoan: "Kein Kredit nötig",
    savingsCover: "dein Erspartes reicht",
    swissTest: (counted, limit) => `die Bank prüft mit höherem Zins, ${counted} im Monat; meist ist bei ${limit} Schluss`,
    canTest: (counted, limit) => `die Bank prüft mit höherem Zins, ${counted} im Monat; meist ist bei ${limit} Schluss`,
    stopAt: (limit) => `Banken erlauben meist eine Rate bis ${limit} im Monat`,
    stopAtLoan: (limit) => `Banken leihen meist bis ${limit}`,
    cashNeeded: "Nötige Eigenmittel",
    cashStill: "Dir fehlen noch Eigenmittel",
    youHave: (p) => `du hast ${p.savings}${p.need ? ` von ${p.need} für Eigenkapital, Steuern und Gebühren` : ""}${p.wait ? `; noch ${p.wait}` : ""}`,
    shortMonth: "Fehlt im Monat",
    leftMonth: "Bleibt im Monat zum Leben",
    costWords: { loan: "Kreditrate", tax: "Steuer", insurance: "Versicherung", upkeep: "Instandhaltung", debts: "anderen Krediten" },
    afterCosts: (p) => `${p.short ? "zu wenig Netto nach" : "nach"} ${p.list}${p.uk ? ", vor der Gemeindesteuer (Council Tax)" : ", sobald die Immobilie dir gehört"}`,
    afterStudentLoan: (plan) => `; der Studienkredit (${plan}) geht zuerst vom Gehalt ab`,
    stampIn: (costs, estimate) => `; darin ${costs} Stempelsteuer und Registergebühr des Bundesstaats${estimate ? ", geschätzt" : ""}`,
    lookAt: "Was ansehen",
    views: { rent: "Kauf/Miete?", time: "Über die Jahre", near: "Günstigere Städte" },
    verdict: {
      tooBig: (p) => {
        const pay = p.example ? (p.salaried ? "ein durchschnittliches Angestelltengehalt" : "ein Durchschnittsgehalt") : "dieses Gehalt";
        if (!p.short) return `Nein. Der Kredit ist zu groß für ${pay}.`;
        return p.example ? `Nein. Der Kredit ist zu groß für ${pay}, und es fehlen ${p.short} an Eigenmitteln.` : `Nein. Der Kredit ist zu groß für dieses Gehalt, und dir fehlen ${p.short} an Eigenmitteln.`;
      },
      noLoanNoUpkeep: (p) => `Ja, ohne Kredit, aber ${p.example ? (p.salaried ? "ein durchschnittliches Angestelltengehalt" : "ein Durchschnittsgehalt") : "dieses Gehalt"} deckt die Instandhaltung nicht.`,
      noLoan: (example) => (example ? "Ja. Ein gespartes Jahresnetto reicht ohne Kredit." : "Ja. Dein Erspartes reicht ohne Kredit."),
      tooDear: (example) => `Nein. Es würde im Monat mehr kosten, als ${example ? "ein Durchschnittsnetto hergibt" : "du netto bekommst"}.`,
      stretch: (p) => {
        const pay = p.salaried ? "einem durchschnittlichen Angestelltengehalt" : "einem Durchschnittsgehalt";
        if (p.example) return p.short ? `Knapp mit ${pay}, selbst wenn die fehlenden ${p.short} gespart sind.` : `Möglich mit ${pay} und einem gesparten Jahresnetto, aber knapp.`;
        return p.short ? `Knapp, selbst wenn du die fehlenden ${p.short} gespart hast.` : "Möglich, aber knapp.";
      },
      notYet: (p) =>
        p.example ? `Noch nicht. ${p.salaried ? "Ein durchschnittliches Angestelltengehalt" : "Ein Durchschnittsgehalt"} reicht, aber es fehlen ${p.short} an Eigenmitteln.` : `Noch nicht. Dir fehlen ${p.short} an Eigenmitteln.`,
      yes: (p) => (p.example ? `Ja, mit ${p.salaried ? "einem durchschnittlichen Angestelltengehalt" : "einem Durchschnittsgehalt"} und einem gesparten Jahresnetto.` : "Ja, mit diesem Gehalt und diesem Ersparten."),
    },
    typeRent: "Gib eine Miete ein, um Kaufen und Mieten zu vergleichen",
    averageRent: (own, rent) => `Diese Immobilie kostet im Kauf ${own} im Monat; eine Wohnung mit zwei Schlafzimmern kostet ${rent} Miete`,
    /** The Dutch and Irish rent: a city's average, the same whatever the price. */
    cityAverageRent: (own, rent, city, renters) =>
      renters ? `Diese Immobilie kostet im Kauf ${own} im Monat; Mieterhaushalte in ${city} zahlen im Mittel ${rent} im Monat` : `Diese Immobilie kostet im Kauf ${own} im Monat; ein neuer Mietvertrag in ${city} kostet im Schnitt ${rent} im Monat`,
    sameRent: "Mieten kostet im Monat genauso viel wie Kaufen",
    rentDiff: (diff, less) => `Mieten kostet ${diff} im Monat ${less ? "weniger" : "mehr"} als Kaufen`,
    rentLine: (p) => {
      const costs = p.usa ? `${p.loan ? "Kreditrate, " : ""}Steuer, Versicherung und Instandhaltung, ohne Nebenkosten,` : p.loan ? "Kreditrate und Instandhaltung" : "nur Instandhaltung (es gibt keinen Kredit)";
      const against = {
        yours: "deine Miete",
        average: `die Durchschnittsmiete einer Wohnung mit zwei Schlafzimmern (${p.period})`,
        asking_same_size: "die durchschnittliche Angebotsmiete einer gleich großen Wohnung",
        three_bed_bills: "die mittlere Miete mit Nebenkosten, die Mieter jetzt für eine Immobilie mit drei Schlafzimmern zahlen",
        three_rooms: "die Miete für 3 Zimmer",
        renters_pay: "das, was Mieterhaushalte in der Stadt zahlen, der mittlere Wert nach Wohngeld",
        new_tenancies: "die durchschnittliche Miete neuer Mietverträge",
        all_leases: `die mittlere Miete aus Steuererklärungen für alte und neue Verträge (${p.period})`,
        new_leases: `die mittlere Miete je m² bei neuen Mietverträgen (${p.period})`,
        two_bed_cma: `die Durchschnittsmiete einer Wohnung mit zwei Schlafzimmern im Großraum (${p.period})`,
        net_stock: `die mittlere Nettomiete aller Mietwohnungen inklusive Gemeinde- und Genossenschaftswohnungen (${p.period})`,
      }[p.against];
      return `Kosten im Monat in ${p.city}, in ${p.currency}: ${costs} gegen ${against}${p.scaled ? ", auf deinen Preis umgerechnet" : ""}.`;
    },
    noRent: (city) => `Für ${city} fanden wir keine amtliche Mietangabe.`,
    noRentWhy: { SWE: "Das Statistikamt Schwedens veröffentlicht Mieten nur pro Quadratmeter, und seine Wohnungspreise nennen keine Wohnungsgröße. Gib deshalb die Miete ein, die du zahlen würdest." },
    buyRow: "Kaufen",
    rentRow: "Mieten",
    buyKey: (loan) => (loan ? "Kaufen: Kredit und laufende Kosten" : "Kaufen: laufende Kosten"),
    rentKey: "Mieten: die Miete",
    differentHomes: "Die erste eigene Immobilie ist oft größer als eine Wohnung mit zwei Schlafzimmern. Gib die Miete einer ähnlichen ein, um zu sehen, was sich auf Dauer lohnt.",
    otherHomes: "Diese Miete zahlen die Mieter der Stadt allgemein, nicht für eine Wohnung wie diese. Gib die Miete einer ähnlichen Wohnung ein, um zu sehen, was sich auf Dauer lohnt.",
    rateSaid: {
      yours: (rate) => `Kreditzins: ${rate} im Jahr, dein eigener Wert.`,
      usa: (rate, period) => `Kreditzins: ${rate} im Jahr, US-Durchschnitt neuer herkömmlicher Kaufkredite, ${period}, für jede US-Stadt.`,
      gbr: (rate, period) => `Kreditzins: ${rate} im Jahr, britischer Durchschnitt für 5 Jahre feste Zinsen bei diesem Eigenkapital, ${period}.`,
      national: (rate, period) => `Kreditzins: ${rate} im Jahr, Landesdurchschnitt neuer Immobilienkredite, ${period}.`,
    },
    earnLabel: "Beim Mieten liegt das Ersparte in",
    earnName: { fund: "Aktienfonds", provident: "Vorsorgefonds", account: "Sparkonto" },
    earnSaid: (p) => `${p.name}: ${p.rate} im Jahr vor Steuern, ${p.from} (${p.period}).`,
    earnFromOwn: { fund: "das durchschnittliche neue Festgeld", account: "das durchschnittliche neue Festgeld" },
    earnFrom: {
      DEU: { fund: "Beispielrechnung des Finanzministeriums für Fonds", account: "Durchschnitt neuer Festgelder" },
      GBR: { fund: "mittlere Annahme der Finanzaufsicht für steuerfreie Konten", account: "Durchschnitt fester Einjahresanleihen" },
      USA: { fund: "Prognose für US-Aktien über 10 Jahre", account: "Durchschnitt für 12 Monate Festgeld" },
      CHE: { fund: "Schätzung der Steuerverwaltung für Fondsanteile", account: "Durchschnitt für zwei Jahre Festgeld" },
      IND: { fund: "Zins des Employees’ Provident Fund: meist Anleihen, keine Aktien", account: "Durchschnitt neuer Festgelder" },
      ESP: { fund: "10-Jahres-Schnitt europäischer Aktienfonds nach laufenden Kosten", account: "Durchschnitt neuer Festgelder" },
      PRT: { fund: "10-Jahres-Schnitt europäischer Aktienfonds nach laufenden Kosten", account: "Durchschnitt neuer Festgelder" },
      CAN: { fund: "Langfrist-Richtwert kanadischer Finanzplaner für Aktien", account: "Durchschnitt einjähriger garantierter Festgelder" },
      AUT: { fund: "10-Jahres-Schnitt europäischer Aktienfonds nach laufenden Kosten", account: "Durchschnitt neuer Festgelder" },
      POL: { fund: "10-Jahres-Schnitt europäischer Aktienfonds nach laufenden Kosten", account: "Durchschnitt neuer Festgelder bis 1 Jahr" },
      SWE: { fund: "schwedischer Standardwert für globale Aktien in Rentenprognosen", account: "Durchschnitt neuer Festgelder bis 1 Jahr" },
    },
    wins: (p) => {
      const start = p.counting ? "Mit Kaufgebühren und möglichem Ertrag aufs Ersparte gerechnet: Wenn" : "Wenn";
      const end = p.years === null ? `bleibt Mieten und die Differenz sparen auch nach ${p.horizon} Jahren besser.` : `lohnt sich Kaufen nach ${p.years === 1 ? "einem Jahr" : `${p.yearsText} Jahren`} mehr als Mieten und die Differenz sparen.`;
      return `${start} Preise und Mieten um ${p.rise} im Jahr steigen, ${end}`;
    },
    fromDayOne: "Sie gehört dir ab dem ersten Tag",
    noLoanLine: "Dein Erspartes zahlt den ganzen Preis, es gibt also keinen Kredit abzuzahlen.",
    timeHeading: (p) => {
      const lead = p.sure ? "" : "Falls du diesen Kredit bekommst: ";
      if (p.share !== null) return `${lead}${p.share} gehören dir ${p.fromStart ? "ab dem ersten Tag" : "nach 15 Jahren"}; der Rest darf Kredit bleiben`;
      return `${lead}Nach ${p.yearsText} ${one(p.years) ? "Jahr" : "Jahren"} gehört dir alles`;
    },
    timeLine: (rate) => `Dein Anteil am Preis, Jahr für Jahr, wenn Preis und Kreditzins (${rate}) gleich bleiben.`,
    riseIf: (p) =>
      `${p.years ? `Steigt der Zins nach ${p.years === 1 ? "einem Jahr" : `${p.yearsText} Jahren`} auf ${p.rate}` : `Steigt der Zins auf ${p.rate}`}, kostet der Kredit *${p.payment} im Monat, ${p.more} mehr* als die ${p.first} am Anfang.`,
    riseLeft: (sum) => `Dann bleiben beim heutigen Gehalt ${sum} zum Leben.`,
    riseShort: (sum) => `Beim heutigen Gehalt würden dir ${sum} im Monat fehlen.`,
    riseNothing: (p) =>
      p.usa ? "Steigen die Zinsen später, ändert sich für dich nichts: Der übliche Kredit hier behält seinen Zins über alle 30 Jahre." : `Steigt der Zins auf ${p.rate}, ändert sich für dich nichts: Dieser Kredit ist abbezahlt, bevor sich sein Zins ändern kann.`,
    yearReadout: (year, share, owed) => `Jahr ${year}: *${share} deins*, ${owed} offen`,
    shareChart: (today, last, span) => `Dein Anteil an der Immobilie, Jahr für Jahr: heute ${today}, nach ${span} Jahren ${last}`,
    stillOwed: "Noch offen",
    yours: "Deins",
    today: "Heute",
    spanYears: (text) => `${text} Jahre`,
    yearsAfter: "Jahre nach dem Kauf",
    yearValue: (year, share) => `${year === "1" ? "1 Jahr" : `${year} Jahre`}: ${share} deins`,
    noCheaper: "Keine günstigere Stadt auf unserer Liste passt zu diesem Gehalt",
    cheaperStill: (city) => `${city} ist noch günstiger und ginge auch`,
    averageCould: (city) => `Mit Durchschnittsgehalt und einem gesparten Jahresnetto ginge heute ein Kauf in ${city}`,
    youCould: (city) => `Du könntest heute in ${city} kaufen`,
    payCovers: (p) => `${p.example ? "Das Durchschnittsgehalt" : "Dein Gehalt"} reicht in ${p.here} schon für den Kredit; ${p.there} ist günstiger`,
    nearest: (p) => `${p.city} ist die nächste Stadt, in der ${p.example ? "ein Durchschnittsgehalt" : "dein Gehalt"} für den Kredit reichen könnte, sobald das Eigenkapital gespart ist`,
    checkedYours: (cities, n) => `Wir haben in ${cities} ${n === 1 ? "anderen Stadt" : "anderen Städten"} geschaut, was eine Immobilie wie deine kosten würde.`,
    checked: (home, cities, n) => `Wir haben in ${cities} ${n === 1 ? "anderen Stadt" : "anderen Städten"} den Preis geprüft für: ${home}.`,
    /** On the share ticket, where the pay or savings are the example's. */
    ticket: { pay: "Beispielgehalt", savings: "Beispiel-Erspartes", yearSaved: "ein Jahr Nettogehalt" },
    nearYours: (p) =>
      `Dein Preis, und was eine ähnliche Immobilie woanders kosten würde: umgerechnet mit dem typischen Preis jeder Stadt${p.dated ? " im genannten Jahr" : ""}, in ${p.currency}. Luftlinie ab ${p.city}.`,
    nearTypical: (p) => `${p.by === "owners" ? "Wert einer typischen Immobilie laut Eigentümern, Stadt mit Umland" : p.by === "lenders" ? `Bewertung durch Kreditgeber (${p.home})` : p.by === "appraised" ? `Schätzwert (${p.home})` : `${p.whole || /^(typisch|durchschnittlich)/i.test(p.home) ? "Preis" : "Typischer Preis"} (${p.home})`}, in ${p.currency}${p.dated ? ", im genannten Jahr" : ""}. Luftlinie ab ${p.city}.`,
    footNote: "Banklimit, Netto und Instandhaltung sind Schätzungen, kein Angebot",
    footTitle: "So wird gerechnet",

    loanTitle: "Der Kredit",
    testTitle: "Die Kreditprüfung",
    test: {
      DEU: () => "Die Kreditrate besteht aus Zinsen plus Tilgung.",
      GBR: () => "Britische Banken vergleichen die Kredithöhe mit deinem Jahresgehalt. Kredite über dem 4,5-Fachen gelten als hoch; manche Banken erlauben sie.",
      USA: (city) => `Die Rate für einen Kredit über 30 Jahre, plus Grundsteuer und Versicherung in ${city}. Instandhaltung rechnet die Bank nicht mit.`,
      CHE: (_, rate) => `Schweizer Banken prüfen nicht mit dem heutigen Zins. Sie rechnen mit ${rate} Zins (oder deinem, falls höher), plus Instandhaltung und Abzahlen eines Teils.`,
      IND: () => "Die Rate für den Kredit.",
      ESP: () => "Die Kreditrate im Verhältnis zum Netto, nach der Vorsichtsleitlinie der Zentralbank.",
      PRT: () => "Die Kreditrate im Verhältnis zum Netto, nach der Grenze der Zentralbank von 2026.",
      CAN: (_, rate, n) => `Kanadische Banken testen die Rate mit ${n.points} Prozentpunkten über deinem Zins oder mindestens ${rate}.`,
      AUT: () => "Die Kreditrate im Verhältnis zum Netto, nach dem Richtwert der Finanzaufsicht von 2025.",
      POL: (_, __, n) => `Die Kreditrate im Verhältnis zum Netto, geprüft über höchstens ${n.years} Jahre nach der Leitlinie der Aufsicht.`,
      SWE: (_, __, n) => `Zinsen plus ${n.repay} Tilgung des Kredits im Jahr, das gesetzliche Minimum bei einem hohen Kredit.`,
      IRL: () => "Irische Banken vergleichen die Kreditsumme mit deinem Jahresbrutto: Erstkäufer dürfen meist bis zum 4-Fachen leihen.",
      own: () => "Die Rate für den Kredit, in gleichen Monatsraten zurückgezahlt.",
    },
    timesLimit: (times, afterDebts, limit) => `Üblich ist höchstens das ${times}-Fache deines Jahresgehalts${afterDebts ? ", andere Kredite abgezogen" : ""}: ${limit}.`,
    beforeTax: "Bruttogehalt",
    takeHome: "Nettogehalt",
    comfortable: (share, most, pay) => `Bis ${share} vom ${pay} ist bequem, bis ${most} wird es knapp.`,
    mostStop: (share, pay) => `Die meisten Banken gehen bis ${share} vom ${pay}.`,
    allDebtsMost: (share) => `Mit allen anderen Schulden höchstens ${share}.`,
    limitAll: (p) => `Dein Limit sind ${p.limit} im Monat: ${p.share} vom ${p.pay} für alle Schulden, minus ${p.debts} für andere Kredite.`,
    limitShare: (p) => `Dein Limit sind ${p.limit} im Monat: ${p.share} vom ${p.pay}${p.lessDebts ? ", minus andere Kredite" : ""}.`,
    debtsOff: (debts, first) => `Deine anderen Kreditraten von ${debts} im Monat ${first ? "werden zuerst vom Gehalt abgezogen" : "verbrauchen einen Teil des Limits"}.`,
    nothingToLive: "Der Kredit liegt im Limit, aber zum Leben bliebe nichts.",
    needsPay: (p) =>
      `${p.comfortable ? "Bequem wird diese Immobilie erst" : "Diese Immobilie geht erst"} ${p.own ? "mit deinem eigenen Gehalt" : "mit einem Gehalt"} von etwa *${p.need} brutto im Monat*${p.second ? `, zusätzlich zum zweiten Gehalt von ${p.second}` : ""}.`,
    loanAt: (p) => `Kredit: ${p.loan} zu ${p.rate}${p.years ? ` über ${p.years} Jahre` : ""}.${p.yours ? " Dein Zins." : ""}`,
    cashTitle: "Die Eigenmittel",
    cashFromSavings: (loan) => (loan ? "Eigenkapital und Kaufkosten leihen Banken selten, beides kommt also aus deinem Ersparten." : "Dein Erspartes zahlt Preis und Gebühren."),
    priceAndFees: (costs) => `Der Preis plus ${costs} Steuern und Gebühren.`,
    depositAndFees: (deposit, costs) => `${deposit} Eigenkapital plus ${costs} Steuern und Gebühren.`,
    allSavings: "Wir setzen dein ganzes Erspartes ein, damit du weniger leihst. Behalte etwas für Reparaturen und Notfälle.",
    waitFor: (p) => `Sparst du ${p.example ? "wie im Beispiel " : ""}${p.monthly} im Monat, dauert es *${p.wait}*, wenn der Preis gleich bleibt.${p.stillBig ? " Der Kredit wäre dann immer noch zu groß." : ""}`,
    saySaving: "Gib ein, wie viel du im Monat sparst, um zu sehen, wie lange es dauert.",
    walesDeposit: "Wales hat keinen Steuerrabatt für Erstkäufer. 5\u00a0% Eigenkapital gehen, aber zu höherem Zins.",
    ukDeposit: "Die Steuern gelten für Erstkäufer. 5\u00a0% Eigenkapital gehen, aber zu höherem Zins.",
    usDeposit: "Weniger Eigenkapital geht, kostet aber extra.",
    swissCash: (sum) => `Mindestens ${sum} davon dürfen nicht aus der Pensionskasse kommen.`,
    liveTitle: "Was zum Leben bleibt",
    liveBands: (period) => `berechnet aus den Steuerstufen ${period}`,
    liveOecd: (period) => `geschätzt aus den Steuerregeln von ${period}`,
    liveBut: { IND: ", vor Beiträgen zur Altersvorsorge (Provident Fund)", CHE: ", vor Pensionskassenbeiträgen", GBR: ", vor Rentenbeiträgen. Städte in Schottland nutzen Schottlands Einkommensteuer", USA: ", vor Krankenversicherung. Einkommensteuern von Bundesstaat und Stadt sind eingerechnet", DEU: "", ESP: ". Es gelten regionale Steuertarife; für Bilbao der Tarif von Bizkaia", PRT: ". Allgemeiner Tarif für Erwachsene; Jugendfreibeträge und Beleggutschriften fehlen", CAN: ". Steuern und Sozialabgaben von Bund und Provinz sind eingerechnet", AUT: ". Der Wiener Wohnbauförderungsbeitrag ist eingerechnet", POL: ". Allgemeiner Tarif (ab 26 Jahren); die Steuerbefreiung unter 26 fehlt", SWE: ". Durchschnittlicher Gemeinde- und Regionssteuersatz angesetzt" },
    liveOn: (how, but) => `Für Essen, Heizen, Fahren und alles andere. Das Netto gilt für eine Person ohne Kinder, ${how}${but}.`,
    secondTaxed: "Ein zweites Gehalt wird einzeln besteuert.",
    costIs: (usa) => `Kosten der Immobilie: ${usa ? "Grundsteuer, Versicherung und Instandhaltung" : "nur Instandhaltung, 1\u00a0% des Preises im Jahr"}, geschätzt, außer du gibst eigene ein.`,
    withDeposit: "Gerechnet mit dem vollen Eigenkapital.",
    addsTitle: "So rechnet sich das",
    sum: {
      price: "Kaufpreis", fees: "+ Steuern und Gebühren", savings: "− Dein Erspartes", toSave: "− Noch zu sparen", loan: "= Kredit", left: "= Erspartes übrig, kein Kredit",
      takeHome: "Netto im Monat", payment: "− Kreditrate", costsUsa: "− Grundsteuer, Versicherung, Instandhaltung", upkeep: "− Instandhaltung", debts: "− Andere Kredite",
      leftUk: "= Übrig, vor der Gemeindesteuer", leftMonth: "= Bleibt im Monat",
    },
    mostTitle: "So viel kannst du höchstens zahlen",
    mostNoPay: (most, city) => `Ohne Gehalt leiht keine Bank. Dein Erspartes allein reicht in ${city} für eine Immobilie bis etwa *${most}*.`,
    mostStretch: (most, stretch, city) => `In ${city} ist heute bis etwa *${most}* bequem und bis etwa *${stretch}* knapp.`,
    mostLimited: (most, city, byPay) => `In ${city} kannst du heute höchstens etwa *${most}* zahlen, begrenzt durch ${byPay ? "dein Gehalt" : "dein Erspartes"}.`,
    saveFirst: "Spar zuerst für das Eigenkapital.",
    mustCover: "Dein Erspartes muss den ganzen Preis, Steuern und Gebühren decken.",
    covers: (cash, pay) => `Dein Erspartes deckt Eigenkapital und Gebühren für eine Immobilie bis ${cash}. Dein Gehalt trägt den Kredit für eine bis ${pay}, sobald das Eigenkapital dafür gespart ist. Heute zählt der niedrigere Wert.`,
    guide: "Das ist eine Orientierung, kein Kreditangebot. Jede Bank entscheidet selbst.",
    rateTitle: "Der Kreditzins",
    rateAverage: (from) => `Das verlangt die Bank im Jahr für das geliehene Geld. Der Durchschnitt: Stand ${from}.`,
    rateFrom: {
      IND: (period) => `${period}, für neue Immobilienkredite der Geschäftsbanken`,
      GBR: (period) => `${period}, für 5 Jahre feste Zinsen. Weniger Eigenkapital kostet mehr, deshalb folgt der Zins deinem Ersparten, bis du ihn selbst einstellst`,
      other: (period, product) => `${period} (${product})`,
    },
    rateGermany: "Mehr Eigenkapital senkt ihn oft. Der Regler folgt nicht deinem Ersparten: Stell ihn selbst ein. Bei niedrigerem Zins dauert das Abzahlen hier länger, weil du 2 % im Jahr plus die gesparten Zinsen tilgst.",
    depositRate: (deposit, rate) => `Eigenkapital ${deposit}: ${rate}`,
    rateUsa: "Dieser Durchschnitt gilt für neue herkömmliche Immobilienkredite (ohne staatliche Versicherung). Er erscheint je Quartal und ist daher einige Monate alt. Ihr Zins kann abweichen.",
    rateSwiss: (test) => `Banken prüfen dich mit etwa ${test}. Darunter ändert der Regler, was du zahlst, aber nicht ihre Antwort. Der Durchschnitt stammt aus veröffentlichten Zinsen; dein vereinbarter Zins kann niedriger sein.`,
    rateIndia: "Die meisten Immobilienkredite in Indien haben variable Zinsen, die sich nach dem Kauf ändern können. Deine Bank kann mehr oder weniger verlangen als diesen Durchschnitt. Wohnbaufinanzierer zählen darin nicht mit.",
    rateNote: {
      BRA: "Brasiliens Durchschnitt lässt den Inflations- oder Referenzzins-Aufschlag weg, den die meisten Kredite auf die Restschuld legen; die echten Kosten sind höher.",
      CHN: "Chinas Wert ist der Durchschnitt neuer privater Immobilienkredite im letzten Monat jedes Quartals.",
    },
    scoreTitle: (germany) => (germany ? "Zählt mein SCHUFA-Score?" : "Zählt ein Kredit-Score?"),
    schufa: "Banken können ihn prüfen, bevor sie Geld leihen. Der SCHUFA-Score reicht von 100 bis 999:",
    schufaBands: {
      top: { label: "776 oder mehr", means: "Hervorragend: beste Chance auf einen Kredit." },
      good: { label: "709 bis 775", means: "Gut: gute Chance auf einen Kredit." },
      fair: { label: "642 bis 708", means: "Akzeptabel: immer noch gute Chance auf einen Kredit." },
      low: { label: "Unter 642", means: "Ausreichend: Ein Kredit kann schwerer zu bekommen sein." },
      debts: { label: "Offene Schulden eingetragen", means: "Kein Score, bis sie bezahlt sind." },
    },
    schufaBand: (label, means) => `${label}: ${means}`,
    swissScore: "Nein. Schweizer Banken nutzen beim Hauskauf keinen Score. Sie verlangen einen Auszug aus dem Betreibungsregister, höchstens sechs Monate alt. Eine offene Schuld darin macht einen Kredit unwahrscheinlich.",
    scoreOther: "Oft ja: Banken sehen sich deinen Score an und verlangen bei einem niedrigen oft mehr. Wir haben keine amtliche Zahl zum Zins je Score und zeigen deshalb keine.",
    cheaperTitle: "Günstigere Städte",
    cheaperText: (city) => `Gibst du einen Preis ein, zeigt jede andere Stadt ihn umgerechnet: ihr typischer Preis im Verhältnis zu dem in ${city}. Das ist eine Schätzung für eine ähnliche Immobilie, kein echtes Angebot.`,
    rentOrBuyTitle: "Mieten oder kaufen",
    rentOrBuy: "Zwei Menschen haben gleich viel Geld und geben im Monat gleich viel aus. Einer kauft. Der andere mietet und spart den Rest. Wir suchen das erste Jahr, in dem der Käufer nach einem Verkauf mehr hat.",
    assume: (rise, earn, sell) => `Wir nehmen an: Preise und Mieten steigen um ${rise} im Jahr, Erspartes bringt ${earn}, und Verkaufen kostet ${sell}. Das sind Schätzungen.`,
    flat: (years, text) => `Bleiben die Kaufpreise gleich: ${years === null ? "Wer mietet, bleibt vorn" : `Wer kauft, liegt nach ${text} ${one(years) ? "Jahr" : "Jahren"} vorn`}.`,
    cityRent: {
      NLD: "Die Miete der Stadt: was Mieterhaushalte im Monat zahlen, der mittlere Wert nach Wohngeld. Die meisten wohnen in einer Sozialwohnung; eine neue freie Miete ist meist höher.",
      FRA: "Die Miete der Stadt: die Miete pro m² angebotener Wohnungen, Nebenkosten inklusive (Mietkarte 2025).",
      IRL: "Die Miete der Stadt: die durchschnittliche Monatsmiete neuer Mietverträge, die beim Residential Tenancies Board gemeldet sind.",
      DEU: "Miete der Stadt: durchschnittliche Angebotsmiete je m², ohne Heizung und andere Nebenkosten.",
      GBR: "Miete der Stadt: Durchschnitt für eine Wohnung mit zwei Schlafzimmern. Die erste eigene Immobilie ist oft größer.",
      USA: "Miete der Stadt: mittlere Miete inklusive Nebenkosten, die Mieter jetzt für eine Immobilie mit drei Schlafzimmern zahlen.",
      CHE: "Miete der Stadt: typisch für kürzlich Eingezogene.",
      ESP: "Miete der Stadt: mittlere Miete aus Steuererklärungen für bestehende und neue Wohnungsverträge zusammen (nicht nur Neuvermietungen).",
      PRT: "Miete der Stadt: mittlere Miete je m² bei neuen Mietverträgen der letzten 12 Monate.",
      CAN: "Miete der Stadt: Durchschnittsmiete einer Wohnung mit zwei Schlafzimmern im Großraum (Ottawa inklusive Gatineau).",
      AUT: "Miete der Stadt: durchschnittliche Nettomiete je m² aller Mietwohnungen in Wien inklusive Gemeinde- und Genossenschaftswohnungen (ohne Betriebskosten). Eigene amtliche Mieten für Graz und Linz gibt es nicht. Wer heute auf dem freien Markt mietet, zahlt meist mehr.",
    },
    sourcesTitle: "Alle Zahlen mit Quelle und Datum",
    row: {
      price: (city) => `Kaufpreis in ${city}`,
      rent: (city) => `Miete in ${city}`,
      size: (city) => `Größe des Zuhauses hinter dem Preis in ${city}`,
      rooms: (n) => `${n} Zimmer`,
      bedrooms: (n) => `${n} Schlafzimmer`,
      flats: (size) => `Wohnungen ${size}`,
      rate: "Kreditzins",
      lendersValue: (city) => `Bewertung durch Kreditgeber in ${city}, innerhalb der Wände`,
      ownersValue: (city) => `Wert einer Immobilie in und um ${city}, von Eigentümern geschätzt`,
      appraisedValue: (city) => `Gutachtlich geschätzter Immobilienwert in ${city}`,
      pay: (who) => `Typisches Gehalt: ${who}`,
      cityPay: (city) => `Mittleres Vollzeitgehalt in ${city}, alle Altersgruppen`,
      studentLoan: (plan) => `Rückzahlung Studienkredit (${plan})`,
      above: (rate, over) => `${rate} vom Gehalt über ${over} im Jahr`,
      stamp_duty: "Stempelsteuer des Bundesstaats",
      registration: "Registergebühr des Bundesstaats",
      byPrice: (rates) => `${rates}, je nach Preis`,
      earns: (name) => `${name}, Ertrag im Jahr`,
      takeHome: "Nettogehalt",
      fromBands: "Aus den Steuerstufen",
      between: "Zwischen Gehaltsstufen, aus den Steuerregeln berechnet",
      buyerTax: "Steuer beim Kauf, Erstkäufer",
      buyerTaxWales: "Steuer beim Kauf (Wales hat keinen Rabatt für Erstkäufer)",
      propertyTax: (city) => `Grundsteuer in ${city}`,
      ofValue: (share) => `${share} des Immobilienwerts im Jahr`,
      insurance: (city) => `Gebäudeversicherung in ${city}`,
      buyTax: (city) => `Steuer beim Kauf in ${city}`,
      perSquareMetre: (price) => `${price} pro m²`,
      perSquareFoot: (price) => `${price} pro Quadratfuß`,
      threeRooms: (rent) => `${rent} für 3 Zimmer im Monat`,
      aMonth: (sum) => `${sum} im Monat`,
      aYear: (sum) => `${sum} im Jahr`,
      none: "Keine",
      times: (n) => `${n}-fach`,
    },
    rulesFor: { PRT: { buying_fees: "Gebühr für Kaufurkunde und Grundbucheintrag" }, SWE: { buying_fees: "Übertragungs- und Pfandgebühr der Wohnungsgenossenschaft" }, CAN: { buying_fees: "Anwalt, Rechtstitelversicherung und Abschlusskosten" } },
    rules: {
      buying_cost_share: "Steuern und Gebühren beim Kauf, vom Preis", starter_price_limit: "Käufer unter 35 zahlen beim ersten Zuhause keine Grunderwerbsteuer bis",
      max_payment_share_net: "Höchster Anteil der Kreditrate am Netto", max_payment_share_gross: "Höchster Anteil der Wohnkosten am Brutto",
      max_debt_share_gross: "Höchster Anteil von Wohnen und allen Schulden am Brutto", max_loan_income_multiple: "Größter Kredit, in Brutto-Jahresgehältern",
      deposit_share: "Eigenkapital, vom Preis", loan_years: "Laufzeit des Kredits", fix_years: "Jahre mit festem Zins", initial_repayment_share: "Tilgung im ersten Jahr",
      test_rate: "Zins, mit dem die Bank prüft", upkeep_share: "Instandhaltung im Jahr, vom Preis", buying_fees: "Anwaltskosten, ohne Gutachten und Bankgebühren", notary_registry_share: "Notar und Grundbuch, vom Preis",
      agent_share: "Makler, vom Preis", closing_cost_share: "Gebühren beim Kauf, vom Preis", stamp_duty_registration_share: "Stempelsteuer und Eintragung, vom Preis",
      max_loan_share_upto_30l: "Größter Kredit bis ₹30 Lakh, vom Preis", max_loan_share_30l_75l: "Größter Kredit von ₹30 bis 75 Lakh, vom Preis", max_loan_share_over_75l: "Größter Kredit über ₹75 Lakh, vom Preis",
      price_rent_growth: "Jährlicher Anstieg von Preisen und Mieten", savings_return: "Jährlicher Ertrag aufs Ersparte", selling_cost_share: "Verkaufskosten, vom Preis",
      stamp_duty_share: "Stempelsteuer beim Kauf, vom Preis", registry_share: "Grundbuchgebühr, vom Preis",
      mortgage_lien_share: "Gebühr für die Eintragung des Pfandrechts, vom Kredit", notary_share: "Notar- und Vertragsgebühr, vom Preis",
     
      max_loan_years_upto_35: "Längste Laufzeit (bis 35 Jahre)", max_loan_years_over_35: "Längste Laufzeit (über 35 Jahre)",
    },
    undated: "ohne Datum auf der amtlichen Seite",
    dateNote: "Das Datum bei einer Bankregel zeigt, wann wir sie zuletzt geprüft haben. Wortlaut und Quelle jeder Regel stehen unten auf der Seite unter „Bankregeln und Kaufkosten“.",
    kindsTitle: "Was Amtlich und Schätzung heißt",
    kind: { official: "Amtlich", market: "Markt", estimate: "Schätzung" },
    kinds: (uk) =>
      `*Amtlich*: eine Behörde oder Zentralbank. *Schätzung*: eine Annahme oder eine Zahl, die wir selbst berechnet haben. Nicht mitgezählt: ${uk ? "Gemeindesteuer (Council Tax), Servicegebühren" : "Hausverwaltungsgebühren"}, Umzug und Energie.`,
  },
  longView: {
    switchLabel: "Vergleich mit",
    parents: (year) => `Als deine Eltern anfingen (${year})`,
    sinceLower: (year) => `seit ${year}`,
    cardLine: "Durchschnittsgehalt aller Beschäftigten für ein Zuhause",
    scopeLine: "Kaufpreis gegenüber dem Durchschnittsgehalt aller Beschäftigten, nicht nur junger Menschen. Kreditzinsen und Miete nicht eingerechnet.",
    allWorkers: "Durchschnittsgehalt, alle Beschäftigten",
    noFigureCard: (from, year, noPay) => `Keine Zahl für ${from}: offizielle Preise beginnen ${year}${noPay ? ", und es gibt keine offizielle Reihe zum Durchschnittsgehalt" : ""}`,
    noFigureNone: (from, hasHomes) => `Keine Zahl für ${from}: ${hasHomes ? "keine offizielle Reihe zum Durchschnittsgehalt" : "keine offizielle Reihe zu Kaufpreisen"}`,
    backTo: (year) => `Zurück zu ${year}`,
    exampleNote: (n, year) => `Wir lassen jedes Land ${year} bei einem Zuhause für ${n} Jahresgehälter starten, damit sich die Länder fair vergleichen lassen.`,
    fact: (title, inCountry, value, was, from) => `${title} – ${inCountry} kostet ein Zuhause ${value} Durchschnittsgehalt (${from}: ${was}).`,
    factYear: (inCountry, year, value) => `${year} kostete ein Zuhause ${inCountry} ${value} Durchschnittsgehalt.`,
    since: (year) => `Seit ${year}`,
    title: (more, total, year) => `Seit ${year} kostet eine Immobilie in ${more} von ${total} Ländern mehr Jahresgehälter`,
    scope: (n, from) => `Kaufpreis in Jahresgehältern, Durchschnitt aller Beschäftigten · Beispielimmobilie überall: ${n} Jahresgehälter ${from}`,
    fromTo: (start, now) => `${start} → ${now} Jahre`,
    more: (year) => `Eine Immobilie kostet mehr Jahresgehälter als ${year}`,
    less: (year) => `Eine Immobilie kostet weniger Jahresgehälter als ${year}`,
    same: (year) => `Etwa wie ${year}, innerhalb von 1 %`,
    later: (year) => `Keine Zahl seit ${year}: eine amtliche Reihe beginnt später`,
    noFigure: "Keine Zahl",
    homesFrom: (year) => `Kaufpreise erst ab ${year}`,
    payNone: "keine amtliche Reihe zum Durchschnittsgehalt",
    homesNone: "keine Reihe zu Kaufpreisen",
    sources: "Bank für Internationalen Zahlungsausgleich, Organisation für wirtschaftliche Zusammenarbeit und Entwicklung (OECD)",
    whose: (from) =>
      `Das Gehalt ist hier das durchschnittliche Jahresgehalt aller Vollzeitbeschäftigten jeden Alters, von der Organisation für wirtschaftliche Zusammenarbeit und Entwicklung (OECD): Keine amtliche Gehaltsreihe für junge Leute reicht bis ${from} zurück. Die Kaufpreise sind die Wohnimmobilienpreise der Bank für Internationalen Zahlungsausgleich. Beides in Landeswährung zu Preisen des jeweiligen Jahres; die Jahresgehälter rechnen wir selbst aus den beiden aus.`,
  },
  split: {
    label: "Allein oder zu zweit kaufen",
    solo: "Allein",
    two: "Zu zweit",
    line: "Zu zweit: Die zweite Person (Partner, Partnerin oder jemand aus der WG) verdient und spart so viel wie du (oder das Gehalt der zweiten Person unter „Monatliche Sparrate ändern“). Kredit, Eigenkapital und Kosten werden halbe-halbe geteilt.",
    kicker: "Für euch beide zusammen",
    each: (payment, cash) => `Pro Person: ${payment} im Monat für Kredit und Instandhaltung und ${cash} vom nötigen Eigenkapital.`,
    eachNoLoan: (cash, upkeep) => `Pro Person: ${cash} vom nötigen Eigenkapital und ${upkeep} im Monat für Instandhaltung.`,
  },
  move: {
    instead: (name) => `Hier der Check für ${name}; tippe auf ein Land, um zu wechseln.`,
    view: "Umzugs-Check",
    pay: "Monatsgehalt brutto, in beiden Städten gleich",
    from: "Von",
    to: "Nach",
    heading: (there, more) => `In ${there} bleiben dir ${more} mehr im Monat`,
    same: (a, b) => `In ${a} und ${b} bleibt im Monat etwa gleich viel`,
    line: (p) => `Was im Monat bleibt: Netto minus ${p.rent}, bei denselben ${p.pay} brutto im Monat${p.split ? ", Miete geteilt" : ""}.`,
    key: "Bleibt nach Steuern und Miete",
    parts: (net, rent) => `Netto ${net} · Miete ${rent}`,
    left: (v) => `${v} übrig`,
    short: (v) => `${v} zu wenig`,
    rent: {
      GBR: "die Durchschnittsmiete einer Wohnung mit zwei Schlafzimmern",
      USA: "die mittlere Miete mit Nebenkosten, die Mieter für drei Schlafzimmer zahlen",
      CHE: "die Durchschnittsmiete einer 3-Zimmer-Wohnung",
      ESP: "die mittlere Miete aus den Steuererklärungen für Mietverträge",
      CAN: "die Durchschnittsmiete einer Wohnung mit zwei Schlafzimmern",
      IRL: "die Durchschnittsmiete neuer Mietverträge",
    },
    taxSame: (where) => `Die Steuer ist überall ${where} gleich, nur die Miete unterscheidet sich.`,
    taxRegion: "Die Steuer folgt dem Bundesstaat, der Provinz, dem Kanton oder der Region der Stadt, aus dem Steuerrecht berechnet: eine Schätzung.",
    missing: (list) => `Keine amtliche Miete für ${list}, daher nicht dabei.`,
    none: (where, why) =>
      ({
        perSqm: `Kein Umzugs-Check ${where}: Die amtlichen Mieten der Städte gibt es nur pro Quadratmeter, und eine Wohnungsgröße müssten wir raten.`,
        benefit: `Kein Umzugs-Check ${where}: Die amtliche Stadtmiete ist, was alle Mieterhaushalte nach Wohngeld zahlen, nicht die Miete einer Wohnung, in die du ziehen könntest.`,
        none: `Kein Umzugs-Check ${where}: Wir haben keine amtliche Monatsmiete für die Städte gefunden.`,
        one: `Kein Umzugs-Check ${where}: Nur eine Stadt hat eine amtliche Monatsmiete.`,
      })[why],
  },
  link: {
    shared: (reach) => `Jemand hat diesen Check mit dir geteilt: Diese Immobilie war für die Person ${reach ? "erreichbar" : "nicht erreichbar"}. Gib dein eigenes Gehalt und Erspartes ein.`,
    ticket: (host) => `Teste deine Stadt: ${host}`,
    text: (city, verdict) => `${city}: ${verdict} Teste deine Stadt:`,
  },
};

const creditsPage = `# Quellen und Lizenz

Kostenlos zum Lernen und für andere nicht-kommerzielle Zwecke, mit Namensnennung. Kommerzielle Nutzung braucht Gaurav Hadas schriftliche Zustimmung. Für die Quelldaten gelten die Bedingungen des jeweiligen Herausgebers.

## Lizenz und Namensnennung

<details>
<summary><strong>Wer das gemacht hat</strong></summary>

Starting Out Atlas ist von **Gaurav Hada** geschrieben und gebaut. Es baut auf der Arbeit von Statistikern, Forschern
und Software-Autoren auf. Kein hier genannter Herausgeber, keine Behörde, Firma oder Person unterstützt das Projekt oder hat es geprüft.
Fehler beim Umgang mit ihren Zahlen sind die des Projekts.

</details>

<details>
<summary><strong>Lizenzen und wie du das Projekt nennst</strong></summary>

Kostenlos zum Lernen, für Bildung, privat und für andere nicht-kommerzielle Zwecke, mit Namensnennung. Kommerzielle Nutzung braucht vorher Gaurav Hadas schriftliche Zustimmung: Frag über ein GitHub-Issue im Repository des Projekts.

- **Code:** PolyForm Noncommercial License 1.0.0.\\
  [PolyForm-Lizenztext](https://polyformproject.org/licenses/noncommercial/1.0.0)
- **Eigene Texte, Diagramme und zusammengestellte Datensätze des Projekts:** CC BY-NC 4.0.\\
  [Lizenztext CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/legalcode)
- **Quelldaten:** nicht neu lizenziert. Es gelten die Bedingungen der Herausgeber, siehe unten.
- **Schrift und Software:** eigene Lizenzen, siehe unten.

So nennst du das Projekt: Starting Out Atlas, © 2026 Gaurav Hada, genutzt unter CC BY-NC 4.0.

</details>

## Datenquellen

<details>
<summary><strong>So liest du die Quellenliste</strong></summary>

Das Projekt nutzt amtliche Statistik, Zentralbanken, öffentliche Register und offene Daten, dazu GeoNames und eine verlinkte
Seite der SCHUFA. Die Nutzungsbedingungen der Herausgeber wurden am 25. Dezember 2026 gelesen. Wo sich eine Seite nicht öffnen ließ oder
die Frage offen lässt, sagt der Eintrag das; es heißt nicht, dass die Daten frei nutzbar sind. Das Projekt wählt aus,
ordnet neu und rechnet mit diesen Zahlen; was die Seite zeigt, ist also nicht die Darstellung der Herausgeber selbst.
Manche Quellen stecken nur in veröffentlichten Datendateien, für die es auf der Website noch keine Seite gibt.

</details>

<details>
<summary><strong>Internationale Organisationen</strong></summary>

**[ILOSTAT, Internationale Arbeitsorganisation](<https://ilostat.ilo.org/data/>)**\\
Junge Leute auf Jobsuche, ohne Job und Ausbildung, Gehalt nach Alter, Jobs von Hochschulabsolventen.\\
[Bedingungen: CC BY 4.0 für ILO-Datensätze](https://www.ilo.org/rights-and-permissions)

**[Vereinte Nationen, World Population Prospects](<https://population.un.org/wpp/>)**\\
Menschen im Alter von 15 Jahren, um die 15-Jährigen der USA zu zählen; aus der Kopie der ILO gelesen.\\
[Bedingungen: Die eigenen Berichte der UN dazu stehen unter CC BY 3.0 IGO](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf)

**[Institut für Arbeitsmarkt- und Berufsforschung (IAB), offene Stellen](<https://idw-online.de/en/news862774>)**\\
Die andere deutsche Zählung offener Stellen, zum Vergleich verlinkt; keine ihrer Zahlen wird übernommen.

**[Weltbank, World Development Indicators](<https://data.worldbank.org/indicator>)**\\
Verbraucherpreise, Jugendarbeitslosenquoten und Kaufkraftzahlen.\\
[Bedingungen: standardmäßig CC BY 4.0](https://datacatalog.worldbank.org/public-licenses)

**[OECD, Durchschnittsjahreslöhne](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE>)** und
**[OECD, Mietpreisindex](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS>)**\\
Gehälter und Mieten.\\
[Bedingungen: Daten mit Quellenangabe für jeden Zweck nutzbar (Kopie im Internet Archive)](https://web.archive.org/web/20261224041034/https://www.oecd.org/en/about/terms-conditions.html)

**[Bank für Internationalen Zahlungsausgleich, Wohnimmobilienpreise](<https://data.bis.org/topics/RPP>)**\\
Kaufpreisindex.\\
[Bedingungen: Statistiken mit Quellenangabe nutzbar; in kommerziellen Produkten ohne Aufpreis](https://data.bis.org/help/legal)

**Eurostat**: [Datenbank](<https://ec.europa.eu/eurostat/data/database>),
[offene Stellen](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_nace2/default/table>),
[offene Stellen je Quartal](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table>),
[Überqualifikation](<https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan>),
[Arbeitskostenindex](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_a/default/table?lang=en>),
[Arbeitskostenindex je Quartal](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table>)\\
Arbeit und Studium junger Leute, offene Stellen, Verdienste, Jobs von Absolventen, Erwachsene bei den Eltern, Irlands Mieten und die
zweite Gehaltszählung für sieben Länder. Source: Eurostat.\\
[Bedingungen: Nutzung mit Quellenangabe, Änderungen angegeben; einige Nicht-EU-Daten sind von kommerzieller Nutzung ausgenommen](https://ec.europa.eu/eurostat/help/copyright-notice)

**Internationaler Währungsfonds**, Länderberichte nach Artikel IV, die Note für die Preisdaten jedes Landes:
[USA](<https://www.imf.org/-/media/files/publications/cr/2026/english/1usaea2026001.pdf>) ·
[Kanada](<https://www.imf.org/-/media/files/publications/cr/2026/english/1canea2026001.pdf>) ·
[China](<https://www.imf.org/-/media/files/publications/cr/2026/english/1chnea2026001-source-pdf.pdf>) ·
[Deutschland](<https://www.imf.org/-/media/files/publications/cr/2026/english/1deuea2026001.pdf>) ·
[Japan](<https://www.imf.org/-/media/files/publications/cr/2026/english/1jpnea2026001.pdf>) ·
[Indien](<https://www.imf.org/-/media/files/publications/cr/2025/english/1indea2025003-source-pdf.pdf>) ·
[Großbritannien](<https://www.imf.org/-/media/files/publications/cr/2026/english/1gbrea2026001.pdf>) ·
[Frankreich](<https://www.imf.org/-/media/files/publications/cr/2026/english/1fraea2026001.pdf>) ·
[Italien](<https://www.imf.org/-/media/files/publications/cr/2026/english/1itaea2026001.pdf>) ·
[Brasilien](<https://www.imf.org/-/media/files/publications/cr/2026/english/1braea2026001.pdf>) ·
[Schweiz](<https://www.imf.org/-/media/files/publications/cr/2026/english/1cheea2026001.pdf>) ·
[Irland](<https://www.imf.org/-/media/files/publications/cr/2026/english/1irlea2026001.pdf>) ·
[Österreich](<https://www.imf.org/-/media/files/publications/cr/2026/english/1autea2026002.pdf>) ·
[Niederlande](<https://www.imf.org/-/media/files/publications/cr/2026/english/1nldea2026001.pdf>) ·
[Spanien](<https://www.imf.org/-/media/files/publications/cr/2026/english/1espea2026001.pdf>) ·
[Portugal](<https://www.imf.org/-/media/files/publications/cr/2026/english/1prtea2026001.pdf>) ·
[Schweden](<https://www.imf.org/-/media/files/publications/cr/2026/english/1sweea2026001.pdf>) ·
[Polen](<https://www.imf.org/-/media/files/publications/cr/2026/english/1polea2026001-source-pdf.pdf>)\\
[Bedingungen: IWF-Daten mit Quellenangabe nutzbar, kommerziell nur mit Erlaubnis; Publikationen sind stärker eingeschränkt](https://www.imf.org/en/about/copyright-and-terms)

</details>

<details>
<summary><strong>USA</strong></summary>

**US Bureau of Labor Statistics**: [offene Stellen](<https://www.bls.gov/jlt/>),
[Verbraucherpreise](<https://www.bls.gov/cpi/>),
[Stundenlöhne](<https://data.bls.gov/timeseries/CES0500000003>),
[die Lücke bei der Preiserhebung 2025](<https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm>)\\
Offene Stellen, Preise, Mietindex und eine zweite Gehaltszählung.\\
[Bedingungen: gemeinfrei, Quellenangabe erbeten](https://www.bls.gov/opub/copyright-information.htm)

**US Census Bureau**: [Tabelle AD-1](<https://www.census.gov/data/tables/time-series/demo/families/adults.html>),
[Dateien des Current Population Survey](<https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html>),
[American Community Survey, Ein-Jahres-Dateien](<https://www.census.gov/programs-surveys/acs/data/summary-file.html>) (Tabellen B25077, B25031, B24021, B25103, B25141),
[Housing Vacancy Survey, Tabelle 11A](<https://www.census.gov/housing/hvs/data/histtabs.html>)\\
Erwachsene bei den Eltern, Jobs von Absolventen, Hauswerte, Mieten, Löhne, Grundsteuer, Gebäudeversicherung und die bundesweite
Angebotsmiete.\\
[Bedingungen: als offene Daten veröffentlicht](https://www.census.gov/about/policies/open-gov.html)

**[Federal Reserve Bank of New York, Arbeitsmarkt für Hochschulabsolventen](<https://www.newyorkfed.org/research/college-labor-market>)**\\
Jobs und Gehälter von Absolventen. © 2026 Federal Reserve Bank of New York. Content from the New York Fed subject to the
Terms of Use at newyorkfed.org.\\
[Bedingungen: Nutzung mit Quellenangabe erlaubt, Kopien aber zu denselben Bedingungen; keine kommerzielle Nutzung des Namens](https://www.newyorkfed.org/privacy/termsofuse.html)

**Consumer Financial Protection Bureau**: [Rechner für die Schuldenquote](<https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf>),
[Ratgeber zum Immobilienkredit](<https://files.consumerfinance.gov/f/documents/cfpb_your-home-loan-toolkit_print_2026-08.pdf>), [private Kreditversicherung](<https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/>), [Nebenkosten beim Kauf](<https://www.consumerfinance.gov/owning-a-home/prepare/figure-out-how-much-you-want-to-spend/>)\\
Richtwerte für Kredite und Kaufnebenkosten.\\
[Bedingungen: gemeinfrei](https://www.consumerfinance.gov/privacy/website-privacy-policy/)

**[US-Justizministerium, Erklärung zu Maklerprovisionen](<https://www.justice.gov/atr/media/1421661/dl?inline=>)**\\
[Bedingungen: gemeinfrei, sofern nicht anders angegeben](https://www.justice.gov/legalpolicies)

</details>

<details>
<summary><strong>Kanada</strong></summary>

**Statistics Canada**: [Daten](<https://www150.statcan.gc.ca/n1/en/type/data>),
[offene Stellen](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410044101>),
[öffentliche Dateien der Arbeitskräfteerhebung](<https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X>),
[wie die Inflation berechnet wird](<https://www150.statcan.gc.ca/n1/pub/62f0014m/62f0014m2026005-eng.htm>),
[Wochenlöhne](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020401>),
[Löhne laut Arbeitgebern](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020301>)\\
Jobs, offene Stellen, Absolventen, Mieten, Preise und Wohnen bei den Eltern. Source: Statistics Canada, products as
listed, reference dates as shown. Reproduced and distributed on an "as is" basis with the permission of
Statistics Canada.\\
[Bedingungen: Statistics Canada Open Licence, kommerzielle Nutzung erlaubt](https://www.statcan.gc.ca/en/terms-conditions/open-licence)

**[Bank of Canada, Hypothekenzinsen](<https://www.bankofcanada.ca/rates/banking-and-financial-statistics/>)**\\
Kreditzinsen, erfasst, aber nicht gezeigt.\\
[Bedingungen: Nutzung mit Quellenangabe, Änderungen angegeben](https://www.bankofcanada.ca/terms/)

</details>

<details>
<summary><strong>Großbritannien</strong></summary>

Contains public sector information licensed under the Open Government Licence v3.0.
Contains HM Land Registry data © Crown copyright and database right 2026.

**Office for National Statistics**: [Beschäftigungszahlen der Arbeitskräfteerhebung](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa>), [offene Stellen](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms>),
[Mietindex](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23>),
[private Mieten nach Städten](<https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics>),
[junge Erwachsene bei den Eltern](<https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/youngadultslivingwiththeirparents>),
[Gewichte](<https://www.ons.gov.uk/economy/inflationandpriceindices/articles/consumerpriceinflationupdatingweights/2026>),
[Preise ohne Kosten für Eigentümer](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23>),
[Wochenlöhne](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/timeseries/kab9/emp>)\\
[Bedingungen: Open Government Licence v3.0 für die meisten Inhalte](https://www.ons.gov.uk/help/terms-conditions)

**[HM Land Registry, UK House Price Index](<https://www.gov.uk/government/collections/uk-house-price-index-reports>)**\\
Kaufpreise für Erstkäufer nach Städten.\\
[Bedingungen: Open Government Licence v3.0](https://www.gov.uk/government/publications/about-the-uk-house-price-index/about-the-uk-house-price-index)

**GOV.UK**: [Einkommensteuer](<https://www.gov.uk/income-tax-rates>),
[National Insurance](<https://www.gov.uk/national-insurance-rates-letters>),
[Stempelsteuer](<https://www.gov.uk/stamp-duty-land-tax/residential-property-rates>),
[English Housing Survey](<https://www.gov.uk/government/statistics/chapters-for-english-housing-survey-2025-to-2026-headline-findings-on-demographics-and-household-resilience/chapter-2-housing-costs-and-affordability>)\\
[Bedingungen: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Department for Education, Arbeitsmarktstatistik zu Absolventen](<https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-statistics>)**\\
[Bedingungen: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Schottische Regierung, Steuerpolitik 2026 bis 2027](<https://www.gov.scot/publications/scottish-budget-2026-2027/pages/4/>)**\\
[Bedingungen: Open Government Licence](https://www.gov.scot/crown-copyright/)

**[Walisische Regierung, Land Transaction Tax](<https://www.gov.wales/land-transaction-tax-rates-and-bands>)**\\
[Bedingungen: Open Government Licence](https://www.gov.wales/copyright-statement)

**[Bank of England, angebotene Zinsen für Haushalte](<https://www.bankofengland.co.uk/boeapps/database/>)**\\
Britische Immobilienkreditzinsen.\\
[Bedingungen: Datenbank unter der Open Government Licence](https://www.bankofengland.co.uk/legal)

**[Bank of England und FCA, Kredite ab dem 4,5-Fachen des Gehalts](<https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement>)**\\
Eine Kreditregel.\\
[Bedingungen: restriktiv. Material der Bank außerhalb ihrer Datenbank ist für nicht-kommerzielle Nutzung; anderes braucht Erlaubnis](https://www.bankofengland.co.uk/legal)

**[Britische Regierung, Konsultation zur Reform des Hauskaufs](<https://www.gov.uk/government/consultations/home-buying-and-selling-reform/home-buying-and-selling-reform>)**\\
Durchschnittliche Anwaltskosten beim Kauf.\\
[Bedingungen: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

</details>

<details>
<summary><strong>Deutschland und Euroraum</strong></summary>

**[Europäische Zentralbank, Zinsstatistik](<https://data.ecb.europa.eu/data/datasets/MIR>)**\\
Deutscher Immobilienkreditzins. Quelle: EZB-Statistik.\\
[Bedingungen: freie Nutzung mit Quellenangabe, Statistiken unverändert](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Deutsche Bundesbank, Zinsstatistik](https://www.bundesbank.de/en/statistics/money-and-capital-markets/interest-rates-and-yields)**\\
Ersatz für den deutschen Kreditzins, wenn die EZB nicht erreichbar ist.\\
[Bedingungen: dieselbe Weiterverwendungsregel der europäischen Zentralbanken](https://www.bundesbank.de/en/homepage/user-information/terms-of-use-regarding-the-reuse-of-escb-statistics-621188)

**[Deutsche Bundesbank, Finanzstabilitätsbericht 2025](<https://publikationen.bundesbank.de/publikationen-de/berichte-studien/finanzstabilitaetsberichte/finanzstabilitaetsbericht-2025-968826>)**\\
Wie neue Immobilienkredite in Deutschland aussehen.\\
[Bedingungen: Wiedergabe mit Quellenangabe, wie auf anderen Veröffentlichungen der Bundesbank vermerkt; für diesen Bericht nicht bestätigt](https://www.bundesbank.de/en/homepage/imprint)

**[BaFin, Aufsichtsmitteilung 12/2026 zum deutschen Wohnimmobilienmarkt](<https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Aufsichtsmitteilung/2026/aufsichtsmitteilung_12_2026_Deutscher_Wohnimmobilienmarkt.html>)**\\
[Bedingungen: darf mit Quellenangabe gespeichert, geteilt und wiedergegeben werden](https://www.bafin.de/EN/service/nutzungsbedingungen/nutzungsbedingungen_node_en.html)

**Destatis, Statistisches Bundesamt**: [wie die Inflation berechnet wird](<https://www.destatis.de/DE/Methoden/Qualitaet/Qualitaetsberichte/Preise/verbraucherpreis.pdf?__blob=publicationFile&v=6>),
[Reallöhne](<https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/02/PD26_068_62321.html>),
[Nominallohnindex](<https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Realloehne-Nominalloehne/_inhalt.html>),
[Verdienste](<https://www.destatis.de/EN/Themes/Labour/Earnings/_node.html>)\\
[Bedingungen: Nutzung mit Quellenangabe](https://www.destatis.de/EN/Service/Legal-Notice/_node.html)

**[Gutachterausschüsse NRW, Grundstücksmarktberichte der Städte](<https://www.boris.nrw.de/>)**\\
Wohnungspreise in Köln, Münster und Wuppertal, so wie der Ausschuss jeder Stadt sie druckt.
Gutachterausschüsse für Grundstückswerte in Nordrhein-Westfalen.\\
[Bedingungen: Datenlizenz Deutschland Zero 2.0](https://ckan.open.nrw.de/dataset/ad760913-eb7b-4843-b3b7-dc9100b788ca)

**[Gutachterausschuss Berlin, Immobilienmarktbericht](<https://www.berlin.de/gutachterausschuss/marktinformationen/marktanalyse/>)**\\
Wohnungspreise in Berlin.\\
[Bedingungen: Datenlizenz Deutschland Zero 2.0, im Bericht genannt](https://www.berlin.de/gutachterausschuss/_assets/amarktinformationen/amarktanalyse/04-03-010-2500.pdf)

**[Gutachterausschuss Hamburg, Immobilienmarktbericht 2026](<https://daten-hamburg.de/opendata/immobilienmarktberichte/IMB2026.pdf>)**\\
Wohnungspreise in Hamburg. Gutachterausschuss für Grundstückswerte in Hamburg, dl-de/by-2-0, Zahlen ausgewählt und
neu geordnet.\\
[Bedingungen: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschüsse Brandenburg, Grundstücksmarktbericht](<https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/GMB_Land.pdf>)**\\
Wohnungspreise in Potsdam. © Gutachterausschüsse für Grundstückswerte BB 2026, dl-de/by-2-0,
https://gutachterausschuss.brandenburg.de, Zahlen ausgewählt.\\
[Bedingungen: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschuss Lübeck, Grundstücksmarktübersicht](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)**\\
Wohnungspreise in Lübeck. Gutachterausschuss für Grundstückswerte in der Hansestadt Lübeck.\\
[Bedingungen: Wiedergabe mit Nennung der Quelle erlaubt, im Bericht vermerkt](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)

**[Deutschlandatlas, Angebotsmieten nach Kreisen](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)**\\
Mieten in deutschen Städten. Deutschlandatlas der Bundesregierung, Datentabelle des Statistischen Bundesamts, Mietdaten des
BBSR.\\
[Bedingungen: Kopieren und Verbreiten mit Quellenangabe erlaubt, in der Datendatei vermerkt](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)

**[SCHUFA, Score-Klassen](<https://www.schufa.de/en/scoring-data/new-score/>)**\\
Verlinkt, um den Score zu erklären; keine SCHUFA-Daten werden weiterveröffentlicht.\\
[Bedingungen: alle Rechte vorbehalten; nur private, nicht-kommerzielle Kopien](https://www.schufa.de/global/impressum/)

</details>

<details>
<summary><strong>Schweiz</strong></summary>

**[Schweizerische Nationalbank, Zinssätze](<https://data.snb.ch/en/topics/ziredev/cube/zikrepro>)**\\
Schweizer Hypothekarzins. Quelle: Schweizerische Nationalbank.\\
[Bedingungen: keine offene Lizenz. Nur nicht-kommerzielle Nutzung](https://www.snb.ch/en/srv/disclaimer_copyright)

**Bundesamt für Statistik**: [Mieten in den größten Städten](<https://statistik.admin.ch/de/asset/36398555>),
[wie die Inflation berechnet wird](<https://dam-api.bfs.admin.ch/hub/api/dam/assets/36894291/master>),
[Reallöhne](<https://www.bfs.admin.ch/news/de/2026-0493>)\\
[Bedingungen: Miettabelle und Methodenpapier sind als OPEN-BY gekennzeichnet, freie Nutzung mit Quellenangabe; die Medienmitteilung wurde nicht geprüft](https://statistik.admin.ch/de/asset/36398555)

**[Bundesamt für Wohnungswesen, wie Banken einen Immobilienkredit prüfen](<https://www.bwo.admin.ch/dam/fr/sd-web/VGHH8lAetJB1/Sicherung_Wohnraum_im_Alter_DE_Bericht_final.pdf>)**\\
Einzelne Zahlen zu den üblichen Grenzen der Banken.\\
[Bedingungen: Die Bundeswebsite verlangt für die Wiedergabe eine schriftliche Zustimmung; die Zahlen werden mit Link zitiert](https://www.admin.ch/gov/de/start/rechtliches.html)

**[Statistik Stadt Zürich, Verkaufspreise von Wohnungen](<https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157>)**\\
[Bedingungen: CC0](https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157)

**[OCSTAT, Genfer Statistikamt, Verkaufspreise von Wohnungen](<https://statistique.ge.ch/domaines/05/05_05/tableaux.asp>)**\\
Source: OCSTAT.\\
[Bedingungen: freie Nutzung mit Quellenangabe (rsGE B 4 40, Art. 21)](https://silgeneve.ch/legis/data/rsg_b4_40.htm)

</details>

<details>
<summary><strong>Indien</strong></summary>

**[Ministry of Statistics and Programme Implementation, Verbraucherpreise Wohnen](<https://esankhyiki.mospi.gov.in/macroindicators?product=cpi>)**
und [Verdienste in Städten, Arbeitskräfteerhebung 2025](<https://www.mospi.gov.in/uploads/latestReleases/latest_release_1782725204673_8c25a276-1b11-4737-b5b9-82061dad2ff8_Million_+cities-combined_Press_note.pdf>)\\
Mietindex und typischer Lohn in Großstädten.\\
[Bedingungen: Datensätze dürfen mit Quellenangabe weiterverwendet werden; für Berichte gelten eigene Bedingungen](https://www.mospi.gov.in/CopyrightPolicy)

**[MoSPI, Quartalsbericht zur Arbeitskräfteerhebung](<https://www.mospi.gov.in/>)**\\
[Bedingungen: Datensätze dürfen mit Namensnennung weiterverwendet werden](https://www.mospi.gov.in/CopyrightPolicy)

**[Press Information Bureau, wie die Inflation berechnet wird](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2227012&reg=3&lang=1>)**\\
[Bedingungen: freie Wiedergabe, korrekt und mit Nennung der Quelle](https://www.pib.gov.in/content/102_2_Copyright-Policy.aspx?reg=3&lang=1)

**[Economic Survey 2024-25, indische Regierung, Grafik XII.10](<https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/eschapter/echap12.pdf>)**\\
Ein zweiter Gehaltsvergleich, zitiert.\\
[Bedingungen: Die Website-Regeln des Ministeriums verlangen für die Wiedergabe eine Erlaubnis](https://www.indiabudget.gov.in/budget2024-25/website-policies.php)

**[Reserve Bank of India, Kreditzinsen](<https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080>)**\\
Immobilienkreditzins.\\
[Bedingungen: darf genau und unverändert mit Quellenangabe wiedergegeben werden](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**National Housing Bank, RESIDEX**: [Preise seit 2025](<https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024>)\\
Hauspreise in Städten. Source: National Housing Bank.\\
[Bedingungen: Die RESIDEX-Seite verlangt für die Wiedergabe eine vorherige schriftliche Erlaubnis (Kopie im Internet Archive)](https://web.archive.org/web/20250208100358/https://residex.nhbonline.org.in/Disclaimer.aspx).
Die [Hauptseite der Bank](https://www.nhb.org.in/copyright-policy/) erlaubt die freie Wiedergabe mit Quellenangabe.

**[NITI Aayog, Rahmenplan für bezahlbaren Wohnraum](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)**\\
Spanne der Stempelsteuer.\\
[Bedingungen: CC BY-NC-SA 4.0, nicht kommerziell und Weitergabe unter gleichen Bedingungen](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)

**[Income Tax Department, Steuer für Angestellte](<https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1>)**\\
[Bedingungen: freie Wiedergabe, korrekt und mit Nennung der Quelle](https://www.incometax.gov.in/iec/foportal/using-the-portal/webSitePolicies)

</details>

<details>
<summary><strong>Japan</strong></summary>

**Statistikbüro Japan**: [Arbeitskräfteerhebung](<https://www.stat.go.jp/english/data/roudou/index.html>),
[Erhebung zum Beschäftigungsstatus](<https://www.stat.go.jp/english/data/shugyou/index.html>),
[Verbraucherpreisindex](<https://www.stat.go.jp/english/data/cpi/index.html>),
[wie die Inflation berechnet wird](<https://www.stat.go.jp/english/data/cpi/1585.html>)\\
[Bedingungen: freie Nutzung mit Quellenangabe, auch kommerziell](https://www.stat.go.jp/english/info/riyou.html)

**e-Stat**: [Volkszählung](<https://www.e-stat.go.jp/stat-search/files?toukei=00200521>) und die
Basiserhebung zur Lohnstruktur\\
[Bedingungen: freie Nutzung mit Quellenangabe, auch kommerziell](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministerium für Gesundheit, Arbeit und Soziales, Statistik der Stellenvermittlung](<https://www.e-stat.go.jp/stat-search/files?toukei=00450222>)**\\
Offene Stellen je Arbeitsuchenden. Source: MHLW, Tabelle aus e-Stat, Berechnungen dieses Projekts.\\
[Bedingungen: Nutzungsbedingungen von e-Stat, freie Nutzung mit Quellenangabe](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministerium für Gesundheit, Arbeit und Soziales, Reallohnindex](<https://www.mhlw.go.jp/toukei/itiran/roudou/monthly/r07/25cp/dl/sankou25cp.pdf>)**\\
[monatliche Arbeitserhebung](<https://www.e-stat.go.jp/stat-search/files?toukei=00450071&tstat=000001011791>)\\
[Bedingungen: freie Nutzung mit Quellenangabe (Public Data License 1.0)](https://www.mhlw.go.jp/chosakuken/index.html)

</details>

<details>
<summary><strong>China, Frankreich, Italien und Brasilien</strong></summary>

**National Bureau of Statistics of China** (zitiert von der Website des National Bureau of Statistics, www.stats.gov.cn): [Durchschnittslöhne](<https://www.stats.gov.cn/sj/zxfb/>),
[wie die Inflation berechnet wird](<https://www.stats.gov.cn/english/PressRelease/202610/t20261015_1965500.html>),
[Löhne in Privatfirmen](<https://www.stats.gov.cn/english/PressRelease/202605/t20260518_1963740.html>)\\
[Bedingungen: restriktiv. Zitate mit Quellenangabe für Nachrichten oder kostenlose öffentliche Information](https://www.stats.gov.cn/english/nbs/200701/t20070104_59236.html)

**Insee**: [wie die Inflation berechnet wird](<https://www.insee.fr/fr/statistiques/serie/011815651>),
[Reallöhne](<https://www.insee.fr/fr/statistiques/9087193>)\\
Source : Insee.\\
[Bedingungen: Etalab Open Licence 2.0, kommerzielle Nutzung erlaubt](https://www.insee.fr/fr/information/2008466)

**Istat**: [wie die Inflation berechnet wird](<https://www.istat.it/wp-content/uploads/2026/02/NOTA_INFORMATIVA_PANIERE_2026-1.pdf>),
[reale Tariflöhne](<https://www.istat.it/wp-content/uploads/2026/05/Sintesi-Rapporto-Annuale-2026.pdf>)\\
[Bedingungen: CC BY 4.0, sofern nicht anders angegeben](https://www.istat.it/en/legal-notice/)

**IBGE**: [Volkszählung](<https://sidra.ibge.gov.br/pesquisa/censo-demografico/series-temporais>),
[PNAD Contínua](<https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html>),
[Miete im Preisindex](<https://sidra.ibge.gov.br/tabela/7060>),
[Verdienst aus allen Jobs](<https://sidra.ibge.gov.br/tabela/6390>),
[wie die Inflation berechnet wird](<https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html>),
[Reallöhne](<https://biblioteca.ibge.gov.br/visualizacao/livros/liv102275_informativo.pdf>)\\
[Bedingungen: Daten aus den Publikationen dürfen mit Angabe von IBGE genutzt werden (Kopie im Internet Archive)](https://web.archive.org/web/20261210115136/https://biblioteca.ibge.gov.br/biblioteca-servicos.html)

</details>

<details>
<summary><strong>Irland, Österreich, die Niederlande, Spanien, Portugal, Schweden und Polen</strong></summary>

Wie die Inflationszahl jedes Landes entsteht. Die übrigen Zahlen stammen von Eurostat, ILOSTAT, der OECD, der Weltbank
und der BIZ, siehe oben.

**[Irisches Statistikamt (CSO)](<https://www.cso.ie/en/methods/prices/consumerpriceindex/methodologydocuments/csoconsumerpriceindexmethodology/>)**\\
[Bedingungen: CC BY 4.0](https://cso.ie/en/aboutus/whoweare/copyrightpolicy)

**[Statistik Austria](<https://www.statistik.at/fileadmin/shared/QM/Standarddokumentationen/VW/std_v_vpi_hvpi.pdf>)**\\
[monatliche Verbraucherpreisdaten](<https://data.statistik.gv.at/web/meta.jsp?dataset=OGD_vpi25c18_VPI_2025COICOP18_1>)\\
[Bedingungen: Weiterverwendung, auch kommerziell, mit Nennung von STATISTIK AUSTRIA](https://www.statistik.at/en/about-us/responsibilities-and-principles/legal-basis/website-information)

**[Statistikamt der Niederlande (CBS)](<https://www.cbs.nl/nl-nl/longread/diversen/2026/cpi-lange-onderzoeksbeschrijving/1-wat-meet-de-cpi->)**\\
[Bedingungen: CC BY 4.0](https://www.cbs.nl/en-gb/about-us/website/copyright)

**[Instituto Nacional de Estadística, Spanien](<https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf>)**\\
Elaboración propia con datos extraídos del sitio web del INE: [www.ine.es](https://www.ine.es)\\
[Bedingungen: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Statistikamt Portugals (INE)](<https://www.ine.pt/publicacoes/DOCMET_PDF_246_1_0.pdf>)**\\
Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Bedingungen: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=pt)

**[Statistikamt Schwedens (SCB)](<https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf>)**\\
Source: Statistics Sweden.\\
[Bedingungen: CC BY 4.0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/)

**[Statistikamt Polens (GUS)](<https://stat.gov.pl/metainformacje/opis-wskaznikow-gus/wielkosci-i-wskazniki-oglaszane-gus/wskaznik-cen-towarow-i-uslug-konsumpcyjnych/>)**\\
[monatliche Verbraucherpreisdaten](<https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/>)\\
Source: Statistics Poland.\\
[Bedingungen: Weiterverwendung mit Quellenangabe](https://stat.gov.pl/en/copyright/)

</details>

<details>
<summary><strong>Gehalt nach Alter und Stadt, Kreditzinsen, Steuern und Sparen</strong></summary>

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 6 (age group)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/agegroupashetable6>)**\\
Gehalt nach Alter.\\
[Bedingungen: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 8 (place of residence)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/placeofresidencebylocalauthorityashetable8>)**\\
Gehalt nach Stadt.\\
[Bedingungen: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[US Bureau of Labor Statistics, Current Population Survey, usual weekly earnings (LEU0252888500)](<https://www.bls.gov/cps/earnings.htm>)**\\
Gehalt nach Alter.\\
[Bedingungen: gemeinfrei](https://www.bls.gov/opub/copyright-information.htm)

**[Statistics of the Federal Employment Agency, Germany: gross monthly pay](<https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html?topic_f=beschaeftigung-entgelt-entgelt>)**\\
Gehalt nach Alter.\\
[Bedingungen: freie Nutzung mit Quellenangabe](https://statistik.arbeitsagentur.de/DE/Home/Service/Impressum/impressum_node.html)

**[Federal Statistical Office, Swiss Earnings Structure Survey](<https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0304010000_205/>)**\\
Gehalt nach Alter.\\
[Bedingungen: freie Nutzung mit Quellenangabe](https://opendata.swiss/en/terms-of-use)

**[Statistics Sweden, salary structure statistics by age](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/>)**\\
Gehalt nach Alter.\\
[Bedingungen: CC0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Japan MHLW, Basic Survey on Wage Structure (e-Stat)](<https://www.e-stat.go.jp/en/stat-search/files?toukei=00450091&tstat=000001011429>)**\\
Gehalt nach Alter.\\
[Bedingungen: CC BY 4.0](https://www.e-stat.go.jp/en/terms-of-use)

**[US Federal Housing Finance Agency, National Mortgage Database aggregate statistics](<https://www.fhfa.gov/data/nmdb>)**\\
Zins für Immobilienkredite.\\
[Bedingungen: gemeinfrei](https://www.fhfa.gov/about/fhfa-policies/website-privacy-policy)

**[Banco Central do Brasil, time series 20774](<https://dadosabertos.bcb.gov.br/dataset/20774-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-direcionados---pessoas-fisicas---fi>)**\\
Zins für Immobilienkredite.\\
[Bedingungen: ODbL](http://www.opendefinition.org/licenses/odc-odbl)

**[People's Bank of China, China Monetary Policy Report](<https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html>)**\\
Zins für Immobilienkredite.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html)

**[German tax and social insurance law, 2026](<https://www.gesetze-im-internet.de/estg/__32a.html>)**\\
Steuern und Sozialabgaben auf das Gehalt.\\
[Bedingungen: Gesetze und amtliche Bekanntmachungen sind nicht urheberrechtlich geschützt](https://www.gesetze-im-internet.de/urhg/__5.html)

**[US Internal Revenue Service and state revenue departments, 2026](<https://www.irs.gov/pub/irs-drop/rp-25-32.pdf>)**\\
Steuern und Sozialabgaben auf das Gehalt.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.irs.gov/)

**[Swiss Federal Tax Administration, tax calculator](<https://swisstaxcalculator.estv.admin.ch/>)**\\
Steuern und Sozialabgaben auf das Gehalt.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[GOV.UK, Scottish Income Tax](<https://www.gov.uk/scottish-income-tax>)**\\
Steuern und Sozialabgaben auf das Gehalt.\\
[Bedingungen: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[GOV.UK, Repaying your student loan](<https://www.gov.uk/repaying-your-student-loan>)**\\
Steuern und Sozialabgaben auf das Gehalt.\\
[Bedingungen: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[European Central Bank, bank interest rates on household term deposits, Germany](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.DE.B.L22.A.R.A.2250.EUR.N>)**\\
Zinsen auf Sparkonten.\\
[Bedingungen: freie Nutzung mit Quellenangabe](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Reserve Bank of India, weighted average rate on fresh rupee term deposits](<https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx>)**\\
Zinsen auf Sparkonten.\\
[Bedingungen: freie Nutzung mit Quellenangabe](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**[US Federal Deposit Insurance Corporation, national deposit rates](<https://www.fdic.gov/national-rates-and-rate-caps>)**\\
Zinsen auf Sparkonten.\\
[Bedingungen: gemeinfrei](https://www.fdic.gov/policies)

**[German Finance Ministry, monthly report December 2026](<https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2026/12/Inhalte/Kapitel-2-Analysen/2-2-finanzbildung-fuer-alle-lebensphasen.html>)**\\
Angenommener Ertrag langfristigen Sparens.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.bundesfinanzministerium.de/Web/DE/Meta/Impressum/impressum.html)

**[Financial Conduct Authority, Handbook Notice 51: projection rates](<https://www.fca.org.uk/publication/handbook/handbook-notice-51.pdf>)**\\
Angenommener Ertrag langfristigen Sparens.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.fca.org.uk/legal)

**[Federal Reserve Bank of Philadelphia, Survey of Professional Forecasters](<https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/spf-q1-2026>)**\\
Angenommener Ertrag langfristigen Sparens.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.philadelphiafed.org/about-us/legal-notice)

**[Swiss Federal Tax Administration, report on capital and wealth taxes, 2023](<https://www.estv2.admin.ch/stp/berichte/stp-berichte-2023-20231122-de.pdf>)**\\
Angenommener Ertrag langfristigen Sparens.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[Press Information Bureau, India: Employees' Provident Fund interest rate](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2234502&reg=48&lang=2>)**\\
Angenommener Ertrag langfristigen Sparens.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://www.pib.gov.in/)

**[State registration departments and laws, stamp duty and registration fees](<https://igr.karnataka.gov.in/>)**\\
Stempelsteuer und Registergebühren je Bundesstaat.\\
[Bedingungen: keine offene Lizenz; Zahlen mit Quellenangabe zitiert](https://registration.telangana.gov.in/)

</details>

<details>
<summary><strong>„Kann ich kaufen?“ in Spanien, Portugal, Kanada, Österreich, Polen und Schweden</strong></summary>

Stadtpreise und Mieten, Steuer- und Kreditregeln und Sparzinsen für den Wohnungsrechner in diesen sechs Ländern.

**Spanien**

**[Ministerium für Wohnen und Stadtentwicklung, Spanien: geschätzte Wohnungswerte](<https://cdn.transportes.gob.es/estadistica/BoletinOnline2/35103500.xls>)**\\
Wohnungspreise pro Quadratmeter in den Städten.\\
[Bedingungen: Nutzung mit Quellenangabe erlaubt (spanisches Gesetz zur Weiterverwendung öffentlicher Daten)](https://datos.gob.es/es/aviso-legal)

**[Ministerium für Wohnen und Stadtentwicklung, Spanien: Mietindex aus Steuererklärungen](<https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv>)**\\
Mieten in den Städten.\\
[Bedingungen: Nutzung mit Quellenangabe erlaubt (spanisches Gesetz zur Weiterverwendung öffentlicher Daten)](https://datos.gob.es/es/aviso-legal)

**[Statistikamt Spaniens (INE), jährliche Verdienststrukturerhebung](<https://www.ine.es/jaxiT3/Tabla.htm?t=28201>)**\\
Gehalt der 25- bis 34-Jährigen, Teilzeit und unterjährige Arbeit mitgezählt. Elaboración propia con datos extraídos del sitio web del INE.\\
[Bedingungen: CC BY 4.0](https://www.ine.es/dyngs/AYU/index.htm?cid=125)

**[Statistikamt Spaniens (INE), Hypothekenstatistik](<https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736170236&menu=ultiDatos&idp=1254735576757>)**\\
Wie lange neue Wohnkredite laufen. Elaboración propia con datos extraídos del sitio web del INE.\\
[Bedingungen: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Spanisches Einkommensteuer- und Sozialversicherungsrecht, 2026](<https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf>)**\\
Nettogehalt.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf)

**[Europäische Zentralbank, Zinsen für Festgeld von Haushalten, Spanien](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.ES.B.L22.A.R.A.2250.EUR.N>)**\\
Was Erspartes auf dem Bankkonto bringt.\\
[Bedingungen: frei mit Quellenangabe, Zahlen unverändert](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Bank von Spanien, Hinweise zu Hypotheken für Bankkunden](<https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/>)**\\
Welcher Anteil des Nettogehalts für die Kreditrate gehen darf.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/)

**[Königliches Dekret 716/2009](<https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352>)**\\
Die übliche Grenze: Kredit höchstens 80 % des Preises.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352)

**[Gesetz 5/2019 über Immobilienkreditverträge](<https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814>)**\\
Wer welche Kosten eines Wohnkredits trägt.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814)

**[Königliches Dekret 1426/1989, Notargebühren](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111>)**\\
Notargebühren.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111)

**[Königliches Dekret 1427/1989, Grundbuchgebühren](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112>)**\\
Grundbuchgebühren.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112)

**[Steuerbehörde Kataloniens, Grunderwerbsteuer](<https://atc.gencat.cat/ca/tributs/itpajd/>)**\\
Steuer beim Kauf in Barcelona.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://atc.gencat.cat/ca/tributs/itpajd/)

**[Steuerbehörde Valencias, Grunderwerbsteuer](<https://atv.gva.es/va/>)**\\
Steuer beim Kauf in Valencia.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://atv.gva.es/va/)

**[Regionalregierung Andalusiens, Grunderwerbsteuer](<https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html>)**\\
Steuer beim Kauf in Sevilla und Málaga.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html)

**[Provinzrat von Bizkaia, Grunderwerbsteuer](<https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados>)**\\
Steuer beim Kauf in Bilbao.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados)

**Portugal**

**[Statistikamt Portugals (INE), mittlerer Verkaufspreis pro Quadratmeter](<https://www.ine.pt/xurl/indx/0012234/EN>)**\\
Wohnungspreise in den Städten, die 12 Monate bis zu jedem Quartal. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Bedingungen: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Statistikamt Portugals (INE), mittlere Miete pro Quadratmeter neuer Mietverträge](<https://www.ine.pt/xurl/indx/0014696/EN>)**\\
Mieten in den Städten, die 12 Monate bis zu jedem Quartal. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Bedingungen: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Portugiesisches Einkommensteuer- und Sozialversicherungsrecht, 2026](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx>)**\\
Nettogehalt.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx)

**[Europäische Zentralbank, Zinsen für Festgeld von Haushalten, Portugal](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.L22.A.R.A.2250.EUR.N>)**\\
Was Erspartes auf dem Bankkonto bringt.\\
[Bedingungen: frei mit Quellenangabe, Zahlen unverändert](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Bank von Portugal, makroprudenzielle Empfehlung 1/2026](<https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf>)**\\
Grenzen für Kredit zum Preis, Rate zum Gehalt und Laufzeit.\\
[Bedingungen: mit Quellenangabe weiterverwendet, keine Lizenz angegeben](https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf)

**[Steuer- und Zollbehörde Portugals: Gesetz zur Grunderwerbsteuer](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx>)**\\
Steuer beim Kauf, nach Preisstufen.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx)

**[Stempelsteuergesetz, Portugal](<https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777>)**\\
Stempelsteuer beim Kauf.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777)

**[Gesetzesdekret 48-A/2024, Entlastung für Käufer bis 35](<https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024>)**\\
In den Hinweisen genannt, nicht in der Rechnung.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024)

**[Institut für Register und Notariat, Portugal: Kaufurkunde aus einer Hand](<https://justica.gov.pt/Servicos/Casa-pronta>)**\\
Gebühr für Kaufurkunde und Eintragung.\\
[Bedingungen: mit Quellenangabe weiterverwendet, keine Lizenz angegeben](https://justica.gov.pt/Servicos/Casa-pronta)

**Kanada**

**[Statistik Kanada, Zensus 2021: Wert eigener Wohnungen](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810025601>)**\\
Wohnungspreise in den Städten: was Eigentümer als Wert ihres Zuhauses nannten. Source: Statistics Canada, table 98-10-0256-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Bedingungen: Offene Lizenz von Statistik Kanada, kommerzielle Nutzung erlaubt](https://www.statcan.gc.ca/en/reference/licence)

**[Statistik Kanada und Kanadische Hypotheken- und Wohnungsbaugesellschaft, Mietmarkterhebung](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410013301>)**\\
Mieten einer Zweizimmerwohnung in den Städten. Source: Statistics Canada, table 34-10-0133-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Bedingungen: Offene Lizenz von Statistik Kanada, kommerzielle Nutzung erlaubt](https://www.statcan.gc.ca/en/reference/licence)

**[Kanadische Steuerbehörde, Revenu Québec und Steuerrecht der Provinzen, 2026](<https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/>)**\\
Nettogehalt.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/)

**[Kanadische Zentralbank, Zins für einjährige Einlagen](<https://www.bankofcanada.ca/valet/observations/V80691339/csv>)**\\
Was Erspartes auf dem Bankkonto bringt.\\
[Bedingungen: Nutzung mit Quellenangabe](https://www.bankofcanada.ca/terms/)

**[Institut für Finanzplanung und FP Canada, Leitlinien für Prognoseannahmen](<https://institutpf.org/en/projection-assumption-guidelines>)**\\
Was ein Aktienfonds bringen kann.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://institutpf.org/en/projection-assumption-guidelines)

**[Aufsichtsbehörde für Finanzinstitute Kanadas, Leitlinie B-20](<https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages>)**\\
Der höhere Zins, mit dem Banken einen Kredit prüfen.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages)

**[Kanadische Hypotheken- und Wohnungsbaugesellschaft, Grenzen für die Schuldenlast](<https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator>)**\\
Welcher Anteil des Gehalts für Wohnen und andere Schulden gehen darf.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator)

**[Finanzministerium Kanadas, Regeln für versicherte Hypotheken](<https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html>)**\\
Anzahlungsregeln für versicherte Kredite.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html)

**[Finanzministerium von Ontario, Grunderwerbsteuer](<https://www.ontario.ca/document/land-transfer-tax>)**\\
Steuer beim Kauf in Ottawa und Toronto.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.ontario.ca/document/land-transfer-tax)

**[Stadt Toronto, städtische Grunderwerbsteuer](<https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/>)**\\
Torontos eigene Steuer beim Kauf.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/)

**[Regierung von British Columbia, Grunderwerbsteuer](<https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax>)**\\
Steuer beim Kauf in Vancouver.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax)

**[Stadt Montreal, Grunderwerbsteuer (Willkommenssteuer)](<https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279>)**\\
Steuer beim Kauf in Montreal.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279)

**[Regierung von Alberta, Grundbuchgebühren](<https://www.alberta.ca/land-titles-overview>)**\\
Eintragungsgebühren in Calgary.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.alberta.ca/land-titles-overview)

**Österreich**

**[Statistik Austria, Immobilien-Durchschnittspreise aus dem Grundbuch](<https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise>)**\\
Wohnungspreise pro Quadratmeter in den Städten. Source: STATISTIK AUSTRIA.\\
[Bedingungen: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Statistik Austria, Mikrozensus Wohnkosten](<https://www.statistik.at/statistiken/bevoelkerung-und-soziales/wohnen/wohnkosten>)**\\
Wiens Miete pro Quadratmeter. Source: STATISTIK AUSTRIA.\\
[Bedingungen: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Österreichisches Einkommensteuer- und Sozialversicherungsrecht, 2026](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570>)**\\
Nettogehalt.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570)

**[Europäische Zentralbank, Zinsen für Festgeld von Haushalten, Österreich](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.AT.B.L22.A.R.A.2250.EUR.N>)**\\
Was Erspartes auf dem Bankkonto bringt.\\
[Bedingungen: frei mit Quellenangabe, Zahlen unverändert](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Finanzmarktaufsicht Österreich, Rundschreiben 02/2025](<https://www.fma.gv.at/en/>)**\\
Richtwerte für Kredit zum Preis, Rate zum Gehalt und Laufzeit.\\
[Bedingungen: mit Quellenangabe weiterverwendet, keine Lizenz angegeben](https://www.fma.gv.at/en/)

**[Grunderwerbsteuergesetz und Gerichtsgebührengesetz, Österreich](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531>)**\\
Steuer und Eintragungsgebühren beim Kauf.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531)

**Polen**

**[Polnische Nationalbank, Datenbank der Wohnungspreise](<https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx>)**\\
Wohnungspreise pro Quadratmeter in den Städten.\\
[Bedingungen: mit Quellenangabe weiterverwendet, keine Lizenz angegeben](https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx)

**[Polnisches Einkommensteuer- und Sozialversicherungsrecht, 2026](<https://www.podatki.gov.pl/pit/>)**\\
Nettogehalt.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.podatki.gov.pl/pit/)

**[Europäische Zentralbank, Zinsen für Festgeld von Haushalten, Polen](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PL.B.L22.F.R.A.2250.PLN.N>)**\\
Was Erspartes auf dem Bankkonto bringt.\\
[Bedingungen: frei mit Quellenangabe, Zahlen unverändert](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Polnische Finanzaufsicht, Empfehlung S](<https://www.knf.gov.pl/>)**\\
Regeln für Anzahlung, Rate zum Gehalt und Laufzeit.\\
[Bedingungen: mit Quellenangabe weiterverwendet, keine Lizenz angegeben](https://www.knf.gov.pl/)

**[Finanzministerium Polens, Steuer auf zivilrechtliche Geschäfte](<https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/>)**\\
Steuer beim Kauf einer gebrauchten Wohnung.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/)

**Schweden**

**[Statistikamt Schwedens, Verkaufspreise von Genossenschaftswohnungen](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BO__BO0501__BO0501C/FastprisBRFRegionAr/>)**\\
Wohnungspreise in den Städten. Source: Statistics Sweden.\\
[Bedingungen: CC0, frei nutzbar](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Schwedisches Einkommensteuergesetz, 2026](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/>)**\\
Nettogehalt.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/)

**[Europäische Zentralbank, Zinsen für Festgeld von Haushalten, Schweden](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.SE.B.L22.F.R.A.2250.SEK.N>)**\\
Was Erspartes auf dem Bankkonto bringt.\\
[Bedingungen: frei mit Quellenangabe, Zahlen unverändert](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Schwedischer Versicherungsverband und Schwedische Rentenbehörde, Standard für Rentenprognosen](<https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/>)**\\
Was ein Aktienfonds bringen kann.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/)

**[Gesetz 2026:226 zur Begrenzung von Wohnkrediten](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/>)**\\
Regeln für Kredit zum Preis und Tilgung.\\
[Bedingungen: amtlicher Gesetzestext, frei nutzbar](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/)

**[Schwedische Vermessungs- und Grundbuchbehörde (Lantmäteriet), Stempelsteuer](<https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/>)**\\
In den Hinweisen genannt: Genossenschaftswohnungen zahlen keine.\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/)

**Für mehrere dieser Länder**

**[Europäische Wertpapier- und Marktaufsichtsbehörde, Kosten und Wertentwicklung von Anlageprodukten für Kleinanleger, 2025](<https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf>)**\\
Eine vergangene 10-Jahres-Rendite von Aktienfonds nach Kosten (Spanien, Portugal, Österreich, Polen).\\
[Bedingungen: keine offene Lizenz; Zahl mit Quelle und Link zitiert](https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf)

</details>

<details>
<summary><strong>Orte</strong></summary>

**[GeoNames](<https://www.geonames.org/>)**\\
Koordinaten der Städte, nur für die Städte auf dieser Website.\\
[Bedingungen: CC BY 4.0](https://www.geonames.org/about.html)

</details>

<details>
<summary><strong>Weitere zitierte Dokumente</strong></summary>

Aussagen dazu, was die Preiszahl jedes Landes mitzählt, haben in den Datendateien des Projekts einen eigenen Link und ein Zitat:
Methodenpapiere und Seiten der oben genannten Ämter sowie der UNECE. Die Kredit-, Gebühren- und Steuerregeln des
Kauf-Checks haben eine schriftliche Quellenangabe, darunter deutsches Recht, Schweizer Kantonsgesetze, die Hypotheken-Richtlinien
der Schweizerischen Bankiervereinigung und Grenzen der Reserve Bank of India. Diese Texte bleiben bei ihren Autoren; ihre
Bedingungen wurden nicht einzeln geprüft.

</details>

## Gestaltung, Schrift und Software

<details>
<summary><strong>Forschung und Leitfäden</strong></summary>

Die Definitionen folgen den Vergleichbarkeitsnotizen in der Projektdokumentation, die sich an die Arbeitsdefinitionen der ILO,
die Berufsklassifikation ISCO-08, die Bildungsklassifikation ISCED und die COICOP-Preiskategorien anlehnen.

Das Seitendesign stützt sich auf die folgenden Arbeiten.

### Klare Diagramme

- [Franconeri, Padilla, Shah, Zacks und Hullman, The Science of Visual Data Communication (2021)](https://par.nsf.gov/servlets/purl/10350294)
- [Ajani und Kollegen, über fokussierte, entrümpelte Diagramme](https://par.nsf.gov/servlets/purl/10350268)
- [Borkin und Kollegen, Beyond Memorability (2016)](https://vcg.seas.harvard.edu/publications/20150101-beyond-memorability-visualization-recognition-and-recall/paper)
- [Kong und Kollegen, über Diagrammtitel und Erinnern (2019)](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1145/3290605.3300576?fields=title,abstract)

### Worte, Schmuck, Erzählung und Bewegung

- [Stokes und Kollegen, über Text in Liniendiagrammen (2022)](https://arxiv.org/html/2208.01780v3)
- [Bateman und Kollegen, über Verzierungen in Diagrammen (2010)](https://sites.stat.columbia.edu/gelman/communication/Bateman2010.pdf)
- [Segel und Heer, Narrative Visualization (2010)](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf)
- [Tversky und Kollegen, über Animation (2002)](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf)

### Wie Menschen eine Seite lesen

- [Nielsen Norman Group, wie wenig Nutzer lesen](https://www.nngroup.com/articles/how-little-do-users-read/)
- [Nielsen Norman Group, Scrollen und Aufmerksamkeit](https://www.nngroup.com/articles/scrolling-and-attention/)
- [Datawrapper, Text in Datengrafiken](https://www.datawrapper.de/blog/text-in-data-visualizations/)

### Veröffentlichte Beispieldiagramme

- [Financial Times, Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md)
- [Pew Research Center, veröffentlichte Diagramme](https://www.pewresearch.org/short-reads/2026/08/19/after-a-long-fade-is-teen-summer-employment-in-the-us-rebounding/)
- [Our World in Data, veröffentlichte Diagramme](https://ourworldindata.org/grapher/unemployment-rate-for-young-people)

</details>

<details>
<summary><strong>Schrift</strong></summary>

Auf die lateinischen und Devanagari-Zeichen gekürzt, die die Website nutzt, und von der Website selbst ausgeliefert.

[Instrument Sans](https://github.com/Instrument/instrument-sans), Copyright 2022 The Instrument Sans Project Authors.

[Noto Sans Devanagari](https://github.com/notofonts/devanagari), Copyright 2022 The Noto Project Authors.

[SIL Open Font License 1.1](/fonts/OFL.txt)

</details>

<details>
<summary><strong>Open-Source-Software</strong></summary>

Jede behält ihre eigene Lizenz.

**Website:** Astro, React, Tailwind CSS, Zod, clsx und tailwind-merge (MIT).

**Datenverarbeitung:** Python; Pydantic (MIT), pypdf und xlrd (BSD), certifi (MPL 2.0).

**Bauen und Testen:** TypeScript und Playwright (Apache 2.0); Vitest, pytest, Ruff und Astro check (MIT);
Wrangler (MIT oder Apache 2.0).

</details>
`;

export const dePages: PagesDictionary = {
  meta: {
    job: { title: "Job finden · Starting Out Atlas", description: (countries) => `Ist es für junge Leute schwerer als 2019, einen Job zu finden? ${countries} Länder, jedes verglichen mit seinem eigenen 2019.` },
    paid: { title: "Geld verdienen · Starting Out Atlas", description: (countries) => `Hat das Gehalt seit 2019 mit Lebenskosten, Miete und Kaufpreisen mitgehalten? ${countries} Länder, jedes verglichen mit seinem eigenen 2019, in Geld.` },
    home: { title: "Ein Zuhause besitzen · Starting Out Atlas", description: (countries) => `Können sich junge Menschen noch ein Zuhause leisten? Kaufpreise und Kredite gegenüber dem Gehalt seit 2019 und seit deine Eltern anfingen, in ${countries} Ländern.` },
    credits: { title: "Quellen und Lizenz · Starting Out Atlas", description: "Von wem die Zahlen stammen, zu welchen Bedingungen, und wie du diese Website nutzen darfst." },
    notFound: { title: "Seite nicht gefunden · Starting Out Atlas", description: "Unter dieser Adresse gibt es keine Seite." },
    imageAlt: "Starting Out Atlas: Ist der Start ins Erwachsenenleben schwerer als 2019?",
  },
  notFound: { heading: "Seite nicht gefunden", text: "Unter dieser Adresse gibt es keine Seite. Wähle oben „Job finden“ oder „Geld verdienen“." },
  footer: {
    line: "Amtliche Statistik, jedes Land gegen sein eigenes 2019.",
    updated: (date) => `Daten aktualisiert am ${date}.`,
    sources: "Basiert auf veröffentlichten Zahlen der UN-Arbeitsorganisation, der Weltbank, der OECD, von Eurostat, der Bank für Internationalen Zahlungsausgleich, nationalen Statistikämtern und anderen öffentlichen Stellen. Jedes Diagramm nennt seine eigenen.",
    licence: "© 2026 Gaurav Hada. Kostenlos zum Lernen und für andere nicht-kommerzielle Nutzung mit Namensnennung; kommerzielle Nutzung braucht vorher eine schriftliche Zustimmung.",
    credits: "Quellen und Lizenz",
    codeLicence: "Code-Lizenz",
    contentLicence: "Inhalts-Lizenz",
    follow: "Neuigkeiten verfolgen:",
  },
  method: "Ganze Methode und alle Quellen",
  /** The countries tested and left out, folded under the method. */
  missing: {
    title: "Fehlende Länder und Datensätze",
    intro: "Acht weitere Länder wurden am 25. Dezember 2026 geprüft und nicht aufgenommen. „Fehlt“ heißt: Unsere Prüfung hat es an diesem Tag nicht gefunden, nicht, dass das Land nichts veröffentlicht. Eine neue Veröffentlichung kann das ändern.",
    country: "Land",
    what: "Was fehlt",
    know: "Kennst du diese Daten?",
    rows: {
      DNK: "Eine Zahl für 2025, die sich mit 2019 vergleichen lässt (2025 wurde anders gezählt als vorher); eine amtliche Zählung der offenen Stellen. Außerdem widersprechen sich die beiden amtlichen Lohnzahlen.",
      BEL: "Eine Zahl für 2025 aus der zweiten amtlichen Quelle zu den Löhnen. Nach den vorhandenen Zahlen kommen die beiden Quellen zu gegensätzlichen Ergebnissen.",
      FIN: "Eine verlässliche Zahl der 15- bis 24-Jährigen, die seit einem Jahr oder länger Arbeit suchen, für 2019 und für das neueste Jahr.",
      CZE: "Eine Zahl für 2022, ein Jahr, das in einer der Zahlenreihen fehlt. Außerdem widersprechen sich die beiden amtlichen Lohnzahlen.",
      NOR: "Eine Zahl der 15- bis 24-Jährigen, die seit einem Jahr oder länger Arbeit suchen, die veröffentlicht und nicht zurückgehalten wird.",
      KOR: "Eine Zahl der 15- bis 24-Jährigen, die seit einem Jahr oder länger Arbeit suchen, die veröffentlicht und nicht zurückgehalten wird; eine Zählung der UN-Arbeitsorganisation (ILO) der 15- bis 24-Jährigen, die weder arbeiten noch in Ausbildung sind.",
      NZL: "Eine Zahl für 2025 zu den 15- bis 24-Jährigen, die seit einem Jahr oder länger Arbeit suchen.",
      AUS: "Ein amtlicher jährlicher Mietindex, der bis 2025 reicht: Auf den geprüften Wegen war keiner zu finden.",
    },
  },
  jobNotes: {
    dates: { label: "Stand der Zahlen", text: "Jede Zahl ist die neueste amtliche und trägt ihr Datum. Monats- und Quartalszahlen sind über die letzten vier Quartale gemittelt, damit jede Jahreszeit einmal zählt. Manche Länder enden früher: Ihre Zahl ist jährlich, oder die Umfrage wurde geändert." },
    who: (per) => ({ label: `Wer die ${per} sind`, text: `Alle in diesem Alter, auch Studierende. Jede Altersgruppe hat ihre eigenen ${per}; die beiden Zahlen kann man also nicht addieren, die Menschen schon.` }),
    news: { label: "Warum die Nachrichten mehr nennen", text: "Nachrichten nennen meist die Arbeitslosenquote: den Anteil der Suchenden an allen, die arbeiten oder suchen. Wir rechnen auf alle in dem Alter. Viele Studierende tun keines von beidem; deshalb ist unsere Zahl aus denselben Umfragen niedriger." },
    looking: { label: "Auf Jobsuche", text: "Kein Job, bereit zu starten und in den letzten vier Wochen gesucht. Wer auch nur eine Stunde bezahlt in der Woche arbeitet, gilt als erwerbstätig. Die Überschrift zählt Länder mit vergleichbarer Umfrage. Die USA und Kanada zählen auch vorübergehend Freigestellte mit. Die USA und Großbritannien fragen ab 16 Jahren." },
    care: (countries) => ({ label: "Vorsicht beim Vergleich", text: `Hier wurde die Umfrage nach 2019 geändert; ein Teil der Änderung kann daher kommen: ${countries}. Das britische Statistikamt warnt, dass seine Zahlen ab 2023 weniger verlässlich sind.` }),
    openJobs: { label: "Offene Stellen", text: "Der Schnitt aus vier Quartalen oder dem Kalenderjahr, aus der Arbeitgeberbefragung jedes Landes. Die Suchenden sind jeden Alters ab 15 oder 16. Die deutsche Bundesagentur für Arbeit zählt mehr Menschen je offene Stelle, weil sie alle dort Gemeldeten zählt, nicht nur die, die in den letzten vier Wochen gesucht haben. Spanien und Portugal melden viel weniger offene Stellen als ihre Nachbarn, und Schweden hat 2024 seine Arbeitgeberbefragung geändert: Lies diese drei mit Vorsicht." },
    china: { label: "China", text: "China veröffentlicht keine Umfrage, die so zählt. Die gezeigte Zahl ist eine Schätzung der UN-Arbeitsorganisation. Die Behörde sagt selbst, solche Schätzungen sollten nicht zum Ländervergleich dienen; deshalb zählt die Zahl nicht mit. Chinas eigene Zahl gilt nur für Städte." },
    neet: { label: "Ohne Job und Ausbildung", text: "Ohne Job und nicht in Schule, Uni oder Ausbildung, egal ob auf Jobsuche oder nicht." },
    india: { label: "Indien", text: "Die Umfrage erfasst weniger Menschen, als dort leben; die echten Zahlen sind also wohl höher. Die Zahlen je 1.000 sind davon nicht betroffen." },
  },
  paidNotes: {
    dates: { label: "Stand der Zahlen", text: "Jede Zahl ist die neueste amtliche und trägt ihr Datum. Monats- und Quartalszahlen sind über die letzten vier Quartale gemittelt, damit jede Jahreszeit einmal zählt. Manche Länder enden früher: Ihre Zahl ist jährlich, oder die Umfrage wurde geändert." },
    example: (p) => ({ label: "Die Beispielperson", text: `Dieselbe Person auf jedem Tab: ${p.pay} brutto im Monat (2019), alles zum Leben nötig, ${p.rent} Miete und eine Immobilie für ${p.home} im Kopf oder einen neuen Kredit, der ${p.share} des Gehalts kostete. Das sind runde, ausgedachte Beträge, keine Durchschnitte, in der Währung jedes Landes, nie umgerechnet. Darauf wenden wir die amtlichen Änderungen und die durchschnittlichen Gehaltserhöhungen an. Der „Kauf-Check“ startet stattdessen beim typischen Gehalt jedes Landes, weil echte Immobilien echte Preise haben.` }),
    pay: { label: "Gehalt", text: "Durchschnittsgehalt brutto, aller Altersgruppen oder in manchen Ländern der 25- bis 34-Jährigen; Indiens Umfrage sagt nicht, ob es brutto ist. Jedes Land wird mit seinem eigenen 2019 verglichen, in eigener Währung." },
    twoPay: { label: "Zwei Gehaltszahlen", text: "Statistikämter zählen Gehälter auf mehrere Arten, deshalb prüfen wir unsere Zahl mit einer zweiten amtlichen. Ein Land bekommt nur dann eine Antwort, wenn beide übereinstimmen; sonst stehen beide da. Unter „Gehalt“ gilt ein Land nur dann als vorn oder hinten, wenn beide das Gehalt mehr als 1\u00a0% von den Kosten entfernt sehen. Das Gehalt für einen Vollzeitjob verteilt die Lohnsumme des ganzen Landes auf Vollzeitstellen." },
    chinaIndia: { label: "China und Indien", text: "Chinas zwei Gehaltszahlen und Indiens Mietdaten gelten nur für Städte, deshalb fehlen sie in den Überschriften. Indiens zweite Gehaltszahl reicht von 2017–18 bis 2023–24; deshalb zeigt „Gehalt“, wie viel weniger man davon kaufen kann, keinen Betrag seit 2019. Kaufpreise für Brasilien, China und Indien gelten nur für Städte. Indien hat seine Gehaltsumfrage im Januar 2025 geändert, deshalb enden seine Gehalts-, Miet- und Kaufpreiszahlen 2024." },
    living: { label: "Lebenskosten", text: "Der Verbraucherpreisindex jedes Landes: was ein typischer Haushalt kauft, von Essen und Energie bis Miete, Kleidung, Handy, Verkehr und Ausgehen. Die Nachrichten nennen den Anstieg „Inflation“. Der Kauf einer Immobilie ist nicht drin, deshalb haben Kaufpreise ein eigenes Diagramm. Manche Ämter zählen Kosten von Eigentümern als die Miete, die ihr Zuhause bringen würde; Kanada, Irland und Schweden zählen Kreditzinsen; andere lassen diese Kosten weg." },
    counts: { label: "Was die Inflation mitzählt", text: "Einkommensteuer und Sparen fehlen überall, weil die Zahl nur erfasst, was Haushalte zum Verbrauchen kaufen; Italien und Indien sagen das für Ausgaben allgemein, nicht namentlich. Wir fanden keine aktuelle amtliche Seite zu Kreditzinsen für China, Italien oder Spanien, keine zum Immobilienkauf für Portugal und keine zur Krankenversicherung für China, Schweden oder Großbritannien, deshalb steht dort „Keine Angabe“. Chinas und Deutschlands Sätze zum Immobilienkauf oder zu Kreditzinsen stammen aus älteren Papieren der Ämter." },
    imf: (p) => ({ label: "Die Prüfung des IWF", text: `Der Internationale Währungsfonds benotet die Preisdaten, die er von jedem Land bekommt, von A bis D. ${p.good} Länder hier haben ein A: ausreichend für seine Arbeit. Ein B, also einige Mängel, aber im Großen und Ganzen ausreichend, haben: ${p.countries}. ${p.notes}` }),
    imfNote: (country, note) => `${country}: ${note}`,
    rent: { label: "Miete", text: "Der Schnitt dessen, was alle Mieter zahlen, alte und neue Verträge zusammen; er bewegt sich also langsamer als die Angebotsmiete für eine leere Wohnung. Ein neuer Vertrag kostet oft mehr." },
    homeYears: (share) => ({ label: "Kaufen: Kredit und Preis", text: `Die Zahlen zum Kredit nehmen die Monatsrate eines neuen Kredits über 30 Jahre zum Durchschnittszins des Jahres; 2019 waren es ${share} des Bruttogehalts. Für ein späteres Jahr rechnen wir diesen Anteil mal den Anstieg der Kaufpreise, mal die Änderung der Rate desselben Kredits durch den Zins, geteilt durch den Anstieg des Gehalts. Wir nehmen an, dass das Eigenkapital in beiden Jahren derselbe Anteil am Preis ist, deshalb kürzt es sich heraus. Jahresgehälter sind der Preis gegen ein ganzes Bruttojahresgehalt: die Hürde beim Ansparen des Eigenkapitals.` }),
    same: { label: "Etwa gleich", text: "In den Miet- und Kauf-Diagrammen: höchstens rund 1\u00a0% Änderung. Die kleinen Balken dort zeigen die genaue Richtung." },
    canIBuy: (pending) => ({
      label: "Kauf-Check",
      text: `Der Kredit ist der Preis plus Steuern und Gebühren minus Erspartes, sobald das Eigenkapital gespart ist. Wir nehmen an, dass Preis und Zins während des Sparens gleich bleiben. Das Netto gilt für eine Person ohne Kinder: in Großbritannien und Indien aus den Steuerstufen berechnet, in Deutschland, den USA, der Schweiz, Spanien, Portugal, Kanada, Österreich, Polen und Schweden zwischen Gehaltsstufen abgelesen, die aus den Steuerregeln berechnet sind. Die Kaufsteuern in England und Schottland gelten für Erstkäufer; Wales hat keinen Rabatt für sie. Schottische Gehälter werden mit Schottlands Stufen besteuert. Ein britischer Studienkredit wird nur abgezogen, wenn du einen wählst. In der Schweiz muss der Kredit innerhalb von 15 Jahren auf zwei Drittel des Preises sinken; der Rest darf bleiben. US-Grundsteuer und -Versicherung sind, was Eigentümer in der Region jeder Stadt 2025 typischerweise zahlten. US-Kaufpreise sind der mittlere Wert, den Eigentümer für ihr Zuhause angeben, Stadt mit Umland (2025). Deutsche Preise sind durchschnittliche Verkaufspreise der amtlichen Gutachterausschüsse. ${pending ? "Die Kaufpreise für Indiens Städte bereiten wir noch vor: Die National Housing Bank (NHB) muss erst bestätigen, dass wir ihre amtlichen Zahlen zeigen dürfen. Bis dahin gibst du den Preis ein; Stempelsteuer und Registergebühr des Bundesstaats kommen dazu, teils geschätzt." : "Indiens Städtepreise sind Bewertungen der Kreditgeber laut National Housing Bank (NHB) je Quadratfuß Wohnfläche; Stempelsteuer und Registergebühr des Bundesstaats kommen dazu, teils geschätzt."} Preise in spanischen, portugiesischen, kanadischen, österreichischen, polnischen und schwedischen Städten stammen von den Statistikämtern, Spaniens Wohnungsbauministerium und Polens Zentralbank. Preise in niederländischen, französischen und irischen Städten stammen von den Statistikämtern und Frankreichs offenem Register der Immobilienverkäufe. Italienische Städtepreise sind Schätzungen der Immobilienmarktbeobachtungsstelle der italienischen Steuerbehörde: der Wert aller in einem Jahr verkauften Wohnungen geteilt durch ihre Wohnfläche; Mieten stammen aus ihren offenen Daten. Japanische Städtepreise sind der mittlere Quadratmeterpreis verkaufter Bestandswohnungen laut Ministerium für Land, Infrastruktur, Verkehr und Tourismus; Mieten stammen aus der Einzelhandelspreiserhebung des Statistikamts Japans. Für Japan gibt es keinen amtlichen durchschnittlichen Kreditzins, du gibst ihn ein. Wo es keinen offenen amtlichen Städtepreis gibt, gibst du den Preis ein; Lohn, Steuern und der Kreditzins sind trotzdem die des Landes; Kreditgrenzen und Kaufnebenkosten sind unsere eigene, so markierte Annahme.`,
    }),
    rateUp: { label: "Wenn der Zins steigt", text: "Was nach Ende der festen Zinsjahre noch offen ist, abbezahlt über die restlichen Jahre, mit einem um zwei Prozentpunkte höheren Zins. Das ist ein Test, keine Prognose." },
    rentOrBuy: { label: "Mieten oder kaufen", text: "Nicht gerechnet: Einkommensteuer auf beiden Seiten, Hausverwaltungsgebühren und Umzugskosten. Preisanstieg und Ertrag aufs Ersparte sind Annahmen, keine Prognosen; eine kleine Änderung verschiebt die Antwort um Jahre." },
    payCare: (countries) => ({ label: "Gehalt: Vorsicht beim Vergleich", text: `Hier wurde die Gehaltsumfrage nach 2019 geändert: ${countries}.` }),
    homesCare: (countries) => ({ label: "Kaufpreise: Vorsicht beim Vergleich", text: `Hier wurde nach 2019 geändert, wie Kaufpreise erfasst werden: ${countries}.` }),
    rentCare: (countries) => ({ label: "Miete: Vorsicht beim Vergleich", text: `Hier wurde nach 2019 geändert, wie Mieten erfasst werden: ${countries}.` }),
  },
  credits: {
    loanRate: "Quelle: Kreditzinsen",
    people: "Quelle: Jobsuchende und Bevölkerung", openings: "Quelle: offene Stellen", germanyOther: "Deutschlands andere Zählung",
    iab: "Institut für Arbeitsmarkt- und Berufsforschung (IAB), offene Stellen, drittes Quartal 2025",
    pay: "Quelle: Gehalt", living: "Quelle: Lebenskosten", how: "Quelle: wie die Inflation berechnet wird", secondPay: "Quelle: zweite Gehaltszählung", homes: "Quelle: Kaufpreise",
    rent: "Quelle: Miete", canIBuy: "Quelle: Kauf-Check", bankRules: "Quelle: Bankregeln, Kredit-Score, Mieten oder kaufen",
  },
  foot: {
    second: "Stimmen andere amtliche Zahlen mit unseren überein?",
    secondLine: () => "Wie viel mehr oder weniger sich vom Durchschnittsgehalt als 2019 kaufen ließ, nach der Zahl auf dieser Seite und nach einer anderen amtlichen, jeweils mit Datum.",
    here: (value) => `Hier: ${value}`,
    other: (value, years) => `Andere Zählung: ${value}${years ? ` (${years})` : ""}.`,
    years: (from, to) => `${from} bis ${to}`,
    more: (size) => `${size} mehr`,
    less: (size) => `${size} weniger`,
    facts: "Was die Inflationszahl jedes Landes mitzählt, in den Worten seines Amts",
    inList: (label) => `${label}`,
    counts: (label) => `Zählt mit: ${label}`,
    leavesOut: (label) => `Außen vor: ${label}`,
    method: "Ganze Methode, Land für Land",
    methodRows: { pay: "Gehalt", living: "Lebenskosten", homes: "Kaufpreise", rent: "Miete" },
    noComparable: "Keine vergleichbare Zahl.",
    rules: "Bankregeln und Kaufkosten beim „Kauf-Check“",
    loanRate: (rate, product, period) => `Kreditzins: ${rate}, ${product}, ${period}.`,
    rule: (amount, source) => `${amount}: ${source}.`,
    range: (from, to) => `${from} bis ${to}`,
    times: (range) => `${range}-fach`,
    years_: (range) => `${range} Jahre`,
  },
  creditsPage,
  licences: { code: "Volle Lizenz für den Code", content: "Volle Lizenz für Texte, Diagramme und zusammengestellte Daten" },

  data: {
    "Gross monthly earnings of all employees, full-time, part-time and marginal, including special payments (nominal wage index).":
      "Bruttomonatsverdienste aller Beschäftigten, Vollzeit, Teilzeit und geringfügig, mit Sonderzahlungen (Nominallohnindex).",
    "All-worker pay, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100. The office links the old and new survey over 2022 and says the break cannot be fully removed.":
      "Lohn aller Beschäftigten, nicht 25–34: Die ILO-Reihe endet 2022. Umgerechnet auf 2019 = 100. Das Amt verknüpft alte und neue Erhebung über 2022 und sagt, der Bruch lasse sich nicht ganz beseitigen.",
    "Rebased so that 2019 = 100. October 2025 was never collected, so 2026 is January to the newest quarter against the same months of 2019. 2025 is the bureau's own annual average.":
      "Umgerechnet auf 2019 = 100. Der Oktober 2025 wurde nie erhoben, deshalb reicht 2026 von Januar bis zum neuesten Quartal, gegen dieselben Monate 2019. 2025 ist der Jahresschnitt des Amts selbst.",
    "Pay after prices, all ages":
      "Lohn nach Preisen, alle Altersgruppen",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff. The 2026 figure is provisional.":
      "Alter 22–29 aus der nationalen Statistik. Umgerechnet auf 2019 = 100. 2021: neue Berufsklassifikation (SOC 2020) in der Gewichtung; das ONS hat 2021 nach der alten und der neuen veröffentlicht. 2020 und 2021 enthalten Beschäftigte in Zwangsbeurlaubung. Die Zahl für 2026 ist vorläufig.",
    "Eurostat labour cost index, wages and salaries per hour worked, gross, all ages, industry, construction and services (NACE B to S), public sector included in most of them.":
      "Eurostat-Arbeitskostenindex, Löhne und Gehälter je geleisteter Stunde, brutto, alle Altersgruppen, Industrie, Bau und Dienstleistungen (NACE B bis S), in den meisten mit öffentlichem Dienst.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      "Stundenlohn aller Beschäftigten, nicht 25–34: Die Umfrage änderte sich 2021 und 2024. Umgerechnet auf 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      "Stundenlohn aller Beschäftigten, nicht 25–34: Die ILO-Reihe endet 2020. Umgerechnet auf 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.":
      "Stundenlohn aller Beschäftigten, nicht 25–34: Die ILO-Zahlen für 25–34 stammen aus einer jährlichen Einkommenserhebung (EU-SILC), teils in Euro. Umgerechnet auf 2019 = 100.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      "Stundenlohn aller Beschäftigten, nicht 25–34: Die Umfrage änderte sich 2021. Umgerechnet auf 2019 = 100.",
    "National consumer price index. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent).":
      "Nationaler Verbraucherpreisindex. Der CPI-U zählt Wohnkosten von Eigentümern als unterstellte Miete.",
    "Rebased so that 2019 = 100. October 2025 was not collected; 2025 is the bureau's own annual average.":
      "Umgerechnet auf 2019 = 100. Der Oktober 2025 wurde nicht erhoben; 2025 ist der Jahresschnitt des Amts selbst.",
    "National consumer price index. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      "Nationaler Verbraucherpreisindex. Kanadas Index zählt Eigentümerkosten direkt: Hypothekenzinsen, Ersatzkosten und Grundsteuer, deshalb hoben ihn die Zinsanstiege 2022–2023.",
    "National consumer price index. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      "Nationaler Verbraucherpreisindex. Chinas Index gewichtet Wohnen nur gering; selbst genutztes Eigentum zählt als unterstellte Miete.",
    "National consumer price index. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Nationaler Verbraucherpreisindex. Der deutsche Verbraucherpreisindex (VPI) zählt selbst genutztes Eigentum als Mietwert; der EU-Index HVPI nicht.",
    "National consumer price index. Japan's CPI includes an imputed rent for owner-occupied homes.":
      "Nationaler Verbraucherpreisindex. Japans Index enthält eine unterstellte Miete für selbst genutztes Eigentum.",
    "National consumer price index. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      "Nationaler Verbraucherpreisindex. Indiens Index erfasst Wohnen (Mieten) nur in Städten; Wohnen auf dem Land nicht.",
    "Rebased so that 2019 = 100. The years before 2025 are MOSPI's own linked back series.":
      "Umgerechnet auf 2019 = 100. Die Jahre vor 2025 sind die von MOSPI selbst verkettete Rückrechnung.",
    "National consumer price index. For the UK the index is CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      "Nationaler Verbraucherpreisindex. Für Großbritannien führt die Weltbank den CPIH, der Wohnkosten von Eigentümern als unterstellte Miete zählt; die Nachrichten nennen den CPI ohne sie (3,4 % gegenüber 3,9 % für 2025).",
    "National consumer price index. French CPI leaves out owner-occupied housing.":
      "Nationaler Verbraucherpreisindex. Frankreichs Index lässt selbst genutztes Eigentum weg.",
    "National consumer price index. Italian CPI leaves out owner-occupied housing.":
      "Nationaler Verbraucherpreisindex. Italiens Index lässt selbst genutztes Eigentum weg.",
    "National consumer price index. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      "Nationaler Verbraucherpreisindex. Der IPCA erfasst städtische Familien in 16 Regionen mit 1 bis 40 Mindestlöhnen; nur Miete, keine Eigentümerkosten.",
    "National consumer price index. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      "Nationaler Verbraucherpreisindex. Der Schweizer Index zählt selbst genutztes Eigentum als Mietwert, Mieten wiegen also schwer. Die stark gestiegenen Prämien der Pflicht-Krankenversicherung sind nicht drin.",
    "National consumer price index. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Nationaler Verbraucherpreisindex. Irlands Index zählt Eigentümerkosten über die Hypothekenzinsen, daher haben ihn die Zinserhöhungen 2022–2023 angehoben; der EU-Index HVPI lässt sie weg.",
    "National consumer price index. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Nationaler Verbraucherpreisindex. Österreichs nationaler Index zählt einen Teil der Eigentümerkosten, aber nicht den Kauf einer Immobilie.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Austria's own 12-month change on the same month of 2025.":
      "Umgerechnet auf 2019 = 100. Die Monate 2026 folgen der 12-Monats-Veränderung von Statistics Austria gegenüber demselben Monat 2025.",
    "National consumer price index. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Nationaler Verbraucherpreisindex. Der niederländische Index zählt selbst genutzte Immobilien als Mietwert; der EU-Index HVPI nicht.",
    "National consumer price index. Spanish CPI leaves out owner-occupied housing.":
      "Nationaler Verbraucherpreisindex. Der spanische Index lässt selbst genutztes Wohneigentum weg.",
    "National consumer price index. Portuguese CPI leaves out owner-occupied housing.":
      "Nationaler Verbraucherpreisindex. Der portugiesische Index lässt selbst genutztes Wohneigentum weg.",
    "National consumer price index. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Nationaler Verbraucherpreisindex. Schwedens Index zählt Eigentümerkosten direkt, darunter Hypothekenzinsen und Abschreibung, daher haben ihn die Zinserhöhungen 2022–2023 angehoben.",
    "National consumer price index. Polish CPI leaves out owner-occupied housing.":
      "Nationaler Verbraucherpreisindex. Der polnische Index lässt selbst genutztes Wohneigentum weg.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Poland's own 12-month change on the same month of 2025.":
      "Umgerechnet auf 2019 = 100. Die Monate 2026 folgen der 12-Monats-Veränderung des polnischen Statistikamts gegenüber demselben Monat 2025.",
    "BIS selected residential property prices, nominal, quarterly; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: Bestandswohnungen, je Wohnung, saisonbereinigt (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, quarterly; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: Residential Property Price Index bis 2021, MLS Home Price Index ab 2022.",
    "BIS selected residential property prices, nominal, quarterly; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; 70 Städte: Bestandswohnungen in 70 großen und mittleren Städten (BIZ aus Städteindizes des NBS).",
    "BIS selected residential property prices, nominal, quarterly; national: Destatis House Price Index, all dwellings.":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: Häuserpreisindex von Destatis, alle Wohnimmobilien.",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (MLIT).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, qualitätsbereinigt (MLIT).",
    "BIS selected residential property prices, nominal, quarterly; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; 10, dann 18 Städte: Neubau- und Bestandswohnungen in 10 Städten bis 1. Quartal 2022, in 18 Städten ab 2. Quartal 2022 (RBI).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, per dwelling (ONS).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, je Wohnung (ONS).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (INSEE).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, qualitätsbereinigt (INSEE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Banca d'Italia, Istat).",
    "BIS selected residential property prices, nominal, quarterly; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; Ballungsräume: Neubau- und Bestandswohnungen in Ballungsräumen (Zentralbank Brasiliens).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, qualitätsbereinigt, mit Kredit gekauft (Bundesamt für Statistik).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Irisches Statistikamt, CSO).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Central Bank of Austria).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien (Oesterreichische Nationalbank).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Statistikamt der Niederlande, CBS, und NVM).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Eurostat aus INE-Daten).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, based on sales (INE).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien, auf Basis von Verkäufen (INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Statistics Sweden).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: alle Wohnimmobilien (Statistikamt Schwedens, SCB).",
    "BIS selected residential property prices, nominal, quarterly; national: new and existing flats only (Statistics Poland).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, vierteljährlich; landesweit: nur Neubau- und Bestandswohnungen (Statistikamt Polens, GUS).",
    "BLS CPI-U rent of primary residence, monthly.":
      "BLS CPI-U, Miete der Hauptwohnung, monatlich.",
    "Statistics Canada CPI rent, monthly.":
      "Verbraucherpreise Miete von Statistics Canada, monatlich.",
    "OECD CPI CP041 actual rentals for housing, national index, monthly.":
      "OECD-Verbraucherpreise CP041, tatsächliche Mieten für Wohnungen, nationaler Index, monatlich.",
    "Statistics Bureau CPI national rent (家賃), monthly.":
      "Nationale Miete (家賃) im Verbraucherpreisindex des Statistikbüros, monatlich.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals. The 2012 base ends in December 2025 and is not chained to the 2024 base.":
      "Umgerechnet auf 2019 = 100. Gruppe Wohnen, nicht die tatsächlichen Mieten (COICOP 04.1). Die Basis 2012 endet im Dezember 2025 und ist nicht mit der Basis 2024 verkettet.",
    "ONS CPI 04.1 actual rentals for housing, monthly.":
      "ONS-Verbraucherpreise 04.1, tatsächliche Mieten, monatlich.",
    "Eurostat harmonised CPI CP041 actual rentals for housing, monthly.":
      "Harmonisierter Verbraucherpreisindex von Eurostat, CP041, tatsächliche Mieten, monatlich.",
    "IBGE IPCA residential rent, monthly changes chained to an index.":
      "Wohnungsmiete im IPCA des IBGE, Monatsänderungen zu einem Index verkettet.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest.":
      "Umgerechnet auf 2019 = 100. Für Irland nutzen wir die OECD-Reihe nicht: Sie enthält auch Hypothekenzinsen.",
    "Rebased so that 2019 = 100. The national rent series the OECD carries stops at December 2025.":
      "Umgerechnet auf 2019 = 100. Die nationale Mietreihe der OECD endet im Dezember 2025.",
    "Yearly pay per full-time job":
      "Jahresgehalt je Vollzeitstelle",
    "OECD average annual wage: national-accounts wage bill per full-time-equivalent employee, gross, mean, all ages and sectors. Part-time work is counted as a share of a full-time job, so a shift to part-time does not lower it.":
      "OECD-Durchschnittsjahreslohn: Lohnsumme aus der Volkswirtschaftsrechnung je Vollzeitäquivalent, brutto, Mittelwert, alle Altersgruppen und Branchen. Teilzeit zählt als Anteil einer Vollzeitstelle, mehr Teilzeit senkt ihn also nicht.",
    "All-worker fallback, not 25-34: the survey changed in 2020, 2025. Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Die Umfrage änderte sich 2020 und 2025. Umgerechnet auf 2019 = 100.",
    "Labour Force Survey: usual gross pay of employees, mean, full- and part-time, monthly as derived by the ILO.":
      "Arbeitskräfteerhebung: übliches Bruttogehalt von Beschäftigten, Mittelwert, Voll- und Teilzeit, von der ILO auf Monate umgerechnet.",
    "Ages 25-34 from ILOSTAT. Rebased so that 2019 = 100.":
      "Alter 25–34 aus ILOSTAT. Umgerechnet auf 2019 = 100.",
    "NBS average yearly wage of employed persons in urban NON-PRIVATE units (state, collective, joint-stock and foreign-invested units with 5 or more staff), gross, mean, all ages. Private firms, the self-employed and rural work are left out.":
      "Durchschnittsjahreslohn des Statistikamts (NBS) in städtischen NICHT-PRIVATEN Betrieben (staatlich, kollektiv, Aktien- und ausländisch finanzierte Betriebe ab 5 Beschäftigten), brutto, Mittelwert, alle Altersgruppen. Privatfirmen, Selbstständige und Arbeit auf dem Land fehlen.",
    "All-worker fallback, not 25-34: no 25-34 pay series is published. 2020 and 2022 are read from the next year's release (figure minus its increase). Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Für 25–34 wird keine Gehaltsreihe veröffentlicht. 2020 und 2022 stammen aus der Veröffentlichung des Folgejahres (Zahl minus Zuwachs). Umgerechnet auf 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Die ILO-Reihe endet 2022. Umgerechnet auf 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO publishes no 25-34 earnings series. Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Die ILO veröffentlicht keine Verdienstreihe für 25–34. Umgerechnet auf 2019 = 100.",
    "Periodic Labour Force Survey: earnings of employees (regular salaried and casual), mean. The self-employed, about half of Indian workers, are not in it.":
      "Periodische Arbeitskräfteerhebung: Verdienste von Beschäftigten (fest angestellt und Gelegenheitsarbeit), Mittelwert. Selbstständige, etwa die Hälfte der Erwerbstätigen Indiens, fehlen.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100.":
      "Alter 25–34 aus ILOSTAT, behalten, obwohl sich die Umfrage 2025 änderte: Es gibt keine Reihe für alle Beschäftigten als Ersatz. Umgerechnet auf 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series has no 2019 figure. Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Die ILO-Reihe hat keine Zahl für 2019. Umgerechnet auf 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Die Umfrage änderte sich 2021 und 2024. Umgerechnet auf 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Die ILO-Reihe endet 2020. Umgerechnet auf 2019 = 100.",
    "Continuous PNAD: usual gross pay of employees from the main job, mean, full- and part-time.":
      "Laufende Haushaltserhebung PNAD: übliches Bruttogehalt von Beschäftigten aus dem Hauptjob, Mittelwert, Voll- und Teilzeit.",
    "All-worker fallback, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.": "Ersatzweise alle Beschäftigten, nicht 25–34: Die ILO-Zahlen für 25–34 stammen aus einer jährlichen Einkommensumfrage (EU-SILC), einige davon in Euro. Umgerechnet auf 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      "Ersatzweise alle Beschäftigten, nicht 25–34: Die Umfrage änderte sich 2021. Umgerechnet auf 2019 = 100.",
    "World Bank consumer price index, annual average. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent). The World Bank series ends in 2024; 2025 is carried forward with BLS CPI-U, the same index.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Der CPI-U zählt Wohnkosten von Eigentümern als unterstellte Miete. Die Weltbank-Reihe endet 2024; 2025 wird mit demselben Index (BLS CPI-U) fortgeschrieben.",
    "Rebased so that 2019 = 100. 2025 carried forward with BLS CPI-U (the World Bank series ends earlier).":
      "Umgerechnet auf 2019 = 100. 2025 mit dem BLS CPI-U fortgeschrieben (die Weltbank-Reihe endet früher).",
    "World Bank consumer price index, annual average. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Kanadas Index zählt Eigentümerkosten direkt: Hypothekenzinsen, Ersatzkosten und Grundsteuer, deshalb hoben ihn die Zinsanstiege 2022–2023.",
    "Rebased so that 2019 = 100.": "Umgerechnet auf 2019 = 100.",
    "World Bank consumer price index, annual average. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Chinas Index gewichtet Wohnen nur gering; selbst genutztes Eigentum zählt als unterstellte Miete.",
    "World Bank consumer price index, annual average. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Der deutsche Verbraucherpreisindex (VPI) zählt selbst genutztes Eigentum als Mietwert; der EU-Index HVPI nicht.",
    "World Bank consumer price index, annual average. Japan's CPI includes an imputed rent for owner-occupied homes.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Japans Index enthält eine unterstellte Miete für selbst genutztes Eigentum.",
    "World Bank consumer price index, annual average. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Indiens Index erfasst Wohnen (Mieten) nur in Städten; Wohnen auf dem Land nicht.",
    "World Bank consumer price index, annual average. For the UK the World Bank carries CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Für Großbritannien führt die Weltbank den CPIH, der Wohnkosten von Eigentümern als unterstellte Miete zählt; die Nachrichten nennen den CPI ohne sie (3,4\u00a0% gegenüber 3,9\u00a0% für 2025).",
    "World Bank consumer price index, annual average. French CPI leaves out owner-occupied housing.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Frankreichs Index lässt selbst genutztes Eigentum weg.",
    "World Bank consumer price index, annual average. Italian CPI leaves out owner-occupied housing.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Italiens Index lässt selbst genutztes Eigentum weg.",
    "World Bank consumer price index, annual average. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Der IPCA erfasst städtische Familien in 16 Regionen mit 1 bis 40 Mindestlöhnen; nur Miete, keine Eigentümerkosten.",
    "World Bank consumer price index, annual average. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      "Verbraucherpreisindex der Weltbank, Jahresschnitt. Der Schweizer Index zählt selbst genutztes Eigentum als Mietwert, Mieten wiegen also schwer. Die stark gestiegenen Prämien der Pflicht-Krankenversicherung sind nicht drin.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: Bestandswohnungen, je Wohnung, saisonbereinigt (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: Residential Property Price Index bis 2021, MLS Home Price Index ab 2022.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; 70 Städte: Bestandswohnungen in 70 großen und mittleren Städten (BIZ aus Städteindizes des NBS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Destatis House Price Index, all dwellings.":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: Häuserpreisindex von Destatis, alle Wohnimmobilien.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (MLIT).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, qualitätsbereinigt (MLIT).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; 10, dann 18 Städte: Neubau- und Bestandswohnungen in 10 Städten bis 1. Quartal 2022, in 18 Städten ab 2. Quartal 2022 (RBI).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, per dwelling (ONS).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, je Wohnung (ONS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (INSEE).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, qualitätsbereinigt (INSEE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Banca d'Italia, Istat).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; Ballungsräume: Neubau- und Bestandswohnungen in Ballungsräumen (Zentralbank Brasiliens).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      "BIZ-Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, qualitätsbereinigt, mit Kredit gekauft (Bundesamt für Statistik).",
    "BLS CPI-U rent of primary residence, annual average.": "BLS CPI-U, Miete der Hauptwohnung, Jahresschnitt.",
    "Statistics Canada CPI rent, annual mean of the monthly index.": "Mietindex von Statistics Canada (Verbraucherpreise), Jahresmittel des Monatsindex.",
    "OECD CPI CP041 actual rentals for housing, annual index.": "OECD-Verbraucherpreise CP041, tatsächliche Mieten für Wohnungen, Jahresindex.",
    "Statistics Bureau CPI national rent (家賃), annual mean.": "Landesweiter Mietindex (家賃) des Statistikbüros, Jahresmittel.",
    "2015-base and 2020-base files spliced on 2020, then rebased so that 2019 = 100.": "Dateien mit Basis 2015 und 2020 bei 2020 verkettet, dann umgerechnet auf 2019 = 100.",
    "MOSPI CPI Housing group, Urban, All India. Rural Housing is unpublished.": "MOSPI-Verbraucherpreise, Gruppe Wohnen, Städte, ganz Indien. Wohnen auf dem Land wird nicht veröffentlicht.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals.": "Umgerechnet auf 2019 = 100. Gruppe Wohnen, nicht die tatsächlichen Mieten (COICOP 04.1).",
    "ONS CPI 04.1 actual rentals for housing, annual index.": "ONS-Verbraucherpreise 04.1, tatsächliche Mieten, Jahresindex.",
    "IBGE IPCA residential rent, monthly changes chained to an index, then annual mean.": "Wohnungsmiete im IPCA des IBGE, Monatsänderungen zu einem Index verkettet, dann Jahresmittel.",
    "Monthly changes chained from January 2019, then rebased so that 2019 = 100.": "Monatsänderungen ab Januar 2019 verkettet, dann umgerechnet auf 2019 = 100.",
    "Notary and land registry fees under the GNotKG fee law, about 1.5-2% of the price":
      "Notar- und Grundbuchgebühren nach dem GNotKG, etwa 1,5–2\u00a0% des Preises",
    "Agent fee: by law (BGB sections 656c-656d) a buyer of a flat or house pays at most half; usually 3.57% of the price, VAT included, lower in some states (about 2.98% in Bremen and Hesse)":
      "Maklerprovision: Laut Gesetz (§§ 656c–656d BGB) zahlen Käufer einer Wohnung oder eines Hauses höchstens die Hälfte; meist 3,57\u00a0% des Preises inkl. MwSt., in manchen Ländern weniger (etwa 2,98\u00a0% in Bremen und Hessen)",
    "Grunderwerbsteuer rate set by each state (Grunderwerbsteuergesetz section 11 and state laws)":
      "Grunderwerbsteuersatz, legt jedes Bundesland fest (§ 11 Grunderwerbsteuergesetz und Landesgesetze)",
    "Typical German initial repayment (Tilgung): 2% of the loan a year, on top of interest":
      "Übliche anfängliche Tilgung: 2\u00a0% des Kredits im Jahr, zusätzlich zu den Zinsen",
    "Our assumption: fixed for 10 years. The rate shown is for loans fixed for over 10 years; the borrower may leave after 10 years (BGB section 489)":
      "Unsere Annahme: 10 Jahre fest. Der gezeigte Zins gilt für Kredite mit über 10 Jahren Zinsbindung; nach 10 Jahren darf man kündigen (§ 489 BGB)",
    "Assumption: the seller pays the same agent fee as the buyer": "Annahme: Verkäufer zahlen dieselbe Maklerprovision wie Käufer",
    "Bank of England and FCA, policy statement PS19/26, October 2026: a loan of 4.5 times yearly pay before tax or more counts as high, and such loans should stay within 15% of new lending. Some lenders go higher for some buyers":
      "Bank of England und FCA, Grundsatzpapier PS19/26, Oktober 2026: Ein Kredit ab dem 4,5-Fachen des Brutto-Jahresgehalts gilt als hoch, solche Kredite sollen höchstens 15\u00a0% der Neukredite sein. Manche Banken gehen bei manchen Käufern höher",
    "A 10% deposit. English Housing Survey 2025-26: 63% of first-time buyers put down less than 20%. 5% is possible at a higher rate":
      "10\u00a0% Eigenkapital. English Housing Survey 2025–26: 63\u00a0% der Erstkäufer brachten weniger als 20\u00a0% mit. 5\u00a0% gehen zu höherem Zins",
    "A 30-year loan. English Housing Survey 2025-26: 62% of first-time buyers with a mortgage took 30 years or more":
      "Ein Kredit über 30 Jahre. English Housing Survey 2025–26: 62\u00a0% der Erstkäufer mit Hypothek nahmen 30 Jahre oder mehr",
    "The Bank of England rate shown is for loans fixed for 5 years": "Der gezeigte Zins der Bank of England gilt für Kredite mit 5 Jahren Zinsbindung",
    "Assumption: agent and legal fees of about 2% of the price when selling": "Annahme: Makler- und Anwaltskosten von etwa 2\u00a0% des Preises beim Verkauf",
    "The rate of the 30-year fixed mortgage never changes": "Der Zins der 30-jährigen Festzins-Hypothek ändert sich nie",
    "US consumer regulator CFPB: consider keeping the mortgage at 28 to 35% of pay before tax": "US-Verbraucherbehörde CFPB: die Hypothek möglichst bei 28 bis 35\u00a0% vom Brutto halten",
    "The rate shown is for a mortgage fixed for 10 years": "Der gezeigte Zins gilt für eine Hypothek mit 10 Jahren Zinsbindung",
    "Typical Swiss bank expectation: own funds of 20% of the price, as banks lend up to 80%": "Übliche Erwartung Schweizer Banken: 20\u00a0% Eigenmittel, denn Banken leihen bis zu 80\u00a0%",
    "Swiss Bankers Association minimum requirements for mortgages, recognised by the regulator FINMA: at least 10% own funds, measured on the value the bank accepts for the home; money from the workplace pension does not count towards it":
      "Mindestanforderungen der Schweizerischen Bankiervereinigung für Hypotheken, von der Aufsicht FINMA anerkannt: mindestens 10\u00a0% Eigenmittel, gemessen am Wert, den die Bank ansetzt; Geld aus der Pensionskasse zählt dabei nicht",
    "Swiss Bankers Association minimum requirements: the loan must fall to two thirds of the value the bank accepts for the home":
      "Mindestanforderungen der Schweizerischen Bankiervereinigung: Der Kredit muss auf zwei Drittel des Werts sinken, den die Bank für die Immobilie ansetzt",
    "Swiss Bankers Association minimum requirements: two thirds must be reached within 15 years":
      "Mindestanforderungen der Schweizerischen Bankiervereinigung: Die zwei Drittel müssen innerhalb von 15 Jahren erreicht sein",
    "Typical notary and land registry fees, about 0.2% (Zurich) to 0.7% of the price; set by each canton":
      "Übliche Notar- und Grundbuchgebühren, etwa 0,2\u00a0% (Zürich) bis 0,7\u00a0% des Preises; legt jeder Kanton fest",
    "Canton of Zurich: no property transfer tax since 2005": "Kanton Zürich: seit 2005 keine Handänderungssteuer",
    "Canton of Geneva registration duty (LDE art. 33): 3%; a rebate for lower-priced main homes (Casatax) is not counted":
      "Registrierungsabgabe im Kanton Genf (LDE Art. 33): 3\u00a0%; ein Nachlass für günstigere Hauptwohnsitze (Casatax) ist nicht eingerechnet",
    "Typical Swiss agent fee paid by the seller, 2-3% of the price": "Übliche Schweizer Maklerprovision, zahlt der Verkäufer, 2–3\u00a0% des Preises",
    "Most Indian home loans have a floating rate, which can change at any time": "Die meisten Immobilienkredite in Indien haben variable Zinsen, die sich jederzeit ändern können",
    "Reserve Bank of India loan-to-value cap: up to 90% of the price for loans up to Rs 30 lakh": "Beleihungsgrenze der Reserve Bank of India: bis 90\u00a0% des Preises bei Krediten bis Rs 30 Lakh",
    "Reserve Bank of India loan-to-value cap: up to 80% for loans of Rs 30-75 lakh": "Beleihungsgrenze der Reserve Bank of India: bis 80\u00a0% bei Krediten von Rs 30–75 Lakh",
    "Reserve Bank of India loan-to-value cap: up to 75% for loans above Rs 75 lakh": "Beleihungsgrenze der Reserve Bank of India: bis 75\u00a0% bei Krediten über Rs 75 Lakh",
    "Income tax, new regime, tax year 2025-26: standard deduction for employees, taken off yearly pay before the bands":
      "Einkommensteuer, neues System, Steuerjahr 2025–26: Pauschalabzug für Angestellte, vom Jahresgehalt abgezogen, bevor die Steuerstufen gelten",
    "Income tax, new regime, tax year 2025-26: no tax up to Rs 12 lakh of taxable income; just above it, never more tax than the income over the limit":
      "Einkommensteuer, neues System, Steuerjahr 2025–26: keine Steuer bis Rs 12 Lakh zu versteuerndem Einkommen; knapp darüber nie mehr Steuer als der Betrag über der Grenze",
    "Health and education cess: 4% on top of the income tax": "Gesundheits- und Bildungsabgabe: 4\u00a0% auf die Einkommensteuer",
    "Assumption: agent fee of 2% when selling; no official figure found": "Annahme: 2\u00a0% Maklerprovision beim Verkauf; keine amtliche Zahl gefunden",
    "new housing loan, rate fixed over 10 years": "neuer Immobilienkredit, Zins über 10 Jahre fest",
    "loan of up to 75% of the price, rate fixed for 5 years": "Kredit bis 75\u00a0% des Preises, Zins 5 Jahre fest",
    "mortgage with the rate fixed for 10 years": "Hypothek mit 10 Jahren Zinsbindung",
    "new housing loan, average across commercial banks": "neuer Immobilienkredit, Schnitt der Geschäftsbanken",
    "average full-time job in the whole country": "durchschnittlicher Vollzeitjob im ganzen Land",
    "average salaried job in a city of over a million": "durchschnittlicher Angestelltenjob in einer Millionenstadt",
    "Current Population Survey: median usual weekly pay of full-time wage and salary workers aged 25 to 34, gross.": "Current Population Survey: mittlerer (Median-)Wochenverdienst von Vollzeitbeschäftigten im Alter von 25 bis 34, brutto.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100.": "Alter 25–34 aus der nationalen Statistik. Umgerechnet auf 2019 = 100.",
    "Basic Survey on Wage Structure: mean pay of full-time employees aged 25 to 34 at private firms of 10 or more, June pay times 12 plus bonuses.": "Grunderhebung zur Lohnstruktur: durchschnittlicher Verdienst von Vollzeitbeschäftigten im Alter von 25 bis 34 in Privatfirmen ab 10 Beschäftigten, Juni-Gehalt mal 12 plus Boni.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the ministry re-worked 2019 on it (all-age scheduled pay 306.0 thousand yen against 307.7 first published). The 2019 figure here is the first published one.": "Alter 25–34 aus der nationalen Statistik. Umgerechnet auf 2019 = 100. 2020: neue Schätzmethode; das Ministerium hat 2019 damit neu berechnet (Tariflohn aller Alter 306,0 Tausend Yen statt zuerst 307,7). Der Wert für 2019 hier ist der zuerst veröffentlichte.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the 2019 figure here is the ministry's own re-working of 2019 on it.": "Alter 25–34 aus der nationalen Statistik. Umgerechnet auf 2019 = 100. 2020: neue Schätzmethode; der Wert für 2019 ist die eigene Neuberechnung des Ministeriums damit.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2023: new table: the survey's upper age limit rose from 66 to 68, which does not touch ages 25 to 34.": "Alter 25–34 aus der nationalen Statistik. Umgerechnet auf 2019 = 100. 2023: neue Tabelle: Die Altersobergrenze der Erhebung stieg von 66 auf 68, was die 25- bis 34-Jährigen nicht betrifft.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100. It ends before 2025, when the survey changed with no link to the old figures.": "Alter 25–34 von ILOSTAT, beibehalten, obwohl sich die Erhebung 2025 geändert hat: Es gibt keine Reihe für alle Beschäftigten als Ersatz. Umgerechnet auf 2019 = 100. Die Reihe endet vor 2025, weil die Erhebung sich ohne Verknüpfung mit den alten Zahlen geändert hat.",
    "Annual Survey of Hours and Earnings: median gross annual pay of full-time employees aged 22 to 29 in the same job for over a year.": "Britische Verdiensterhebung: mittleres (Median-)Bruttojahresgehalt von Vollzeitbeschäftigten im Alter von 22 bis 29, die seit über einem Jahr dieselbe Stelle haben.",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff.": "Alter 22–29 aus der nationalen Statistik. Umgerechnet auf 2019 = 100. 2021: neue Berufsklassifikation (SOC 2020) in der Gewichtung; ONS hat 2021 nach alter und neuer veröffentlicht. 2020 und 2021 enthalten Beschäftigte in Kurzarbeit.",
    "Salary structure statistics: mean monthly salary at full time of employees aged 25 to 34, all sectors.": "Lohnstrukturstatistik: durchschnittliches Monatsgehalt bei Vollzeit von Beschäftigten im Alter von 25 bis 34, alle Sektoren.",
    "full-time employees in social insurance, trainees left out, median gross monthly pay times 12": "sozialversicherungspflichtig Vollzeitbeschäftigte ohne Auszubildende, mittleres (Median-)Bruttomonatsentgelt mal 12",
    "full-time employees aged 22 to 29, median gross annual pay (same job over a year)": "Vollzeitbeschäftigte von 22 bis 29, mittleres (Median-)Bruttojahresgehalt (dieselbe Stelle seit einem Jahr)",
    "new conventional home-purchase loans, all terms (average contract rate, quarterly)": "neue herkömmliche Immobilienkredite zum Kauf, alle Laufzeiten (durchschnittlicher Vertragszins, je Quartal)",
    "full-time wage and salary workers aged 25 to 34, median usual weekly pay times 52": "Vollzeitbeschäftigte von 25 bis 34, mittlerer (Median-)Wochenverdienst mal 52",
    "employees aged up to 29, median gross monthly pay at full time, times 12": "Beschäftigte bis 29, mittlerer (Median-)Bruttomonatslohn auf Vollzeitbasis, mal 12",
    "Bureau of Labor Statistics": "Bureau of Labor Statistics",
    "Statistics Canada": "Statistics Canada",
    "National Bureau of Statistics": "Nationales Statistikamt",
    "Destatis": "Destatis",
    "Statistics Bureau": "Statistikbüro",
    "Statistics ministry (MoSPI)": "Statistikministerium (MoSPI)",
    "Office for National Statistics": "Office for National Statistics",
    "Insee": "Insee",
    "Istat": "Istat",
    "IBGE": "IBGE",
    "Federal Statistical Office": "Bundesamt für Statistik",
    "Rent": "Miete",
    "What owners’ homes would rent for": "Was Eigenheime als Miete bringen würden",
    "Health insurance you buy": "Selbst bezahlte Krankenversicherung",
    "Buying a home": "Kauf einer Immobilie",
    "Home-loan interest": "Zinsen für Immobilienkredite",
    "Owners’ real costs, with loan interest": "Echte Kosten der Eigentümer, mit Kreditzinsen",
    "Health insurance": "Krankenversicherung",
    "A cost for owners’ homes": "Ein Kostenwert für Eigenheime",
    "Private health insurance": "Private Krankenversicherung",
    "Public health insurance": "Gesetzliche Krankenversicherung",
    "Rent, urban areas only": "Miete, nur in Städten",
    "What owners’ homes in urban areas would rent for": "Was Eigenheime in Städten als Miete bringen würden",
    "Housing in villages": "Wohnen auf dem Dorf",
    "Rural areas": "Ländliche Gebiete",
    "People who live alone": "Alleinlebende",
    "Council tax": "Gemeindesteuer (Council Tax)",
    "National Insurance": "Sozialabgabe (National Insurance)",
    "Top-up health insurance": "Krankenzusatzversicherung",
    "Owners’ homes": "Eigenheime",
    "Accident insurance": "Unfallversicherung",
    "Private health plans": "Private Gesundheitstarife",
    "Yearly car tax": "Jährliche Kfz-Steuer",
    "Extra hospital insurance": "Zusatzversicherung fürs Krankenhaus",
    "Compulsory health insurance": "Pflicht-Krankenversicherung",
    "What you pay yourself is in. What your employer pays is not.": "Was du selbst zahlst, ist drin. Was der Arbeitgeber zahlt, nicht.",
    "Eye and dental care are in. Insurance is not.": "Augen- und Zahnbehandlung sind drin. Versicherung nicht.",
    "Private insurance is in. Public insurance is not.": "Private Versicherung ist drin. Gesetzliche nicht.",
    "What you pay into public insurance does not show.": "Was du in die gesetzliche Versicherung zahlst, zeigt sich nicht.",
    "A higher premium does not show.": "Ein höherer Beitrag zeigt sich nicht.",
    "Top-up insurance is in. Public insurance is not.": "Zusatzversicherung ist drin. Gesetzliche nicht.",
    "Accident insurance is in. We found nothing on the rest.": "Unfallversicherung ist drin. Zum Rest fanden wir nichts.",
    "Private health plans are in.": "Private Gesundheitstarife sind drin.",
    "Extra hospital insurance is in. The compulsory one is not.": "Die Zusatzversicherung fürs Krankenhaus ist drin. Die Pflichtversicherung nicht.",
    "Hourly pay in private firms": "Stundenlohn in Privatfirmen",
    "Weekly pay, all ages": "Wochenlohn, alle Altersgruppen",
    "Private firms": "Privatfirmen",
    "All employees, bonuses included": "Alle Beschäftigten, mit Boni",
    "The labour ministry’s pay index": "Lohnindex des Arbeitsministeriums",
    "Salaried men, 2017–18 to 2023–24": "Angestellte Männer, 2017–18 bis 2023–24",
    "Average weekly pay": "Durchschnittlicher Wochenlohn",
    "Take-home pay in private firms": "Netto in Privatfirmen",
    "Pay set in union contracts": "Tariflöhne",
    "Pay from all jobs": "Verdienst aus allen Jobs",
    "The same mix of jobs each year": "Jedes Jahr derselbe Mix an Jobs",
    "No prices were collected in October 2025: government shutdown.": "Im Oktober 2025 wurden keine Preise erhoben: Haushaltssperre der Regierung.",
    "It does not publish how much each item counts, says the IMF, so nobody outside can check.": "Wie stark jeder Posten zählt, wird laut IWF nicht veröffentlicht, niemand von außen kann es also prüfen.",
    "Until February 2026 its shopping list dated from 2011–12.": "Bis Februar 2026 stammte der Warenkorb von 2011–12.",
    "The news quotes a version without homeowners’ costs: 3.4% in 2025 alone.": "Die Nachrichten nennen eine Version ohne Eigentümerkosten: 3,4\u00a0% allein im Jahr 2025.",
    "Compulsory health insurance is left out.": "Die Pflicht-Krankenversicherung fehlt.",
    "World Bank consumer price index, annual average. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Verbraucherpreisindex der Weltbank, Jahresdurchschnitt. Irlands Index zählt Eigentümerkosten über die Hypothekenzinsen, daher haben ihn die Zinserhöhungen 2022–2023 angehoben; der EU-Index HVPI lässt sie weg.",
    "World Bank consumer price index, annual average. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Verbraucherpreisindex der Weltbank, Jahresdurchschnitt. Österreichs nationaler Index zählt einen Teil der Eigentümerkosten, aber nicht den Kauf einer Immobilie.",
    "World Bank consumer price index, annual average. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Verbraucherpreisindex der Weltbank, Jahresdurchschnitt. Der niederländische Index zählt selbst genutzte Immobilien als Mietwert; der EU-Index HVPI nicht.",
    "World Bank consumer price index, annual average. Spanish CPI leaves out owner-occupied housing.":
      "Verbraucherpreisindex der Weltbank, Jahresdurchschnitt. Der spanische Index lässt selbst genutztes Wohneigentum weg.",
    "World Bank consumer price index, annual average. Portuguese CPI leaves out owner-occupied housing.":
      "Verbraucherpreisindex der Weltbank, Jahresdurchschnitt. Der portugiesische Index lässt selbst genutztes Wohneigentum weg.",
    "World Bank consumer price index, annual average. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Verbraucherpreisindex der Weltbank, Jahresdurchschnitt. Schwedens Index zählt Eigentümerkosten direkt, darunter Hypothekenzinsen und Abschreibung, daher haben ihn die Zinserhöhungen 2022–2023 angehoben.",
    "World Bank consumer price index, annual average. Polish CPI leaves out owner-occupied housing.":
      "Verbraucherpreisindex der Weltbank, Jahresdurchschnitt. Der polnische Index lässt selbst genutztes Wohneigentum weg.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Irisches Statistikamt, CSO).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Central Bank of Austria).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien (Oesterreichische Nationalbank).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Statistikamt der Niederlande, CBS, und NVM).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, qualitätsbereinigt (Eurostat aus INE-Daten).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, based on sales (INE).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien, auf Basis von Verkäufen (INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Statistics Sweden).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: alle Wohnimmobilien (Statistikamt Schwedens, SCB).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: new and existing flats only (Statistics Poland).":
      "BIZ, ausgewählte Wohnimmobilienpreise, nominal, Jahresmittel aus vier Quartalen; landesweit: nur Neubau- und Bestandswohnungen (Statistikamt Polens, GUS).",
    "Eurostat HICP CP041 actual rentals for housing, annual index.":
      "Eurostat, HVPI CP041 tatsächliche Mietzahlungen, Jahresindex.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest (148.6 in 2025, against 133.6 for rents alone).":
      "Umgerechnet auf 2019 = 100. Für Irland nutzen wir die OECD-Reihe nicht: Sie enthält auch Hypothekenzinsen (148,6 im Jahr 2025, gegenüber 133,6 für Mieten allein).",
    "Our assumption: the loan payment at most 35% of take-home pay. No law sets a limit. Deutsche Bundesbank, Financial Stability Report 2025: new loans take 31% of income on average":
      "Unsere Annahme: die Rate höchstens 35 % des Nettogehalts. Kein Gesetz setzt eine Grenze. Deutsche Bundesbank, Finanzstabilitätsbericht 2025: neue Kredite brauchen im Schnitt 31 % des Einkommens",
    "Our assumption: own funds of 20% of the price, plus all buying costs. Deutsche Bundesbank, Financial Stability Report 2025: buyers put in a little more than a fifth on average":
      "Unsere Annahme: 20 % des Preises als Eigenkapital, plus alle Kaufnebenkosten. Deutsche Bundesbank, Finanzstabilitätsbericht 2025: Käufer bringen im Schnitt etwas mehr als ein Fünftel mit",
    "Our assumption: above 40% of take-home pay is too much. No law sets a limit; the regulator BaFin (notice 12/2026) counts 41% of new loans above 40% of income":
      "Unsere Annahme: über 40 % des Nettogehalts ist zu viel. Kein Gesetz setzt eine Grenze; laut der Aufsicht BaFin (Mitteilung 12/2026) liegen 41 % der neuen Kredite über 40 % des Einkommens",
    "new home loans to households, all fixation periods (annualised agreed rate)":
      "neue Wohnungsbaukredite an Haushalte, alle Zinsbindungen (effektiver Jahreszins der Vereinbarung)",
    "average full-time wage, all ages":
      "durchschnittliches Vollzeitgehalt, alle Altersgruppen",
    "Our assumption, used for every country that sets no such rule: the loan payment at most 35% of take-home pay":
      "Unsere Annahme für jedes Land ohne eigene Regel: die Kreditrate höchstens 35 % des Nettogehalts",
    "Our assumption, used for every country that sets no such rule: above 40% of take-home pay is too much":
      "Unsere Annahme für jedes Land ohne eigene Regel: über 40 % des Nettogehalts ist zu viel",
    "Our assumption, used for every country that sets no such rule: own funds of 20% of the price, plus the buying costs":
      "Unsere Annahme für jedes Land ohne eigene Regel: Eigenkapital von 20 % des Preises plus die Kaufnebenkosten",
    "Our assumption, used for every country that sets no such rule: a loan over 25 years, repaid in equal monthly amounts":
      "Unsere Annahme für jedes Land ohne eigene Regel: ein Kredit über 25 Jahre, in gleichen Monatsraten zurückgezahlt",
    "Our assumption, used for every country that sets no such rule: the rate stays the same for the first 5 years":
      "Unsere Annahme für jedes Land ohne eigene Regel: der Zins bleibt die ersten 5 Jahre gleich",
    "Our assumption, used for every country that sets no such rule: taxes and fees when buying of about 5% of the price; the real figure depends on the region and the home":
      "Unsere Annahme für jedes Land ohne eigene Regel: Steuern und Gebühren beim Kauf von etwa 5 % des Preises; der echte Wert hängt von Region und Wohnung ab",
    "Assumption: agent and legal fees of about 3% of the price when selling":
      "Annahme: Makler- und Rechtskosten von etwa 3 % des Preises beim Verkauf",
    "Assumption: prices and rents rise with the central bank's inflation goal (European Central Bank, Riksbank, Bank of Canada and Bank of Japan 2%, Narodowy Bank Polski 2.5%, Banco Central do Brasil 3%; China: the government's consumer price goal of about 2%)":
      "Annahme: Preise und Mieten steigen mit dem Inflationsziel der Zentralbank (Europäische Zentralbank, Riksbank, Bank of Canada und Bank of Japan 2 %, Narodowy Bank Polski 2,5 %, Banco Central do Brasil 3 %; China: das Preisziel der Regierung von etwa 2 %)",
    "new real-estate loans to households, market and regulated rates, without the inflation or reference-rate adjustment added to the balance":
      "neue Immobilienkredite an Haushalte, Markt- und regulierte Zinsen, ohne den Inflations- oder Referenzzins-Aufschlag auf die Restschuld",
    "people aged 25 to 39 with work, average usual monthly earnings from the main job, times 12":
      "Erwerbstätige von 25 bis 39 Jahren, durchschnittliches übliches Monatseinkommen aus der Hauptarbeit, mal 12",
    "new uninsured mortgage, rate fixed for 5 years or more":
      "neue nicht versicherte Hypothek, Zins für 5 Jahre oder länger fest",
    "new personal housing loans (weighted average, quarter's last month)":
      "neue private Immobilienkredite (gewichteter Durchschnitt, letzter Monat des Quartals)",
    "average wage in urban non-private units (state and large firms in towns), all ages":
      "Durchschnittslohn in städtischen nicht privaten Betrieben (Staat und große Firmen in Städten), alle Altersgruppen",
    "employees aged 25 to 34, part-time and part-year included, mean gross yearly earnings":
      "Beschäftigte von 25 bis 34 Jahren, Teilzeit und unterjährig eingeschlossen, durchschnittlicher Bruttojahresverdienst",
    "High Council for Financial Stability (HCSF), decision D-HCSF-2021-7, binding since January 2022: loan payments, insurance included, at most 35% of net income":
      "Hoher Rat für Finanzstabilität (HCSF), Beschluss D-HCSF-2021-7, verbindlich seit Januar 2022: Kreditraten samt Versicherung höchstens 35 % des Nettoeinkommens",
    "HCSF decision D-HCSF-2021-7: banks may go above 35% for only 20% of their new loans, mostly first homes; we count 35% as the limit":
      "HCSF-Beschluss D-HCSF-2021-7: Banken dürfen nur bei 20 % ihrer neuen Kredite über 35 % gehen, meist beim ersten Zuhause; wir zählen 35 % als Grenze",
    "Our assumption: French banks usually ask for about 10% of the price as own funds, enough to pay the notary fees":
      "Unsere Annahme: Französische Banken verlangen meist etwa 10 % des Preises als Eigenkapital, genug für die Notarkosten",
    "HCSF decision D-HCSF-2021-7: at most 25 years (27 for a new home)":
      "HCSF-Beschluss D-HCSF-2021-7: höchstens 25 Jahre (27 für einen Neubau)",
    "Most French home loans have a rate fixed for the whole loan (Banque de France)":
      "Die meisten französischen Immobilienkredite haben einen Zins, der für die ganze Laufzeit fest ist (Banque de France)",
    "Notaires de France: buying an older home costs about 7% to 8% of the price in transfer taxes and notary fees (about 2% to 3% for a new home)":
      "Notaires de France: Der Kauf einer älteren Wohnung kostet etwa 7 bis 8 % des Preises an Grunderwerbsteuer und Notarkosten (bei einem Neubau etwa 2 bis 3 %)",
    "Our assumption: an agent's fee of about 5% of the price when selling":
      "Unsere Annahme: eine Maklergebühr von etwa 5 % des Preises beim Verkauf",
    "Central Bank of Ireland mortgage measures: first-time buyers may borrow up to 90% of the price":
      "Kreditregeln der irischen Zentralbank: Erstkäufer dürfen bis zu 90 % des Preises leihen",
    "Our assumption: a 30-year loan, common for first-time buyers in Ireland":
      "Unsere Annahme: ein Kredit über 30 Jahre, üblich für Erstkäufer in Irland",
    "Our assumption: the rate is fixed for 4 years":
      "Unsere Annahme: Der Zins ist für 4 Jahre fest",
    "Our assumption: legal, valuation and survey fees of about 1% of the price":
      "Unsere Annahme: Rechts-, Gutachter- und Prüfkosten von etwa 1 % des Preises",
    "Our assumption: agent and legal fees of about 2% of the price when selling":
      "Unsere Annahme: Makler- und Rechtskosten von etwa 2 % des Preises beim Verkauf",
    "Central Bank of Ireland mortgage measures (since January 2023): first-time buyers may borrow up to 4 times their yearly pay before tax; banks may go higher for some loans":
      "Kreditregeln der irischen Zentralbank (seit Januar 2023): Erstkäufer dürfen bis zum 4-Fachen ihres Jahresbruttos leihen; bei manchen Krediten dürfen Banken höher gehen",
    "Irish stamp duty on homes (Revenue): 1% up to €1 million":
      "Irische Stempelsteuer auf Wohnungen (Revenue): 1 % bis 1 Million €",
    "full-time employees aged 25 to 34, private firms of 10 or more: mean June pay times 12 plus bonuses":
      "Vollzeitbeschäftigte von 25 bis 34 Jahren, private Firmen ab 10 Beschäftigten: durchschnittlicher Juni-Lohn mal 12 plus Boni",
    "people aged 25 to 34 with a wage, part-time and part-year included, median yearly wage":
      "Menschen von 25 bis 34 Jahren mit Lohn, Teilzeit und unterjährig eingeschlossen, mittlerer Jahreslohn",
    "Our assumption: the loan payment at most 35% of take-home pay. Dutch lenders follow tables set each year by the government (Nibud housing-cost ratios) by income and rate; they are not modelled here":
      "Unsere Annahme: die Kreditrate höchstens 35 % des Nettogehalts. Niederländische Banken folgen Tabellen, die die Regierung jedes Jahr nach Einkommen und Zins festlegt (Nibud-Wohnkostenquoten); sie sind hier nicht nachgebildet",
    "Dutch mortgage rules (Tijdelijke regeling hypothecair krediet): a loan of up to 100% of the home's value; the buying costs come from savings":
      "Niederländische Hypothekenregeln (Tijdelijke regeling hypothecair krediet): ein Kredit bis 100 % des Wohnungswerts; die Kaufnebenkosten kommen aus den Ersparnissen",
    "Revenue Agency property market observatory and Italian Banking Association (Rapporto Immobiliare 2026): a home counts as affordable when the loan payment takes at most 30% of a household's disposable income. No law sets a limit":
      "Beobachtungsstelle für den Immobilienmarkt der italienischen Steuerbehörde und Italienischer Bankenverband (Rapporto Immobiliare 2026): Eine Wohnung gilt als bezahlbar, wenn die Kreditrate höchstens 30 % des verfügbaren Haushaltseinkommens beansprucht. Kein Gesetz setzt eine Grenze",
    "Our assumption: above 35% of take-home pay is too much; Italian banks usually stop at about a third of income":
      "Unsere Annahme: Mehr als 35 % des Nettogehalts ist zu viel; italienische Banken hören meist bei etwa einem Drittel des Einkommens auf",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): in 2025 loans covered about 79% of the value of the homes bought with one, so buyers brought about a fifth themselves":
      "Beobachtungsstelle für den Immobilienmarkt der italienischen Steuerbehörde (Rapporto Immobiliare 2026): 2025 deckten Kredite etwa 79 % des Werts der damit gekauften Wohnungen, Käufer brachten also etwa ein Fünftel selbst auf",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): new home loans ran 25.6 years on average in 2025":
      "Beobachtungsstelle für den Immobilienmarkt der italienischen Steuerbehörde (Rapporto Immobiliare 2026): Neue Wohnungskredite liefen 2025 im Schnitt 25,6 Jahre",
    "Our estimate: about 6% of the price. A first home bought from a private seller pays 2% registration tax on its land-registry value, usually far below the price, plus €50 mortgage and €50 cadastral tax (Revenue Agency); notary fees of about 1.5% to 2.5%; and an agent's fee of about 3% plus VAT, which in Italy the buyer pays too. A second home pays 9%; a new first home bought from a builder pays VAT of 4% instead":
      "Unsere Schätzung: etwa 6 % des Preises. Eine erste Wohnung von privat zahlt 2 % Registersteuer auf den Katasterwert, meist weit unter dem Preis, dazu 50 € Hypothekensteuer und 50 € Katastersteuer (Steuerbehörde); Notarkosten von etwa 1,5 % bis 2,5 %; und eine Maklergebühr von etwa 3 % plus Mehrwertsteuer, die in Italien auch der Käufer zahlt. Eine Zweitwohnung zahlt 9 %; ein neues Erstheim vom Bauträger zahlt stattdessen 4 % Mehrwertsteuer",
    "Our assumption: an agent's fee of about 3% plus 22% VAT when selling":
      "Unsere Annahme: eine Maklergebühr von etwa 3 % plus 22 % Mehrwertsteuer beim Verkauf",
    "Our assumption: the loan payment at most 35% of take-home pay. Japan Housing Finance Agency, Flat 35: all loan payments at most 35% of yearly pay before tax (30% below ¥4 million); private banks set their own tests":
      "Unsere Annahme: die Kreditrate höchstens 35 % des Nettogehalts. Japan Housing Finance Agency, Flat 35: alle Kreditraten höchstens 35 % des Jahresgehalts vor Steuern (30 % unter 4 Millionen ¥); private Banken haben eigene Prüfungen",
    "Japan Housing Finance Agency, Flat 35: a home loan of up to 35 years, the usual length in Japan":
      "Japan Housing Finance Agency, Flat 35: ein Wohnungskredit über bis zu 35 Jahre, die übliche Laufzeit in Japan",
    "Our estimate: about 7% of the price for a pre-owned flat. The agent's fee is at most 3% of the price plus ¥60,000 plus consumption tax (Ministry of Land, Infrastructure, Transport and Tourism ceiling); registration and licence tax, real estate acquisition tax and stamp duty are charged on the assessed value, below the price (National Tax Agency); loan fees and insurance come on top":
      "Unsere Schätzung: etwa 7 % des Preises für eine gebrauchte Wohnung. Die Maklergebühr beträgt höchstens 3 % des Preises plus 60.000 ¥ plus Verbrauchsteuer (Obergrenze des Ministeriums für Land, Infrastruktur, Verkehr und Tourismus); Registrierungs- und Lizenzsteuer, Grunderwerbsteuer und Stempelsteuer werden auf den Steuerwert erhoben, der unter dem Preis liegt (Nationale Steuerbehörde); Kreditgebühren und Versicherung kommen hinzu",
    "Our assumption: the agent's fee when selling, at most 3% plus ¥60,000 plus consumption tax":
      "Unsere Annahme: die Maklergebühr beim Verkauf, höchstens 3 % plus 60.000 ¥ plus Verbrauchsteuer",
    "Dutch tax law (Wet IB 2001, art. 3.119c): mortgage interest is deductible only on a loan repaid in full within 30 years. The deduction itself is not counted here":
      "Niederländisches Steuerrecht (Wet IB 2001, Art. 3.119c): Hypothekenzinsen sind nur bei einem Kredit absetzbar, der binnen 30 Jahren ganz getilgt wird. Der Abzug selbst ist hier nicht gerechnet",
    "Our assumption: the rate is fixed for 10 years, the most common Dutch choice":
      "Unsere Annahme: Der Zins ist für 10 Jahre fest, die häufigste Wahl in den Niederlanden",
    "Our assumption: notary, valuation and advice fees of about 1% of the price":
      "Unsere Annahme: Notar-, Gutachter- und Beratungskosten von etwa 1 % des Preises",
    "Our assumption: agent fees of about 1.5% of the price when selling":
      "Unsere Annahme: Maklerkosten von etwa 1,5 % des Preises beim Verkauf",
    "Dutch transfer tax (Wet op belastingen van rechtsverkeer, art. 14): 2% on a home the buyer will live in":
      "Niederländische Grunderwerbsteuer (Wet op belastingen van rechtsverkeer, Art. 14): 2 % auf eine selbst bewohnte Wohnung",
    "Dutch transfer tax, starters' exemption 2026 (art. 15, first paragraph, under p): a buyer under 35 pays none on a first home worth up to €555,000":
      "Niederländische Grunderwerbsteuer, Starterbefreiung 2026 (Art. 15 Abs. 1 Buchst. p): Käufer unter 35 zahlen beim ersten Zuhause bis 555.000 € nichts",
    "employees aged 25 to 34, mean monthly salary at full time, times 12":
      "Beschäftigte von 25 bis 34 Jahren, durchschnittliches Monatsgehalt bei Vollzeit, mal 12",
    "Assumption: prices and rents rise with the central bank's inflation goal (euro area, US and UK 2%, India 4%, Switzerland under 2%, taken as 1%)":
      "Annahme: Preise und Mieten steigen mit dem Inflationsziel der Zentralbank (Euroraum, USA und Großbritannien 2 %, Indien 4 %, Schweiz unter 2 %, gerechnet als 1 %)",
    "Assumption: savings left in the bank earn one point more than prices rise":
      "Annahme: Erspartes auf der Bank bringt einen Prozentpunkt mehr, als die Preise steigen",
    "Assumption: upkeep costs 1% of the price a year":
      "Annahme: Instandhaltung kostet 1\u00a0% des Preises im Jahr",
    "Legal work, about £1,540 for a buyer (UK government, home buying and selling reform consultation). A survey and lender fees are not included":
      "Anwaltskosten, etwa 1.540 Pfund für Käufer (britische Regierung, Konsultation zur Reform von Kauf und Verkauf). Gutachten und Bankgebühren sind nicht enthalten",
    "fixed-rate loan to buy a home, insured by the government (FHA)":
      "Immobilienkredit mit festem Zins, staatlich versichert, FHA",
    "US consumer regulator CFPB, home loan toolkit: housing payment (loan, tax, insurance) at or below 28% of pay before tax":
      "US-Verbraucheraufsicht CFPB, Ratgeber zum Immobilienkredit: Wohnkosten (Kredit, Steuer, Versicherung) höchstens 28 % des Bruttogehalts",
    "US consumer regulator CFPB: with 20% down, a conventional loan needs no private mortgage insurance":
      "US-Verbraucheraufsicht CFPB: Ab 20 % Eigenkapital braucht ein üblicher Kredit keine private Kreditversicherung",
    "US consumer regulator CFPB: closing costs are usually 2-5% of the price; we use 3%":
      "US-Verbraucheraufsicht CFPB: Nebenkosten sind meist 2–5 % des Preises; wir rechnen mit 3 %",
    "A 30-year loan with a fixed rate, the most common US home loan":
      "Kredit über 30 Jahre mit festem Zins, der häufigste in den USA",
    "US consumer regulator CFPB, debt-to-income tool: the housing payment and all other monthly debts together at most 36% of pay before tax":
      "US-Verbraucheraufsicht CFPB, Schulden-Einkommens-Rechner: Wohnkosten und alle anderen monatlichen Schulden zusammen höchstens 36 % des Bruttogehalts",
    "Agent commission when selling: 5-6% of the price up to 2024, says the US Department of Justice; we use 6%":
      "Maklerprovision beim Verkauf: bis 2024 laut US-Justizministerium 5–6 % des Preises; wir rechnen mit 6 %",
    "Federal Office for Housing, on Swiss banks' usual limit: housing costs, counted at the test rate below, at most a third of pay before tax":
      "Bundesamt für Wohnungswesen zur üblichen Grenze der Schweizer Banken: Wohnkosten, gerechnet mit dem Prüfzins unten, höchstens ein Drittel des Bruttogehalts",
    "Federal Office for Housing, on Swiss banks' usual test: whether you could still pay at a rate of about 5%":
      "Bundesamt für Wohnungswesen zur üblichen Prüfung der Schweizer Banken: ob du auch bei etwa 5\u00a0% Zins zahlen könntest",
    "Federal Office for Housing, on Swiss banks' usual allowance for upkeep and running costs: 1% of the price a year":
      "Bundesamt für Wohnungswesen zur üblichen Pauschale der Schweizer Banken für Unterhalt und Nebenkosten: 1 % des Preises im Jahr",
    "Our assumption: loan payments at most 50% of take-home pay. No official limit was found":
      "Unsere Annahme: Raten höchstens 50 % des Nettogehalts. Eine amtliche Grenze haben wir nicht gefunden",
    "Stamp duty and registration together, 5-7% of the price (NITI Aayog, the government's policy institute, December 2025); each state sets its own. We use the top of the range":
      "Stempelsteuer und Registrierung zusammen 5–7 % des Preises (NITI Aayog, die Denkfabrik der Regierung, Dezember 2025); jeder Bundesstaat legt seine Sätze selbst fest. Wir nehmen den oberen Wert",
    "Our assumption: a 20-year loan":
      "Unsere Annahme: ein Kredit über 20 Jahre",
    "Central Statistics Office":
      "Irisches Statistikamt (CSO)",
    "Hourly pay in industry and services":
      "Stundenlohn in Industrie und Dienstleistungen",
    "Statistics Austria":
      "Statistik Austria",
    "Statistics Netherlands":
      "Statistikamt der Niederlande (CBS)",
    "Top-up insurance is in. The compulsory one is not.":
      "Die Zusatzversicherung ist drin. Die Pflichtversicherung nicht.",
    "Statistics Spain (INE)":
      "Statistikamt Spaniens (INE)",
    "Statistics Portugal":
      "Statistikamt Portugals (INE)",
    "Statistics Sweden":
      "Statistikamt Schwedens (SCB)",
    "Statistics Poland":
      "Statistikamt Polens (GUS)",
    "Act on Tax on Civil Law Transactions (art. 7): 2% transfer tax on secondary-market purchases. First-time buyers are exempt under art. 9 pkt 17 since 31 August 2023; primary-market purchases carry VAT instead":
      "Gesetz über die Steuer auf zivilrechtliche Rechtsgeschäfte (Art. 7): 2\u00a0% Grunderwerbsteuer beim Kauf gebrauchter Immobilien. Wer zum ersten Mal kauft, ist nach Art. 9 pkt 17 seit 31. August 2023 befreit; beim Neubaukauf fällt stattdessen Mehrwertsteuer an",
    "Andalusia property transfer tax on resale homes: 7% (reduced 3.5% exists for qualifying under-35 buyers up to price caps)":
      "Grunderwerbsteuer in Andalusien für Gebrauchtimmobilien: 7\u00a0% (ermäßigt 3,5\u00a0% gibt es für berechtigte Käufer unter 35 bis zu Preisgrenzen)",
    "Assumption: prices and rents rise with the Bank of Canada's 2% inflation-control target midpoint":
      "Annahme: Preise und Mieten steigen mit dem Mittelpunkt des Inflationsziels der kanadischen Zentralbank (Bank of Canada) von 2\u00a0%",
    "Assumption: prices and rents rise with the National Bank of Poland's continuous inflation target (2.5%)":
      "Annahme: Preise und Mieten steigen mit dem dauerhaften Inflationsziel der Polnischen Nationalbank (2,5\u00a0%)",
    "Assumption: prices and rents rise with the Riksbank inflation target of 2% a year":
      "Annahme: Preise und Mieten steigen mit dem Inflationsziel der schwedischen Zentralbank (Riksbank) von 2\u00a0% im Jahr",
    "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)":
      "Annahme: Preise und Mieten steigen mit dem Inflationsziel der Zentralbank des Euroraums (2\u00a0%)",
    "Assumption: prices and rents rise with the euro-area inflation goal (2%)":
      "Annahme: Preise und Mieten steigen mit dem Inflationsziel des Euroraums (2\u00a0%)",
    "Assumption: typical Austrian seller estate-agent commission (3% plus 20% VAT)":
      "Annahme: übliche Maklerprovision für Verkäufer in Österreich (3\u00a0% zuzüglich 20\u00a0% Mehrwertsteuer)",
    "Assumption: typical Canadian seller brokerage commission and legal costs, about 5% of the price":
      "Annahme: übliche Maklerprovision und Rechtskosten für Verkäufer in Kanada, etwa 5\u00a0% des Preises",
    "Assumption: typical estate-agent fee paid by the seller in Poland (no statutory rate)":
      "Annahme: übliche Maklerprovision, die in Polen der Verkäufer zahlt (kein gesetzlicher Satz)",
    "Assumption: typical estate-agent fee paid by the seller in Spain (about 3-5% plus VAT; no statutory rate)":
      "Annahme: übliche Maklerprovision, die in Spanien der Verkäufer zahlt (etwa 3–5\u00a0% zuzüglich Mehrwertsteuer; kein gesetzlicher Satz)",
    "Assumption: typical estate-agent fee paid by the seller when selling":
      "Annahme: übliche Maklerprovision, die der Verkäufer beim Verkauf zahlt",
    "Assumption: typical estate-agent fee paid by the seller when selling (no statutory rate)":
      "Annahme: übliche Maklerprovision, die der Verkäufer beim Verkauf zahlt (kein gesetzlicher Satz)",
    "Assumption: typical legal, title insurance and closing disbursements (about CAD 1,500)":
      "Annahme: übliche Rechtskosten, Versicherung des Eigentumstitels und Auslagen beim Abschluss (etwa 1.500 CAD)",
    "Assumption: upkeep allowance of 1% of price a year (tenant-owned flats also pay a monthly association fee)":
      "Annahme: Rücklage für Instandhaltung von 1\u00a0% des Preises im Jahr (bei Genossenschaftswohnungen kommt auch eine monatliche Vereinsgebühr hinzu)",
    "Austrian mortgages mix fixed and variable terms; the European Central Bank rate shown covers all fixation periods":
      "Österreichische Wohnkredite mischen feste und variable Zinsen; der gezeigte Zins der Europäischen Zentralbank umfasst alle Zinsbindungen",
    "Banco de España prudence guideline: monthly debt payments (mortgage plus other debts) should stay within 30-35% of net monthly income; no statutory cap applies":
      "Vorsichtsleitlinie der spanischen Zentralbank (Banco de España): Die monatlichen Schuldenraten (Wohnkredit plus andere Schulden) sollten innerhalb von 30–35\u00a0% des monatlichen Nettoeinkommens bleiben; eine gesetzliche Obergrenze gilt nicht",
    "Banco de Portugal macroprudential guideline: average new-loan maturity convergence target of 30 years. Maximum allowed maturity is 40 years for borrowers aged 35 or under and 35 years for borrowers over 35 (Recommendation n. 1/2026)":
      "Richtlinie der portugiesischen Zentralbank (Banco de Portugal) zur Stabilität des Finanzsystems: Die durchschnittliche Laufzeit neuer Kredite soll sich dem Ziel von 30 Jahren annähern. Die erlaubte Höchstlaufzeit beträgt 40 Jahre für Kreditnehmer bis 35 Jahre und 35 Jahre für Kreditnehmer über 35 (Empfehlung Nr. 1/2026)",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (effective 1 August 2026): limit on debt payments lowered from 50% to 45% of net monthly income, with up to 10% of new lending volume per half-year permitted above the limit as documented exceptions":
      "Makroprudenzielle Empfehlung Nr. 1/2026 der portugiesischen Zentralbank (Banco de Portugal) (gültig ab 1. August 2026): Die Grenze für Schuldenraten wurde von 50\u00a0% auf 45\u00a0% des monatlichen Nettoeinkommens gesenkt; bis zu 10\u00a0% des neuen Kreditvolumens je Halbjahr dürfen als dokumentierte Ausnahmen über der Grenze liegen",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: loans of at most 90% of the home's value for a main residence (80% for other purposes), measured on the lower of purchase price and bank valuation":
      "Makroprudenzielle Empfehlung Nr. 1/2026 der portugiesischen Zentralbank (Banco de Portugal): Kredite von höchstens 90\u00a0% des Immobilienwerts für einen Hauptwohnsitz (80\u00a0% für andere Zwecke), gemessen am niedrigeren Wert aus Kaufpreis und Bewertung der Bank",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 35 years where the oldest borrower is over 35":
      "Makroprudenzielle Empfehlung Nr. 1/2026 der portugiesischen Zentralbank (Banco de Portugal): Höchstlaufzeit von 35 Jahren, wenn die älteste kreditnehmende Person über 35 ist",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 40 years where the oldest borrower is aged 35 or under":
      "Makroprudenzielle Empfehlung Nr. 1/2026 der portugiesischen Zentralbank (Banco de Portugal): Höchstlaufzeit von 40 Jahren, wenn die älteste kreditnehmende Person 35 oder jünger ist",
    "Bank of Canada rate shown is for residential mortgages fixed for 5 years and over":
      "Der gezeigte Zins der kanadischen Zentralbank (Bank of Canada) gilt für Wohnkredite mit 5 Jahren Zinsbindung und länger",
    "Bizkaia (Basque Country) property transfer tax on residential homes: 4% (2.5% reduced rate exists for qualifying main homes/families)":
      "Grunderwerbsteuer in Bizkaia (Baskenland) für Wohnimmobilien: 4\u00a0% (ermäßigt 2,5\u00a0% gibt es für berechtigte Hauptwohnsitze und Familien)",
    "Buyer's purchase-deed notary fee (Real Decreto 1426/1989), land registry fee (Real Decreto 1427/1989), paperwork agency and appraisal under Law 5/2019 (the bank pays the loan deed, its registry, paperwork agency and stamp duty); typically about 1.0-1.5% of the price":
      "Notargebühr des Käufers für den Kaufvertrag (Real Decreto 1426/1989), Grundbuchgebühr (Real Decreto 1427/1989), Büro für den Papierkram und Wertgutachten nach Gesetz 5/2019 (die Bank zahlt die Krediturkunde, deren Grundbucheintrag, das Büro für den Papierkram und die Stempelsteuer darauf); meist etwa 1,0–1,5\u00a0% des Preises",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: housing costs at most 39% of gross household income. We hold only the loan payment at the test rate against it; property tax and heating, which the official test adds, have no official figure for each city and are left out, so the real limit is lower":
      "Grenze für versicherte Wohnkredite der staatlichen Wohnungsbaugesellschaft Canada Mortgage and Housing Corporation: Wohnkosten höchstens 39\u00a0% des Bruttoeinkommens des Haushalts. Wir messen daran nur die Kreditrate zum Prüfzins; Grundsteuer und Heizung, die der offizielle Test dazurechnet, haben keine offizielle Zahl je Stadt und fehlen, die echte Grenze liegt also niedriger",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: total debt service (housing costs plus all other debts) at most 44% of gross household income":
      "Grenze für versicherte Wohnkredite der staatlichen Wohnungsbaugesellschaft Canada Mortgage and Housing Corporation: Die gesamte Schuldenlast (Wohnkosten plus alle anderen Schulden) darf höchstens 44\u00a0% des Bruttoeinkommens des Haushalts betragen",
    "Casa Pronta one-stop deed service (Institute of Registries and Notary) statutory fee: EUR 700 for purchase plus mortgage registration (EUR 375 for purchase only), single property; does not include bank appraisal or mortgage arrangement fees":
      "Gesetzliche Gebühr beim Casa-Pronta-Service, der alles an einer Stelle erledigt (Institut für Register und Notariat): 700 EUR für Kauf und Eintragung des Wohnkredits (375 EUR nur für den Kauf), eine einzelne Immobilie; ohne Gebühren für das Gutachten der Bank oder den Kreditabschluss",
    "Catalonia property transfer tax on resale homes, by slices of the price: 10% up to EUR 600,000 (11% EUR 600,000-900,000, 12% EUR 900,000-1,500,000, 13% over EUR 1,500,000; reduced 5% exists for qualifying under-35 buyers)":
      "Grunderwerbsteuer in Katalonien für Gebrauchtimmobilien, gestaffelt nach Teilen des Preises: 10\u00a0% bis 600.000 EUR (11\u00a0% von 600.000 bis 900.000 EUR, 12\u00a0% von 900.000 bis 1.500.000 EUR, 13\u00a0% über 1.500.000 EUR; ermäßigt 5\u00a0% gibt es für berechtigte Käufer unter 35)",
    "Comunidad de Madrid property transfer tax on resale homes: 6% (a 10% rebate on tax applies for main homes up to EUR 250,000, not modelled)":
      "Grunderwerbsteuer in der Gemeinschaft Madrid für Gebrauchtimmobilien: 6\u00a0% (für Hauptwohnsitze bis 250.000 EUR gibt es 10\u00a0% Rabatt auf die Steuer, hier nicht berücksichtigt)",
    "Comunitat Valenciana property transfer tax on resale homes: 9% from 1 June 2026 (Law 5/2025; 11% over EUR 1,000,000; reduced 6% exists for qualifying under-35 buyers)":
      "Grunderwerbsteuer in der Region Valencia für Gebrauchtimmobilien: 9\u00a0% ab 1. Juni 2026 (Gesetz 5/2025; 11\u00a0% über 1.000.000 EUR; ermäßigt 6\u00a0% gibt es für berechtigte Käufer unter 35)",
    "Equivalent linear term at the statutory 2% annual amortisation above 70% of the home's value (no statutory final maturity; amortisation drops to 1% between 50% and 70% and to 0% at or below 50%)":
      "Entsprechende Laufzeit bei gleichmäßiger Tilgung mit den gesetzlichen 2\u00a0% im Jahr über 70\u00a0% des Immobilienwerts (keine gesetzliche Endlaufzeit; die Tilgung sinkt auf 1\u00a0% zwischen 50\u00a0% und 70\u00a0% und auf 0\u00a0% bei höchstens 50\u00a0%)",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending: supervisory maximum maturity benchmark of 35 years":
      "Rundschreiben 02/2025 der österreichischen Finanzmarktaufsicht zu Wohnkrediten: Richtwert der Aufsicht von höchstens 35 Jahren Laufzeit",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending (26 June 2025, after the binding home-lending regulation expired on 30 June 2025): non-binding supervisory benchmark of 40% debt-service-to-net-income (including 13th/14th salaries); banks may deviate with documented credit assessment":
      "Rundschreiben 02/2025 der österreichischen Finanzmarktaufsicht zu Wohnkrediten (26. Juni 2025, nachdem die verbindliche Verordnung für Wohnkredite am 30. Juni 2025 ausgelaufen ist): unverbindlicher Richtwert der Aufsicht, nach dem die Kreditraten höchstens 40\u00a0% des Nettoeinkommens ausmachen (inklusive 13./14. Gehalt); Banken dürfen mit dokumentierter Bonitätsprüfung abweichen",
    "Federal insured-mortgage purchase price cap (raised from CAD 1.0M to CAD 1.5M effective Dec 15, 2024)":
      "Kaufpreisgrenze des Bundes für versicherte Wohnkredite (seit 15. Dezember 2024 von 1,0 Mio. CAD auf 1,5 Mio. CAD erhöht)",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 1: 1.1% land-register ownership entry fee (temporary main-home exemption expired 30 June 2026); a 1.2% lien fee also applies on any mortgage registered":
      "Gerichtsgebührengesetz, Tarifpost 9 lit. b Z 1: 1,1\u00a0% Gebühr für die Eintragung des Eigentums ins Grundbuch (die befristete Befreiung für Hauptwohnsitze lief am 30. Juni 2026 aus); für jedes eingetragene Pfandrecht fallen außerdem 1,2\u00a0% an",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 4: 1.2% land-register mortgage lien fee on the registered lien amount (temporary main-home exemption expired 30 June 2026)":
      "Gerichtsgebührengesetz, Tarifpost 9 lit. b Z 4: 1,2\u00a0% Gebühr für die Eintragung des Pfandrechts ins Grundbuch auf den eingetragenen Betrag (die befristete Befreiung für Hauptwohnsitze lief am 30. Juni 2026 aus)",
    "Real Estate Transfer Tax Act 1987 (Grunderwerbsteuergesetz) s.7: standard real estate transfer tax of 3.5% of the purchase price":
      "Grunderwerbsteuergesetz 1987 § 7: allgemeine Grunderwerbsteuer von 3,5\u00a0% des Kaufpreises",
    "National Statistics Institute, mortgage statistics (2025-2026): about 63-64% of new residential mortgages are fixed-rate for the full term; the European Central Bank rate shown covers all fixations":
      "Nationales Statistikinstitut, Hypothekenstatistik (2025–2026): etwa 63–64\u00a0% der neuen Wohnkredite sind über die ganze Laufzeit fest verzinst; der gezeigte Zins der Europäischen Zentralbank umfasst alle Zinsbindungen",
    "National Statistics Institute, mortgage statistics (2025-2026): average term of newly originated residential mortgages is about 25 years (up to 30 years standard maximum)":
      "Nationales Statistikinstitut, Hypothekenstatistik (2025–2026): Die durchschnittliche Laufzeit neu vergebener Wohnkredite liegt bei etwa 25 Jahren (üblich sind höchstens 30 Jahre)",
    "Immobilienmaklerverordnung maximum buyer commission above EUR 48,448.52: 3% plus 20% VAT = 3.6% (when an agent is involved)":
      "Immobilienmaklerverordnung, höchste Käuferprovision über 48.448,52 EUR: 3\u00a0% zuzüglich 20\u00a0% Mehrwertsteuer = 3,6\u00a0% (wenn ein Makler beteiligt ist)",
    "Stamp duty (Imposto do Selo, General Stamp Duty Table item 1.1): 0.8% on acquisition price (or the property's tax value if higher). Exempt up to EUR 330,539 for eligible first-home buyers aged 35 or under under the young buyers' relief (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Separate 0.6% stamp duty on mortgage principal (>5 yr) is not included in the acquisition share":
      "Stempelsteuer (Imposto do Selo, Tarif der allgemeinen Stempelsteuer, Punkt 1.1): 0,8\u00a0% auf den Kaufpreis (oder den Steuerwert der Immobilie, wenn dieser höher ist). Befreit bis 330.539 EUR sind berechtigte Erstkäufer bis 35 Jahre durch die Steuererleichterung für junge Käufer (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Eine eigene Stempelsteuer von 0,6\u00a0% auf die Kreditsumme (über 5 Jahre) ist im Anteil für den Kauf nicht enthalten",
    "In Spain the seller normally pays the estate-agent commission on resale homes; no statutory fee is imposed on buyers":
      "In Spanien zahlt beim Verkauf von Gebrauchtimmobilien normalerweise der Verkäufer die Maklerprovision; Käufern wird keine gesetzliche Gebühr auferlegt",
    "Polish Financial Supervision Authority, Recommendation S (7.2): recommended repayment term and mandatory creditworthiness-test cap of 25 years (contracts may run up to 35 years, but affordability must still pass on a 25-year schedule)":
      "Empfehlung S der polnischen Finanzaufsichtsbehörde (7.2): empfohlene Rückzahlungsdauer und verbindliche Obergrenze bei der Kreditprüfung von 25 Jahren (Verträge dürfen bis zu 35 Jahre laufen, aber du musst dir die Raten trotzdem bei einem Plan über 25 Jahre leisten können)",
    "Polish Financial Supervision Authority, Recommendation S (Resolution 242/2023): loans standardly capped at 80% of the home's value (20% deposit); 90% (10% deposit) allowed only with additional collateral or insurance for the portion above 80%":
      "Empfehlung S der polnischen Finanzaufsichtsbehörde (Beschluss 242/2023): Kredite sind normalerweise auf 80\u00a0% des Immobilienwerts begrenzt (20\u00a0% Eigenkapital); 90\u00a0% (10\u00a0% Eigenkapital) sind nur mit zusätzlicher Sicherheit oder Versicherung für den Teil über 80\u00a0% erlaubt",
    "Polish Financial Supervision Authority, Recommendation S: prudential guideline on debt payments against income, typically 40-50% of net income tested with an interest-rate stress buffer; we use 40% conservatively":
      "Empfehlung S der polnischen Finanzaufsichtsbehörde: Vorsichtsleitlinie für Schuldenraten im Verhältnis zum Einkommen, meist 40–50\u00a0% des Nettoeinkommens, geprüft mit einem Puffer für steigende Zinsen; wir nehmen vorsichtig 40\u00a0%",
    "Lag (2026:226) om begränsning av bostadskrediter § 4 (in force 1 April 2026): loans for buying a home may cover at most 90% of market value (raised from 85%; top-ups capped at 80% under § 5)":
      "Lag (2026:226) om begränsning av bostadskrediter § 4 (in Kraft seit 1. April 2026): Kredite zum Kauf eines Zuhauses dürfen höchstens 90\u00a0% des Marktwerts decken (von 85\u00a0% angehoben; Aufstockungen sind nach § 5 auf 80\u00a0% begrenzt)",
    "Lag (2026:226) § 7: loans above 70% of market value must be repaid by at least 2% a year (1% between 50% and 70%); the former extra 1% debt-to-income surcharge above 4.5 times gross pay was repealed on 1 April 2026":
      "Lag (2026:226) § 7: Kredite über 70\u00a0% des Marktwerts müssen mit mindestens 2\u00a0% im Jahr getilgt werden (1\u00a0% zwischen 50\u00a0% und 70\u00a0%); die frühere zusätzliche Tilgung von 1\u00a0% bei Schulden über dem 4,5-Fachen des Bruttogehalts wurde am 1. April 2026 abgeschafft",
    "Lantmäteriet lagfart stamp duty for freehold houses (småhus) only: 1.5% of price (or tax value if higher) plus 825 SEK fee; does not apply to tenant-owned flats":
      "Stempelsteuer der schwedischen Grundbuchbehörde (Lantmäteriet) für die Eigentumseintragung (lagfart), nur für Häuser mit eigenem Grundstück (småhus): 1,5\u00a0% des Preises (oder des Steuerwerts, wenn dieser höher ist) plus 825 SEK Gebühr; gilt nicht für Genossenschaftswohnungen",
    "Lantmäteriet pantbrev stamp duty for new mortgage deeds on freehold houses (småhus) only: 2.0% of new deed amount plus 375 SEK fee; does not apply to tenant-owned flats":
      "Stempelsteuer der schwedischen Grundbuchbehörde (Lantmäteriet) für neue Pfandbriefe zum Wohnkredit (pantbrev), nur für Häuser mit eigenem Grundstück (småhus): 2,0\u00a0% des neuen Betrags plus 375 SEK Gebühr; gilt nicht für Genossenschaftswohnungen",
    "Maximum notary tariff under Ministry of Justice Regulation of 28 June 2004 (Dz.U. 2024 poz. 1566): PLN 1,010 + 0.4% above PLN 60,000 (up to PLN 1,000,000) plus 23% VAT and court registration fees (~0.5% typical estimate)":
      "Höchste Notargebühr laut Verordnung des Justizministeriums vom 28. Juni 2004 (Dz.U. 2024 poz. 1566): 1.010 PLN + 0,4\u00a0% über 60.000 PLN (bis 1.000.000 PLN) zuzüglich 23\u00a0% Mehrwertsteuer und Gerichtsgebühren für die Eintragung (typische Schätzung rund 0,5\u00a0%)",
    "Minimum insured down payment on the first CAD 500,000 of the purchase price (Canada Mortgage and Housing Corporation and federal rules)":
      "Mindest-Eigenkapital mit Versicherung auf die ersten 500.000 CAD des Kaufpreises (Regeln der Canada Mortgage and Housing Corporation und des Bundes)",
    "Minimum insured down payment on the portion from CAD 500,000 to CAD 1,500,000 (effective Dec 15, 2024)":
      "Mindest-Eigenkapital mit Versicherung auf den Teil von 500.000 CAD bis 1.500.000 CAD (gültig seit 15. Dezember 2024)",
    "Most Swedish home loans carry a 3-month variable rate; the European Central Bank series shown covers all fixation periods":
      "Die meisten schwedischen Wohnkredite haben einen variablen Zins mit 3 Monaten Bindung; die gezeigte Reihe der Europäischen Zentralbank umfasst alle Zinsbindungen",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): 2 percentage points added to the contract rate when contract rate + 2% exceeds 5.25%":
      "Mindestprüfzins (Stresstest) laut Leitlinie B-20 der kanadischen Finanzaufsicht (Office of the Superintendent of Financial Institutions): 2 Prozentpunkte werden auf den Vertragszins aufgeschlagen, wenn Vertragszins + 2\u00a0% über 5,25\u00a0% liegt",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): the greater of the mortgage contract rate plus 2% or the 5.25% floor":
      "Mindestprüfzins (Stresstest) laut Leitlinie B-20 der kanadischen Finanzaufsicht (Office of the Superintendent of Financial Institutions): der höhere Wert aus Vertragszins des Wohnkredits plus 2\u00a0% oder der Untergrenze von 5,25\u00a0%",
    "Our assumption: no statutory payment-to-income cap exists in Sweden; banks run a stressed disposable-income test (kvar-att-leva-på). 40% of take-home pay is used as an estimate":
      "Unsere Annahme: In Schweden gibt es keine gesetzliche Obergrenze für die Rate im Verhältnis zum Einkommen; Banken prüfen mit einem Stresstest, was vom verfügbaren Einkommen zum Leben bleibt (kvar-att-leva-på). Als Schätzung nehmen wir 40\u00a0% des Nettogehalts",
    "Polish mortgages are variable or periodically fixed (typically 5 years); the European Central Bank rate shown covers all fixation periods":
      "Polnische Wohnkredite sind variabel oder für eine Zeit fest verzinst (meist 5 Jahre); der gezeigte Zins der Europäischen Zentralbank umfasst alle Zinsbindungen",
    "Portuguese mortgages are predominantly variable or mixed-rate; the European Central Bank rate shown covers all fixation periods":
      "Portugiesische Wohnkredite haben überwiegend variable oder gemischte Zinsen; der gezeigte Zins der Europäischen Zentralbank umfasst alle Zinsbindungen",
    "Real Decreto 716/2009 (implementing Law 2/1981): eligible covered-bond residential mortgages generally lend up to 80% of appraised value, so buyers typically bring a 20% deposit plus buying costs":
      "Real Decreto 716/2009 (zur Umsetzung von Gesetz 2/1981): Wohnkredite, mit denen Banken Pfandbriefe absichern dürfen, gehen meist bis zu 80\u00a0% des Schätzwerts, daher bringen Käufer üblicherweise 20\u00a0% Eigenkapital plus Kaufnebenkosten mit",
    "Standard 25-year amortization for uninsured/conventional loans; 30 years is available for first-time buyers and new builds on insured mortgages since Dec 15, 2024":
      "Übliche Laufzeit von 25 Jahren bei unversicherten, herkömmlichen Krediten; bei versicherten Wohnkrediten gibt es seit 15. Dezember 2024 auch 30 Jahre für Erstkäufer und Neubauten",
    "Standard uninsured conventional mortgage down payment of 20%. With mortgage insurance from the Canada Mortgage and Housing Corporation (homes up to CAD 1.5M since Dec 15, 2024): 5% on the first CAD 500,000 and 10% on CAD 500,000 to 1,500,000":
      "Übliches Eigenkapital von 20\u00a0% bei einem unversicherten, herkömmlichen Wohnkredit. Mit Kreditversicherung der Canada Mortgage and Housing Corporation (Immobilien bis 1,5 Mio. CAD seit 15. Dezember 2024): 5\u00a0% auf die ersten 500.000 CAD und 10\u00a0% auf 500.000 bis 1.500.000 CAD",
    "Typical buyer assumption: 20% own funds plus buying costs. Circular 02/2025 of the Austrian Financial Market Authority sets a benchmark of loans up to 90% of the home's value (10% minimum own funds plus buying costs), and Austrian banks commonly ask for 20%":
      "Übliche Annahme für Käufer: 20\u00a0% Eigenmittel plus Kaufnebenkosten. Das Rundschreiben 02/2025 der österreichischen Finanzmarktaufsicht setzt als Richtwert Kredite bis 90\u00a0% des Immobilienwerts (mindestens 10\u00a0% Eigenmittel plus Kaufnebenkosten), und österreichische Banken verlangen oft 20\u00a0%",
    "Typical lawyer/notary contract drafting and escrow fee, about 1.5-2.0% of the price plus 20% VAT; we use 2.0%":
      "Übliche Gebühr für Anwalt oder Notar für Vertrag und Treuhandabwicklung, etwa 1,5–2,0\u00a0% des Preises zuzüglich 20\u00a0% Mehrwertsteuer; wir rechnen mit 2,0\u00a0%",
    "Typical tenant-owned flat (bostadsrätt) association fees in 2026: transfer fee 2.5% of price base amount (1,480 SEK) plus pledge fee 1.0% (592 SEK). No lagfart or pantbrev stamp duty applies to tenant-owned flats":
      "Übliche Vereinsgebühren für eine Genossenschaftswohnung (bostadsrätt) 2026: Übertragungsgebühr 2,5\u00a0% des Preisbasisbetrags (1.480 SEK) plus Pfandgebühr 1,0\u00a0% (592 SEK). Für Genossenschaftswohnungen fällt keine Stempelsteuer für lagfart oder pantbrev an",
    "all-ages full-time equivalent average annual wage, gross":
      "durchschnittliches Bruttojahresgehalt in Vollzeitäquivalenten, alle Altersgruppen",
  },
};

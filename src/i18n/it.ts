/** Ogni parola che si legge, in italiano. Le chiavi e le note per chi traduce sono in en.ts. */
import type { Dictionary, PagesDictionary } from "./en";

const plural = new Intl.PluralRules("it-IT");
const one = (n: number) => plural.select(n) === "one";
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** A written figure that is exactly one: "1", "1 euro"; not "1,5" or "1.000". */
const single = (s: string) => /^1(?![\d.,–])/.test(s);

/** What grey means where a chart holds both kinds of it. The key of a chart says it alone; a caption with no swatch names the colour. */
const EITHER = "circa uguale, o due conteggi ufficiali sugli stipendi in disaccordo";

const ARTICLES = {
  il: ["il ", "l’", "lo ", ""],
  di: ["del ", "dell’", "dello ", "di "],
  a: ["al ", "all’", "allo ", "a "],
  da: ["dal ", "dall’", "dallo ", "da "],
};
/** A written figure with the article Italian puts before it: il 30%, l’8%, l’11%, lo 0,5%. */
function art(kind: keyof typeof ARTICLES, figure: string) {
  const i = !/^\d/.test(figure) ? 3 : /^(8|11(?!\d)|11[.\u00a0 ]\d{3}|1(?!\d|[.\u00a0 ]\d))/.test(figure) ? 1 : /^0/.test(figure) ? 2 : 0;
  return ARTICLES[kind][i] + figure;
}
/** "a Berlino", "ad Amburgo". */
/** "a Roma", "ad Amsterdam", but "in Austria" when the place is a whole country. */
const at = (city: string) => Object.values(countries).find((c) => c.name === city)?.in ?? (/^a/i.test(city) ? `ad ${city}` : `a ${city}`);
/** "per Roma", but "per l’Austria" when the place is a whole country. */
const perPlace = (place: string) => `per ${Object.values(countries).find((c) => c.name === place)?.object ?? place}`;
/** "tra 15 e 24 anni" from "15–24". */
const aged = (ages: string) => `tra ${ages.replace("–", " e ")} anni`;
/** "salito del 3%" or "sceso del 3%", for a masculine noun. */
const moved = (down: boolean, size: string) => `${down ? "sceso" : "salito"} ${art("di", size)}`;
const missingSum = (sum: string) => `${single(sum) ? "manca" : "mancano"} ${sum}`;
const leftSum = (sum: string) => `${single(sum) ? "resta" : "restano"} ${sum}`;
const countriesOutOf = (n: string, total: string) => `${n} ${single(n) ? "Paese" : "Paesi"} su ${total}`;

const countries = {
  USA: { name: "Stati Uniti", subject: "gli Stati Uniti", object: "gli Stati Uniti", in: "negli Stati Uniti" },
  CAN: { name: "Canada", subject: "il Canada", object: "il Canada", in: "in Canada" },
  CHN: { name: "Cina", subject: "la Cina", object: "la Cina", in: "in Cina" },
  DEU: { name: "Germania", subject: "la Germania", object: "la Germania", in: "in Germania" },
  JPN: { name: "Giappone", subject: "il Giappone", object: "il Giappone", in: "in Giappone" },
  IND: { name: "India", subject: "l’India", object: "l’India", in: "in India" },
  GBR: { name: "Regno Unito", subject: "il Regno Unito", object: "il Regno Unito", in: "nel Regno Unito" },
  FRA: { name: "Francia", subject: "la Francia", object: "la Francia", in: "in Francia" },
  ITA: { name: "Italia", subject: "l’Italia", object: "l’Italia", in: "in Italia" },
  BRA: { name: "Brasile", subject: "il Brasile", object: "il Brasile", in: "in Brasile" },
  CHE: { name: "Svizzera", subject: "la Svizzera", object: "la Svizzera", in: "in Svizzera" },
  IRL: { name: "Irlanda", subject: "l’Irlanda", object: "l’Irlanda", in: "in Irlanda" },
  AUT: { name: "Austria", subject: "l’Austria", object: "l’Austria", in: "in Austria" },
  NLD: { name: "Paesi Bassi", subject: "i Paesi Bassi", object: "i Paesi Bassi", in: "nei Paesi Bassi" },
  ESP: { name: "Spagna", subject: "la Spagna", object: "la Spagna", in: "in Spagna" },
  PRT: { name: "Portogallo", subject: "il Portogallo", object: "il Portogallo", in: "in Portogallo" },
  SWE: { name: "Svezia", subject: "la Svezia", object: "la Svezia", in: "in Svezia" },
  POL: { name: "Polonia", subject: "la Polonia", object: "la Polonia", in: "in Polonia" },
};
/** A country with its article, from its bare name. */
const withArticle = (name: string) => Object.values(countries).find((c) => c.name === `${name}`)?.subject ?? `${name}`;

export const it: Dictionary = {
  site: {
    name: "Starting Out Atlas",
    tagline: "L’atlante a dati aperti dei primi passi nella vita adulta",
    line: (n: string) => `Lavoro, stipendi e casa per i giovani dal 2019, in ${n} Paesi`,
    skip: "Vai al contenuto",
    languageButton: (name: string) => `Lingua: ${name}`,
  },
  pages: { label: "Capitoli", job: "Un lavoro", pay: "Paga e vita", home: "Casa propria" },
  /** The form behind "Segnala un errore" (components/Feedback.tsx). */
  feedback: {
    title: "Scrivici",
    category: "Di cosa si tratta?",
    categories: { data_error: "Un dato sembra sbagliato", country_request: "Manca un Paese o una serie di dati", ui_bug: "Qualcosa non funziona", idea: "Un’idea" },
    country: "Paese",
    noCountry: "Nessun Paese in particolare",
    leftOut: "Non ancora sul sito",
    place: "Quale parte del sito?",
    places: { sources: "Metodo e fonti", site: "Tutto il sito" },
    note: "Il tuo messaggio",
    left: (n: string, count: number) => `${n} ${count === 1 ? "carattere rimasto" : "caratteri rimasti"}`,
    link: "Link a una fonte (facoltativo)",
    privacy: "Messaggio anonimo: non scrivere nomi né recapiti, per favore.",
    careful: "Nessun cookie salvato · Controllo antispam di Cloudflare.",
    send: "Invia",
    sending: "Invio in corso…",
    tooShort: (n: string) => `Scrivi almeno ${n} caratteri.`,
    badLink: (n: string) => `Inserisci un indirizzo completo che inizi con https:// e abbia al massimo ${n} caratteri, oppure lascia vuoto.`,
    check: "Il controllo anti-robot non è ancora finito. Aspetta un momento, poi invia di nuovo.",
    refused: {
      invalid: "Non è stato possibile accettarlo. Controlla il messaggio e il link, poi invia di nuovo.",
      robot: "Il controllo anti-robot non è riuscito. Riprova.",
      busy: "Stanno arrivando molti messaggi. Aspetta un minuto, poi invia di nuovo.",
      failed: "In questo momento non è stato possibile inviare il messaggio. È ancora qui: riprova tra poco.",
      not_connected: "In questa copia del sito l’invio non è ancora collegato. Non è stato inviato nulla.",
    },
    copy: "Copia il mio messaggio",
    copied: "Copiato",
    thanks: "Grazie. Il tuo messaggio è stato inviato.",
  },
  common: {
    yourCountry: "Il tuo Paese",
    otherCountries: "Altri Paesi",
    since2019: "dal 2019",
    sinceYear: (year: number) => `dal ${year}`,
    sameAs2019: "Come nel 2019",
    sameAsYear: (year: number) => `Come nel ${year}`,
    aboutSame: "Circa uguale",
    noChange: "invariato",
    barFor: (name: string, value: string) => `Barra, ${name}: ${value}`,
    sources: (names: string) => `Fonti: ${names}`,
    details: "Dettagli",
    detailsAbout: (title: string) => `Dettagli: ${title}`,
    close: "Chiudi",
    report: "Segnala un errore",
    updated: "Dati aggiornati",
    next: (label: string) => `Avanti: ${label}`,
    allEstimates: "Tutti questi dati sono nostre stime da statistiche ufficiali",
    noFigureList: (names: string) => `Nessun dato: ${names}`,
    noFigureFor: (country: string) => `${country}: nessun dato.`,
    noFigure: "nessun dato",
    moreThan: (size: string) => `oltre ${size.endsWith("%") ? art("il", size) : size}`,
  },
  legend: {
    better: (year: number) => `Più facile del ${year}`, worse: (year: number) => `Più difficile del ${year}`, same: "Circa uguale", sameOrSplit: EITHER.charAt(0).toUpperCase() + EITHER.slice(1),
    line: (year: number) => `Livello ${year}`,
    barIsLatest: "Barra e cifra = ultimo",
    barIsYear: "Barra = anno indicato",
  },
  flip: {
    factCheck: "Verifica",
    flipToTrend: (s: string) => `Gira la scheda: andamento ${s}`,
    backToSummary: "Torna al riepilogo",
    dragHint: "Trascina tra gli anni per esplorare",
    scrubHintPinned: "Tocca fuori per tornare all’ultimo dato",
    baselineLegend: (y: number, v: string) => `Base ${y} (${v})`,
    baselineTag: (y: number) => `Base ${y}`,
    baselineShort: (y: number, v: string) => `Nel ${y}: ${v}`,
    now: "Ora",
    word: { better: "Più facile", worse: "Più difficile", same: "Più o meno uguale" },
    worked: {
      pay: (base: string, amount: string, sign: -1 | 0 | 1, hours: boolean) => `Immagina di aver guadagnato ${base} al mese nel 2019${hours ? " e di lavorare ancora le stesse ore" : ""}. Oggi quello stipendio lascia ${sign === 0 ? "lo stesso" : `${amount} in ${sign > 0 ? "più" : "meno"}`} dopo le stesse spese.`,
      rent: (now: string, of: string, was: string, up: boolean | null) => `${now} ogni ${of} di stipendio vanno in affitto nel nostro esempio${up === null ? ", come nel 2019" : `, contro ${was} nel 2019`}`,
      buyLoan: (now: string, of: string, was: string, up: boolean | null) => `${now} ogni ${of} di stipendio vanno in un nuovo mutuo nel nostro esempio${up === null ? ", come nel 2019" : `, contro ${was} nel 2019`}`,
      buyPrice: (who: string) => `di stipendio per la stessa casa nel nostro esempio · ${who}`,
    },
    exampleWas: {
      rent: (y: number, v: string) => `Facciamo partire ogni paese da un affitto pari al ${v} dello stipendio nel ${y}, per confrontare i paesi in modo equo.`,
      buyLoan: (y: number, v: string) => `Facciamo partire ogni paese da una rata pari al ${v} dello stipendio nel ${y}, per confrontare i paesi in modo equo.`,
      buyPrice: (y: number, v: string) => `Facciamo partire ogni paese da una casa da ${v} nel ${y}, per confrontare i paesi in modo equo.`,
    },
    exampleLegend: (y: number, v: string) => `Il nostro esempio, ${y} (${v})`,
    fromShort: (y, v) => `Da ${v} nel ${y}`,
    allAgesUnlessNoted: "Tutte le età salvo indicazione",
    homeExample: (n, y) => `Casa d’esempio ovunque: ${n} anni di stipendio nel ${y}`,
    withSince: (delta: string, since: string) => `${delta} ${since}`,
    units: { per1000: (n) => `su ${n}`, inEvery: (n) => `su ${n}`, perJobs: (n) => (/^1([.,]0)?$/.test(n) ? "persona per posto libero" : "persone per posto libero"), people: "persone", jobs: "posti" },
    heroWho: {
      jobless_per_1000: (a) => `persone di ${a} anni cercano lavoro`,
      jobless_per_1000_25_34: (a) => `persone di ${a} anni cercano lavoro`,
      long_jobless_per_1000: (a) => `persone di ${a} anni cercano lavoro da un anno o più`,
      neet_per_1000: (a) => `persone di ${a} anni non lavorano né studiano`,
      openings: "persone in cerca di lavoro, tutte le età",
      heads: (a) => `di ${a} anni in cerca di lavoro`,
    },
    pills: {
      pendingSource: (source: string) => `In attesa: ${source}`,
      urbanOnly: "Solo città",
      iloEstimate: "Stima OIL",
      differentRule: "Altra regola",
      shownTo: (year: number) => `Fino al ${year}`,
      priceOnly: "Solo prezzo",
      splitCounts: "Due stipendi divergono",
    },
    keptPaceHighInflation: (pct: string) => `Pur con prezzi saliti ${art("di", pct)}`,
    breakBadge: "Indagine cambiata",
    noTrend: "Troppi pochi anni per mostrare il trend",
    compareAll: (count: string) => `Tutti i ${count} Paesi`,
    compareCountryTitle: (country: string, ages: string) => `${country}: ${ages} anni`,
    compareOpeningsTitle: "Persone in cerca e posti liberi",
    compareInflationTitle: (country: string) => `${country}: anno per anno`,
    compareCountsTitle: (office: string) => `Cosa include ${office}`,
    compareLatest: (period: string) => `Ultimo: ${period}`,
    compareTick: (year: number) => `Segno = ${year}`,
    markExplain: {
      estimate: "Calcolato da dati ufficiali invece che da una singola indagine diretta.",
      provisional: "Prima stima ufficiale; può essere rivista nei prossimi aggiornamenti.",
    },
    footnote: {
      estimate: "Stima: calcolata da dati ufficiali.",
      provisional: "Provvisorio: prima stima ufficiale, soggetta a revisione.",
    },
    sourcesHeading: "Fonti e metodologia",
    officialSources: "Fonti statistiche ufficiali",
    metaLabels: {
      ageGroup: "Fascia d’età",
      coverage: "Copertura",
      baseline: "Base 2019",
      latest: "Ultimo dato",
      status: "Stato",
      updated: "Ultimo aggiornamento",
      currency: "Valuta",
      payGroup: "Fascia retributiva",
      basket: "Paniere ufficiale",
    },
    studentsIncluded: "Studenti inclusi",
    studentsExcluded: "Né studio né lavoro",
    allAgesCoverage: "Tutte le età (posti liberi non divisi per età)",
    statusOfficial: "Indagine ufficiale",
    statusJobCentres: "Registri dei centri per l’impiego",
    provisionalNote: "Questo dato è provvisorio e può essere rivisto.",
    reportTitle: "Segnala un errore",
    reportPrompt: "Noti un dato o una traduzione errati? Invia una segnalazione per questo Paese.",
    reportPromptShort: "Noti un dato o traduzione errati?",
    reportCta: "Segnala questo dato",
    selectorLabel: "Scegli fascia d’età o indicatore",
    sliceLabels: {
      ages1524: "15–24 anni",
      ages2534: "25–34 anni",
      ages1534: "15–34 anni",
      long1524: "1 anno+ · 15–24",
      neet1524: "Né studio/lavoro",
      inflationCosts: "Le tue spese",
      inflationCounts: "Cosa conta",
      buyLoan: "Rata mutuo",
      buyPrice: "Prezzo casa",
    },
    subtitles: {
      jobless_per_1000: (a: string) => `ogni 1.000 tra ${a} anni in cerca di lavoro`,
      jobless_per_1000_25_34: (a: string) => `ogni 1.000 tra ${a} anni in cerca di lavoro`,
      long_jobless_per_1000: (a: string) => `ogni 1.000 tra ${a} anni in cerca da un anno o più`,
      neet_per_1000: (a: string) => `ogni 1.000 tra ${a} anni fuori da lavoro e studio`,
      openings: (_t: string) => "persone in cerca di lavoro per posto libero",
      heads: (a: string) => `persone tra ${a} anni in cerca di lavoro`,
      pay: (base: string, who: string) => `al mese da uno stipendio di ${base} nel 2019, dopo le stesse spese correnti · ${who}`,
      rent: (who: string) => `dello stipendio mensile va in affitto · ${who}`,
      buyLoan: (who: string) => `dello stipendio mensile per un nuovo mutuo · ${who}`,
      buyPrice: (who: string) => `di stipendio per una casa da 5 anni di stipendio nel 2019 · ${who}`,
      inflation: (base: string) => `al mese oggi per ciò che nel 2019 costava ${base}`,
    },
    chartUnits: {
      per1000: (a: string) => `In cerca di lavoro, ogni 1.000 · ${a} anni`,
      openings: (_t: string) => "Persone in cerca per posto libero · Tutte le età",
      people: (a: string) => `Persone · ${a} anni`,
      pay: (currency: string, who: string) => `${currency} a prezzi 2019 · ${who}`,
      rent: (who: string) => `% stipendio · ${who}`,
      buyLoan: (who: string) => `% stipendio · ${who}`,
      buyPrice: (who: string) => `Anni di stipendio · ${who}`,
      inflation: (base: string) => `Ciò che costava ${base} nel 2019, al mese`,
    },
    compareScope: {
      hunting: (ages: string, students: boolean) => `Ogni 1.000 tra ${ages} anni${students ? " · Studenti inclusi" : ""}`,
      openings: (_ten: string) => "Persone per posto libero · Tutte le età",
      pay: () => `Il nostro esempio: da 1.000 al mese nel 2019 · Valuta locale`,
      rent: () => `Il nostro esempio: da 1.000 al mese nel 2019, il 30% per l’affitto · Valuta locale`,
      buyLoan: () => `Il nostro esempio: da 1.000 al mese nel 2019, il 30% per un nuovo mutuo · Valuta locale`,
      buyPrice: () => `Prezzo in anni di stipendio · 5 nel 2019`,
      jobCountry: (latest: string) => `${latest} · Persone in cerca di lavoro`,
      jobCountryOpenings: (latest: string, _ten: string, baseline: string) => `${latest} · Per posto libero · ${baseline}`,
      inflationCosts: (base: string, from: number) => `${base}/mese nel ${from} · Valuta locale`,
      inflationCounts: () => `Paniere ufficiale dei prezzi al consumo`,
    },
    dirPhrase: (d: "up" | "down" | "same", w: string) => (d === "up" ? `su da ${w}` : d === "down" ? `giù da ${w}` : `stabile a ${w}`),
    dirFromBase: (d: "up" | "down" | "same", w: string, y: number) => (d === "up" ? `su da ${w} nel ${y}` : d === "down" ? `giù da ${w} nel ${y}` : `stabile rispetto a ${w} nel ${y}`),
    fact: {
      rateHeadline: (p: { worse: string; total: string; more: string; inCountry: string; value: string; per: string; dir: string; caveat?: string }) =>
        `In **${p.worse} Paesi confrontabili su ${p.total}**, rispetto al **2019**, più _${p.more}_ — ${p.inCountry}, **${p.value} su ${p.per}** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rateMissing: (p: { worse: string; total: string; more: string; country: string }) =>
        `In **${p.worse} Paesi confrontabili su ${p.total}**, rispetto al **2019**, più _${p.more}_ — **${withArticle(p.country)}** _${/^(gli|i) /.test(withArticle(p.country)) ? "non hanno" : "non ha"} un dato confrontabile_.`,
      rateScrubbed: (p: { when: string; value: string; subtitle: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, ${p.inCountry}: **${p.value}** _${p.subtitle}_ (_base 2019_).`
          : `**${capital(p.when)}**, ${p.inCountry}: **${p.value}** _${p.subtitle}_ (_${p.dir}_).`,
      openingsHeadline: (p: { rose: string; total: string; all: boolean; ten: string; inCountry: string; value: string; dir: string; caveat?: string }) =>
        `In **${p.all ? `tutti i ${p.total} Paesi confrontabili` : `${p.rose} Paesi confrontabili su ${p.total}`}**, più persone competono per _ogni posto libero_ rispetto al **2019** — ${p.inCountry}, **${p.value} per posto** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      openingsMissing: (p: { rose: string; total: string; all: boolean; ten: string; country: string }) =>
        `In **${p.all ? `tutti i ${p.total} Paesi confrontabili` : `${p.rose} Paesi confrontabili su ${p.total}`}**, più persone competono per _ogni posto libero_ rispetto al **2019** — **${withArticle(p.country)}** _${/^(gli|i) /.test(withArticle(p.country)) ? "non hanno" : "non ha"} un dato confrontabile_.`,
      openingsScrubbed: (p: { when: string; value: string; ten: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, **${p.value} persone** competevano per _ogni posto libero_ ${p.inCountry} (_base 2019_).`
          : `**${capital(p.when)}**, **${p.value} persone** competevano per _ogni posto libero_ ${p.inCountry} (_${p.dir}_).`,
      countryHeadline: (p: { inCountry: string; value: string; ages: string; when: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `${capital(p.inCountry)}, **${p.value}** persone (${p.ages} anni) _cercavano lavoro_ **${p.when}** (_base 2019_).`
          : `${capital(p.inCountry)}, **${p.value}** persone (${p.ages} anni) _cercavano lavoro_ **${p.when}** (_${p.dir}_).`,
      countryMissing: (p: { country: string; ages: string }) =>
        `**${capital(withArticle(p.country))}** _${/^(gli|i) /.test(withArticle(p.country)) ? "non hanno" : "non ha"} un numero confrontabile_ per ${p.ages} anni.`,
      payHeadline: (p: { up: string; down: string; total: string; inCountry: string; base: string; gap: { sign: -1 | 0 | 1; amount: string } | null; result: string; currency: string; caveat?: string; cpiPct?: string | null; tone?: "better" | "worse" | "same" }) => {
        const prices = p.cpiPct && p.tone === "same" ? ` i prezzi sono saliti ${art("di", p.cpiPct).replace(p.cpiPct, `**${p.cpiPct}**`)} e lo stipendio ha retto a malapena:` : p.cpiPct && p.tone === "worse" ? ` i prezzi sono saliti ${art("di", p.cpiPct).replace(p.cpiPct, `**${p.cpiPct}**`)} e lo stipendio è rimasto indietro:` : "";
        const now = !p.gap
          ? `lo stipendio d’esempio: **${p.result}** al mese`
          : `uno stipendio di **${p.base}** al mese nel 2019, cresciuto come lo stipendio medio, ${p.gap.sign > 0 ? `oggi lascia **${p.gap.amount}** al mese dopo lo stesso costo della vita` : p.gap.sign < 0 ? `oggi resta **${p.gap.amount}** al mese sotto lo stesso costo della vita` : "oggi copre appena lo stesso costo della vita, senza avanzi"}`;
        return `Dal **2019** lo stipendio ha battuto il costo della vita in **${p.up} Paesi confrontabili su ${p.total}** ed è rimasto indietro in **${p.down}**. ${capital(p.inCountry)},${prices} ${now}${p.caveat ? ` (_${lowerFirst(p.caveat)}_)` : ""}.`;
      },
      payScrubbed: (p: { when: string; value: string; currency: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, lo stipendio d’esempio ${p.inCountry} se ne andava tutto in spese correnti (_base 2019_).`
          : `**${capital(p.when)}**, lo stipendio d’esempio ${p.inCountry}: **${p.value}** dopo le stesse spese correnti (_${p.dir}_).`,
      rentHeadline: (p: { leadCount: string; total: string; more: boolean; inCountry: string; value: string; dir: string; caveat?: string }) =>
        `L’affitto pesa **${p.more ? "di più" : "di meno"}** sullo stipendio rispetto al **2019** in **${p.leadCount} Paesi confrontabili su ${p.total}** — ${p.inCountry}, **${art("il", p.value)}** dello stipendio nel nostro esempio (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rentMissing: (p: { leadCount: string; total: string; more: boolean; country: string }) =>
        `L’affitto pesa **${p.more ? "di più" : "di meno"}** sullo stipendio rispetto al **2019** in **${p.leadCount} Paesi confrontabili su ${p.total}** — **${withArticle(p.country)}** _${/^(gli|i) /.test(withArticle(p.country)) ? "non hanno" : "non ha"} una serie sugli affitti confrontabile_.`,
      rentScrubbed: (p: { when: string; value: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, l’affitto prendeva **${art("il", p.value)}** dello stipendio ${p.inCountry} nel nostro esempio (_base 2019_).`
          : `**${capital(p.when)}**, l’affitto prendeva **${art("il", p.value)}** dello stipendio ${p.inCountry} nel nostro esempio (_${p.dir}_).`,
      buyLoanHeadline: (p: { up: string; total: string; inCountry: string; value: string; dir: string; priceOnly: boolean; caveat?: string }) =>
        p.priceOnly
          ? `Un nuovo mutuo pesa più sullo stipendio rispetto al **2019** in **${p.up} Paesi confrontabili su ${p.total}** — ${p.inCountry}, una casa costa **${p.value}** di stipendio nel nostro esempio (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`
          : `Un nuovo mutuo pesa più sullo stipendio rispetto al **2019** in **${p.up} Paesi confrontabili su ${p.total}** — ${p.inCountry}, **${art("il", p.value)}** dello stipendio nel nostro esempio (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyLoanScrubbed: (p: { when: string; value: string; inCountry: string; dir: string; isBase: boolean; priceOnly: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, ${p.priceOnly ? `una casa costava **${p.value}** di stipendio` : `un nuovo mutuo prendeva **${art("il", p.value)}** dello stipendio`} ${p.inCountry} nel nostro esempio (_base 2019_).`
          : `**${capital(p.when)}**, ${p.priceOnly ? `una casa costava **${p.value}** di stipendio` : `un nuovo mutuo prendeva **${art("il", p.value)}** dello stipendio`} ${p.inCountry} nel nostro esempio (_${p.dir}_).`,
      buyPriceHeadline: (p: { up: string; total: string; inCountry: string; value: string; dir: string; caveat?: string }) =>
        `I prezzi delle case sono cresciuti più degli stipendi dal **2019** in **${p.up} Paesi confrontabili su ${p.total}** — ${p.inCountry}, una casa costa **${p.value}** di stipendio nel nostro esempio (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyPriceScrubbed: (p: { when: string; value: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, una casa costava **${p.value}** di stipendio ${p.inCountry} nel nostro esempio (_base 2019_).`
          : `**${capital(p.when)}**, una casa costava **${p.value}** di stipendio ${p.inCountry} nel nostro esempio (_${p.dir}_).`,
      inflationCostsHeadline: (p: { inCountry: string; base: string; cost: string; when: string }) =>
        `${capital(p.inCountry)}, il costo della vita che nel **2019** era di **${p.base}** al mese è stato di **${p.cost}** _${p.when}_.`,
      inflationCostsScrubbed: (p: { when: string; cost: string; base: string; inCountry: string; dir: string; isBase: boolean }) =>
        p.isBase
          ? `**${capital(p.when)}**, il costo mensile della vita era di **${p.base}** ${p.inCountry} (_base 2019_).`
          : `**${capital(p.when)}**, ciò che costava **${p.base}** nel **2019** costava **${p.cost}** ${p.inCountry} (_${p.dir}_).`,
      inflationCountsHeadline: (p: { inCountry: string; rentUrbanOnly: boolean; homeStated: boolean }) =>
        p.homeStated
          ? `${capital(p.inCountry)}, l’inflazione ufficiale conta _${p.rentUrbanOnly ? "solo l’affitto urbano" : "il tuo affitto"}_ — ed **esclude** _il prezzo d’acquisto di una casa_.`
          : `${capital(p.inCountry)}, l’inflazione ufficiale conta _il tuo affitto_; _nessuna nota ufficiale sui prezzi delle case_.`,
    },
  },
  passport: {
    paths: {
      job: (ages: string) => `Ogni 1.000 (${ages} anni)`,
    },
    jobEstimate: "Questo dato è una stima.",
    noRentSeries: "Non abbiamo trovato una serie ufficiale degli affitti dal 2019 che si possa confrontare.",
    otherCount: (result: string) => `Un secondo dato ufficiale sugli stipendi, per altri anni: ${result}.`,
    secondPeriod: (period: string) => `Il secondo dato sugli stipendi copre ${period}.`,
    before: "Paese precedente",
    after: "Paese successivo",
    share: "Condividi scheda",
    shared: "Salvata",
    making: "Sto creando il tuo biglietto…",
    sharedDone: "Condiviso",
    savedCopied: "Salvato in Download · link copiato",
    savedOnly: "Salvato in Download",
    seeYours: "Guarda il tuo Paese:",
    pricesIn: (period) => `Prezzi: ${period}`,
    sentence: (p) => `${p.where}, ${p.now}${p.what ? ` ${p.what}` : ""}${p.dir === "same" ? `, più o meno come nel ${p.year}` : `, contro ${p.was} nel ${p.year}`}.`,
    verdict: { better: "Più facile", worse: "Più difficile", same: "Uguale" },
    either: (a: string, b: string) => `${a} o ${b}`,
    was: {
      job: (was: string) => `Nel 2019 erano ${was}.`,
      pay: (_: string) => "Nel 2019 lo stipendio e il costo della vita erano entrambi 1.000.",
      rent: (was: string) => `Nel 2019 era ${was}.`,
      buy: (was: string) => `Nel 2019 erano ${was}.`,
    },
    /** A share ticket is read by someone else: no "your country", and nothing about what the page counts. */
    ticket: {
      estimate: "Una stima, non un’indagine",
      broke: (last: number) => `Indagine cambiata: fino al ${last}`,
    },
    badges: {
      from16: "indagine dai 16 anni",
      secondPeriod: (period: string) => `secondo dato: ${period}`,
      otherCount: "secondo dato: altri anni",
    },
    meaning: {
      job: "Persone tra 15 e 24 anni senza lavoro che ne cercavano uno, ogni 1.000 di quell’età.",
      pay: "Un esempio: 1.000 lordi al mese nel 2019, tutti spesi per vivere. Quanto resta o manca dopo l’aumento medio e il caro vita.",
      rent: "Un esempio: affitto da 300 su 1.000 al mese nel 2019, poi gli aumenti medi di affitti e stipendi.",
      buy: "Un esempio: un nuovo mutuo a 30 anni che nel 2019 prendeva il 30% dello stipendio, al tasso medio di ogni anno, poi gli aumenti medi dei prezzi delle case e degli stipendi. Gli anni di stipendio sono il prezzo di una casa che nel 2019 ne valeva cinque.",
    },
  },
  handoff: {
    seen: {
      job: (p: { inCountry: string; value: string; was: string; when: string; ages: string }) => `${capital(p.inCountry)}, ${p.value} ogni 1.000 persone ${aged(p.ages)} cercavano lavoro ${p.when}, contro ${p.was} nel 2019.`,
      rent: (p: { inCountry: string; value: string; was: string; when: string }) => `${capital(p.inCountry)}, l’affitto prende ${art("il", p.value)} dello stipendio nel nostro esempio, contro ${art("il", p.was)} nel 2019.`,
      buy: (p: { inCountry: string; value: string; was: string; when: string }) => `${capital(p.inCountry)}, un nuovo mutuo prende ${art("il", p.value)} dello stipendio nel nostro esempio, contro ${art("il", p.was)} nel 2019.`,
    },
    plain: {
      job: (inCountry: string) => `Hai visto il mercato del lavoro ${inCountry}.`,
      rent: (inCountry: string) => `Hai visto stipendi, prezzi e affitti ${inCountry}.`,
      buy: (inCountry: string) => `Hai visto quanto costa comprare casa ${inCountry}.`,
    },
    ask: {
      pay: "Una volta trovato lavoro, lo stipendio tiene il passo con prezzi e affitto?",
      home: "Riesci a comprare casa con il tuo stipendio?",
      job: "Torna all’inizio: è più difficile trovare lavoro?",
    },
  },
  officialStatistics: "statistiche ufficiali",
  unPopulation: "dati ONU sulla popolazione",
  unPopulationFull: "Nazioni Unite, World Population Prospects",
  publishers: {
    oecd_taxing_wages: "OCSE", br_tax_law_2026: "legge fiscale brasiliana", cn_tax_law: "legge fiscale cinese", ibge_sidra_5437: "istituto di statistica del Brasile", cbs_prices: "istituto di statistica dei Paesi Bassi", omi_report: "Osservatorio del Mercato Immobiliare dell’Agenzia delle Entrate", omi_rents: "Osservatorio del Mercato Immobiliare dell’Agenzia delle Entrate", mlit_reinfolib: "Ministero giapponese del Territorio, delle Infrastrutture, dei Trasporti e del Turismo", estat_retail_rent: "Ufficio statistico del Giappone", cbs_housing_costs: "istituto di statistica dei Paesi Bassi", dvf_stats: "registro francese delle compravendite", carte_loyers: "ministero francese della Transizione ecologica", cso_rppr: "istituto di statistica dell’Irlanda", cso_rtb_rents: "Residential Tenancies Board", ecb_deposits_eu_west: "Banca centrale europea",
    ilostat: "agenzia ONU del lavoro", statcan: "Statistics Canada", statcan_jvws: "Statistics Canada", estat_japan: "Ufficio di statistica giapponese", japan_cpi: "Ufficio di statistica giapponese",
    eurostat: "Eurostat", eurostat_jvs: "Eurostat", eurostat_lci: "Eurostat", destatis_wage_index: "ufficio di statistica tedesco", bls_jolts: "Ufficio di statistica del lavoro USA", bls_cpi: "Ufficio di statistica del lavoro USA", ons_vacancies: "ufficio di statistica britannico", ons_lfs: "ufficio di statistica britannico", ons_cpi: "ufficio di statistica britannico",
    oecd_wages: "OCSE", oecd_cpi: "OCSE", nbs_wages: "Ufficio nazionale di statistica cinese", worldbank: "Banca mondiale", bis_rpp: "Banca dei regolamenti internazionali",
    mospi_cpi: "ufficio di statistica indiano", ibge_ipca: "ufficio di statistica brasiliano",
    ecb_mir: "Banca centrale europea", snb_rates: "Banca nazionale svizzera", rbi_walr: "banca centrale indiana", boc_rates: "Banca del Canada", boe_rates: "Banca d’Inghilterra",
    berlin_gaa: "comitato di stima di Berlino", zurich_sales: "Città di Zurigo",
    geneva_ocstat: "ufficio di statistica di Ginevra", nhb_residex: "National Housing Bank",
    bfs_rents: "ufficio di statistica svizzero", uk_hpi_ftb: "HM Land Registry", uk_income_tax: "GOV.UK",
    uk_national_insurance: "GOV.UK", uk_stamp_duty: "GOV.UK", wales_ltt: "governo del Galles", scotland_lbtt: "governo scozzese", ons_pipr: "ufficio di statistica britannico", india_income_tax: "fisco indiano", 
    census_acs_homes: "ufficio del censimento USA", mhlw_openings: "Ministero del Lavoro giapponese", estat_bsws: "Ministero del Lavoro giapponese", census_hvs: "ufficio del censimento USA", deutschlandatlas_rents: "Deutschlandatlas", nrw_boards: "comitati di stima della Renania Settentrionale-Vestfalia", hamburg_board: "comitato di stima di Amburgo", brandenburg_board: "comitati di stima del Brandeburgo", luebeck_board: "comitato di stima di Lubecca", mospi_plfs_cities: "ufficio di statistica indiano",
    bls_cps_earnings: "ufficio statistico del lavoro USA", ons_ashe6: "ufficio di statistica britannico", ons_ashe8: "ufficio di statistica britannico", ba_entgelt: "Agenzia federale tedesca del lavoro", bfs_lse: "ufficio di statistica svizzero", cbs_income: "ufficio di statistica olandese", scb_salary: "ufficio di statistica svedese", ine_eaes: "ufficio di statistica spagnolo", fhfa_nmdb: "agenzia federale USA per il credito alla casa", bcb_sgs: "banca centrale del Brasile", pboc_mpr: "Banca popolare cinese", de_tax_law_2026: "legge fiscale tedesca", us_tax_2026: "fisco USA", estv_tax_calculator: "Amministrazione federale delle contribuzioni", scottish_income_tax: "GOV.UK", uk_student_loans: "GOV.UK", ecb_deposit_rates: "Banca centrale europea", boe_deposit_rates: "Banca d’Inghilterra", snb_deposit_rates: "Banca nazionale svizzera", rbi_deposit_rates: "banca centrale indiana", fdic_national_rates: "assicuratore USA dei depositi", bmf_fund_example: "Ministero delle Finanze tedesco", fca_projection_rate: "autorità finanziaria britannica", philadelphia_fed_spf: "Banca federale di Filadelfia", estv_return_estimate: "Amministrazione federale delle contribuzioni", epfo_interest_rate: "governo indiano", india_stamp_duty: "uffici di registro degli Stati indiani", statat_vpi: "ufficio di statistica austriaco", gus_cpi: "ufficio di statistica polacco", mospi_plfs: "ufficio di statistica indiano",
    mivau_valor_tasado: "Ministero della Casa spagnolo", mivau_serpavi: "Ministero della Casa spagnolo", es_tax_law_2026: "legge fiscale spagnola", ecb_deposit_rates_es: "Banca centrale europea", esma_costs_perf_2025: "autorità europea sui mercati finanziari",
    ine_prt_sales: "ufficio di statistica portoghese", ine_prt_rents: "ufficio di statistica portoghese", pt_tax_law_2026: "legge fiscale portoghese", pt_cimt_2026: "legge fiscale portoghese", on_ltt: "Ministero delle Finanze dell’Ontario", toronto_mltt: "Città di Toronto", bc_ptt: "Governo della Columbia Britannica", montreal_mutation: "Città di Montréal", ab_land_titles: "Governo dell’Alberta", ecb_deposit_rates_prt: "Banca centrale europea",
    statcan_census_homes: "Statistics Canada", statcan_cmhc_rents: "Statistics Canada e ente federale canadese per l’edilizia", ca_tax_law_2026: "legge fiscale canadese", boc_deposit_rates: "Banca del Canada", ifp_fpcanada_pag: "istituti canadesi di pianificazione finanziaria",
    statistik_at_prices: "ufficio di statistica austriaco", statistik_at_rents: "ufficio di statistica austriaco", at_tax_law_2026: "legge fiscale austriaca", ecb_deposit_rates_aut: "Banca centrale europea",
    nbp_barn: "Banca nazionale polacca", pl_tax_law_2026: "legge fiscale polacca", ecb_deposit_rates_pol: "Banca centrale europea",
    scb_brf_prices: "ufficio di statistica svedese", census_acs_rooms: "ufficio del censimento USA", statcan_census_bedrooms: "Statistics Canada", cso_ber_floor_area: "istituto di statistica dell’Irlanda", geo_dvf: "registro francese delle compravendite", ehs_stock_profile: "ministero britannico dell’edilizia abitativa", cbs_stock_size: "istituto di statistica dei Paesi Bassi", scb_dwelling_rooms: "ufficio di statistica svedese", se_tax_law_2026: "legge fiscale svedese", ecb_deposit_rates_swe: "Banca centrale europea", svensk_forsakring_prognos: "enti svedesi di assicurazioni e pensioni",
  },
  countries,
  cities: {
    "The Hague": "L’Aia", Rome: "Roma", Milan: "Milano", Turin: "Torino", Naples: "Napoli", Genoa: "Genova", Florence: "Firenze", Paris: "Parigi", Marseille: "Marsiglia", Lyon: "Lione", Toulouse: "Tolosa", Dublin: "Dublino",
    Berlin: "Berlino", Cologne: "Colonia", Dresden: "Dresda", Frankfurt: "Francoforte", Hamburg: "Amburgo", Leipzig: "Lipsia", "Lübeck": "Lubecca", Munich: "Monaco di Baviera", Stuttgart: "Stoccarda",
    London: "Londra", Edinburgh: "Edimburgo",
    Philadelphia: "Filadelfia", Baltimore: "Baltimora",
    Basel: "Basilea", Bern: "Berna", Geneva: "Ginevra", Lucerne: "Lucerna", Zurich: "Zurigo",
    Bengaluru: "Bangalore", Kolkata: "Calcutta",
    Barcelona: "Barcellona", Seville: "Siviglia", Lisbon: "Lisbona", Warsaw: "Varsavia", Kraków: "Cracovia", Wrocław: "Breslavia", Stockholm: "Stoccolma", Gothenburg: "Göteborg",
  },
  money: {
    USD: (n: number, text: string) => `${text} ${one(n) ? "dollaro" : "dollari"}`,
    CAD: (n: number, text: string) => `${text} ${one(n) ? "dollaro canadese" : "dollari canadesi"}`,
    EUR: (_: number, text: string) => `${text} euro`,
    JPY: (_: number, text: string) => `${text} yen`,
    INR: (n: number, text: string) => `${text} ${one(n) ? "rupia" : "rupie"}`,
    GBP: (n: number, text: string) => `${text} ${one(n) ? "sterlina" : "sterline"}`,
    BRL: (_: number, text: string) => `${text} real`,
    CHF: (n: number, text: string) => `${text} ${one(n) ? "franco" : "franchi"}`,
    CNY: (_: number, text: string) => `${text} yuan`,
    SEK: (n: number, text: string) => `${text} ${one(n) ? "corona" : "corone"}`,
    PLN: (_: number, text: string) => `${text} zloty`,
  },
  currencies: {
    USD: "dollari", CAD: "dollari canadesi", EUR: "euro", JPY: "yen", INR: "rupie", GBP: "sterline", BRL: "real", CHF: "franchi", CNY: "yuan", SEK: "corone", PLN: "zloty",
  },
  moneyWords: ["franchi", "franco", "euro", "sterline", "sterlina", "dollari", "dollaro", "yen", "rupie", "rupia", "reais", "real", "franchi svizzeri", "corone", "corona", "zloty"],
  units: {
    years: (n: number, text: string) => `${text}\u00a0${one(n) ? "anno" : "anni"}`,
    months: (n: number, text: string) => `${text}\u00a0${one(n) ? "mese" : "mesi"}`,
    yearsAndMonths: (years: string, months: string) => `${years} e ${months}`,
    million: (n: number, text: string) => (n ? `${text} ${one(n) ? "milione" : "milioni"}` : text),
    billion: (text: string) => `${text}\u00a0${single(text) ? "miliardo" : "miliardi"}`,
    trillion: (text: string) => `${text}\u00a0mila\u00a0miliardi`,
    crore: (text: string) => `${text}\u00a0crore`,
    lakhCrore: (text: string) => `${text}\u00a0lakh\u00a0crore`,
    short: { thousand: "k", million: " Mln", billion: " Mld", trillion: " mila Mld", lakh: " lakh", crore: " crore", lakhCrore: " lakh crore" },
    squareMetres: (text: string) => `${text} m²`,
    squareFeet: (text: string) => `${text} piedi quadrati`,
    miles: (text: string) => `${text} miglia`,
    kilometres: (text: string) => `${text} km`,
  },
  period: { baseIs: (who: string, base: string) => `Dove lo stipendio è confrontato con i costi, «2019» indica per ${who}: ${base}.`, to: (month: string, year: string) => `a ${month} ${year}`, months: (from: string, to: string, year: string) => `${from}–${to} ${year}`, sameMonths: (now: string, then: string) => `Dove un dato riguarda ${now}, «2019» indica ${then}: un mese nel mezzo non è mai stato rilevato.`, range: (from: string, to: string, year: string) => `da ${from} a ${to} ${year}`, yearTo: (month: string, year: string) => `anno fino a ${month} ${year}`, named: (label: string, kind: "year" | "month" | "months" | "quarters") => kind === "quarters" ? `l’${label}` : kind === "months" ? `il periodo ${label}` : kind === "year" ? `il ${label}` : `${label}`, when: (label: string, kind: "year" | "month" | "months" | "quarters") => kind === "months" ? `nel periodo ${label}` : kind === "quarters" ? `nell’${label}` : kind === "month" ? `${/^a/i.test(label) ? "ad" : "a"} ${label}` : `nel ${label}` },
  setup: {
    ownMoney: "Importi al mese, nella valuta di ogni Paese.",
    pay: (pay: string, from: number) => `Un esempio: ${pay} lordi al mese nel ${from}, tutti spesi per vivere, poi l’aumento medio. Quanto resta: ultimi dati, con la data. Importi al mese, nella valuta di ogni Paese.`,
    rent: (rent: string, pay: string, from: number) => `Il nostro esempio parte uguale in ogni Paese nel ${from}: ${rent} di affitto su ${pay} lordi. Quote di oggi: ultimi dati. Importi al mese, nella valuta di ogni Paese.`,
    buy: (years: string, share: string, from: number) => `Il nostro esempio parte uguale in ogni Paese nel ${from}: casa da ${years} anni di stipendio, nuovo mutuo a 30 anni al ${share}. Importi al mese, nella valuta di ogni Paese.`,
    own: (pay: string, from: number, last: string) => `Scrivi il tuo stipendio. Le cifre in grigio sono un esempio: ${pay} al mese nel ${from} e l’aumento medio fino all’ultimo dato ufficiale, che copre ${last}.`,
  },

  job: {
    estimated: "stima",
    fifteen: "Chi ha 15 anni è contato come persona che non cerca lavoro: l’indagine fa queste domande solo dai 16 anni in su.",
    tabs: { hunting: "Cerco lavoro", openings: "Posti liberi", yourCountry: "Lavoro nel tuo Paese" },
    /** Above the first headline of the home page: what the site answers. */
    opening: (year: string, countries: string) => `Iniziare la vita adulta è più difficile che nel ${year}? ${countries} paesi, dati ufficiali.`,
    rates: {
      jobless_per_1000: { label: "In cerca di lavoro", more: "giovani in cerca di lavoro", line: "erano senza lavoro e ne cercavano uno" },
      jobless_per_1000_25_34: { label: "In cerca di lavoro", more: "persone di 25–34 anni in cerca di lavoro", line: "erano senza lavoro e ne cercavano uno" },
      long_jobless_per_1000: { label: "In cerca da un anno o più", more: "giovani in cerca di lavoro da un anno o più", line: "cercavano lavoro da un anno o più" },
      neet_per_1000: { label: "Né lavoro né studio", more: "giovani che non lavorano e non studiano", line: "non lavoravano, non studiavano e non erano in formazione" },
    },
    rateHeading: (worse: string, total: string, more: string) => `In ${countriesOutOf(worse, total)} ci sono più ${more} che nel 2019`,
    rateLine: (p: { per: string; age: string; line: string; students: boolean }) =>
      `Su ${p.per} persone ${aged(p.age)}, quante ${p.line}: ultimi dati, ciascuno con la sua data, rispetto al 2019.${p.students ? " Studenti inclusi." : ""}`,
    show: "Mostra",
    showOption: (label: string, age: string) => `${label}, ${age} anni`,
    bar: (name: string, was: string, now: string, when: string) => `Barra, ${name}: ${was} nel 2019, ${now} ${when}`,
    why: {
      CHN: "Stima dell’agenzia ONU del lavoro, non un’indagine",
      JPN: "Conta solo persone e posti registrati nei centri per l’impiego pubblici.",
      FRA: "Definisce a modo suo i posti liberi, dice l’ufficio statistico dell’UE.",
    },
    whyNote: (name: string, why: string) => `${name}: ${why}`,
    surveyChanged: (names: string) => `Parte della differenza può dipendere da un nuovo metodo d’indagine: ${names}`,
    surveyChangedHere: (inCountry) => `${capital(inCountry)}, parte della differenza può dipendere da un nuovo metodo d’indagine.`,
    estimate: (total: number) => ({ mine: `Il tuo Paese: una stima, fuori dal conteggio su ${total} Paesi`, group: `Una stima, fuori dal conteggio su ${total} Paesi` }),
    otherWay: (total: number) => ({ mine: `Il tuo Paese: contato in altro modo, fuori dal conteggio su ${total} Paesi`, group: `Contati in altro modo, fuori dal conteggio su ${total} Paesi` }),
    aboutHunting: "Su questo grafico: chi cerca lavoro",
    openingsHeading: (rose: string, total: string, all: boolean) => `In ${all ? `tutti e ${total} i Paesi confrontabili` : `${countriesOutOf(rose, total)} confrontabili`} c’è più concorrenza per ogni posto libero che nel 2019`,
    /** Spain and Portugal: their official vacancy surveys list few open jobs, so many people per job. */
    fewVacancies: "L’indagine ufficiale registra pochi posti liberi",
    openingsLine: (_ten: string) => `Quante persone di qualsiasi età cercavano lavoro per ogni posto libero (le offerte non sono divise per età): ultimi dati con data rispetto al 2019.`,
    aboutOpenings: "Su questo grafico: i posti liberi",

    newSurvey: (p: { country: string; when: string; value: string; per: string; ages: string }) => `${p.country}, nuova indagine: ${p.value} ogni ${p.per}, ${p.ages} anni, ${p.when}. Non confrontabile con il 2019.`,
    noCountHeading: (country: string) => `Non abbiamo un dato confrontabile per ${country}`,
    noCountEstimate: (name: string) => `${capital(withArticle(name))} non ${/^(gli|i) /.test(withArticle(name)) ? "pubblicano" : "pubblica"} un’indagine fatta in questo modo. La stima dell’agenzia ONU del lavoro è in “Cerco lavoro”.`,
    noCountOther: "Gli altri Paesi sono in “Cerco lavoro”.",
    goHunting: "Vai a “Cerco lavoro”",
    aboutCountry: "Su questo grafico: il tuo Paese",
    compareWith: "Confronta il 2019 con",
    howMany: (inCountry: string, when: string) => `Quanti giovani cercavano lavoro ${inCountry} ${when}?`,
    asMany: (inCountry: string, when: string, ages: string) => `${capital(inCountry)}, ${when} le persone ${aged(ages)} in cerca di lavoro erano circa tante quante nel 2019`,
    gap: (p: { inCountry: string; gap: string; up: boolean; when: string | null; ages: string }) =>
      `${capital(p.inCountry)}${p.when === null ? "" : ` ${p.when}`} c’erano ${p.gap}${/milion[ei]$/.test(`${p.gap}`) ? " di" : ""} persone ${p.up ? "in più" : "in meno"} ${aged(p.ages)} in cerca di lavoro rispetto al 2019`,
    countryLine: (when: string) => `Ingresso (15–24) e inizio carriera (25–34): persone senza lavoro che ne cercavano uno, ${when} rispetto al 2019.`,
    aged: (ages: string) => `${ages} anni`,
    ofAged: (now: string, was: string, per: string, ages: string) => `${now} ogni ${per} (${ages} anni) · era ${was} nel 2019`,
    agedNoFigure: (ages: string) => `${ages} anni: nessun dato confrontabile.`,
    bothAges: (ages: string) => `Le due fasce, ${ages}`,
    indiaNote: "L’indagine indiana non copre tutti: i numeri reali sono probabilmente più alti",
    openElsewhere: (inCountry: string) => `I posti liberi ${inCountry} sono contati in altro modo: vedi “Posti liberi”`,
    openMissing: (inCountry: string) => `Nessun dato confrontabile: posti liberi ${inCountry}`,
    aboutYoung: "Su questo grafico: giovani in cerca di lavoro",
    perOpenings: (now: string, was: string, _ten: string) => `${now} ${single(now) ? "persona" : "persone"} in cerca di lavoro per ogni posto libero, ${was} nel 2019`,
    openingsCountryLine: (when: string) => `Persone di ogni età in cerca di lavoro e posti liberi (non divisi per età): ${when} rispetto al 2019.`,
    everyone: "In cerca, ogni età",
    openJobs: "Posti liberi",
    aboutPeopleJobs: "Su questo grafico: persone e posti liberi",
  },

  paid: {
    urbanOnly: "solo aree urbane",
    provisional: "provvisorio",
    provisionalNote: "Il dato sullo stipendio è provvisorio.",
    shownTo: (year: number) => `dati fino al ${year}`,
    tabs: { pay: "Stipendio", inflation: "Prezzi", renting: "Affitto", buying: "Prezzo e mutuo", canIBuy: "Posso permettermela?", myPay: "Scrivi la tua paga" },
    ours: { china: "Aziende statali, estere e per azioni", young: "Lavoratori di 25–34 anni", younger: "Lavoratori di 22–29 anni", all: "Tutte le età, tempo pieno" },
    short: { china: "Aziende statali, estere e per azioni", young: "25–34 anni", younger: "22–29 anni", all: "Tutte le età" },
    afterColon: (who: string) => lowerFirst(who),
    otherYears: "Altri anni",
    amountsIn: (currency: string) => `Importi in ${currency}`,
    keptUpWithPrices: "stipendio al passo coi prezzi",
    payAfterPrices: (up: boolean, size: string) => `stipendio ${moved(!up, size)} al netto dei prezzi`,
    earns: "Stipendio",
    points: (text: string, one: boolean) => `${text}\u00a0${one ? "punto" : "punti"}`,
    pointsLong: (text: string, one: boolean) => `${text}\u00a0${one ? "punto" : "punti"}`,
    pointsNote: "Variazione in punti: punti percentuali",
    /** A second count of other years: another survey, named first. */
    otherSurvey: (who: string) => `Un’altra indagine (${lowerFirst(who)})`,
    shortYears: (text: string, one: boolean) => `${text}\u00a0${one ? "anno" : "anni"}`,
    bar: (name: string, who: string | undefined, result: string) => `Barra, ${name}${who ? `, ${who}` : ""}: ${result}`,
    nothingLeft: "non resta nulla",
    justCovered: (pay) => `${pay} coprivano appena le spese`,
    hourlyIndex: "Il dato sulla paga è un indice ufficiale della paga per ora lavorata, quindi l’esempio mantiene le stesse ore del 2019.",
    left: (sum: string) => leftSum(sum),
    short_: (sum: string) => missingSum(sum),
    group: {
      broke: (next: number, last: number) => `Indagine cambiata nel ${next}: dati fino al ${last}, non contati`,
      yourCountryBroke: (next: number, last: number) => `Il tuo Paese: indagine cambiata nel ${next}, dati fino al ${last}, non contato`,
      priceOnly: "Manca il tasso del 2019: solo il prezzo",
      noRate: "Nessun tasso pubblicato: solo il prezzo",
      yourCountryPriceOnly: "Il tuo Paese: manca il tasso del 2019, solo il prezzo",
      yourCountryNoRate: "Il tuo Paese: nessun tasso pubblicato, solo il prezzo",
      yourCountryPriceOnlyUrban: "Il tuo Paese: manca il tasso del 2019, solo il prezzo nelle aree urbane",
      yourCountryNoRateUrban: "Il tuo Paese: nessun tasso pubblicato, solo il prezzo nelle aree urbane",
      secondSays: "Secondo dato sugli stipendi: circa uguale",
      even: "Circa pari, entro l’1%",
      same: "Circa come nel 2019",
      split: "Due stipendi ufficiali diversi",
      yourCountrySplit: "Il tuo Paese: due stipendi ufficiali diversi",
    },
    whoseNote: (young: string, younger: string) => `Stipendi dei 25–34enni per: ${young}.${younger && ` Dei 22–29enni per: ${younger}.`} Altrove, tutte le età.`,
    pay: {
      heading: (p: { up: string; down: string; unclear: string; total: string; apart: boolean }) =>
        `Gli stipendi battono il costo della vita in ${countriesOutOf(p.up, p.total)}${p.apart ? " confrontabili" : ""}, restano indietro in ${p.down}; ${p.unclear} ${single(p.unclear) ? "caso incerto" : "casi incerti"}`,
      up: "Gli stipendi battono i costi", down: "Gli stipendi restano indietro",
      otherUp: "Altri Paesi: gli stipendi battono i costi", otherDown: "Altri Paesi: gli stipendi restano indietro", otherSame: "Altri Paesi: circa pari, entro l’1%",
      urban: "Solo aree urbane, non contato", yourCountryUrban: "Il tuo Paese: solo aree urbane, quindi non contato",
      left: "Manca ogni mese", right: "Avanza ogni mese",
      costShort: "Costi",
      footTitle: "Stipendi e costo della vita",
    },
    rent: {
      heading: (p: { up: string; down: string; total: string; apart: boolean; year: number; upCount: number; downCount: number }) =>
        p.downCount > p.upCount
          ? `L’affitto pesa meno sullo stipendio che nel ${p.year} in ${countriesOutOf(p.down, p.total)}${p.apart ? " confrontabili" : ""}, di più in ${p.up}`
          : `L’affitto pesa di più sullo stipendio che nel ${p.year} in ${countriesOutOf(p.up, p.total)}${p.apart ? " confrontabili" : ""}, meno in ${p.down}`,
      up: "L’affitto prende una fetta più grande dello stipendio", down: "L’affitto prende una fetta più piccola dello stipendio",
      otherUp: "Altri Paesi: l’affitto prende una fetta più grande", otherDown: "Altri Paesi: l’affitto prende una fetta più piccola", otherSame: "Altri Paesi: circa come nel 2019",
      urban: "Affitti solo di aree urbane, quindi non contati", yourCountryUrban: "Il tuo Paese: affitti solo di aree urbane, quindi non contato",
      costShort: "Affitto",
      footTitle: "Stipendi e affitti",
    },
    buy: {
      heading: (p: { up: string; total: string; apart: boolean; year: number }) => `Un nuovo mutuo prende più stipendio che nel ${p.year} in ${countriesOutOf(p.up, p.total)}${p.apart ? " confrontabili" : ""}`,
      up: "Un nuovo mutuo prende più stipendio", down: "Un nuovo mutuo prende meno stipendio",
      otherUp: "Altri Paesi: un nuovo mutuo prende più stipendio", otherDown: "Altri Paesi: un nuovo mutuo prende meno stipendio", otherSame: "Altri Paesi: circa come nel 2019",
      price: (years: string) => `Prezzo: ${years} anni di stipendio`,
      priceWas: (years: string, year: number) => `Era ${years} nel ${year}`,
      urban: "Non contato: prezzi delle case solo di città", yourCountryUrban: "Il tuo Paese: non contato, prezzi delle case solo di città",
      costShort: "Rata",
      footTitle: "Stipendi e prezzi delle case",
    },
    yearsOfPay: (text: string) => `${text} anni`,
    rentNote: "L’affitto è quello di tutti gli inquilini; i nuovi contratti spesso costano di più",
    noRentFigure: (names: string) => `Nessun dato sugli affitti: ${names}`,
    percentWords: (text: string) => `${text}%`,
  },

  inflation: {
    viewsLabel: "Cosa mostrare",
    views: { costs: "Effetto sulle tue spese", countries: "Cosa conta" },
    next: "Cosa conta l’inflazione",
    start: "Partenza",
    thatYear: " nell’anno",
    up: (size: string) => `su ${art("di", size)}`,
    down: (size: string) => `giù ${art("di", size)}`,
    bar: (when: string, cost: string, base: string, from: number) => `Barra: ${cost} ${when}, contro ${base} nel ${from}`,
    costsHeading: (p: { inCountry: string; base: string; from: number; cost: string; when: string }) =>
      `${capital(p.inCountry)}, ciò che nel ${p.from} costava ${p.base} ${p.when} costava ${p.cost}`,
    countsHeading: (inCountry: string, rentUrbanOnly: boolean, homeStated: boolean) =>
      homeStated
        ? `${capital(inCountry)}, l’inflazione conta ${rentUrbanOnly ? "l’affitto solo nelle aree urbane, e" : "il tuo affitto ma"} non il prezzo di una casa`
        : `${capital(inCountry)}, l’inflazione conta il tuo affitto; non abbiamo trovato nulla di ufficiale sul prezzo di una casa`,
    costsLine: (base: string, from: number, homeStated: boolean) => `La spesa e le bollette di una famiglia tipica, ${base} al mese nel ${from}, ai prezzi di ogni anno successivo.${homeStated ? " L’acquisto di una casa non è incluso." : ""}`,
    countsLine: "L’inflazione è il rincaro di ciò che compra una famiglia tipica. Se compri altre cose, i tuoi costi salgono in modo diverso.",
    fromYear: "Dall’anno",
    toYear: "All’anno",
    heads: { costs: "Le tue spese", counted: "Nel calcolo?", means: "Cosa significa per te" },
    counted: { yes: "Incluso", part: "In parte", no: "Escluso", unknown: "Non indicato" },
    daily: { label: "Cibo, energia, trasporti, uscite", means: "Le bollette e la spesa di tutti i giorni di una famiglia tipica." },
    questions: {
      rent: { label: "Il tuo affitto", yes: "Quanto pagano in media gli inquilini. Un nuovo contratto può costare di più.", part: "Solo aree urbane. Gli affitti nei villaggi non ci sono.", no: "" },
      own: { label: "Vivere in una casa tua", yes: "Calcolato come l’affitto che la casa renderebbe, non come rate del mutuo.", part: "Solo aree urbane, come l’affitto che la casa renderebbe.", no: "Quello che ti costa non muove questo dato." },
      health: { label: "Assicurazione sanitaria", yes: "", part: "", no: "" },
      loan: { label: "Interessi sul mutuo", yes: "Quando salgono i tassi dei mutui, sale anche questo dato.", part: "", no: "Quando salgono i tassi dei mutui, questo dato non lo mostra." },
      buy: { label: "Il prezzo di una casa", yes: "", part: "", no: "I prezzi delle case possono impennarsi senza muovere questo dato." },
    },
    ownerCosts: "Calcolato al costo reale: interessi sul mutuo, tasse e riparazioni.",
    ownAustria: "Una parte dei costi dei proprietari è inclusa. L’affitto che la casa renderebbe no.",
    ownIreland: "Calcolato tramite gli interessi sui mutui.",
    ownChina: "C’è una voce di costo, ma non abbiamo trovato pagine che spieghino come si calcola.",
    notStated: "Non abbiamo trovato pagine ufficiali che dicano né sì né no.",
    everywhere: "Imposte sul reddito e risparmi sono esclusi ovunque",
    alsoLeaves: (country: string, who: string) => `${capital(country)} ${/^(gli|i) /.test(country) ? "lasciano" : "lascia"} fuori anche: ${lowerFirst(who)}`,
    people: { "Rural areas": "Persone nelle zone rurali", "People who live alone": "Persone che vivono da sole", "Housing in villages": "Case nei villaggi" },
    footCosts: "Costo della vita",
    footCounts: "Cosa conta l’inflazione",
  },

  myPay: {
    heading: "Il tuo stipendio ha tenuto il passo col costo della vita?",
    compareTitle: "Il tuo stipendio e il costo della vita",
    compareScope: (pay: string, from: number) => `Scrivi il tuo stipendio · Grigio: il nostro esempio, da ${pay} al mese nel ${from}`,
    splitNote: "Grigio: i due dati ufficiali sugli stipendi sono diversi",
    field: (period: string, currency: string) => `Stipendio lordo al mese ${period}\u00a0(${currency})`,
    fieldNow: (currency: string) => `Stipendio lordo al mese oggi\u00a0(${currency})`,
    slide: (when: string) => `Scorri per cambiare il tuo stipendio ${when}`,
    compare: (period: string) => `Confronta ${period}\u00a0con`,
    wrong: (like: string) => `Scrivi un importo intero sopra 0, tipo ${like}`,
    example: (text: string) => `Esempio: ${text}`,
    justAbout: (sum: string, spare: boolean) => `più o meno sì, con ${sum} al mese ${spare ? "in più" : "in meno"}`,
    exactly: "sì, esattamente",
    spare: (sum: string) => `sì, con ${sum} d’avanzo al mese`,
    missing: (sum: string) => `no, ${missingSum(sum)} al mese`,
    twoAnswers: (example: boolean) => `${example ? "Esempio: due" : "Due"} dati ufficiali sugli stipendi, due risposte`,
    inOtherYears: (bought: string) => `in altri anni, ${bought}`,
    paidWho: (sum: string, cost: string, who: string) => `Stipendio *${sum}*, costi *${cost}*: ${lowerFirst(who)}`,
    neededBoth: (then: string, from: number) => `Costi: ciò che nel ${from} si pagava con ${then} al mese, ai prezzi di ogni risposta.`,
    typeBoth: (year: number) => `Scrivi anche il tuo stipendio del ${year}`,
    check: "Controlla l’importo evidenziato",
    needed: (then: string, from: number, needed: string, when: string) => `Ciò che nel ${from} si pagava con ${then} al mese ${when} costava *${needed}* al mese.`,
    steepInflationEven: (pct: string) => `I prezzi sono saliti ${art("di", pct)}: anche tenere il passo non lascia quasi nessun guadagno reale — ogni aumento minore resta indietro.`,
    steepInflationBehind: (pct: string) => `I prezzi sono saliti ${art("di", pct)} e questo stipendio è rimasto indietro.`,
    reached: (now: string) => `Con l’aumento medio, lo stipendio è arrivato a *${now}*.`,
    earned: (now: string) => `Guadagnavi *${now}*.`,
    finding: (p) => {
      const { pay, second } = p;
      const who = p.whose === "pay" ? "lo stipendio" : p.whose === "example" ? "lo stipendio d’esempio" : "il tuo stipendio";
      const after = (x: { down: boolean; size: string }, before: boolean) => (x.down === before ? art("di", x.size) : `è ${moved(x.down, x.size)}`);
      if (pay && second?.costs) {
        const other = pay.down === second.down && p.costsDown === second.costs.down
          ? `${second.size} e ${second.costs.size}` : `stipendio ${moved(second.down, second.size)}, costo ${moved(second.costs.down, second.costs.size)}`;
        return `${capital(p.inCountry)} stipendio ${moved(pay.down, pay.size)} e costo ${moved(p.costsDown, p.costs)} (altro conteggio: ${other}), dal ${p.from}`;
      }
      let said = "";
      if (pay) {
        if (p.otherYears) said = ` e lo stipendio (${p.otherYears}) è ${moved(pay.down, pay.size)}`;
        else if (!second) said = ` e ${who} ${pay.flat ? "non è cambiato" : p.whose === "yours" ? `è ${moved(pay.down, pay.size)}` : after(pay, p.costsDown)}`;
        else if (second.equal) said = ` e lo stipendio ${after(pay, p.costsDown)}, ${p.apart ? "secondo entrambi i conteggi, in date diverse" : "secondo entrambi i conteggi ufficiali"}`;
        else said = ` e lo stipendio ${after(pay, p.costsDown)} o ${after(second, pay.down)}, secondo due conteggi ufficiali`;
      }
      return `${capital(p.inCountry)} il costo della vita è ${moved(p.costsDown, p.costs)}${said}, dal ${p.from}`;
    },
    since: (from: number) => `Variazione dal ${from}, in percentuale.`,
    colours: (p: { more: boolean; less: boolean; split: boolean; same: boolean; whose: "example" | "pay" | "yours" }) => {
      const who = p.whose === "pay" ? "dello stipendio" : p.whose === "example" ? "dello stipendio d’esempio" : "del tuo stipendio";
      return [
        `In nero ${p.whose === "pay" ? "lo stipendio" : p.whose === "example" ? "lo stipendio d’esempio" : "il tuo stipendio"}`,
        [...(p.more ? [`In arancione ciò che è salito più ${who}`] : []), ...(p.less ? [p.more ? "in blu ciò che è salito meno" : `In blu ciò che è salito meno ${who}`] : [])].join(", "),
        p.split && p.same ? `In grigio: ${EITHER}` : p.split ? "In grigio: due conteggi ufficiali sugli stipendi in disaccordo" : p.same ? "In grigio: circa uguale" : "",
      ].filter(Boolean).join(". ");
    },
    bars: {
      /** The second count of this name is a raise before prices here, so it is named by whom it counts. */
      afterPrices: "Paga al netto dei prezzi, tutte le età", allAges: "Stipendio: tutte le età",
      pay: (who: string) => `Stipendio: ${who}`,
      example: "Stipendio d’esempio", average: "Stipendio medio", yours: "Il tuo stipendio",
      costs: "Costo della vita", rent: "Solo affitto", rentUrban: "Affitto, solo aree urbane", homes: "Prezzo delle case", homesUrban: "Prezzi case, solo aree urbane",
      payment: "Rata di un nuovo mutuo", paymentUrban: "Rata, solo aree urbane",
    },
    costsThen: (change: string) => `costo della vita allora ${change}`,
    noNewer: (year: number) => `Nessun dato più recente del ${year}`,
    fell: (size: string) => `giù ${art("di", size)}`,
    up: (size: string) => `su ${art("di", size)}`,
    bar: (label: string, change: string) => `Barra, ${label}: ${change}`,
    footAverage: (who: string) => `Stipendio medio: ${lowerFirst(who)}`,
    footYours: "Il tuo stipendio è quello che hai scritto, lordo",
    footTitle: "Il mio stipendio",
  },

  buy: {
    heading: "Puoi comprare questa casa?",
    home: { eur_per_sqm: "un appartamento di 75 m²", jpy_per_sqm: "un appartamento di 60 m²", chf_per_sqm: "un appartamento di 75 m²", inr_per_sqft_carpet: "un appartamento di 600 piedi quadrati", usd_typical_home: "una casa tipica", gbp_first_home: "una tipica prima casa", eur_first_home: "una prima casa tipica", eur_average_home: "una casa media", own_typed: "una casa", pln_per_sqm: "un appartamento di 75 m²", cad_median_home: "una casa tipica", sek_typical_home: "un appartamento tipico" },
    soldHome: "un’abitazione di 75 m²",
    costsAbout: (home: string, city: string, price: string, period: string) => `Per ${home} ${at(city)} servono circa ${price} (${period}).`,
    aroundAbout: (home: string, city: string, price: string, period: string) => `Per ${home} ${at(city)} e dintorni servono circa ${price} (${period}).`,
    appraisedSay: (home: string, city: string, price: string, period: string) => `I periti hanno valutato ${home} ${at(city)} circa ${price} (${period}).`,
    lendersSay: (home: string, city: string, price: string, period: string) => `Chi concede mutui ha valutato ${home} ${at(city)}, misurato dentro le pareti, circa ${price} (${period}).`,
    ownersSay: (city: string, price: string, period: string) => `I proprietari di ${city} e dintorni stimano il valore di una casa tipica in circa ${price} (${period}).`,
    homeOf: (price: string, city: string, size: string | null) => `Una casa da ${price} ${at(city)}${size ? `, circa ${size}` : ""}.`,
    homeIn: (city: string) => `Una casa ${at(city)}.`,
    greyBoth: (whose: string) => `In grigio, un esempio: ${whose}, e un anno di stipendio netto risparmiato.`,
    greySavings: "La cifra dei risparmi in grigio è un esempio: un anno di stipendio netto.",
    greyPay: (whose: string) => `Lo stipendio in grigio è un esempio: ${whose}.`,
    whoseCity: (p: { city: string; year: string; usa: boolean }) => `lo stipendio mediano a tempo pieno di chi vive ${p.usa ? "nell’area di" : "a"} ${p.city}, tutte le età (${p.year})`,
    whoseNation: (p: { where: string; from: string | null; to: string; year: string }) => `stipendio tipico a tempo pieno ${p.where}, ${p.from ? `dai ${p.from} ai ${p.to} anni` : `fino a ${p.to} anni`} (${p.year})`,
    whoseNationAnyHours: (p: { where: string; from: string; to: string; year: string }) => `stipendio medio ${p.where}, dai ${p.from} ai ${p.to} anni, part-time e lavoro per parte dell’anno compresi (${p.year})`,
    whoseNationAll: (p: { where: string; year: string }) => `stipendio medio a tempo pieno ${p.where}, tutte le età (${p.year})`,
    whoseIndia: (year: string) => `stipendio da dipendente in una grande città, tutte le età, media delle città (${year})`,
    whoseAll: (p: { where: string; year: string }) => `stipendio medio a tempo pieno ${p.where}, tutte le età (${p.year})`,
    payStart: "Stipendio di esempio",
    startCity: (city: string, year: string) => `${city}, tutte le età, ${year}`,
    startYoung: (p: { nation: string; ages: string; year: string }) => `${p.nation}, ${p.ages} anni, ${p.year}`,
    shortNation: { GBR: "Regno Unito", USA: "USA" },
    noPriceYet: (city: string) => `Non abbiamo un prezzo ufficiale ${perPlace(city)}: scrivilo tu.`,
    pendingPrices: (_source: string, city: string) => `Prezzi ufficiali della città non ancora autorizzati · Scrivi un prezzo ${perPlace(city)}`,
    pendingDetail: (source: string) => `I prezzi ufficiali per città (${source}) attendono il permesso scritto prima della pubblicazione.`,
    typeHere: "Scrivi un prezzo",
    typePrice: "Scrivi il prezzo della casa",
    typeRate: "Scrivi il tasso del tuo mutuo",
    ownRate: "Tasso del mutuo all’anno",
    noRate: (country: string) => `Qui non possiamo mostrare un tasso medio ufficiale dei nuovi mutui ${perPlace(country)}: scrivi il tasso che ti offre la tua banca.`,
    reach: (most: string, city: string) => `Oggi questo stipendio e questi risparmi permettono una casa fino a circa ${most} ${at(city)}.`,
    reachNone: "Nessuna casa è ancora possibile: anticipo e spese devono venire dai risparmi.",
    clearPrice: "Cancella",
    noCity: (country: { name: string; object: string }, city: string) => `Nessun prezzo cittadino per ${country.object} · Ecco ${city}`,
    cityCoverage: (priced: string, total: string) => `Prezzi per città in ${priced} Paesi su ${total}`,
    seeHomePrices: (total: string) => `Vedi i ${total}`,
    country: "Paese",
    city: "Città",
    field: {
      price: "Prezzo della casa", pay: "Stipendio lordo al mese", savings: "Risparmi", monthly: "Risparmi ogni mese", rent: "Il tuo affitto al mese",
      second: "Stipendio lordo mensile di una seconda persona", debts: "Rate di altri prestiti ogni mese", net: "Stipendio netto al mese", running: "Spese per la casa ogni mese",
    },
    isYear: (month: string) => `È lo stipendio annuo? = ${month} al mese`,
    payBasis: { label: "Il tuo stipendio è", gross: "Lordo", net: "Netto" },
    beforeTaxIs: (money: string) => `≈ ${money} lordi al mese`,
    homeSize: {
      ownerHomes: (rooms: string | null, bedrooms: string, year: string) => `Le case abitate dai proprietari qui hanno di solito ${rooms ? `${rooms} stanze (cucina compresa) e ` : ""}${bedrooms} camere da letto · ${year}`,
      certifiedHomes: (size: string, place: string, year: string, flats: string | null) => `Tutte le case con attestato energetico a ${place} misurano in media ${size}${flats ? ` (appartamenti: ${flats})` : ""}, non solo quelle di chi compra la prima casa · ${year}`,
      soldMean: (size: string, year: string) => `Le abitazioni vendute qui nel ${year} misuravano in media ${size}; il prezzo è per un’abitazione di quella misura`,
      soldMedian: (size: string, rooms: string | null, year: string) => `Metà degli appartamenti venduti qui nel ${year} misurava meno di ${size}${rooms ? `, di solito con ${rooms} vani esclusa la cucina` : ""}; il prezzo è per ${size}`,
      ownerHomesEngland: (size: string, year: string) => `Le case abitate dai proprietari in Inghilterra misurano in media ${size}, tutti i proprietari; nessun dato ufficiale per chi compra la prima casa · ${year}`,
      allHomes: (size: string, place: string, year: string) => `Una casa tipica a ${place} misura ${size}, contando tutte le case, non solo quelle vendute · ${year}`,
      flats: (rooms: string, place: string, year: string) => `Un appartamento tipico a ${place} ha ${rooms} stanze e una cucina · ${year}`,
      noneExample: (size: string) => `Non abbiamo trovato una misura ufficiale delle case vendute qui; usiamo ${size} come esempio`,
      none: "Non abbiamo trovato una misura ufficiale delle case vendute qui",
    },
    writeLike: (like: string) => `Scrivi la cifra intera, tipo ${like}`,
    rateLike: (like: string) => `Scrivi un tasso annuo sotto il 30%, come ${like}`,
    more: "Cambia risparmio mensile, secondo reddito, debiti o mutuo",
    rate: "Tasso del mutuo",
    rateNow: (rate: string) => `Tasso del mutuo *${rate}* l’anno`,
    startFrom: "Parti da",
    average: (period: string) => `Media ${/^da /.test(period) ? "" : /^\d/.test(period) ? "del " : "di "}${period}`,
    mark: (label: string, rate: string) => `${label}: ${rate}`,
    backTo: (label: string, rate: string) => `Torna a: ${label}, ${rate}`,
    loanYears: "Anni per ripagare il mutuo",
    yearsOption: (n: number, text: string) => `${text} ${one(n) ? "anno" : "anni"}`,
    repayShare: "Quota di mutuo ripagata il primo anno",
    studentLoan: "Prestito studentesco",
    noStudentLoan: "Nessuno",
    planOption: (name: string, rate: string, over: string) => `${name}: ${rate} dello stipendio oltre ${over} all’anno`,
    planNote: "Si toglie dal tuo stipendio, non da quello di una seconda persona.",
    checkFigure: "Controlla la cifra evidenziata.",
    targetHome: (home: string, city: string) => `${capital(home.replace("appartamento", "appartamento tipico"))} ${at(city)}`,
    ticketVerdict: { better: "Alla tua portata", worse: "Fuori portata", same: "Al limite" },
    customHome: (city: string) => `La casa scelta ${at(city)}`,
    resetPrice: "Usa prezzo tipico",
    adjust: (label: string) => `Regola ${lowerFirst(label)}`,
    share: "Condividi risultato",
    shared: "Salvato",
    flipsBlue: (city: string, price: string) => `Alla portata ${at(city)} (${price})`,
    loanFitsCity: (city: string, price: string) => `Mutuo sostenibile ${at(city)} (${price})`,
    trendSplit: {
      easierNational: (city: string) => `A livello nazionale pesa meno dal 2019; ${at(city)} resta fuori portata.`,
      harderNational: (city: string) => `A livello nazionale è salita dal 2019; ${at(city)} rientra nei limiti.`,
    },
    loanLabel: { none: "Mutuo", gbp: "Mutuo necessario", usd: "Rata, tasse e assicurazione al mese", other: "Rata al mese" },
    noLoan: "Nessun mutuo",
    savingsCover: "bastano i tuoi risparmi",
    swissTest: (counted: string, limit: string) => `la banca prova un tasso più alto, ${counted} al mese; di solito si ferma a ${limit}`,
    canTest: (counted: string, limit: string) => `la banca prova un tasso più alto, ${counted} al mese; di solito si ferma a ${limit}`,
    stopAt: (limit: string) => `le banche di solito accettano una rata fino a ${limit} al mese`,
    stopAtLoan: (limit: string) => `le banche di solito prestano fino a ${limit}`,
    cashNeeded: "Soldi da avere subito",
    cashStill: "Soldi che ti mancano",
    youHave: (p: { savings: string; need: string | null; wait: string | null }) =>
      `hai ${p.savings}${p.need ? `, ne servono ${p.need} per anticipo, tasse e spese` : ""}${p.wait ? `; ancora ${p.wait} di attesa` : ""}`,
    shortMonth: "Mancano ogni mese",
    leftMonth: "Restano per vivere, al mese",
    costWords: { loan: "rata", tax: "tasse", insurance: "assicurazione", upkeep: "manutenzione", debts: "altri prestiti" },
    afterCosts: (p: { short: boolean; list: string; uk: boolean }) =>
      `${p.short ? "lo stipendio netto non copre" : "dopo"} ${p.list}${p.uk ? ", esclusa la council tax (imposta locale)" : ", una volta comprata"}`,
    afterStudentLoan: (plan: string) => `; il prestito studentesco (${plan}) esce prima dallo stipendio`,
    stampIn: (costs: string, estimate: boolean) => `; compresi ${costs} di imposta di bollo e registrazione dello stato${estimate ? ", una stima" : ""}`,
    lookAt: "Cosa guardare",
    views: { rent: "Mutuo o affitto?", time: "Nel tempo", near: "Città meno care" },
    verdict: {
      tooBig: (p: { example: boolean; salaried: boolean; short: string | null }) => {
        const pay = p.example ? (p.salaried ? "uno stipendio medio da dipendente" : "uno stipendio medio") : "questo stipendio";
        if (!p.short) return `No. Il mutuo è troppo alto per ${pay}.`;
        return p.example ? `No. Il mutuo è troppo alto per ${pay}, e ${missingSum(p.short)} da avere subito.` : `No. Il mutuo è troppo alto per questo stipendio, e ti ${missingSum(p.short)} da avere subito.`;
      },
      noLoanNoUpkeep: (p: { example: boolean; salaried: boolean }) => `Sì, senza mutuo, ma ${p.example ? (p.salaried ? "uno stipendio medio da dipendente" : "uno stipendio medio") : "questo stipendio"} non copre la manutenzione.`,
      noLoan: (example: boolean) => (example ? "Sì. Bastano i risparmi di un anno, senza mutuo." : "Sì. Bastano i tuoi risparmi, senza mutuo."),
      tooDear: (example: boolean) => `No. Costerebbe al mese più ${example ? "di uno stipendio netto medio" : "di quanto ti entra netto"}.`,
      stretch: (p: { example: boolean; salaried: boolean; short: string | null }) => {
        const pay = p.salaried ? "uno stipendio medio da dipendente" : "uno stipendio medio";
        if (p.example) return p.short ? `Al limite con ${pay}, anche dopo aver messo da parte quello che manca: ${p.short}.` : `Si può con ${pay} e un anno di risparmi, ma al limite.`;
        return p.short ? `Al limite, anche quando avrai messo da parte quello che manca: ${p.short}.` : "Si può, ma al limite.";
      },
      notYet: (p: { example: boolean; salaried: boolean; short: string }) =>
        p.example ? `Non ancora. ${p.salaried ? "Uno stipendio medio da dipendente" : "Uno stipendio medio"} basta, ma ${missingSum(p.short)} da avere subito.` : `Non ancora. Ti ${missingSum(p.short)} da avere subito.`,
      yes: (p: { example: boolean; salaried: boolean }) => (p.example ? `Sì, con ${p.salaried ? "uno stipendio medio da dipendente" : "uno stipendio medio"} e un anno di risparmi.` : "Sì, con questo stipendio e questi risparmi."),
    },
    typeRent: "Scrivi un affitto per confrontarlo con l’acquisto",
    averageRent: (own: string, rent: string) => `Comprare questa casa costa ${own} al mese; una casa con due camere si affitta a ${rent}`,
    /** The Dutch and Irish rent: a city's average, the same whatever the price. */
    cityAverageRent: (own: string, rent: string, city: string, renters: boolean) =>
      renters ? `Comprare questa casa costa ${own} al mese; le famiglie in affitto ${at(city)} pagano ${rent} al mese (il valore mediano)` : `Comprare questa casa costa ${own} al mese; un nuovo contratto d’affitto ${at(city)} costa in media ${rent} al mese`,
    sameRent: "Affittare costa al mese quanto comprare",
    rentDiff: (diff: string, less: boolean) => `Affittare costa ${diff} al mese ${less ? "in meno" : "in più"} che comprare`,
    rentLine: (p) => {
      const costs = p.usa ? `${p.loan ? "rata, " : ""}tasse, assicurazione e manutenzione, senza utenze,` : p.loan ? "rata e manutenzione" : "solo manutenzione, perché non c’è mutuo,";
      const against = {
        yours: "il tuo affitto",
        average: `l’affitto medio di una casa con due camere (${p.period})`,
        asking_same_size: "l’affitto medio richiesto per un appartamento della stessa misura",
        three_bed_bills: "l’affitto mediano che pagano oggi gli inquilini, utenze incluse, per una casa con tre camere da letto",
        three_rooms: "l’affitto di 3 locali",
        renters_pay: "quanto pagano le famiglie in affitto in città, il valore centrale dopo i sussidi per l’affitto",
        new_tenancies: "l’affitto medio dei nuovi contratti",
        all_leases: `l’affitto mediano dichiarato al fisco per contratti nuovi ed esistenti (${p.period})`,
        new_leases: `l’affitto mediano al m² sui nuovi contratti (${p.period})`,
        two_bed_cma: `l’affitto medio di un appartamento con due camere nell’area metropolitana (${p.period})`,
        net_stock: `l’affitto netto medio di tutto il patrimonio, incluse case popolari e cooperative (${p.period})`,
      }[p.against];
      return `Costo al mese ${at(p.city)}, in ${p.currency}: ${costs} contro ${against}${p.scaled ? ", in proporzione al tuo prezzo" : ""}.`;
    },
    noRent: (city: string) => `Non abbiamo trovato un dato ufficiale sugli affitti ${perPlace(city)}.`,
    noRentWhy: { SWE: "L’ufficio di statistica svedese pubblica gli affitti solo al metro quadro e i suoi prezzi delle case non indicano la superficie: scrivi l’affitto che pagheresti." },
    buyRow: "Compri",
    rentRow: "Affitti",
    buyKey: (loan: boolean) => (loan ? "Comprare: mutuo e spese" : "Comprare: spese"),
    rentKey: "Affittare: l’affitto",
    differentHomes: "La prima casa è spesso più grande di una con due camere. Scrivi l’affitto di una casa come questa per vedere cosa conviene nel tempo.",
    otherHomes: "Questo affitto è quello che pagano in generale gli inquilini della città, non l’affitto di una casa come questa. Scrivi l’affitto di una casa come questa per vedere cosa conviene nel tempo.",
    rateSaid: {
      yours: (rate: string) => `Tasso del mutuo: ${rate} all’anno, il tuo valore.`,
      usa: (rate: string, period: string) => `Tasso del mutuo: ${rate} all’anno, media USA dei nuovi mutui convenzionali per l’acquisto, ${period}, per tutte le città USA.`,
      gbr: (rate: string, period: string) => `Tasso del mutuo: ${rate} all’anno, media britannica a tasso fisso per 5 anni con questo anticipo, ${period}.`,
      national: (rate: string, period: string) => `Tasso del mutuo: ${rate} all’anno, media nazionale dei nuovi mutui casa, ${period}.`,
    },
    earnLabel: "Se affitti, i risparmi vanno in",
    earnName: { fund: "Fondo azionario", provident: "Fondo previdenziale", account: "Conto di risparmio" },
    earnSaid: (p: { name: string; rate: string; from: string; period: string }) => `${p.name}: ${p.rate} all’anno prima delle tasse, ${p.from} (${p.period}).`,
    earnFromOwn: { fund: "il deposito vincolato nuovo medio", account: "il deposito vincolato nuovo medio" },
    earnFrom: {
      DEU: { fund: "l’esempio del Ministero delle Finanze per i fondi", account: "la media dei nuovi depositi vincolati" },
      GBR: { fund: "l’ipotesi media dell’autorità per i conti esentasse", account: "la media dei vincoli a un anno" },
      USA: { fund: "la previsione per le azioni USA su 10 anni", account: "la media dei depositi a 12 mesi" },
      CHE: { fund: "la stima del fisco per le quote di fondi", account: "la media dei depositi a due anni" },
      IND: { fund: "il tasso dell’Employees’ Provident Fund: soprattutto obbligazioni, non azioni", account: "la media dei nuovi depositi vincolati" },
      ESP: { fund: "la media su 10 anni dei fondi azionari europei al netto delle spese", account: "la media dei nuovi depositi vincolati" },
      PRT: { fund: "la media su 10 anni dei fondi azionari europei al netto delle spese", account: "la media dei nuovi depositi vincolati" },
      CAN: { fund: "la guida di lungo periodo dei consulenti finanziari canadesi per le azioni", account: "la media dei depositi garantiti a un anno" },
      AUT: { fund: "la media su 10 anni dei fondi azionari europei al netto delle spese", account: "la media dei nuovi depositi vincolati" },
      POL: { fund: "la media su 10 anni dei fondi azionari europei al netto delle spese", account: "la media dei nuovi depositi vincolati fino a 1 anno" },
      SWE: { fund: "lo standard svedese di previsione pensionistica per le azioni globali", account: "la media dei nuovi depositi vincolati fino a 1 anno" },
    },
    wins: (p: { counting: boolean; rise: string; years: number | null; yearsText: string; horizon: string }) => {
      const start = p.counting ? "Contando le spese d’acquisto e quanto potrebbero rendere i tuoi risparmi, se" : "Se";
      const end = p.years === null ? `affittare e risparmiare la differenza conviene ancora dopo ${p.horizon} anni.` : `comprare conviene più che affittare e risparmiare la differenza dopo ${p.years === 1 ? "un anno" : `${p.yearsText} anni`}.`;
      return `${start} prezzi e affitti salgono ${art("di", p.rise)} l’anno, ${end}`;
    },
    fromDayOne: "È tua dal primo giorno",
    noLoanLine: "I tuoi risparmi pagano tutto il prezzo: non c’è mutuo da ripagare.",
    timeHeading: (p: { sure: boolean; share: string | null; fromStart: boolean; years: number; yearsText: string }) => {
      const lead = p.sure ? "" : "Se ottieni questo mutuo: ";
      if (p.share !== null) {
        const share = art("il", p.share);
        return `${lead}${p.sure ? capital(share) : share} della casa è tuo ${p.fromStart ? "dal primo giorno" : "dopo 15 anni"}; il resto può restare mutuo`;
      }
      return `${lead}${p.sure ? "Tutta" : "tutta"} tua dopo ${p.yearsText} ${one(p.years) ? "anno" : "anni"}`;
    },
    timeLine: (rate: string) => `La tua quota del prezzo della casa, anno per anno, se il prezzo e il tasso ${art("di", rate)} restano uguali.`,
    riseIf: (p: { rate: string; years: number; yearsText: string; payment: string; more: string; first: string }) =>
      `${p.years ? `Se il tasso sale ${art("a", p.rate)} dopo ${p.yearsText} ${one(p.years) ? "anno" : "anni"}` : `Se il tasso sale ${art("a", p.rate)}`}, il mutuo costerebbe *${p.payment} al mese, ${p.more} in più* rispetto a ${p.first} iniziali.`,
    riseLeft: (sum: string) => `${single(sum) ? "Ti resterebbe" : "Ti resterebbero"} ${sum} per vivere, con lo stipendio di oggi.`,
    riseShort: (sum: string) => `${single(sum) ? "Ti mancherebbe" : "Ti mancherebbero"} ${sum} al mese, con lo stipendio di oggi.`,
    riseNothing: (p: { usa: boolean; rate: string }) =>
      p.usa ? "Se in futuro i tassi salgono, per te non cambia nulla: qui il mutuo tipico mantiene lo stesso tasso per tutti i 30 anni." : `Se il tasso sale ${art("a", p.rate)}, per te non cambia nulla: questo mutuo si estingue prima che il suo tasso possa cambiare.`,
    yearReadout: (year: string, share: string, owed: string) => `Anno ${year}: *${share} tuo*, ${owed} da pagare`,
    shareChart: (today: string, last: string, span: string) => `La tua quota della casa, anno per anno: ${today} oggi, ${last} dopo ${span} anni`,
    stillOwed: "Da pagare",
    yours: "Tuo",
    today: "Oggi",
    spanYears: (text: string) => `${text} anni`,
    yearsAfter: "Anni dall’acquisto",
    yearValue: (year: string, share: string) => `${year} ${single(year) ? "anno" : "anni"}: ${share} tuo`,
    noCheaper: "Nessuna città meno cara in lista è alla portata di questo stipendio",
    cheaperStill: (city: string) => `${city} costa ancora meno, e sarebbe un sì anche lì`,
    averageCould: (city: string) => `Con uno stipendio medio e un anno di risparmi oggi si può comprare ${at(city)}`,
    youCould: (city: string) => `Oggi potresti comprare ${at(city)}`,
    payCovers: (p: { example: boolean; here: string; there: string }) => `${p.example ? "Lo stipendio medio" : "Il tuo stipendio"} regge già il mutuo ${at(p.here)}; ${p.there} costa meno`,
    nearest: (p: { example: boolean; city: string }) => `${p.city} è la città più vicina dove ${p.example ? "uno stipendio medio" : "il tuo stipendio"} potrebbe reggere il mutuo, una volta messo da parte l’anticipo`,
    checkedYours: (cities: string, n: number) => `Abbiamo controllato quanto costerebbe una casa come la tua in ${n === 1 ? "un’altra" : `altre ${cities}`} città.`,
    checked: (home: string, cities: string, n: number) => `Abbiamo controllato il prezzo di ${home} in ${n === 1 ? "un’altra" : `altre ${cities}`} città.`,
    /** On the share ticket, where the pay or savings are the example's. */
    ticket: { pay: "Stipendio d’esempio", savings: "Risparmi d’esempio", yearSaved: "un anno di stipendio netto" },
    nearYours: (p: { currency: string; dated: boolean; city: string }) =>
      `Il tuo prezzo, e quanto costerebbe altrove una casa simile: in proporzione al prezzo tipico di ogni città${p.dated ? " nell’anno indicato" : ""}, in ${p.currency}. Distanza in linea d’aria da ${p.city}.`,
    nearTypical: (p: { by: "owners" | "lenders" | "appraised" | null; home: string; whole: boolean; currency: string; dated: boolean; city: string }) =>
      `${p.by === "owners" ? "Valore di una casa tipica secondo i proprietari, città e dintorni" : p.by === "lenders" ? `Valutazione di ${p.home} da parte di chi concede mutui` : p.by === "appraised" ? `Valore stimato da periti di ${p.home}` : `${p.whole || /\b(tipic[oa]|media)\b/i.test(p.home) ? "Prezzo" : "Prezzo tipico"} di ${p.home}`}, in ${p.currency}${p.dated ? ", nell’anno indicato" : ""}. Distanza in linea d’aria da ${p.city}.`,
    footNote: "Limite della banca, netto e manutenzione: stime, non un’offerta",
    footTitle: "Come si calcola",

    loanTitle: "Il mutuo",
    testTitle: "L’esame della banca",
    test: {
      DEU: () => "La rata del mutuo è fatta degli interessi più la quota restituita.",
      GBR: () => "Le banche britanniche guardano quanto è grande il mutuo rispetto allo stipendio annuo. Oltre 4,5 volte lo stipendio è considerato alto; alcune lo concedono.",
      USA: (city: string) => `La rata di un mutuo a 30 anni, più imposta sulla casa e assicurazione di ${city}. La banca non conta la manutenzione.`,
      CHE: (_: string, rate: string) => `Le banche svizzere non guardano il tasso di oggi. Calcolano ${art("il", rate)} di interessi, o il tuo se è più alto, più manutenzione e rimborso di parte del mutuo.`,
      IND: () => "La rata del mutuo.",
      ESP: () => "La rata rispetto al netto, secondo la linea guida prudenziale della banca centrale.",
      PRT: () => "La rata rispetto al netto, secondo il limite 2026 della banca centrale.",
      CAN: (_, rate, n) => `Le banche canadesi provano la rata con ${n.points} punti percentuali sopra il tuo tasso, o almeno ${art("il", rate)}.`,
      AUT: () => "La rata rispetto al netto, secondo il riferimento 2025 del regolatore.",
      POL: (_, __, n) => `La rata rispetto al netto, provata su al massimo ${n.years} anni secondo la guida del regolatore.`,
      SWE: (_, __, n) => `Gli interessi più ${art("il", n.repay)} del mutuo rimborsato ogni anno, il minimo di legge per un mutuo alto.`,
      IRL: () => "Le banche irlandesi confrontano il prestito con il tuo stipendio annuo lordo: chi compra la prima casa di solito può chiedere fino a 4 volte lo stipendio.",
      own: () => "La rata del mutuo, rimborsato in rate mensili uguali.",
    },
    timesLimit: (times: string, afterDebts: boolean, limit: string) => `Il limite usuale è ${times} volte lo stipendio annuo${afterDebts ? " dopo gli altri prestiti" : ""}: ${limit}.`,
    beforeTax: "stipendio lordo",
    takeHome: "stipendio netto",
    comfortable: (share: string, most: string, pay: string) => `Fino ${art("a", share)} dello ${pay} si sta tranquilli, fino ${art("a", most)} si è al limite.`,
    mostStop: (share: string, pay: string) => `La maggior parte delle banche si ferma ${art("a", share)} dello ${pay}.`,
    allDebtsMost: (share: string) => `Con tutti gli altri debiti, al massimo ${art("il", share)}.`,
    limitAll: (p: { limit: string; share: string; pay: string; debts: string }) => `Il tuo limite è ${p.limit} al mese: ${art("il", p.share)} dello ${p.pay} per tutti i debiti, meno ${p.debts} di altri prestiti.`,
    limitShare: (p: { limit: string; share: string; pay: string; lessDebts: boolean }) => `Il tuo limite è ${p.limit} al mese: ${art("il", p.share)} dello ${p.pay}${p.lessDebts ? ", meno gli altri prestiti" : ""}.`,
    debtsOff: (debts: string, first: boolean) => `Gli altri prestiti, ${debts} al mese, ${first ? "vengono prima tolti dallo stipendio" : "occupano parte del limite"}.`,
    nothingToLive: "Il mutuo sta nel limite, ma non resterebbe nulla per vivere.",
    needsPay: (p: { comfortable: boolean; own: boolean; need: string; second: string | null }) =>
      `${p.comfortable ? "Per stare tranquilli, per" : "Per"} questa casa ${p.own ? "il tuo stipendio deve essere" : "serve uno stipendio"} di circa *${p.need} al mese* lordi${p.second ? `, oltre al secondo stipendio di ${p.second}` : ""}.`,
    loanAt: (p: { loan: string; rate: string; years: string | null; yours: boolean }) => `Mutuo: ${p.loan} ${art("a", p.rate)}${p.years ? ` per ${p.years} anni` : ""}.${p.yours ? " Tasso scelto da te." : ""}`,
    cashTitle: "I soldi da avere subito",
    cashFromSavings: (loan: boolean) => (loan ? "Di rado le banche prestano l’anticipo o le spese d’acquisto: vengono entrambi dai tuoi risparmi." : "I tuoi risparmi pagano prezzo e spese."),
    priceAndFees: (costs: string) => `Il prezzo più ${costs} di tasse e spese.`,
    depositAndFees: (deposit: string, costs: string) => `Un anticipo di ${deposit} più ${costs} di tasse e spese.`,
    allSavings: "Usiamo tutti i tuoi risparmi, così chiedi meno in prestito. Tieni qualcosa per riparazioni e imprevisti.",
    waitFor: (p: { example: boolean; monthly: string; wait: string; stillBig: boolean }) =>
      `Mettendo da parte ${p.example ? "per esempio " : ""}${p.monthly} al mese, ci arrivi in *${p.wait}*, se il prezzo resta uguale.${p.stillBig ? " Il mutuo sarebbe comunque troppo alto." : ""}`,
    saySaving: "Scrivi quanto risparmi ogni mese per vedere quanto ci vuole.",
    walesDeposit: "Il Galles non ha sconti fiscali per la prima casa. Si può dare un anticipo del 5%, ma a un tasso più alto.",
    ukDeposit: "Le tasse sono quelle per chi compra la prima casa. Si può dare un anticipo del 5%, ma a un tasso più alto.",
    usDeposit: "Esistono anticipi più bassi, con costi in più.",
    swissCash: (sum: string) => `Almeno ${sum} devono venire da soldi fuori dalla cassa pensione del lavoro.`,
    liveTitle: "Cosa resta per vivere",
    liveBands: (period: string) => `calcolato con gli scaglioni fiscali ${period}`,
    liveOecd: (period: string) => `stimato dalle regole fiscali (${period})`,
    liveBut: { IND: ", prima dei versamenti al fondo previdenziale", CHE: ", prima dei contributi alla cassa pensione del lavoro", GBR: ", prima dei contributi per la pensione. Le città scozzesi usano l’imposta della Scozia", USA: ", prima dell’assicurazione sanitaria. Sono contate le imposte dello stato e della città", DEU: "", ESP: ". Si applicano gli scaglioni regionali; Bilbao usa la tabella di Bizkaia", PRT: ". Aliquota standard per adulti; agevolazioni giovani e crediti su ricevute esclusi", CAN: ". Imposte federali e provinciali e contributi inclusi", AUT: ". È incluso il contributo abitativo di Vienna", POL: ". Aliquota standard per adulti (oltre 26 anni); esenzione under 26 esclusa", SWE: ". Si applica l’aliquota media comunale e regionale" },
    liveOn: (how: string, but: string) => `Per cibo, riscaldamento, trasporti e tutto il resto. Lo stipendio netto è di una persona single senza figli, ${how}${but}.`,
    secondTaxed: "Il secondo stipendio è tassato a parte.",
    costIs: (usa: boolean) => `Il costo della casa è ${usa ? "imposta sulla casa, assicurazione e manutenzione" : "solo la manutenzione, 1% del prezzo l’anno"}: una stima, se non scrivi il tuo.`,
    withDeposit: "Il calcolo suppone l’anticipo già messo da parte per intero.",
    addsTitle: "Come tornano i conti",
    sum: {
      price: "Prezzo della casa", fees: "+ Tasse e spese", savings: "− I tuoi risparmi", toSave: "− Ancora da risparmiare", loan: "= Mutuo", left: "= Risparmi avanzati, niente mutuo",
      takeHome: "Stipendio netto al mese", payment: "− Rata del mutuo", costsUsa: "− Imposta, assicurazione, manutenzione", upkeep: "− Manutenzione della casa", debts: "− Altri prestiti",
      leftUk: "= Resta, esclusa l’imposta locale", leftMonth: "= Resta ogni mese",
    },
    mostTitle: "Il massimo che puoi pagare",
    mostNoPay: (most: string, city: string) => `Senza stipendio nessuna banca presta. Con i soli risparmi compri ${at(city)} una casa fino a circa *${most}*.`,
    mostStretch: (most: string, stretch: string, city: string) => `${capital(at(city))} oggi fino a circa *${most}* si sta tranquilli e fino a circa *${stretch}* si è al limite.`,
    mostLimited: (most: string, city: string, byPay: boolean) => `Il massimo che puoi pagare ${at(city)} oggi è circa *${most}*: il limite viene ${byPay ? "dal tuo stipendio" : "dai tuoi risparmi"}.`,
    saveFirst: "Prima metti da parte l’anticipo.",
    mustCover: "I tuoi risparmi devono coprire tutto: prezzo, tasse e spese.",
    covers: (cash: string, pay: string) => `I tuoi risparmi coprono anticipo e spese per una casa fino a ${cash}. Il tuo stipendio regge il mutuo per una fino a ${pay}, una volta risparmiato l’anticipo. Oggi conta la cifra più bassa.`,
    guide: "È un’indicazione, non un’offerta di mutuo. Ogni banca decide da sé.",
    rateTitle: "Il tasso del mutuo",
    rateAverage: (from: string) => `È quanto la banca ti fa pagare ogni anno sui soldi che devi. La media si riferisce a ${from}.`,
    rateFrom: {
      IND: (period: string) => `${period}, per i nuovi mutui casa delle banche commerciali`,
      GBR: (period: string) => `${period}, per mutui a tasso fisso per 5 anni. Con un anticipo più piccolo si paga di più, quindi cambia con i tuoi risparmi finché non lo imposti tu`,
      other: (period: string, product: string) => `${period}, ${product}`,
    },
    rateGermany: "Un anticipo più grande spesso lo abbassa. Il cursore non segue i tuoi risparmi: impostalo tu. Con un tasso più basso, qui il mutuo si estingue più lentamente, perché restituisci il 2% l’anno più gli interessi risparmiati.",
    depositRate: (deposit: string, rate: string) => `Anticipo ${art("di", deposit)}: ${rate}`,
    rateUsa: "Questa media riguarda i nuovi mutui ordinari per comprare casa (senza assicurazione pubblica). Esce ogni trimestre, quindi ha qualche mese. Il tuo tasso può essere diverso.",
    rateSwiss: (test: string) => `Le banche ti mettono alla prova intorno ${art("a", test)}. Sotto quella soglia, muovere il cursore cambia quanto paghi, non la loro risposta. La media è calcolata sui tassi pubblicati dalle banche; il tasso che concordi può essere più basso.`,
    rateIndia: "Quasi tutti i mutui in India hanno un tasso variabile, che può cambiare dopo l’acquisto. La tua banca può chiedere più o meno di questa media, che esclude le società di finanziamento immobiliare.",
    rateNote: {
      BRA: "La media del Brasile non conta l’adeguamento all’inflazione o al tasso di riferimento che quasi tutti i mutui aggiungono al debito: il costo vero è più alto.",
      CHN: "Il dato della Cina è la media dei nuovi mutui alle persone nell’ultimo mese di ogni trimestre.",
    },
    scoreTitle: (germany: boolean) => (germany ? "Il punteggio di credito (SCHUFA) conta?" : "Il punteggio di credito conta?"),
    schufa: "Le banche possono controllarlo prima di fare credito. Il punteggio SCHUFA va da 100 a 999:",
    schufaBands: {
      top: { label: "776 o più", means: "Eccellente: le migliori possibilità di avere un mutuo." },
      good: { label: "Da 709 a 775", means: "Buono: buone possibilità di avere un mutuo." },
      fair: { label: "Da 642 a 708", means: "Accettabile: ancora buone possibilità di avere un mutuo." },
      low: { label: "Sotto 642", means: "Sufficiente: un mutuo può essere più difficile da ottenere." },
      debts: { label: "Debiti non pagati registrati", means: "Nessun punteggio finché non sono saldati." },
    },
    schufaBand: (label: string, means: string) => `${label}: ${means}`,
    swissScore: "No. Le banche svizzere non usano punteggi per chi compra casa. Chiedono un estratto del registro delle esecuzioni (i debiti non pagati), di meno di sei mesi. Con un debito aperto lì, il mutuo è improbabile.",
    scoreOther: "Spesso sì: le banche guardano il tuo punteggio e con uno basso possono chiedere di più. Non abbiamo un dato ufficiale sul tasso per ogni punteggio, quindi non ne mostriamo.",
    cheaperTitle: "Città meno care",
    cheaperText: (city: string) => `Se scrivi un prezzo, per ogni altra città lo vedi adattato in base al suo prezzo tipico rispetto a quello di ${city}. È la stima di una casa simile, non il prezzo di una in vendita.`,
    rentOrBuyTitle: "Affittare o comprare",
    rentOrBuy: "Due persone hanno gli stessi soldi e spendono uguale ogni mese. Una compra. L’altra affitta e risparmia il resto. Cerchiamo il primo anno in cui chi compra, dopo aver venduto, ha di più.",
    assume: (rise: string, earn: string, sell: string) => `Ipotizziamo che prezzi e affitti salgano ${art("di", rise)} l’anno, che i risparmi rendano ${art("il", earn)} e che vendere costi ${art("il", sell)}. Sono stime.`,
    flat: (years: number | null, text: string) => `Se invece i prezzi delle case restano fermi: ${years === null ? "resta avanti chi affitta" : `chi compra è avanti dopo ${text} ${one(years) ? "anno" : "anni"}`}.`,
    cityRent: {
      NLD: "L’affitto della città: quanto pagano al mese le famiglie in affitto, il valore centrale dopo i sussidi. La maggior parte vive in case popolari; un nuovo affitto privato di solito costa di più.",
      FRA: "L’affitto della città: l’affitto al m² degli appartamenti in offerta, spese incluse (mappa degli affitti 2025).",
      IRL: "L’affitto della città: l’affitto mensile medio dei nuovi contratti registrati presso il Residential Tenancies Board.",
      DEU: "L’affitto della città: la media al m² richiesta per le case in offerta, esclusi riscaldamento e altre spese.",
      GBR: "L’affitto della città: media di una casa con due camere. La prima casa è spesso più grande.",
      USA: "L’affitto della città: l’affitto mediano, utenze incluse, che oggi pagano gli inquilini per una casa con tre camere da letto.",
      CHE: "L’affitto della città: tipico per chi ha affittato di recente.",
      ESP: "L’affitto della città: quello mediano dichiarato al fisco per contratti nuovi ed esistenti di appartamenti (tutti insieme, non solo i nuovi).",
      PRT: "L’affitto della città: quello mediano al m² sui nuovi contratti degli ultimi 12 mesi.",
      CAN: "L’affitto della città: quello medio di un appartamento con due camere nell’area metropolitana (Ottawa include Gatineau).",
      AUT: "L’affitto della città: quello netto medio al m² di tutti gli affitti a Vienna, incluse case comunali e cooperative (spese escluse). Non ci sono affitti ufficiali separati per Graz e Linz. Chi affitta oggi sul mercato libero di solito paga di più.",
    },
    sourcesTitle: "Ogni cifra, con fonte e data",
    row: {
      price: (city: string) => `Prezzo delle case ${at(city)}`,
      rent: (city: string) => `Affitto ${at(city)}`,
      size: (city: string) => `Misura della casa dietro il prezzo ${at(city)}`,
      rooms: (n: string) => `${n} locali`,
      bedrooms: (n: string) => `${n} camere da letto`,
      flats: (size: string) => `appartamenti ${size}`,
      rate: "Tasso del mutuo",
      lendersValue: (city: string) => `Valutazione di chi concede mutui ${at(city)}, dentro le pareti`,
      ownersValue: (city: string) => `Valore delle case ${at(city)} e dintorni, stimato dai proprietari`,
      appraisedValue: (city: string) => `Valore periziato della casa ${at(city)}`,
      pay: (who: string) => `Stipendio tipico: ${who}`,
      cityPay: (city: string) => `Stipendio mediano a tempo pieno a ${city}, tutte le età`,
      studentLoan: (plan: string) => `Rimborso del prestito studentesco (${plan})`,
      above: (rate: string, over: string) => `${rate} dello stipendio oltre ${over} all’anno`,
      stamp_duty: "Imposta di bollo dello stato",
      registration: "Tassa di registrazione dello stato",
      byPrice: (rates: string) => `${rates}, secondo il prezzo`,
      earns: (name: string) => `${name}, rendimento annuo`,
      takeHome: "Stipendio netto",
      fromBands: "Dagli scaglioni fiscali",
      between: "Tra livelli di stipendio calcolati con le regole fiscali",
      buyerTax: "Tasse d’acquisto, prima casa",
      buyerTaxWales: "Tasse d’acquisto (il Galles non ha sconti per la prima casa)",
      propertyTax: (city: string) => `Imposta sulla casa ${at(city)}`,
      ofValue: (share: string) => `${art("il", share)} del valore della casa l’anno`,
      insurance: (city: string) => `Assicurazione sulla casa ${at(city)}`,
      buyTax: (city: string) => `Tasse d’acquisto ${at(city)}`,
      perSquareMetre: (price: string) => `${price} al m²`,
      perSquareFoot: (price: string) => `${price} al piede quadrato`,
      threeRooms: (rent: string) => `${rent} al mese per 3 locali`,
      aMonth: (sum: string) => `${sum} al mese`,
      aYear: (sum: string) => `${sum} l’anno`,
      none: "Nessuno",
      times: (n: string) => `${n} volte`,
    },
    rulesFor: { PRT: { buying_fees: "Spese di atto e iscrizione al registro immobiliare" }, SWE: { buying_fees: "Tasse di trasferimento e di pegno della cooperativa edilizia" }, CAN: { buying_fees: "Avvocato, assicurazione sul titolo e spese di chiusura" } },
    rules: {
      buying_cost_share: "Imposte e spese d’acquisto, sul prezzo", starter_price_limit: "Chi ha meno di 35 anni non paga l’imposta di trasferimento sulla prima casa fino a",
      max_payment_share_net: "Quota massima dello stipendio netto per il mutuo", max_payment_share_gross: "Quota massima dello stipendio lordo per la casa",
      max_debt_share_gross: "Quota massima dello stipendio lordo per casa e tutti i debiti", max_loan_income_multiple: "Mutuo massimo, in anni di stipendio lordo",
      deposit_share: "Anticipo, sul prezzo", loan_years: "Durata del mutuo", fix_years: "Anni a tasso fisso", initial_repayment_share: "Quota di mutuo restituita il primo anno",
      test_rate: "Tasso a cui la banca ti mette alla prova", upkeep_share: "Manutenzione annua, sul prezzo", buying_fees: "Spese legali, senza perizia né commissioni bancarie", notary_registry_share: "Notaio e registro immobiliare, sul prezzo",
      agent_share: "Agenzia, sul prezzo", closing_cost_share: "Spese d’acquisto, sul prezzo", stamp_duty_registration_share: "Imposta di bollo e registro, sul prezzo",
      max_loan_share_upto_30l: "Mutuo massimo fino a 30 lakh di rupie, sul prezzo", max_loan_share_30l_75l: "Mutuo massimo da 30 a 75 lakh di rupie, sul prezzo", max_loan_share_over_75l: "Mutuo massimo oltre 75 lakh di rupie, sul prezzo",
      price_rent_growth: "Aumento annuo di prezzi e affitti", savings_return: "Rendimento annuo dei risparmi", selling_cost_share: "Costo per vendere, sul prezzo",
      stamp_duty_share: "Imposta di bollo sull’acquisto, sul prezzo", registry_share: "Diritti di registro immobiliare, sul prezzo",
      mortgage_lien_share: "Tassa di iscrizione ipotecaria, sul mutuo", notary_share: "Spese notarili e contratto, sul prezzo",
     
      max_loan_years_upto_35: "Durata massima del mutuo (fino a 35 anni)", max_loan_years_over_35: "Durata massima del mutuo (oltre 35 anni)",
    },
    undated: "senza data sulla pagina ufficiale",
    dateNote: "La data accanto a una regola della banca è quella del nostro ultimo controllo. Testo e fonte di ogni regola sono in “Regole delle banche e spese d’acquisto”, in fondo a questa pagina.",
    kindsTitle: "Cosa vogliono dire Ufficiale e Stima",
    kind: { official: "Ufficiale", market: "Mercato", estimate: "Stima" },
    kinds: (uk: boolean) =>
      `*Ufficiale*: un ente pubblico o una banca centrale. *Stima*: un’ipotesi o un dato calcolato da noi. Restano fuori: ${uk ? "council tax (imposta locale), spese di servizio" : "spese condominiali"}, trasloco e bollette dell’energia.`,
  },
  longView: {
    switchLabel: "Confronta con",
    parents: (year: number) => `Quando hanno iniziato i tuoi genitori (${year})`,
    sinceLower: (year: number) => `dal ${year}`,
    cardLine: "di stipendio medio di tutti i dipendenti per una casa",
    scopeLine: "Prezzo della casa rispetto allo stipendio medio di tutti i dipendenti, non solo dei giovani. Tassi dei mutui e affitti non inclusi.",
    allWorkers: "Stipendio medio, tutti i dipendenti",
    noFigureCard: (from: number, year: number, noPay: boolean) => `Nessun dato del ${from}: i prezzi ufficiali iniziano nel ${year}${noPay ? ", e non c’è una serie ufficiale dello stipendio medio" : ""}`,
    noFigureNone: (from: number, hasHomes: boolean) => `Nessun dato del ${from}: ${hasHomes ? "non c’è una serie ufficiale dello stipendio medio" : "non c’è una serie ufficiale dei prezzi delle case"}`,
    backTo: (year: number) => `Torna al ${year}`,
    exampleNote: (n: string, year: number) => `Facciamo partire ogni paese da una casa da ${n} anni di stipendio nel ${year}, per confrontare i paesi in modo equo.`,
    fact: (title: string, inCountry: string, value: string, was: string, from: number) => `${title}: ${inCountry} una casa costa ${value} di stipendio medio (${was} nel ${from}).`,
    factYear: (inCountry: string, year: number, value: string) => `Nel ${year}, ${inCountry} una casa costava ${value} di stipendio medio.`,
    since: (year) => `Dal ${year}`,
    title: (more, total, year) => `Dal ${year} una casa costa più anni di stipendio in ${more} paesi su ${total}`,
    scope: (n, from) => `Prezzo della casa in anni di stipendio medio, tutti i dipendenti · Casa d’esempio ovunque: ${n} anni di stipendio nel ${from}`,
    fromTo: (start, now) => `${start} → ${now} anni`,
    more: (year) => `Una casa costa più anni di stipendio che nel ${year}`,
    less: (year) => `Una casa costa meno anni di stipendio che nel ${year}`,
    same: (year) => `Più o meno come nel ${year}, entro l’1%`,
    later: (year) => `Nessun dato dal ${year}: una serie ufficiale inizia più tardi`,
    noFigure: "Nessun dato",
    homesFrom: (year) => `I prezzi delle case iniziano nel ${year}`,
    payNone: "nessuna serie ufficiale dello stipendio medio",
    homesNone: "nessuna serie dei prezzi delle case",
    sources: "Banca dei regolamenti internazionali, Organizzazione per la cooperazione e lo sviluppo economico (OCSE)",
    whose: (from) =>
      `Qui lo stipendio è la retribuzione annua media di tutti i dipendenti a tempo pieno, di ogni età, dell’Organizzazione per la cooperazione e lo sviluppo economico (OCSE): nessuna serie ufficiale degli stipendi dei giovani risale al ${from}. I prezzi sono quelli degli immobili residenziali della Banca dei regolamenti internazionali. Entrambi in valuta locale ai prezzi di ogni anno; gli anni di stipendio sono un nostro calcolo dai due.`,
  },
  split: {
    label: "Comprare da soli o in due",
    solo: "Da solo",
    two: "In due",
    line: "In due: partner o coinquilino guadagna e risparmia quanto te (o lo stipendio della seconda persona in «Cambia risparmio mensile»). Mutuo, anticipo e costi si dividono a metà.",
    kicker: "Per voi due insieme",
    each: (payment, cash) => `A testa: ${payment} al mese per mutuo e manutenzione, e ${cash} dei contanti necessari.`,
    eachNoLoan: (cash, upkeep) => `A testa: ${cash} dei contanti necessari e ${upkeep} al mese di manutenzione.`,
  },
  move: {
    instead: (name) => `Ecco il controllo per ${name}; tocca un Paese per cambiare.`,
    view: "Trasferirsi?",
    pay: "Stipendio mensile lordo, uguale nelle due città",
    from: "Da",
    to: "A",
    heading: (there, more) => `A ${there} ti restano ${more} in più al mese`,
    same: (a, b) => `A ${a} e a ${b} ti resta più o meno lo stesso ogni mese`,
    line: (p) => `Quanto resta al mese: stipendio netto meno ${p.rent}, con lo stesso stipendio di ${p.pay} lordi al mese${p.split ? ", affitto diviso a metà" : ""}.`,
    key: "Resta dopo tasse e affitto",
    parts: (net, rent) => `Netto ${net} · affitto ${rent}`,
    left: (v) => `restano ${v}`,
    short: (v) => `mancano ${v}`,
    rent: {
      GBR: "l’affitto medio di una casa con due camere da letto",
      USA: "l’affitto mediano, bollette incluse, pagato dagli inquilini per tre camere da letto",
      CHE: "l’affitto medio di un appartamento di 3 locali",
      ESP: "l’affitto mediano dichiarato al fisco",
      CAN: "l’affitto medio di un appartamento con due camere da letto",
      IRL: "l’affitto medio dei nuovi contratti",
    },
    taxSame: (where) => `Le tasse non cambiano da una città all’altra ${where}; cambia solo l’affitto.`,
    taxRegion: "Le tasse seguono lo stato, la provincia, il cantone o la regione di ogni città, calcolate dalle leggi fiscali: una stima.",
    missing: (list) => `Nessun affitto ufficiale per ${list}, quindi esclusi.`,
    none: (where, why) =>
      ({
        perSqm: `Nessun confronto ${where}: gli affitti ufficiali delle città sono al metro quadro e bisognerebbe ipotizzare una superficie.`,
        benefit: `Nessun confronto ${where}: l’affitto ufficiale per città è quanto pagano tutte le famiglie in affitto dopo i sussidi, non l’affitto di una casa in cui potresti trasferirti.`,
        none: `Nessun confronto ${where}: non abbiamo trovato un affitto mensile ufficiale per le sue città.`,
        one: `Nessun confronto ${where}: solo una città ha un affitto mensile ufficiale.`,
      })[why],
  },
  link: {
    shared: (reach) => `Qualcuno ha condiviso con te questo calcolo: questa casa ${reach ? "era" : "non era"} alla sua portata. Scrivi il tuo stipendio e i tuoi risparmi.`,
    ticket: (host) => `Prova la tua città: ${host}`,
    text: (city, verdict) => `${city}: ${verdict} Prova la tua città:`,
  },
};

export const itPages: PagesDictionary = {
  meta: {
    job: { title: "Trovare lavoro · Starting Out Atlas", description: (n: string) => `Per i giovani è più difficile trovare lavoro che nel 2019? ${n} Paesi, ognuno a confronto con il suo 2019.` },
    paid: { title: "Lo stipendio · Starting Out Atlas", description: (n: string) => `Dal 2019 gli stipendi hanno tenuto il passo con costo della vita, affitti e prezzi delle case? ${n} Paesi, ognuno a confronto con il suo 2019, in soldi.` },
    home: { title: "Avere una casa · Starting Out Atlas", description: (countries: string) => `Un giovane può ancora permettersi una casa? Prezzi e mutui rispetto allo stipendio dal 2019, e da quando hanno iniziato i tuoi genitori, in ${countries} paesi.` },
    credits: { title: "Crediti e licenza · Starting Out Atlas", description: "Da chi vengono i dati, a quali condizioni, e come puoi usare questo sito." },
    notFound: { title: "Pagina non trovata · Starting Out Atlas", description: "A questo indirizzo non c’è nessuna pagina." },
    imageAlt: "Starting Out Atlas: iniziare la vita adulta è più difficile che nel 2019?",
  },
  notFound: { heading: "Pagina non trovata", text: "A questo indirizzo non c’è nessuna pagina: scegli Trovare lavoro o Lo stipendio qui sopra." },
  footer: {
    line: "Statistiche ufficiali, ogni Paese a confronto con il suo 2019.",
    updated: (date: string) => `Dati aggiornati: ${date}.`,
    sources: "Basato su dati pubblicati da agenzia ONU del lavoro, Banca mondiale, OCSE, Eurostat, Banca dei regolamenti internazionali, uffici nazionali di statistica e altri enti pubblici. Ogni grafico indica i suoi.",
    licence: "© 2026 Gaurav Hada. Gratis per studiare e per altri usi non commerciali, citando l’autore; per l’uso commerciale serve prima un permesso scritto.",
    credits: "Crediti e licenza",
    codeLicence: "Licenza del codice",
    contentLicence: "Licenza dei contenuti",
    follow: "Segui gli aggiornamenti:",
  },
  method: "Metodo completo e tutte le fonti",
  /** The countries tested and left out, folded under the method. */
  missing: {
    title: "Paesi e dati mancanti",
    intro: "Altri otto Paesi sono stati esaminati il 25 dicembre 2026 e lasciati fuori. «Manca» vuol dire che le nostre prove quel giorno non l’hanno trovato, non che il Paese non pubblichi nulla; una nuova pubblicazione può cambiare le cose.",
    country: "Paese",
    what: "Cosa manca",
    know: "Conosci questi dati?",
    rows: {
      DNK: "Un dato del 2025 confrontabile con il 2019 (nel 2025 è cambiato il modo di contare); un conteggio ufficiale dei posti liberi. Inoltre i suoi due dati ufficiali sulle paghe non concordano.",
      BEL: "Un dato del 2025 della seconda fonte ufficiale sulle paghe. Con i dati che ci sono, le due fonti danno risposte opposte.",
      FIN: "Un conteggio affidabile delle persone di 15–24 anni che cercano lavoro da un anno o più, per il 2019 e per l’ultimo anno.",
      CZE: "Un dato del 2022, un anno che manca in una delle sue raccolte di dati. Inoltre i suoi due dati ufficiali sulle paghe non concordano.",
      NOR: "Un conteggio delle persone di 15–24 anni che cercano lavoro da un anno o più che sia pubblicato e non oscurato.",
      KOR: "Un conteggio delle persone di 15–24 anni che cercano lavoro da un anno o più che sia pubblicato e non oscurato; un conteggio dell’agenzia ONU del lavoro (OIL) delle persone di 15–24 anni che non lavorano e non studiano.",
      NZL: "Un dato del 2025 sulle persone di 15–24 anni che cercano lavoro da un anno o più.",
      AUS: "Un indice ufficiale annuale degli affitti che arrivi al 2025: non ne è emerso nessuno per le vie provate.",
    },
  },
  jobNotes: {
    dates: { label: "Date", text: "Ogni dato è l’ultimo ufficiale e porta la sua data. I dati mensili e trimestrali sono la media degli ultimi quattro trimestri, così ogni stagione conta una volta. Alcuni Paesi si fermano prima: il loro dato è annuale, o l’indagine è cambiata." },
    who: (per: string) => ({ label: `Chi sono i ${per}`, text: `Tutte le persone di quell’età, studenti compresi. Ogni fascia d’età ha i suoi ${per}, quindi le due cifre non si possono sommare; le persone sì.` }),
    news: { label: "Perché le notizie dicono di più", text: "Le notizie di solito danno il tasso di disoccupazione: su chi lavora o cerca, quanti cercano. Noi contiamo su tutte le persone di quell’età. Molti studenti non fanno né l’una né l’altra cosa, quindi il nostro dato è più basso, pur venendo dalle stesse indagini." },
    looking: { label: "In cerca di lavoro", text: "Senza lavoro, pronti a iniziare e con una ricerca fatta nelle ultime quattro settimane. Chi fa anche solo un’ora di lavoro pagato a settimana conta come occupato. Il titolo conta i Paesi con un’indagine fatta allo stesso modo. Stati Uniti e Canada includono anche chi è sospeso temporaneamente dal lavoro. Stati Uniti e Regno Unito fanno domande dai 16 anni." },
    care: (names: string) => ({ label: "Confronta con cautela", text: `Paesi che hanno cambiato l’indagine dopo il 2019: ${lowerFirst(names)}. Parte della differenza può venire da lì. L’ufficio di statistica britannico avverte che i suoi dati dal 2023 sono meno affidabili.` }),
    openJobs: { label: "Posti liberi", text: "La media di quattro trimestri, o dell’anno solare, dall’indagine di ogni Paese tra i datori di lavoro. Chi cerca può avere qualsiasi età, da 15 o 16 anni in su. L’agenzia per il lavoro tedesca conta più persone per ogni posto libero, perché conta tutti gli iscritti, non solo chi ha cercato nelle ultime quattro settimane. Spagna e Portogallo registrano molti meno posti liberi dei Paesi vicini, e la Svezia ha cambiato l’indagine tra i datori di lavoro nel 2024: leggi questi tre dati con cautela." },
    china: { label: "Cina", text: "La Cina non pubblica un’indagine fatta in questo modo. Il dato mostrato è una stima dell’agenzia ONU del lavoro, che avverte di non usare stime così per confrontare i Paesi: per questo resta fuori dal conteggio. Il dato della Cina riguarda solo le aree urbane." },
    neet: { label: "Né lavoro né studio", text: "Senza lavoro e fuori da scuola, università o formazione, che stiano cercando lavoro o no." },
    india: { label: "India", text: "La sua indagine copre meno persone di quante ci vivono, quindi i numeri reali sono probabilmente più alti. I dati su 1.000 persone non cambiano." },
  },
  paidNotes: {
    dates: { label: "Date", text: "Ogni dato è l’ultimo ufficiale e porta la sua data. I dati mensili e trimestrali sono la media degli ultimi quattro trimestri, così ogni stagione conta una volta. Alcuni Paesi si fermano prima: il loro dato è annuale, o l’indagine è cambiata." },
    example: (p: { pay: string; rent: string; home: string; share: string }) => ({ label: "La persona d’esempio", text: `La stessa persona in ogni scheda: ${p.pay} lordi al mese nel 2019, tutti necessari per vivere, ${p.rent} d’affitto, in mente una casa da ${p.home}, o un nuovo mutuo che prendeva ${art("il", p.share)} dello stipendio. Sono cifre tonde inventate da noi, non medie, nella valuta di ogni Paese e mai convertite. Le variazioni applicate sono quelle ufficiali, e gli aumenti sono quelli medi. “La compro?” parte invece dallo stipendio tipico di ogni Paese, perché le case vere hanno prezzi veri.` }),
    pay: { label: "Stipendio", text: "Stipendio medio lordo, di tutte le età o, in alcuni Paesi, dei 25–34enni; l’indagine indiana non dice se è lordo. Ogni Paese è confrontato con il suo 2019, nella sua valuta." },
    twoPay: { label: "Due dati sugli stipendi", text: "Gli uffici di statistica contano gli stipendi in più modi, quindi controlliamo il nostro dato con un secondo dato ufficiale. Un Paese ha una sola risposta solo se i due concordano; altrimenti li mostriamo entrambi. Nella scheda Stipendio, un Paese risulta avanti o indietro solo se entrambi mettono gli stipendi a più dell’1% dai costi. Lo stipendio a tempo pieno divide tutta la massa salariale del Paese per i posti a tempo pieno." },
    chinaIndia: { label: "Cina e India", text: "I due dati sugli stipendi della Cina e il dato sugli affitti dell’India riguardano solo le aree urbane, quindi non entrano nei titoli. Il secondo dato indiano sugli stipendi va dal 2017–18 al 2023–24, quindi Stipendio mostra quanto meno compra, non un importo dal 2019. I prezzi delle case per Brasile, Cina e India riguardano solo le città. L’India ha cambiato la sua indagine sugli stipendi a gennaio 2025, quindi i suoi dati su stipendi, affitti e case si fermano al 2024." },
    living: { label: "Costo della vita", text: "L’indice dei prezzi al consumo di ogni Paese: quello che compra una famiglia tipica, da cibo ed energia ad affitto, vestiti, telefono, trasporti e uscite. I media chiamano il suo aumento “inflazione”. Comprare casa non c’è, quindi i prezzi delle case hanno un grafico a parte. Alcuni uffici contano i costi di chi possiede casa come l’affitto che la casa renderebbe; Canada, Irlanda e Svezia contano gli interessi sul mutuo; altri lasciano fuori questi costi." },
    counts: { label: "Cosa conta l’inflazione", text: "Imposte sul reddito e risparmi sono esclusi ovunque, perché il dato copre solo ciò che le famiglie comprano per usarlo; Italia e India lo dicono per la spesa in generale, senza nominarli. Non abbiamo trovato una pagina ufficiale attuale sugli interessi del mutuo per Cina, Italia e Spagna, sull’acquisto di casa per il Portogallo, né sull’assicurazione sanitaria per Cina, Svezia e Regno Unito, quindi lì la pagina dice “non indicato”. Le frasi di Cina e Germania sull’acquisto di casa o sugli interessi vengono da documenti più vecchi degli uffici." },
    imf: (p: { good: string; countries: string; notes: string }) => ({ label: "Il controllo del Fondo monetario", text: `Il Fondo monetario internazionale dà un voto da A a D ai dati sui prezzi che riceve da ogni Paese. Voto A (adeguati per il suo lavoro): ${p.good} ${single(p.good) ? "Paese" : "Paesi"} di questo sito. Voto B (qualche lacuna, ma nel complesso adeguati): ${p.countries}. ${p.notes}` }),
    imfNote: (country: string, note: string) => `${country}: ${note}`,
    rent: { label: "Affitto", text: "La media di quanto pagano tutti gli inquilini, con contratti vecchi e nuovi insieme, quindi si muove più lentamente dell’affitto chiesto per una casa libera. Un nuovo contratto spesso costa di più." },
    homeYears: (share: string) => ({ label: "Comprare: il mutuo e il prezzo", text: `Le cifre sul mutuo usano la rata mensile di un nuovo mutuo a 30 anni, al tasso medio di quell’anno; nel 2019 era ${art("il", share)} dello stipendio lordo. Per un anno successivo moltiplichiamo quella quota per l’aumento dei prezzi delle case e per quanto è cambiata con il tasso la rata dello stesso prestito, poi dividiamo per l’aumento dello stipendio. Supponiamo che l’anticipo sia la stessa quota del prezzo nei due anni, quindi si annulla. Gli anni di stipendio confrontano il prezzo con un anno intero di stipendio lordo: l’ostacolo per mettere da parte l’anticipo.` }),
    same: { label: "Circa uguale", text: "Nei grafici su affitto e case: cambiato di circa l’1% o meno. Lì le piccole barre mostrano la direzione esatta." },
    canIBuy: (pending: boolean) => ({
      label: "La compro?",
      text: `Il mutuo è il prezzo più tasse e spese, meno i tuoi risparmi, una volta messo da parte l’anticipo. Si suppone che prezzo e tasso restino uguali mentre risparmi. Lo stipendio netto è di una persona single senza figli: calcolato con gli scaglioni fiscali nel Regno Unito e in India, e ricavato da livelli di stipendio calcolati con le regole fiscali in Germania, negli Stati Uniti, in Svizzera, in Spagna, in Portogallo, in Canada, in Austria, in Polonia e in Svezia. Le tasse d’acquisto in Inghilterra e Scozia sono quelle per la prima casa; in Galles non c’è sconto. Lo stipendio scozzese è tassato con gli scaglioni scozzesi. Un prestito studentesco britannico è tolto solo se ne scegli uno. In Svizzera il mutuo deve scendere a due terzi del prezzo entro 15 anni; il resto può restare. Imposta sulla casa e assicurazione negli Stati Uniti sono quanto pagavano di solito i proprietari di ogni area cittadina nel 2025. Negli Stati Uniti il prezzo delle case è il valore mediano che i proprietari danno alla propria casa, città e dintorni (2025). In Germania sono prezzi medi di vendita dei comitati di stima ufficiali. ${pending ? "I prezzi per città in India sono ancora in preparazione: la National Housing Bank (NHB) deve confermare che possiamo mostrare i suoi dati ufficiali. Fino ad allora il prezzo lo scrivi tu; si aggiungono bollo e registrazione dello stato, in parte stimati." : "I prezzi per città in India sono valutazioni degli istituti di credito della National Housing Bank (NHB) per piede quadrato interno; si aggiungono bollo e registrazione dello stato, in parte stimati."} I prezzi delle città di Spagna, Portogallo, Canada, Austria, Polonia e Svezia vengono dai loro istituti di statistica, dal ministero spagnolo della casa e dalla banca centrale polacca. I prezzi delle città di Paesi Bassi, Francia e Irlanda vengono dai loro istituti di statistica e dal registro pubblico delle vendite di case in Francia. I prezzi delle città italiane sono stime dell’Osservatorio del mercato immobiliare dell’Agenzia delle Entrate: il valore di tutte le case vendute in un anno diviso per la loro superficie; gli affitti vengono dai suoi dati aperti. I prezzi delle città giapponesi sono il prezzo mediano al metro quadro degli appartamenti usati venduti, dal Ministero del territorio, delle infrastrutture, dei trasporti e del turismo; gli affitti vengono dall’indagine sui prezzi al dettaglio dell’Ufficio di statistica del Giappone. Il Giappone non ha un tasso medio ufficiale, quindi lo scrivi tu. Dove non esiste un prezzo ufficiale aperto per città, scrivi tu il prezzo; stipendio, tasse e il tasso restano quelli del Paese, mentre i limiti del mutuo e le spese d’acquisto sono una nostra ipotesi, indicata come tale.`,
    }),
    rateUp: { label: "Se il tasso sale", text: "Quanto resta da pagare alla fine degli anni a tasso fisso, restituito negli anni rimanenti a un tasso di due punti più alto. È una prova, non una previsione." },
    rentOrBuy: { label: "Affittare o comprare", text: "Sono esclusi: le imposte sul reddito in entrambi i casi, le spese condominiali e il trasloco. L’aumento dei prezzi e il rendimento dei risparmi sono ipotesi, non previsioni; un piccolo cambiamento sposta la risposta di anni." },
    payCare: (names: string) => ({ label: "Stipendi: confronta con cautela", text: `Dopo il 2019 è cambiata l’indagine sugli stipendi per: ${names}.` }),
    homesCare: (names: string) => ({ label: "Case: confronta con cautela", text: `Dopo il 2019 è cambiato il modo di seguire i prezzi delle case per: ${names}.` }),
    rentCare: (names: string) => ({ label: "Affitti: confronta con cautela", text: `Dopo il 2019 è cambiato il modo di seguire gli affitti per: ${names}.` }),
  },
  credits: {
    loanRate: "Fonte: tassi dei mutui",
    people: "Fonte: persone", openings: "Fonte: posti liberi", germanyOther: "L’altro conteggio della Germania",
    iab: "Istituto per la ricerca sul lavoro (IAB), posti liberi, terzo trimestre 2025",
    pay: "Fonte: stipendi", living: "Fonte: costo della vita", how: "Fonte: come si calcola l’inflazione", secondPay: "Fonte: secondo conteggio degli stipendi", homes: "Fonte: prezzi delle case",
    rent: "Fonte: affitti", canIBuy: "Fonte: La compro?", bankRules: "Fonte: regole delle banche, punteggi di credito, affitto o acquisto",
  },
  foot: {
    second: "Gli altri dati ufficiali confermano i nostri?",
    secondLine: () => "Quanto di più o di meno comprava lo stipendio medio rispetto al 2019, secondo il dato di questa pagina e secondo un altro dato ufficiale, ciascuno con la sua data.",
    here: (value: string) => `Qui: ${value}`,
    other: (value: string, years: string | null) => `Altro conteggio: ${value}${years ? ` (${years})` : ""}.`,
    years: (from: string, to: string) => `dal ${from} al ${to}`,
    more: (size: string) => `${size} in più`,
    less: (size: string) => `${size} in meno`,
    facts: "Cosa conta il dato sull’inflazione di ogni Paese, con le parole del suo ufficio",
    inList: (label: string) => label.toLowerCase().replace("national insurance", "National Insurance"),
    counts: (label: string) => `Conta: ${label}`,
    leavesOut: (label: string) => `Esclude: ${label}`,
    method: "Metodo completo, Paese per Paese",
    methodRows: { pay: "Stipendi", living: "Costo della vita", homes: "Case", rent: "Affitti" },
    noComparable: "Nessun dato confrontabile.",
    rules: "Regole delle banche e spese d’acquisto dietro “La compro?”",
    loanRate: (rate: string, product: string, period: string) => `Tasso del mutuo: ${rate}, ${product}, ${period}.`,
    rule: (amount: string, source: string) => `${amount}: ${source}.`,
    range: (from: string, to: string) => `da ${from} a ${to}`,
    times: (range: string) => `${range} volte`,
    years_: (range: string) => `${range} anni`,
  },
  creditsPage: `# Crediti e licenza

Gratis per studiare e per altri usi non commerciali, citando l’autore. Per l’uso commerciale serve l’approvazione scritta di Gaurav Hada. I dati di origine restano soggetti alle condizioni di chi li pubblica.

## Licenza e citazione

<details>
<summary><strong>Chi l’ha fatto</strong></summary>

Starting Out Atlas è scritto e costruito da **Gaurav Hada**. Si basa sul lavoro di statistici, ricercatori
e autori di software. Nessun editore, ente, azienda o autore citato qui sostiene questo progetto o l’ha controllato.
Gli errori nell’uso dei loro dati sono del progetto.

</details>

<details>
<summary><strong>Licenze e come citare il progetto</strong></summary>

Gratis per studio, didattica, uso personale e altri usi non commerciali, citando l’autore. Per l’uso commerciale serve prima l’approvazione scritta di Gaurav Hada: chiedila aprendo una segnalazione (issue) su GitHub nel repository del progetto.

- **Codice:** PolyForm Noncommercial License 1.0.0.\\
  [Testo della licenza PolyForm](https://polyformproject.org/licenses/noncommercial/1.0.0)
- **Testi, grafici e raccolte di dati del progetto:** CC BY-NC 4.0.\\
  [Testo della licenza CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/legalcode)
- **Dati di origine:** nessuna nuova licenza. Restano soggetti alle condizioni di ogni editore, elencate sotto.
- **Carattere tipografico e software:** le loro licenze, elencate sotto.

Per citare il progetto: Starting Out Atlas, © 2026 Gaurav Hada, usato con licenza CC BY-NC 4.0.

</details>

## Fonti dei dati

<details>
<summary><strong>Come leggere l’elenco delle fonti</strong></summary>

Il progetto usa statistiche ufficiali, banche centrali, registri pubblici e dati aperti, più GeoNames e una pagina
collegata di SCHUFA. Le pagine con le condizioni degli editori sono state lette il 25 dicembre 2026. Se una pagina non si apriva o
non chiarisce la questione, la voce lo dice; non significa che i dati siano liberi da riusare. Il progetto seleziona,
riorganizza e calcola a partire da questi dati, quindi ciò che il sito mostra non è la presentazione originale dell’editore.
Alcune fonti servono solo a file di dati pubblicati che non hanno ancora una pagina sul sito.

</details>

<details>
<summary><strong>Organizzazioni internazionali</strong></summary>

**[ILOSTAT, Organizzazione internazionale del lavoro](<https://ilostat.ilo.org/data/>)**\\
Giovani in cerca di lavoro, senza lavoro né studio, stipendi per età, lavori dei laureati.\\
[Condizioni: CC BY 4.0 per le raccolte di dati ILO](https://www.ilo.org/rights-and-permissions)

**[Nazioni Unite, World Population Prospects](<https://population.un.org/wpp/>)**\\
Persone di 15 anni, per contare i quindicenni statunitensi; letto dalla copia dell’ILO.\\
[Condizioni: i rapporti ONU relativi sono in CC BY 3.0 IGO](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf)

**[Istituto per la ricerca sul lavoro (IAB), posti liberi](<https://idw-online.de/en/news862774>)**\\
L’altro conteggio tedesco dei posti liberi, collegato per confronto; nessuna sua cifra è copiata.

**[Banca mondiale, World Development Indicators](<https://data.worldbank.org/indicator>)**\\
Prezzi al consumo, tassi di disoccupazione giovanile e dati sul potere d’acquisto.\\
[Condizioni: CC BY 4.0 in via predefinita](https://datacatalog.worldbank.org/public-licenses)

**[OCSE, salari medi annui](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE>)** e
**[OCSE, indice degli affitti](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS>)**\\
Stipendi e affitti.\\
[Condizioni: dati riutilizzabili per qualsiasi scopo citando la fonte (copia su Internet Archive)](https://web.archive.org/web/20261224041034/https://www.oecd.org/en/about/terms-conditions.html)

**[Banca dei regolamenti internazionali, prezzi delle case](<https://data.bis.org/topics/RPP>)**\\
Indice dei prezzi delle case.\\
[Condizioni: statistiche riutilizzabili citando la fonte; in un prodotto commerciale, senza costi aggiuntivi](https://data.bis.org/help/legal)

**Eurostat**: [banca dati](<https://ec.europa.eu/eurostat/data/database>),
[posti vacanti](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_nace2/default/table>),
[posti vacanti per trimestre](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table>),
[sovraqualificazione](<https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan>),
[indice del costo del lavoro](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_a/default/table?lang=en>),
[indice del costo del lavoro per trimestre](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table>)\\
Lavoro e studio dei giovani, posti vacanti, retribuzioni, lavori dei laureati, adulti che vivono con i genitori, affitti dell’Irlanda e il
secondo conteggio delle retribuzioni per sette paesi. Source: Eurostat.\\
[Condizioni: riuso citando la fonte e indicando le modifiche; alcuni dati extra UE sono esclusi dal riuso commerciale](https://ec.europa.eu/eurostat/help/copyright-notice)

**Fondo monetario internazionale**, rapporti Articolo IV sui Paesi, il voto dato ai dati sui prezzi di ogni Paese:
[Stati Uniti](<https://www.imf.org/-/media/files/publications/cr/2026/english/1usaea2026001.pdf>) ·
[Canada](<https://www.imf.org/-/media/files/publications/cr/2026/english/1canea2026001.pdf>) ·
[Cina](<https://www.imf.org/-/media/files/publications/cr/2026/english/1chnea2026001-source-pdf.pdf>) ·
[Germania](<https://www.imf.org/-/media/files/publications/cr/2026/english/1deuea2026001.pdf>) ·
[Giappone](<https://www.imf.org/-/media/files/publications/cr/2026/english/1jpnea2026001.pdf>) ·
[India](<https://www.imf.org/-/media/files/publications/cr/2025/english/1indea2025003-source-pdf.pdf>) ·
[Regno Unito](<https://www.imf.org/-/media/files/publications/cr/2026/english/1gbrea2026001.pdf>) ·
[Francia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1fraea2026001.pdf>) ·
[Italia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1itaea2026001.pdf>) ·
[Brasile](<https://www.imf.org/-/media/files/publications/cr/2026/english/1braea2026001.pdf>) ·
[Svizzera](<https://www.imf.org/-/media/files/publications/cr/2026/english/1cheea2026001.pdf>) ·
[Irlanda](<https://www.imf.org/-/media/files/publications/cr/2026/english/1irlea2026001.pdf>) ·
[Austria](<https://www.imf.org/-/media/files/publications/cr/2026/english/1autea2026002.pdf>) ·
[Paesi Bassi](<https://www.imf.org/-/media/files/publications/cr/2026/english/1nldea2026001.pdf>) ·
[Spagna](<https://www.imf.org/-/media/files/publications/cr/2026/english/1espea2026001.pdf>) ·
[Portogallo](<https://www.imf.org/-/media/files/publications/cr/2026/english/1prtea2026001.pdf>) ·
[Svezia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1sweea2026001.pdf>) ·
[Polonia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1polea2026001-source-pdf.pdf>)\\
[Condizioni: i dati del FMI si possono riusare citando la fonte, l’uso commerciale richiede un permesso; le pubblicazioni hanno più limiti](https://www.imf.org/en/about/copyright-and-terms)

</details>

<details>
<summary><strong>Stati Uniti</strong></summary>

**US Bureau of Labor Statistics**: [posti vacanti](<https://www.bls.gov/jlt/>),
[prezzi al consumo](<https://www.bls.gov/cpi/>),
[paga oraria](<https://data.bls.gov/timeseries/CES0500000003>),
[il buco del 2025 nella raccolta dei prezzi](<https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm>)\\
Posti liberi, prezzi, indice degli affitti e un secondo conteggio degli stipendi.\\
[Condizioni: pubblico dominio, si chiede di citare](https://www.bls.gov/opub/copyright-information.htm)

**Ufficio del censimento USA**: [tabella AD-1](<https://www.census.gov/data/tables/time-series/demo/families/adults.html>),
[file della Current Population Survey](<https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html>),
[American Community Survey, file annuali](<https://www.census.gov/programs-surveys/acs/data/summary-file.html>) (tabelle B25077, B25031, B24021, B25103, B25141),
[Housing Vacancy Survey, tabella 11A](<https://www.census.gov/housing/hvs/data/histtabs.html>)\\
Adulti che vivono con i genitori, lavori dei laureati, valore delle case, affitti, retribuzioni, imposta sulla casa, assicurazione sulla casa e
l’affitto richiesto a livello nazionale.\\
[Condizioni: pubblicati come dati aperti](https://www.census.gov/about/policies/open-gov.html)

**[Federal Reserve Bank of New York, il mercato del lavoro dei laureati](<https://www.newyorkfed.org/research/college-labor-market>)**\\
Lavori e stipendi dei laureati. © 2026 Federal Reserve Bank of New York. Content from the New York Fed subject to the
Terms of Use at newyorkfed.org.\\
[Condizioni: riuso permesso citando la fonte, ma le copie devono mantenere le stesse condizioni; vietato usarne il nome a fini commerciali](https://www.newyorkfed.org/privacy/termsofuse.html)

**Consumer Financial Protection Bureau**: [calcolatore del rapporto debito-reddito](<https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf>),
[guida al mutuo](<https://files.consumerfinance.gov/f/documents/cfpb_your-home-loan-toolkit_print_2026-08.pdf>), [assicurazione privata sul mutuo](<https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/>), [costi di acquisto](<https://www.consumerfinance.gov/owning-a-home/prepare/figure-out-how-much-you-want-to-spend/>)\\
Indicazioni sui prestiti e costi di acquisto.\\
[Condizioni: pubblico dominio](https://www.consumerfinance.gov/privacy/website-privacy-policy/)

**[Dipartimento di Giustizia degli Stati Uniti, nota sulle provvigioni degli agenti](<https://www.justice.gov/atr/media/1421661/dl?inline=>)**\\
[Condizioni: pubblico dominio salvo diversa indicazione](https://www.justice.gov/legalpolicies)

</details>

<details>
<summary><strong>Canada</strong></summary>

**Statistics Canada**: [dati](<https://www150.statcan.gc.ca/n1/en/type/data>),
[posti vacanti](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410044101>),
[file pubblici dell’indagine sulle forze di lavoro](<https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X>),
[come si calcola l’inflazione](<https://www150.statcan.gc.ca/n1/pub/62f0014m/62f0014m2026005-eng.htm>),
[paga settimanale](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020401>),
[paghe dichiarate dai datori di lavoro](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020301>)\\
Lavoro, posti liberi, laureati, affitti, prezzi e convivenza con i genitori. Source: Statistics Canada, prodotti come
elencati, date di riferimento come indicate. Reproduced and distributed on an "as is" basis with the permission of
Statistics Canada.\\
[Condizioni: Statistics Canada Open Licence, uso commerciale permesso](https://www.statcan.gc.ca/en/terms-conditions/open-licence)

**[Bank of Canada, tassi dei mutui](<https://www.bankofcanada.ca/rates/banking-and-financial-statistics/>)**\\
Tassi dei mutui, raccolti ma non mostrati.\\
[Condizioni: riuso citando la fonte e indicando le modifiche](https://www.bankofcanada.ca/terms/)

</details>

<details>
<summary><strong>Regno Unito</strong></summary>

Contains public sector information licensed under the Open Government Licence v3.0.
Contains HM Land Registry data © Crown copyright and database right 2026.

**Office for National Statistics**: [conteggi sul lavoro dell’indagine sulle forze di lavoro](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa>), [posti vacanti](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms>),
[indice degli affitti](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23>),
[affitti privati per città](<https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics>),
[giovani adulti che vivono con i genitori](<https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/youngadultslivingwiththeirparents>),
[pesi delle voci](<https://www.ons.gov.uk/economy/inflationandpriceindices/articles/consumerpriceinflationupdatingweights/2026>),
[prezzi senza i costi dei proprietari](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23>),
[paga settimanale](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/timeseries/kab9/emp>)\\
[Condizioni: Open Government Licence v3.0 per la maggior parte dei contenuti](https://www.ons.gov.uk/help/terms-conditions)

**[HM Land Registry, UK House Price Index](<https://www.gov.uk/government/collections/uk-house-price-index-reports>)**\\
Prezzi delle prime case per città.\\
[Condizioni: Open Government Licence v3.0](https://www.gov.uk/government/publications/about-the-uk-house-price-index/about-the-uk-house-price-index)

**GOV.UK**: [imposta sul reddito](<https://www.gov.uk/income-tax-rates>),
[National Insurance](<https://www.gov.uk/national-insurance-rates-letters>),
[imposta di bollo](<https://www.gov.uk/stamp-duty-land-tax/residential-property-rates>),
[English Housing Survey](<https://www.gov.uk/government/statistics/chapters-for-english-housing-survey-2025-to-2026-headline-findings-on-demographics-and-household-resilience/chapter-2-housing-costs-and-affordability>)\\
[Condizioni: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Department for Education, statistiche sul lavoro dei laureati](<https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-statistics>)**\\
[Condizioni: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Governo scozzese, politica fiscale 2026-2027](<https://www.gov.scot/publications/scottish-budget-2026-2027/pages/4/>)**\\
[Condizioni: Open Government Licence](https://www.gov.scot/crown-copyright/)

**[Governo gallese, Land Transaction Tax](<https://www.gov.wales/land-transaction-tax-rates-and-bands>)**\\
[Condizioni: Open Government Licence](https://www.gov.wales/copyright-statement)

**[Bank of England, tassi d’interesse per le famiglie](<https://www.bankofengland.co.uk/boeapps/database/>)**\\
Tassi dei mutui nel Regno Unito.\\
[Condizioni: banca dati con Open Government Licence](https://www.bankofengland.co.uk/legal)

**[Bank of England e FCA, prestiti di 4,5 volte lo stipendio o più](<https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement>)**\\
Una regola sui prestiti.\\
[Condizioni: restrittive. I materiali della banca fuori dalla banca dati sono per uso non commerciale; altri riusi richiedono un permesso](https://www.bankofengland.co.uk/legal)

**[Governo britannico, consultazione sulla riforma della compravendita di case](<https://www.gov.uk/government/consultations/home-buying-and-selling-reform/home-buying-and-selling-reform>)**\\
Costo legale medio di un acquisto.\\
[Condizioni: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

</details>

<details>
<summary><strong>Germania e area euro</strong></summary>

**[Banca centrale europea, statistiche sui tassi](<https://data.ecb.europa.eu/data/datasets/MIR>)**\\
Tasso dei mutui in Germania. Fonte: statistiche della BCE.\\
[Condizioni: riuso libero citando la fonte, senza modificare le statistiche](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Deutsche Bundesbank, statistiche sui tassi](https://www.bundesbank.de/en/statistics/money-and-capital-markets/interest-rates-and-yields)**\\
Sostituisce la BCE per il tasso dei mutui tedeschi quando non è raggiungibile.\\
[Condizioni: la stessa politica di riuso delle banche centrali europee](https://www.bundesbank.de/en/homepage/user-information/terms-of-use-regarding-the-reuse-of-escb-statistics-621188)

**[Deutsche Bundesbank, Rapporto sulla stabilità finanziaria 2025](<https://publikationen.bundesbank.de/publikationen-de/berichte-studien/finanzstabilitaetsberichte/finanzstabilitaetsbericht-2025-968826>)**\\
Come sono i nuovi mutui in Germania.\\
[Condizioni: riproduzione citando la fonte, come indicato su altre pubblicazioni della Bundesbank; non confermato per questo rapporto](https://www.bundesbank.de/en/homepage/imprint)

**[BaFin, comunicazione di vigilanza 12/2026 sul mercato tedesco delle case](<https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Aufsichtsmitteilung/2026/aufsichtsmitteilung_12_2026_Deutscher_Wohnimmobilienmarkt.html>)**\\
[Condizioni: si può conservare, condividere e riprodurre citando la fonte](https://www.bafin.de/EN/service/nutzungsbedingungen/nutzungsbedingungen_node_en.html)

**Destatis, Ufficio federale di statistica**: [come si calcola l’inflazione](<https://www.destatis.de/DE/Methoden/Qualitaet/Qualitaetsberichte/Preise/verbraucherpreis.pdf?__blob=publicationFile&v=6>),
[salari reali](<https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/02/PD26_068_62321.html>),
[indice dei salari nominali](<https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Realloehne-Nominalloehne/_inhalt.html>),
[retribuzioni](<https://www.destatis.de/EN/Themes/Labour/Earnings/_node.html>)\\
[Condizioni: riuso citando la fonte](https://www.destatis.de/EN/Service/Legal-Notice/_node.html)

**[Gutachterausschüsse NRW, rapporti delle città sul mercato immobiliare](<https://www.boris.nrw.de/>)**\\
Prezzi degli appartamenti a Colonia, Münster e Wuppertal, come li pubblica la commissione di ogni città.
Gutachterausschüsse für Grundstückswerte in Nordrhein-Westfalen.\\
[Condizioni: Datenlizenz Deutschland Zero 2.0](https://ckan.open.nrw.de/dataset/ad760913-eb7b-4843-b3b7-dc9100b788ca)

**[Gutachterausschuss Berlin, rapporto sul mercato immobiliare](<https://www.berlin.de/gutachterausschuss/marktinformationen/marktanalyse/>)**\\
Prezzi degli appartamenti a Berlino.\\
[Condizioni: Datenlizenz Deutschland Zero 2.0, indicata nel rapporto](https://www.berlin.de/gutachterausschuss/_assets/amarktinformationen/amarktanalyse/04-03-010-2500.pdf)

**[Gutachterausschuss Hamburg, Immobilienmarktbericht 2026](<https://daten-hamburg.de/opendata/immobilienmarktberichte/IMB2026.pdf>)**\\
Prezzi degli appartamenti ad Amburgo. Gutachterausschuss für Grundstückswerte in Hamburg, dl-de/by-2-0, cifre selezionate e
riordinate.\\
[Condizioni: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschüsse Brandenburg, Grundstücksmarktbericht](<https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/GMB_Land.pdf>)**\\
Prezzi degli appartamenti a Potsdam. © Gutachterausschüsse für Grundstückswerte BB 2026, dl-de/by-2-0,
https://gutachterausschuss.brandenburg.de, cifre selezionate.\\
[Condizioni: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschuss Lübeck, Grundstücksmarktübersicht](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)**\\
Prezzi degli appartamenti a Lubecca. Gutachterausschuss für Grundstückswerte in der Hansestadt Lübeck.\\
[Condizioni: riproduzione consentita citando la fonte, come scritto nel rapporto](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)

**[Deutschlandatlas, affitti richiesti per distretto](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)**\\
Affitti nelle città tedesche. Deutschlandatlas del governo federale, tabella dati dello Statistisches Bundesamt, dati sugli affitti del
BBSR.\\
[Condizioni: copia e diffusione consentite citando la fonte, come scritto nel file dei dati](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)

**[SCHUFA, classi di punteggio](<https://www.schufa.de/en/scoring-data/new-score/>)**\\
Collegato per spiegare come funziona il punteggio; nessun dato SCHUFA è ripubblicato.\\
[Condizioni: tutti i diritti riservati; solo copie private e non commerciali](https://www.schufa.de/global/impressum/)

</details>

<details>
<summary><strong>Svizzera</strong></summary>

**[Banca nazionale svizzera, tassi d’interesse](<https://data.snb.ch/en/topics/ziredev/cube/zikrepro>)**\\
Tasso dei mutui in Svizzera. Fonte: Banca nazionale svizzera.\\
[Condizioni: non è una licenza aperta. Solo uso non commerciale](https://www.snb.ch/en/srv/disclaimer_copyright)

**Ufficio federale di statistica**: [affitti nelle città più grandi](<https://statistik.admin.ch/de/asset/36398555>),
[come si calcola l’inflazione](<https://dam-api.bfs.admin.ch/hub/api/dam/assets/36894291/master>),
[salari reali](<https://www.bfs.admin.ch/news/de/2026-0493>)\\
[Condizioni: la tabella degli affitti e la nota sul metodo sono marcate OPEN-BY, libero uso citando; il comunicato non è stato controllato](https://statistik.admin.ch/de/asset/36398555)

**[Ufficio federale delle abitazioni, come le banche valutano un mutuo](<https://www.bwo.admin.ch/dam/fr/sd-web/VGHH8lAetJB1/Sicherung_Wohnraum_im_Alter_DE_Bericht_final.pdf>)**\\
Singole cifre sui limiti abituali delle banche.\\
[Condizioni: il sito federale chiede il consenso scritto per riprodurre; le cifre sono citate con il link](https://www.admin.ch/gov/de/start/rechtliches.html)

**[Statistik Stadt Zürich, prezzi di vendita degli appartamenti](<https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157>)**\\
[Condizioni: CC0](https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157)

**[OCSTAT, ufficio di statistica di Ginevra, prezzi di vendita degli appartamenti](<https://statistique.ge.ch/domaines/05/05_05/tableaux.asp>)**\\
Source: OCSTAT.\\
[Condizioni: libero uso indicando la fonte (rsGE B 4 40, art. 21)](https://silgeneve.ch/legis/data/rsg_b4_40.htm)

</details>

<details>
<summary><strong>India</strong></summary>

**[Ministry of Statistics and Programme Implementation, indice dei prezzi dell’abitazione](<https://esankhyiki.mospi.gov.in/macroindicators?product=cpi>)**
e [guadagni nelle città, indagine sulle forze di lavoro 2025](<https://www.mospi.gov.in/uploads/latestReleases/latest_release_1782725204673_8c25a276-1b11-4737-b5b9-82061dad2ff8_Million_+cities-combined_Press_note.pdf>)\\
Indice degli affitti e retribuzione tipica nelle grandi città.\\
[Condizioni: i set di dati si possono riusare citando la fonte; ogni rapporto ha condizioni proprie](https://www.mospi.gov.in/CopyrightPolicy)

**[MoSPI, bollettino trimestrale sulle forze di lavoro](<https://www.mospi.gov.in/>)**\\
[Condizioni: i dati possono essere riusati citando la fonte](https://www.mospi.gov.in/CopyrightPolicy)

**[Press Information Bureau, come si calcola l’inflazione](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2227012&reg=3&lang=1>)**\\
[Condizioni: riproduzione libera, fedele e con la fonte citata](https://www.pib.gov.in/content/102_2_Copyright-Policy.aspx?reg=3&lang=1)

**[Economic Survey 2024-25, Governo dell’India, grafico XII.10](<https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/eschapter/echap12.pdf>)**\\
Un secondo confronto delle retribuzioni, citato.\\
[Condizioni: le regole del sito del ministero richiedono un permesso per riprodurre](https://www.indiabudget.gov.in/budget2024-25/website-policies.php)

**[Reserve Bank of India, tassi sui prestiti](<https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080>)**\\
Tasso dei mutui.\\
[Condizioni: riproducibile in modo accurato e senza modifiche, citando la fonte](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**National Housing Bank, RESIDEX**: [prezzi dal 2025](<https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024>)\\
Prezzi delle case nelle città. Source: National Housing Bank.\\
[Condizioni: il sito RESIDEX chiede un permesso scritto preventivo per riprodurre (copia di Internet Archive)](https://web.archive.org/web/20250208100358/https://residex.nhbonline.org.in/Disclaimer.aspx).
Il [sito principale della banca](https://www.nhb.org.in/copyright-policy/) consente la riproduzione libera citando la fonte.

**[NITI Aayog, quadro per la casa a prezzi accessibili](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)**\\
Intervallo dell’imposta di bollo.\\
[Condizioni: CC BY-NC-SA 4.0, non commerciale e condivisione allo stesso modo](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)

**[Income Tax Department, imposte per i lavoratori dipendenti](<https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1>)**\\
[Condizioni: riproduzione libera, fedele e con la fonte citata](https://www.incometax.gov.in/iec/foportal/using-the-portal/webSitePolicies)

</details>

<details>
<summary><strong>Giappone</strong></summary>

**Ufficio di statistica del Giappone**: [indagine sulle forze di lavoro](<https://www.stat.go.jp/english/data/roudou/index.html>),
[indagine sull’occupazione](<https://www.stat.go.jp/english/data/shugyou/index.html>),
[indice dei prezzi al consumo](<https://www.stat.go.jp/english/data/cpi/index.html>),
[come si calcola l’inflazione](<https://www.stat.go.jp/english/data/cpi/1585.html>)\\
[Condizioni: uso libero citando la fonte, uso commerciale permesso](https://www.stat.go.jp/english/info/riyou.html)

**e-Stat**: [censimento della popolazione](<https://www.e-stat.go.jp/stat-search/files?toukei=00200521>) e la
Basic Survey on Wage Structure\\
[Condizioni: uso libero citando la fonte, uso commerciale permesso](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministero della Salute, del Lavoro e del Welfare, statistiche sul collocamento](<https://www.e-stat.go.jp/stat-search/files?toukei=00450222>)**\\
Posti per persona in cerca di lavoro. Source: MHLW, tabella e-Stat, calcoli di questo progetto.\\
[Condizioni: condizioni d’uso di e-Stat, libero uso citando](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministero della salute, del lavoro e del welfare, indice dei salari reali](<https://www.mhlw.go.jp/toukei/itiran/roudou/monthly/r07/25cp/dl/sankou25cp.pdf>)**\\
[indagine mensile sul lavoro](<https://www.e-stat.go.jp/stat-search/files?toukei=00450071&tstat=000001011791>)\\
[Condizioni: uso libero citando la fonte (Public Data License 1.0)](https://www.mhlw.go.jp/chosakuken/index.html)

</details>

<details>
<summary><strong>Cina, Francia, Italia e Brasile</strong></summary>

**National Bureau of Statistics of China** (citato dal sito del National Bureau of Statistics, www.stats.gov.cn): [retribuzioni medie](<https://www.stats.gov.cn/sj/zxfb/>),
[come si calcola l’inflazione](<https://www.stats.gov.cn/english/PressRelease/202610/t20261015_1965500.html>),
[stipendi nelle imprese private](<https://www.stats.gov.cn/english/PressRelease/202605/t20260518_1963740.html>)\\
[Condizioni: restrittive. Citazione con fonte per notizie o informazione pubblica gratuita](https://www.stats.gov.cn/english/nbs/200701/t20070104_59236.html)

**Insee**: [come si calcola l’inflazione](<https://www.insee.fr/fr/statistiques/serie/011815651>),
[salari reali](<https://www.insee.fr/fr/statistiques/9087193>)\\
Source : Insee.\\
[Condizioni: Etalab Open Licence 2.0, uso commerciale permesso](https://www.insee.fr/fr/information/2008466)

**Istat**: [come si calcola l’inflazione](<https://www.istat.it/wp-content/uploads/2026/02/NOTA_INFORMATIVA_PANIERE_2026-1.pdf>),
[salari contrattuali reali](<https://www.istat.it/wp-content/uploads/2026/05/Sintesi-Rapporto-Annuale-2026.pdf>)\\
[Condizioni: CC BY 4.0 salvo diversa indicazione](https://www.istat.it/en/legal-notice/)

**IBGE**: [censimento](<https://sidra.ibge.gov.br/pesquisa/censo-demografico/series-temporais>),
[PNAD Contínua](<https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html>),
[affitti nell’indice dei prezzi](<https://sidra.ibge.gov.br/tabela/7060>),
[redditi da tutti i lavori](<https://sidra.ibge.gov.br/tabela/6390>),
[come si calcola l’inflazione](<https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html>),
[salari reali](<https://biblioteca.ibge.gov.br/visualizacao/livros/liv102275_informativo.pdf>)\\
[Condizioni: i dati delle sue pubblicazioni si possono riusare citando l’IBGE (copia su Internet Archive)](https://web.archive.org/web/20261210115136/https://biblioteca.ibge.gov.br/biblioteca-servicos.html)

</details>

<details>
<summary><strong>Irlanda, Austria, Paesi Bassi, Spagna, Portogallo, Svezia e Polonia</strong></summary>

Come si calcola il dato sull’inflazione di ogni paese. Le altre cifre vengono da Eurostat, ILOSTAT, OCSE, Banca
Mondiale e BRI, elencati sopra.

**[Ufficio di statistica dell’Irlanda (CSO)](<https://www.cso.ie/en/methods/prices/consumerpriceindex/methodologydocuments/csoconsumerpriceindexmethodology/>)**\\
[Condizioni: CC BY 4.0](https://cso.ie/en/aboutus/whoweare/copyrightpolicy)

**[Ufficio di statistica dell’Austria (Statistik Austria)](<https://www.statistik.at/fileadmin/shared/QM/Standarddokumentationen/VW/std_v_vpi_hvpi.pdf>)**\\
[dati mensuali sui prezzi al consumo](<https://data.statistik.gv.at/web/meta.jsp?dataset=OGD_vpi25c18_VPI_2025COICOP18_1>)\\
[Condizioni: riuso, commerciale o no, citando STATISTIK AUSTRIA](https://www.statistik.at/en/about-us/responsibilities-and-principles/legal-basis/website-information)

**[Ufficio di statistica dei Paesi Bassi (CBS)](<https://www.cbs.nl/nl-nl/longread/diversen/2026/cpi-lange-onderzoeksbeschrijving/1-wat-meet-de-cpi->)**\\
[Condizioni: CC BY 4.0](https://www.cbs.nl/en-gb/about-us/website/copyright)

**[Instituto Nacional de Estadística, Spagna](<https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf>)**\\
Elaboración propia con datos extraídos del sitio web del INE: [www.ine.es](https://www.ine.es)\\
[Condizioni: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Ufficio di statistica del Portogallo (INE)](<https://www.ine.pt/publicacoes/DOCMET_PDF_246_1_0.pdf>)**\\
Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Condizioni: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=pt)

**[Ufficio di statistica della Svezia (SCB)](<https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf>)**\\
Source: Statistics Sweden.\\
[Condizioni: CC BY 4.0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/)

**[Ufficio di statistica della Polonia (GUS)](<https://stat.gov.pl/metainformacje/opis-wskaznikow-gus/wielkosci-i-wskazniki-oglaszane-gus/wskaznik-cen-towarow-i-uslug-konsumpcyjnych/>)**\\
[dati mensuali sui prezzi al consumo](<https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/>)\\
Source: Statistics Poland.\\
[Condizioni: riuso indicando la fonte](https://stat.gov.pl/en/copyright/)

</details>

<details>
<summary><strong>Stipendio per età e città, tassi, imposte e risparmio</strong></summary>

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 6 (age group)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/agegroupashetable6>)**\\
Stipendio per età.\\
[Condizioni: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 8 (place of residence)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/placeofresidencebylocalauthorityashetable8>)**\\
Stipendio per città.\\
[Condizioni: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[US Bureau of Labor Statistics, Current Population Survey, usual weekly earnings (LEU0252888500)](<https://www.bls.gov/cps/earnings.htm>)**\\
Stipendio per età.\\
[Condizioni: pubblico dominio](https://www.bls.gov/opub/copyright-information.htm)

**[Statistics of the Federal Employment Agency, Germany: gross monthly pay](<https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html?topic_f=beschaeftigung-entgelt-entgelt>)**\\
Stipendio per età.\\
[Condizioni: uso libero citando la fonte](https://statistik.arbeitsagentur.de/DE/Home/Service/Impressum/impressum_node.html)

**[Federal Statistical Office, Swiss Earnings Structure Survey](<https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0304010000_205/>)**\\
Stipendio per età.\\
[Condizioni: uso libero citando la fonte](https://opendata.swiss/en/terms-of-use)

**[Statistics Sweden, salary structure statistics by age](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/>)**\\
Stipendio per età.\\
[Condizioni: CC0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Japan MHLW, Basic Survey on Wage Structure (e-Stat)](<https://www.e-stat.go.jp/en/stat-search/files?toukei=00450091&tstat=000001011429>)**\\
Stipendio per età.\\
[Condizioni: CC BY 4.0](https://www.e-stat.go.jp/en/terms-of-use)

**[US Federal Housing Finance Agency, National Mortgage Database aggregate statistics](<https://www.fhfa.gov/data/nmdb>)**\\
Tasso dei mutui.\\
[Condizioni: pubblico dominio](https://www.fhfa.gov/about/fhfa-policies/website-privacy-policy)

**[Banco Central do Brasil, time series 20774](<https://dadosabertos.bcb.gov.br/dataset/20774-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-direcionados---pessoas-fisicas---fi>)**\\
Tasso dei mutui.\\
[Condizioni: ODbL](http://www.opendefinition.org/licenses/odc-odbl)

**[People's Bank of China, China Monetary Policy Report](<https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html>)**\\
Tasso dei mutui.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html)

**[German tax and social insurance law, 2026](<https://www.gesetze-im-internet.de/estg/__32a.html>)**\\
Imposte e contributi sullo stipendio.\\
[Condizioni: leggi e avvisi ufficiali non sono coperti da diritto d’autore](https://www.gesetze-im-internet.de/urhg/__5.html)

**[US Internal Revenue Service and state revenue departments, 2026](<https://www.irs.gov/pub/irs-drop/rp-25-32.pdf>)**\\
Imposte e contributi sullo stipendio.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.irs.gov/)

**[Swiss Federal Tax Administration, tax calculator](<https://swisstaxcalculator.estv.admin.ch/>)**\\
Imposte e contributi sullo stipendio.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[GOV.UK, Scottish Income Tax](<https://www.gov.uk/scottish-income-tax>)**\\
Imposte e contributi sullo stipendio.\\
[Condizioni: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[GOV.UK, Repaying your student loan](<https://www.gov.uk/repaying-your-student-loan>)**\\
Imposte e contributi sullo stipendio.\\
[Condizioni: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[European Central Bank, bank interest rates on household term deposits, Germany](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.DE.B.L22.A.R.A.2250.EUR.N>)**\\
Interessi sui conti di risparmio.\\
[Condizioni: uso libero citando la fonte](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Reserve Bank of India, weighted average rate on fresh rupee term deposits](<https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx>)**\\
Interessi sui conti di risparmio.\\
[Condizioni: uso libero citando la fonte](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**[US Federal Deposit Insurance Corporation, national deposit rates](<https://www.fdic.gov/national-rates-and-rate-caps>)**\\
Interessi sui conti di risparmio.\\
[Condizioni: pubblico dominio](https://www.fdic.gov/policies)

**[German Finance Ministry, monthly report December 2026](<https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2026/12/Inhalte/Kapitel-2-Analysen/2-2-finanzbildung-fuer-alle-lebensphasen.html>)**\\
Rendimento ipotizzato del risparmio a lungo termine.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.bundesfinanzministerium.de/Web/DE/Meta/Impressum/impressum.html)

**[Financial Conduct Authority, Handbook Notice 51: projection rates](<https://www.fca.org.uk/publication/handbook/handbook-notice-51.pdf>)**\\
Rendimento ipotizzato del risparmio a lungo termine.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.fca.org.uk/legal)

**[Federal Reserve Bank of Philadelphia, Survey of Professional Forecasters](<https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/spf-q1-2026>)**\\
Rendimento ipotizzato del risparmio a lungo termine.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.philadelphiafed.org/about-us/legal-notice)

**[Swiss Federal Tax Administration, report on capital and wealth taxes, 2023](<https://www.estv2.admin.ch/stp/berichte/stp-berichte-2023-20231122-de.pdf>)**\\
Rendimento ipotizzato del risparmio a lungo termine.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[Press Information Bureau, India: Employees' Provident Fund interest rate](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2234502&reg=48&lang=2>)**\\
Rendimento ipotizzato del risparmio a lungo termine.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://www.pib.gov.in/)

**[State registration departments and laws, stamp duty and registration fees](<https://igr.karnataka.gov.in/>)**\\
Imposta di bollo e tasse di registro per Stato.\\
[Condizioni: nessuna licenza aperta; cifre citate con la fonte](https://registration.telangana.gov.in/)

</details>

<details>
<summary><strong>“Posso comprare?” in Spagna, Portogallo, Canada, Austria, Polonia e Svezia</strong></summary>

Prezzi e affitti delle città, regole fiscali e sui mutui e tassi di risparmio del calcolatore della casa in questi sei paesi.

**Spagna**

**[Ministero degli Alloggi e dell’Agenda urbana, Spagna: valore stimato delle case](<https://cdn.transportes.gob.es/estadistica/BoletinOnline2/35103500.xls>)**\\
Prezzi delle case al metro quadro nelle città.\\
[Condizioni: riuso consentito citando la fonte (legge spagnola sul riuso dei dati pubblici)](https://datos.gob.es/es/aviso-legal)

**[Ministero degli Alloggi e dell’Agenda urbana, Spagna: indice degli affitti dalle dichiarazioni dei redditi](<https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv>)**\\
Affitti nelle città.\\
[Condizioni: riuso consentito citando la fonte (legge spagnola sul riuso dei dati pubblici)](https://datos.gob.es/es/aviso-legal)

**[Istituto nazionale di statistica spagnolo (INE), indagine annuale sulla struttura delle retribuzioni](<https://www.ine.es/jaxiT3/Tabla.htm?t=28201>)**\\
Stipendio di chi ha da 25 a 34 anni, part-time e lavoro per parte dell’anno compresi. Elaboración propia con datos extraídos del sitio web del INE.\\
[Condizioni: CC BY 4.0](https://www.ine.es/dyngs/AYU/index.htm?cid=125)

**[Istituto nazionale di statistica spagnolo (INE), statistica dei mutui](<https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736170236&menu=ultiDatos&idp=1254735576757>)**\\
Quanto durano i nuovi mutui. Elaboración propia con datos extraídos del sitio web del INE.\\
[Condizioni: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Legge spagnola sull’imposta sul reddito e sulla previdenza sociale, 2026](<https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf>)**\\
Stipendio netto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf)

**[Banca centrale europea, tassi dei depositi vincolati delle famiglie, Spagna](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.ES.B.L22.A.R.A.2250.EUR.N>)**\\
Quanto rendono i risparmi su un conto in banca.\\
[Condizioni: libero citando la fonte, cifre invariate](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Banca di Spagna, indicazioni sui mutui per i clienti](<https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/>)**\\
Quanta parte dello stipendio netto può andare alla rata.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/)

**[Regio decreto 716/2009](<https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352>)**\\
Il limite abituale: mutuo fino all’80 % del prezzo.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352)

**[Legge 5/2019 sui contratti di credito immobiliare](<https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814>)**\\
Chi paga quali spese del mutuo.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814)

**[Regio decreto 1426/1989, tariffe notarili](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111>)**\\
Spese notarili.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111)

**[Regio decreto 1427/1989, tariffe del registro immobiliare](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112>)**\\
Spese del registro immobiliare.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112)

**[Agenzia tributaria della Catalogna, imposta sui trasferimenti](<https://atc.gencat.cat/ca/tributs/itpajd/>)**\\
Imposta sull’acquisto a Barcellona.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://atc.gencat.cat/ca/tributs/itpajd/)

**[Agenzia tributaria valenciana, imposta sui trasferimenti](<https://atv.gva.es/va/>)**\\
Imposta sull’acquisto a Valencia.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://atv.gva.es/va/)

**[Governo regionale dell’Andalusia, imposta sui trasferimenti](<https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html>)**\\
Imposta sull’acquisto a Siviglia e Malaga.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html)

**[Consiglio provinciale di Biscaglia, imposta sui trasferimenti](<https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados>)**\\
Imposta sull’acquisto a Bilbao.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados)

**Portogallo**

**[Istituto nazionale di statistica portoghese (INE), prezzo mediano di vendita al metro quadro](<https://www.ine.pt/xurl/indx/0012234/EN>)**\\
Prezzi delle case nelle città, i 12 mesi fino a ogni trimestre. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Condizioni: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Istituto nazionale di statistica portoghese (INE), affitto mediano al metro quadro dei nuovi contratti](<https://www.ine.pt/xurl/indx/0014696/EN>)**\\
Affitti nelle città, i 12 mesi fino a ogni trimestre. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Condizioni: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Legge portoghese sull’imposta sul reddito e sulla previdenza sociale, 2026](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx>)**\\
Stipendio netto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx)

**[Banca centrale europea, tassi dei depositi vincolati delle famiglie, Portogallo](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.L22.A.R.A.2250.EUR.N>)**\\
Quanto rendono i risparmi su un conto in banca.\\
[Condizioni: libero citando la fonte, cifre invariate](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Banca del Portogallo, raccomandazione macroprudenziale 1/2026](<https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf>)**\\
Limiti di mutuo sul prezzo, rata sullo stipendio e durata.\\
[Condizioni: riutilizzato con attribuzione, nessuna licenza indicata](https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf)

**[Autorità tributaria e doganale del Portogallo: codice dell’imposta sui trasferimenti](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx>)**\\
Imposta sull’acquisto, per scaglioni del prezzo.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx)

**[Codice dell’imposta di bollo, Portogallo](<https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777>)**\\
Imposta di bollo sull’acquisto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777)

**[Decreto legge 48-A/2024, sgravio per chi compra fino a 35 anni](<https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024>)**\\
Citato nelle note; non usato nei calcoli.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024)

**[Istituto dei registri e del notariato, Portogallo: atto in un solo sportello](<https://justica.gov.pt/Servicos/Casa-pronta>)**\\
Spese di atto e iscrizione.\\
[Condizioni: riutilizzato con attribuzione, nessuna licenza indicata](https://justica.gov.pt/Servicos/Casa-pronta)

**Canada**

**[Statistica Canada, censimento 2021: valore delle case di proprietà](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810025601>)**\\
Prezzi delle case nelle città: quanto i proprietari dicono che vale la loro casa. Source: Statistics Canada, table 98-10-0256-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Condizioni: Licenza aperta di Statistica Canada, uso commerciale consentito](https://www.statcan.gc.ca/en/reference/licence)

**[Statistica Canada e Società canadese per i mutui e la casa, indagine sul mercato degli affitti](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410013301>)**\\
Affitti di un appartamento con due camere da letto nelle città. Source: Statistics Canada, table 34-10-0133-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Condizioni: Licenza aperta di Statistica Canada, uso commerciale consentito](https://www.statcan.gc.ca/en/reference/licence)

**[Agenzia delle entrate del Canada, Revenu Québec e leggi fiscali delle province, 2026](<https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/>)**\\
Stipendio netto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/)

**[Banca del Canada, tasso dei depositi a un anno](<https://www.bankofcanada.ca/valet/observations/V80691339/csv>)**\\
Quanto rendono i risparmi su un conto in banca.\\
[Condizioni: riuso citando la fonte](https://www.bankofcanada.ca/terms/)

**[Istituto di pianificazione finanziaria e FP Canada, linee guida sulle ipotesi di proiezione](<https://institutpf.org/en/projection-assumption-guidelines>)**\\
Quanto può rendere un fondo azionario.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://institutpf.org/en/projection-assumption-guidelines)

**[Sovrintendenza delle istituzioni finanziarie del Canada, linea guida B-20](<https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages>)**\\
Il tasso più alto con cui la banca mette alla prova il mutuo.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages)

**[Società canadese per i mutui e la casa, limiti di indebitamento](<https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator>)**\\
Quanta parte dello stipendio possono prendere la casa e gli altri debiti.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator)

**[Ministero delle finanze del Canada, regole dei mutui assicurati](<https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html>)**\\
Regole sull’anticipo per i mutui assicurati.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html)

**[Ministero delle finanze dell’Ontario, imposta sul trasferimento](<https://www.ontario.ca/document/land-transfer-tax>)**\\
Imposta sull’acquisto a Ottawa e Toronto.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.ontario.ca/document/land-transfer-tax)

**[Città di Toronto, imposta comunale sul trasferimento](<https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/>)**\\
L’imposta propria di Toronto sull’acquisto.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/)

**[Governo della Columbia Britannica, imposta sul trasferimento](<https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax>)**\\
Imposta sull’acquisto a Vancouver.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax)

**[Città di Montréal, imposta sui trasferimenti immobiliari](<https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279>)**\\
Imposta sull’acquisto a Montréal.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279)

**[Governo dell’Alberta, tasse del registro immobiliare](<https://www.alberta.ca/land-titles-overview>)**\\
Tasse di registrazione a Calgary.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.alberta.ca/land-titles-overview)

**Austria**

**[Statistica Austria, prezzi medi delle case dal registro immobiliare](<https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise>)**\\
Prezzi degli appartamenti al metro quadro nelle città. Source: STATISTIK AUSTRIA.\\
[Condizioni: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Statistica Austria, microcensimento dei costi abitativi](<https://www.statistik.at/statistiken/bevoelkerung-und-soziales/wohnen/wohnkosten>)**\\
L’affitto al metro quadro di Vienna. Source: STATISTIK AUSTRIA.\\
[Condizioni: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Legge austriaca sull’imposta sul reddito e sulla previdenza sociale, 2026](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570>)**\\
Stipendio netto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570)

**[Banca centrale europea, tassi dei depositi vincolati delle famiglie, Austria](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.AT.B.L22.A.R.A.2250.EUR.N>)**\\
Quanto rendono i risparmi su un conto in banca.\\
[Condizioni: libero citando la fonte, cifre invariate](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Autorità austriaca per i mercati finanziari, circolare 02/2025](<https://www.fma.gv.at/en/>)**\\
Riferimenti per mutuo sul prezzo, rata sullo stipendio e durata.\\
[Condizioni: riutilizzato con attribuzione, nessuna licenza indicata](https://www.fma.gv.at/en/)

**[Leggi austriache sull’imposta sui trasferimenti e sulle tasse giudiziarie](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531>)**\\
Imposta e tasse di registrazione sull’acquisto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531)

**Polonia**

**[Banca nazionale di Polonia, banca dati dei prezzi delle case](<https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx>)**\\
Prezzi degli appartamenti al metro quadro nelle città.\\
[Condizioni: riutilizzato con attribuzione, nessuna licenza indicata](https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx)

**[Legge polacca sull’imposta sul reddito e sulla previdenza sociale, 2026](<https://www.podatki.gov.pl/pit/>)**\\
Stipendio netto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.podatki.gov.pl/pit/)

**[Banca centrale europea, tassi dei depositi vincolati delle famiglie, Polonia](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PL.B.L22.F.R.A.2250.PLN.N>)**\\
Quanto rendono i risparmi su un conto in banca.\\
[Condizioni: libero citando la fonte, cifre invariate](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Autorità polacca di vigilanza finanziaria, raccomandazione S](<https://www.knf.gov.pl/>)**\\
Regole su anticipo, rata sullo stipendio e durata.\\
[Condizioni: riutilizzato con attribuzione, nessuna licenza indicata](https://www.knf.gov.pl/)

**[Ministero delle finanze polacco, imposta sugli atti di diritto civile](<https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/>)**\\
Imposta sull’acquisto di un appartamento usato.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/)

**Svezia**

**[Ufficio di statistica svedese, prezzi di vendita degli appartamenti in cooperativa](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BO__BO0501__BO0501C/FastprisBRFRegionAr/>)**\\
Prezzi degli appartamenti nelle città. Source: Statistics Sweden.\\
[Condizioni: CC0, riuso libero](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Legge svedese sull’imposta sul reddito, 2026](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/>)**\\
Stipendio netto.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/)

**[Banca centrale europea, tassi dei depositi vincolati delle famiglie, Svezia](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.SE.B.L22.F.R.A.2250.SEK.N>)**\\
Quanto rendono i risparmi su un conto in banca.\\
[Condizioni: libero citando la fonte, cifre invariate](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Associazione svedese delle assicurazioni e Agenzia svedese delle pensioni, standard per le previsioni pensionistiche](<https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/>)**\\
Quanto può rendere un fondo azionario.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/)

**[Legge 2026:226 sui limiti ai mutui casa](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/>)**\\
Regole su mutuo sul prezzo e rimborso.\\
[Condizioni: testo di legge ufficiale, riuso libero](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/)

**[Autorità svedese per la cartografia, il catasto e la registrazione (Lantmäteriet), imposta di bollo](<https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/>)**\\
Citata nelle note: gli appartamenti in cooperativa non la pagano.\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/)

**Per diversi di questi paesi**

**[Autorità europea degli strumenti finanziari e dei mercati, costi e rendimenti dei prodotti di investimento al dettaglio, 2025](<https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf>)**\\
Un rendimento passato a 10 anni dei fondi azionari, al netto dei costi (Spagna, Portogallo, Austria, Polonia).\\
[Condizioni: nessuna licenza aperta; cifra citata con fonte e link](https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf)

</details>

<details>
<summary><strong>Luoghi</strong></summary>

**[GeoNames](<https://www.geonames.org/>)**\\
Coordinate delle città, ridotte a quelle usate dal sito.\\
[Condizioni: CC BY 4.0](https://www.geonames.org/about.html)

</details>

<details>
<summary><strong>Altri documenti citati</strong></summary>

Le affermazioni su cosa conta il dato sui prezzi di ogni Paese hanno il loro link e la frase citata nei
file di dati del progetto: documenti di metodo e pagine degli uffici qui sopra, e UNECE. Le regole su prestiti, spese e tasse
dello strumento sulla casa hanno una citazione scritta, tra cui leggi tedesche, leggi fiscali cantonali svizzere, i requisiti
dell’Associazione svizzera dei banchieri per i mutui e i limiti della Reserve Bank of India. Quei testi restano dei loro autori; le
loro condizioni non sono state verificate una per una.

</details>

## Grafica, carattere e software

<details>
<summary><strong>Ricerche e linee guida</strong></summary>

Le definizioni seguono le note sulla confrontabilità nella documentazione del progetto, che si basano sulle definizioni del lavoro dell’ILO,
sulle classificazioni ISCO-08 per le professioni e ISCED per l’istruzione, e sulle categorie di prezzo COICOP.

Il disegno delle pagine ha preso spunto dai lavori qui sotto.

### Grafici chiari

- [Franconeri, Padilla, Shah, Zacks e Hullman, The Science of Visual Data Communication (2021)](https://par.nsf.gov/servlets/purl/10350294)
- [Ajani e colleghi, sui grafici essenziali e mirati](https://par.nsf.gov/servlets/purl/10350268)
- [Borkin e colleghi, Beyond Memorability (2016)](https://vcg.seas.harvard.edu/publications/20150101-beyond-memorability-visualization-recognition-and-recall/paper)
- [Kong e colleghi, su titoli dei grafici e memoria (2019)](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1145/3290605.3300576?fields=title,abstract)

### Parole, decorazione, racconto e movimento

- [Stokes e colleghi, sul testo nei grafici a linee (2022)](https://arxiv.org/html/2208.01780v3)
- [Bateman e colleghi, sugli abbellimenti nei grafici (2010)](https://sites.stat.columbia.edu/gelman/communication/Bateman2010.pdf)
- [Segel e Heer, Narrative Visualization (2010)](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf)
- [Tversky e colleghi, sull’animazione (2002)](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf)

### Come si legge una pagina

- [Nielsen Norman Group, quanto poco leggono gli utenti](https://www.nngroup.com/articles/how-little-do-users-read/)
- [Nielsen Norman Group, scorrimento e attenzione](https://www.nngroup.com/articles/scrolling-and-attention/)
- [Datawrapper, il testo nelle visualizzazioni di dati](https://www.datawrapper.de/blog/text-in-data-visualizations/)

### Esempi di grafici pubblicati

- [Financial Times, Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md)
- [Pew Research Center, grafici pubblicati](https://www.pewresearch.org/short-reads/2026/08/19/after-a-long-fade-is-teen-summer-employment-in-the-us-rebounding/)
- [Our World in Data, grafici pubblicati](https://ourworldindata.org/grapher/unemployment-rate-for-young-people)

</details>

<details>
<summary><strong>Carattere tipografico</strong></summary>

Ridotto ai caratteri latini e devanagari usati dal sito e servito dal sito stesso.

[Instrument Sans](https://github.com/Instrument/instrument-sans), Copyright 2022 The Instrument Sans Project Authors.

[Noto Sans Devanagari](https://github.com/notofonts/devanagari), Copyright 2022 The Noto Project Authors.

[SIL Open Font License 1.1](/fonts/OFL.txt)

</details>

<details>
<summary><strong>Software open source</strong></summary>

Ognuno mantiene la propria licenza.

**Sito:** Astro, React, Tailwind CSS, Zod, clsx e tailwind-merge (MIT).

**Elaborazione dei dati:** Python; Pydantic (MIT), pypdf e xlrd (BSD), certifi (MPL 2.0).

**Compilazione e test:** TypeScript e Playwright (Apache 2.0); Vitest, pytest, Ruff e Astro check (MIT);
Wrangler (MIT o Apache 2.0).

</details>
`,
  licences: { code: "Licenza completa del codice", content: "Licenza completa di testi, grafici e dati raccolti" },

  data: {
    "Gross monthly earnings of all employees, full-time, part-time and marginal, including special payments (nominal wage index).":
      "Retribuzioni lorde mensili di tutti i dipendenti, a tempo pieno, parziale e marginale, con le mensilità aggiuntive (indice dei salari nominali).",
    "All-worker pay, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100. The office links the old and new survey over 2022 and says the break cannot be fully removed.":
      "Paga di tutti i lavoratori, non 25-34: la serie ILO si ferma al 2022. Riportato a 2019 = 100. L’ufficio raccorda la vecchia e la nuova indagine sul 2022 e dice che l’interruzione non si può eliminare del tutto.",
    "Rebased so that 2019 = 100. October 2025 was never collected, so 2026 is January to the newest quarter against the same months of 2019. 2025 is the bureau's own annual average.":
      "Riportato a 2019 = 100. L’ottobre 2025 non è mai stato rilevato, quindi il 2026 va da gennaio all’ultimo trimestre, contro gli stessi mesi del 2019. Il 2025 è la media annua dell’ufficio stesso.",
    "Pay after prices, all ages":
      "Paga al netto dei prezzi, tutte le età",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff. The 2026 figure is provisional.":
      "Età 22-29 dalle statistiche nazionali. Riportato a 2019 = 100. 2021: nuova classificazione delle professioni (SOC 2020) nella ponderazione; l’ONS ha pubblicato il 2021 con la vecchia e la nuova. Il 2020 e il 2021 comprendono i dipendenti sospesi temporaneamente. Il dato del 2026 è provvisorio.",
    "Eurostat labour cost index, wages and salaries per hour worked, gross, all ages, industry, construction and services (NACE B to S), public sector included in most of them.":
      "Indice del costo del lavoro di Eurostat, retribuzioni per ora lavorata, lorde, tutte le età, industria, costruzioni e servizi (NACE da B a S), con il settore pubblico nella maggior parte.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      "Paga oraria di tutti i lavoratori, non 25-34: l’indagine è cambiata nel 2021 e nel 2024. Riportato a 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      "Paga oraria di tutti i lavoratori, non 25-34: la serie ILO si ferma al 2020. Riportato a 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.":
      "Paga oraria di tutti i lavoratori, non 25-34: i dati ILO per i 25-34 vengono da un’indagine annuale sui redditi (EU-SILC), alcuni in euro. Riportato a 2019 = 100.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      "Paga oraria di tutti i lavoratori, non 25-34: l’indagine è cambiata nel 2021. Riportato a 2019 = 100.",
    "National consumer price index. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent).":
      "Indice nazionale dei prezzi al consumo. Il CPI-U conta i costi di chi possiede casa come un affitto figurativo.",
    "Rebased so that 2019 = 100. October 2025 was not collected; 2025 is the bureau's own annual average.":
      "Riportato a 2019 = 100. L’ottobre 2025 non è stato rilevato; il 2025 è la media annua dell’ufficio stesso.",
    "National consumer price index. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      "Indice nazionale dei prezzi al consumo. L’indice canadese conta direttamente i costi dei proprietari: interessi del mutuo, costo di sostituzione e imposta sugli immobili, quindi i rialzi dei tassi del 2022-2023 lo hanno spinto in su.",
    "National consumer price index. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      "Indice nazionale dei prezzi al consumo. L’indice cinese dà poco peso alla casa; l’abitazione di proprietà entra come affitto figurativo.",
    "National consumer price index. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice nazionale dei prezzi al consumo. L’indice nazionale tedesco (VPI) conta le case di proprietà come un affitto equivalente; l’indice armonizzato UE (IPCA) no.",
    "National consumer price index. Japan's CPI includes an imputed rent for owner-occupied homes.":
      "Indice nazionale dei prezzi al consumo. L’indice giapponese include un affitto figurativo per le case di proprietà.",
    "National consumer price index. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      "Indice nazionale dei prezzi al consumo. L’indice indiano rileva i prezzi dell’abitazione (affitti) solo nelle città; la casa rurale non è rilevata.",
    "Rebased so that 2019 = 100. The years before 2025 are MOSPI's own linked back series.":
      "Riportato a 2019 = 100. Gli anni prima del 2025 sono la serie raccordata all’indietro da MOSPI.",
    "National consumer price index. For the UK the index is CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      "Indice nazionale dei prezzi al consumo. Per il Regno Unito la Banca mondiale usa il CPIH, che conta i costi dei proprietari come affitto figurativo; i media citano il CPI, che li esclude (3,4% contro 3,9% per il 2025).",
    "National consumer price index. French CPI leaves out owner-occupied housing.":
      "Indice nazionale dei prezzi al consumo. L’indice francese esclude l’abitazione di proprietà.",
    "National consumer price index. Italian CPI leaves out owner-occupied housing.":
      "Indice nazionale dei prezzi al consumo. L’indice italiano esclude l’abitazione di proprietà.",
    "National consumer price index. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      "Indice nazionale dei prezzi al consumo. L’IPCA copre le famiglie urbane di 16 aree che guadagnano da 1 a 40 salari minimi; solo affitti, nessun costo dei proprietari.",
    "National consumer price index. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      "Indice nazionale dei prezzi al consumo. L’indice svizzero conta le case di proprietà come un affitto equivalente, quindi gli affitti pesano molto. I premi dell’assicurazione sanitaria obbligatoria, saliti molto, non ci sono.",
    "National consumer price index. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Indice nazionale dei prezzi al consumo. L’indice irlandese conta i costi dei proprietari tramite gli interessi del mutuo, quindi i rialzi dei tassi del 2022-2023 l’hanno alzato; l’indice armonizzato UE (IPCA) li esclude.",
    "National consumer price index. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Indice nazionale dei prezzi al consumo. L’indice nazionale austriaco conta parte dei costi di chi vive in casa propria, ma non l’acquisto di una casa.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Austria's own 12-month change on the same month of 2025.":
      "Riportato a 2019 = 100. I mesi del 2026 seguono la variazione a 12 mesi di Statistics Austria sullo stesso mese del 2025.",
    "National consumer price index. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice nazionale dei prezzi al consumo. L’indice olandese conta le case abitate dai proprietari come un affitto equivalente; l’indice armonizzato UE (IPCA) no.",
    "National consumer price index. Spanish CPI leaves out owner-occupied housing.":
      "Indice nazionale dei prezzi al consumo. L’indice spagnolo esclude la casa abitata dal proprietario.",
    "National consumer price index. Portuguese CPI leaves out owner-occupied housing.":
      "Indice nazionale dei prezzi al consumo. L’indice portoghese esclude la casa abitata dal proprietario.",
    "National consumer price index. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Indice nazionale dei prezzi al consumo. L’indice svedese conta direttamente i costi dei proprietari, tra cui interessi del mutuo e deprezzamento, quindi i rialzi dei tassi del 2022-2023 l’hanno alzato.",
    "National consumer price index. Polish CPI leaves out owner-occupied housing.":
      "Indice nazionale dei prezzi al consumo. L’indice polacco esclude la casa abitata dal proprietario.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Poland's own 12-month change on the same month of 2025.":
      "Riportato a 2019 = 100. I mesi del 2026 seguono la variazione a 12 mesi dell’ufficio polacco sullo stesso mese del 2025.",
    "BIS selected residential property prices, nominal, quarterly; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: case esistenti, per abitazione, destagionalizzati (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, quarterly; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: Residential Property Price Index fino al 2021, MLS Home Price Index dal 2022.",
    "BIS selected residential property prices, nominal, quarterly; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; 70 città: case esistenti in 70 città grandi e medie (BRI dagli indici cittadini NBS).",
    "BIS selected residential property prices, nominal, quarterly; national: Destatis House Price Index, all dwellings.":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: indice Destatis dei prezzi delle case, tutte le abitazioni.",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (MLIT).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, corretti per la qualità (MLIT).",
    "BIS selected residential property prices, nominal, quarterly; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; 10 città, poi 18: case nuove ed esistenti in 10 città fino al 1° trimestre 2022, in 18 città dal 2° trimestre 2022 (RBI).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, per dwelling (ONS).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, per abitazione (ONS).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (INSEE).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, corretti per la qualità (INSEE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, corretti per la qualità (Banca d’Italia, Istat).",
    "BIS selected residential property prices, nominal, quarterly; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; aree metropolitane: case nuove ed esistenti nelle aree metropolitane (Banca centrale del Brasile).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, corretti per la qualità, case comprate con un mutuo (Ufficio federale di statistica).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, a parità di qualità (Ufficio di statistica dell’Irlanda, CSO).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Central Bank of Austria).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni (Banca centrale d’Austria).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, a parità di qualità (Ufficio di statistica dei Paesi Bassi, CBS, NVM).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, a parità di qualità (Eurostat su dati INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, based on sales (INE).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni, in base alle vendite (INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Statistics Sweden).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: tutte le abitazioni (Ufficio di statistica della Svezia, SCB).",
    "BIS selected residential property prices, nominal, quarterly; national: new and existing flats only (Statistics Poland).":
      "BRI, prezzi selezionati delle abitazioni, nominali, trimestrali; nazionale: solo appartamenti nuovi ed esistenti (Ufficio di statistica della Polonia, GUS).",
    "BLS CPI-U rent of primary residence, monthly.":
      "Affitto dell’abitazione principale, BLS CPI-U, mensile.",
    "Statistics Canada CPI rent, monthly.":
      "Indice degli affitti di Statistics Canada, mensile.",
    "OECD CPI CP041 actual rentals for housing, national index, monthly.":
      "IPC OCSE CP041, affitti effettivi delle abitazioni, indice nazionale, mensile.",
    "Statistics Bureau CPI national rent (家賃), monthly.":
      "Affitto nazionale (家賃) nell’indice dei prezzi dell’ufficio di statistica, mensile.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals. The 2012 base ends in December 2025 and is not chained to the 2024 base.":
      "Riportato a 2019 = 100. Gruppo abitazione, non gli affitti effettivi (COICOP 04.1). La base 2012 finisce a dicembre 2025 e non è raccordata alla base 2024.",
    "ONS CPI 04.1 actual rentals for housing, monthly.":
      "IPC ONS 04.1, affitti effettivi delle abitazioni, mensile.",
    "Eurostat harmonised CPI CP041 actual rentals for housing, monthly.":
      "IPC armonizzato di Eurostat CP041, affitti effettivi delle abitazioni, mensile.",
    "IBGE IPCA residential rent, monthly changes chained to an index.":
      "Affitti abitativi dell’IPCA dell’IBGE, variazioni mensili concatenate in un indice.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest.":
      "Riportato a 2019 = 100. Per l’Irlanda non si usa la serie OCSE: contiene anche gli interessi sul mutuo.",
    "Rebased so that 2019 = 100. The national rent series the OECD carries stops at December 2025.":
      "Riportato a 2019 = 100. La serie nazionale degli affitti dell’OCSE si ferma a dicembre 2025.",
    "Yearly pay per full-time job":
      "Retribuzione annua per posto a tempo pieno",
    "OECD average annual wage: national-accounts wage bill per full-time-equivalent employee, gross, mean, all ages and sectors. Part-time work is counted as a share of a full-time job, so a shift to part-time does not lower it.":
      "Salario medio annuo OCSE: massa salariale della contabilità nazionale per dipendente equivalente a tempo pieno, lordo, media, tutte le età e i settori. Il part-time conta come quota di un posto a tempo pieno, quindi il passaggio al part-time non lo abbassa.",
    "All-worker fallback, not 25-34: the survey changed in 2020, 2025. Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: l’indagine è cambiata nel 2020 e nel 2025. Ricalcolato con 2019 = 100.",
    "Labour Force Survey: usual gross pay of employees, mean, full- and part-time, monthly as derived by the ILO.":
      "Indagine sulle forze di lavoro: retribuzione lorda abituale dei dipendenti, media, tempo pieno e parziale, resa mensile dall’ILO.",
    "Ages 25-34 from ILOSTAT. Rebased so that 2019 = 100.":
      "Età 25-34 da ILOSTAT. Ricalcolato con 2019 = 100.",
    "NBS average yearly wage of employed persons in urban NON-PRIVATE units (state, collective, joint-stock and foreign-invested units with 5 or more staff), gross, mean, all ages. Private firms, the self-employed and rural work are left out.":
      "Salario medio annuo dell’ufficio nazionale di statistica cinese (NBS) per gli occupati in unità urbane NON PRIVATE (statali, collettive, per azioni e a capitale estero con almeno 5 addetti), lordo, media, tutte le età. Imprese private, autonomi e lavoro rurale sono esclusi.",
    "All-worker fallback, not 25-34: no 25-34 pay series is published. 2020 and 2022 are read from the next year's release (figure minus its increase). Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: non è pubblicata una serie sugli stipendi a 25-34 anni. 2020 e 2022 sono letti dalla pubblicazione dell’anno successivo (cifra meno il suo aumento). Ricalcolato con 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: la serie ILO si ferma al 2022. Ricalcolato con 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO publishes no 25-34 earnings series. Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: l’ILO non pubblica una serie sulle retribuzioni a 25-34 anni. Ricalcolato con 2019 = 100.",
    "Periodic Labour Force Survey: earnings of employees (regular salaried and casual), mean. The self-employed, about half of Indian workers, are not in it.":
      "Indagine periodica sulle forze di lavoro: guadagni dei dipendenti (fissi e occasionali), media. Gli autonomi, circa metà dei lavoratori indiani, non ci sono.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100.":
      "Età 25-34 da ILOSTAT, mantenuta anche se l’indagine è cambiata nel 2025: non c’è una serie su tutti i lavoratori su cui ripiegare. Ricalcolato con 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series has no 2019 figure. Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: la serie ILO non ha il dato del 2019. Ricalcolato con 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: l’indagine è cambiata nel 2021 e nel 2024. Ricalcolato con 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: la serie ILO si ferma al 2020. Ricalcolato con 2019 = 100.",
    "Continuous PNAD: usual gross pay of employees from the main job, mean, full- and part-time.":
      "PNAD continua: retribuzione lorda abituale dei dipendenti dal lavoro principale, media, tempo pieno e parziale.",
    "All-worker fallback, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.": "Ripiego su tutti i lavoratori, non 25-34: i dati ILO a 25-34 anni vengono da un’indagine annuale sui redditi (EU-SILC), alcuni in euro. Ricalcolato con 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      "Ripiego su tutti i lavoratori, non 25-34: l’indagine è cambiata nel 2021. Ricalcolato con 2019 = 100.",
    "World Bank consumer price index, annual average. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent). The World Bank series ends in 2024; 2025 is carried forward with BLS CPI-U, the same index.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. Il CPI-U conta i costi di chi possiede casa come un affitto figurativo. La serie della Banca mondiale finisce nel 2024; il 2025 è prolungato con il CPI-U del BLS, lo stesso indice.",
    "Rebased so that 2019 = 100. 2025 carried forward with BLS CPI-U (the World Bank series ends earlier).":
      "Ricalcolato con 2019 = 100. 2025 prolungato con il CPI-U del BLS (la serie della Banca mondiale finisce prima).",
    "World Bank consumer price index, annual average. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice canadese conta direttamente i costi dei proprietari: interessi del mutuo, costo di sostituzione e imposta sugli immobili, quindi i rialzi dei tassi del 2022-2023 lo hanno spinto in su.",
    "Rebased so that 2019 = 100.":
      "Ricalcolato con 2019 = 100.",
    "World Bank consumer price index, annual average. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice cinese dà poco peso alla casa; l’abitazione di proprietà entra come affitto figurativo.",
    "World Bank consumer price index, annual average. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice nazionale tedesco (VPI) conta le case di proprietà come un affitto equivalente; l’indice armonizzato UE (IPCA) no.",
    "World Bank consumer price index, annual average. Japan's CPI includes an imputed rent for owner-occupied homes.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice giapponese include un affitto figurativo per le case di proprietà.",
    "World Bank consumer price index, annual average. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice indiano rileva i prezzi dell’abitazione (affitti) solo nelle città; la casa rurale non è rilevata.",
    "World Bank consumer price index, annual average. For the UK the World Bank carries CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. Per il Regno Unito la Banca mondiale usa il CPIH, che conta i costi dei proprietari come affitto figurativo; i media citano il CPI, che li esclude (3,4% contro 3,9% per il 2025).",
    "World Bank consumer price index, annual average. French CPI leaves out owner-occupied housing.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice francese esclude l’abitazione di proprietà.",
    "World Bank consumer price index, annual average. Italian CPI leaves out owner-occupied housing.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice italiano esclude l’abitazione di proprietà.",
    "World Bank consumer price index, annual average. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’IPCA copre le famiglie urbane di 16 aree che guadagnano da 1 a 40 salari minimi; solo affitti, nessun costo dei proprietari.",
    "World Bank consumer price index, annual average. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice svizzero conta le case di proprietà come un affitto equivalente, quindi gli affitti pesano molto. I premi dell’assicurazione sanitaria obbligatoria, saliti molto, non ci sono.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: case esistenti, per abitazione, destagionalizzati (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: Residential Property Price Index fino al 2021, MLS Home Price Index dal 2022.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; 70 città: case esistenti in 70 città grandi e medie (BRI dagli indici cittadini NBS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Destatis House Price Index, all dwellings.":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: indice Destatis dei prezzi delle case, tutte le abitazioni.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (MLIT).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, corretti per la qualità (MLIT).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; 10 città, poi 18: case nuove ed esistenti in 10 città fino al 1° trimestre 2022, in 18 città dal 2° trimestre 2022 (RBI).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, per dwelling (ONS).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, per abitazione (ONS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (INSEE).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, corretti per la qualità (INSEE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, corretti per la qualità (Banca d’Italia, Istat).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; aree metropolitane: case nuove ed esistenti nelle aree metropolitane (Banca centrale del Brasile).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      "Prezzi selezionati delle case della BRI, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, corretti per la qualità, case comprate con un mutuo (Ufficio federale di statistica).",
    "BLS CPI-U rent of primary residence, annual average.":
      "Affitto della residenza principale nel CPI-U del BLS, media annua.",
    "Statistics Canada CPI rent, annual mean of the monthly index.":
      "Affitti nell’indice dei prezzi di Statistics Canada, media annua dell’indice mensile.",
    "OECD CPI CP041 actual rentals for housing, annual index.":
      "OCSE, indice dei prezzi CP041 (affitti effettivi per abitazione), indice annuo.",
    "Statistics Bureau CPI national rent (家賃), annual mean.":
      "Affitti nazionali (家賃) nell’indice dei prezzi dell’ufficio di statistica, media annua.",
    "2015-base and 2020-base files spliced on 2020, then rebased so that 2019 = 100.":
      "Serie in base 2015 e base 2020 unite sul 2020, poi ricalcolate con 2019 = 100.",
    "MOSPI CPI Housing group, Urban, All India. Rural Housing is unpublished.":
      "Gruppo Abitazione dell’indice dei prezzi del MOSPI, urbano, tutta l’India. L’abitazione rurale non è pubblicata.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals.":
      "Ricalcolato con 2019 = 100. Abitazione, non gli affitti effettivi COICOP 04.1.",
    "ONS CPI 04.1 actual rentals for housing, annual index.":
      "Indice dei prezzi ONS 04.1, affitti effettivi per abitazione, indice annuo.",
    "IBGE IPCA residential rent, monthly changes chained to an index, then annual mean.":
      "Affitti residenziali nell’IPCA dell’IBGE, variazioni mensili concatenate in un indice, poi media annua.",
    "Monthly changes chained from January 2019, then rebased so that 2019 = 100.":
      "Variazioni mensili concatenate da gennaio 2019, poi ricalcolate con 2019 = 100.",
    "Notary and land registry fees under the GNotKG fee law, about 1.5-2% of the price":
      "Notaio e registro immobiliare secondo la legge sulle tariffe GNotKG, circa 1,5-2% del prezzo",
    "Agent fee: by law (BGB sections 656c-656d) a buyer of a flat or house pays at most half; usually 3.57% of the price, VAT included, lower in some states (about 2.98% in Bremen and Hesse)":
      "Agenzia: per legge (BGB, articoli 656c-656d) chi compra un appartamento o una casa paga al massimo metà; di solito il 3,57% del prezzo, IVA inclusa, meno in alcuni Länder (circa 2,98% a Brema e in Assia)",
    "Grunderwerbsteuer rate set by each state (Grunderwerbsteuergesetz section 11 and state laws)":
      "Aliquota della Grunderwerbsteuer (imposta d’acquisto) fissata da ogni Land (legge sull’imposta, articolo 11, e leggi dei Länder)",
    "Typical German initial repayment (Tilgung): 2% of the loan a year, on top of interest":
      "Rimborso iniziale tipico in Germania (Tilgung): 2% del mutuo l’anno, oltre agli interessi",
    "Our assumption: fixed for 10 years. The rate shown is for loans fixed for over 10 years; the borrower may leave after 10 years (BGB section 489)":
      "Nostra ipotesi: tasso fisso per 10 anni. Il tasso mostrato è per mutui fissi per oltre 10 anni; chi ha il mutuo può uscirne dopo 10 anni (BGB, articolo 489)",
    "Assumption: the seller pays the same agent fee as the buyer":
      "Ipotesi: chi vende paga la stessa commissione d’agenzia di chi compra",
    "Bank of England and FCA, policy statement PS19/26, October 2026: a loan of 4.5 times yearly pay before tax or more counts as high, and such loans should stay within 15% of new lending. Some lenders go higher for some buyers":
      "Bank of England e FCA, documento PS19/26, ottobre 2026: un mutuo di 4,5 volte lo stipendio lordo annuo o più è considerato alto, e questi mutui devono restare entro il 15% dei nuovi prestiti. Alcune banche vanno oltre per alcuni acquirenti",
    "A 10% deposit. English Housing Survey 2025-26: 63% of first-time buyers put down less than 20%. 5% is possible at a higher rate":
      "Anticipo del 10%. English Housing Survey 2025-26: il 63% di chi compra la prima casa anticipa meno del 20%. Con il 5% si può, a un tasso più alto",
    "A 30-year loan. English Housing Survey 2025-26: 62% of first-time buyers with a mortgage took 30 years or more":
      "Mutuo di 30 anni. English Housing Survey 2025-26: il 62% di chi compra la prima casa con un mutuo lo ha preso di 30 anni o più",
    "The Bank of England rate shown is for loans fixed for 5 years":
      "Il tasso della Bank of England mostrato è per mutui fissi per 5 anni",
    "Assumption: agent and legal fees of about 2% of the price when selling":
      "Ipotesi: agenzia e spese legali di circa il 2% del prezzo quando si vende",
    "The rate of the 30-year fixed mortgage never changes":
      "Il tasso del mutuo fisso di 30 anni non cambia mai",
    "US consumer regulator CFPB: consider keeping the mortgage at 28 to 35% of pay before tax":
      "L’autorità USA per i consumatori finanziari (CFPB): meglio tenere il mutuo tra il 28 e il 35% dello stipendio lordo",
    "The rate shown is for a mortgage fixed for 10 years":
      "Il tasso mostrato è per un mutuo fisso per 10 anni",
    "Typical Swiss bank expectation: own funds of 20% of the price, as banks lend up to 80%":
      "Di solito le banche svizzere chiedono mezzi propri pari al 20% del prezzo, perché prestano fino all’80%",
    "Swiss Bankers Association minimum requirements for mortgages, recognised by the regulator FINMA: at least 10% own funds, measured on the value the bank accepts for the home; money from the workplace pension does not count towards it":
      "Requisiti minimi per i mutui dell’Associazione svizzera dei banchieri, riconosciuti dall’autorità di vigilanza FINMA: almeno il 10% di mezzi propri, sul valore che la banca accetta per la casa; i soldi della cassa pensione del lavoro non contano",
    "Swiss Bankers Association minimum requirements: the loan must fall to two thirds of the value the bank accepts for the home":
      "Requisiti minimi dell’Associazione svizzera dei banchieri: il mutuo deve scendere a due terzi del valore che la banca riconosce alla casa",
    "Swiss Bankers Association minimum requirements: two thirds must be reached within 15 years":
      "Requisiti minimi dell’Associazione svizzera dei banchieri: i due terzi vanno raggiunti entro 15 anni",
    "Typical notary and land registry fees, about 0.2% (Zurich) to 0.7% of the price; set by each canton":
      "Notaio e registro fondiario, di solito da circa 0,2% (Zurigo) a 0,7% del prezzo; li fissa ogni Cantone",
    "Canton of Zurich: no property transfer tax since 2005":
      "Cantone di Zurigo: nessuna imposta sul passaggio di proprietà dal 2005",
    "Canton of Geneva registration duty (LDE art. 33): 3%; a rebate for lower-priced main homes (Casatax) is not counted":
      "Imposta di registro del Cantone di Ginevra (LDE art. 33): 3%; lo sconto per prime case meno care (Casatax) non è contato",
    "Typical Swiss agent fee paid by the seller, 2-3% of the price":
      "Commissione d’agenzia tipica in Svizzera pagata da chi vende, 2-3% del prezzo",
    "Most Indian home loans have a floating rate, which can change at any time":
      "La maggior parte dei mutui indiani ha un tasso variabile, che può cambiare in qualsiasi momento",
    "Reserve Bank of India loan-to-value cap: up to 90% of the price for loans up to Rs 30 lakh":
      "Limite della Reserve Bank of India sul rapporto mutuo-valore: fino al 90% del prezzo per mutui fino a 30 lakh di rupie",
    "Reserve Bank of India loan-to-value cap: up to 80% for loans of Rs 30-75 lakh":
      "Limite della Reserve Bank of India sul rapporto mutuo-valore: fino all’80% per mutui da 30 a 75 lakh di rupie",
    "Reserve Bank of India loan-to-value cap: up to 75% for loans above Rs 75 lakh":
      "Limite della Reserve Bank of India sul rapporto mutuo-valore: fino al 75% per mutui oltre 75 lakh di rupie",
    "Income tax, new regime, tax year 2025-26: standard deduction for employees, taken off yearly pay before the bands":
      "Imposta sul reddito, nuovo regime, anno fiscale 2025-26: deduzione standard per i dipendenti, tolta dallo stipendio annuo prima degli scaglioni",
    "Income tax, new regime, tax year 2025-26: no tax up to Rs 12 lakh of taxable income; just above it, never more tax than the income over the limit":
      "Imposta sul reddito, nuovo regime, anno fiscale 2025-26: nessuna imposta fino a 12 lakh di rupie di reddito imponibile; appena sopra, l’imposta non supera mai il reddito oltre il limite",
    "Health and education cess: 4% on top of the income tax":
      "Contributo per salute e istruzione: 4% in più sull’imposta sul reddito",
    "Assumption: agent fee of 2% when selling; no official figure found":
      "Ipotesi: commissione d’agenzia del 2% quando si vende; nessun dato ufficiale trovato",
    "new housing loan, rate fixed over 10 years":
      "nuovo mutuo casa, tasso fisso oltre 10 anni",
    "loan of up to 75% of the price, rate fixed for 5 years":
      "mutuo fino al 75% del prezzo, tasso fisso per 5 anni",
    "mortgage with the rate fixed for 10 years":
      "mutuo con tasso fisso per 10 anni",
    "new housing loan, average across commercial banks":
      "nuovo mutuo casa, media delle banche commerciali",
    "average full-time job in the whole country":
      "lavoro medio a tempo pieno in tutto il Paese",
    "Current Population Survey: median usual weekly pay of full-time wage and salary workers aged 25 to 34, gross.": "Indagine sulla popolazione: retribuzione settimanale abituale mediana dei dipendenti a tempo pieno di 25–34 anni, lorda.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100.": "Età 25–34 dalle statistiche nazionali. Indice con 2019 = 100.",
    "Basic Survey on Wage Structure: mean pay of full-time employees aged 25 to 34 at private firms of 10 or more, June pay times 12 plus bonuses.": "Indagine di base sui salari: retribuzione media dei dipendenti a tempo pieno di 25–34 anni in imprese private con almeno 10 addetti, paga di giugno per 12 più premi.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the ministry re-worked 2019 on it (all-age scheduled pay 306.0 thousand yen against 307.7 first published). The 2019 figure here is the first published one.": "Età 25–34 dalle statistiche nazionali. Indice con 2019 = 100. 2020: nuovo metodo di stima; il ministero ha ricalcolato il 2019 con esso (paga fissa di tutte le età: 306,0 mila yen contro 307,7 pubblicati all’inizio). Il dato del 2019 qui è il primo pubblicato.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the 2019 figure here is the ministry's own re-working of 2019 on it.": "Età 25–34 dalle statistiche nazionali. Indice con 2019 = 100. 2020: nuovo metodo di stima; il dato del 2019 è il ricalcolo del ministero stesso con quel metodo.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2023: new table: the survey's upper age limit rose from 66 to 68, which does not touch ages 25 to 34.": "Età 25–34 dalle statistiche nazionali. Indice con 2019 = 100. 2023: nuova tabella: il limite d’età dell’indagine è salito da 66 a 68 anni, senza effetto sui 25–34 anni.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100. It ends before 2025, when the survey changed with no link to the old figures.": "Età 25–34 di ILOSTAT, mantenute anche se l’indagine è cambiata nel 2025: non esiste una serie su tutti i lavoratori da usare al suo posto. Indice con 2019 = 100. Si ferma prima del 2025, quando l’indagine è cambiata senza raccordo con i vecchi dati.",
    "Annual Survey of Hours and Earnings: median gross annual pay of full-time employees aged 22 to 29 in the same job for over a year.": "Indagine annuale su ore e retribuzioni: retribuzione lorda annua mediana dei dipendenti a tempo pieno di 22–29 anni nello stesso posto da più di un anno.",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff.": "Età 22–29 dalle statistiche nazionali. Indice con 2019 = 100. 2021: nuova classificazione delle professioni (SOC 2020) nella ponderazione; l’ONS ha pubblicato il 2021 con la vecchia e la nuova. Il 2020 e il 2021 comprendono lavoratori in cassa integrazione.",
    "Salary structure statistics: mean monthly salary at full time of employees aged 25 to 34, all sectors.": "Statistica sulla struttura delle retribuzioni: stipendio mensile medio a tempo pieno dei dipendenti di 25–34 anni, tutti i settori.",
    "full-time employees in social insurance, trainees left out, median gross monthly pay times 12": "dipendenti a tempo pieno assicurati, apprendisti esclusi, retribuzione lorda mensile mediana per 12",
    "full-time employees aged 22 to 29, median gross annual pay (same job over a year)": "dipendenti a tempo pieno di 22–29 anni, retribuzione lorda annua mediana (stesso posto da un anno)",
    "new conventional home-purchase loans, all terms (average contract rate, quarterly)": "nuovi mutui ordinari per l’acquisto, tutte le durate (tasso medio di contratto, trimestrale)",
    "full-time wage and salary workers aged 25 to 34, median usual weekly pay times 52": "dipendenti a tempo pieno di 25–34 anni, retribuzione settimanale abituale mediana per 52",
    "employees aged up to 29, median gross monthly pay at full time, times 12": "dipendenti fino a 29 anni, retribuzione lorda mensile mediana a tempo pieno, per 12",
    "average salaried job in a city of over a million":
      "lavoro dipendente medio in una città con oltre un milione di abitanti",
    "Bureau of Labor Statistics":
      "Bureau of Labor Statistics",
    "Statistics Canada":
      "Statistics Canada",
    "National Bureau of Statistics":
      "Ufficio nazionale di statistica",
    "Destatis":
      "Destatis",
    "Statistics Bureau":
      "Ufficio di statistica",
    "Statistics ministry (MoSPI)":
      "Ministero della Statistica (MoSPI)",
    "Office for National Statistics":
      "Office for National Statistics",
    "Insee":
      "Insee",
    "Istat":
      "Istat",
    "IBGE":
      "IBGE",
    "Federal Statistical Office":
      "Ufficio federale di statistica",
    "Rent":
      "Affitto",
    "What owners’ homes would rent for":
      "Quanto renderebbero in affitto le case di proprietà",
    "Health insurance you buy":
      "Assicurazione sanitaria che paghi tu",
    "Buying a home":
      "Comprare casa",
    "Home-loan interest":
      "Interessi sul mutuo",
    "Owners’ real costs, with loan interest":
      "Costi reali dei proprietari, con interessi sul mutuo",
    "Health insurance":
      "Assicurazione sanitaria",
    "A cost for owners’ homes":
      "Un costo per le case di proprietà",
    "Private health insurance":
      "Assicurazione sanitaria privata",
    "Public health insurance":
      "Assicurazione sanitaria pubblica",
    "Rent, urban areas only":
      "Affitto, solo aree urbane",
    "What owners’ homes in urban areas would rent for":
      "Quanto renderebbero in affitto le case di proprietà nelle aree urbane",
    "Housing in villages":
      "Case nei villaggi",
    "Rural areas":
      "Zone rurali",
    "People who live alone":
      "Persone che vivono da sole",
    "Council tax":
      "Council tax (imposta locale)",
    "National Insurance":
      "National Insurance (contributi britannici)",
    "Top-up health insurance":
      "Assicurazione sanitaria integrativa",
    "Owners’ homes":
      "Case di proprietà",
    "Accident insurance":
      "Assicurazione contro gli infortuni",
    "Private health plans":
      "Piani sanitari privati",
    "Yearly car tax":
      "Bollo auto annuale",
    "Extra hospital insurance":
      "Assicurazione ospedaliera extra",
    "Compulsory health insurance":
      "Assicurazione sanitaria obbligatoria",
    "What you pay yourself is in. What your employer pays is not.":
      "Quello che paghi di tasca tua c’è. Quello che paga il tuo datore di lavoro no.",
    "Eye and dental care are in. Insurance is not.":
      "Ci sono cure oculistiche e dentistiche. L’assicurazione no.",
    "Private insurance is in. Public insurance is not.":
      "L’assicurazione privata c’è. Quella pubblica no.",
    "What you pay into public insurance does not show.":
      "Quello che versi per l’assicurazione pubblica non si vede.",
    "A higher premium does not show.":
      "Un premio più alto non si vede.",
    "Top-up insurance is in. Public insurance is not.":
      "L’assicurazione integrativa c’è. Quella pubblica no.",
    "Accident insurance is in. We found nothing on the rest.":
      "C’è l’assicurazione infortuni. Sul resto non abbiamo trovato nulla.",
    "Private health plans are in.":
      "Ci sono i piani sanitari privati.",
    "Extra hospital insurance is in. The compulsory one is not.":
      "L’assicurazione ospedaliera extra c’è. Quella obbligatoria no.",
    "Hourly pay in private firms":
      "Paga oraria nelle aziende private",
    "Weekly pay, all ages":
      "Paga settimanale, tutte le età",
    "Private firms":
      "Aziende private",
    "All employees, bonuses included":
      "Tutti i dipendenti, premi inclusi",
    "The labour ministry’s pay index":
      "Indice delle paghe del ministero del Lavoro",
    "Salaried men, 2017–18 to 2023–24":
      "Uomini dipendenti, dal 2017–18 al 2023–24",
    "Average weekly pay":
      "Paga settimanale media",
    "Take-home pay in private firms":
      "Paga netta nelle aziende private",
    "Pay set in union contracts":
      "Paghe fissate dai contratti collettivi",
    "Pay from all jobs":
      "Paghe di tutti i lavori",
    "The same mix of jobs each year":
      "Stessi lavori ogni anno",
    "No prices were collected in October 2025: government shutdown.":
      "A ottobre 2025 non sono stati raccolti prezzi: blocco del governo federale.",
    "It does not publish how much each item counts, says the IMF, so nobody outside can check.":
      "Non pubblica quanto pesa ogni voce, dice il Fondo monetario, quindi nessuno da fuori può controllare.",
    "Until February 2026 its shopping list dated from 2011–12.":
      "Fino a febbraio 2026 il suo paniere risaliva al 2011–12.",
    "The news quotes a version without homeowners’ costs: 3.4% in 2025 alone.":
      "I media citano una versione senza i costi dei proprietari: 3,4% nel solo 2025.",
    "Compulsory health insurance is left out.":
      "L’assicurazione sanitaria obbligatoria è esclusa.",
    "World Bank consumer price index, annual average. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice irlandese conta i costi dei proprietari tramite gli interessi del mutuo, quindi i rialzi dei tassi del 2022-2023 l’hanno alzato; l’indice armonizzato UE (IPCA) li esclude.",
    "World Bank consumer price index, annual average. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice nazionale austriaco conta parte dei costi di chi vive in casa propria, ma non l’acquisto di una casa.",
    "World Bank consumer price index, annual average. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice olandese conta le case abitate dai proprietari come un affitto equivalente; l’indice armonizzato UE (IPCA) no.",
    "World Bank consumer price index, annual average. Spanish CPI leaves out owner-occupied housing.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice spagnolo esclude la casa abitata dal proprietario.",
    "World Bank consumer price index, annual average. Portuguese CPI leaves out owner-occupied housing.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice portoghese esclude la casa abitata dal proprietario.",
    "World Bank consumer price index, annual average. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice svedese conta direttamente i costi dei proprietari, tra cui interessi del mutuo e deprezzamento, quindi i rialzi dei tassi del 2022-2023 l’hanno alzato.",
    "World Bank consumer price index, annual average. Polish CPI leaves out owner-occupied housing.":
      "Indice dei prezzi al consumo della Banca mondiale, media annua. L’indice polacco esclude la casa abitata dal proprietario.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BRI, prezzi selezionati delle abitazioni, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, a parità di qualità (Ufficio di statistica dell’Irlanda, CSO).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Central Bank of Austria).":
      "BRI, prezzi selezionati delle abitazioni, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni (Banca centrale d’Austria).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BRI, prezzi selezionati delle abitazioni, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, a parità di qualità (Ufficio di statistica dei Paesi Bassi, CBS, NVM).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BRI, prezzi selezionati delle abitazioni, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, a parità di qualità (Eurostat su dati INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, based on sales (INE).":
      "BRI, prezzi selezionati delle abitazioni, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni, in base alle vendite (INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Statistics Sweden).":
      "BRI, prezzi selezionati delle abitazioni, nominali, media annua di quattro trimestri; nazionale: tutte le abitazioni (Ufficio di statistica della Svezia, SCB).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: new and existing flats only (Statistics Poland).":
      "BRI, prezzi selezionati delle abitazioni, nominali, media annua di quattro trimestri; nazionale: solo appartamenti nuovi ed esistenti (Ufficio di statistica della Polonia, GUS).",
    "Eurostat HICP CP041 actual rentals for housing, annual index.":
      "Eurostat, indice armonizzato UE (IPCA) CP041 affitti effettivi, indice annuo.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest (148.6 in 2025, against 133.6 for rents alone).":
      "Riportato a 2019 = 100. Per l’Irlanda non si usa la serie OCSE: contiene anche gli interessi sul mutuo (148,6 nel 2025, contro 133,6 per i soli affitti).",
    "Our assumption: the loan payment at most 35% of take-home pay. No law sets a limit. Deutsche Bundesbank, Financial Stability Report 2025: new loans take 31% of income on average":
      "Nostra ipotesi: la rata al massimo il 35% dello stipendio netto. Nessuna legge fissa un limite. Deutsche Bundesbank, Rapporto sulla stabilità finanziaria 2025: i nuovi mutui prendono in media il 31% del reddito",
    "Our assumption: own funds of 20% of the price, plus all buying costs. Deutsche Bundesbank, Financial Stability Report 2025: buyers put in a little more than a fifth on average":
      "Nostra ipotesi: fondi propri del 20% del prezzo, più tutte le spese d’acquisto. Deutsche Bundesbank, Rapporto sulla stabilità finanziaria 2025: chi compra mette in media poco più di un quinto",
    "Our assumption: above 40% of take-home pay is too much. No law sets a limit; the regulator BaFin (notice 12/2026) counts 41% of new loans above 40% of income":
      "Nostra ipotesi: oltre il 40% dello stipendio netto è troppo. Nessuna legge fissa un limite; secondo l’autorità BaFin (avviso 12/2026), il 41% dei nuovi mutui supera il 40% del reddito",
    "new home loans to households, all fixation periods (annualised agreed rate)":
      "nuovi mutui alle famiglie per la casa, tutte le durate del tasso (tasso annuo concordato)",
    "average full-time wage, all ages":
      "stipendio medio a tempo pieno, tutte le età",
    "Our assumption, used for every country that sets no such rule: the loan payment at most 35% of take-home pay":
      "Nostra ipotesi per ogni paese senza una regola propria: la rata del mutuo al massimo il 35% dello stipendio netto",
    "Our assumption, used for every country that sets no such rule: above 40% of take-home pay is too much":
      "Nostra ipotesi per ogni paese senza una regola propria: oltre il 40% dello stipendio netto è troppo",
    "Our assumption, used for every country that sets no such rule: own funds of 20% of the price, plus the buying costs":
      "Nostra ipotesi per ogni paese senza una regola propria: capitale proprio del 20% del prezzo, più le spese d’acquisto",
    "Our assumption, used for every country that sets no such rule: a loan over 25 years, repaid in equal monthly amounts":
      "Nostra ipotesi per ogni paese senza una regola propria: un mutuo di 25 anni, rimborsato in rate mensili uguali",
    "Our assumption, used for every country that sets no such rule: the rate stays the same for the first 5 years":
      "Nostra ipotesi per ogni paese senza una regola propria: il tasso resta uguale per i primi 5 anni",
    "Our assumption, used for every country that sets no such rule: taxes and fees when buying of about 5% of the price; the real figure depends on the region and the home":
      "Nostra ipotesi per ogni paese senza una regola propria: imposte e spese d’acquisto di circa il 5% del prezzo; la cifra vera dipende dalla regione e dalla casa",
    "Assumption: agent and legal fees of about 3% of the price when selling":
      "Ipotesi: spese di agenzia e legali di circa il 3% del prezzo alla vendita",
    "Assumption: prices and rents rise with the central bank's inflation goal (European Central Bank, Riksbank, Bank of Canada and Bank of Japan 2%, Narodowy Bank Polski 2.5%, Banco Central do Brasil 3%; China: the government's consumer price goal of about 2%)":
      "Ipotesi: prezzi e affitti salgono con l’obiettivo d’inflazione della banca centrale (Banca centrale europea, Riksbank, Banca del Canada e Banca del Giappone 2%, Narodowy Bank Polski 2,5%, Banco Central do Brasil 3%; Cina: l’obiettivo di prezzo del governo, circa 2%)",
    "new real-estate loans to households, market and regulated rates, without the inflation or reference-rate adjustment added to the balance":
      "nuovi mutui immobiliari alle famiglie, tassi di mercato e regolati, senza l’adeguamento all’inflazione o al tasso di riferimento aggiunto al debito",
    "people aged 25 to 39 with work, average usual monthly earnings from the main job, times 12":
      "persone di 25-39 anni che lavorano, reddito mensile abituale medio dal lavoro principale, per 12",
    "new uninsured mortgage, rate fixed for 5 years or more":
      "nuovo mutuo non assicurato, tasso fisso per 5 anni o più",
    "new personal housing loans (weighted average, quarter's last month)":
      "nuovi mutui alle persone (media ponderata, ultimo mese del trimestre)",
    "average wage in urban non-private units (state and large firms in towns), all ages":
      "salario medio nelle unità urbane non private (Stato e grandi imprese in città), tutte le età",
    "employees aged 25 to 34, part-time and part-year included, mean gross yearly earnings":
      "dipendenti di 25-34 anni, part-time e parte dell’anno inclusi, retribuzione annua lorda media",
    "High Council for Financial Stability (HCSF), decision D-HCSF-2021-7, binding since January 2022: loan payments, insurance included, at most 35% of net income":
      "Alto Consiglio per la stabilità finanziaria (HCSF), decisione D-HCSF-2021-7, vincolante da gennaio 2022: rate del mutuo, assicurazione inclusa, al massimo il 35% del reddito netto",
    "HCSF decision D-HCSF-2021-7: banks may go above 35% for only 20% of their new loans, mostly first homes; we count 35% as the limit":
      "Decisione D-HCSF-2021-7 dell’HCSF: le banche possono superare il 35% solo per il 20% dei nuovi mutui, soprattutto prime case; contiamo il 35% come limite",
    "Our assumption: French banks usually ask for about 10% of the price as own funds, enough to pay the notary fees":
      "Nostra ipotesi: le banche francesi chiedono di solito circa il 10% del prezzo come capitale proprio, quanto basta per le spese notarili",
    "HCSF decision D-HCSF-2021-7: at most 25 years (27 for a new home)":
      "Decisione D-HCSF-2021-7 dell’HCSF: al massimo 25 anni (27 per una casa nuova)",
    "Most French home loans have a rate fixed for the whole loan (Banque de France)":
      "Quasi tutti i mutui francesi hanno un tasso fisso per tutta la durata (Banque de France)",
    "Notaires de France: buying an older home costs about 7% to 8% of the price in transfer taxes and notary fees (about 2% to 3% for a new home)":
      "Notaires de France: comprare una casa usata costa circa il 7-8% del prezzo tra imposte di trasferimento e notaio (circa il 2-3% per una casa nuova)",
    "Our assumption: an agent's fee of about 5% of the price when selling":
      "Nostra ipotesi: una provvigione d’agenzia di circa il 5% del prezzo alla vendita",
    "Central Bank of Ireland mortgage measures: first-time buyers may borrow up to 90% of the price":
      "Regole sui mutui della Banca centrale d’Irlanda: chi compra la prima casa può chiedere fino al 90% del prezzo",
    "Our assumption: a 30-year loan, common for first-time buyers in Ireland":
      "Nostra ipotesi: un mutuo di 30 anni, comune per chi compra la prima casa in Irlanda",
    "Our assumption: the rate is fixed for 4 years":
      "Nostra ipotesi: il tasso è fisso per 4 anni",
    "Our assumption: legal, valuation and survey fees of about 1% of the price":
      "Nostra ipotesi: spese legali, di perizia e di ispezione di circa l’1% del prezzo",
    "Our assumption: agent and legal fees of about 2% of the price when selling":
      "Nostra ipotesi: spese di agenzia e legali di circa il 2% del prezzo alla vendita",
    "Central Bank of Ireland mortgage measures (since January 2023): first-time buyers may borrow up to 4 times their yearly pay before tax; banks may go higher for some loans":
      "Regole sui mutui della Banca centrale d’Irlanda (da gennaio 2023): chi compra la prima casa può chiedere fino a 4 volte lo stipendio annuo lordo; per alcuni mutui le banche possono andare oltre",
    "Irish stamp duty on homes (Revenue): 1% up to €1 million":
      "Imposta di bollo irlandese sulle case (Revenue): 1% fino a 1 milione di €",
    "full-time employees aged 25 to 34, private firms of 10 or more: mean June pay times 12 plus bonuses":
      "dipendenti a tempo pieno di 25-34 anni, imprese private con 10 o più addetti: paga media di giugno per 12 più bonus",
    "people aged 25 to 34 with a wage, part-time and part-year included, median yearly wage":
      "persone di 25-34 anni con uno stipendio, part-time e parte dell’anno inclusi, stipendio annuo mediano",
    "Our assumption: the loan payment at most 35% of take-home pay. Dutch lenders follow tables set each year by the government (Nibud housing-cost ratios) by income and rate; they are not modelled here":
      "Nostra ipotesi: la rata al massimo il 35% dello stipendio netto. Le banche olandesi seguono tabelle fissate ogni anno dal governo per reddito e tasso (rapporti di costo abitativo del Nibud); qui non sono riprodotte",
    "Dutch mortgage rules (Tijdelijke regeling hypothecair krediet): a loan of up to 100% of the home's value; the buying costs come from savings":
      "Regole olandesi sui mutui (Tijdelijke regeling hypothecair krediet): un mutuo fino al 100% del valore della casa; le spese d’acquisto vengono dai risparmi",
    "Revenue Agency property market observatory and Italian Banking Association (Rapporto Immobiliare 2026): a home counts as affordable when the loan payment takes at most 30% of a household's disposable income. No law sets a limit":
      "Osservatorio del Mercato Immobiliare dell’Agenzia delle Entrate e Associazione Bancaria Italiana (Rapporto Immobiliare 2026): una casa è accessibile quando la rata del mutuo prende al massimo il 30% del reddito disponibile della famiglia. Nessuna legge fissa un limite",
    "Our assumption: above 35% of take-home pay is too much; Italian banks usually stop at about a third of income":
      "Nostra ipotesi: oltre il 35% dello stipendio netto è troppo; le banche italiane di solito si fermano a circa un terzo del reddito",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): in 2025 loans covered about 79% of the value of the homes bought with one, so buyers brought about a fifth themselves":
      "Osservatorio del Mercato Immobiliare dell’Agenzia delle Entrate (Rapporto Immobiliare 2026): nel 2025 i mutui coprivano circa il 79% del valore delle case comprate con un mutuo, quindi chi compra metteva circa un quinto di tasca propria",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): new home loans ran 25.6 years on average in 2025":
      "Osservatorio del Mercato Immobiliare dell’Agenzia delle Entrate (Rapporto Immobiliare 2026): i nuovi mutui per la casa duravano in media 25,6 anni nel 2025",
    "Our estimate: about 6% of the price. A first home bought from a private seller pays 2% registration tax on its land-registry value, usually far below the price, plus €50 mortgage and €50 cadastral tax (Revenue Agency); notary fees of about 1.5% to 2.5%; and an agent's fee of about 3% plus VAT, which in Italy the buyer pays too. A second home pays 9%; a new first home bought from a builder pays VAT of 4% instead":
      "Nostra stima: circa il 6% del prezzo. La prima casa comprata da un privato paga l’imposta di registro del 2% sul valore catastale, di solito molto sotto il prezzo, più 50 € di imposta ipotecaria e 50 € di imposta catastale (Agenzia delle Entrate); il notaio costa circa dall’1,5% al 2,5%; e l’agenzia circa il 3% più IVA, che in Italia paga anche chi compra. Una seconda casa paga il 9%; una prima casa nuova comprata dal costruttore paga invece l’IVA al 4%",
    "Our assumption: an agent's fee of about 3% plus 22% VAT when selling":
      "Nostra ipotesi: una provvigione d’agenzia di circa il 3% più IVA al 22% quando si vende",
    "Our assumption: the loan payment at most 35% of take-home pay. Japan Housing Finance Agency, Flat 35: all loan payments at most 35% of yearly pay before tax (30% below ¥4 million); private banks set their own tests":
      "Nostra ipotesi: la rata al massimo il 35% dello stipendio netto. Japan Housing Finance Agency, Flat 35: tutte le rate dei prestiti al massimo il 35% dello stipendio annuo lordo (30% sotto i 4 milioni di ¥); le banche private hanno criteri propri",
    "Japan Housing Finance Agency, Flat 35: a home loan of up to 35 years, the usual length in Japan":
      "Japan Housing Finance Agency, Flat 35: un mutuo fino a 35 anni, la durata usuale in Giappone",
    "Our estimate: about 7% of the price for a pre-owned flat. The agent's fee is at most 3% of the price plus ¥60,000 plus consumption tax (Ministry of Land, Infrastructure, Transport and Tourism ceiling); registration and licence tax, real estate acquisition tax and stamp duty are charged on the assessed value, below the price (National Tax Agency); loan fees and insurance come on top":
      "Nostra stima: circa il 7% del prezzo per un appartamento usato. La provvigione d’agenzia è al massimo il 3% del prezzo più 60.000 ¥ più l’imposta sui consumi (tetto del Ministero del Territorio, delle Infrastrutture, dei Trasporti e del Turismo); l’imposta di registrazione e licenza, l’imposta di acquisto immobiliare e il bollo si pagano sul valore fiscale, sotto il prezzo (Agenzia nazionale delle imposte); spese e assicurazione del mutuo si aggiungono",
    "Our assumption: the agent's fee when selling, at most 3% plus ¥60,000 plus consumption tax":
      "Nostra ipotesi: la provvigione d’agenzia quando si vende, al massimo il 3% più 60.000 ¥ più l’imposta sui consumi",
    "Dutch tax law (Wet IB 2001, art. 3.119c): mortgage interest is deductible only on a loan repaid in full within 30 years. The deduction itself is not counted here":
      "Legge fiscale olandese (Wet IB 2001, art. 3.119c): gli interessi sono deducibili solo per un mutuo rimborsato per intero entro 30 anni. La deduzione in sé qui non è contata",
    "Our assumption: the rate is fixed for 10 years, the most common Dutch choice":
      "Nostra ipotesi: il tasso è fisso per 10 anni, la scelta più comune nei Paesi Bassi",
    "Our assumption: notary, valuation and advice fees of about 1% of the price":
      "Nostra ipotesi: spese di notaio, perizia e consulenza di circa l’1% del prezzo",
    "Our assumption: agent fees of about 1.5% of the price when selling":
      "Nostra ipotesi: spese d’agenzia di circa l’1,5% del prezzo alla vendita",
    "Dutch transfer tax (Wet op belastingen van rechtsverkeer, art. 14): 2% on a home the buyer will live in":
      "Imposta di trasferimento olandese (Wet op belastingen van rechtsverkeer, art. 14): 2% su una casa in cui l’acquirente vivrà",
    "Dutch transfer tax, starters' exemption 2026 (art. 15, first paragraph, under p): a buyer under 35 pays none on a first home worth up to €555,000":
      "Imposta di trasferimento olandese, esenzione per chi inizia 2026 (art. 15, comma 1, lettera p): chi ha meno di 35 anni non paga nulla su una prima casa fino a 555.000 €",
    "employees aged 25 to 34, mean monthly salary at full time, times 12":
      "dipendenti di 25-34 anni, stipendio mensile medio a tempo pieno, per 12",
    "Assumption: prices and rents rise with the central bank's inflation goal (euro area, US and UK 2%, India 4%, Switzerland under 2%, taken as 1%)":
      "Ipotesi: prezzi e affitti crescono con l’obiettivo d’inflazione della banca centrale (area euro, USA e Regno Unito 2%, India 4%, Svizzera sotto il 2%, preso come 1%)",
    "Assumption: savings left in the bank earn one point more than prices rise":
      "Ipotesi: i risparmi in banca rendono un punto in più di quanto salgono i prezzi",
    "Assumption: upkeep costs 1% of the price a year":
      "Ipotesi: la manutenzione costa l’1\u00a0% del prezzo all’anno",
    "Legal work, about £1,540 for a buyer (UK government, home buying and selling reform consultation). A survey and lender fees are not included":
      "Spese legali, circa 1.540 sterline per chi compra (governo britannico, consultazione sulla riforma della compravendita). Perizia e commissioni bancarie non incluse",
    "fixed-rate loan to buy a home, insured by the government (FHA)":
      "mutuo a tasso fisso per comprare casa, assicurato dallo Stato (FHA)",
    "US consumer regulator CFPB, home loan toolkit: housing payment (loan, tax, insurance) at or below 28% of pay before tax":
      "Autorità USA per i consumatori (CFPB), guida al mutuo: la spesa per la casa (mutuo, tasse, assicurazione) al massimo il 28% dello stipendio lordo",
    "US consumer regulator CFPB: with 20% down, a conventional loan needs no private mortgage insurance":
      "Autorità USA per i consumatori (CFPB): con il 20% di anticipo, un mutuo ordinario non richiede l’assicurazione privata",
    "US consumer regulator CFPB: closing costs are usually 2-5% of the price; we use 3%":
      "Autorità USA per i consumatori (CFPB): le spese d’acquisto sono di solito il 2-5% del prezzo; usiamo il 3%",
    "A 30-year loan with a fixed rate, the most common US home loan":
      "Mutuo di 30 anni a tasso fisso, il più comune negli USA",
    "US consumer regulator CFPB, debt-to-income tool: the housing payment and all other monthly debts together at most 36% of pay before tax":
      "Autorità USA per i consumatori (CFPB), strumento debiti-reddito: la spesa per la casa e tutti gli altri debiti mensili insieme al massimo il 36% dello stipendio lordo",
    "Agent commission when selling: 5-6% of the price up to 2024, says the US Department of Justice; we use 6%":
      "Commissione d’agenzia alla vendita: 5-6% del prezzo fino al 2024, secondo il Dipartimento di Giustizia USA; usiamo il 6%",
    "Federal Office for Housing, on Swiss banks' usual limit: housing costs, counted at the test rate below, at most a third of pay before tax":
      "Ufficio federale delle abitazioni, sul limite usuale delle banche svizzere: i costi dell’alloggio, al tasso di prova qui sotto, al massimo un terzo dello stipendio lordo",
    "Federal Office for Housing, on Swiss banks' usual test: whether you could still pay at a rate of about 5%":
      "Ufficio federale delle abitazioni, sul test usuale delle banche svizzere: se riusciresti ancora a pagare con un tasso intorno al 5%",
    "Federal Office for Housing, on Swiss banks' usual allowance for upkeep and running costs: 1% of the price a year":
      "Ufficio federale delle abitazioni, sulla quota usuale delle banche svizzere per manutenzione e spese: 1% del prezzo all’anno",
    "Our assumption: loan payments at most 50% of take-home pay. No official limit was found":
      "Nostra ipotesi: le rate al massimo il 50% dello stipendio netto. Nessun limite ufficiale trovato",
    "Stamp duty and registration together, 5-7% of the price (NITI Aayog, the government's policy institute, December 2025); each state sets its own. We use the top of the range":
      "Imposta di bollo e registrazione insieme, 5-7% del prezzo (NITI Aayog, l’istituto di politiche del governo, dicembre 2025); ogni Stato fissa le sue. Usiamo il valore più alto",
    "Our assumption: a 20-year loan":
      "Nostra ipotesi: un mutuo di 20 anni",
    "Central Statistics Office":
      "Ufficio di statistica dell’Irlanda (CSO)",
    "Hourly pay in industry and services":
      "Paga oraria nell’industria e nei servizi",
    "Statistics Austria":
      "Ufficio di statistica dell’Austria (Statistik Austria)",
    "Statistics Netherlands":
      "Ufficio di statistica dei Paesi Bassi (CBS)",
    "Top-up insurance is in. The compulsory one is not.":
      "L’assicurazione integrativa è inclusa. Quella obbligatoria no.",
    "Statistics Spain (INE)":
      "Ufficio di statistica della Spagna (INE)",
    "Statistics Portugal":
      "Ufficio di statistica del Portogallo (INE)",
    "Statistics Sweden":
      "Ufficio di statistica della Svezia (SCB)",
    "Statistics Poland":
      "Ufficio di statistica della Polonia (GUS)",
    "Act on Tax on Civil Law Transactions (art. 7): 2% transfer tax on secondary-market purchases. First-time buyers are exempt under art. 9 pkt 17 since 31 August 2023; primary-market purchases carry VAT instead":
      "Legge sulla tassa sugli atti di diritto civile (art. 7): imposta di trasferimento del 2\u00a0% sugli acquisti di case usate. Chi compra la prima casa è esente ai sensi dell’art. 9 pkt 17 dal 31 agosto 2023; sugli acquisti di case nuove si paga invece l’imposta sul valore aggiunto",
    "Andalusia property transfer tax on resale homes: 7% (reduced 3.5% exists for qualifying under-35 buyers up to price caps)":
      "Imposta dell’Andalusia sul trasferimento di immobili per le case usate: 7\u00a0% (esiste un’aliquota ridotta del 3,5\u00a0% per chi compra sotto i 35 anni e ne ha i requisiti, entro certi limiti di prezzo)",
    "Assumption: prices and rents rise with the Bank of Canada's 2% inflation-control target midpoint":
      "Ipotesi: prezzi e affitti salgono al ritmo del 2\u00a0%, il punto centrale dell’obiettivo della Banca del Canada per tenere sotto controllo l’inflazione",
    "Assumption: prices and rents rise with the National Bank of Poland's continuous inflation target (2.5%)":
      "Ipotesi: prezzi e affitti salgono al ritmo dell’obiettivo di inflazione permanente della Banca nazionale di Polonia (2,5\u00a0%)",
    "Assumption: prices and rents rise with the Riksbank inflation target of 2% a year":
      "Ipotesi: prezzi e affitti salgono al ritmo dell’obiettivo di inflazione della Riksbank, 2\u00a0% l’anno",
    "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)":
      "Ipotesi: prezzi e affitti salgono al ritmo dell’obiettivo di inflazione della banca centrale dell’area euro (2\u00a0%)",
    "Assumption: prices and rents rise with the euro-area inflation goal (2%)":
      "Ipotesi: prezzi e affitti salgono al ritmo dell’obiettivo di inflazione dell’area euro (2\u00a0%)",
    "Assumption: typical Austrian seller estate-agent commission (3% plus 20% VAT)":
      "Ipotesi: provvigione tipica dell’agente immobiliare a carico di chi vende in Austria (3\u00a0% più il 20\u00a0% di imposta sul valore aggiunto)",
    "Assumption: typical Canadian seller brokerage commission and legal costs, about 5% of the price":
      "Ipotesi: provvigione d’agenzia e spese legali tipiche di chi vende in Canada, circa il 5\u00a0% del prezzo",
    "Assumption: typical estate-agent fee paid by the seller in Poland (no statutory rate)":
      "Ipotesi: compenso tipico dell’agente immobiliare pagato da chi vende in Polonia (nessuna tariffa fissata dalla legge)",
    "Assumption: typical estate-agent fee paid by the seller in Spain (about 3-5% plus VAT; no statutory rate)":
      "Ipotesi: compenso tipico dell’agente immobiliare pagato da chi vende in Spagna (circa 3-5\u00a0% più l’imposta sul valore aggiunto; nessuna tariffa fissata dalla legge)",
    "Assumption: typical estate-agent fee paid by the seller when selling":
      "Ipotesi: compenso tipico dell’agente immobiliare pagato da chi vende, al momento della vendita",
    "Assumption: typical estate-agent fee paid by the seller when selling (no statutory rate)":
      "Ipotesi: compenso tipico dell’agente immobiliare pagato da chi vende, al momento della vendita (nessuna tariffa fissata dalla legge)",
    "Assumption: typical legal, title insurance and closing disbursements (about CAD 1,500)":
      "Ipotesi: spese tipiche per l’assistenza legale, l’assicurazione sul titolo di proprietà e la chiusura dell’atto (circa 1.500 CAD)",
    "Assumption: upkeep allowance of 1% of price a year (tenant-owned flats also pay a monthly association fee)":
      "Ipotesi: una somma per la manutenzione pari all’1\u00a0% del prezzo all’anno (per gli appartamenti di cui si possiede il diritto di abitazione tramite una cooperativa si paga anche una quota mensile all’associazione)",
    "Austrian mortgages mix fixed and variable terms; the European Central Bank rate shown covers all fixation periods":
      "I mutui austriaci combinano tassi fissi e variabili; il tasso della Banca centrale europea mostrato riguarda tutti i periodi di fissazione del tasso",
    "Banco de España prudence guideline: monthly debt payments (mortgage plus other debts) should stay within 30-35% of net monthly income; no statutory cap applies":
      "Indicazione di prudenza della Banca di Spagna: le rate mensili dei debiti (mutuo più altri debiti) dovrebbero restare entro il 30-35\u00a0% del reddito netto mensile; non c’è un limite di legge",
    "Banco de Portugal macroprudential guideline: average new-loan maturity convergence target of 30 years. Maximum allowed maturity is 40 years for borrowers aged 35 or under and 35 years for borrowers over 35 (Recommendation n. 1/2026)":
      "Indicazione di vigilanza sull’intero sistema finanziario della Banca del Portogallo: avvicinarsi a una durata media di 30 anni per i nuovi prestiti. La durata massima consentita è di 40 anni per chi ha 35 anni o meno e di 35 anni per chi ha più di 35 anni (Raccomandazione n. 1/2026)",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (effective 1 August 2026): limit on debt payments lowered from 50% to 45% of net monthly income, with up to 10% of new lending volume per half-year permitted above the limit as documented exceptions":
      "Banca del Portogallo, Raccomandazione n. 1/2026 di vigilanza sull’intero sistema finanziario (in vigore dal 1° agosto 2026): il limite alle rate dei debiti scende dal 50\u00a0% al 45\u00a0% del reddito netto mensile; fino al 10\u00a0% del volume dei nuovi prestiti di ogni semestre può superare il limite, come eccezioni documentate",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: loans of at most 90% of the home's value for a main residence (80% for other purposes), measured on the lower of purchase price and bank valuation":
      "Banca del Portogallo, Raccomandazione n. 1/2026 di vigilanza sull’intero sistema finanziario: prestiti al massimo pari al 90\u00a0% del valore della casa per l’abitazione principale (80\u00a0% per altri scopi), calcolato sul valore più basso tra prezzo d’acquisto e perizia della banca",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 35 years where the oldest borrower is over 35":
      "Banca del Portogallo, Raccomandazione n. 1/2026 di vigilanza sull’intero sistema finanziario: durata massima di 35 anni se il mutuatario più anziano ha più di 35 anni",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 40 years where the oldest borrower is aged 35 or under":
      "Banca del Portogallo, Raccomandazione n. 1/2026 di vigilanza sull’intero sistema finanziario: durata massima di 40 anni se il mutuatario più anziano ha 35 anni o meno",
    "Bank of Canada rate shown is for residential mortgages fixed for 5 years and over":
      "Il tasso della Banca del Canada mostrato riguarda i mutui per la casa a tasso fisso per 5 anni o più",
    "Bizkaia (Basque Country) property transfer tax on residential homes: 4% (2.5% reduced rate exists for qualifying main homes/families)":
      "Imposta di Bizkaia (Paesi Baschi) sul trasferimento di immobili per le abitazioni: 4\u00a0% (esiste un’aliquota ridotta del 2,5\u00a0% per abitazioni principali e famiglie che ne hanno i requisiti)",
    "Buyer's purchase-deed notary fee (Real Decreto 1426/1989), land registry fee (Real Decreto 1427/1989), paperwork agency and appraisal under Law 5/2019 (the bank pays the loan deed, its registry, paperwork agency and stamp duty); typically about 1.0-1.5% of the price":
      "Onorario del notaio per l’atto di acquisto a carico di chi compra (Real Decreto 1426/1989), onorario del registro immobiliare (Real Decreto 1427/1989), agenzia per le pratiche e perizia secondo la legge 5/2019 (la banca paga l’atto del mutuo, la sua registrazione, l’agenzia per le pratiche e l’imposta di bollo); di solito circa 1,0-1,5\u00a0% del prezzo",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: housing costs at most 39% of gross household income. We hold only the loan payment at the test rate against it; property tax and heating, which the official test adds, have no official figure for each city and are left out, so the real limit is lower":
      "Limite per i mutui assicurati dalla Canada Mortgage and Housing Corporation: costi della casa al massimo il 39\u00a0% del reddito lordo della famiglia. Qui confrontiamo solo la rata del prestito al tasso di prova; l’imposta sulla proprietà e il riscaldamento, che il test ufficiale aggiunge, non hanno una cifra ufficiale per città e restano fuori, quindi il limite reale è più basso",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: total debt service (housing costs plus all other debts) at most 44% of gross household income":
      "Limite per i mutui assicurati dalla Canada Mortgage and Housing Corporation: il costo totale dei debiti (spese per la casa più tutti gli altri debiti) al massimo il 44\u00a0% del reddito lordo della famiglia",
    "Casa Pronta one-stop deed service (Institute of Registries and Notary) statutory fee: EUR 700 for purchase plus mortgage registration (EUR 375 for purchase only), single property; does not include bank appraisal or mortgage arrangement fees":
      "Tariffa di legge del servizio Casa Pronta, che fa tutto l’atto in un unico sportello (Istituto dei registri e del notariato): 700 EUR per la registrazione di acquisto più mutuo (375 EUR per il solo acquisto), per un solo immobile; non comprende la perizia della banca né le spese per aprire il mutuo",
    "Catalonia property transfer tax on resale homes, by slices of the price: 10% up to EUR 600,000 (11% EUR 600,000-900,000, 12% EUR 900,000-1,500,000, 13% over EUR 1,500,000; reduced 5% exists for qualifying under-35 buyers)":
      "Imposta della Catalogna sul trasferimento di immobili per le case usate, a scaglioni di prezzo: 10\u00a0% fino a 600.000 EUR (11\u00a0% tra 600.000 e 900.000 EUR, 12\u00a0% tra 900.000 e 1.500.000 EUR, 13\u00a0% oltre 1.500.000 EUR; esiste un’aliquota ridotta del 5\u00a0% per chi compra sotto i 35 anni e ne ha i requisiti)",
    "Comunidad de Madrid property transfer tax on resale homes: 6% (a 10% rebate on tax applies for main homes up to EUR 250,000, not modelled)":
      "Imposta della Comunità di Madrid sul trasferimento di immobili per le case usate: 6\u00a0% (per l’abitazione principale fino a 250.000 EUR c’è uno sconto del 10\u00a0% sull’imposta, qui non calcolato)",
    "Comunitat Valenciana property transfer tax on resale homes: 9% from 1 June 2026 (Law 5/2025; 11% over EUR 1,000,000; reduced 6% exists for qualifying under-35 buyers)":
      "Imposta della Comunità Valenciana sul trasferimento di immobili per le case usate: 9\u00a0% dal 1° giugno 2026 (legge 5/2025; 11\u00a0% oltre 1.000.000 EUR; esiste un’aliquota ridotta del 6\u00a0% per chi compra sotto i 35 anni e ne ha i requisiti)",
    "Equivalent linear term at the statutory 2% annual amortisation above 70% of the home's value (no statutory final maturity; amortisation drops to 1% between 50% and 70% and to 0% at or below 50%)":
      "Durata lineare equivalente con il rimborso annuo di legge del 2\u00a0% sopra il 70\u00a0% del valore della casa (la legge non fissa una scadenza finale; il rimborso scende all’1\u00a0% tra il 50\u00a0% e il 70\u00a0% e allo 0\u00a0% al 50\u00a0% o meno)",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending: supervisory maximum maturity benchmark of 35 years":
      "Autorità austriaca per i mercati finanziari, circolare 02/2025 sui mutui casa: riferimento di vigilanza per la durata massima di 35 anni",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending (26 June 2025, after the binding home-lending regulation expired on 30 June 2025): non-binding supervisory benchmark of 40% debt-service-to-net-income (including 13th/14th salaries); banks may deviate with documented credit assessment":
      "Autorità austriaca per i mercati finanziari, circolare 02/2025 sui mutui casa (26 giugno 2025, dopo la scadenza, il 30 giugno 2025, del regolamento vincolante sui mutui casa): riferimento di vigilanza non vincolante del 40\u00a0% per le rate dei debiti rispetto al reddito netto (comprese 13ª e 14ª mensilità); le banche possono discostarsene con una valutazione del credito documentata",
    "Federal insured-mortgage purchase price cap (raised from CAD 1.0M to CAD 1.5M effective Dec 15, 2024)":
      "Tetto federale al prezzo di acquisto per i mutui assicurati (alzato da 1,0M a 1,5M CAD dal 15 dicembre 2024)",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 1: 1.1% land-register ownership entry fee (temporary main-home exemption expired 30 June 2026); a 1.2% lien fee also applies on any mortgage registered":
      "Legge sulle spese giudiziarie (Gerichtsgebührengesetz), voce tariffaria 9 lit. b Z 1: tassa dell’1,1\u00a0% per iscrivere la proprietà nel registro immobiliare (l’esenzione temporanea per l’abitazione principale è scaduta il 30 giugno 2026); si paga anche una tassa dell’1,2\u00a0% per l’ipoteca su ogni mutuo registrato",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 4: 1.2% land-register mortgage lien fee on the registered lien amount (temporary main-home exemption expired 30 June 2026)":
      "Legge sulle spese giudiziarie (Gerichtsgebührengesetz), voce tariffaria 9 lit. b Z 4: tassa dell’1,2\u00a0% per iscrivere l’ipoteca nel registro immobiliare, sull’importo dell’ipoteca registrata (l’esenzione temporanea per l’abitazione principale è scaduta il 30 giugno 2026)",
    "Real Estate Transfer Tax Act 1987 (Grunderwerbsteuergesetz) s.7: standard real estate transfer tax of 3.5% of the purchase price":
      "Legge del 1987 sull’imposta di trasferimento degli immobili (Grunderwerbsteuergesetz) § 7: imposta ordinaria sul trasferimento di immobili del 3,5\u00a0% del prezzo di acquisto",
    "National Statistics Institute, mortgage statistics (2025-2026): about 63-64% of new residential mortgages are fixed-rate for the full term; the European Central Bank rate shown covers all fixations":
      "Istituto nazionale di statistica, statistiche sui mutui (2025-2026): circa il 63-64\u00a0% dei nuovi mutui per la casa è a tasso fisso per tutta la durata; il tasso della Banca centrale europea mostrato riguarda tutti i periodi di fissazione del tasso",
    "National Statistics Institute, mortgage statistics (2025-2026): average term of newly originated residential mortgages is about 25 years (up to 30 years standard maximum)":
      "Istituto nazionale di statistica, statistiche sui mutui (2025-2026): la durata media dei nuovi mutui per la casa è di circa 25 anni (il massimo abituale è di 30 anni)",
    "Immobilienmaklerverordnung maximum buyer commission above EUR 48,448.52: 3% plus 20% VAT = 3.6% (when an agent is involved)":
      "Immobilienmaklerverordnung, provvigione massima a carico di chi compra sopra 48.448,52 EUR: 3\u00a0% più il 20\u00a0% di imposta sul valore aggiunto = 3,6\u00a0% (se c’è un agente)",
    "Stamp duty (Imposto do Selo, General Stamp Duty Table item 1.1): 0.8% on acquisition price (or the property's tax value if higher). Exempt up to EUR 330,539 for eligible first-home buyers aged 35 or under under the young buyers' relief (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Separate 0.6% stamp duty on mortgage principal (>5 yr) is not included in the acquisition share":
      "Imposta di bollo (Imposto do Selo, voce 1.1 della tabella generale dell’imposta di bollo): 0,8\u00a0% sul prezzo di acquisto (o sul valore fiscale dell’immobile, se più alto). Esente fino a 330.539 EUR per chi compra la prima casa, ha 35 anni o meno e ha i requisiti per l’agevolazione per i giovani acquirenti (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). L’imposta di bollo separata dello 0,6\u00a0% sul capitale del mutuo (>5 anni) non è compresa nella quota per l’acquisto",
    "In Spain the seller normally pays the estate-agent commission on resale homes; no statutory fee is imposed on buyers":
      "In Spagna, per le case usate, la provvigione dell’agente immobiliare di solito la paga chi vende; la legge non impone alcun compenso a chi compra",
    "Polish Financial Supervision Authority, Recommendation S (7.2): recommended repayment term and mandatory creditworthiness-test cap of 25 years (contracts may run up to 35 years, but affordability must still pass on a 25-year schedule)":
      "Autorità polacca di vigilanza finanziaria, Raccomandazione S (7.2): durata di rimborso consigliata e limite obbligatorio di 25 anni nella verifica della capacità di credito (i contratti possono arrivare fino a 35 anni, ma la rata deve comunque essere sostenibile su un piano di 25 anni)",
    "Polish Financial Supervision Authority, Recommendation S (Resolution 242/2023): loans standardly capped at 80% of the home's value (20% deposit); 90% (10% deposit) allowed only with additional collateral or insurance for the portion above 80%":
      "Autorità polacca di vigilanza finanziaria, Raccomandazione S (delibera 242/2023): di norma i prestiti arrivano al massimo all’80\u00a0% del valore della casa (anticipo del 20\u00a0%); il 90\u00a0% (anticipo del 10\u00a0%) è permesso solo con una garanzia aggiuntiva o un’assicurazione per la parte sopra l’80\u00a0%",
    "Polish Financial Supervision Authority, Recommendation S: prudential guideline on debt payments against income, typically 40-50% of net income tested with an interest-rate stress buffer; we use 40% conservatively":
      "Autorità polacca di vigilanza finanziaria, Raccomandazione S: indicazione di prudenza sulle rate dei debiti rispetto al reddito, di solito 40-50\u00a0% del reddito netto, verificato con un margine per un aumento dei tassi di interesse; per prudenza usiamo il 40\u00a0%",
    "Lag (2026:226) om begränsning av bostadskrediter § 4 (in force 1 April 2026): loans for buying a home may cover at most 90% of market value (raised from 85%; top-ups capped at 80% under § 5)":
      "Lag (2026:226) om begränsning av bostadskrediter § 4 (in vigore dal 1° aprile 2026): i prestiti per comprare casa possono coprire al massimo il 90\u00a0% del valore di mercato (prima 85\u00a0%; i prestiti aggiuntivi sono limitati all’80\u00a0% secondo il § 5)",
    "Lag (2026:226) § 7: loans above 70% of market value must be repaid by at least 2% a year (1% between 50% and 70%); the former extra 1% debt-to-income surcharge above 4.5 times gross pay was repealed on 1 April 2026":
      "Lag (2026:226) § 7: i prestiti sopra il 70\u00a0% del valore di mercato vanno rimborsati almeno del 2\u00a0% l’anno (1\u00a0% tra il 50\u00a0% e il 70\u00a0%); il precedente 1\u00a0% in più per chi aveva debiti oltre 4,5 volte lo stipendio lordo è stato abolito il 1° aprile 2026",
    "Lantmäteriet lagfart stamp duty for freehold houses (småhus) only: 1.5% of price (or tax value if higher) plus 825 SEK fee; does not apply to tenant-owned flats":
      "Imposta di bollo lagfart di Lantmäteriet solo per le case in piena proprietà (småhus): 1,5\u00a0% del prezzo (o del valore fiscale, se più alto) più una tassa di 825 SEK; non si applica agli appartamenti di cui si possiede il diritto di abitazione tramite una cooperativa",
    "Lantmäteriet pantbrev stamp duty for new mortgage deeds on freehold houses (småhus) only: 2.0% of new deed amount plus 375 SEK fee; does not apply to tenant-owned flats":
      "Imposta di bollo pantbrev di Lantmäteriet per i nuovi atti di ipoteca, solo per le case in piena proprietà (småhus): 2,0\u00a0% dell’importo del nuovo atto più una tassa di 375 SEK; non si applica agli appartamenti di cui si possiede il diritto di abitazione tramite una cooperativa",
    "Maximum notary tariff under Ministry of Justice Regulation of 28 June 2004 (Dz.U. 2024 poz. 1566): PLN 1,010 + 0.4% above PLN 60,000 (up to PLN 1,000,000) plus 23% VAT and court registration fees (~0.5% typical estimate)":
      "Tariffa notarile massima secondo il regolamento del Ministero della Giustizia del 28 giugno 2004 (Dz.U. 2024 poz. 1566): 1.010 PLN + 0,4\u00a0% sopra 60.000 PLN (fino a 1.000.000 PLN) più il 23\u00a0% di imposta sul valore aggiunto e le spese di registrazione in tribunale (stima tipica ~0,5\u00a0%)",
    "Minimum insured down payment on the first CAD 500,000 of the purchase price (Canada Mortgage and Housing Corporation and federal rules)":
      "Anticipo minimo con assicurazione sui primi 500.000 CAD del prezzo di acquisto (Canada Mortgage and Housing Corporation e regole federali)",
    "Minimum insured down payment on the portion from CAD 500,000 to CAD 1,500,000 (effective Dec 15, 2024)":
      "Anticipo minimo con assicurazione sulla parte da 500.000 a 1.500.000 CAD (in vigore dal 15 dicembre 2024)",
    "Most Swedish home loans carry a 3-month variable rate; the European Central Bank series shown covers all fixation periods":
      "La maggior parte dei mutui casa svedesi ha un tasso variabile a 3 mesi; la serie della Banca centrale europea mostrata riguarda tutti i periodi di fissazione del tasso",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): 2 percentage points added to the contract rate when contract rate + 2% exceeds 5.25%":
      "Office of the Superintendent of Financial Institutions, linea guida B-20, tasso minimo per la verifica (stress test): si aggiungono 2 punti percentuali al tasso del contratto quando tasso del contratto + 2\u00a0% supera il 5,25\u00a0%",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): the greater of the mortgage contract rate plus 2% or the 5.25% floor":
      "Office of the Superintendent of Financial Institutions, linea guida B-20, tasso minimo per la verifica (stress test): il più alto tra il tasso del contratto di mutuo più 2\u00a0% e la soglia minima del 5,25\u00a0%",
    "Our assumption: no statutory payment-to-income cap exists in Sweden; banks run a stressed disposable-income test (kvar-att-leva-på). 40% of take-home pay is used as an estimate":
      "Nostra ipotesi: in Svezia la legge non fissa un tetto alla rata rispetto al reddito; le banche controllano quanto reddito disponibile ti resta in uno scenario difficile (kvar-att-leva-på). Come stima usiamo il 40\u00a0% dello stipendio netto",
    "Polish mortgages are variable or periodically fixed (typically 5 years); the European Central Bank rate shown covers all fixation periods":
      "I mutui polacchi hanno un tasso variabile o fisso per un periodo (di solito 5 anni); il tasso della Banca centrale europea mostrato riguarda tutti i periodi di fissazione del tasso",
    "Portuguese mortgages are predominantly variable or mixed-rate; the European Central Bank rate shown covers all fixation periods":
      "I mutui portoghesi sono per lo più a tasso variabile o misto; il tasso della Banca centrale europea mostrato riguarda tutti i periodi di fissazione del tasso",
    "Real Decreto 716/2009 (implementing Law 2/1981): eligible covered-bond residential mortgages generally lend up to 80% of appraised value, so buyers typically bring a 20% deposit plus buying costs":
      "Real Decreto 716/2009 (che attua la legge 2/1981): i mutui per la casa che possono garantire le obbligazioni coperte prestano in genere fino all’80\u00a0% del valore di perizia, quindi chi compra di solito mette un anticipo del 20\u00a0% più le spese d’acquisto",
    "Standard 25-year amortization for uninsured/conventional loans; 30 years is available for first-time buyers and new builds on insured mortgages since Dec 15, 2024":
      "Rimborso standard in 25 anni per i prestiti ordinari senza assicurazione; dal 15 dicembre 2024 sono disponibili 30 anni per chi compra la prima casa e per le nuove costruzioni con mutuo assicurato",
    "Standard uninsured conventional mortgage down payment of 20%. With mortgage insurance from the Canada Mortgage and Housing Corporation (homes up to CAD 1.5M since Dec 15, 2024): 5% on the first CAD 500,000 and 10% on CAD 500,000 to 1,500,000":
      "Anticipo standard del 20\u00a0% per un mutuo ordinario senza assicurazione. Con l’assicurazione sul mutuo della Canada Mortgage and Housing Corporation (case fino a 1,5M CAD dal 15 dicembre 2024): 5\u00a0% sui primi 500.000 CAD e 10\u00a0% da 500.000 a 1.500.000 CAD",
    "Typical buyer assumption: 20% own funds plus buying costs. Circular 02/2025 of the Austrian Financial Market Authority sets a benchmark of loans up to 90% of the home's value (10% minimum own funds plus buying costs), and Austrian banks commonly ask for 20%":
      "Ipotesi tipica per chi compra: 20\u00a0% di soldi propri più le spese d’acquisto. La circolare 02/2025 dell’Autorità austriaca per i mercati finanziari fissa come riferimento prestiti fino al 90\u00a0% del valore della casa (almeno il 10\u00a0% di soldi propri più le spese d’acquisto), e le banche austriache chiedono di solito il 20\u00a0%",
    "Typical lawyer/notary contract drafting and escrow fee, about 1.5-2.0% of the price plus 20% VAT; we use 2.0%":
      "Compenso tipico di avvocato o notaio per scrivere il contratto e custodire il denaro in deposito, circa 1,5-2,0\u00a0% del prezzo più il 20\u00a0% di imposta sul valore aggiunto; usiamo il 2,0\u00a0%",
    "Typical tenant-owned flat (bostadsrätt) association fees in 2026: transfer fee 2.5% of price base amount (1,480 SEK) plus pledge fee 1.0% (592 SEK). No lagfart or pantbrev stamp duty applies to tenant-owned flats":
      "Spese tipiche dell’associazione nel 2026 per gli appartamenti di cui si possiede il diritto di abitazione tramite una cooperativa (bostadsrätt): tassa di trasferimento del 2,5\u00a0% dell’importo base dei prezzi (1.480 SEK) più una tassa di pegno dell’1,0\u00a0% (592 SEK). Per questi appartamenti non si pagano le imposte di bollo lagfart o pantbrev",
    "all-ages full-time equivalent average annual wage, gross":
      "stipendio medio annuo lordo equivalente a tempo pieno, tutte le età",
  },
};

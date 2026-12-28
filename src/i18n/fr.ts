/** Every word a reader sees, in French (France, informal "tu"). Same keys as en.ts. */
import type { Dictionary, PagesDictionary } from "./en";

const plural = new Intl.PluralRules("fr-FR");
/** French treats 0 and 1 (and 1,5) as singular. */
const one = (n: number) => plural.select(n) === "one";
/** The same rule for a figure that only arrives written, "1,5" or "12 000". */
const many = (text: string) => Number.parseFloat(text.replace(/\s/g, "").replace(",", ".")) >= 2;
const ans = (text: string) => `${text}\u00a0${many(text) ? "ans" : "an"}`;
const lowerFirst = (s: string) => s.replace(/^\p{Lu}/u, (c) => c.toLowerCase());
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The same, for a sentence English does not capitalise: leaves a figure passed in exactly as it came. */
const sentence = (s: string) => s.replace(/^\p{Ll}/u, (c) => c.toUpperCase());
/** "de Lyon", "d’Atlanta". */
const de = (word: string) => (/^[aeiouàâéèêîïôû]/i.test(word) ? `d’${word}` : `de ${word}`);
/** "1,2 million de francs": a figure that ends in million or milliard takes "de" before its noun. */
const before = (text: string) => (/(million|milliard|billion)s?$/.test(text) ? `${text} de` : text);
/** Several countries, or one with a plural name, take a plural verb. */
const several = (list: string) => /^les |, | et /i.test(list);

/** What grey means where a chart holds both kinds of it. The key of a chart says it alone; a caption with no swatch names the colour. */
const EITHER = "à peu près pareil, ou deux chiffres officiels du salaire divergent";

/** A country's name with its article, for the sentences that are only handed the name. */
const WITH_ARTICLE: Record<string, string> = {
  "États-Unis": "les États-Unis", Canada: "le Canada", Chine: "la Chine", Allemagne: "l’Allemagne", Japon: "le Japon", Inde: "l’Inde",
  "Royaume-Uni": "le Royaume-Uni", France: "la France", Italie: "l’Italie", "Brésil": "le Brésil", Suisse: "la Suisse",
  Irlande: "l’Irlande", Autriche: "l’Autriche", "Pays-Bas": "les Pays-Bas", Espagne: "l’Espagne", Portugal: "le Portugal", "Suède": "la Suède", Pologne: "la Pologne",
};
const withArticle = (name: string) => WITH_ARTICLE[name] ?? name;
/** "a augmenté de 3 %" or "a baissé de 3 %". */
const moved = (down: boolean, size: string) => `a ${down ? "baissé" : "augmenté"} de ${size}`;
/** The pay a verdict is about. India's example is salaried pay. */
const examplePay = (salaried: boolean) => (salaried ? "le salaire moyen des salariés" : "le salaire moyen");

/** Sent to the browser with the charts. */
/** Where a place is: "à Lyon", but "en Autriche" or "au Japon" when the place is a whole country. */
const inPlace = (place: string) => Object.values(fr.countries).find((c) => c.name === place)?.in ?? `à ${place}`;
/** "Lyon", but "l’Autriche" or "le Japon": a country with its article. */
const thePlace = (place: string) => Object.values(fr.countries).find((c) => c.name === place)?.subject ?? place;
/** "pour Lyon", but "pour l’Autriche" or "pour le Japon". */
const forPlace = (place: string) => `pour ${Object.values(fr.countries).find((c) => c.name === place)?.object ?? place}`;

export const fr: Dictionary = {
  site: {
    name: "Starting Out Atlas",
    tagline: "L’atlas en données ouvertes des premiers pas dans la vie adulte",
    line: (countries) => `Travail, salaire et logement des jeunes depuis 2019, dans ${countries} pays`,
    skip: "Aller au contenu",
    languageButton: (name) => `Langue : ${name}`,
  },
  pages: { label: "Chapitres", job: "Un emploi", pay: "Salaire & vie", home: "Acheter" },
  /** The form behind "Signaler une erreur" (components/Feedback.tsx). */
  feedback: {
    title: "Écris-nous",
    category: "De quoi s’agit-il ?",
    categories: { data_error: "Un chiffre semble faux", country_request: "Il manque un pays ou des données", ui_bug: "Quelque chose ne marche pas", idea: "Une idée" },
    country: "Pays",
    noCountry: "Aucun pays en particulier",
    leftOut: "Pas encore sur le site",
    place: "Quelle partie du site ?",
    places: { sources: "Méthode et sources", site: "Tout le site" },
    note: "Ton message",
    left: (n, count) => `${n} ${count === 1 ? "caractère restant" : "caractères restants"}`,
    link: "Lien vers une source (facultatif)",
    privacy: "Message anonyme : n’écris ni nom ni coordonnées, s’il te plaît.",
    careful: "Aucun cookie conservé · Anti-spam par Cloudflare.",
    send: "Envoyer",
    sending: "Envoi en cours…",
    tooShort: (n) => `Écris au moins ${n} caractères.`,
    badLink: (n) => `Mets une adresse complète qui commence par https:// et compte au plus ${n} caractères, ou laisse ce champ vide.`,
    check: "Le contrôle anti-robot n’est pas terminé. Attends un instant, puis renvoie.",
    refused: {
      invalid: "Ton message n’a pas pu être accepté. Vérifie le texte et le lien, puis renvoie.",
      robot: "Le contrôle anti-robot a échoué. Réessaie.",
      busy: "Beaucoup de messages arrivent en ce moment. Attends une minute, puis renvoie.",
      failed: "Ton message n’a pas pu être envoyé pour l’instant. Il est toujours là : réessaie dans un instant.",
      not_connected: "L’envoi n’est pas encore branché sur cette copie du site. Rien n’a été envoyé.",
    },
    copy: "Copier mon message",
    copied: "Copié",
    thanks: "Merci. Ton message a été envoyé.",
  },
  common: {
    yourCountry: "Ton pays",
    otherCountries: "Autres pays",
    since2019: "depuis 2019",
    sinceYear: (year) => `depuis ${year}`,
    sameAs2019: "Comme en 2019",
    sameAsYear: (year) => `Comme en ${year}`,
    aboutSame: "À peu près pareil",
    noChange: "stable",
    barFor: (name, value) => `Barre pour ${name} : ${value}`,
    sources: (names) => `Sources : ${names}`,
    details: "Détails",
    detailsAbout: (title) => `Détails : ${title}`,
    close: "Fermer",
    report: "Signaler une erreur",
    updated: "Données mises à jour",
    next: (label) => `Suite : ${label}`,
    allEstimates: "Tous ces chiffres sont nos estimations à partir de données officielles",
    noFigureList: (names) => `Pas de chiffre : ${names}`,
    noFigureFor: (country) => `${country} : pas de chiffre.`,
    noFigure: "pas de chiffre",
    moreThan: (size) => `plus de ${size}`,
  },
  legend: {
    better: (year) => `Plus facile qu’en ${year}`, worse: (year) => `Plus dur qu’en ${year}`, same: "À peu près pareil", sameOrSplit: EITHER.charAt(0).toUpperCase() + EITHER.slice(1),
    line: (year) => `Niveau ${year}`,
    barIsLatest: "Barre et chiffre = dernier",
    barIsYear: "Barre = année affichée",
  },
  flip: {
    factCheck: "Point clé",
    flipToTrend: (s) => `Voir la courbe ${s}`,
    backToSummary: "Retour au résumé",
    dragHint: "Glisse sur les années pour explorer",
    scrubHintPinned: "Touche ailleurs pour revenir au dernier chiffre",
    baselineLegend: (y, v) => `Repère ${y} (${v})`,
    baselineTag: (y) => `Repère ${y}`,
    baselineShort: (y, v) => `En ${y} : ${v}`,
    now: "Maintenant",
    word: { better: "Plus facile", worse: "Plus dur", same: "À peu près pareil" },
    worked: {
      pay: (base, amount, sign, hours) => `Imagine que tu gagnais ${base} par mois en 2019${hours ? " et que tu travailles toujours autant d’heures" : ""}. Aujourd’hui, ce salaire laisse ${sign === 0 ? "autant" : `${amount} de ${sign > 0 ? "plus" : "moins"}`} après les mêmes dépenses.`,
      rent: (now, of, was, up) => `${now} sur ${of} de salaire partent dans le loyer dans notre exemple${up === null ? ", comme en 2019" : `, contre ${was} en 2019`}`,
      buyLoan: (now, of, was, up) => `${now} sur ${of} de salaire partent dans un nouveau prêt dans notre exemple${up === null ? ", comme en 2019" : `, contre ${was} en 2019`}`,
      buyPrice: (who) => `de salaire pour le même logement dans notre exemple · ${who}`,
    },
    exampleWas: {
      rent: (y, v) => `Nous partons, pour chaque pays, d’un loyer de ${v} du salaire en ${y}, pour comparer les pays équitablement.`,
      buyLoan: (y, v) => `Nous partons, pour chaque pays, d’un prêt de ${v} du salaire en ${y}, pour comparer les pays équitablement.`,
      buyPrice: (y, v) => `Nous partons, pour chaque pays, d’un logement à ${v} en ${y}, pour comparer les pays équitablement.`,
    },
    exampleLegend: (y, v) => `Notre exemple, ${y} (${v})`,
    fromShort: (y, v) => `De ${v} en ${y}`,
    allAgesUnlessNoted: "Tous âges sauf mention",
    homeExample: (n, y) => `Logement d’exemple partout : ${n} années de salaire en ${y}`,
    withSince: (delta, since) => `${delta} ${since}`,
    units: { per1000: (n) => `sur ${n}`, inEvery: (n) => `sur ${n}`, perJobs: (n) => (/^1([.,]0)?$/.test(n) ? "personne par offre" : "personnes par offre"), people: "personnes", jobs: "offres" },
    heroWho: {
      jobless_per_1000: (a) => `personnes de ${a} ans cherchent un emploi`,
      jobless_per_1000_25_34: (a) => `personnes de ${a} ans cherchent un emploi`,
      long_jobless_per_1000: (a) => `personnes de ${a} ans cherchent un emploi depuis un an ou plus`,
      neet_per_1000: (a) => `personnes de ${a} ans ne sont ni en emploi ni en études`,
      openings: "demandeurs d’emploi, tous âges",
      heads: (a) => `de ${a} ans cherchant un emploi`,
    },
    pills: {
      pendingSource: (source) => `En attente\u00a0: ${source}`,
      urbanOnly: "Villes seules",
      iloEstimate: "Estimation OIT",
      differentRule: "Autre règle",
      shownTo: (year) => `Jusqu’à ${year}`,
      priceOnly: "Prix seul",
      splitCounts: "Deux salaires divergent",
    },
    keptPaceHighInflation: (pct) => `Malgré ${pct} de hausse des prix`,
    breakBadge: "Enquête modifiée",
    noTrend: "Pas assez d’années pour tracer la courbe",
    compareAll: (count) => `Les ${count} pays`,
    compareCountryTitle: (country, ages) => `${country}\u00a0: ${ages} ans`,
    compareOpeningsTitle: "Demandeurs face aux offres",
    compareInflationTitle: (country) => `${country}\u00a0: année par année`,
    compareCountsTitle: (office) => `Ce que compte ${office}`,
    compareLatest: (period) => `Dernier\u00a0: ${period}`,
    compareTick: (year) => `Repère = ${year}`,
    markExplain: {
      estimate: "Calculé à partir de chiffres officiels plutôt que d’une seule enquête directe.",
      provisional: "Première publication officielle\u00a0; peut être révisée par la suite.",
    },
    footnote: {
      estimate: "Estimation\u00a0: calculée à partir de chiffres officiels.",
      provisional: "Provisoire\u00a0: première publication officielle, sujette à révision.",
    },
    sourcesHeading: "Sources et méthode",
    officialSources: "Sources statistiques officielles",
    metaLabels: {
      ageGroup: "Âge",
      coverage: "Champ",
      baseline: "Repère 2019",
      latest: "Dernier chiffre",
      status: "Statut",
      updated: "Mis à jour",
      currency: "Monnaie",
      payGroup: "Groupe salarial",
      basket: "Panier officiel",
    },
    studentsIncluded: "Étudiants compris",
    studentsExcluded: "Ni emploi, ni études, ni formation",
    allAgesCoverage: "Tous âges (offres non ventilées par âge)",
    statusOfficial: "Enquête officielle",
    statusJobCentres: "Registres des agences pour l’emploi",
    provisionalNote: "Ce chiffre est provisoire et peut être révisé.",
    reportTitle: "Signaler une erreur",
    reportPrompt: "Un chiffre ou une traduction semble inexact\u00a0? Signale-le pour ce pays et cette vue.",
    reportPromptShort: "Un chiffre ou une traduction faux\u00a0?",
    reportCta: "Signaler ce chiffre",
    selectorLabel: "Choisir la tranche d’âge ou l’indicateur",
    sliceLabels: {
      ages1524: "15–24 ans",
      ages2534: "25–34 ans",
      ages1534: "15–34 ans",
      long1524: "1 an+ · 15–24",
      neet1524: "Ni emploi/études",
      inflationCosts: "Tes coûts",
      inflationCounts: "Ce qu’elle compte",
      buyLoan: "Mensualité",
      buyPrice: "Prix d’achat",
    },
    subtitles: {
      jobless_per_1000: (a) => `sur 1\u202f000 de ${a} ans cherchant un emploi`,
      jobless_per_1000_25_34: (a) => `sur 1\u202f000 de ${a} ans cherchant un emploi`,
      long_jobless_per_1000: (a) => `sur 1\u202f000 de ${a} ans cherchant depuis un an ou plus`,
      neet_per_1000: (a) => `sur 1\u202f000 de ${a} ans ni en emploi ni en études`,
      openings: (_t) => "demandeurs d’emploi par offre (tous âges)",
      heads: (a) => `personnes de ${a} ans cherchant un emploi`,
      pay: (base, who) => `par mois sur un salaire de ${base} en 2019, après les mêmes dépenses courantes · ${who}`,
      rent: (who) => `du salaire mensuel partent dans le loyer · ${who}`,
      buyLoan: (who) => `du salaire mensuel pour un nouveau prêt · ${who}`,
      buyPrice: (who) => `de salaire pour un logement valant 5 années de salaire en 2019 · ${who}`,
      inflation: (base) => `par mois aujourd’hui pour ce qui coûtait ${base} en 2019`,
    },
    chartUnits: {
      per1000: (a) => `En recherche d’emploi, sur 1\u202f000 · ${a} ans`,
      openings: (_t) => "Personnes en recherche d’emploi par offre · Tous âges",
      people: (a) => `Personnes · ${a} ans`,
      pay: (currency, who) => `${currency} aux prix de 2019 · ${who}`,
      rent: (who) => `% du salaire · ${who}`,
      buyLoan: (who) => `% du salaire · ${who}`,
      buyPrice: (who) => `Années de salaire · ${who}`,
      inflation: (base) => `Ce qui coûtait ${base} en 2019, par mois`,
    },
    compareScope: {
      hunting: (ages, students) => `Sur 1\u202f000 de ${ages} ans${students ? " · Étudiants compris" : ""}`,
      openings: (_ten) => "Personnes par offre · Tous âges",
      pay: () => `Notre exemple : à partir de 1\u202f000 par mois en 2019 · Monnaie locale`,
      rent: () => `Notre exemple : à partir de 1\u202f000 par mois en 2019, dont 30\u00a0% pour le loyer · Monnaie locale`,
      buyLoan: () => `Notre exemple : à partir de 1\u202f000 par mois en 2019, dont 30\u00a0% pour un nouveau prêt · Monnaie locale`,
      buyPrice: () => `Prix en années de salaire · 5 en 2019`,
      jobCountry: (latest) => `${latest} · Personnes cherchant un emploi`,
      jobCountryOpenings: (latest, _ten, baseline) => `${latest} · Par offre · ${baseline}`,
      inflationCosts: (base, from) => `${base}/mois en ${from} · Monnaie locale`,
      inflationCounts: () => `Panier officiel des prix à la consommation`,
    },
    // "par rapport à", not "depuis": "en hausse depuis 5 ans" would read as "for five years".
    dirPhrase: (d, w) => (d === "up" ? `en hausse par rapport à ${w}` : d === "down" ? `en baisse par rapport à ${w}` : `stable à ${w}`),
    dirFromBase: (d, w, y) => (d === "up" ? `en hausse par rapport à ${w} en ${y}` : d === "down" ? `en baisse par rapport à ${w} en ${y}` : `stable à ${w} (${y})`),
    fact: {
      rateHeadline: (p) =>
        `Dans **${p.worse} pays comparables sur ${p.total}**, par rapport à **2019**, _${p.more}_ — ${p.inCountry}, **${p.value} sur ${p.per}** (_${p.dir}_${p.caveat ? `\u00a0; ${p.caveat}` : ""}).`,
      rateMissing: (p) =>
        `Dans **${p.worse} pays comparables sur ${p.total}**, par rapport à **2019**, _${p.more}_ — **${withArticle(p.country)}** ${several(withArticle(p.country)) ? "n’ont" : "n’a"} _pas de chiffre comparable_.`,
      rateScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, ${p.inCountry}\u00a0: **${p.value}** _${p.subtitle}_ (_repère 2019_).`
          : `**${capital(p.when)}**, ${p.inCountry}\u00a0: **${p.value}** _${p.subtitle}_ (_${p.dir}_).`,
      openingsHeadline: (p) =>
        `Dans **${p.all ? `les ${p.total} pays comparables` : `${p.rose} pays comparables sur ${p.total}`}**, plus de personnes se disputent _chaque offre d’emploi_ qu’en **2019** — ${p.inCountry}, **${p.value} par offre** (_${p.dir}_${p.caveat ? `\u00a0; ${p.caveat}` : ""}).`,
      openingsMissing: (p) =>
        `Dans **${p.all ? `les ${p.total} pays comparables` : `${p.rose} pays comparables sur ${p.total}`}**, plus de personnes se disputent _chaque offre d’emploi_ qu’en **2019** — **${withArticle(p.country)}** ${several(withArticle(p.country)) ? "n’ont" : "n’a"} _pas de chiffre comparable_.`,
      openingsScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, **${p.value} personnes** se disputaient _chaque offre d’emploi_ ${p.inCountry} (_repère 2019_).`
          : `**${capital(p.when)}**, **${p.value} personnes** se disputaient _chaque offre d’emploi_ ${p.inCountry} (_${p.dir}_).`,
      countryHeadline: (p) =>
        p.isBase
          ? `${capital(p.inCountry)}, **${p.value}** personnes de ${p.ages} ans _cherchaient un emploi_ **${p.when}** (_repère 2019_).`
          : `${capital(p.inCountry)}, **${p.value}** personnes de ${p.ages} ans _cherchaient un emploi_ **${p.when}** (_${p.dir}_).`,
      countryMissing: (p) =>
        `**${sentence(withArticle(p.country))}** ${several(withArticle(p.country)) ? "n’ont" : "n’a"} _pas d’effectif comparable_ pour ${p.ages} ans.`,
      payHeadline: (p) => {
        const prices = p.cpiPct && p.tone === "same" ? ` les prix ont augmenté de **${p.cpiPct}** et le salaire a tout juste suivi\u00a0:` : p.cpiPct && p.tone === "worse" ? ` les prix ont augmenté de **${p.cpiPct}** et le salaire a décroché\u00a0:` : "";
        const now = !p.gap
          ? `le salaire d’exemple : **${p.result}** par mois`
          : `un salaire de **${p.base}** par mois en 2019, augmenté comme le salaire moyen, ${p.gap.sign > 0 ? `laisse aujourd’hui **${p.gap.amount}** par mois une fois payé le même coût de la vie` : p.gap.sign < 0 ? `manque aujourd’hui de **${p.gap.amount}** par mois pour le même coût de la vie` : "couvre aujourd’hui tout juste le même coût de la vie, sans reste"}`;
        return `Depuis **2019**, le salaire a battu le coût de la vie dans **${p.up} pays comparables sur ${p.total}** et a reculé dans **${p.down}**. ${capital(p.inCountry)},${prices} ${now}${p.caveat ? ` (_${lowerFirst(p.caveat)}_)` : ""}.`;
      },
      payScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, le salaire d’exemple ${p.inCountry} partait entièrement dans les dépenses courantes (_repère 2019_).`
          : `**${capital(p.when)}**, le salaire d’exemple ${p.inCountry} : **${p.value}** après les mêmes dépenses courantes (_${p.dir}_).`,
      rentHeadline: (p) =>
        `Le loyer prend **${p.more ? "plus" : "moins"}** de salaire qu’en **2019** dans **${p.leadCount} pays comparables sur ${p.total}** — ${p.inCountry}, **${p.value}** du salaire dans notre exemple (_${p.dir}_${p.caveat ? `\u00a0; ${p.caveat}` : ""}).`,
      rentMissing: (p) =>
        `Le loyer prend **${p.more ? "plus" : "moins"}** de salaire qu’en **2019** dans **${p.leadCount} pays comparables sur ${p.total}** — **${withArticle(p.country)}** ${several(withArticle(p.country)) ? "n’ont" : "n’a"} _pas de série de loyers comparable_.`,
      rentScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, le loyer prenait **${p.value}** du salaire ${p.inCountry} dans notre exemple (_repère 2019_).`
          : `**${capital(p.when)}**, le loyer prenait **${p.value}** du salaire ${p.inCountry} dans notre exemple (_${p.dir}_).`,
      buyLoanHeadline: (p) =>
        p.priceOnly
          ? `Un nouveau prêt prend plus du salaire qu’en **2019** dans **${p.up} pays comparables sur ${p.total}** — ${p.inCountry}, un logement coûte **${p.value}** de salaire dans notre exemple (_${p.dir}_${p.caveat ? `\u00a0; ${p.caveat}` : ""}).`
          : `Un nouveau prêt prend plus du salaire qu’en **2019** dans **${p.up} pays comparables sur ${p.total}** — ${p.inCountry}, **${p.value}** du salaire dans notre exemple (_${p.dir}_${p.caveat ? `\u00a0; ${p.caveat}` : ""}).`,
      buyLoanScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, ${p.priceOnly ? `un logement coûtait **${p.value}** de salaire` : `un nouveau prêt prenait **${p.value}** du salaire`} ${p.inCountry} dans notre exemple (_repère 2019_).`
          : `**${capital(p.when)}**, ${p.priceOnly ? `un logement coûtait **${p.value}** de salaire` : `un nouveau prêt prenait **${p.value}** du salaire`} ${p.inCountry} dans notre exemple (_${p.dir}_).`,
      buyPriceHeadline: (p) =>
        `Les prix des logements ont augmenté plus vite que les salaires depuis **2019** dans **${p.up} pays comparables sur ${p.total}** — ${p.inCountry}, un logement coûte **${p.value}** de salaire dans notre exemple (_${p.dir}_${p.caveat ? `\u00a0; ${p.caveat}` : ""}).`,
      buyPriceScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, un logement coûtait **${p.value}** de salaire ${p.inCountry} dans notre exemple (_repère 2019_).`
          : `**${capital(p.when)}**, un logement coûtait **${p.value}** de salaire ${p.inCountry} dans notre exemple (_${p.dir}_).`,
      inflationCostsHeadline: (p) =>
        `${capital(p.inCountry)}, le coût de la vie qui demandait **${p.base}** par mois en **2019** en demandait **${p.cost}** _${p.when}_.`,
      inflationCostsScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, les dépenses mensuelles s’élevaient à **${p.base}** ${p.inCountry} (_repère 2019_).`
          : `**${capital(p.when)}**, ce qui coûtait **${p.base}** en **2019** coûtait **${p.cost}** ${p.inCountry} (_${p.dir}_).`,
      inflationCountsHeadline: (p) =>
        p.homeStated
          ? `${capital(p.inCountry)}, l’inflation officielle compte _${p.rentUrbanOnly ? "les loyers urbains seulement" : "ton loyer"}_ — et **exclut** _le prix d’achat d’un logement_.`
          : `${capital(p.inCountry)}, l’inflation officielle compte _ton loyer_\u00a0; _aucune précision officielle sur le prix des logements_.`,
    },
  },
  passport: {
    paths: {
      job: (ages) => `Sur 1\u202f000 (${ages} ans)`,
    },
    jobEstimate: "Ce chiffre est une estimation.",
    noRentSeries: "Nous n’avons pas trouvé de série officielle des loyers depuis 2019 que l’on puisse comparer.",
    otherCount: (result) => `Un second chiffre officiel du salaire, pour d’autres années : ${result}.`,
    secondPeriod: (period) => `Le second chiffre du salaire couvre ${period}.`,
    before: "Pays précédent",
    after: "Pays suivant",
    share: "Partager la fiche",
    shared: "Enregistrée",
    making: "Création de ton ticket…",
    sharedDone: "Partagé",
    savedCopied: "Enregistré dans Téléchargements · lien copié",
    savedOnly: "Enregistré dans Téléchargements",
    seeYours: "Vois ton pays\u00a0:",
    pricesIn: (period) => `Prix\u00a0: ${period}`,
    sentence: (p) => `${p.where}, ${p.now}${p.what ? ` ${p.what}` : ""}${p.dir === "same" ? `, à peu près comme en ${p.year}` : `, contre ${p.was} en ${p.year}`}.`,
    verdict: { better: "Plus facile", worse: "Plus dur", same: "Pareil" },
    either: (a, b) => `${a} ou ${b}`,
    was: {
      job: (was) => `C’était ${was} en 2019.`,
      pay: (_) => "En 2019, le salaire et le coût de la vie étaient tous deux à 1\u202f000.",
      rent: (was) => `C’était ${was} en 2019.`,
      buy: (was) => `C’était ${was} en 2019.`,
    },
    /** A share ticket is read by someone else: no "your country", and nothing about what the page counts. */
    ticket: {
      estimate: "Une estimation, pas une enquête",
      broke: (last) => `Enquête modifiée : jusqu’en ${last}`,
    },
    badges: {
      from16: "enquête dès 16 ans",
      secondPeriod: (period) => `second chiffre\u00a0: ${period}`,
      otherCount: "second chiffre\u00a0: autres années",
    },
    meaning: {
      job: "Personnes de 15–24 ans sans emploi qui en cherchaient un, sur 1\u202f000 de cet âge.",
      pay: "Un exemple : 1\u202f000 bruts par mois en 2019, tout dépensé pour vivre. Ce que l’augmentation moyenne laisse en plus ou en moins après la hausse des prix.",
      rent: "Un exemple : un loyer de 300 sur 1\u202f000 par mois en 2019, puis les hausses moyennes des loyers et des salaires.",
      buy: "Un exemple : un nouveau prêt immobilier sur 30 ans qui prenait 30\u00a0% du salaire en 2019, au taux moyen de chaque année, puis les hausses moyennes des prix des logements et des salaires. Les années de salaire : le prix d’un logement qui en valait cinq en 2019.",
    },
  },
  handoff: {
    seen: {
      job: (p) => `${capital(p.inCountry)}, ${p.value} personnes de ${p.ages} ans sur 1\u202f000 cherchaient du travail ${p.when}, contre ${p.was} en 2019.`,
      rent: (p) => `${capital(p.inCountry)}, le loyer prend ${p.value} du salaire dans notre exemple, contre ${p.was} en 2019.`,
      buy: (p) => `${capital(p.inCountry)}, un nouveau prêt immobilier prend ${p.value} du salaire dans notre exemple, contre ${p.was} en 2019.`,
    },
    plain: {
      job: (inCountry) => `Tu as vu le marché du travail ${inCountry}.`,
      rent: (inCountry) => `Tu as vu les salaires, les prix et les loyers ${inCountry}.`,
      buy: (inCountry) => `Tu as vu ce que coûte un logement ${inCountry}.`,
    },
    ask: {
      pay: "Une fois en poste, le salaire suit-il les prix et les loyers ?",
      home: "Peux-tu acheter un logement avec ton propre salaire ?",
      job: "Retour au départ : est-il plus dur de trouver un emploi ?",
    },
  },
  officialStatistics: "statistiques officielles",
  unPopulation: "chiffres de population de l’ONU",
  unPopulationFull: "Nations unies, Perspectives de la population mondiale",
  publishers: {
    oecd_taxing_wages: "OCDE", br_tax_law_2026: "droit fiscal brésilien", cn_tax_law: "droit fiscal chinois", ibge_sidra_5437: "office statistique du Brésil", cbs_prices: "office statistique des Pays-Bas", omi_report: "Observatoire du marché immobilier de l’Agence des recettes italienne", omi_rents: "Observatoire du marché immobilier de l’Agence des recettes italienne", mlit_reinfolib: "ministère japonais du Territoire, des Infrastructures, des Transports et du Tourisme", estat_retail_rent: "Bureau des statistiques du Japon", cbs_housing_costs: "office statistique des Pays-Bas", dvf_stats: "registre des ventes immobilières (DVF)", carte_loyers: "ministère de la Transition écologique", cso_rppr: "office statistique d’Irlande", cso_rtb_rents: "Residential Tenancies Board", ecb_deposits_eu_west: "Banque centrale européenne",
    ilostat: "Bureau de l’ONU pour le travail", statcan: "Statistique Canada", statcan_jvws: "Statistique Canada", estat_japan: "Bureau des statistiques du Japon", japan_cpi: "Bureau des statistiques du Japon",
    eurostat: "Eurostat", eurostat_jvs: "Eurostat", eurostat_lci: "Eurostat", destatis_wage_index: "Office statistique allemand", bls_jolts: "Bureau américain des statistiques du travail", bls_cpi: "Bureau américain des statistiques du travail", ons_vacancies: "Office britannique des statistiques", ons_lfs: "Office britannique des statistiques", ons_cpi: "Office britannique des statistiques",
    oecd_wages: "OCDE", oecd_cpi: "OCDE", nbs_wages: "Bureau national des statistiques de Chine", worldbank: "Banque mondiale", bis_rpp: "Banque des règlements internationaux",
    mospi_cpi: "Office indien des statistiques", ibge_ipca: "Office brésilien des statistiques",
    ecb_mir: "Banque centrale européenne", snb_rates: "Banque nationale suisse", rbi_walr: "Banque centrale indienne", boc_rates: "Banque du Canada", boe_rates: "Banque d’Angleterre",
    berlin_gaa: "Comité d’évaluation de Berlin", zurich_sales: "Ville de Zurich",
    geneva_ocstat: "Office genevois de la statistique", nhb_residex: "Banque nationale indienne du logement",
    bfs_rents: "Office suisse de la statistique", uk_hpi_ftb: "Cadastre britannique (HM Land Registry)", uk_income_tax: "GOV.UK",
    uk_national_insurance: "GOV.UK", uk_stamp_duty: "GOV.UK", wales_ltt: "Gouvernement gallois", scotland_lbtt: "Gouvernement écossais", ons_pipr: "Office britannique des statistiques", india_income_tax: "Fisc indien", 
    census_acs_homes: "Bureau américain du recensement", mhlw_openings: "Ministère japonais du Travail", estat_bsws: "Ministère japonais du Travail", census_hvs: "Bureau américain du recensement", deutschlandatlas_rents: "Deutschlandatlas", nrw_boards: "Commissions d’évaluation de Rhénanie-du-Nord-Westphalie", hamburg_board: "Commission d’évaluation de Hambourg", brandenburg_board: "Commissions d’évaluation du Brandebourg", luebeck_board: "Commission d’évaluation de Lübeck", mospi_plfs_cities: "Office indien des statistiques",
    bls_cps_earnings: "Bureau américain des statistiques du travail", ons_ashe6: "Office britannique des statistiques", ons_ashe8: "Office britannique des statistiques", ba_entgelt: "Agence fédérale allemande pour l’emploi", bfs_lse: "Office suisse de la statistique", cbs_income: "Office néerlandais de la statistique", scb_salary: "Office suédois de la statistique", ine_eaes: "Office espagnol de la statistique", fhfa_nmdb: "Agence fédérale américaine du financement du logement", bcb_sgs: "Banque centrale du Brésil", pboc_mpr: "Banque populaire de Chine", de_tax_law_2026: "Droit fiscal allemand", us_tax_2026: "Fisc américain", estv_tax_calculator: "Administration fédérale des contributions", scottish_income_tax: "GOV.UK", uk_student_loans: "GOV.UK", ecb_deposit_rates: "Banque centrale européenne", boe_deposit_rates: "Banque d’Angleterre", snb_deposit_rates: "Banque nationale suisse", rbi_deposit_rates: "Banque centrale indienne", fdic_national_rates: "Assureur américain des dépôts", bmf_fund_example: "Ministère allemand des Finances", fca_projection_rate: "Régulateur financier britannique", philadelphia_fed_spf: "Banque fédérale de réserve de Philadelphie", estv_return_estimate: "Administration fédérale des contributions", epfo_interest_rate: "Gouvernement indien", india_stamp_duty: "Services d’enregistrement des États indiens", statat_vpi: "Office autrichien de la statistique", gus_cpi: "Office polonais de la statistique", mospi_plfs: "Office indien des statistiques",
    mivau_valor_tasado: "Ministère espagnol du Logement", mivau_serpavi: "Ministère espagnol du Logement", es_tax_law_2026: "Droit fiscal espagnol", ecb_deposit_rates_es: "Banque centrale européenne", esma_costs_perf_2025: "Régulateur européen des marchés financiers",
    ine_prt_sales: "Office portugais des statistiques", ine_prt_rents: "Office portugais des statistiques", pt_tax_law_2026: "Droit fiscal portugais", pt_cimt_2026: "Droit fiscal portugais", on_ltt: "Ministère des Finances de l’Ontario", toronto_mltt: "Ville de Toronto", bc_ptt: "Gouvernement de la Colombie-Britannique", montreal_mutation: "Ville de Montréal", ab_land_titles: "Gouvernement de l’Alberta", ecb_deposit_rates_prt: "Banque centrale européenne",
    statcan_census_homes: "Statistique Canada", statcan_cmhc_rents: "Statistique Canada et Société canadienne d’hypothèques et de logement", ca_tax_law_2026: "Droit fiscal canadien", boc_deposit_rates: "Banque du Canada", ifp_fpcanada_pag: "Instituts canadiens de planification financière",
    statistik_at_prices: "Office autrichien de la statistique", statistik_at_rents: "Office autrichien de la statistique", at_tax_law_2026: "Droit fiscal autrichien", ecb_deposit_rates_aut: "Banque centrale européenne",
    nbp_barn: "Banque nationale de Pologne", pl_tax_law_2026: "Droit fiscal polonais", ecb_deposit_rates_pol: "Banque centrale européenne",
    scb_brf_prices: "Office suédois de la statistique", census_acs_rooms: "Bureau américain du recensement", statcan_census_bedrooms: "Statistique Canada", cso_ber_floor_area: "office statistique d’Irlande", geo_dvf: "registre des ventes immobilières", ehs_stock_profile: "ministère britannique du Logement", cbs_stock_size: "office statistique des Pays-Bas", scb_dwelling_rooms: "Office suédois de la statistique", se_tax_law_2026: "Droit fiscal suédois", ecb_deposit_rates_swe: "Banque centrale européenne", svensk_forsakring_prognos: "Organismes suédois d’assurances et de retraites",
  },
  countries: {
    USA: { name: "États-Unis", subject: "les États-Unis", object: "les États-Unis", in: "aux États-Unis" },
    CAN: { name: "Canada", subject: "le Canada", object: "le Canada", in: "au Canada" },
    CHN: { name: "Chine", subject: "la Chine", object: "la Chine", in: "en Chine" },
    DEU: { name: "Allemagne", subject: "l’Allemagne", object: "l’Allemagne", in: "en Allemagne" },
    JPN: { name: "Japon", subject: "le Japon", object: "le Japon", in: "au Japon" },
    IND: { name: "Inde", subject: "l’Inde", object: "l’Inde", in: "en Inde" },
    GBR: { name: "Royaume-Uni", subject: "le Royaume-Uni", object: "le Royaume-Uni", in: "au Royaume-Uni" },
    FRA: { name: "France", subject: "la France", object: "la France", in: "en France" },
    ITA: { name: "Italie", subject: "l’Italie", object: "l’Italie", in: "en Italie" },
    BRA: { name: "Brésil", subject: "le Brésil", object: "le Brésil", in: "au Brésil" },
    CHE: { name: "Suisse", subject: "la Suisse", object: "la Suisse", in: "en Suisse" },
    IRL: { name: "Irlande", subject: "l’Irlande", object: "l’Irlande", in: "en Irlande" },
    AUT: { name: "Autriche", subject: "l’Autriche", object: "l’Autriche", in: "en Autriche" },
    NLD: { name: "Pays-Bas", subject: "les Pays-Bas", object: "les Pays-Bas", in: "aux Pays-Bas" },
    ESP: { name: "Espagne", subject: "l’Espagne", object: "l’Espagne", in: "en Espagne" },
    PRT: { name: "Portugal", subject: "le Portugal", object: "le Portugal", in: "au Portugal" },
    SWE: { name: "Suède", subject: "la Suède", object: "la Suède", in: "en Suède" },
    POL: { name: "Pologne", subject: "la Pologne", object: "la Pologne", in: "en Pologne" },
  },
  cities: {
    "The Hague": "La Haye",
Genoa: "Gênes",     Dresden: "Dresde", Duisburg: "Duisbourg", Frankfurt: "Francfort", Hamburg: "Hambourg",
    London: "Londres", Edinburgh: "Édimbourg", "Newcastle upon Tyne": "Newcastle",
    Philadelphia: "Philadelphie",
    Basel: "Bâle", Bern: "Berne", Geneva: "Genève",
    Bengaluru: "Bangalore", Kolkata: "Calcutta", Mumbai: "Bombay", "New Town Kolkata": "New Town (Calcutta)",
    Barcelona: "Barcelone", Valencia: "Valence", Seville: "Séville", Lisbon: "Lisbonne", Montreal: "Montréal", Vienna: "Vienne", Warsaw: "Varsovie", Kraków: "Cracovie", Gothenburg: "Göteborg",
  },
  money: {
    USD: (n, text) => `${before(text)} ${one(n) ? "dollar" : "dollars"}`,
    CAD: (n, text) => `${before(text)} ${one(n) ? "dollar canadien" : "dollars canadiens"}`,
    EUR: (n, text) => `${/(million|milliard|billion)s?$/.test(text) ? `${text} d’` : `${text} `}${one(n) ? "euro" : "euros"}`,
    JPY: (n, text) => `${before(text)} ${one(n) ? "yen" : "yens"}`,
    INR: (n, text) => `${before(text)} ${one(n) ? "roupie" : "roupies"}`,
    GBP: (n, text) => `${before(text)} ${one(n) ? "livre" : "livres"}`,
    BRL: (n, text) => `${before(text)} ${one(n) ? "réal" : "réaux"}`,
    CHF: (n, text) => `${before(text)} ${one(n) ? "franc" : "francs"}`,
    CNY: (n, text) => `${before(text)} ${one(n) ? "yuan" : "yuans"}`,
    SEK: (n, text) => `${before(text)} ${one(n) ? "couronne" : "couronnes"}`,
    PLN: (n, text) => `${before(text)} ${one(n) ? "zloty" : "zlotys"}`,
  },
  currencies: {
    USD: "dollars", CAD: "dollars canadiens", EUR: "euros", JPY: "yens", INR: "roupies", GBP: "livres", BRL: "réaux", CHF: "francs", CNY: "yuans", SEK: "couronnes", PLN: "zlotys",
  },
  moneyWords: ["francs", "franc", "euros", "euro", "livres", "livre", "dollars", "dollar", "yens", "yen", "roupies", "roupie", "réaux", "réal", "yuans", "yuan", "couronnes", "couronne", "zlotys", "zloty"],
  units: {
    years: (n, text) => `${text}\u00a0${one(n) ? "an" : "ans"}`,
    months: (_, text) => `${text}\u00a0mois`,
    yearsAndMonths: (years, months) => `${years} et ${months}`,
    million: (n, text) => (n ? `${text} ${one(n) ? "million" : "millions"}` : text),
    billion: (text) => `${text}\u00a0${many(text) ? "milliards" : "milliard"}`,
    trillion: (text) => `${text}\u00a0${many(text) ? "billions" : "billion"}`,
    crore: (text) => `${text}\u00a0${many(text) ? "crores" : "crore"}`,
    lakhCrore: (text) => `${text}\u00a0lakh\u00a0${many(text) ? "crores" : "crore"}`,
    short: { thousand: "k", million: "M", billion: "Md", trillion: "Bn", lakh: " lakh", crore: " crore", lakhCrore: " lakh crore" },
    squareMetres: (text) => `${text} m²`,
    squareFeet: (text) => `${text} pieds carrés`,
    miles: (text) => `${text} miles`,
    kilometres: (text) => `${text} km`,
  },
  period: { baseIs: (who, base) => `Quand le salaire est mis face aux coûts, « 2019 » désigne pour ${who} : ${base}.`, to: (month, year) => `à ${month} ${year}`, months: (from, to, year) => `${from}–${to} ${year}`, sameMonths: (now, then) => `Quand un chiffre porte sur ${now}, « 2019 » désigne ${then} : un mois entre les deux n’a jamais été relevé.`, range: (from, to, year) => `${from}–${to} ${year}`, yearTo: (month, year) => `12 mois à fin ${month} ${year}`, named: (label, kind) => kind === "quarters" ? `les ${label}` : `${label}`, when: (label, kind) => kind === "months" ? `sur ${label}` : kind === "quarters" ? `sur les ${label}` : `en ${label}` },
  setup: {
    ownMoney: "Montants par mois, dans la monnaie de chaque pays.",
    pay: (pay, from) => `Un exemple : ${pay} bruts par mois en ${from}, tout dépensé pour vivre, puis l’augmentation moyenne. Le reste : derniers chiffres, datés. Montants par mois, dans la monnaie de chaque pays.`,
    rent: (rent, pay, from) => `Notre exemple part du même point dans chaque pays en ${from} : ${rent} de loyer pour ${pay} bruts. Parts actuelles : derniers chiffres. Montants par mois, dans la monnaie de chaque pays.`,
    buy: (years, share, from) => `Notre exemple part du même point dans chaque pays en ${from} : logement à ${years} années de salaire, nouveau prêt sur 30 ans à ${share}. Montants par mois, dans la monnaie de chaque pays.`,
    own: (pay, from, last) => `Entre ton salaire. Les chiffres en gris sont un exemple : ${pay} par mois en ${from}, et l’augmentation moyenne jusqu’au dernier chiffre officiel, qui couvre ${last}.`,
  },

  job: {
    estimated: "estimation",
    fifteen: "Les jeunes de 15 ans sont comptés comme ne cherchant pas d’emploi\u00a0: l’enquête ne pose ces questions qu’à partir de 16 ans.",
    tabs: { hunting: "Chercher un job", openings: "À pourvoir", yourCountry: "L’emploi chez toi" },
    /** Above the first headline of the home page: what the site answers. */
    opening: (year: string, countries: string) => `Est-il plus dur d’entrer dans la vie adulte qu’en ${year}\u00a0? ${countries} pays, chiffres officiels.`,
    rates: {
      jobless_per_1000: { label: "Cherchent un job", more: "plus de jeunes cherchent du travail", line: "n’avaient pas d’emploi et en cherchaient un" },
      jobless_per_1000_25_34: { label: "Cherchent un job", more: "plus de 25–34 ans cherchent du travail", line: "n’avaient pas d’emploi et en cherchaient un" },
      long_jobless_per_1000: { label: "Cherchent depuis un an ou plus", more: "plus de jeunes cherchent du travail depuis un an ou plus", line: "cherchaient du travail depuis un an ou plus" },
      neet_per_1000: { label: "Ni en emploi ni en études", more: "davantage de jeunes ne sont ni en emploi ni en études", line: "n’étaient ni en emploi, ni en études, ni en formation" },
    },
    rateHeading: (worse, total, more) => `Dans ${worse} pays sur ${total}, ${more} qu’en 2019`,
    rateLine: (p) =>
      `Sur ${p.per} personnes de ${p.age} ans, combien ${p.line}, derniers chiffres, chacun avec sa date, par rapport à 2019.${p.students ? " Étudiants compris." : ""}`,
    show: "Afficher",
    showOption: (label, age) => `${label}, ${age} ans`,
    bar: (name, was, now, when) => `Barre pour ${name} : ${was} en 2019, ${now} ${when}`,
    why: {
      CHN: "Estimation de l’ONU, pas une enquête",
      JPN: "Ne compte que les personnes et les postes inscrits aux agences publiques pour l’emploi.",
      FRA: "Définit un poste à pourvoir à sa façon, selon l’office statistique de l’UE.",
    },
    whyNote: (name, why) => `${name} : ${why}`,
    surveyChanged: (names) => `Une partie de l’écart peut venir d’une nouvelle méthode d’enquête : ${names}`,
    surveyChangedHere: (inCountry) => `${capital(inCountry)}, une partie de l’écart peut venir d’une nouvelle méthode d’enquête.`,
    estimate: (total) => ({ mine: `Ton pays : une estimation, pas comptée dans les ${total}`, group: `Une estimation, pas comptée dans les ${total}` }),
    otherWay: (total) => ({ mine: `Ton pays : compté autrement, pas inclus dans les ${total}`, group: `Comptage différent, hors des ${total}` }),
    aboutHunting: "Sur ce graphique : chercher du travail",
    openingsHeading: (rose, total, all) => `Plus de monde se dispute chaque poste à pourvoir qu’en 2019 dans ${all ? `les ${total}` : `${rose} des ${total}`} pays comparables`,
    /** Spain and Portugal: their official vacancy surveys list few open jobs, so many people per job. */
    fewVacancies: "L’enquête officielle recense peu d’offres",
    openingsLine: (_ten) => `Combien de personnes de tout âge cherchaient du travail pour chaque poste à pourvoir (non ventilés par âge), derniers chiffres datés par rapport à 2019.`,
    aboutOpenings: "Sur ce graphique : postes à pourvoir",

    newSurvey: (p) => `${p.country}, nouvelle enquête : ${p.value} sur ${p.per}, ${p.ages} ans, ${p.when}. Pas comparable avec 2019.`,
    noCountHeading: (country) => `Pas de chiffre comparable pour ${country}`,
    noCountEstimate: (name) => `${sentence(withArticle(name))} ne ${several(withArticle(name)) ? "publient" : "publie"} pas d’enquête comptée de cette façon. L’estimation du bureau de l’ONU pour le travail est dans l’onglet « Chercher un job ».`,
    noCountOther: "Les autres pays sont sous « Chercher un job ».",
    goHunting: "Voir « Chercher un job »",
    aboutCountry: "Sur ce graphique : ton pays",
    compareWith: "Comparer 2019 avec",
    howMany: (inCountry, when) => `Combien de jeunes cherchaient du travail ${inCountry} ${when} ?`,
    asMany: (inCountry, when, ages) => `${capital(inCountry)}, à peu près autant de ${ages} ans cherchaient du travail ${when} qu’en 2019`,
    gap: (p) =>
      `${capital(p.inCountry)}, ${before(p.gap)} personnes de ${p.ages} ans de ${p.up ? "plus" : "moins"} qu’en 2019 cherchaient du travail${p.when === null ? "" : ` ${p.when}`}`,
    countryLine: (when) => `Effectifs d’entrée (15–24) et de début de carrière (25–34)\u00a0: personnes cherchant un emploi, ${when} par rapport à 2019.`,
    aged: (ages) => `${ages} ans`,
    ofAged: (now, was, per, ages) => `${now} sur ${per} (${ages} ans) · était ${was} en 2019`,
    agedNoFigure: (ages) => `${ages} ans : pas de chiffre comparable.`,
    bothAges: (ages) => `Total, ${ages} ans`,
    indiaNote: "L’enquête indienne ne couvre pas tout le monde : les vrais nombres sont sans doute plus élevés",
    openElsewhere: (inCountry) => `Les postes à pourvoir ${inCountry} sont comptés autrement : voir l’onglet « À pourvoir »`,
    openMissing: (inCountry) => `Pas de chiffre comparable : postes à pourvoir ${inCountry}`,
    aboutYoung: "Sur ce graphique : les jeunes qui cherchent du travail",
    perOpenings: (now, was, _ten) => `${now} ${many(now) ? "personnes cherchaient" : "personne cherchait"} du travail pour chaque poste à pourvoir, contre ${was} en 2019`,
    openingsCountryLine: (when) => `Personnes de tout âge qui cherchaient du travail, et postes à pourvoir (non ventilés par âge), ${when} par rapport à 2019.`,
    everyone: "En recherche, tout âge",
    openJobs: "Postes à pourvoir",
    aboutPeopleJobs: "Sur ce graphique : les gens et les postes à pourvoir",
  },

  paid: {
    urbanOnly: "zones urbaines seulement",
    provisional: "provisoire",
    provisionalNote: "Le chiffre du salaire est provisoire.",
    shownTo: (year) => `chiffres jusqu’en ${year}`,
    tabs: { pay: "Salaire", inflation: "Prix", renting: "Loyer", buying: "Prix et crédit", canIBuy: "Puis-je me le permettre\u00a0?", myPay: "Saisis ton salaire" },
    ours: { china: "Entreprises publiques, étrangères, par actions", young: "Salariés de 25–34 ans", younger: "Salariés de 22–29 ans", all: "Tous âges, temps plein" },
    short: { china: "Entreprises publiques, étrangères, par actions", young: "25–34 ans", younger: "22–29 ans", all: "Tous âges" },
    afterColon: (who) => lowerFirst(who),
    otherYears: "Autres années",
    amountsIn: (currency) => `Montants en ${currency}`,
    keptUpWithPrices: "le salaire a suivi les prix",
    payAfterPrices: (up, size) => `salaire en ${up ? "hausse" : "baisse"} de ${size} après inflation`,
    earns: "Salaire",
    points: (text, one) => `${text}\u00a0${one ? "pt" : "pts"}`,
    pointsLong: (text, one) => `${text}\u00a0${one ? "point" : "points"}`,
    pointsNote: "Un écart en points : des points de pourcentage",
    /** A second count of other years: another survey, named first. */
    otherSurvey: (who) => `Autre enquête (${lowerFirst(who)})`,
    shortYears: (text, one) => `${text}\u00a0${one ? "an" : "ans"}`,
    bar: (name, who, result) => `Barre pour ${name}${who ? `, ${who}` : ""} : ${result}`,
    nothingLeft: "rien ne reste",
    justCovered: (pay) => `${pay} couvraient tout juste les dépenses`,
    hourlyIndex: "Le chiffre du salaire est un indice officiel du salaire par heure travaillée\u00a0: l’exemple garde les mêmes heures qu’en 2019.",
    left: (sum) => `reste ${sum}`,
    short_: (sum) => `manque ${sum}`,
    group: {
      broke: (next, last) => `Enquête modifiée en ${next} : chiffres jusqu’en ${last}, non comptés`,
      yourCountryBroke: (next, last) => `Ton pays : enquête modifiée en ${next}, chiffres jusqu’en ${last}, non comptés`,
      priceOnly: "Pas de taux pour 2019 : le prix seul",
      noRate: "Pas de taux publié : le prix seul",
      yourCountryPriceOnly: "Ton pays : pas de taux pour 2019, le prix seul",
      yourCountryNoRate: "Ton pays : pas de taux publié, le prix seul",
      yourCountryPriceOnlyUrban: "Ton pays : pas de taux pour 2019, seulement le prix en zone urbaine",
      yourCountryNoRateUrban: "Ton pays : pas de taux publié, seulement le prix en zone urbaine",
      secondSays: "Second chiffre de salaire : à peu près pareil",
      even: "À peu près pareil, à 1 % près",
      same: "À peu près comme en 2019",
      split: "Deux salaires officiels divergent",
      yourCountrySplit: "Ton pays : deux salaires officiels divergent",
    },
    whoseNote: (young, younger) => `Salaire des 25–34 ans pour : ${young}${younger && ` ; des 22–29 ans pour : ${younger}`} ; tous âges ailleurs.`,
    pay: {
      heading: (p) =>
        `Le salaire a augmenté plus vite que le coût de la vie dans ${p.up} pays sur ${p.total}${p.apart ? " comparables" : ""}, moins vite dans ${p.down} ; ${p.unclear} ${many(p.unclear) ? "restent incertains" : "reste incertain"}`,
      up: "Le salaire a augmenté plus vite", down: "Le salaire a augmenté moins vite",
      otherUp: "Autres pays : le salaire a augmenté plus vite", otherDown: "Autres pays : le salaire a augmenté moins vite", otherSame: "Autres pays : à peu près pareil, à 1 % près",
      urban: "Zones urbaines seulement, non compté", yourCountryUrban: "Ton pays : zones urbaines seulement, non compté",
      left: "Manque chaque mois", right: "Reste chaque mois",
      costShort: "Coûts",
      footTitle: "Salaire et coût de la vie",
    },
    rent: {
      heading: (p) =>
        p.downCount > p.upCount
          ? `Le loyer prend une part du salaire plus petite qu’en ${p.year} dans ${p.down} pays sur ${p.total}${p.apart ? " comparables" : ""}, plus grande dans ${p.up}`
          : `Le loyer prend une part du salaire plus grande qu’en ${p.year} dans ${p.up} pays sur ${p.total}${p.apart ? " comparables" : ""}, plus petite dans ${p.down}`,
      up: "Plus grande part du salaire", down: "Plus petite part du salaire",
      otherUp: "Autres pays : plus grande part du salaire", otherDown: "Autres pays : plus petite part du salaire", otherSame: "Autres pays : à peu près comme en 2019",
      urban: "Loyer en zone urbaine seulement, non compté", yourCountryUrban: "Ton pays : loyer en zone urbaine seulement, non compté",
      costShort: "Loyer",
      footTitle: "Salaire et loyer",
    },
    buy: {
      heading: (p) => `Un nouveau prêt immobilier prend plus du salaire qu’en ${p.year} dans ${p.up} pays sur ${p.total}${p.apart ? " comparables" : ""}`,
      up: "Un nouveau prêt prend plus du salaire", down: "Un nouveau prêt prend moins du salaire",
      otherUp: "Autres pays : un nouveau prêt prend plus du salaire", otherDown: "Autres pays : un nouveau prêt prend moins du salaire", otherSame: "Autres pays : à peu près comme en 2019",
      price: (years) => `Prix : ${years} années de salaire`,
      priceWas: (years, year) => `Était ${years} en ${year}`,
      urban: "Non compté : prix des logements en ville seulement", yourCountryUrban: "Ton pays : non compté, prix des logements en ville seulement",
      costShort: "Mensualité",
      footTitle: "Salaire et prix des logements",
    },
    yearsOfPay: (text) => ans(text),
    rentNote: "Loyer de tous les locataires ; un nouveau bail coûte souvent plus",
    noRentFigure: (names) => `Sans chiffre de loyer : ${names}`,
    percentWords: (text) => `${text} %`,
  },

  inflation: {
    viewsLabel: "Quoi afficher",
    views: { costs: "Ce que ça t’a coûté", countries: "Ce qu’elle compte" },
    next: "Ce que compte l’inflation",
    start: "Départ",
    thatYear: " sur l’année",
    up: (size) => `+ ${size}`,
    down: (size) => `− ${size}`,
    bar: (when, cost, base, from) => `Barre : ${cost} ${when}, contre ${base} en ${from}`,
    costsHeading: (p) =>
      `${capital(p.inCountry)}, ce qui coûtait ${p.base} en ${p.from} coûtait ${p.cost} ${p.when}`,
    countsHeading: (inCountry, rentUrbanOnly, homeStated) =>
      homeStated
        ? `${capital(inCountry)}, l’inflation compte ${rentUrbanOnly ? "le loyer en zone urbaine seulement, et" : "ton loyer, mais"} pas le prix d’un logement`
        : `${capital(inCountry)}, l’inflation compte ton loyer\u202f; nous n’avons rien trouvé d’officiel sur le prix d’un logement`,
    costsLine: (base, from, homeStated) => `Les courses et factures d’un ménage type, ${base} par mois en ${from}, aux prix de chaque année suivante.${homeStated ? " L’achat d’un logement n’est pas inclus." : ""}`,
    countsLine: "L’inflation, c’est la hausse des prix de ce qu’achète un ménage type. Si tu achètes autre chose, tes coûts montent autrement.",
    fromYear: "De",
    toYear: "À",
    heads: { costs: "Tes dépenses", counted: "Compté ?", means: "Ce que ça change pour toi" },
    counted: { yes: "Compté", part: "En partie", no: "Pas compté", unknown: "Non précisé" },
    daily: { label: "Courses, énergie, transports, sorties", means: "Les factures et achats du quotidien d’un ménage type." },
    questions: {
      rent: { label: "Ton loyer", yes: "Ce que paient les locataires en moyenne. Un nouveau bail peut coûter plus.", part: "Zones urbaines seulement. Les loyers des villages n’y sont pas.", no: "" },
      own: { label: "Vivre chez toi, en propriétaire", yes: "Compté comme le loyer que le logement rapporterait, pas comme les mensualités du prêt.", part: "Zones urbaines seulement, au loyer que le logement rapporterait.", no: "Ce que ça te coûte ne fait pas bouger ce chiffre." },
      health: { label: "Assurance santé", yes: "", part: "", no: "" },
      loan: { label: "Intérêts d’un prêt immobilier", yes: "Quand les taux des prêts montent, ce chiffre monte aussi.", part: "", no: "Quand les taux des prêts montent, ce chiffre ne le montre pas." },
      buy: { label: "Le prix d’un logement", yes: "", part: "", no: "Les prix des logements peuvent flamber sans faire bouger ce chiffre." },
    },
    ownerCosts: "Compté à son coût réel : intérêts du prêt, taxes et réparations.",
    ownAustria: "Une partie des coûts des propriétaires est comprise. Pas le loyer que le logement rapporterait.",
    ownIreland: "Compté à travers les intérêts des prêts immobiliers.",
    ownChina: "Un coût est inclus. On n’a trouvé aucune page qui dise comment.",
    notStated: "On n’a trouvé aucune page officielle qui le dise, dans un sens ou dans l’autre.",
    everywhere: "L’impôt sur le revenu et l’épargne sont exclus partout",
    alsoLeaves: (country, who) => `${capital(country)} ${several(country) ? "excluent" : "exclut"} aussi ${lowerFirst(who)}`,
    people: { "Rural areas": "Les habitants des zones rurales", "People who live alone": "Les personnes qui vivent seules", "Housing in villages": "Les logements des villages" },
    footCosts: "Coût de la vie",
    footCounts: "Ce que compte l’inflation",
  },

  myPay: {
    heading: "Ton salaire a-t-il suivi le coût de la vie ?",
    compareTitle: "Ton salaire face au coût de la vie",
    compareScope: (pay, from) => `Entre ton salaire · Gris : notre exemple, à partir de ${pay} par mois en ${from}`,
    splitNote: "Gris : les deux chiffres officiels du salaire divergent",
    field: (period, currency) => `Salaire mensuel brut ${period}\u00a0(${currency})`,
    fieldNow: (currency) => `Salaire mensuel brut actuel\u00a0(${currency})`,
    slide: (when) => `Glisse pour changer ton salaire ${when}`,
    compare: (period) => `Comparer ${period}\u00a0avec`,
    wrong: (like) => `Écris un montant entier au-dessus de 0, comme ${like}`,
    example: (text) => `Exemple : ${text}`,
    justAbout: (sum, spare) => `à peu près, ${spare ? `avec ${sum} de marge par mois` : `il manque ${sum} par mois`}`,
    exactly: "oui, pile",
    spare: (sum) => `oui, avec ${sum} de marge par mois`,
    missing: (sum) => `non, il manque ${sum} par mois`,
    twoAnswers: (example) => `${example ? "Exemple : deux" : "Deux"} chiffres officiels du salaire, deux réponses`,
    inOtherYears: (bought) => `sur d’autres années, ${bought}`,
    paidWho: (sum, cost, who) => `Salaire *${sum}*, coûts *${cost}* : ${lowerFirst(who)}`,
    neededBoth: (then, from) => `Coûts : ce que ${then} par mois payaient en ${from}, aux prix de chaque réponse.`,
    typeBoth: (year) => `Écris aussi ton salaire de ${year}`,
    check: "Vérifie le montant signalé",
    needed: (then, from, needed, when) => `Ce que ${then} par mois payaient en ${from} coûtait *${needed}* par mois ${when}.`,
    steepInflationEven: (pct) => `Les prix ont bondi de ${pct} : même suivre le rythme ne laisse presque aucun gain réel — toute hausse plus faible fait perdre du terrain.`,
    steepInflationBehind: (pct) => `Les prix ont bondi de ${pct} et ce salaire a décroché.`,
    reached: (now) => `Avec l’augmentation moyenne, le salaire a atteint *${now}*.`,
    earned: (now) => `Tu as gagné *${now}*.`,
    finding: (p) => {
      const { pay, second } = p;
      const who = p.whose === "pay" ? "le salaire" : p.whose === "example" ? "le salaire de l’exemple" : "ton salaire";
      /** A rise or fall that goes the same way as the one before it needs no verb of its own. */
      const after = (x: { down: boolean; size: string }, previous: boolean) => (x.down === previous ? `de ${x.size}` : moved(x.down, x.size));
      if (pay && second?.costs) {
        const other = pay.down === second.down && p.costsDown === second.costs.down
          ? `${second.size} contre ${second.costs.size}` : `salaire ${second.down ? "−" : "+"} ${second.size}, coûts ${second.costs.down ? "−" : "+"} ${second.costs.size}`;
        return `${capital(p.inCountry)}, salaire ${pay.down ? "−" : "+"} ${pay.size}, coûts ${p.costsDown ? "−" : "+"} ${p.costs} (autre chiffre : ${other}), depuis ${p.from}`;
      }
      let said = "";
      if (pay) {
        if (p.otherYears) said = ` et le salaire (${p.otherYears}) ${moved(pay.down, pay.size)}`;
        else if (!second) said = ` et ${who} ${pay.flat ? "n’a pas changé" : p.whose === "yours" ? moved(pay.down, pay.size) : after(pay, p.costsDown)}`;
        else if (second.equal) said = ` et le salaire ${after(pay, p.costsDown)} ${p.apart ? "selon les deux chiffres, à des dates différentes" : "selon les deux chiffres officiels"}`;
        else said = ` et le salaire ${after(pay, p.costsDown)} ou ${after(second, pay.down)}, selon deux chiffres officiels`;
      }
      return `${capital(p.inCountry)}, le coût de la vie ${moved(p.costsDown, p.costs)}${said}, depuis ${p.from}`;
    },
    since: (from) => `Évolution depuis ${from}, en pourcentage.`,
    colours: (p) => {
      const who = p.whose === "pay" ? "le salaire" : p.whose === "example" ? "le salaire de l’exemple" : "ton salaire";
      return [
        `En noir, ${who}`,
        [...(p.more ? [`En orange, ce qui a augmenté plus que ${who}`] : []), ...(p.less ? [p.more ? "en bleu, moins" : `En bleu, ce qui a augmenté moins que ${who}`] : [])].join(" ; "),
        p.split && p.same ? `Gris : ${EITHER}` : p.split ? "Gris : deux chiffres officiels du salaire divergent" : p.same ? "Gris : à peu près pareil" : "",
      ].filter(Boolean).join(". ");
    },
    bars: {
      /** The second count of this name is a raise before prices here, so it is named by whom it counts. */
      afterPrices: "Salaire après les prix, tous âges", allAges: "Salaire : tous âges",
      pay: (who) => `Salaire : ${who}`,
      example: "Salaire d’exemple", average: "Salaire moyen", yours: "Ton salaire",
      costs: "Coût de la vie", rent: "Loyer seul", rentUrban: "Loyer, zones urbaines seulement", homes: "Prix des logements", homesUrban: "Logements, zones urbaines seulement",
      payment: "Mensualité d’un nouveau prêt", paymentUrban: "Mensualité, zones urbaines seulement",
    },
    costsThen: (change) => `coût de la vie alors ${change}`,
    noNewer: (year) => `Pas de chiffre plus récent que ${year}`,
    fell: (size) => `− ${size}`,
    up: (size) => `+ ${size}`,
    bar: (label, change) => `Barre pour ${label} : ${change}`,
    footAverage: (who) => `Salaire moyen : ${lowerFirst(who)}`,
    footYours: "Ton salaire est celui que tu as écrit, en brut",
    footTitle: "Mon salaire",
  },

  buy: {
    heading: "Peux-tu acheter ce logement ?",
    home: { eur_per_sqm: "appartement de 75 m²", jpy_per_sqm: "appartement de 60 m²", chf_per_sqm: "appartement de 75 m²", inr_per_sqft_carpet: "appartement de 600 pieds carrés", usd_typical_home: "logement type", gbp_first_home: "premier logement type", eur_first_home: "premier logement typique", eur_average_home: "logement moyen", own_typed: "logement", pln_per_sqm: "appartement de 75 m²", cad_median_home: "logement type", sek_typical_home: "appartement type" },
    soldHome: "logement de 75 m²",
    costsAbout: (home, city, price, period) => `Un ${home} ${inPlace(city)} coûte environ ${price} (${period}).`,
    aroundAbout: (home, city, price, period) => `Un ${home} ${inPlace(city)} et dans les environs coûte environ ${price} (${period}).`,
    appraisedSay: (home, city, price, period) => `Les évaluateurs ont estimé un ${home} ${inPlace(city)} à environ ${price} (${period}).`,
    lendersSay: (home, city, price, period) => `Les prêteurs ont évalué un ${home} ${inPlace(city)}, mesuré à l’intérieur des murs, à environ ${price} (${period}).`,
    ownersSay: (city, price, period) => `Les propriétaires ${inPlace(city)} et dans les environs estiment un logement type à environ ${price} (${period}).`,
    homeOf: (price, city, size) => `Un logement à ${price} ${inPlace(city)}${size ? `, soit environ ${size}` : ""}.`,
    homeIn: (city) => `Un logement ${inPlace(city)}.`,
    greyBoth: (whose) => `En gris, un exemple : ${whose}, et un an de salaire après impôt épargné.`,
    greySavings: "L’épargne en gris est un exemple : un an de salaire après impôt.",
    greyPay: (whose) => `Le salaire en gris est un exemple : ${whose}.`,
    whoseCity: (p) => `le salaire médian à temps plein des habitants ${p.usa ? "de l’agglomération de" : "de"} ${p.city}, tous âges (${p.year})`,
    whoseNation: (p) => `salaire type à temps plein ${p.where}, ${p.from ? `de ${p.from} à ${p.to} ans` : `jusqu’à ${p.to} ans`} (${p.year})`,
    whoseNationAnyHours: (p) => `salaire moyen ${p.where}, de ${p.from} à ${p.to} ans, temps partiel et emplois d’une partie de l’année compris (${p.year})`,
    whoseNationAll: (p) => `salaire moyen à temps plein ${p.where}, tous âges (${p.year})`,
    whoseIndia: (year) => `salaire d’un salarié de grande ville, tous âges, moyenne des villes (${year})`,
    whoseAll: (p) => `salaire moyen à temps plein ${p.where}, tous âges (${p.year})`,
    payStart: "Salaire d’exemple",
    startCity: (city, year) => `${city}, tous âges, ${year}`,
    startYoung: (p) => `${p.nation}, ${p.ages} ans, ${p.year}`,
    shortNation: { GBR: "R.-U.", USA: "É.-U." },
    noPriceYet: (city) => `Nous n’avons pas de prix officiel ${forPlace(city)} : écris-en un.`,
    pendingPrices: (_source, city) => `Prix officiels par ville pas encore autorisés · Écris un prix ${forPlace(city)}`,
    pendingDetail: (source) => `Les prix officiels par ville (${source}) attendent l’autorisation écrite avant publication.`,
    typeHere: "Écris un prix",
    typePrice: "Écris le prix du logement",
    typeRate: "Écris le taux de ton prêt",
    ownRate: "Taux du prêt par an",
    noRate: (country) => `Aucun taux moyen officiel des nouveaux prêts immobiliers ${forPlace(country)} ne peut être montré ici : écris le taux que ta banque te propose.`,
    reach: (most, city) => `Aujourd’hui, ce salaire et cette épargne permettent un logement jusqu’à environ ${most} ${inPlace(city)}.`,
    reachNone: "Aucun logement ne passe encore : l’apport et les frais doivent venir de l’épargne.",
    clearPrice: "Effacer",
    noCity: (country, city) => `Aucun prix local pour ${country.object} · ${city} affiché`,
    cityCoverage: (priced, total) => `Prix par ville dans ${priced} pays sur ${total}`,
    seeHomePrices: (total) => `Voir les ${total}`,
    country: "Pays",
    city: "Ville",
    field: {
      price: "Prix du logement", pay: "Salaire mensuel brut", savings: "Épargne", monthly: "Tu épargnes par mois", rent: "Ton loyer par mois",
      second: "Salaire mensuel brut de l’autre personne", debts: "Autres prêts remboursés par mois", net: "Salaire mensuel net", running: "Frais du logement par mois",
    },
    isYear: (month) => `C’est un salaire annuel ? = ${month} par mois`,
    payBasis: { label: "Ton salaire est", gross: "Brut", net: "Net" },
    beforeTaxIs: (money) => `≈ ${money} brut par mois`,
    homeSize: {
      ownerHomes: (rooms, bedrooms, year) => `Les logements habités par leur propriétaire ont ici en général ${rooms ? `${rooms} pièces (cuisine comprise) et ` : ""}${bedrooms} chambres · ${year}`,
      certifiedHomes: (size, place, year, flats) => `Tous les logements avec un diagnostic énergétique à ${place} font en moyenne ${size}${flats ? ` (appartements : ${flats})` : ""}, pas seulement ceux des primo-accédants · ${year}`,
      soldMean: (size, year) => `Les logements vendus ici en ${year} faisaient en moyenne ${size} ; le prix est celui d’un logement de cette taille`,
      soldMedian: (size, rooms, year) => `La moitié des appartements vendus ici en ${year} faisaient moins de ${size}${rooms ? `, le plus souvent ${rooms} pièces hors cuisine` : ""} ; le prix est celui de ${size}`,
      ownerHomesEngland: (size, year) => `Les logements habités par leur propriétaire en Angleterre font en moyenne ${size}, tous propriétaires confondus ; pas de chiffre officiel pour les primo-accédants · ${year}`,
      allHomes: (size, place, year) => `Un logement typique à ${place} fait ${size}, en comptant tous les logements, pas seulement ceux vendus · ${year}`,
      flats: (rooms, place, year) => `Un appartement typique à ${place} a ${rooms} pièces et une cuisine · ${year}`,
      noneExample: (size) => `Nous n’avons trouvé aucune taille officielle des logements vendus ici ; nous prenons ${size} comme exemple`,
      none: "Nous n’avons trouvé aucune taille officielle des logements vendus ici",
    },
    writeLike: (like) => `Écris-le en entier, comme ${like}`,
    rateLike: (like) => `Écris un taux annuel inférieur à 30 %, comme ${like}`,
    more: "Changer épargne, second salaire, dettes ou prêt",
    rate: "Taux du prêt",
    rateNow: (rate) => `Taux du prêt *${rate}* par an`,
    startFrom: "Partir de",
    average: (period) => `moyenne ${period}`,
    mark: (label, rate) => `${sentence(label)} : ${rate}`,
    backTo: (label, rate) => `Revenir : ${label}, ${rate}`,
    loanYears: "Durée du prêt",
    yearsOption: (n, text) => `${text} ${one(n) ? "an" : "ans"}`,
    repayShare: "Part du prêt remboursée la première année",
    studentLoan: "Prêt étudiant",
    noStudentLoan: "Aucun",
    planOption: (name, rate, over) => `${name} : ${rate} du salaire au-delà de ${over} par an`,
    planNote: "Pris sur ton propre salaire, pas sur celui d’une deuxième personne.",
    checkFigure: "Vérifie le chiffre signalé.",
    targetHome: (home, city) => `${capital(home.replace(/^appartement\b/, "appartement type"))} ${inPlace(city)}`,
    ticketVerdict: { better: "À ta portée", worse: "Hors de portée", same: "Très juste" },
    customHome: (city) => `Ton prix cible ${inPlace(city)}`,
    resetPrice: "Prix type",
    adjust: (label) => {
      const low = lowerFirst(label);
      return `Ajuster ${/^[aeiouàâéèêîïôû]/i.test(low) ? "l’" : "le "}${low}`;
    },
    share: "Partager le résultat",
    shared: "Enregistré",
    flipsBlue: (city, price) => `Accessible ${inPlace(city)} (${price})`,
    loanFitsCity: (city, price) => `Prêt viable ${inPlace(city)} (${price})`,
    trendSplit: {
      easierNational: (city) => `Au niveau national, recul depuis 2019 ; ${thePlace(city)} reste hors portée.`,
      harderNational: (city) => `Au niveau national, hausse depuis 2019 ; ${thePlace(city)} reste accessible.`,
    },
    loanLabel: { none: "Prêt", gbp: "Prêt nécessaire", usd: "Prêt, taxe et assurance par mois", other: "Mensualité du prêt" },
    noLoan: "Pas de prêt",
    savingsCover: "ton épargne suffit",
    swissTest: (counted, limit) => `la banque teste un taux plus haut, ${counted} par mois ; sa limite est en général ${limit}`,
    canTest: (counted, limit) => `la banque teste un taux plus haut, ${counted} par mois ; sa limite est en général ${limit}`,
    stopAt: (limit) => `les banques acceptent en général une mensualité jusqu’à ${limit}`,
    stopAtLoan: (limit) => `les banques prêtent en général jusqu’à ${limit}`,
    cashNeeded: "Argent nécessaire",
    cashStill: "Argent qui manque",
    youHave: (p) =>
      `tu as ${p.savings}${p.need ? ` sur les ${p.need} d’apport, taxes et frais` : ""}${p.wait ? ` ; encore ${p.wait}` : ""}`,
    shortMonth: "Manque par mois",
    leftMonth: "Reste à vivre par mois",
    costWords: { loan: "le prêt", tax: "la taxe", insurance: "l’assurance", upkeep: "l’entretien", debts: "les autres prêts" },
    afterCosts: (p) =>
      `${p.short ? "le salaire après impôt ne couvre pas" : "après"} ${p.list}${p.uk ? ", avant la taxe locale (council tax)" : ", une fois propriétaire"}`,
    afterStudentLoan: (plan) => ` ; le prêt étudiant (${plan}) est d’abord pris sur le salaire`,
    stampIn: (costs, estimate) => ` ; dont ${costs} de droit de timbre et d’enregistrement de l’État${estimate ? ", une estimation" : ""}`,
    lookAt: "Quoi regarder",
    views: { rent: "Ou louer ?", time: "Avec le temps", near: "Moins cher" },
    verdict: {
      tooBig: (p) => {
        const pay = p.example ? examplePay(p.salaried) : "ce salaire";
        if (!p.short) return `Non. Le prêt est trop gros pour ${pay}.`;
        return p.example ? `Non. Le prêt est trop gros pour ${pay}, et il manque ${p.short} d’épargne.` : `Non. Le prêt est trop gros pour ce salaire, et il te manque ${p.short} d’épargne.`;
      },
      noLoanNoUpkeep: (p) => `Oui, sans prêt, mais ${p.example ? examplePay(p.salaried) : "ce salaire"} ne couvre pas l’entretien.`,
      noLoan: (example) => (example ? "Oui. Un an d’épargne suffit, sans prêt." : "Oui. Ton épargne suffit, sans prêt."),
      tooDear: (example) => `Non. Ça coûterait plus par mois que ${example ? "le salaire moyen après impôt" : "ce que tu touches après impôt"}.`,
      stretch: (p) => {
        const pay = examplePay(p.salaried);
        if (p.example) return p.short ? `Serré avec ${pay}, même après avoir mis de côté les ${p.short} qui manquent.` : `Possible avec ${pay} et un an d’épargne, mais serré.`;
        return p.short ? `Serré, même une fois les ${p.short} manquants mis de côté.` : "Possible, mais serré.";
      },
      notYet: (p) =>
        p.example ? `Pas encore. ${capital(examplePay(p.salaried))} suffit, mais il manque ${p.short} d’épargne.` : `Pas encore. Il te manque ${p.short} d’épargne.`,
      yes: (p) => (p.example ? `Oui, avec ${examplePay(p.salaried)} et un an d’épargne.` : "Oui, avec ce salaire et cette épargne."),
    },
    typeRent: "Écris un loyer pour comparer achat et location",
    averageRent: (own, rent) => `Acheter ce logement coûte ${own} par mois ; un logement de deux chambres se loue ${rent}`,
    /** The Dutch and Irish rent: a city's average, the same whatever the price. */
    cityAverageRent: (own, rent, city, renters) =>
      renters ? `Acheter ce logement coûte ${own} par mois ; les ménages locataires ${inPlace(city)} paient ${rent} par mois (valeur médiane)` : `Acheter ce logement coûte ${own} par mois ; un nouveau bail ${inPlace(city)} coûte en moyenne ${rent} par mois`,
    sameRent: "Louer coûte autant par mois qu’acheter",
    rentDiff: (diff, less) => `Louer coûte ${diff} de ${less ? "moins" : "plus"} par mois qu’acheter`,
    rentLine: (p) => {
      const costs = p.usa ? `${p.loan ? "prêt, " : ""}taxe, assurance et entretien, hors factures` : p.loan ? "prêt et entretien" : "entretien seul, sans prêt";
      const against = {
        yours: "ton loyer",
        average: `le loyer moyen d’un logement de deux chambres (${p.period})`,
        asking_same_size: "le loyer moyen demandé pour un appartement de même taille",
        three_bed_bills: "le loyer médian, factures comprises, que paient aujourd’hui les locataires d’un logement de trois chambres",
        three_rooms: "le loyer d’un 3 pièces",
        renters_pay: "ce que paient les ménages locataires de la ville, la valeur médiane après aide au logement",
        new_tenancies: "le loyer moyen des nouveaux baux",
        all_leases: `le loyer médian déclaré aux impôts pour les baux anciens et nouveaux (${p.period})`,
        new_leases: `le loyer médian au m² des nouveaux baux (${p.period})`,
        two_bed_cma: `le loyer moyen d’un deux-chambres dans l’aire métropolitaine (${p.period})`,
        net_stock: `le loyer net moyen de tout le parc, logements publics et coopératifs compris (${p.period})`,
      }[p.against];
      return `Coût par mois ${inPlace(p.city)}, en ${p.currency} : ${costs}, contre ${against}${p.scaled ? ", ajusté à ton prix" : ""}.`;
    },
    noRent: (city) => `Pas de loyer officiel trouvé ${forPlace(city)}.`,
    noRentWhy: { SWE: "L’office suédois de la statistique publie les loyers seulement au mètre carré, et ses prix d’appartements ne donnent pas la surface : tape le loyer que tu paierais." },
    buyRow: "Achat",
    rentRow: "Loyer",
    buyKey: (loan) => (loan ? "Achat : prêt et charges" : "Achat : charges"),
    rentKey: "Location : le loyer",
    differentHomes: "Un premier achat est souvent plus grand qu’un logement de deux chambres. Écris le loyer d’un logement comme celui-ci pour voir ce qui gagne avec le temps.",
    otherHomes: "Ce loyer est ce que paient en général les locataires de la ville, pas le loyer d’un logement comme celui-ci. Écris le loyer d’un logement comme celui-ci pour voir ce qui gagne avec le temps.",
    rateSaid: {
      yours: (rate) => `Taux du prêt : ${rate} par an, ton propre chiffre.`,
      usa: (rate, period) => `Taux du prêt : ${rate} par an, moyenne américaine des nouveaux prêts immobiliers classiques, ${period}, pour toutes les villes des États-Unis.`,
      gbr: (rate, period) => `Taux du prêt : ${rate} par an, moyenne britannique à taux fixe sur 5 ans avec cet apport, ${period}.`,
      national: (rate, period) => `Taux du prêt : ${rate} par an, moyenne nationale des nouveaux prêts immobiliers, ${period}.`,
    },
    earnLabel: "En location, l’épargne va dans",
    earnName: { fund: "Fonds d’actions", provident: "Fonds de prévoyance", account: "Compte d’épargne" },
    earnSaid: (p) => `${p.name} : ${p.rate} par an avant impôt, ${p.from} (${p.period}).`,
    earnFromOwn: { fund: "le dépôt à terme nouveau moyen", account: "le dépôt à terme nouveau moyen" },
    earnFrom: {
      DEU: { fund: "l’exemple du ministère des Finances pour les fonds", account: "moyenne des nouveaux dépôts à terme" },
      GBR: { fund: "l’hypothèse moyenne du régulateur pour les comptes sans impôt", account: "moyenne des placements fixes à un an" },
      USA: { fund: "la prévision pour les actions américaines sur 10 ans", account: "moyenne des dépôts à 12 mois" },
      CHE: { fund: "l’estimation du fisc pour les parts de fonds", account: "moyenne des dépôts à deux ans" },
      IND: { fund: "le taux de l’Employees’ Provident Fund : surtout des obligations, pas des actions", account: "moyenne des nouveaux dépôts à terme" },
      ESP: { fund: "moyenne sur 10 ans des fonds européens d’actions après frais", account: "moyenne des nouveaux dépôts à terme" },
      PRT: { fund: "moyenne sur 10 ans des fonds européens d’actions après frais", account: "moyenne des nouveaux dépôts à terme" },
      CAN: { fund: "repère de long terme des planificateurs financiers canadiens pour les actions", account: "moyenne des dépôts garantis à un an" },
      AUT: { fund: "moyenne sur 10 ans des fonds européens d’actions après frais", account: "moyenne des nouveaux dépôts à terme" },
      POL: { fund: "moyenne sur 10 ans des fonds européens d’actions après frais", account: "moyenne des nouveaux dépôts à terme jusqu’à 1 an" },
      SWE: { fund: "norme suédoise de prévision de retraite pour les actions mondiales", account: "moyenne des nouveaux dépôts à terme jusqu’à 1 an" },
    },
    wins: (p) => {
      const start = p.counting ? "En comptant les frais d’achat et ce que ton épargne pourrait rapporter, si" : "Si";
      const end = p.years === null ? `louer en épargnant la différence gagne encore après ${p.horizon} ans.` : `acheter bat louer en épargnant la différence après ${p.years === 1 ? "un an" : ans(p.yearsText)}.`;
      return `${start} prix et loyers montent de ${p.rise} par an, ${end}`;
    },
    fromDayOne: "Il est à toi dès le premier jour",
    noLoanLine: "Ton épargne paie tout le prix : aucun prêt à rembourser.",
    timeHeading: (p) => {
      const lead = p.sure ? "" : "Si tu avais ce prêt : ";
      if (p.share !== null) return `${lead}${p.share} à toi ${p.fromStart ? "dès le premier jour" : "après 15 ans"} ; le reste peut rester en prêt`;
      return `${lead}${p.sure ? "Tout" : "tout"} à toi après ${p.yearsText} ${one(p.years) ? "an" : "ans"}`;
    },
    timeLine: (rate) => `Ta part de la valeur du logement chaque année, si le prix et le taux de ${rate} ne changent pas.`,
    riseIf: (p) =>
      `${p.years ? `Si le taux passait à ${p.rate} après ${p.yearsText} ans` : `Si le taux passait à ${p.rate}`}, le prêt coûterait *${p.payment} par mois, ${p.more} de plus* que les ${p.first} du début.`,
    riseLeft: (sum) => `Il resterait ${sum} pour vivre, au salaire d’aujourd’hui.`,
    riseShort: (sum) => `Il te manquerait ${sum} par mois, au salaire d’aujourd’hui.`,
    riseNothing: (p) =>
      p.usa ? "Si les taux montent plus tard, rien ne change pour toi : ici, le prêt classique garde son taux pendant les 30 ans." : `Si le taux passe à ${p.rate}, rien ne change pour toi : ce prêt est remboursé avant que son taux puisse changer.`,
    yearReadout: (year, share, owed) => `Année ${year} : *${share} à toi*, ${owed} à rembourser`,
    shareChart: (today, last, span) => `Ta part du logement, année par année : ${today} aujourd’hui, ${last} après ${span} ans`,
    stillOwed: "Reste dû",
    yours: "À toi",
    today: "Auj.",
    spanYears: (text) => ans(text),
    yearsAfter: "Années après l’achat",
    yearValue: (year, share) => `Après ${ans(year)} : ${share} à toi`,
    noCheaper: "Aucune ville moins chère de notre liste ne convient à ce salaire",
    cheaperStill: (city) => `${city} est encore moins cher, et ce serait aussi oui`,
    averageCould: (city) => `Avec le salaire moyen et un an d’épargne, on pourrait acheter ${inPlace(city)} aujourd’hui`,
    youCould: (city) => `Tu pourrais acheter ${inPlace(city)} aujourd’hui`,
    payCovers: (p) => `${p.example ? "Le salaire moyen" : "Ton salaire"} couvre déjà le prêt ${inPlace(p.here)} ; ${p.there} est moins cher`,
    nearest: (p) => `${p.city} est la ville la plus proche où ${p.example ? "le salaire moyen" : "ton salaire"} pourrait couvrir le prêt, une fois l’apport épargné`,
    checkedYours: (cities, n) => `On a calculé ce que coûterait un logement comme le tien dans ${cities} ${n === 1 ? "autre ville" : "autres villes"}.`,
    checked: (home, cities, n) => `On a comparé le prix d’un ${home} dans ${cities} ${n === 1 ? "autre ville" : "autres villes"}.`,
    /** On the share ticket, where the pay or savings are the example's. */
    ticket: { pay: "Salaire d’exemple", savings: "Épargne d’exemple", yearSaved: "un an de salaire net" },
    nearYours: (p) =>
      `Ton prix, et ce que coûterait ailleurs un logement comme le tien : ajusté selon le prix type de chaque ville${p.dated ? " l’année indiquée" : ""}, en ${p.currency}. Distance à vol d’oiseau depuis ${p.city}.`,
    nearTypical: (p) =>
      `${p.by === "owners" ? "Valeur d’un logement type selon les propriétaires, ville et environs" : p.by === "lenders" ? `Évaluation d’un ${p.home} par les prêteurs` : p.by === "appraised" ? `Valeur estimée d’un ${p.home}` : `${p.whole || /\b(type|typique|moyen)\b/i.test(p.home) ? "Prix" : "Prix type"} d’un ${p.home}`}, en ${p.currency}${p.dated ? ", l’année indiquée" : ""}. Distance à vol d’oiseau depuis ${p.city}.`,
    footNote: "Limite bancaire, salaire après impôt et entretien : estimations, pas une offre",
    footTitle: "Comment c’est calculé",

    loanTitle: "Le prêt",
    testTitle: "Le test de la banque",
    test: {
      DEU: () => "La mensualité, c’est les intérêts plus la part remboursée.",
      GBR: () => "Les banques britanniques comparent la taille du prêt à ton salaire annuel. Au-dessus de 4,5 fois le salaire, le prêt est jugé élevé ; certaines l’acceptent.",
      USA: (city) => `La mensualité d’un prêt sur 30 ans, plus la taxe foncière et l’assurance ${inPlace(city)}. La banque ne compte pas l’entretien.`,
      CHE: (_, rate) => `Les banques suisses ne testent pas le taux du jour. Elles comptent ${rate} d’intérêts, ou le tien s’il est plus haut, plus l’entretien et une partie du prêt à rembourser.`,
      IND: () => "La mensualité du prêt.",
      ESP: () => "La mensualité rapportée au salaire net, selon la règle de prudence de la banque centrale.",
      PRT: () => "La mensualité rapportée au salaire net, selon la limite 2026 de la banque centrale.",
      CAN: (_, rate, n) => `Les banques canadiennes testent la mensualité à ${n.points} points de pourcentage au-dessus de ton taux, ou au moins ${rate}.`,
      AUT: () => "La mensualité rapportée au salaire net, selon le repère 2025 du régulateur.",
      POL: (_, __, n) => `La mensualité rapportée au salaire net, testée sur ${n.years} ans au plus selon la recommandation du régulateur.`,
      SWE: (_, __, n) => `Les intérêts plus ${n.repay} du prêt remboursés par an, le minimum légal pour un prêt élevé.`,
      IRL: () => "Les banques irlandaises comparent le prêt à ton salaire annuel brut : un premier acheteur peut en général emprunter jusqu’à 4 fois ce salaire.",
      own: () => "La mensualité du prêt, remboursé en mensualités égales.",
    },
    timesLimit: (times, afterDebts, limit) => `La limite habituelle est de ${times} fois ton salaire annuel${afterDebts ? ", autres prêts déduits" : ""} : ${limit}.`,
    beforeTax: "salaire brut",
    takeHome: "salaire après impôt",
    comfortable: (share, most, pay) => `Jusqu’à ${share} du ${pay}, c’est confortable ; jusqu’à ${most}, c’est serré.`,
    mostStop: (share, pay) => `La plupart des banques s’arrêtent à ${share} du ${pay}.`,
    allDebtsMost: (share) => `Avec toutes les autres dettes, ${share} au maximum.`,
    limitAll: (p) => `Ta limite est de ${p.limit} par mois : ${p.share} du ${p.pay} pour toutes les dettes, moins ${p.debts} d’autres prêts.`,
    limitShare: (p) => `Ta limite est de ${p.limit} par mois : ${p.share} du ${p.pay}${p.lessDebts ? ", moins les autres prêts" : ""}.`,
    debtsOff: (debts, first) => `Tes autres prêts, ${debts} par mois, ${first ? "sont d’abord retirés de ton salaire" : "prennent une partie de la limite"}.`,
    nothingToLive: "Le prêt respecte la limite, mais il ne resterait rien pour vivre.",
    needsPay: (p) =>
      `${p.comfortable ? "Pour être à l’aise avec ce logement" : "Pour ce logement"}, il faut ${p.own ? "que ton propre salaire soit d’environ" : "un salaire d’environ"} *${p.need} brut par mois*${p.second ? `, en plus du second salaire de ${p.second}` : ""}.`,
    loanAt: (p) => `Prêt : ${p.loan} à ${p.rate}${p.years ? ` sur ${p.years} ans` : ""}.${p.yours ? " Ton taux." : ""}`,
    cashTitle: "L’argent nécessaire",
    cashFromSavings: (loan) => (loan ? "Les banques prêtent rarement l’apport ou les frais d’achat : les deux sortent de ton épargne." : "Ton épargne paie le prix et les frais."),
    priceAndFees: (costs) => `Le prix, plus ${costs} de taxes et frais.`,
    depositAndFees: (deposit, costs) => `Un apport de ${deposit}, plus ${costs} de taxes et frais.`,
    allSavings: "On met toute ton épargne, pour emprunter moins. Garde un peu pour les réparations et les imprévus.",
    waitFor: (p) =>
      `En épargnant ${p.example ? "par exemple " : ""}${p.monthly} par mois, tu réunis la somme en *${p.wait}*, si le prix ne bouge pas.${p.stillBig ? " Le prêt resterait trop gros." : ""}`,
    saySaving: "Indique ce que tu épargnes par mois pour voir combien de temps il faut.",
    walesDeposit: "Le pays de Galles n’a pas de réduction de taxe pour un premier achat. Un apport de 5\u202f% est possible, avec un taux plus élevé.",
    ukDeposit: "Taxes pour un premier achat. Un apport de 5 % est possible, avec un taux plus élevé.",
    usDeposit: "Des apports plus petits existent, avec un surcoût.",
    swissCash: (sum) => `Au moins ${sum} doivent venir d’ailleurs que de ta caisse de pension.`,
    liveTitle: "Ce qui reste pour vivre",
    liveBands: (period) => `calculé avec le barème de l’impôt ${period}`,
    liveOecd: (period) => `estimé à partir des règles fiscales de ${period}`,
    liveBut: { IND: ", avant les cotisations au fonds de prévoyance", CHE: ", avant les cotisations à la caisse de pension", GBR: ", avant les cotisations retraite. Les villes écossaises utilisent l’impôt de l’Écosse", USA: ", avant l’assurance santé. Les impôts de l’État et de la ville sont comptés", DEU: "", ESP: ". Les barèmes régionaux s’appliquent ; Bilbao utilise celui de Biscaye", PRT: ". Barème adulte standard ; allègements jeunes et crédits sur factures exclus", CAN: ". Les impôts fédéraux et provinciaux et les cotisations sociales sont comptés", AUT: ". La cotisation logement de Vienne est incluse", POL: ". Barème adulte standard (plus de 26 ans) ; l’exonération des moins de 26 ans est exclue", SWE: ". Taux moyen communal et régional appliqué" },
    liveOn: (how, but) => `Pour manger, se chauffer, se déplacer et tout le reste. Le salaire après impôt vaut pour une personne seule sans enfant, ${how}${but}.`,
    secondTaxed: "Un second salaire est imposé à part.",
    costIs: (usa) => `Le coût du logement comprend ${usa ? "la taxe foncière, l’assurance et l’entretien" : "l’entretien seul, 1 % du prix par an"} : une estimation, sauf si tu écris le tien.`,
    withDeposit: "C’est avec l’apport complet déjà épargné.",
    addsTitle: "Comment les montants s’additionnent",
    sum: {
      price: "Prix du logement", fees: "+ Taxes et frais", savings: "− Ton épargne", toSave: "− Reste à épargner", loan: "= Prêt", left: "= Épargne restante, sans prêt",
      takeHome: "Salaire après impôt par mois", payment: "− Mensualité du prêt", costsUsa: "− Taxe foncière, assurance, entretien", upkeep: "− Entretien du logement", debts: "− Autres prêts",
      leftUk: "= Reste, avant la taxe locale", leftMonth: "= Reste chaque mois",
    },
    mostTitle: "Le maximum que tu peux payer",
    mostNoPay: (most, city) => `Sans salaire, aucune banque ne prête. Ton épargne seule permet d’acheter un logement jusqu’à environ *${most}* ${inPlace(city)}.`,
    mostStretch: (most, stretch, city) => `${capital(inPlace(city))} aujourd’hui, jusqu’à environ *${most}* c’est confortable, et jusqu’à environ *${stretch}* c’est serré.`,
    mostLimited: (most, city, byPay) => `Le maximum que tu peux payer ${inPlace(city)} aujourd’hui est d’environ *${most}*, limité par ${byPay ? "ton salaire" : "ton épargne"}.`,
    saveFirst: "Épargne d’abord pour l’apport.",
    mustCover: "Ton épargne doit couvrir tout le prix, les taxes et les frais.",
    covers: (cash, pay) => `Ton épargne couvre l’apport et les frais d’un logement jusqu’à ${cash}. Ton salaire supporte le prêt pour un logement jusqu’à ${pay}, une fois son apport épargné. C’est le plus bas qui compte aujourd’hui.`,
    guide: "C’est un repère, pas une offre de prêt. Chaque banque décide elle-même.",
    rateTitle: "Le taux du prêt",
    rateAverage: (from) => `Ce que la banque prend par an sur l’argent que tu dois. La moyenne porte sur : ${from}.`,
    rateFrom: {
      IND: (period) => `${period}, pour les nouveaux prêts immobiliers des banques commerciales`,
      GBR: (period) => `${period}, pour des prêts à taux fixe sur 5 ans. Un petit apport coûte plus cher, donc le taux suit ton épargne tant que tu ne le règles pas toi-même`,
      other: (period, product) => `${period}, ${product}`,
    },
    rateGermany: "Un apport plus gros le fait souvent baisser. Le curseur ne suit pas ton épargne : règle-le toi-même. Avec un taux plus bas, le prêt ici met plus de temps à être remboursé, car tu en rembourses 2 % par an plus les intérêts économisés.",
    depositRate: (deposit, rate) => `Apport de ${deposit} : ${rate}`,
    rateUsa: "Cette moyenne concerne les nouveaux prêts classiques pour l’achat d’un logement (sans assurance publique). Publiée par trimestre, elle date de quelques mois. Votre taux peut être différent.",
    rateSwiss: (test) => `Les banques te testent à environ ${test}. En dessous, bouger le curseur change ce que tu paies, pas leur réponse. La moyenne porte sur les taux publiés par les banques ; le taux que tu négocies peut être plus bas.`,
    rateIndia: "La plupart des prêts immobiliers en Inde ont un taux variable, qui peut changer après l’achat. Ta banque peut demander plus ou moins que cette moyenne, qui exclut les sociétés de crédit immobilier.",
    rateNote: {
      BRA: "La moyenne du Brésil laisse de côté l’ajustement à l’inflation ou au taux de référence que la plupart des prêts ajoutent à la dette : le coût réel est plus élevé.",
      CHN: "Le chiffre de la Chine est la moyenne des nouveaux prêts immobiliers aux particuliers le dernier mois de chaque trimestre.",
    },
    scoreTitle: (germany) => (germany ? "Mon score de crédit (SCHUFA) compte-t-il ?" : "Le score de crédit compte-t-il ?"),
    schufa: "Les banques peuvent le consulter avant de prêter. Le score SCHUFA va de 100 à 999 :",
    schufaBands: {
      top: { label: "776 ou plus", means: "Excellent : les meilleures chances d’avoir un prêt." },
      good: { label: "709 à 775", means: "Bon : de bonnes chances d’avoir un prêt." },
      fair: { label: "642 à 708", means: "Acceptable : encore de bonnes chances d’avoir un prêt." },
      low: { label: "Moins de 642", means: "Passable : un prêt peut être plus dur à obtenir." },
      debts: { label: "Dettes impayées au dossier", means: "Pas de score tant qu’elles ne sont pas réglées." },
    },
    schufaBand: (label, means) => `${label} : ${means}`,
    swissScore: "Non. Les banques suisses n’utilisent pas de score pour les acheteurs. Elles demandent un extrait du registre des poursuites (les dettes impayées) de moins de six mois. Une dette ouverte y rend un prêt peu probable.",
    scoreOther: "Souvent oui : les banques regardent ton score et peuvent demander plus s’il est bas. Nous n’avons aucun chiffre officiel du taux pour chaque score, donc nous n’en montrons pas.",
    cheaperTitle: "Villes moins chères",
    cheaperText: (city) => `Si tu écris un prix, chaque autre ville l’affiche ajusté selon son prix type par rapport à celui ${de(city)}. C’est l’estimation d’un logement comparable, pas le prix d’un logement à vendre.`,
    rentOrBuyTitle: "Louer ou acheter",
    rentOrBuy: "Deux personnes ont le même argent et dépensent pareil chaque mois. L’une achète. L’autre loue et épargne le reste. On cherche la première année où l’acheteur, après revente, a le plus.",
    assume: (rise, earn, sell) => `On suppose que prix et loyers montent de ${rise} par an, que l’épargne rapporte ${earn} et que revendre coûte ${sell}. Ce sont des estimations.`,
    flat: (years, text) => `Si les prix des logements stagnent : ${years === null ? "le locataire reste devant" : `l’acheteur est devant après ${text} ${one(years) ? "an" : "ans"}`}.`,
    cityRent: {
      NLD: "Le loyer de la ville : ce que paient par mois les ménages locataires, la valeur médiane après aide au logement. La plupart louent un logement social ; un nouveau loyer privé est souvent plus élevé.",
      FRA: "Le loyer de la ville : le loyer au m² des appartements proposés à la location, charges comprises (carte des loyers 2025).",
      IRL: "Le loyer de la ville : le loyer mensuel moyen des nouveaux baux enregistrés auprès du Residential Tenancies Board.",
      DEU: "Loyer de la ville : le loyer moyen au m² demandé pour les logements proposés, hors chauffage et autres factures.",
      GBR: "Loyer de la ville : moyenne d’un logement de deux chambres. Un premier achat est souvent plus grand.",
      USA: "Loyer de la ville : le loyer médian, factures comprises, que paient aujourd’hui les locataires d’un logement de trois chambres.",
      CHE: "Loyer de la ville : habituel pour les locataires récents.",
      ESP: "Loyer de la ville : loyer médian déclaré aux impôts pour les baux d’appartements en cours et nouveaux (tous ensemble, pas seulement les nouvelles locations).",
      PRT: "Loyer de la ville : loyer médian au m² des nouveaux baux conclus sur les 12 derniers mois.",
      CAN: "Loyer de la ville : loyer moyen d’un deux-chambres dans l’aire métropolitaine (Ottawa inclut Gatineau).",
      AUT: "Loyer de la ville : loyer net moyen au m² de toutes les locations à Vienne, logements municipaux et coopératifs compris (hors charges). Aucun loyer officiel séparé n’est publié pour Graz ni Linz. Qui loue aujourd’hui sur le marché libre paie en général plus.",
    },
    sourcesTitle: "Chaque chiffre, sa source et sa date",
    row: {
      price: (city) => `Prix d’un logement ${inPlace(city)}`,
      rent: (city) => `Loyer ${inPlace(city)}`,
      size: (city) => `Taille du logement derrière le prix ${inPlace(city)}`,
      rooms: (n) => `${n} pièces`,
      bedrooms: (n) => `${n} chambres`,
      flats: (size) => `appartements ${size}`,
      rate: "Taux du prêt",
      lendersValue: (city) => `Évaluation des prêteurs ${inPlace(city)}, à l’intérieur des murs`,
      ownersValue: (city) => `Valeur d’un logement ${inPlace(city)} et dans les environs, estimée par les propriétaires`,
      appraisedValue: (city) => `Valeur estimée du logement ${inPlace(city)}`,
      pay: (who) => `Salaire type : ${who}`,
      cityPay: (city) => `Salaire médian à temps plein ${inPlace(city)}, tous âges`,
      studentLoan: (plan) => `Remboursement du prêt étudiant (${plan})`,
      above: (rate, over) => `${rate} du salaire au-delà de ${over} par an`,
      stamp_duty: "Droit de timbre de l’État",
      registration: "Frais d’enregistrement de l’État",
      byPrice: (rates) => `${rates}, selon le prix`,
      earns: (name) => `${name}, rendement annuel`,
      takeHome: "Salaire après impôt",
      fromBands: "D’après le barème de l’impôt",
      between: "Entre des niveaux de salaire calculés avec les règles fiscales",
      buyerTax: "Taxe à l’achat, premier achat",
      buyerTaxWales: "Taxe à l’achat (le pays de Galles n’a pas de réduction pour un premier achat)",
      propertyTax: (city) => `Taxe foncière ${inPlace(city)}`,
      ofValue: (share) => `${share} de la valeur du logement par an`,
      insurance: (city) => `Assurance habitation ${inPlace(city)}`,
      buyTax: (city) => `Taxe à l’achat ${inPlace(city)}`,
      perSquareMetre: (price) => `${price} le m²`,
      perSquareFoot: (price) => `${price} le pied carré`,
      threeRooms: (rent) => `${rent} par mois pour 3 pièces`,
      aMonth: (sum) => `${sum} par mois`,
      aYear: (sum) => `${sum} par an`,
      none: "Aucune",
      times: (n) => `${n} fois`,
    },
    rulesFor: { PRT: { buying_fees: "Frais d’acte et d’inscription au registre foncier" }, SWE: { buying_fees: "Frais de transfert et de nantissement de la coopérative d’habitation" }, CAN: { buying_fees: "Avocat ou notaire, assurance titre et frais de clôture" } },
    rules: {
      buying_cost_share: "Taxes et frais à l’achat, en part du prix", starter_price_limit: "Les acheteurs de moins de 35 ans ne paient pas de droits de mutation sur un premier logement jusqu’à",
      max_payment_share_net: "Part maximale du salaire après impôt pour le prêt", max_payment_share_gross: "Part maximale du salaire brut pour le logement",
      max_debt_share_gross: "Part maximale du salaire brut pour le logement et toutes les dettes", max_loan_income_multiple: "Plus gros prêt, en années de salaire brut",
      deposit_share: "Apport, en part du prix", loan_years: "Durée du prêt", fix_years: "Années à taux fixe", initial_repayment_share: "Part du prêt remboursée la première année",
      test_rate: "Taux testé par la banque", upkeep_share: "Entretien par an, en part du prix", buying_fees: "Frais juridiques, sans expertise ni frais de banque", notary_registry_share: "Notaire et cadastre, en part du prix",
      agent_share: "Frais d’agence, en part du prix", closing_cost_share: "Frais d’achat, en part du prix", stamp_duty_registration_share: "Droits de timbre et d’enregistrement, en part du prix",
      max_loan_share_upto_30l: "Prêt maximal jusqu’à 3 millions de roupies (30 lakh), en part du prix", max_loan_share_30l_75l: "Prêt maximal de 3 à 7,5 millions de roupies (30 à 75 lakh), en part du prix", max_loan_share_over_75l: "Prêt maximal au-dessus de 7,5 millions de roupies (75 lakh), en part du prix",
      price_rent_growth: "Hausse annuelle des prix et loyers", savings_return: "Rendement annuel de l’épargne", selling_cost_share: "Coût de la revente, en part du prix",
      stamp_duty_share: "Droit de timbre à l’achat, en part du prix", registry_share: "Frais d’inscription au registre foncier, en part du prix",
      mortgage_lien_share: "Frais d’inscription de l’hypothèque, en part du prêt", notary_share: "Frais de notaire et d’acte, en part du prix",
     
      max_loan_years_upto_35: "Durée maximale du prêt (35 ans ou moins)", max_loan_years_over_35: "Durée maximale du prêt (plus de 35 ans)",
    },
    undated: "sans date sur la page officielle",
    dateNote: "La date d’une règle bancaire est celle de notre dernière vérification. Le texte et la source de chaque règle sont sous « Règles des banques et frais d’achat », en bas de cette page.",
    kindsTitle: "Ce que veulent dire Officiel et Estimation",
    kind: { official: "Officiel", market: "Marché", estimate: "Estimation" },
    kinds: (uk) =>
      `*Officiel* : un service public ou une banque centrale. *Estimation* : une hypothèse ou un chiffre que nous avons calculé. Non comptés : ${uk ? "taxe locale (council tax), charges" : "frais de gestion de l’immeuble"}, déménagement et factures d’énergie.`,
  },
  longView: {
    switchLabel: "Comparer avec",
    parents: (year) => `Aux débuts de tes parents (${year})`,
    sinceLower: (year) => `depuis ${year}`,
    cardLine: "de salaire moyen de tous les salariés pour un logement",
    scopeLine: "Prix du logement rapporté au salaire moyen de tous les salariés, pas seulement des jeunes. Taux de crédit et loyers non compris.",
    allWorkers: "Salaire moyen, tous les salariés",
    noFigureCard: (from, year, noPay) => `Pas de chiffre pour ${from}\u00a0: les prix officiels commencent en ${year}${noPay ? ", et il n’existe pas de série officielle du salaire moyen" : ""}`,
    noFigureNone: (from, hasHomes) => `Pas de chiffre pour ${from}\u00a0: ${hasHomes ? "pas de série officielle du salaire moyen" : "pas de série officielle des prix des logements"}`,
    backTo: (year) => `Revenir à ${year}`,
    exampleNote: (n, year) => `Nous partons, pour chaque pays, d’un logement à ${n} années de salaire en ${year}, pour comparer les pays équitablement.`,
    fact: (title, inCountry, value, was, from) => `${title}\u00a0: ${inCountry}, un logement coûte ${value} de salaire moyen (${was} en ${from}).`,
    factYear: (inCountry, year, value) => `En ${year}, ${inCountry}, un logement coûtait ${value} de salaire moyen.`,
    since: (year) => `Depuis ${year}`,
    title: (more, total, year) => `Depuis ${year}, un logement coûte plus d’années de salaire dans ${more} pays sur ${total}`,
    scope: (n, from) => `Prix du logement en années de salaire moyen, tous les salariés · Logement exemple partout : ${n} ans de salaire en ${from}`,
    fromTo: (start, now) => `${start} → ${now}\u00a0ans`,
    more: (year) => `Un logement coûte plus d’années de salaire qu’en ${year}`,
    less: (year) => `Un logement coûte moins d’années de salaire qu’en ${year}`,
    same: (year) => `À peu près comme en ${year}, à 1 % près`,
    later: (year) => `Pas de chiffre depuis ${year} : une série officielle commence plus tard`,
    noFigure: "Pas de chiffre",
    homesFrom: (year) => `Les prix des logements commencent en ${year}`,
    payNone: "pas de série officielle du salaire moyen",
    homesNone: "pas de série de prix des logements",
    sources: "Banque des règlements internationaux, Organisation de coopération et de développement économiques (OCDE)",
    whose: (from) =>
      `Le salaire est ici le salaire annuel moyen de tous les salariés à temps plein, tous âges, de l’Organisation de coopération et de développement économiques (OCDE) : aucune série officielle de salaires des jeunes ne remonte à ${from}. Les prix sont ceux de l’immobilier résidentiel de la Banque des règlements internationaux. Les deux en monnaie locale aux prix de chaque année ; les années de salaire sont notre propre calcul à partir des deux.`,
  },
  split: {
    label: "Acheter seul ou à deux",
    solo: "Seul",
    two: "À deux",
    line: "À deux : ton ou ta partenaire, ou colocataire, gagne et épargne autant que toi (ou le salaire de la deuxième personne sous « Modifier l’épargne mensuelle »). Le prêt, l’apport et les frais sont partagés moitié-moitié.",
    kicker: "Pour vous deux ensemble",
    each: (payment, cash) => `Chacun : ${payment} par mois pour le prêt et l’entretien, et ${cash} de l’apport nécessaire.`,
    eachNoLoan: (cash, upkeep) => `Chacun : ${cash} de l’apport nécessaire et ${upkeep} par mois d’entretien.`,
  },
  move: {
    instead: (name) => `Le voici pour ${name}\u00a0; touche un pays pour changer.`,
    view: "Déménager\u00a0?",
    pay: "Salaire mensuel brut, le même dans les deux villes",
    from: "De",
    to: "À",
    heading: (there, more) => `À ${there}, il te reste ${more} de plus par mois`,
    same: (a, b) => `À ${a} et à ${b}, il te reste à peu près pareil chaque mois`,
    line: (p) => `Ce qui reste par mois : salaire net moins ${p.rent}, pour le même salaire de ${p.pay} brut par mois${p.split ? ", loyer partagé en deux" : ""}.`,
    key: "Reste après impôts et loyer",
    parts: (net, rent) => `Net ${net} · loyer ${rent}`,
    left: (v) => `${v} restants`,
    short: (v) => `${v} manquants`,
    rent: {
      GBR: "le loyer moyen d’un logement de deux chambres",
      USA: "le loyer médian, charges comprises, que paient les locataires d’un trois-chambres",
      CHE: "le loyer moyen d’un 3 pièces",
      ESP: "le loyer médian des baux déclarés au fisc",
      CAN: "le loyer moyen d’un appartement de deux chambres",
      IRL: "le loyer moyen des nouveaux baux",
    },
    taxSame: (where) => `L’impôt ne change pas d’une ville à l’autre ${where} ; seul le loyer change.`,
    taxRegion: "L’impôt suit l’État, la province, le canton ou la région de chaque ville, calculé d’après la loi fiscale : une estimation.",
    missing: (list) => `Pas de loyer officiel pour ${list}, donc pas dans la liste.`,
    none: (where, why) =>
      ({
        perSqm: `Pas de comparaison ${where} : les loyers officiels des villes sont au mètre carré, et il faudrait deviner une surface.`,
        benefit: `Pas de comparaison ${where} : son loyer officiel par ville est ce que paient tous les ménages locataires après les aides, pas le loyer d’un logement où tu pourrais emménager.`,
        none: `Pas de comparaison ${where} : nous n’avons trouvé aucun loyer mensuel officiel pour ses villes.`,
        one: `Pas de comparaison ${where} : une seule ville a un loyer mensuel officiel.`,
      })[why],
  },
  link: {
    shared: (reach) => `Quelqu’un a partagé ce calcul avec toi : ce logement était ${reach ? "à sa portée" : "hors de sa portée"}. Entre ton propre salaire et ton épargne.`,
    ticket: (host) => `Teste ta ville : ${host}`,
    text: (city, verdict) => `${city} : ${verdict} Teste ta ville :`,
  },
};

/** Read only while the site is built: the pages themselves, the long notes and the texts of the data files. */
export const frPages: PagesDictionary = {
  meta: {
    job: { title: "Trouver un job · Starting Out Atlas", description: (countries) => `Est-il plus dur pour les jeunes de trouver un emploi qu’en 2019 ? ${countries} pays, chacun comparé à son propre 2019.` },
    paid: { title: "Ton salaire · Starting Out Atlas", description: (countries) => `Le salaire a-t-il suivi le coût de la vie, les loyers et les prix des logements depuis 2019 ? ${countries} pays, chacun comparé à son propre 2019, en argent.` },
    home: { title: "Avoir un logement · Starting Out Atlas", description: (countries) => `Un jeune peut-il encore s’offrir un logement\u00a0? Prix et prêts face au salaire depuis 2019, et depuis les débuts de tes parents, dans ${countries} pays.` },
    credits: { title: "Crédits et licence · Starting Out Atlas", description: "D’où viennent les chiffres, à quelles conditions, et comment tu peux utiliser ce site." },
    notFound: { title: "Page introuvable · Starting Out Atlas", description: "Il n’y a aucune page à cette adresse." },
    imageAlt: "Starting Out Atlas : est-il plus dur de démarrer dans la vie qu’en 2019 ?",
  },
  notFound: { heading: "Page introuvable", text: "Il n’y a aucune page à cette adresse : choisis « Trouver un job » ou « Ton salaire » ci-dessus." },
  footer: {
    line: "Statistiques officielles, chaque pays comparé à son propre 2019.",
    updated: (date) => `Données mises à jour le ${date}.`,
    sources: "D’après des chiffres publiés par le bureau de l’ONU pour le travail, la Banque mondiale, l’OCDE, Eurostat, la Banque des règlements internationaux, des offices nationaux de statistique et d’autres organismes publics. Chaque graphique cite les siens.",
    licence: "© 2026 Gaurav Hada. Gratuit pour apprendre et pour tout usage non commercial, en citant la source ; l’usage commercial exige un accord écrit préalable.",
    credits: "Crédits et licence",
    codeLicence: "Licence du code",
    contentLicence: "Licence du contenu",
    follow: "Suivre les nouveautés :",
  },
  method: "Méthode complète et toutes les sources",
  /** The countries tested and left out, folded under the method. */
  missing: {
    title: "Pays et données manquants",
    intro: "Huit autres pays ont été testés le 25 décembre 2026 et écartés. « Manquant » veut dire que nos tests ne l’ont pas trouvé ce jour-là, pas que le pays ne publie rien ; une nouvelle publication peut changer cela.",
    country: "Pays",
    what: "Ce qui manque",
    know: "Tu connais ces données ?",
    rows: {
      DNK: "Un chiffre pour 2025 comparable à celui de 2019 (la façon de compter a changé en 2025) ; un décompte officiel des postes à pourvoir. Ses deux chiffres officiels sur les salaires se contredisent aussi.",
      BEL: "Un chiffre 2025 de la seconde source officielle sur les salaires. Avec les chiffres existants, les deux sources donnent des réponses opposées.",
      FIN: "Un décompte fiable des 15–24 ans qui cherchent du travail depuis un an ou plus, pour 2019 et pour la dernière année.",
      CZE: "Un chiffre pour 2022, une année qui manque dans une de ses suites de chiffres. Ses deux chiffres officiels sur les salaires se contredisent aussi.",
      NOR: "Un décompte des 15–24 ans qui cherchent du travail depuis un an ou plus qui soit publié, et non masqué.",
      KOR: "Un décompte des 15–24 ans qui cherchent du travail depuis un an ou plus qui soit publié, et non masqué ; un décompte du bureau de l’ONU pour le travail (OIT) des 15–24 ans qui ne travaillent pas et n’étudient pas.",
      NZL: "Un chiffre 2025 des 15–24 ans qui cherchent du travail depuis un an ou plus.",
      AUS: "Un indice officiel annuel des loyers qui aille jusqu’à 2025 : aucun trouvé par les voies testées.",
    },
  },
  jobNotes: {
    dates: { label: "Dates des chiffres", text: "Chaque chiffre est le plus récent chiffre officiel et porte sa date. Les chiffres mensuels et trimestriels sont des moyennes des quatre derniers trimestres, pour compter chaque saison une fois. Certains pays s’arrêtent plus tôt : leur chiffre est annuel, ou leur enquête a changé." },
    who: (per) => ({ label: `Qui sont les ${per}`, text: `Toutes les personnes de cet âge, étudiants compris. Chaque tranche d’âge a ses propres ${per} : on ne peut pas additionner les deux chiffres, mais on peut additionner les personnes.` }),
    news: { label: "Pourquoi les médias annoncent plus", text: "Les médias donnent en général le taux de chômage : parmi ceux qui travaillent ou cherchent, combien cherchent. Nous comptons sur toutes les personnes de cet âge. Beaucoup d’étudiants ne font ni l’un ni l’autre, donc notre chiffre est plus bas, avec les mêmes enquêtes." },
    looking: { label: "Chercher du travail", text: "Pas d’emploi, disponible pour commencer et ayant cherché dans les quatre dernières semaines. Avec ne serait-ce qu’une heure de travail payé par semaine, on est compté comme en emploi. Le titre compte les pays dont l’enquête est faite de la même façon. Les États-Unis et le Canada comptent aussi les personnes mises à pied temporairement. Les États-Unis et le Royaume-Uni interrogent à partir de 16 ans." },
    care: (countries) => ({ label: "À comparer avec prudence", text: `${countries} ${several(countries) ? "ont changé leur" : "a changé son"} enquête après 2019 : une partie de l’écart peut venir de là. L’office britannique des statistiques prévient que ses chiffres depuis 2023 sont moins fiables.` }),
    openJobs: { label: "Postes à pourvoir", text: "La moyenne de quatre trimestres, ou de l’année civile, d’après l’enquête de chaque pays auprès des employeurs. Les personnes qui cherchent ont 15 ou 16 ans et plus. L’agence allemande pour l’emploi compte plus de monde par poste, car elle compte tous ses inscrits, pas seulement ceux qui ont cherché dans les quatre dernières semaines. L’Espagne et le Portugal déclarent beaucoup moins de postes à pourvoir que leurs voisins, et la Suède a changé son enquête auprès des employeurs en 2024 : lis donc ces trois pays avec prudence." },
    china: { label: "Chine", text: "La Chine ne publie pas d’enquête comptée de cette façon. Le chiffre affiché est une estimation du bureau de l’ONU pour le travail, qui dit que ces estimations ne doivent pas servir à comparer les pays : elle n’est donc pas comptée. Le chiffre de la Chine elle-même ne couvre que les zones urbaines." },
    neet: { label: "Ni en emploi ni en études", text: "Sans emploi et ni à l’école, ni à l’université, ni en formation, qu’on cherche du travail ou non." },
    india: { label: "Inde", text: "Son enquête couvre moins de gens que le pays n’en compte : les vrais nombres sont sans doute plus élevés. Les chiffres sur 1 000 ne sont pas touchés." },
  },
  paidNotes: {
    dates: { label: "Dates des chiffres", text: "Chaque chiffre est le plus récent chiffre officiel et porte sa date. Les chiffres mensuels et trimestriels sont des moyennes des quatre derniers trimestres, pour compter chaque saison une fois. Certains pays s’arrêtent plus tôt : leur chiffre est annuel, ou leur enquête a changé." },
    example: (p) => ({ label: "La personne de l’exemple", text: `La même personne dans chaque onglet : ${p.pay} bruts par mois en 2019, tout nécessaire pour vivre, ${p.rent} de loyer, et un logement à ${p.home} en tête, ou un nouveau prêt qui prenait ${p.share} du salaire. Ce sont des montants ronds inventés, pas des moyennes, dans la monnaie de chaque pays, jamais convertis. On leur applique les évolutions officielles, et ses augmentations sont les augmentations moyennes. « J’achète ? » part plutôt du salaire type de chaque pays, car les vrais logements ont de vrais prix.` }),
    pay: { label: "Salaire", text: "Salaire moyen brut, tous âges ou, dans certains pays, 25–34 ans ; l’enquête indienne ne dit pas s’il est brut. Chaque pays est comparé à son propre 2019, dans sa monnaie." },
    twoPay: { label: "Deux chiffres du salaire", text: "Les offices de statistique comptent le salaire de plusieurs façons : nous vérifions donc le nôtre avec un second chiffre officiel. Un pays n’a une seule réponse que si les deux concordent ; sinon, les deux sont affichés. Dans « Salaire », un pays n’est en avance ou en retard que si les deux placent le salaire à plus de 1 % des coûts. Le salaire à temps plein répartit toute la masse salariale du pays sur des emplois à temps plein." },
    chinaIndia: { label: "Chine et Inde", text: "Les deux chiffres chinois du salaire et le chiffre indien du loyer ne couvrent que les zones urbaines : ils ne sont donc pas dans les titres. Le second chiffre indien du salaire va de 2017–18 à 2023–24 : l’onglet « Salaire » montre donc combien il achète en moins, pas un montant depuis 2019. Les prix des logements du Brésil, de la Chine et de l’Inde ne couvrent que les villes. L’Inde a changé son enquête sur les salaires en janvier 2025 : ses chiffres de salaire, de loyer et de logement s’arrêtent donc en 2024." },
    living: { label: "Coût de la vie", text: "L’indice des prix à la consommation de chaque pays : ce qu’achète un ménage type, de l’alimentation et l’énergie au loyer, aux vêtements, au téléphone, aux transports et aux sorties. Les médias appellent sa hausse « inflation ». L’achat d’un logement n’y est pas, d’où un graphique à part pour les prix des logements. Certains offices comptent le coût des propriétaires comme le loyer que leur logement rapporterait ; le Canada, l’Irlande et la Suède comptent les intérêts du prêt ; d’autres excluent ce coût." },
    counts: { label: "Ce que compte l’inflation", text: "L’impôt sur le revenu et l’épargne sont exclus partout, car le chiffre ne couvre que ce que les ménages achètent pour consommer ; l’Italie et l’Inde le disent des dépenses en général, sans les nommer. Nous n’avons trouvé aucune page officielle à jour sur les intérêts de prêt immobilier pour la Chine, l’Italie ou l’Espagne, sur l’achat d’un logement pour le Portugal, ni sur l’assurance santé pour la Chine, la Suède ou le Royaume-Uni : la page y dit « non précisé ». Les phrases de la Chine et de l’Allemagne sur l’achat d’un logement ou les intérêts viennent de documents plus anciens de ces offices." },
    imf: (p) => ({ label: "L’avis du FMI", text: `Le Fonds monétaire international note de A à D les chiffres des prix que chaque pays lui envoie. ${p.good} pays ici ont un A : suffisant pour son travail. Avec un B (quelques lacunes, mais globalement suffisant) : ${p.countries}. ${p.notes}` }),
    imfNote: (country, note) => `${country} : ${note}`,
    rent: { label: "Loyer", text: "La moyenne de ce que paient tous les locataires, anciens et nouveaux baux ensemble : elle bouge moins vite que le loyer demandé pour un appartement libre. Un nouveau bail coûte souvent plus." },
    homeYears: (share) => ({ label: "Achat : le prêt et le prix", text: `Les chiffres du prêt prennent la mensualité d’un nouveau prêt sur 30 ans, au taux moyen de l’année ; en 2019 c’était ${share} du salaire brut. Pour une année suivante, on multiplie cette part par la hausse des prix des logements et par la variation de la mensualité du même prêt due au taux, puis on divise par la hausse du salaire. On suppose que l’apport est la même part du prix les deux années : il disparaît du calcul. Les années de salaire comparent le prix à un an de salaire brut entier : la marche à franchir pour épargner l’apport.` }),
    same: { label: "À peu près pareil", text: "Sur les graphiques loyer et logement : un écart d’environ 1 % ou moins. Les petites barres montrent le sens exact." },
    canIBuy: (pending) => ({
      label: "J’achète ?",
      text: `Le prêt, c’est le prix plus les taxes et frais, moins ton épargne, une fois l’apport réuni. On suppose que le prix et le taux ne changent pas pendant que tu épargnes. Le salaire après impôt vaut pour une personne seule sans enfant : calculé avec le barème de l’impôt au Royaume-Uni et en Inde, et lu entre des niveaux de salaire calculés avec les règles fiscales en Allemagne, aux États-Unis, en Suisse, en Espagne, au Portugal, au Canada, en Autriche, en Pologne et en Suède. Les taxes à l’achat en Angleterre et en Écosse sont celles d’un premier achat ; le pays de Galles n’a pas de réduction pour cela. Le salaire écossais est imposé avec le barème écossais. Un prêt étudiant britannique n’est déduit que si tu en choisis un. En Suisse, le prêt doit descendre aux deux tiers du prix en 15 ans ; le reste peut rester. La taxe foncière et l’assurance aux États-Unis sont ce que les propriétaires de la région de chaque ville payaient en général en 2025. Aux États-Unis, le prix d’un logement est la valeur médiane que les propriétaires donnent au leur, ville et banlieue (2025). En Allemagne, ce sont des prix de vente moyens des commissions d’évaluation officielles. ${pending ? "Les prix par ville en Inde sont encore en préparation : la National Housing Bank (NHB) doit confirmer que nous pouvons montrer ses chiffres officiels. D’ici là, tu écris le prix ; le droit de timbre et l’enregistrement de l’État s’ajoutent, certains estimés." : "Les prix par ville en Inde sont les évaluations des prêteurs publiées par la National Housing Bank (NHB) par pied carré habitable ; le droit de timbre et l’enregistrement de l’État s’ajoutent, certains estimés."} Les prix des villes d’Espagne, du Portugal, du Canada, d’Autriche, de Pologne et de Suède viennent de leurs offices statistiques, du ministère espagnol du Logement et de la banque centrale polonaise. Les prix des villes des Pays-Bas, de France et d’Irlande viennent de leurs offices statistiques et du registre public des ventes immobilières en France. Les prix des villes italiennes sont des estimations de l’observatoire du marché immobilier de l’Agence des recettes italienne : la valeur de tous les logements vendus en un an divisée par leur surface ; les loyers viennent de ses données ouvertes. Les prix des villes japonaises sont le prix médian au mètre carré des appartements anciens vendus, selon le ministère du Territoire, des Infrastructures, des Transports et du Tourisme ; les loyers viennent de l’enquête sur les prix de détail du Bureau des statistiques du Japon. Le Japon n’a pas de taux moyen officiel, tu l’écris toi-même. Là où aucun prix officiel ouvert par ville n’existe, tu écris le prix ; le salaire, les impôts et le taux du prêt restent ceux du pays, tandis que les limites de crédit et les frais d’achat sont notre propre hypothèse, signalée comme telle.`,
    }),
    rateUp: { label: "Si le taux monte", text: "Ce qui reste dû à la fin des années à taux fixe, remboursé sur les années restantes, avec un taux supérieur de deux points. C’est un test, pas une prévision." },
    rentOrBuy: { label: "Louer ou acheter", text: "Non pris en compte : l’impôt sur le revenu des deux côtés, les frais de gestion de l’immeuble et le déménagement. La hausse des prix et le rendement de l’épargne sont des hypothèses, pas des prévisions ; un petit changement déplace la réponse de plusieurs années." },
    payCare: (countries) => ({ label: "Salaire : prudence", text: `${capital(countries)} ${several(countries) ? "ont" : "a"} changé l’enquête sur les salaires après 2019.` }),
    homesCare: (countries) => ({ label: "Logements : prudence", text: `${capital(countries)} ${several(countries) ? "ont" : "a"} changé le suivi des prix des logements après 2019.` }),
    rentCare: (countries) => ({ label: "Loyer : prudence", text: `${capital(countries)} ${several(countries) ? "ont" : "a"} changé le suivi des loyers après 2019.` }),
  },
  credits: {
    loanRate: "Source : taux des prêts immobiliers",
    people: "Source : personnes", openings: "Source : postes à pourvoir", germanyOther: "L’autre chiffre allemand",
    iab: "Institut allemand de recherche sur l’emploi (IAB), postes à pourvoir, troisième trimestre 2025",
    pay: "Source : salaire", living: "Source : coût de la vie", how: "Source : calcul de l’inflation", secondPay: "Source : second chiffre du salaire", homes: "Source : prix des logements",
    rent: "Source : loyer", canIBuy: "Source : « J’achète ? »", bankRules: "Source : règles des banques, scores de crédit, louer ou acheter",
  },
  foot: {
    second: "D’autres chiffres officiels concordent-ils avec les nôtres ?",
    secondLine: () => "Combien le salaire moyen permettait d’acheter en plus ou en moins qu’en 2019, selon le chiffre de cette page et selon un autre chiffre officiel, chacun avec sa date.",
    here: (value) => `Ici : ${value}`,
    other: (value, years) => `Autre chiffre : ${value}${years ? ` (${years})` : ""}.`,
    years: (from, to) => `${from} à ${to}`,
    more: (size) => `${size} de plus`,
    less: (size) => `${size} de moins`,
    facts: "Ce que compte le chiffre d’inflation de chaque pays, avec les mots de son office",
    inList: (label) => label.toLowerCase().replace("national insurance", "National Insurance"),
    counts: (label) => `Compte : ${label}`,
    leavesOut: (label) => `Exclut : ${label}`,
    method: "Méthode complète, pays par pays",
    methodRows: { pay: "Salaire", living: "Coût de la vie", homes: "Logements", rent: "Loyer" },
    noComparable: "Pas de chiffre comparable.",
    rules: "Règles des banques et frais d’achat derrière « J’achète ? »",
    loanRate: (rate, product, period) => `Taux du prêt : ${rate}, ${product}, ${period}.`,
    rule: (amount, source) => `${amount} : ${source}.`,
    range: (from, to) => `${from} à ${to}`,
    times: (range) => `${range} fois`,
    years_: (range) => `${range} ${/ à /.test(range) || many(range) ? "ans" : "an"}`,
  },
  creditsPage: String.raw`# Crédits et licence

Gratuit pour apprendre et pour tout usage non commercial, en citant la source. L’usage commercial exige l’accord écrit de Gaurav Hada. Les données d’origine restent soumises aux conditions de chaque éditeur.

## Licence et crédit

<details>
<summary><strong>Qui l’a fait</strong></summary>

Starting Out Atlas est écrit et construit par **Gaurav Hada**. Il repose sur le travail de statisticiens, de chercheurs
et d’auteurs de logiciels. Aucun éditeur, organisme, entreprise ou auteur cité ici ne soutient ce projet ni ne l’a vérifié.
Les erreurs dans l’usage de leurs chiffres sont celles du projet.

</details>

<details>
<summary><strong>Licences et comment citer le projet</strong></summary>

Gratuit pour apprendre, enseigner, pour un usage personnel et tout autre usage non commercial, en citant la source. L’usage commercial exige l’accord écrit préalable de Gaurav Hada : demande-le via une « issue » GitHub sur le dépôt du projet.

- **Code :** PolyForm Noncommercial License 1.0.0.\
  [Texte de la licence PolyForm](https://polyformproject.org/licenses/noncommercial/1.0.0)
- **Textes, graphiques et jeux de données compilés du projet :** CC BY-NC 4.0.\
  [Texte de la licence CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/legalcode)
- **Données d’origine :** pas de nouvelle licence. Elles restent soumises aux conditions de chaque éditeur, listées ci-dessous.
- **Police de caractères et logiciels :** leurs propres licences, listées ci-dessous.

Pour citer le projet : Starting Out Atlas, © 2026 Gaurav Hada, utilisé sous CC BY-NC 4.0.

</details>

## Sources des données

<details>
<summary><strong>Comment lire la liste des sources</strong></summary>

Le projet utilise des statistiques officielles, des banques centrales, des registres publics et des données ouvertes, plus GeoNames et une
page de SCHUFA en lien. Les conditions des éditeurs ont été lues le 25 décembre 2026. Quand une page n’a pas pu être ouverte ou
ne tranche pas la question, l’entrée le dit ; cela ne veut pas dire que les données sont libres. Le projet choisit,
réorganise et calcule à partir de ces chiffres : ce que montre le site n’est pas la présentation de l’éditeur.
Certaines sources ne servent que dans des fichiers de données publiés qui n’ont pas encore de page sur le site.

</details>

<details>
<summary><strong>Organisations internationales</strong></summary>

**[ILOSTAT, Organisation internationale du Travail](<https://ilostat.ilo.org/data/>)**\
Jeunes qui cherchent du travail, ni en emploi ni en études, salaire par âge, emplois des diplômés.\
[Conditions : CC BY 4.0 pour les jeux de données de l’OIT](https://www.ilo.org/rights-and-permissions)

**[Nations unies, Perspectives de la population mondiale](<https://population.un.org/wpp/>)**\
Personnes de 15 ans, pour compter les jeunes de 15 ans aux États-Unis ; lu dans la copie de l’OIT.\
[Conditions : les propres rapports de l’ONU à ce sujet sont sous CC BY 3.0 IGO](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf)

**[Institut allemand de recherche sur l’emploi (IAB), postes à pourvoir](<https://idw-online.de/en/news862774>)**\
L’autre comptage des postes à pourvoir en Allemagne, mis en lien pour comparaison ; aucun de ses chiffres n’est copié.

**[Banque mondiale, Indicateurs du développement dans le monde](<https://data.worldbank.org/indicator>)**\
Prix à la consommation, taux de chômage des jeunes et chiffres de pouvoir d’achat.\
[Conditions : CC BY 4.0 par défaut](https://datacatalog.worldbank.org/public-licenses)

**[OCDE, salaires annuels moyens](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE>)** et
**[OCDE, indice des loyers](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS>)**\\
Salaires et loyers.\\
[Conditions : données réutilisables à toute fin en citant la source (copie Internet Archive)](https://web.archive.org/web/20261224041034/https://www.oecd.org/en/about/terms-conditions.html)

**[Banque des règlements internationaux, prix de l’immobilier résidentiel](<https://data.bis.org/topics/RPP>)**\
Indice des prix des logements.\
[Conditions : statistiques réutilisables en citant la source ; dans un produit commercial, sans supplément](https://data.bis.org/help/legal)

**Eurostat** : [base de données](<https://ec.europa.eu/eurostat/data/database>),
[emplois vacants](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_nace2/default/table>),
[postes vacants par trimestre](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table>),
[surqualification](<https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan>),
[indice du coût du travail](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_a/default/table?lang=en>),
[indice du coût de la main-d’œuvre par trimestre](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table>)\
Travail et études des jeunes, postes à pourvoir, revenus, emplois des diplômés, adultes vivant chez leurs parents, loyers d’Irlande et le
second chiffre du salaire pour sept pays. Source: Eurostat.\
[Conditions : réutilisation en citant la source et en signalant les changements ; certaines données hors UE sont exclues de la réutilisation commerciale](https://ec.europa.eu/eurostat/help/copyright-notice)

**Fonds monétaire international**, rapports par pays (article IV), la note donnée aux chiffres des prix de chaque pays :
[États-Unis](<https://www.imf.org/-/media/files/publications/cr/2026/english/1usaea2026001.pdf>) ·
[Canada](<https://www.imf.org/-/media/files/publications/cr/2026/english/1canea2026001.pdf>) ·
[Chine](<https://www.imf.org/-/media/files/publications/cr/2026/english/1chnea2026001-source-pdf.pdf>) ·
[Allemagne](<https://www.imf.org/-/media/files/publications/cr/2026/english/1deuea2026001.pdf>) ·
[Japon](<https://www.imf.org/-/media/files/publications/cr/2026/english/1jpnea2026001.pdf>) ·
[Inde](<https://www.imf.org/-/media/files/publications/cr/2025/english/1indea2025003-source-pdf.pdf>) ·
[Royaume-Uni](<https://www.imf.org/-/media/files/publications/cr/2026/english/1gbrea2026001.pdf>) ·
[France](<https://www.imf.org/-/media/files/publications/cr/2026/english/1fraea2026001.pdf>) ·
[Italie](<https://www.imf.org/-/media/files/publications/cr/2026/english/1itaea2026001.pdf>) ·
[Brésil](<https://www.imf.org/-/media/files/publications/cr/2026/english/1braea2026001.pdf>) ·
[Suisse](<https://www.imf.org/-/media/files/publications/cr/2026/english/1cheea2026001.pdf>) ·
[Irlande](<https://www.imf.org/-/media/files/publications/cr/2026/english/1irlea2026001.pdf>) ·
[Autriche](<https://www.imf.org/-/media/files/publications/cr/2026/english/1autea2026002.pdf>) ·
[Pays-Bas](<https://www.imf.org/-/media/files/publications/cr/2026/english/1nldea2026001.pdf>) ·
[Espagne](<https://www.imf.org/-/media/files/publications/cr/2026/english/1espea2026001.pdf>) ·
[Portugal](<https://www.imf.org/-/media/files/publications/cr/2026/english/1prtea2026001.pdf>) ·
[Suède](<https://www.imf.org/-/media/files/publications/cr/2026/english/1sweea2026001.pdf>) ·
[Pologne](<https://www.imf.org/-/media/files/publications/cr/2026/english/1polea2026001-source-pdf.pdf>)\
[Conditions : données du FMI réutilisables en citant la source, autorisation requise pour un usage commercial ; les publications sont plus restreintes](https://www.imf.org/en/about/copyright-and-terms)

</details>

<details>
<summary><strong>États-Unis</strong></summary>

**US Bureau of Labor Statistics** : [postes à pourvoir](<https://www.bls.gov/jlt/>),
[prix à la consommation](<https://www.bls.gov/cpi/>),
[salaire horaire](<https://data.bls.gov/timeseries/CES0500000003>),
[le trou de 2025 dans le relevé des prix](<https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm>)\
Postes à pourvoir, prix, indice des loyers et second chiffre du salaire.\
[Conditions : domaine public, citation demandée](https://www.bls.gov/opub/copyright-information.htm)

**US Census Bureau** : [tableau AD-1](<https://www.census.gov/data/tables/time-series/demo/families/adults.html>),
[fichiers de la Current Population Survey](<https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html>),
[American Community Survey, fichiers sur un an](<https://www.census.gov/programs-surveys/acs/data/summary-file.html>) (tableaux B25077, B25031, B24021, B25103, B25141),
[Housing Vacancy Survey, tableau 11A](<https://www.census.gov/housing/hvs/data/histtabs.html>)\
Adultes vivant chez leurs parents, emplois des diplômés, valeur des logements, loyers, salaires, taxe foncière, assurance habitation et le
loyer demandé au niveau national.\
[Conditions : publié en données ouvertes](https://www.census.gov/about/policies/open-gov.html)

**[Réserve fédérale de New York, marché du travail des diplômés](<https://www.newyorkfed.org/research/college-labor-market>)**\
Emplois et salaires des diplômés. © 2026 Federal Reserve Bank of New York. Contenu de la New York Fed soumis aux
conditions d’utilisation de newyorkfed.org.\
[Conditions : réutilisation permise en citant la source, mais les copies gardent les mêmes conditions ; pas d’usage commercial de son nom](https://www.newyorkfed.org/privacy/termsofuse.html)

**Consumer Financial Protection Bureau** : [outil du taux d’endettement](<https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf>),
[guide du prêt immobilier](<https://files.consumerfinance.gov/f/documents/cfpb_your-home-loan-toolkit_print_2026-08.pdf>), [assurance emprunteur privée](<https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/>), [frais d’achat](<https://www.consumerfinance.gov/owning-a-home/prepare/figure-out-how-much-you-want-to-spend/>)\
Repères de prêt et frais d’achat.\
[Conditions : domaine public](https://www.consumerfinance.gov/privacy/website-privacy-policy/)

**[Ministère de la Justice des États-Unis, déclaration sur les commissions d’agence](<https://www.justice.gov/atr/media/1421661/dl?inline=>)**\
[Conditions : domaine public sauf mention contraire](https://www.justice.gov/legalpolicies)

</details>

<details>
<summary><strong>Canada</strong></summary>

**Statistique Canada** : [données](<https://www150.statcan.gc.ca/n1/en/type/data>),
[postes vacants](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410044101>),
[fichiers publics de l’Enquête sur la population active](<https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X>),
[comment l’inflation est calculée](<https://www150.statcan.gc.ca/n1/pub/62f0014m/62f0014m2026005-eng.htm>),
[salaire hebdomadaire](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020401>),
[salaires déclarés par les employeurs](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020301>)\
Emplois, postes à pourvoir, diplômés, loyers, prix et vie chez les parents. Source : Statistique Canada, produits
listés, aux dates de référence indiquées. Reproduit et diffusé « tel quel » avec l’autorisation de
Statistique Canada.\
[Conditions : licence ouverte de Statistique Canada, usage commercial permis](https://www.statcan.gc.ca/en/terms-conditions/open-licence)

**[Banque du Canada, taux hypothécaires](<https://www.bankofcanada.ca/rates/banking-and-financial-statistics/>)**\
Taux des prêts, collectés mais non affichés.\
[Conditions : réutilisation en citant la source et en signalant les changements](https://www.bankofcanada.ca/terms/)

</details>

<details>
<summary><strong>Royaume-Uni</strong></summary>

Contient des informations du secteur public sous Open Government Licence v3.0.
Contient des données du HM Land Registry © Crown copyright et droit sur les bases de données 2026.

**Office for National Statistics** : [effectifs de l’enquête sur l’emploi](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa>), [emplois vacants](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms>),
[indice des loyers](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23>),
[loyers privés par ville](<https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics>),
[jeunes adultes vivant chez leurs parents](<https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/youngadultslivingwiththeirparents>),
[pondérations](<https://www.ons.gov.uk/economy/inflationandpriceindices/articles/consumerpriceinflationupdatingweights/2026>),
[prix hors coûts des propriétaires](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23>),
[salaire hebdomadaire](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/timeseries/kab9/emp>)\
[Conditions : Open Government Licence v3.0 pour la plupart des contenus](https://www.ons.gov.uk/help/terms-conditions)

**[HM Land Registry, UK House Price Index](<https://www.gov.uk/government/collections/uk-house-price-index-reports>)**\
Prix des logements des primo-accédants par ville.\
[Conditions : Open Government Licence v3.0](https://www.gov.uk/government/publications/about-the-uk-house-price-index/about-the-uk-house-price-index)

**GOV.UK** : [impôt sur le revenu](<https://www.gov.uk/income-tax-rates>),
[National Insurance](<https://www.gov.uk/national-insurance-rates-letters>),
[droits de timbre](<https://www.gov.uk/stamp-duty-land-tax/residential-property-rates>),
[English Housing Survey](<https://www.gov.uk/government/statistics/chapters-for-english-housing-survey-2025-to-2026-headline-findings-on-demographics-and-household-resilience/chapter-2-housing-costs-and-affordability>)\
[Conditions : Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Department for Education, statistiques sur le marché du travail des diplômés](<https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-statistics>)**\
[Conditions : Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Gouvernement écossais, politique fiscale 2026-2027](<https://www.gov.scot/publications/scottish-budget-2026-2027/pages/4/>)**\
[Conditions : Open Government Licence](https://www.gov.scot/crown-copyright/)

**[Gouvernement gallois, Land Transaction Tax](<https://www.gov.wales/land-transaction-tax-rates-and-bands>)**\
[Conditions : Open Government Licence](https://www.gov.wales/copyright-statement)

**[Banque d’Angleterre, taux proposés aux ménages](<https://www.bankofengland.co.uk/boeapps/database/>)**\
Taux des prêts immobiliers au Royaume-Uni.\
[Conditions : base de données sous Open Government Licence](https://www.bankofengland.co.uk/legal)

**[Banque d’Angleterre et FCA, prêts de 4,5 fois le salaire ou plus](<https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement>)**\
Une règle sur les prêts.\
[Conditions : restrictives. Les documents de la Banque hors de sa base sont réservés à un usage non commercial ; tout autre usage demande une autorisation](https://www.bankofengland.co.uk/legal)

**[Gouvernement britannique, consultation sur la réforme de l’achat et de la vente de logements](<https://www.gov.uk/government/consultations/home-buying-and-selling-reform/home-buying-and-selling-reform>)**\
Coût moyen des frais juridiques d’un achat.\
[Conditions : Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

</details>

<details>
<summary><strong>Allemagne et zone euro</strong></summary>

**[Banque centrale européenne, statistiques de taux d’intérêt](<https://data.ecb.europa.eu/data/datasets/MIR>)**\
Taux des prêts immobiliers en Allemagne. Source : statistiques de la BCE.\
[Conditions : réutilisation libre en citant la source, sans modifier les statistiques](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Deutsche Bundesbank, statistiques de taux d’intérêt](https://www.bundesbank.de/en/statistics/money-and-capital-markets/interest-rates-and-yields)**\
Source de remplacement du taux allemand quand la BCE est injoignable.\
[Conditions : la même politique de réutilisation des banques centrales européennes](https://www.bundesbank.de/en/homepage/user-information/terms-of-use-regarding-the-reuse-of-escb-statistics-621188)

**[Deutsche Bundesbank, Rapport sur la stabilité financière 2025](<https://publikationen.bundesbank.de/publikationen-de/berichte-studien/finanzstabilitaetsberichte/finanzstabilitaetsbericht-2025-968826>)**\
À quoi ressemblent les nouveaux prêts immobiliers allemands.\
[Conditions : reproduction en citant la source, comme indiqué sur d’autres publications de la Bundesbank ; non confirmé pour ce rapport](https://www.bundesbank.de/en/homepage/imprint)

**[BaFin, avis de surveillance 12/2026 sur le marché du logement allemand](<https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Aufsichtsmitteilung/2026/aufsichtsmitteilung_12_2026_Deutscher_Wohnimmobilienmarkt.html>)**\
[Conditions : peut être conservé, partagé et reproduit en citant la source](https://www.bafin.de/EN/service/nutzungsbedingungen/nutzungsbedingungen_node_en.html)

**Destatis, office fédéral de la statistique** : [comment l’inflation est calculée](<https://www.destatis.de/DE/Methoden/Qualitaet/Qualitaetsberichte/Preise/verbraucherpreis.pdf?__blob=publicationFile&v=6>),
[salaire réel](<https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/02/PD26_068_62321.html>),
[indice des salaires nominaux](<https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Realloehne-Nominalloehne/_inhalt.html>),
[revenus](<https://www.destatis.de/EN/Themes/Labour/Earnings/_node.html>)\
[Conditions : réutilisation en citant la source](https://www.destatis.de/EN/Service/Legal-Notice/_node.html)

**[Gutachterausschüsse NRW, rapports des villes sur le marché immobilier](<https://www.boris.nrw.de/>)**\
Prix des appartements à Cologne, Münster et Wuppertal, tels que publiés par la commission de chaque ville.
Gutachterausschüsse für Grundstückswerte in Nordrhein-Westfalen.\
[Conditions : Datenlizenz Deutschland Zero 2.0](https://ckan.open.nrw.de/dataset/ad760913-eb7b-4843-b3b7-dc9100b788ca)

**[Gutachterausschuss Berlin, rapport sur le marché immobilier](<https://www.berlin.de/gutachterausschuss/marktinformationen/marktanalyse/>)**\
Prix des appartements à Berlin.\
[Conditions : Datenlizenz Deutschland Zero 2.0, indiquée dans le rapport](https://www.berlin.de/gutachterausschuss/_assets/amarktinformationen/amarktanalyse/04-03-010-2500.pdf)

**[Gutachterausschuss Hamburg, Immobilienmarktbericht 2026](<https://daten-hamburg.de/opendata/immobilienmarktberichte/IMB2026.pdf>)**\
Prix des appartements à Hambourg. Gutachterausschuss für Grundstückswerte in Hamburg, dl-de/by-2-0, chiffres choisis et
réorganisés.\
[Conditions : Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschüsse Brandenburg, Grundstücksmarktbericht](<https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/GMB_Land.pdf>)**\
Prix des appartements à Potsdam. © Gutachterausschüsse für Grundstückswerte BB 2026, dl-de/by-2-0,
https://gutachterausschuss.brandenburg.de, chiffres choisis.\
[Conditions : Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschuss Lübeck, Grundstücksmarktübersicht](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)**\
Prix des appartements à Lübeck. Gutachterausschuss für Grundstückswerte in der Hansestadt Lübeck.\
[Conditions : reproduction autorisée en citant la source, indiqué dans le rapport](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)

**[Deutschlandatlas, loyers demandés par district](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)**\
Loyers des villes allemandes. Deutschlandatlas du gouvernement fédéral, tableau de données du Statistisches Bundesamt, loyers du
BBSR.\
[Conditions : copie et diffusion autorisées en citant la source, indiqué dans le classeur de données](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)

**[SCHUFA, classes de score](<https://www.schufa.de/en/scoring-data/new-score/>)**\
En lien pour expliquer le score ; aucune donnée SCHUFA n’est republiée.\
[Conditions : tous droits réservés ; copies privées et non commerciales seulement](https://www.schufa.de/global/impressum/)

</details>

<details>
<summary><strong>Suisse</strong></summary>

**[Banque nationale suisse, taux d’intérêt](<https://data.snb.ch/en/topics/ziredev/cube/zikrepro>)**\
Taux des prêts immobiliers en Suisse. Source : Banque nationale suisse.\
[Conditions : pas une licence ouverte. Usage non commercial seulement](https://www.snb.ch/en/srv/disclaimer_copyright)

**Office fédéral de la statistique** : [loyers dans les plus grandes villes](<https://statistik.admin.ch/de/asset/36398555>),
[comment l’inflation est calculée](<https://dam-api.bfs.admin.ch/hub/api/dam/assets/36894291/master>),
[salaire réel](<https://www.bfs.admin.ch/news/de/2026-0493>)\
[Conditions : le tableau des loyers et la note de méthode sont marqués OPEN-BY, libre usage avec citation ; le communiqué n’a pas été vérifié](https://statistik.admin.ch/de/asset/36398555)

**[Office fédéral du logement, comment les banques évaluent un prêt immobilier](<https://www.bwo.admin.ch/dam/fr/sd-web/VGHH8lAetJB1/Sicherung_Wohnraum_im_Alter_DE_Bericht_final.pdf>)**\
Quelques chiffres sur les limites habituelles des banques.\
[Conditions : le site fédéral demande un accord écrit pour reproduire ; les chiffres sont cités avec le lien](https://www.admin.ch/gov/de/start/rechtliches.html)

**[Statistik Stadt Zürich, prix de vente des appartements](<https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157>)**\
[Conditions : CC0](https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157)

**[OCSTAT, office cantonal genevois de la statistique, prix de vente des appartements](<https://statistique.ge.ch/domaines/05/05_05/tableaux.asp>)**\
Source: OCSTAT.\
[Conditions : libre usage en indiquant la source (rsGE B 4 40, art. 21)](https://silgeneve.ch/legis/data/rsg_b4_40.htm)

</details>

<details>
<summary><strong>Inde</strong></summary>

**[Ministère indien des statistiques, indice des prix du logement](<https://esankhyiki.mospi.gov.in/macroindicators?product=cpi>)**
et [revenus dans les villes, enquête emploi 2025](<https://www.mospi.gov.in/uploads/latestReleases/latest_release_1782725204673_8c25a276-1b11-4737-b5b9-82061dad2ff8_Million_+cities-combined_Press_note.pdf>)\
Indice des loyers et salaire typique dans les grandes villes.\
[Conditions : les jeux de données sont réutilisables avec citation ; un rapport garde ses propres conditions](https://www.mospi.gov.in/CopyrightPolicy)

**[MoSPI, bulletin trimestriel de l’enquête emploi](<https://www.mospi.gov.in/>)**\\
[Conditions : les données peuvent être réutilisées en citant la source](https://www.mospi.gov.in/CopyrightPolicy)

**[Press Information Bureau, comment l’inflation est calculée](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2227012&reg=3&lang=1>)**\
[Conditions : reproduction libre, fidèle et avec la source citée](https://www.pib.gov.in/content/102_2_Copyright-Policy.aspx?reg=3&lang=1)

**[Economic Survey 2024-25, gouvernement indien, graphique XII.10](<https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/eschapter/echap12.pdf>)**\
Une seconde comparaison des salaires, citée.\
[Conditions : les règles du site du ministère demandent une autorisation pour reproduire](https://www.indiabudget.gov.in/budget2024-25/website-policies.php)

**[Banque centrale indienne, taux des prêts](<https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080>)**\
Taux des prêts immobiliers.\
[Conditions : reproduction permise à l’identique, en citant la source](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**National Housing Bank, RESIDEX** : [prix depuis 2025](<https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024>)\
Prix des logements dans les villes. Source: National Housing Bank.\
[Conditions : le site RESIDEX demande une autorisation écrite préalable pour reproduire (copie Internet Archive)](https://web.archive.org/web/20250208100358/https://residex.nhbonline.org.in/Disclaimer.aspx).
Le [site principal de la banque](https://www.nhb.org.in/copyright-policy/) autorise la reproduction libre avec mention de la source.

**[NITI Aayog, cadre pour le logement abordable](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)**\
Fourchette des droits de timbre.\
[Conditions : CC BY-NC-SA 4.0, non commercial et partage dans les mêmes conditions](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)

**[Fisc indien, impôt des salariés](<https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1>)**\
[Conditions : reproduction libre, fidèle et avec la source citée](https://www.incometax.gov.in/iec/foportal/using-the-portal/webSitePolicies)

</details>

<details>
<summary><strong>Japon</strong></summary>

**Bureau des statistiques du Japon** : [enquête sur la population active](<https://www.stat.go.jp/english/data/roudou/index.html>),
[enquête sur l’emploi](<https://www.stat.go.jp/english/data/shugyou/index.html>),
[indice des prix à la consommation](<https://www.stat.go.jp/english/data/cpi/index.html>),
[comment l’inflation est calculée](<https://www.stat.go.jp/english/data/cpi/1585.html>)\
[Conditions : usage libre en citant la source, usage commercial permis](https://www.stat.go.jp/english/info/riyou.html)

**e-Stat** : [recensement de la population](<https://www.e-stat.go.jp/stat-search/files?toukei=00200521>) et
enquête de base sur la structure des salaires\
[Conditions : usage libre en citant la source, usage commercial permis](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministère de la Santé, du Travail et des Affaires sociales, statistiques du placement](<https://www.e-stat.go.jp/stat-search/files?toukei=00450222>)**\
Postes par demandeur d’emploi. Source : ministère japonais du Travail (MHLW), tableau e-Stat, calculs de ce projet.\
[Conditions : conditions d’utilisation d’e-Stat, libre usage avec citation](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministère de la Santé, du Travail et des Affaires sociales, indice du salaire réel](<https://www.mhlw.go.jp/toukei/itiran/roudou/monthly/r07/25cp/dl/sankou25cp.pdf>)**\
[enquête mensuelle sur le travail](<https://www.e-stat.go.jp/stat-search/files?toukei=00450071&tstat=000001011791>)\\
[Conditions : usage libre en citant la source (Public Data License 1.0)](https://www.mhlw.go.jp/chosakuken/index.html)

</details>

<details>
<summary><strong>Chine, France, Italie et Brésil</strong></summary>

**National Bureau of Statistics of China** (cité d’après le site du National Bureau of Statistics, www.stats.gov.cn) : [salaires moyens](<https://www.stats.gov.cn/sj/zxfb/>),
[comment l’inflation est calculée](<https://www.stats.gov.cn/english/PressRelease/202610/t20261015_1965500.html>),
[salaires dans le privé](<https://www.stats.gov.cn/english/PressRelease/202605/t20260518_1963740.html>)\
[Conditions : restrictives. Citation avec la source pour l’actualité ou l’information publique gratuite](https://www.stats.gov.cn/english/nbs/200701/t20070104_59236.html)

**Insee** : [comment l’inflation est calculée](<https://www.insee.fr/fr/statistiques/serie/011815651>),
[salaire réel](<https://www.insee.fr/fr/statistiques/9087193>)\
Source : Insee.\
[Conditions : Licence Ouverte Etalab 2.0, usage commercial permis](https://www.insee.fr/fr/information/2008466)

**Istat** : [comment l’inflation est calculée](<https://www.istat.it/wp-content/uploads/2026/02/NOTA_INFORMATIVA_PANIERE_2026-1.pdf>),
[salaire conventionnel réel](<https://www.istat.it/wp-content/uploads/2026/05/Sintesi-Rapporto-Annuale-2026.pdf>)\
[Conditions : CC BY 4.0 sauf mention contraire](https://www.istat.it/en/legal-notice/)

**IBGE** : [recensement](<https://sidra.ibge.gov.br/pesquisa/censo-demografico/series-temporais>),
[PNAD Contínua](<https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html>),
[loyer dans l’indice des prix](<https://sidra.ibge.gov.br/tabela/7060>),
[revenus de tous les emplois](<https://sidra.ibge.gov.br/tabela/6390>),
[comment l’inflation est calculée](<https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html>),
[salaire réel](<https://biblioteca.ibge.gov.br/visualizacao/livros/liv102275_informativo.pdf>)\
[Conditions : les données de ses publications sont réutilisables en citant l’IBGE (copie Internet Archive)](https://web.archive.org/web/20261210115136/https://biblioteca.ibge.gov.br/biblioteca-servicos.html)

</details>

<details>
<summary><strong>Irlande, Autriche, Pays-Bas, Espagne, Portugal, Suède et Pologne</strong></summary>

Comment est fait le chiffre d’inflation de chaque pays. Leurs autres chiffres viennent d’Eurostat, d’ILOSTAT, de l’OCDE, de la Banque
mondiale et de la BRI, cités plus haut.

**[Office irlandais des statistiques (CSO)](<https://www.cso.ie/en/methods/prices/consumerpriceindex/methodologydocuments/csoconsumerpriceindexmethodology/>)**\
[Conditions : CC BY 4.0](https://cso.ie/en/aboutus/whoweare/copyrightpolicy)

**[Office autrichien des statistiques (STATISTIK AUSTRIA)](<https://www.statistik.at/fileadmin/shared/QM/Standarddokumentationen/VW/std_v_vpi_hvpi.pdf>)**\
[données mensuelles des prix à la consommation](<https://data.statistik.gv.at/web/meta.jsp?dataset=OGD_vpi25c18_VPI_2025COICOP18_1>)\\
[Conditions : réutilisation, commerciale ou non, en citant STATISTIK AUSTRIA](https://www.statistik.at/en/about-us/responsibilities-and-principles/legal-basis/website-information)

**[Office néerlandais des statistiques (CBS)](<https://www.cbs.nl/nl-nl/longread/diversen/2026/cpi-lange-onderzoeksbeschrijving/1-wat-meet-de-cpi->)**\
[Conditions : CC BY 4.0](https://www.cbs.nl/en-gb/about-us/website/copyright)

**[Instituto Nacional de Estadística, Espagne](<https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf>)**\
Elaboración propia con datos extraídos del sitio web del INE: [www.ine.es](https://www.ine.es)\
[Conditions : CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Office portugais des statistiques (INE)](<https://www.ine.pt/publicacoes/DOCMET_PDF_246_1_0.pdf>)**\
Fonte: Instituto Nacional de Estatística, IP – Portugal.\
[Conditions : CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=pt)

**[Office suédois des statistiques (SCB)](<https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf>)**\
Source: Statistics Sweden.\
[Conditions : CC BY 4.0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/)

**[Office polonais des statistiques (GUS)](<https://stat.gov.pl/metainformacje/opis-wskaznikow-gus/wielkosci-i-wskazniki-oglaszane-gus/wskaznik-cen-towarow-i-uslug-konsumpcyjnych/>)**\
[données mensuelles des prix à la consommation](<https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/>)\\
Source: Statistics Poland.\
[Conditions : réutilisation en indiquant la source](https://stat.gov.pl/en/copyright/)

</details>

<details>
<summary><strong>Salaire par âge et ville, taux, impôts et épargne</strong></summary>

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 6 (age group)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/agegroupashetable6>)**\\
Salaire par âge.\\
[Conditions: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 8 (place of residence)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/placeofresidencebylocalauthorityashetable8>)**\\
Salaire par ville.\\
[Conditions: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[US Bureau of Labor Statistics, Current Population Survey, usual weekly earnings (LEU0252888500)](<https://www.bls.gov/cps/earnings.htm>)**\\
Salaire par âge.\\
[Conditions: domaine public](https://www.bls.gov/opub/copyright-information.htm)

**[Statistics of the Federal Employment Agency, Germany: gross monthly pay](<https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html?topic_f=beschaeftigung-entgelt-entgelt>)**\\
Salaire par âge.\\
[Conditions: libre réutilisation avec la source citée](https://statistik.arbeitsagentur.de/DE/Home/Service/Impressum/impressum_node.html)

**[Federal Statistical Office, Swiss Earnings Structure Survey](<https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0304010000_205/>)**\\
Salaire par âge.\\
[Conditions: libre réutilisation avec la source citée](https://opendata.swiss/en/terms-of-use)

**[Statistics Sweden, salary structure statistics by age](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/>)**\\
Salaire par âge.\\
[Conditions: CC0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Japan MHLW, Basic Survey on Wage Structure (e-Stat)](<https://www.e-stat.go.jp/en/stat-search/files?toukei=00450091&tstat=000001011429>)**\\
Salaire par âge.\\
[Conditions: CC BY 4.0](https://www.e-stat.go.jp/en/terms-of-use)

**[US Federal Housing Finance Agency, National Mortgage Database aggregate statistics](<https://www.fhfa.gov/data/nmdb>)**\\
Taux des prêts immobiliers.\\
[Conditions: domaine public](https://www.fhfa.gov/about/fhfa-policies/website-privacy-policy)

**[Banco Central do Brasil, time series 20774](<https://dadosabertos.bcb.gov.br/dataset/20774-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-direcionados---pessoas-fisicas---fi>)**\\
Taux des prêts immobiliers.\\
[Conditions: ODbL](http://www.opendefinition.org/licenses/odc-odbl)

**[People's Bank of China, China Monetary Policy Report](<https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html>)**\\
Taux des prêts immobiliers.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html)

**[German tax and social insurance law, 2026](<https://www.gesetze-im-internet.de/estg/__32a.html>)**\\
Impôt et cotisations sur le salaire.\\
[Conditions: les lois et avis officiels sont libres de droits](https://www.gesetze-im-internet.de/urhg/__5.html)

**[US Internal Revenue Service and state revenue departments, 2026](<https://www.irs.gov/pub/irs-drop/rp-25-32.pdf>)**\\
Impôt et cotisations sur le salaire.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.irs.gov/)

**[Swiss Federal Tax Administration, tax calculator](<https://swisstaxcalculator.estv.admin.ch/>)**\\
Impôt et cotisations sur le salaire.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[GOV.UK, Scottish Income Tax](<https://www.gov.uk/scottish-income-tax>)**\\
Impôt et cotisations sur le salaire.\\
[Conditions: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[GOV.UK, Repaying your student loan](<https://www.gov.uk/repaying-your-student-loan>)**\\
Impôt et cotisations sur le salaire.\\
[Conditions: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[European Central Bank, bank interest rates on household term deposits, Germany](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.DE.B.L22.A.R.A.2250.EUR.N>)**\\
Intérêts des comptes d’épargne.\\
[Conditions: libre réutilisation avec la source citée](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Reserve Bank of India, weighted average rate on fresh rupee term deposits](<https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx>)**\\
Intérêts des comptes d’épargne.\\
[Conditions: libre réutilisation avec la source citée](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**[US Federal Deposit Insurance Corporation, national deposit rates](<https://www.fdic.gov/national-rates-and-rate-caps>)**\\
Intérêts des comptes d’épargne.\\
[Conditions: domaine public](https://www.fdic.gov/policies)

**[German Finance Ministry, monthly report December 2026](<https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2026/12/Inhalte/Kapitel-2-Analysen/2-2-finanzbildung-fuer-alle-lebensphasen.html>)**\\
Rendement supposé de l’épargne à long terme.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.bundesfinanzministerium.de/Web/DE/Meta/Impressum/impressum.html)

**[Financial Conduct Authority, Handbook Notice 51: projection rates](<https://www.fca.org.uk/publication/handbook/handbook-notice-51.pdf>)**\\
Rendement supposé de l’épargne à long terme.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.fca.org.uk/legal)

**[Federal Reserve Bank of Philadelphia, Survey of Professional Forecasters](<https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/spf-q1-2026>)**\\
Rendement supposé de l’épargne à long terme.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.philadelphiafed.org/about-us/legal-notice)

**[Swiss Federal Tax Administration, report on capital and wealth taxes, 2023](<https://www.estv2.admin.ch/stp/berichte/stp-berichte-2023-20231122-de.pdf>)**\\
Rendement supposé de l’épargne à long terme.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[Press Information Bureau, India: Employees' Provident Fund interest rate](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2234502&reg=48&lang=2>)**\\
Rendement supposé de l’épargne à long terme.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://www.pib.gov.in/)

**[State registration departments and laws, stamp duty and registration fees](<https://igr.karnataka.gov.in/>)**\\
Droit de timbre et frais d’enregistrement par État.\\
[Conditions: pas de licence ouverte ; chiffres cités avec leur source](https://registration.telangana.gov.in/)

</details>

<details>
<summary><strong>« Puis-je acheter ? » en Espagne, au Portugal, au Canada, en Autriche, en Pologne et en Suède</strong></summary>

Prix et loyers des villes, règles fiscales et de prêt et taux d’épargne du calculateur de logement dans ces six pays.

**Espagne**

**[Ministère du Logement et de l’Agenda urbain, Espagne : valeur estimée des logements](<https://cdn.transportes.gob.es/estadistica/BoletinOnline2/35103500.xls>)**\\
Prix des logements au mètre carré dans les villes.\\
[Conditions: réutilisation permise avec la source (loi espagnole sur la réutilisation des données publiques)](https://datos.gob.es/es/aviso-legal)

**[Ministère du Logement et de l’Agenda urbain, Espagne : indice des loyers tiré des déclarations fiscales](<https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv>)**\\
Loyers dans les villes.\\
[Conditions: réutilisation permise avec la source (loi espagnole sur la réutilisation des données publiques)](https://datos.gob.es/es/aviso-legal)

**[Institut national de la statistique espagnol (INE), enquête annuelle sur la structure des salaires](<https://www.ine.es/jaxiT3/Tabla.htm?t=28201>)**\\
Salaire des 25 à 34 ans, temps partiel et emplois d’une partie de l’année compris. Elaboración propia con datos extraídos del sitio web del INE.\\
[Conditions: CC BY 4.0](https://www.ine.es/dyngs/AYU/index.htm?cid=125)

**[Institut national de la statistique espagnol (INE), statistique des hypothèques](<https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736170236&menu=ultiDatos&idp=1254735576757>)**\\
Durée des nouveaux prêts immobiliers. Elaboración propia con datos extraídos del sitio web del INE.\\
[Conditions: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Droit espagnol de l’impôt sur le revenu et de la sécurité sociale, 2026](<https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf>)**\\
Salaire après impôt.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf)

**[Banque centrale européenne, taux des dépôts à terme des ménages, Espagne](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.ES.B.L22.A.R.A.2250.EUR.N>)**\\
Ce que rapporte l’épargne sur un compte bancaire.\\
[Conditions: libre avec la source citée, chiffres inchangés](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Banque d’Espagne, conseils sur les prêts immobiliers aux clients](<https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/>)**\\
La part du salaire après impôt que peut prendre la mensualité.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/)

**[Décret royal 716/2009](<https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352>)**\\
La limite habituelle : un prêt d’au plus 80 % du prix.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352)

**[Loi 5/2019 sur les contrats de crédit immobilier](<https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814>)**\\
Qui paie quels frais du prêt.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814)

**[Décret royal 1426/1989, tarifs des notaires](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111>)**\\
Frais de notaire.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111)

**[Décret royal 1427/1989, tarifs du registre foncier](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112>)**\\
Frais du registre foncier.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112)

**[Agence fiscale de Catalogne, droits de mutation](<https://atc.gencat.cat/ca/tributs/itpajd/>)**\\
Impôt à l’achat à Barcelone.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://atc.gencat.cat/ca/tributs/itpajd/)

**[Agence fiscale valencienne, droits de mutation](<https://atv.gva.es/va/>)**\\
Impôt à l’achat à Valence.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://atv.gva.es/va/)

**[Gouvernement régional d’Andalousie, droits de mutation](<https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html>)**\\
Impôt à l’achat à Séville et Malaga.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html)

**[Conseil provincial de Biscaye, droits de mutation](<https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados>)**\\
Impôt à l’achat à Bilbao.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados)

**Portugal**

**[Institut national de la statistique portugais (INE), prix de vente médian au mètre carré](<https://www.ine.pt/xurl/indx/0012234/EN>)**\\
Prix des logements dans les villes, les 12 mois jusqu’à chaque trimestre. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Conditions: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Institut national de la statistique portugais (INE), loyer médian au mètre carré des nouveaux baux](<https://www.ine.pt/xurl/indx/0014696/EN>)**\\
Loyers dans les villes, les 12 mois jusqu’à chaque trimestre. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Conditions: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Droit portugais de l’impôt sur le revenu et de la sécurité sociale, 2026](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx>)**\\
Salaire après impôt.\\
[Conditions: texte légal officiel, libre réutilisation](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx)

**[Banque centrale européenne, taux des dépôts à terme des ménages, Portugal](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.L22.A.R.A.2250.EUR.N>)**\\
Ce que rapporte l’épargne sur un compte bancaire.\\
[Conditions: libre avec la source citée, chiffres inchangés](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Banque du Portugal, recommandation macroprudentielle 1/2026](<https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf>)**\\
Limites de prêt par rapport au prix, de mensualité par rapport au salaire et de durée.\\
[Conditions: réutilisé avec attribution, aucune licence indiquée](https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf)

**[Autorité fiscale et douanière du Portugal : code des droits de mutation](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx>)**\\
Impôt à l’achat, par tranches du prix.\\
[Conditions: texte légal officiel, libre réutilisation](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx)

**[Code du droit de timbre, Portugal](<https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777>)**\\
Droit de timbre à l’achat.\\
[Conditions: texte légal officiel, libre réutilisation](https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777)

**[Décret-loi 48-A/2024, allègement pour les acheteurs de 35 ans ou moins](<https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024>)**\\
Cité dans les notes ; pas utilisé dans les calculs.\\
[Conditions: texte légal officiel, libre réutilisation](https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024)

**[Institut des registres et du notariat, Portugal : acte en un seul guichet](<https://justica.gov.pt/Servicos/Casa-pronta>)**\\
Frais d’acte et d’inscription.\\
[Conditions: réutilisé avec attribution, aucune licence indiquée](https://justica.gov.pt/Servicos/Casa-pronta)

**Canada**

**[Statistique Canada, recensement 2021 : valeur des logements possédés](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810025601>)**\\
Prix des logements dans les villes : la valeur donnée par les propriétaires. Source: Statistics Canada, table 98-10-0256-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Conditions: Licence ouverte de Statistique Canada, usage commercial permis](https://www.statcan.gc.ca/en/reference/licence)

**[Statistique Canada et Société canadienne d’hypothèques et de logement, enquête sur le marché locatif](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410013301>)**\\
Loyers d’un logement de deux chambres dans les villes. Source: Statistics Canada, table 34-10-0133-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Conditions: Licence ouverte de Statistique Canada, usage commercial permis](https://www.statcan.gc.ca/en/reference/licence)

**[Agence du revenu du Canada, Revenu Québec et droit fiscal des provinces, 2026](<https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/>)**\\
Salaire après impôt.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/)

**[Banque du Canada, taux des dépôts à un an](<https://www.bankofcanada.ca/valet/observations/V80691339/csv>)**\\
Ce que rapporte l’épargne sur un compte bancaire.\\
[Conditions: réutilisation avec mention de la source](https://www.bankofcanada.ca/terms/)

**[Institut de planification financière et FP Canada, normes d’hypothèses de projection](<https://institutpf.org/en/projection-assumption-guidelines>)**\\
Ce que peut rapporter un fonds en actions.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://institutpf.org/en/projection-assumption-guidelines)

**[Bureau du surintendant des institutions financières du Canada, ligne directrice B-20](<https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages>)**\\
Le taux plus élevé auquel la banque teste le prêt.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages)

**[Société canadienne d’hypothèques et de logement, limites d’endettement](<https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator>)**\\
La part du salaire que peuvent prendre le logement et les autres dettes.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator)

**[Ministère des Finances du Canada, règles des prêts hypothécaires assurés](<https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html>)**\\
Règles d’apport pour les prêts assurés.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html)

**[Ministère des Finances de l’Ontario, droits de cession immobilière](<https://www.ontario.ca/document/land-transfer-tax>)**\\
Impôt à l’achat à Ottawa et Toronto.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.ontario.ca/document/land-transfer-tax)

**[Ville de Toronto, droits municipaux de cession immobilière](<https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/>)**\\
L’impôt propre à Toronto à l’achat.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/)

**[Gouvernement de la Colombie-Britannique, taxe sur les transferts de propriété](<https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax>)**\\
Impôt à l’achat à Vancouver.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax)

**[Ville de Montréal, droits sur les mutations immobilières](<https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279>)**\\
Impôt à l’achat à Montréal.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279)

**[Gouvernement de l’Alberta, frais d’enregistrement foncier](<https://www.alberta.ca/land-titles-overview>)**\\
Frais d’enregistrement à Calgary.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.alberta.ca/land-titles-overview)

**Autriche**

**[Statistique Autriche, prix moyens des logements d’après le registre foncier](<https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise>)**\\
Prix des appartements au mètre carré dans les villes. Source: STATISTIK AUSTRIA.\\
[Conditions: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Statistique Autriche, microrecensement des coûts du logement](<https://www.statistik.at/statistiken/bevoelkerung-und-soziales/wohnen/wohnkosten>)**\\
Le loyer au mètre carré de Vienne. Source: STATISTIK AUSTRIA.\\
[Conditions: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Droit autrichien de l’impôt sur le revenu et de la sécurité sociale, 2026](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570>)**\\
Salaire après impôt.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570)

**[Banque centrale européenne, taux des dépôts à terme des ménages, Autriche](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.AT.B.L22.A.R.A.2250.EUR.N>)**\\
Ce que rapporte l’épargne sur un compte bancaire.\\
[Conditions: libre avec la source citée, chiffres inchangés](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Autorité autrichienne des marchés financiers, circulaire 02/2025](<https://www.fma.gv.at/en/>)**\\
Repères de prêt par rapport au prix, de mensualité par rapport au salaire et de durée.\\
[Conditions: réutilisé avec attribution, aucune licence indiquée](https://www.fma.gv.at/en/)

**[Lois autrichiennes sur les droits de mutation et les frais de justice](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531>)**\\
Impôt et frais d’inscription à l’achat.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531)

**Pologne**

**[Banque nationale de Pologne, base de données des prix des logements](<https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx>)**\\
Prix des appartements au mètre carré dans les villes.\\
[Conditions: réutilisé avec attribution, aucune licence indiquée](https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx)

**[Droit polonais de l’impôt sur le revenu et de la sécurité sociale, 2026](<https://www.podatki.gov.pl/pit/>)**\\
Salaire après impôt.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.podatki.gov.pl/pit/)

**[Banque centrale européenne, taux des dépôts à terme des ménages, Pologne](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PL.B.L22.F.R.A.2250.PLN.N>)**\\
Ce que rapporte l’épargne sur un compte bancaire.\\
[Conditions: libre avec la source citée, chiffres inchangés](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Autorité polonaise de surveillance financière, recommandation S](<https://www.knf.gov.pl/>)**\\
Règles d’apport, de mensualité par rapport au salaire et de durée.\\
[Conditions: réutilisé avec attribution, aucune licence indiquée](https://www.knf.gov.pl/)

**[Ministère des Finances de Pologne, taxe sur les actes de droit civil](<https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/>)**\\
Impôt à l’achat d’un appartement ancien.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/)

**Suède**

**[Office suédois de la statistique, prix de vente des appartements en coopérative](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BO__BO0501__BO0501C/FastprisBRFRegionAr/>)**\\
Prix des appartements dans les villes. Source: Statistics Sweden.\\
[Conditions: CC0, libre réutilisation](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Loi suédoise sur l’impôt sur le revenu, 2026](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/>)**\\
Salaire après impôt.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/)

**[Banque centrale européenne, taux des dépôts à terme des ménages, Suède](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.SE.B.L22.F.R.A.2250.SEK.N>)**\\
Ce que rapporte l’épargne sur un compte bancaire.\\
[Conditions: libre avec la source citée, chiffres inchangés](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Assurance Suède et Agence suédoise des retraites, norme pour les prévisions de retraite](<https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/>)**\\
Ce que peut rapporter un fonds en actions.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/)

**[Loi 2026:226 sur la limitation des prêts immobiliers](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/>)**\\
Règles de prêt par rapport au prix et de remboursement.\\
[Conditions: texte légal officiel, libre réutilisation](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/)

**[Autorité suédoise de cartographie, du cadastre et de l’enregistrement foncier (Lantmäteriet), droit de timbre](<https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/>)**\\
Cité dans les notes : les appartements en coopérative n’en paient pas.\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/)

**Pour plusieurs de ces pays**

**[Autorité européenne des marchés financiers, coûts et performances des produits d’investissement de détail, 2025](<https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf>)**\\
Un rendement passé sur 10 ans des fonds en actions, après frais (Espagne, Portugal, Autriche, Pologne).\\
[Conditions: pas de licence ouverte ; chiffre cité avec sa source et un lien](https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf)

</details>

<details>
<summary><strong>Lieux</strong></summary>

**[GeoNames](<https://www.geonames.org/>)**\
Coordonnées des villes, limitées à celles qu’utilise le site.\
[Conditions : CC BY 4.0](https://www.geonames.org/about.html)

</details>

<details>
<summary><strong>Autres documents cités</strong></summary>

Chaque affirmation sur ce que compte le chiffre des prix d’un pays a son lien et sa phrase citée dans les
fichiers de données du projet : documents de méthode et pages des offices ci-dessus, et de la CEE-ONU. Les règles de prêt, de frais et de taxes de
l’outil logement ont une citation écrite, dont le droit allemand, les lois fiscales des cantons suisses, les exigences hypothécaires de
l’Association suisse des banquiers et les limites de la banque centrale indienne. Ces textes restent à leurs auteurs ; leurs
conditions n’ont pas été vérifiées une par une.

</details>

## Design, typographie et logiciels

<details>
<summary><strong>Recherches et conseils</strong></summary>

Les définitions suivent les notes de comparabilité de la documentation du projet, qui s’appuient sur les définitions du travail de l’OIT,
les classifications CITP-08 des professions et CITE de l’éducation, et les catégories de prix COICOP.

La mise en page s’inspire des travaux ci-dessous.

### Des graphiques clairs

- [Franconeri, Padilla, Shah, Zacks et Hullman, The Science of Visual Data Communication (2021)](https://par.nsf.gov/servlets/purl/10350294)
- [Ajani et ses collègues, sur les graphiques ciblés et épurés](https://par.nsf.gov/servlets/purl/10350268)
- [Borkin et ses collègues, Beyond Memorability (2016)](https://vcg.seas.harvard.edu/publications/20150101-beyond-memorability-visualization-recognition-and-recall/paper)
- [Kong et ses collègues, sur les titres de graphiques et la mémoire (2019)](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1145/3290605.3300576?fields=title,abstract)

### Mots, décor, récit et mouvement

- [Stokes et ses collègues, sur le texte dans les courbes (2022)](https://arxiv.org/html/2208.01780v3)
- [Bateman et ses collègues, sur les ornements des graphiques (2010)](https://sites.stat.columbia.edu/gelman/communication/Bateman2010.pdf)
- [Segel et Heer, Narrative Visualization (2010)](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf)
- [Tversky et ses collègues, sur l’animation (2002)](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf)

### Comment on lit une page

- [Nielsen Norman Group, à quel point les gens lisent peu](https://www.nngroup.com/articles/how-little-do-users-read/)
- [Nielsen Norman Group, défilement et attention](https://www.nngroup.com/articles/scrolling-and-attention/)
- [Datawrapper, le texte dans les visualisations de données](https://www.datawrapper.de/blog/text-in-data-visualizations/)

### Exemples de graphiques publiés

- [Financial Times, Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md)
- [Pew Research Center, graphiques publiés](https://www.pewresearch.org/short-reads/2026/08/19/after-a-long-fade-is-teen-summer-employment-in-the-us-rebounding/)
- [Our World in Data, graphiques publiés](https://ourworldindata.org/grapher/unemployment-rate-for-young-people)

</details>

<details>
<summary><strong>Police de caractères</strong></summary>

Réduite aux caractères latins et devanagari utilisés par le site et servie par le site lui-même.

[Instrument Sans](https://github.com/Instrument/instrument-sans), Copyright 2022 The Instrument Sans Project Authors.

[Noto Sans Devanagari](https://github.com/notofonts/devanagari), Copyright 2022 The Noto Project Authors.

[SIL Open Font License 1.1](/fonts/OFL.txt)

</details>

<details>
<summary><strong>Logiciels libres</strong></summary>

Chacun garde sa propre licence.

**Site web :** Astro, React, Tailwind CSS, Zod, clsx et tailwind-merge (MIT).

**Traitement des données :** Python ; Pydantic (MIT), pypdf et xlrd (BSD), certifi (MPL 2.0).

**Construction et tests :** TypeScript et Playwright (Apache 2.0) ; Vitest, pytest, Ruff et Astro check (MIT) ;
Wrangler (MIT ou Apache 2.0).

</details>
`,
  licences: { code: "Licence complète du code", content: "Licence complète des textes, graphiques et données compilées" },

  data: {
    "Gross monthly earnings of all employees, full-time, part-time and marginal, including special payments (nominal wage index).":
      "Gains mensuels bruts de tous les salariés, à plein temps, à temps partiel et mini-emplois, primes comprises (indice des salaires nominaux).",
    "All-worker pay, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100. The office links the old and new survey over 2022 and says the break cannot be fully removed.":
      "Salaire de tous les travailleurs et non des 25-34 ans : la série de l’OIT s’arrête en 2022. Ramené à 2019 = 100. L’office raccorde l’ancienne et la nouvelle enquête sur 2022 et indique que la rupture ne peut pas être totalement supprimée.",
    "Rebased so that 2019 = 100. October 2025 was never collected, so 2026 is January to the newest quarter against the same months of 2019. 2025 is the bureau's own annual average.":
      "Ramené à 2019 = 100. Octobre 2025 n’a jamais été relevé : 2026 va donc de janvier au dernier trimestre, comparé aux mêmes mois de 2019. 2025 est la moyenne annuelle du bureau lui-même.",
    "Pay after prices, all ages":
      "Salaire après les prix, tous âges",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff. The 2026 figure is provisional.":
      "22-29 ans, d’après les statistiques nationales. Ramené à 2019 = 100. 2021 : nouvelle classification des métiers (SOC 2020) dans la pondération ; l’ONS a publié 2021 avec l’ancienne et la nouvelle. 2020 et 2021 comptent les salariés au chômage partiel. Le chiffre de 2026 est provisoire.",
    "Eurostat labour cost index, wages and salaries per hour worked, gross, all ages, industry, construction and services (NACE B to S), public sector included in most of them.":
      "Indice du coût de la main-d’œuvre d’Eurostat, salaires par heure travaillée, bruts, tous âges, industrie, construction et services (NACE B à S), secteur public compris dans la plupart.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      "Salaire horaire de tous les travailleurs et non des 25-34 ans : l’enquête a changé en 2021 et 2024. Ramené à 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      "Salaire horaire de tous les travailleurs et non des 25-34 ans : la série de l’OIT s’arrête en 2020. Ramené à 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.":
      "Salaire horaire de tous les travailleurs et non des 25-34 ans : les chiffres de l’OIT pour les 25-34 ans viennent d’une enquête annuelle sur les revenus (EU-SILC), en partie en euros. Ramené à 2019 = 100.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      "Salaire horaire de tous les travailleurs et non des 25-34 ans : l’enquête a changé en 2021. Ramené à 2019 = 100.",
    "National consumer price index. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent).":
      "Indice national des prix à la consommation. Le CPI-U compte le logement des propriétaires comme un loyer fictif (loyer équivalent).",
    "Rebased so that 2019 = 100. October 2025 was not collected; 2025 is the bureau's own annual average.":
      "Ramené à 2019 = 100. Octobre 2025 n’a pas été relevé ; 2025 est la moyenne annuelle du bureau lui-même.",
    "National consumer price index. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      "Indice national des prix à la consommation. L’indice canadien compte directement les coûts des propriétaires : intérêts hypothécaires, coût de remplacement et taxe foncière ; les hausses de taux de 2022-2023 l’ont donc fait monter.",
    "National consumer price index. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      "Indice national des prix à la consommation. L’indice chinois donne peu de poids au logement ; le logement des propriétaires y entre comme un loyer fictif.",
    "National consumer price index. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice national des prix à la consommation. L’indice national allemand (VPI) compte le logement des propriétaires comme un loyer équivalent ; l’indice européen (IPCH) non.",
    "National consumer price index. Japan's CPI includes an imputed rent for owner-occupied homes.":
      "Indice national des prix à la consommation. L’indice japonais inclut un loyer fictif pour les propriétaires occupants.",
    "National consumer price index. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      "Indice national des prix à la consommation. L’indice indien ne suit le logement (loyers) qu’en ville ; le logement rural n’est pas suivi.",
    "Rebased so that 2019 = 100. The years before 2025 are MOSPI's own linked back series.":
      "Ramené à 2019 = 100. Les années avant 2025 sont la série raccordée par MOSPI lui-même.",
    "National consumer price index. For the UK the index is CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      "Indice national des prix à la consommation. Pour le Royaume-Uni, la Banque mondiale reprend le CPIH, qui compte le logement des propriétaires comme un loyer fictif ; les médias citent le CPI, qui l’exclut (3,4 % contre 3,9 % pour 2025).",
    "National consumer price index. French CPI leaves out owner-occupied housing.":
      "Indice national des prix à la consommation. L’indice français exclut le logement des propriétaires occupants.",
    "National consumer price index. Italian CPI leaves out owner-occupied housing.":
      "Indice national des prix à la consommation. L’indice italien exclut le logement des propriétaires occupants.",
    "National consumer price index. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      "Indice national des prix à la consommation. L’IPCA couvre les familles urbaines de 16 zones gagnant de 1 à 40 salaires minimums ; loyer seulement, pas de coûts des propriétaires.",
    "National consumer price index. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      "Indice national des prix à la consommation. L’indice suisse compte le logement des propriétaires comme un loyer équivalent : les loyers pèsent donc lourd. Les primes d’assurance maladie obligatoire, en forte hausse, n’y sont pas.",
    "National consumer price index. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Indice national des prix à la consommation. L’indice irlandais compte le coût des propriétaires par les intérêts du prêt : les hausses de taux de 2022-2023 l’ont donc fait monter ; l’indice européen IPCH les exclut.",
    "National consumer price index. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Indice national des prix à la consommation. L’indice national autrichien compte une partie des coûts des propriétaires occupants, mais pas l’achat d’un logement.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Austria's own 12-month change on the same month of 2025.":
      "Ramené à 2019 = 100. Les mois de 2026 suivent la variation sur 12 mois de Statistics Austria sur le même mois de 2025.",
    "National consumer price index. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice national des prix à la consommation. L’indice néerlandais compte les logements occupés par leur propriétaire comme un loyer équivalent ; l’IPCH européen, non.",
    "National consumer price index. Spanish CPI leaves out owner-occupied housing.":
      "Indice national des prix à la consommation. L’indice espagnol exclut le logement occupé par son propriétaire.",
    "National consumer price index. Portuguese CPI leaves out owner-occupied housing.":
      "Indice national des prix à la consommation. L’indice portugais exclut le logement occupé par son propriétaire.",
    "National consumer price index. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Indice national des prix à la consommation. L’indice suédois compte directement les coûts des propriétaires, dont les intérêts du prêt et l’usure du logement : les hausses de taux de 2022-2023 l’ont donc fait monter.",
    "National consumer price index. Polish CPI leaves out owner-occupied housing.":
      "Indice national des prix à la consommation. L’indice polonais exclut le logement occupé par son propriétaire.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Poland's own 12-month change on the same month of 2025.":
      "Ramené à 2019 = 100. Les mois de 2026 suivent la variation sur 12 mois de l’office polonais sur le même mois de 2025.",
    "BIS selected residential property prices, nominal, quarterly; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : logements anciens, par logement, corrigés des variations saisonnières (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, quarterly; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : Residential Property Price Index jusqu’en 2021, MLS Home Price Index à partir de 2022.",
    "BIS selected residential property prices, nominal, quarterly; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; 70 villes : logements anciens dans 70 grandes et moyennes villes (BRI, d’après les indices par ville du bureau chinois).",
    "BIS selected residential property prices, nominal, quarterly; national: Destatis House Price Index, all dwellings.":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : indice Destatis des prix des logements, tous logements.",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (MLIT).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous logements, à qualité constante (MLIT).",
    "BIS selected residential property prices, nominal, quarterly; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; 10 villes, puis 18 : logements neufs et anciens dans 10 villes jusqu’au 1er trimestre 2022, 18 villes à partir du 2e trimestre 2022 (RBI).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, per dwelling (ONS).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous logements, par logement (ONS).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (INSEE).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous logements, à qualité constante (Insee).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous logements, à qualité constante (Banque d’Italie, Istat).",
    "BIS selected residential property prices, nominal, quarterly; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; agglomérations : logements neufs et anciens dans les agglomérations (Banque centrale du Brésil).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous logements, à qualité constante, achetés avec un prêt (office fédéral de la statistique).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous les logements, à qualité constante (Office irlandais des statistiques, CSO).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Central Bank of Austria).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous les logements (Banque centrale d’Autriche).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous les logements, à qualité constante (Office néerlandais des statistiques, CBS ; NVM).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous les logements, à qualité constante (Eurostat d’après l’INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, based on sales (INE).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous les logements, d’après les ventes (INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Statistics Sweden).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : tous les logements (Office suédois des statistiques, SCB).",
    "BIS selected residential property prices, nominal, quarterly; national: new and existing flats only (Statistics Poland).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, trimestriels ; national : seulement les appartements neufs et anciens (Office polonais des statistiques, GUS).",
    "BLS CPI-U rent of primary residence, monthly.":
      "Loyer de la résidence principale, BLS CPI-U, mensuel.",
    "Statistics Canada CPI rent, monthly.":
      "Indice des loyers de Statistique Canada, mensuel.",
    "OECD CPI CP041 actual rentals for housing, national index, monthly.":
      "IPC de l’OCDE CP041, loyers effectifs des logements, indice national, mensuel.",
    "Statistics Bureau CPI national rent (家賃), monthly.":
      "Loyer national (家賃) de l’indice des prix du Bureau des statistiques, mensuel.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals. The 2012 base ends in December 2025 and is not chained to the 2024 base.":
      "Ramené à 2019 = 100. Groupe logement, et non les loyers effectifs (COICOP 04.1). La base 2012 s’arrête en décembre 2025 et n’est pas raccordée à la base 2024.",
    "ONS CPI 04.1 actual rentals for housing, monthly.":
      "IPC de l’ONS 04.1, loyers effectifs des logements, mensuel.",
    "Eurostat harmonised CPI CP041 actual rentals for housing, monthly.":
      "IPC harmonisé d’Eurostat CP041, loyers effectifs des logements, mensuel.",
    "IBGE IPCA residential rent, monthly changes chained to an index.":
      "Loyers d’habitation de l’IPCA de l’IBGE, variations mensuelles chaînées en indice.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest.":
      "Ramené à 2019 = 100. La série de l’OCDE n’est pas utilisée pour l’Irlande : elle contient aussi les intérêts de prêt.",
    "Rebased so that 2019 = 100. The national rent series the OECD carries stops at December 2025.":
      "Ramené à 2019 = 100. La série nationale des loyers de l’OCDE s’arrête en décembre 2025.",
    "Yearly pay per full-time job":
      "Salaire annuel par emploi à plein temps",
    "OECD average annual wage: national-accounts wage bill per full-time-equivalent employee, gross, mean, all ages and sectors. Part-time work is counted as a share of a full-time job, so a shift to part-time does not lower it.":
      "Salaire annuel moyen de l’OCDE : masse salariale des comptes nationaux par salarié en équivalent temps plein, brut, moyenne, tous âges et secteurs. Un temps partiel compte comme une fraction de temps plein : passer à temps partiel ne fait donc pas baisser ce chiffre.",
    "All-worker fallback, not 25-34: the survey changed in 2020, 2025. Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : l’enquête a changé en 2020 et 2025. Recalé sur 2019 = 100.",
    "Labour Force Survey: usual gross pay of employees, mean, full- and part-time, monthly as derived by the ILO.":
      "Enquête sur la population active : salaire brut habituel des salariés, moyenne, temps plein et partiel, mensualisé par l’OIT.",
    "Ages 25-34 from ILOSTAT. Rebased so that 2019 = 100.":
      "25-34 ans, d’après ILOSTAT. Recalé sur 2019 = 100.",
    "NBS average yearly wage of employed persons in urban NON-PRIVATE units (state, collective, joint-stock and foreign-invested units with 5 or more staff), gross, mean, all ages. Private firms, the self-employed and rural work are left out.":
      "Salaire annuel moyen (bureau national des statistiques de Chine) des personnes employées dans les structures urbaines NON PRIVÉES (publiques, collectives, par actions et à capitaux étrangers d’au moins 5 salariés), brut, moyenne, tous âges. Les entreprises privées, les indépendants et le travail rural sont exclus.",
    "All-worker fallback, not 25-34: no 25-34 pay series is published. 2020 and 2022 are read from the next year's release (figure minus its increase). Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : aucune série de salaire des 25-34 ans n’est publiée. 2020 et 2022 sont lus dans la publication de l’année suivante (chiffre moins sa hausse). Recalé sur 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : la série de l’OIT s’arrête en 2022. Recalé sur 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO publishes no 25-34 earnings series. Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : l’OIT ne publie pas de série de revenus des 25-34 ans. Recalé sur 2019 = 100.",
    "Periodic Labour Force Survey: earnings of employees (regular salaried and casual), mean. The self-employed, about half of Indian workers, are not in it.":
      "Enquête périodique sur la population active : revenus des salariés (réguliers et occasionnels), moyenne. Les indépendants, environ la moitié des travailleurs indiens, n’y sont pas.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100.":
      "25-34 ans, d’après ILOSTAT, gardés bien que l’enquête ait changé en 2025 : il n’y a pas de série tous travailleurs de rechange. Recalé sur 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series has no 2019 figure. Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : la série de l’OIT n’a pas de chiffre pour 2019. Recalé sur 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : l’enquête a changé en 2021 et 2024. Recalé sur 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : la série de l’OIT s’arrête en 2020. Recalé sur 2019 = 100.",
    "Continuous PNAD: usual gross pay of employees from the main job, mean, full- and part-time.":
      "PNAD Contínua : salaire brut habituel des salariés pour l’emploi principal, moyenne, temps plein et partiel.",
    "All-worker fallback, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.": "Faute de mieux, tous les travailleurs et non les 25-34 ans\u202f: les chiffres de l’OIT pour les 25-34 ans viennent d’une enquête annuelle sur les revenus (EU-SILC), en partie en euros. Recalé sur 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      "Faute de mieux, tous les travailleurs et non les 25-34 ans : l’enquête a changé en 2021. Recalé sur 2019 = 100.",
    "World Bank consumer price index, annual average. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent). The World Bank series ends in 2024; 2025 is carried forward with BLS CPI-U, the same index.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. Le CPI-U compte le logement des propriétaires comme un loyer fictif (loyer équivalent). La série de la Banque mondiale s’arrête en 2024 ; 2025 est prolongé avec le CPI-U du BLS, le même indice.",
    "Rebased so that 2019 = 100. 2025 carried forward with BLS CPI-U (the World Bank series ends earlier).":
      "Recalé sur 2019 = 100. 2025 prolongé avec le CPI-U du BLS (la série de la Banque mondiale s’arrête avant).",
    "World Bank consumer price index, annual average. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice canadien compte directement les coûts des propriétaires : intérêts hypothécaires, coût de remplacement et taxe foncière ; les hausses de taux de 2022-2023 l’ont donc fait monter.",
    "Rebased so that 2019 = 100.": "Recalé sur 2019 = 100.",
    "World Bank consumer price index, annual average. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice chinois donne peu de poids au logement ; le logement des propriétaires y entre comme un loyer fictif.",
    "World Bank consumer price index, annual average. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice national allemand (VPI) compte le logement des propriétaires comme un loyer équivalent ; l’indice européen (IPCH) non.",
    "World Bank consumer price index, annual average. Japan's CPI includes an imputed rent for owner-occupied homes.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice japonais inclut un loyer fictif pour les propriétaires occupants.",
    "World Bank consumer price index, annual average. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice indien ne suit le logement (loyers) qu’en ville ; le logement rural n’est pas suivi.",
    "World Bank consumer price index, annual average. For the UK the World Bank carries CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. Pour le Royaume-Uni, la Banque mondiale reprend le CPIH, qui compte le logement des propriétaires comme un loyer fictif ; les médias citent le CPI, qui l’exclut (3,4 % contre 3,9 % pour 2025).",
    "World Bank consumer price index, annual average. French CPI leaves out owner-occupied housing.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice français exclut le logement des propriétaires occupants.",
    "World Bank consumer price index, annual average. Italian CPI leaves out owner-occupied housing.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice italien exclut le logement des propriétaires occupants.",
    "World Bank consumer price index, annual average. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’IPCA couvre les familles urbaines de 16 zones gagnant de 1 à 40 salaires minimums ; loyer seulement, pas de coûts des propriétaires.",
    "World Bank consumer price index, annual average. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice suisse compte le logement des propriétaires comme un loyer équivalent : les loyers pèsent donc lourd. Les primes d’assurance maladie obligatoire, en forte hausse, n’y sont pas.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : logements anciens, par logement, corrigés des variations saisonnières (Federal Reserve, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : Residential Property Price Index jusqu’en 2021, MLS Home Price Index à partir de 2022.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; 70 villes : logements anciens dans 70 grandes et moyennes villes (BRI, d’après les indices par ville du bureau chinois).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Destatis House Price Index, all dwellings.":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : indice Destatis des prix des logements, tous logements.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (MLIT).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : tous logements, à qualité constante (MLIT).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; 10 villes, puis 18 : logements neufs et anciens dans 10 villes jusqu’au 1er trimestre 2022, 18 villes à partir du 2e trimestre 2022 (RBI).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, per dwelling (ONS).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : tous logements, par logement (ONS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (INSEE).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : tous logements, à qualité constante (Insee).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : tous logements, à qualité constante (Banque d’Italie, Istat).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; agglomérations : logements neufs et anciens dans les agglomérations (Banque centrale du Brésil).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      "Prix de l’immobilier résidentiel (sélection de la BRI), nominaux, moyenne annuelle de quatre trimestres ; national : tous logements, à qualité constante, achetés avec un prêt (office fédéral de la statistique).",
    "BLS CPI-U rent of primary residence, annual average.": "Loyer de la résidence principale (CPI-U du BLS), moyenne annuelle.",
    "Statistics Canada CPI rent, annual mean of the monthly index.": "Loyer dans l’indice des prix de Statistique Canada, moyenne annuelle de l’indice mensuel.",
    "OECD CPI CP041 actual rentals for housing, annual index.": "Loyers réels d’habitation (OCDE, poste CP041 de l’indice des prix), indice annuel.",
    "Statistics Bureau CPI national rent (家賃), annual mean.": "Loyer national (家賃) dans l’indice des prix du bureau des statistiques, moyenne annuelle.",
    "2015-base and 2020-base files spliced on 2020, then rebased so that 2019 = 100.": "Séries en base 2015 et base 2020 raccordées sur 2020, puis recalées sur 2019 = 100.",
    "MOSPI CPI Housing group, Urban, All India. Rural Housing is unpublished.": "Groupe logement de l’indice des prix (MOSPI), zones urbaines, toute l’Inde. Le logement rural n’est pas publié.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals.": "Recalé sur 2019 = 100. Logement, et non les loyers réels (poste COICOP 04.1).",
    "ONS CPI 04.1 actual rentals for housing, annual index.": "Loyers réels d’habitation (ONS, poste 04.1 de l’indice des prix), indice annuel.",
    "IBGE IPCA residential rent, monthly changes chained to an index, then annual mean.": "Loyer résidentiel de l’IPCA (IBGE), variations mensuelles enchaînées en indice, puis moyenne annuelle.",
    "Monthly changes chained from January 2019, then rebased so that 2019 = 100.": "Variations mensuelles enchaînées depuis janvier 2019, puis recalées sur 2019 = 100.",
    "Notary and land registry fees under the GNotKG fee law, about 1.5-2% of the price":
      "Frais de notaire et de cadastre selon la loi GNotKG, environ 1,5 à 2 % du prix",
    "Agent fee: by law (BGB sections 656c-656d) a buyer of a flat or house pays at most half; usually 3.57% of the price, VAT included, lower in some states (about 2.98% in Bremen and Hesse)":
      "Frais d’agence : par la loi (BGB, articles 656c-656d), l’acheteur d’un appartement ou d’une maison en paie au plus la moitié ; en général 3,57 % du prix, TVA comprise, moins dans certains Länder (environ 2,98 % à Brême et en Hesse)",
    "Grunderwerbsteuer rate set by each state (Grunderwerbsteuergesetz section 11 and state laws)":
      "Taux de la taxe d’achat (Grunderwerbsteuer) fixé par chaque Land (article 11 de la Grunderwerbsteuergesetz et lois des Länder)",
    "Typical German initial repayment (Tilgung): 2% of the loan a year, on top of interest":
      "Remboursement initial habituel en Allemagne (Tilgung) : 2 % du prêt par an, en plus des intérêts",
    "Our assumption: fixed for 10 years. The rate shown is for loans fixed for over 10 years; the borrower may leave after 10 years (BGB section 489)":
      "Notre hypothèse\u202f: taux fixe pendant 10 ans. Le taux affiché vaut pour des prêts à taux fixe sur plus de 10 ans\u202f; l’emprunteur peut en sortir après 10 ans (BGB, article 489)",
    "Assumption: the seller pays the same agent fee as the buyer": "Hypothèse : le vendeur paie les mêmes frais d’agence que l’acheteur",
    "Bank of England and FCA, policy statement PS19/26, October 2026: a loan of 4.5 times yearly pay before tax or more counts as high, and such loans should stay within 15% of new lending. Some lenders go higher for some buyers":
      "Banque d’Angleterre et FCA, déclaration PS19/26, octobre 2026 : un prêt de 4,5 fois le salaire annuel brut ou plus est jugé élevé, et ces prêts doivent rester sous 15 % des nouveaux crédits. Certains prêteurs vont plus haut pour certains acheteurs",
    "A 10% deposit. English Housing Survey 2025-26: 63% of first-time buyers put down less than 20%. 5% is possible at a higher rate":
      "Un apport de 10 %. English Housing Survey 2025-26 : 63 % des primo-accédants apportent moins de 20 %. 5 % est possible avec un taux plus élevé",
    "A 30-year loan. English Housing Survey 2025-26: 62% of first-time buyers with a mortgage took 30 years or more":
      "Un prêt de 30 ans. English Housing Survey 2025-26 : 62 % des primo-accédants avec un prêt ont choisi 30 ans ou plus",
    "The Bank of England rate shown is for loans fixed for 5 years": "Le taux de la Banque d’Angleterre affiché vaut pour des prêts à taux fixe sur 5 ans",
    "Assumption: agent and legal fees of about 2% of the price when selling": "Hypothèse : frais d’agence et juridiques d’environ 2 % du prix à la revente",
    "The rate of the 30-year fixed mortgage never changes": "Le taux du prêt fixe sur 30 ans ne change jamais",
    "US consumer regulator CFPB: consider keeping the mortgage at 28 to 35% of pay before tax":
      "Le régulateur américain CFPB : envisager de garder le prêt entre 28 et 35 % du salaire brut",
    "The rate shown is for a mortgage fixed for 10 years": "Le taux affiché vaut pour un prêt à taux fixe sur 10 ans",
    "Typical Swiss bank expectation: own funds of 20% of the price, as banks lend up to 80%":
      "Attente habituelle des banques suisses : un apport de 20 % du prix, car elles prêtent jusqu’à 80 %",
    "Swiss Bankers Association minimum requirements for mortgages, recognised by the regulator FINMA: at least 10% own funds, measured on the value the bank accepts for the home; money from the workplace pension does not count towards it":
      "Exigences minimales de l’Association suisse des banquiers pour les prêts hypothécaires, reconnues par le régulateur FINMA : au moins 10 % de fonds propres, sur la valeur que la banque retient pour le logement ; l’argent de la caisse de pension ne compte pas",
    "Swiss Bankers Association minimum requirements: the loan must fall to two thirds of the value the bank accepts for the home":
      "Exigences minimales de l’Association suisse des banquiers : le prêt doit descendre aux deux tiers de la valeur que la banque retient pour le logement",
    "Swiss Bankers Association minimum requirements: two thirds must be reached within 15 years":
      "Exigences minimales de l’Association suisse des banquiers : les deux tiers doivent être atteints en 15 ans",
    "Typical notary and land registry fees, about 0.2% (Zurich) to 0.7% of the price; set by each canton":
      "Frais habituels de notaire et de registre foncier, environ 0,2 % (Zurich) à 0,7 % du prix ; fixés par chaque canton",
    "Canton of Zurich: no property transfer tax since 2005": "Canton de Zurich : pas de droits de mutation depuis 2005",
    "Canton of Geneva registration duty (LDE art. 33): 3%; a rebate for lower-priced main homes (Casatax) is not counted":
      "Droits d’enregistrement du canton de Genève (LDE art. 33) : 3 % ; la réduction pour les résidences principales moins chères (Casatax) n’est pas comptée",
    "Typical Swiss agent fee paid by the seller, 2-3% of the price": "Frais d’agence habituels en Suisse, payés par le vendeur, 2 à 3 % du prix",
    "Most Indian home loans have a floating rate, which can change at any time": "La plupart des prêts immobiliers indiens sont à taux variable, qui peut changer à tout moment",
    "Reserve Bank of India loan-to-value cap: up to 90% of the price for loans up to Rs 30 lakh": "Plafond de la banque centrale indienne : jusqu’à 90 % du prix pour les prêts jusqu’à 3 millions de roupies (30 lakh)",
    "Reserve Bank of India loan-to-value cap: up to 80% for loans of Rs 30-75 lakh": "Plafond de la banque centrale indienne : jusqu’à 80 % pour les prêts de 3 à 7,5 millions de roupies (30 à 75 lakh)",
    "Reserve Bank of India loan-to-value cap: up to 75% for loans above Rs 75 lakh": "Plafond de la banque centrale indienne : jusqu’à 75 % pour les prêts de plus de 7,5 millions de roupies (75 lakh)",
    "Income tax, new regime, tax year 2025-26: standard deduction for employees, taken off yearly pay before the bands":
      "Impôt sur le revenu, nouveau régime, année fiscale 2025-26 : abattement forfaitaire des salariés, retiré du salaire annuel avant le barème",
    "Income tax, new regime, tax year 2025-26: no tax up to Rs 12 lakh of taxable income; just above it, never more tax than the income over the limit":
      "Impôt sur le revenu, nouveau régime, année fiscale 2025-26 : aucun impôt jusqu’à 1,2 million de roupies (12 lakh) de revenu imposable ; juste au-dessus, jamais plus d’impôt que le revenu dépassant la limite",
    "Health and education cess: 4% on top of the income tax": "Contribution santé et éducation : 4 % en plus de l’impôt sur le revenu",
    "Assumption: agent fee of 2% when selling; no official figure found": "Hypothèse : frais d’agence de 2 % à la revente ; aucun chiffre officiel trouvé",
    "new housing loan, rate fixed over 10 years": "nouveau prêt immobilier, taux fixe sur plus de 10 ans",
    "loan of up to 75% of the price, rate fixed for 5 years": "prêt jusqu’à 75 % du prix, taux fixe sur 5 ans",
    "mortgage with the rate fixed for 10 years": "prêt hypothécaire à taux fixe sur 10 ans",
    "new housing loan, average across commercial banks": "nouveau prêt immobilier, moyenne des banques commerciales",
    "average full-time job in the whole country": "emploi moyen à temps plein dans tout le pays",
    "average salaried job in a city of over a million": "emploi salarié moyen dans une ville de plus d’un million d’habitants",
    "Current Population Survey: median usual weekly pay of full-time wage and salary workers aged 25 to 34, gross.": "Enquête sur la population : salaire hebdomadaire habituel médian des salariés à temps plein de 25 à 34 ans, brut.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100.": "Âges 25–34 issus de la statistique nationale. Base 2019 = 100.",
    "Basic Survey on Wage Structure: mean pay of full-time employees aged 25 to 34 at private firms of 10 or more, June pay times 12 plus bonuses.": "Enquête de base sur les salaires : salaire moyen des salariés à temps plein de 25 à 34 ans dans les entreprises privées d’au moins 10 personnes, paie de juin fois 12 plus primes.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the ministry re-worked 2019 on it (all-age scheduled pay 306.0 thousand yen against 307.7 first published). The 2019 figure here is the first published one.": "Âges 25–34 issus de la statistique nationale. Base 2019 = 100. 2020 : nouvelle méthode d’estimation ; le ministère a recalculé 2019 avec elle (salaire fixe tous âges : 306,0 milliers de yens contre 307,7 publiés d’abord). Le chiffre de 2019 retenu ici est le premier publié.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the 2019 figure here is the ministry's own re-working of 2019 on it.": "Âges 25–34 issus de la statistique nationale. Base 2019 = 100. 2020 : nouvelle méthode d’estimation ; le chiffre de 2019 est le recalcul du ministère avec elle.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2023: new table: the survey's upper age limit rose from 66 to 68, which does not touch ages 25 to 34.": "Âges 25–34 issus de la statistique nationale. Base 2019 = 100. 2023 : nouveau tableau : l’âge maximal de l’enquête est passé de 66 à 68 ans, sans effet sur les 25 à 34 ans.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100. It ends before 2025, when the survey changed with no link to the old figures.": "Âges 25–34 d’ILOSTAT, conservés bien que l’enquête ait changé en 2025 : aucune série couvrant tous les salariés ne peut la remplacer. Base 2019 = 100. La série s’arrête avant 2025, l’enquête ayant changé sans raccord avec les anciens chiffres.",
    "Annual Survey of Hours and Earnings: median gross annual pay of full-time employees aged 22 to 29 in the same job for over a year.": "Enquête annuelle sur les heures et les salaires : salaire brut annuel médian des salariés à temps plein de 22 à 29 ans au même poste depuis plus d’un an.",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff.": "Âges 22–29 issus de la statistique nationale. Base 2019 = 100. 2021 : nouvelle classification des professions (SOC 2020) dans la pondération ; l’ONS a publié 2021 avec l’ancienne et la nouvelle. 2020 et 2021 incluent des salariés en chômage partiel.",
    "Salary structure statistics: mean monthly salary at full time of employees aged 25 to 34, all sectors.": "Statistique sur la structure des salaires : salaire mensuel moyen à temps plein des salariés de 25 à 34 ans, tous secteurs.",
    "full-time employees in social insurance, trainees left out, median gross monthly pay times 12": "salariés à temps plein soumis aux cotisations, apprentis exclus, salaire brut mensuel médian fois 12",
    "full-time employees aged 22 to 29, median gross annual pay (same job over a year)": "salariés à temps plein de 22 à 29 ans, salaire brut annuel médian (même poste depuis un an)",
    "new conventional home-purchase loans, all terms (average contract rate, quarterly)": "nouveaux prêts classiques à l’achat, toutes durées (taux moyen du contrat, trimestriel)",
    "full-time wage and salary workers aged 25 to 34, median usual weekly pay times 52": "salariés à temps plein de 25 à 34 ans, salaire hebdomadaire habituel médian fois 52",
    "employees aged up to 29, median gross monthly pay at full time, times 12": "salariés jusqu’à 29 ans, salaire brut mensuel médian à temps plein, fois 12",
    "Bureau of Labor Statistics": "Bureau américain des statistiques du travail",
    "Statistics Canada": "Statistique Canada",
    "National Bureau of Statistics": "Bureau national des statistiques",
    "Destatis": "Destatis",
    "Statistics Bureau": "Bureau des statistiques",
    "Statistics ministry (MoSPI)": "Ministère des statistiques (MoSPI)",
    "Office for National Statistics": "Office britannique des statistiques",
    "Insee": "Insee",
    "Istat": "Istat",
    "IBGE": "IBGE",
    "Federal Statistical Office": "Office fédéral de la statistique",
    "Rent": "Loyer",
    "What owners’ homes would rent for": "Ce que rapporteraient en loyer les logements des propriétaires",
    "Health insurance you buy": "L’assurance santé que tu achètes",
    "Buying a home": "L’achat d’un logement",
    "Home-loan interest": "Intérêts des prêts immobiliers",
    "Owners’ real costs, with loan interest": "Coûts réels des propriétaires, intérêts compris",
    "Health insurance": "Assurance santé",
    "A cost for owners’ homes": "Un coût pour le logement des propriétaires",
    "Private health insurance": "Assurance santé privée",
    "Public health insurance": "Assurance santé publique",
    "Rent, urban areas only": "Loyer, zones urbaines seulement",
    "What owners’ homes in urban areas would rent for": "Ce que rapporteraient en loyer les logements des propriétaires en zone urbaine",
    "Housing in villages": "Logement dans les villages",
    "Rural areas": "Zones rurales",
    "People who live alone": "Personnes qui vivent seules",
    "Council tax": "Taxe locale (council tax)",
    "National Insurance": "Cotisations National Insurance",
    "Top-up health insurance": "Complémentaire santé",
    "Owners’ homes": "Logements des propriétaires",
    "Accident insurance": "Assurance accidents",
    "Private health plans": "Contrats de santé privés",
    "Yearly car tax": "Taxe annuelle sur les voitures",
    "Extra hospital insurance": "Assurance hospitalière complémentaire",
    "Compulsory health insurance": "Assurance santé obligatoire",
    "What you pay yourself is in. What your employer pays is not.": "Ce que tu paies toi-même est compté. Ce que paie ton employeur ne l’est pas.",
    "Eye and dental care are in. Insurance is not.": "Les soins des yeux et des dents sont comptés. L’assurance non.",
    "Private insurance is in. Public insurance is not.": "L’assurance privée est comptée. L’assurance publique non.",
    "What you pay into public insurance does not show.": "Tes cotisations à l’assurance publique n’apparaissent pas.",
    "A higher premium does not show.": "Une prime plus chère n’apparaît pas.",
    "Top-up insurance is in. Public insurance is not.": "La complémentaire est comptée. L’assurance publique non.",
    "Accident insurance is in. We found nothing on the rest.": "L’assurance accidents est comptée. On n’a rien trouvé sur le reste.",
    "Private health plans are in.": "Les contrats de santé privés sont comptés.",
    "Extra hospital insurance is in. The compulsory one is not.": "L’assurance hospitalière complémentaire est comptée. L’obligatoire non.",
    "Hourly pay in private firms": "Salaire horaire dans le privé",
    "Weekly pay, all ages": "Salaire hebdomadaire, tous âges",
    "Private firms": "Entreprises privées",
    "All employees, bonuses included": "Tous les salariés, primes comprises",
    "The labour ministry’s pay index": "L’indice des salaires du ministère du Travail",
    "Salaried men, 2017–18 to 2023–24": "Hommes salariés, 2017–18 à 2023–24",
    "Average weekly pay": "Salaire hebdomadaire moyen",
    "Take-home pay in private firms": "Salaire après impôt dans le privé",
    "Pay set in union contracts": "Salaires des conventions collectives",
    "Pay from all jobs": "Salaire de tous les emplois",
    "The same mix of jobs each year": "Mêmes emplois chaque année",
    "No prices were collected in October 2025: government shutdown.": "Aucun prix relevé en octobre 2025 : l’administration était à l’arrêt.",
    "It does not publish how much each item counts, says the IMF, so nobody outside can check.": "Selon le FMI, le poids de chaque poste n’est pas publié : personne à l’extérieur ne peut vérifier.",
    "Until February 2026 its shopping list dated from 2011–12.": "Jusqu’en février 2026, son panier datait de 2011–12.",
    "The news quotes a version without homeowners’ costs: 3.4% in 2025 alone.": "Les médias citent une version sans les coûts des propriétaires : 3,4 % sur la seule année 2025.",
    "Compulsory health insurance is left out.": "L’assurance santé obligatoire est exclue.",
    "World Bank consumer price index, annual average. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice irlandais compte le coût des propriétaires par les intérêts du prêt : les hausses de taux de 2022-2023 l’ont donc fait monter ; l’indice européen IPCH les exclut.",
    "World Bank consumer price index, annual average. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice national autrichien compte une partie des coûts des propriétaires occupants, mais pas l’achat d’un logement.",
    "World Bank consumer price index, annual average. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice néerlandais compte les logements occupés par leur propriétaire comme un loyer équivalent ; l’IPCH européen, non.",
    "World Bank consumer price index, annual average. Spanish CPI leaves out owner-occupied housing.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice espagnol exclut le logement occupé par son propriétaire.",
    "World Bank consumer price index, annual average. Portuguese CPI leaves out owner-occupied housing.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice portugais exclut le logement occupé par son propriétaire.",
    "World Bank consumer price index, annual average. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice suédois compte directement les coûts des propriétaires, dont les intérêts du prêt et l’usure du logement : les hausses de taux de 2022-2023 l’ont donc fait monter.",
    "World Bank consumer price index, annual average. Polish CPI leaves out owner-occupied housing.":
      "Indice des prix à la consommation de la Banque mondiale, moyenne annuelle. L’indice polonais exclut le logement occupé par son propriétaire.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, moyenne annuelle de quatre trimestres ; national : tous les logements, à qualité constante (Office irlandais des statistiques, CSO).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Central Bank of Austria).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, moyenne annuelle de quatre trimestres ; national : tous les logements (Banque centrale d’Autriche).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, moyenne annuelle de quatre trimestres ; national : tous les logements, à qualité constante (Office néerlandais des statistiques, CBS ; NVM).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, moyenne annuelle de quatre trimestres ; national : tous les logements, à qualité constante (Eurostat d’après l’INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, based on sales (INE).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, moyenne annuelle de quatre trimestres ; national : tous les logements, d’après les ventes (INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Statistics Sweden).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, moyenne annuelle de quatre trimestres ; national : tous les logements (Office suédois des statistiques, SCB).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: new and existing flats only (Statistics Poland).":
      "BRI, prix sélectionnés de l’immobilier résidentiel, nominaux, moyenne annuelle de quatre trimestres ; national : seulement les appartements neufs et anciens (Office polonais des statistiques, GUS).",
    "Eurostat HICP CP041 actual rentals for housing, annual index.":
      "Eurostat, IPCH CP041 loyers effectivement payés, indice annuel.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest (148.6 in 2025, against 133.6 for rents alone).":
      "Ramené à 2019 = 100. La série de l’OCDE n’est pas utilisée pour l’Irlande : elle contient aussi les intérêts de prêt (148,6 en 2025, contre 133,6 pour les seuls loyers).",
    "Our assumption: the loan payment at most 35% of take-home pay. No law sets a limit. Deutsche Bundesbank, Financial Stability Report 2025: new loans take 31% of income on average":
      "Notre hypothèse : la mensualité à 35 % du salaire après impôt au plus. Aucune loi ne fixe de limite. Deutsche Bundesbank, rapport de stabilité financière 2025 : les nouveaux prêts prennent en moyenne 31 % du revenu",
    "Our assumption: own funds of 20% of the price, plus all buying costs. Deutsche Bundesbank, Financial Stability Report 2025: buyers put in a little more than a fifth on average":
      "Notre hypothèse : un apport de 20 % du prix, plus tous les frais d’achat. Deutsche Bundesbank, rapport de stabilité financière 2025 : les acheteurs apportent en moyenne un peu plus d’un cinquième",
    "Our assumption: above 40% of take-home pay is too much. No law sets a limit; the regulator BaFin (notice 12/2026) counts 41% of new loans above 40% of income":
      "Notre hypothèse : au-dessus de 40 % du salaire après impôt, c’est trop. Aucune loi ne fixe de limite ; selon le superviseur BaFin (avis 12/2026), 41 % des nouveaux prêts dépassent 40 % du revenu",
    "new home loans to households, all fixation periods (annualised agreed rate)":
      "nouveaux prêts à l’habitat aux ménages, toutes durées de fixation (taux annuel convenu)",
    "average full-time wage, all ages":
      "salaire moyen à temps plein, tous âges",
    "Our assumption, used for every country that sets no such rule: the loan payment at most 35% of take-home pay":
      "Notre hypothèse pour tout pays sans règle propre : la mensualité du prêt au plus 35 % du salaire net",
    "Our assumption, used for every country that sets no such rule: above 40% of take-home pay is too much":
      "Notre hypothèse pour tout pays sans règle propre : au-delà de 40 % du salaire net, c’est trop",
    "Our assumption, used for every country that sets no such rule: own funds of 20% of the price, plus the buying costs":
      "Notre hypothèse pour tout pays sans règle propre : un apport de 20 % du prix, plus les frais d’achat",
    "Our assumption, used for every country that sets no such rule: a loan over 25 years, repaid in equal monthly amounts":
      "Notre hypothèse pour tout pays sans règle propre : un prêt sur 25 ans, remboursé en mensualités égales",
    "Our assumption, used for every country that sets no such rule: the rate stays the same for the first 5 years":
      "Notre hypothèse pour tout pays sans règle propre : le taux reste le même les 5 premières années",
    "Our assumption, used for every country that sets no such rule: taxes and fees when buying of about 5% of the price; the real figure depends on the region and the home":
      "Notre hypothèse pour tout pays sans règle propre : des taxes et frais d’achat d’environ 5 % du prix ; le vrai montant dépend de la région et du logement",
    "Assumption: agent and legal fees of about 3% of the price when selling":
      "Hypothèse : frais d’agence et juridiques d’environ 3 % du prix à la vente",
    "Assumption: prices and rents rise with the central bank's inflation goal (European Central Bank, Riksbank, Bank of Canada and Bank of Japan 2%, Narodowy Bank Polski 2.5%, Banco Central do Brasil 3%; China: the government's consumer price goal of about 2%)":
      "Hypothèse : prix et loyers montent avec l’objectif d’inflation de la banque centrale (Banque centrale européenne, Riksbank, Banque du Canada et Banque du Japon 2 %, Narodowy Bank Polski 2,5 %, Banco Central do Brasil 3 % ; Chine : l’objectif de prix du gouvernement, environ 2 %)",
    "new real-estate loans to households, market and regulated rates, without the inflation or reference-rate adjustment added to the balance":
      "nouveaux prêts immobiliers aux ménages, taux de marché et réglementés, sans l’ajustement à l’inflation ou au taux de référence ajouté à la dette",
    "people aged 25 to 39 with work, average usual monthly earnings from the main job, times 12":
      "personnes de 25 à 39 ans en emploi, revenu mensuel habituel moyen de l’emploi principal, fois 12",
    "new uninsured mortgage, rate fixed for 5 years or more":
      "nouveau prêt hypothécaire non assuré, taux fixe sur 5 ans ou plus",
    "new personal housing loans (weighted average, quarter's last month)":
      "nouveaux prêts immobiliers aux particuliers (moyenne pondérée, dernier mois du trimestre)",
    "average wage in urban non-private units (state and large firms in towns), all ages":
      "salaire moyen des unités urbaines non privées (État et grandes entreprises en ville), tous âges",
    "employees aged 25 to 34, part-time and part-year included, mean gross yearly earnings":
      "salariés de 25 à 34 ans, temps partiel et année incomplète compris, gain annuel brut moyen",
    "High Council for Financial Stability (HCSF), decision D-HCSF-2021-7, binding since January 2022: loan payments, insurance included, at most 35% of net income":
      "Haut Conseil de stabilité financière (HCSF), décision D-HCSF-2021-7, contraignante depuis janvier 2022 : mensualités, assurance comprise, au plus 35 % des revenus nets",
    "HCSF decision D-HCSF-2021-7: banks may go above 35% for only 20% of their new loans, mostly first homes; we count 35% as the limit":
      "Décision D-HCSF-2021-7 du HCSF : les banques ne peuvent dépasser 35 % que pour 20 % de leurs nouveaux prêts, surtout des résidences principales ; nous retenons 35 % comme limite",
    "Our assumption: French banks usually ask for about 10% of the price as own funds, enough to pay the notary fees":
      "Notre hypothèse : les banques françaises demandent en général un apport d’environ 10 % du prix, de quoi payer les frais de notaire",
    "HCSF decision D-HCSF-2021-7: at most 25 years (27 for a new home)":
      "Décision D-HCSF-2021-7 du HCSF : au plus 25 ans (27 pour un logement neuf)",
    "Most French home loans have a rate fixed for the whole loan (Banque de France)":
      "La plupart des prêts immobiliers français ont un taux fixe sur toute la durée (Banque de France)",
    "Notaires de France: buying an older home costs about 7% to 8% of the price in transfer taxes and notary fees (about 2% to 3% for a new home)":
      "Notaires de France : acheter un logement ancien coûte environ 7 % à 8 % du prix en droits de mutation et frais de notaire (environ 2 % à 3 % dans le neuf)",
    "Our assumption: an agent's fee of about 5% of the price when selling":
      "Notre hypothèse : des frais d’agence d’environ 5 % du prix à la vente",
    "Central Bank of Ireland mortgage measures: first-time buyers may borrow up to 90% of the price":
      "Mesures hypothécaires de la Banque centrale d’Irlande : un premier acheteur peut emprunter jusqu’à 90 % du prix",
    "Our assumption: a 30-year loan, common for first-time buyers in Ireland":
      "Notre hypothèse : un prêt sur 30 ans, courant pour un premier achat en Irlande",
    "Our assumption: the rate is fixed for 4 years":
      "Notre hypothèse : le taux est fixe pendant 4 ans",
    "Our assumption: legal, valuation and survey fees of about 1% of the price":
      "Notre hypothèse : frais juridiques, d’expertise et d’inspection d’environ 1 % du prix",
    "Our assumption: agent and legal fees of about 2% of the price when selling":
      "Notre hypothèse : frais d’agence et juridiques d’environ 2 % du prix à la vente",
    "Central Bank of Ireland mortgage measures (since January 2023): first-time buyers may borrow up to 4 times their yearly pay before tax; banks may go higher for some loans":
      "Mesures hypothécaires de la Banque centrale d’Irlande (depuis janvier 2023) : un premier acheteur peut emprunter jusqu’à 4 fois son salaire annuel brut ; les banques peuvent aller plus haut pour certains prêts",
    "Irish stamp duty on homes (Revenue): 1% up to €1 million":
      "Droit de timbre irlandais sur les logements (Revenue) : 1 % jusqu’à 1 million d’€",
    "full-time employees aged 25 to 34, private firms of 10 or more: mean June pay times 12 plus bonuses":
      "salariés à temps plein de 25 à 34 ans, entreprises privées de 10 salariés ou plus : salaire moyen de juin fois 12, primes comprises",
    "people aged 25 to 34 with a wage, part-time and part-year included, median yearly wage":
      "personnes de 25 à 34 ans salariées, temps partiel et année incomplète compris, salaire annuel médian",
    "Our assumption: the loan payment at most 35% of take-home pay. Dutch lenders follow tables set each year by the government (Nibud housing-cost ratios) by income and rate; they are not modelled here":
      "Notre hypothèse : la mensualité au plus 35 % du salaire net. Les banques néerlandaises suivent des tableaux fixés chaque année par le gouvernement selon le revenu et le taux (ratios de coût du logement du Nibud) ; ils ne sont pas reproduits ici",
    "Dutch mortgage rules (Tijdelijke regeling hypothecair krediet): a loan of up to 100% of the home's value; the buying costs come from savings":
      "Règles hypothécaires néerlandaises (Tijdelijke regeling hypothecair krediet) : un prêt jusqu’à 100 % de la valeur du logement ; les frais d’achat viennent de l’épargne",
    "Revenue Agency property market observatory and Italian Banking Association (Rapporto Immobiliare 2026): a home counts as affordable when the loan payment takes at most 30% of a household's disposable income. No law sets a limit":
      "Observatoire du marché immobilier de l’Agence des recettes italienne et Association bancaire italienne (Rapporto Immobiliare 2026) : un logement est jugé abordable quand la mensualité du prêt prend au plus 30 % du revenu disponible du ménage. Aucune loi ne fixe de limite",
    "Our assumption: above 35% of take-home pay is too much; Italian banks usually stop at about a third of income":
      "Notre hypothèse : au-delà de 35 % du salaire net, c’est trop ; les banques italiennes s’arrêtent en général vers un tiers du revenu",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): in 2025 loans covered about 79% of the value of the homes bought with one, so buyers brought about a fifth themselves":
      "Observatoire du marché immobilier de l’Agence des recettes italienne (Rapporto Immobiliare 2026) : en 2025, les prêts couvraient environ 79 % de la valeur des logements achetés avec un prêt ; les acheteurs apportaient donc environ un cinquième",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): new home loans ran 25.6 years on average in 2025":
      "Observatoire du marché immobilier de l’Agence des recettes italienne (Rapporto Immobiliare 2026) : les nouveaux prêts immobiliers duraient 25,6 ans en moyenne en 2025",
    "Our estimate: about 6% of the price. A first home bought from a private seller pays 2% registration tax on its land-registry value, usually far below the price, plus €50 mortgage and €50 cadastral tax (Revenue Agency); notary fees of about 1.5% to 2.5%; and an agent's fee of about 3% plus VAT, which in Italy the buyer pays too. A second home pays 9%; a new first home bought from a builder pays VAT of 4% instead":
      "Notre estimation : environ 6 % du prix. Une première résidence achetée à un particulier paie 2 % de droit d’enregistrement sur sa valeur cadastrale, en général bien inférieure au prix, plus 50 € de taxe hypothécaire et 50 € de taxe cadastrale (Agence des recettes) ; des frais de notaire d’environ 1,5 % à 2,5 % ; et une commission d’agence d’environ 3 % plus TVA, qu’en Italie l’acheteur paie aussi. Une résidence secondaire paie 9 % ; une résidence principale neuve achetée au promoteur paie à la place une TVA de 4 %",
    "Our assumption: an agent's fee of about 3% plus 22% VAT when selling":
      "Notre hypothèse : une commission d’agence d’environ 3 % plus 22 % de TVA à la revente",
    "Our assumption: the loan payment at most 35% of take-home pay. Japan Housing Finance Agency, Flat 35: all loan payments at most 35% of yearly pay before tax (30% below ¥4 million); private banks set their own tests":
      "Notre hypothèse : la mensualité du prêt au plus 35 % du salaire net. Japan Housing Finance Agency, Flat 35 : toutes les mensualités de prêts au plus 35 % du salaire annuel brut (30 % sous 4 millions de ¥) ; les banques privées ont leurs propres critères",
    "Japan Housing Finance Agency, Flat 35: a home loan of up to 35 years, the usual length in Japan":
      "Japan Housing Finance Agency, Flat 35 : un prêt immobilier jusqu’à 35 ans, la durée habituelle au Japon",
    "Our estimate: about 7% of the price for a pre-owned flat. The agent's fee is at most 3% of the price plus ¥60,000 plus consumption tax (Ministry of Land, Infrastructure, Transport and Tourism ceiling); registration and licence tax, real estate acquisition tax and stamp duty are charged on the assessed value, below the price (National Tax Agency); loan fees and insurance come on top":
      "Notre estimation : environ 7 % du prix pour un appartement ancien. La commission d’agence est au plus de 3 % du prix plus 60 000 ¥ plus la taxe à la consommation (plafond du ministère du Territoire, des Infrastructures, des Transports et du Tourisme) ; la taxe d’enregistrement et de licence, la taxe d’acquisition immobilière et le droit de timbre portent sur la valeur fiscale, inférieure au prix (Agence nationale des impôts) ; les frais et l’assurance du prêt s’ajoutent",
    "Our assumption: the agent's fee when selling, at most 3% plus ¥60,000 plus consumption tax":
      "Notre hypothèse : la commission d’agence à la revente, au plus 3 % plus 60 000 ¥ plus la taxe à la consommation",
    "Dutch tax law (Wet IB 2001, art. 3.119c): mortgage interest is deductible only on a loan repaid in full within 30 years. The deduction itself is not counted here":
      "Droit fiscal néerlandais (Wet IB 2001, art. 3.119c) : les intérêts ne sont déductibles que pour un prêt remboursé en entier en 30 ans. La déduction elle-même n’est pas comptée ici",
    "Our assumption: the rate is fixed for 10 years, the most common Dutch choice":
      "Notre hypothèse : le taux est fixe pendant 10 ans, le choix le plus courant aux Pays-Bas",
    "Our assumption: notary, valuation and advice fees of about 1% of the price":
      "Notre hypothèse : frais de notaire, d’expertise et de conseil d’environ 1 % du prix",
    "Our assumption: agent fees of about 1.5% of the price when selling":
      "Notre hypothèse : frais d’agence d’environ 1,5 % du prix à la vente",
    "Dutch transfer tax (Wet op belastingen van rechtsverkeer, art. 14): 2% on a home the buyer will live in":
      "Droit de mutation néerlandais (Wet op belastingen van rechtsverkeer, art. 14) : 2 % sur un logement que l’acheteur habitera",
    "Dutch transfer tax, starters' exemption 2026 (art. 15, first paragraph, under p): a buyer under 35 pays none on a first home worth up to €555,000":
      "Droit de mutation néerlandais, exonération des primo-accédants 2026 (art. 15, alinéa 1, point p) : un acheteur de moins de 35 ans ne paie rien sur un premier logement jusqu’à 555 000 €",
    "employees aged 25 to 34, mean monthly salary at full time, times 12":
      "salariés de 25 à 34 ans, salaire mensuel moyen à temps plein, fois 12",
    "Assumption: prices and rents rise with the central bank's inflation goal (euro area, US and UK 2%, India 4%, Switzerland under 2%, taken as 1%)":
      "Hypothèse : les prix et les loyers montent avec l’objectif d’inflation de la banque centrale (zone euro, États-Unis et Royaume-Uni 2 %, Inde 4 %, Suisse moins de 2 %, pris à 1 %)",
    "Assumption: savings left in the bank earn one point more than prices rise":
      "Hypothèse : l’épargne en banque rapporte un point de plus que la hausse des prix",
    "Assumption: upkeep costs 1% of the price a year":
      "Hypothèse : l’entretien coûte 1 % du prix par an",
    "Legal work, about £1,540 for a buyer (UK government, home buying and selling reform consultation). A survey and lender fees are not included":
      "Frais juridiques, environ 1\u202f540 livres pour un acheteur (gouvernement britannique, consultation sur la réforme de l’achat et de la vente). Expertise et frais de banque non compris",
    "fixed-rate loan to buy a home, insured by the government (FHA)":
      "prêt à taux fixe pour acheter un logement, assuré par l’État (FHA)",
    "US consumer regulator CFPB, home loan toolkit: housing payment (loan, tax, insurance) at or below 28% of pay before tax":
      "Régulateur américain CFPB, guide du prêt immobilier : paiement du logement (prêt, taxe, assurance) à 28 % du salaire brut au plus",
    "US consumer regulator CFPB: with 20% down, a conventional loan needs no private mortgage insurance":
      "Régulateur américain CFPB : avec 20 % d’apport, un prêt classique n’exige pas d’assurance hypothécaire privée",
    "US consumer regulator CFPB: closing costs are usually 2-5% of the price; we use 3%":
      "Régulateur américain CFPB : les frais d’achat vont en général de 2 à 5 % du prix ; nous prenons 3 %",
    "A 30-year loan with a fixed rate, the most common US home loan":
      "Prêt sur 30 ans à taux fixe, le plus courant aux États-Unis",
    "US consumer regulator CFPB, debt-to-income tool: the housing payment and all other monthly debts together at most 36% of pay before tax":
      "Régulateur américain CFPB, outil dette-revenu : le logement et toutes les autres dettes mensuelles ensemble à 36 % du salaire brut au plus",
    "Agent commission when selling: 5-6% of the price up to 2024, says the US Department of Justice; we use 6%":
      "Commission d’agence à la vente : 5 à 6 % du prix jusqu’en 2024, selon le ministère de la Justice américain ; nous prenons 6 %",
    "Federal Office for Housing, on Swiss banks' usual limit: housing costs, counted at the test rate below, at most a third of pay before tax":
      "Office fédéral du logement, sur la limite habituelle des banques suisses : le coût du logement, au taux de test ci-dessous, au plus un tiers du salaire brut",
    "Federal Office for Housing, on Swiss banks' usual test: whether you could still pay at a rate of about 5%":
      "Office fédéral du logement, sur le test habituel des banques suisses : savoir si tu pourrais encore payer avec un taux d’environ 5 %",
    "Federal Office for Housing, on Swiss banks' usual allowance for upkeep and running costs: 1% of the price a year":
      "Office fédéral du logement, sur le forfait habituel des banques suisses pour l’entretien et les charges : 1 % du prix par an",
    "Our assumption: loan payments at most 50% of take-home pay. No official limit was found":
      "Notre hypothèse : les mensualités à 50 % du salaire après impôt au plus. Aucune limite officielle trouvée",
    "Stamp duty and registration together, 5-7% of the price (NITI Aayog, the government's policy institute, December 2025); each state sets its own. We use the top of the range":
      "Droit de timbre et enregistrement ensemble, 5 à 7 % du prix (NITI Aayog, l’institut de politique publique du gouvernement, décembre 2025) ; chaque État fixe les siens. Nous prenons le haut de la fourchette",
    "Our assumption: a 20-year loan":
      "Notre hypothèse : un prêt sur 20 ans",
    "Central Statistics Office":
      "Office irlandais des statistiques (CSO)",
    "Hourly pay in industry and services":
      "Salaire horaire dans l’industrie et les services",
    "Statistics Austria":
      "Office autrichien des statistiques (STATISTIK AUSTRIA)",
    "Statistics Netherlands":
      "Office néerlandais des statistiques (CBS)",
    "Top-up insurance is in. The compulsory one is not.":
      "L’assurance complémentaire est comprise. L’obligatoire, non.",
    "Statistics Spain (INE)":
      "Office espagnol des statistiques (INE)",
    "Statistics Portugal":
      "Office portugais des statistiques (INE)",
    "Statistics Sweden":
      "Office suédois des statistiques (SCB)",
    "Statistics Poland":
      "Office polonais des statistiques (GUS)",
    "Act on Tax on Civil Law Transactions (art. 7): 2% transfer tax on secondary-market purchases. First-time buyers are exempt under art. 9 pkt 17 since 31 August 2023; primary-market purchases carry VAT instead":
      "Loi sur l’impôt sur les actes de droit civil (art. 7) : taxe de mutation de 2 % sur les achats dans l’ancien. Les primo-accédants en sont exonérés selon l’art. 9 pkt 17 depuis le 31 août 2023 ; les achats dans le neuf supportent la taxe sur la valeur ajoutée à la place",
    "Andalusia property transfer tax on resale homes: 7% (reduced 3.5% exists for qualifying under-35 buyers up to price caps)":
      "Taxe andalouse sur les mutations immobilières pour les logements anciens : 7 % (un taux réduit de 3,5 % existe pour les acheteurs de moins de 35 ans éligibles, sous plafonds de prix)",
    "Assumption: prices and rents rise with the Bank of Canada's 2% inflation-control target midpoint":
      "Hypothèse : les prix et les loyers augmentent comme le point médian de 2 % de la cible de maîtrise de l’inflation de la Banque du Canada",
    "Assumption: prices and rents rise with the National Bank of Poland's continuous inflation target (2.5%)":
      "Hypothèse : les prix et les loyers augmentent comme la cible continue d’inflation de la Banque nationale de Pologne (2,5 %)",
    "Assumption: prices and rents rise with the Riksbank inflation target of 2% a year":
      "Hypothèse : les prix et les loyers augmentent comme la cible d’inflation de la Riksbank, 2 % par an",
    "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)":
      "Hypothèse : les prix et les loyers augmentent comme l’objectif d’inflation de la banque centrale de la zone euro (2 %)",
    "Assumption: prices and rents rise with the euro-area inflation goal (2%)":
      "Hypothèse : les prix et les loyers augmentent comme l’objectif d’inflation de la zone euro (2 %)",
    "Assumption: typical Austrian seller estate-agent commission (3% plus 20% VAT)":
      "Hypothèse : commission d’agence habituelle du vendeur en Autriche (3 % plus 20 % de taxe sur la valeur ajoutée)",
    "Assumption: typical Canadian seller brokerage commission and legal costs, about 5% of the price":
      "Hypothèse : commission de courtage et frais juridiques habituels du vendeur au Canada, environ 5 % du prix",
    "Assumption: typical estate-agent fee paid by the seller in Poland (no statutory rate)":
      "Hypothèse : commission d’agence habituelle payée par le vendeur en Pologne (aucun taux légal)",
    "Assumption: typical estate-agent fee paid by the seller in Spain (about 3-5% plus VAT; no statutory rate)":
      "Hypothèse : commission d’agence habituelle payée par le vendeur en Espagne (environ 3 à 5 % plus taxe sur la valeur ajoutée ; aucun taux légal)",
    "Assumption: typical estate-agent fee paid by the seller when selling":
      "Hypothèse : commission d’agence habituelle payée par le vendeur lors de la vente",
    "Assumption: typical estate-agent fee paid by the seller when selling (no statutory rate)":
      "Hypothèse : commission d’agence habituelle payée par le vendeur lors de la vente (aucun taux légal)",
    "Assumption: typical legal, title insurance and closing disbursements (about CAD 1,500)":
      "Hypothèse : frais juridiques, d’assurance titres et de clôture habituels (environ 1 500 CAD)",
    "Assumption: upkeep allowance of 1% of price a year (tenant-owned flats also pay a monthly association fee)":
      "Hypothèse : provision d’entretien de 1 % du prix par an (les appartements en coopérative paient aussi des charges mensuelles à l’association)",
    "Austrian mortgages mix fixed and variable terms; the European Central Bank rate shown covers all fixation periods":
      "Les prêts immobiliers autrichiens mêlent taux fixes et variables ; le taux affiché de la Banque centrale européenne couvre toutes les durées de fixation du taux",
    "Banco de España prudence guideline: monthly debt payments (mortgage plus other debts) should stay within 30-35% of net monthly income; no statutory cap applies":
      "Repère de prudence de la Banque d’Espagne : les mensualités de dettes (prêt immobilier et autres dettes) devraient rester entre 30 et 35 % du revenu net mensuel ; aucun plafond légal ne s’applique",
    "Banco de Portugal macroprudential guideline: average new-loan maturity convergence target of 30 years. Maximum allowed maturity is 40 years for borrowers aged 35 or under and 35 years for borrowers over 35 (Recommendation n. 1/2026)":
      "Repère macroprudentiel de la Banque du Portugal : objectif de convergence vers une durée moyenne de 30 ans pour les nouveaux prêts. La durée maximale autorisée est de 40 ans pour les emprunteurs de 35 ans ou moins et de 35 ans pour ceux de plus de 35 ans (recommandation n° 1/2026)",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (effective 1 August 2026): limit on debt payments lowered from 50% to 45% of net monthly income, with up to 10% of new lending volume per half-year permitted above the limit as documented exceptions":
      "Banque du Portugal, recommandation macroprudentielle n° 1/2026 (en vigueur au 1er août 2026) : limite des mensualités de dettes abaissée de 50 % à 45 % du revenu net mensuel, avec jusqu’à 10 % du volume des nouveaux prêts par semestre autorisés au-dessus de la limite, à titre d’exceptions justifiées",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: loans of at most 90% of the home's value for a main residence (80% for other purposes), measured on the lower of purchase price and bank valuation":
      "Banque du Portugal, recommandation macroprudentielle n° 1/2026 : prêts d’au plus 90 % de la valeur du logement pour une résidence principale (80 % pour les autres usages), mesurés sur le plus bas du prix d’achat et de l’évaluation de la banque",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 35 years where the oldest borrower is over 35":
      "Banque du Portugal, recommandation macroprudentielle n° 1/2026 : durée maximale de 35 ans lorsque l’emprunteur le plus âgé a plus de 35 ans",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 40 years where the oldest borrower is aged 35 or under":
      "Banque du Portugal, recommandation macroprudentielle n° 1/2026 : durée maximale de 40 ans lorsque l’emprunteur le plus âgé a 35 ans ou moins",
    "Bank of Canada rate shown is for residential mortgages fixed for 5 years and over":
      "Le taux affiché de la Banque du Canada concerne les prêts hypothécaires résidentiels à taux fixe de 5 ans et plus",
    "Bizkaia (Basque Country) property transfer tax on residential homes: 4% (2.5% reduced rate exists for qualifying main homes/families)":
      "Taxe de Biscaye (Pays basque) sur les mutations immobilières pour les logements : 4 % (un taux réduit de 2,5 % existe pour les résidences principales ou les familles éligibles)",
    "Buyer's purchase-deed notary fee (Real Decreto 1426/1989), land registry fee (Real Decreto 1427/1989), paperwork agency and appraisal under Law 5/2019 (the bank pays the loan deed, its registry, paperwork agency and stamp duty); typically about 1.0-1.5% of the price":
      "Frais de notaire de l’acheteur pour l’acte de vente (Real Decreto 1426/1989), frais de registre foncier (Real Decreto 1427/1989), agence de formalités et évaluation selon la loi 5/2019 (la banque paie l’acte de prêt, son enregistrement, l’agence de formalités et le droit de timbre) ; en général environ 1,0 à 1,5 % du prix",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: housing costs at most 39% of gross household income. We hold only the loan payment at the test rate against it; property tax and heating, which the official test adds, have no official figure for each city and are left out, so the real limit is lower":
      "Limite de la Société canadienne d’hypothèques et de logement pour les prêts assurés : frais de logement d’au plus 39 % du revenu brut du ménage. Nous n’y comparons que la mensualité du prêt au taux du test ; l’impôt foncier et le chauffage, que le test officiel ajoute, n’ont pas de chiffre officiel par ville et sont laissés de côté, donc la vraie limite est plus basse",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: total debt service (housing costs plus all other debts) at most 44% of gross household income":
      "Limite de la Société canadienne d’hypothèques et de logement pour les prêts assurés : amortissement total de la dette (frais de logement plus toutes les autres dettes) d’au plus 44 % du revenu brut du ménage",
    "Casa Pronta one-stop deed service (Institute of Registries and Notary) statutory fee: EUR 700 for purchase plus mortgage registration (EUR 375 for purchase only), single property; does not include bank appraisal or mortgage arrangement fees":
      "Tarif légal du service d’acte en guichet unique Casa Pronta (Institut des registres et du notariat) : 700 EUR pour l’achat plus l’enregistrement du prêt (375 EUR pour l’achat seul), pour un seul bien ; hors évaluation bancaire et frais de mise en place du prêt",
    "Catalonia property transfer tax on resale homes, by slices of the price: 10% up to EUR 600,000 (11% EUR 600,000-900,000, 12% EUR 900,000-1,500,000, 13% over EUR 1,500,000; reduced 5% exists for qualifying under-35 buyers)":
      "Taxe catalane sur les mutations immobilières pour les logements anciens, par tranches de prix : 10 % jusqu’à 600 000 EUR (11 % de 600 000 à 900 000 EUR, 12 % de 900 000 à 1 500 000 EUR, 13 % au-delà de 1 500 000 EUR ; un taux réduit de 5 % existe pour les acheteurs de moins de 35 ans éligibles)",
    "Comunidad de Madrid property transfer tax on resale homes: 6% (a 10% rebate on tax applies for main homes up to EUR 250,000, not modelled)":
      "Taxe de la Communauté de Madrid sur les mutations immobilières pour les logements anciens : 6 % (une réduction de 10 % de la taxe s’applique aux résidences principales jusqu’à 250 000 EUR, non prise en compte ici)",
    "Comunitat Valenciana property transfer tax on resale homes: 9% from 1 June 2026 (Law 5/2025; 11% over EUR 1,000,000; reduced 6% exists for qualifying under-35 buyers)":
      "Taxe de la Communauté valencienne sur les mutations immobilières pour les logements anciens : 9 % depuis le 1er juin 2026 (loi 5/2025 ; 11 % au-delà de 1 000 000 EUR ; un taux réduit de 6 % existe pour les acheteurs de moins de 35 ans éligibles)",
    "Equivalent linear term at the statutory 2% annual amortisation above 70% of the home's value (no statutory final maturity; amortisation drops to 1% between 50% and 70% and to 0% at or below 50%)":
      "Durée linéaire équivalente au remboursement annuel légal de 2 % au-dessus de 70 % de la valeur du logement (pas d’échéance finale légale ; le remboursement descend à 1 % entre 50 % et 70 % et à 0 % à 50 % ou moins)",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending: supervisory maximum maturity benchmark of 35 years":
      "Autorité autrichienne des marchés financiers, circulaire 02/2025 sur le crédit immobilier : repère de supervision de 35 ans de durée maximale",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending (26 June 2025, after the binding home-lending regulation expired on 30 June 2025): non-binding supervisory benchmark of 40% debt-service-to-net-income (including 13th/14th salaries); banks may deviate with documented credit assessment":
      "Autorité autrichienne des marchés financiers, circulaire 02/2025 sur le crédit immobilier (26 juin 2025, après l’expiration le 30 juin 2025 du règlement contraignant sur le crédit immobilier) : repère de supervision non contraignant de 40 % du revenu net pour le remboursement des dettes (13e et 14e mois de salaire inclus) ; les banques peuvent y déroger avec une évaluation de crédit documentée",
    "Federal insured-mortgage purchase price cap (raised from CAD 1.0M to CAD 1.5M effective Dec 15, 2024)":
      "Plafond fédéral du prix d’achat pour les prêts hypothécaires assurés (relevé de 1,0 million à 1,5 million de CAD à compter du 15 décembre 2024)",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 1: 1.1% land-register ownership entry fee (temporary main-home exemption expired 30 June 2026); a 1.2% lien fee also applies on any mortgage registered":
      "Loi sur les frais de justice (Gerichtsgebührengesetz), poste tarifaire 9 lit. b Z 1 : droit de 1,1 % pour l’inscription de la propriété au registre foncier (l’exonération temporaire pour la résidence principale a expiré le 30 juin 2026) ; un droit de gage de 1,2 % s’applique aussi à toute hypothèque inscrite",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 4: 1.2% land-register mortgage lien fee on the registered lien amount (temporary main-home exemption expired 30 June 2026)":
      "Loi sur les frais de justice (Gerichtsgebührengesetz), poste tarifaire 9 lit. b Z 4 : droit de 1,2 % pour l’inscription de l’hypothèque au registre foncier, sur le montant inscrit (l’exonération temporaire pour la résidence principale a expiré le 30 juin 2026)",
    "Real Estate Transfer Tax Act 1987 (Grunderwerbsteuergesetz) s.7: standard real estate transfer tax of 3.5% of the purchase price":
      "Loi de 1987 sur la taxe de mutation immobilière (Grunderwerbsteuergesetz), § 7 : taux normal de la taxe de mutation de 3,5 % du prix d’achat",
    "National Statistics Institute, mortgage statistics (2025-2026): about 63-64% of new residential mortgages are fixed-rate for the full term; the European Central Bank rate shown covers all fixations":
      "Institut national de la statistique, statistiques hypothécaires (2025-2026) : environ 63 à 64 % des nouveaux prêts immobiliers résidentiels sont à taux fixe sur toute leur durée ; le taux affiché de la Banque centrale européenne couvre toutes les durées de fixation",
    "National Statistics Institute, mortgage statistics (2025-2026): average term of newly originated residential mortgages is about 25 years (up to 30 years standard maximum)":
      "Institut national de la statistique, statistiques hypothécaires (2025-2026) : la durée moyenne des nouveaux prêts immobiliers résidentiels est d’environ 25 ans (maximum habituel pouvant aller jusqu’à 30 ans)",
    "Immobilienmaklerverordnung maximum buyer commission above EUR 48,448.52: 3% plus 20% VAT = 3.6% (when an agent is involved)":
      "Règlement sur les agents immobiliers (Immobilienmaklerverordnung), commission maximale de l’acheteur au-dessus de 48 448,52 EUR : 3 % plus 20 % de taxe sur la valeur ajoutée = 3,6 % (quand une agence intervient)",
    "Stamp duty (Imposto do Selo, General Stamp Duty Table item 1.1): 0.8% on acquisition price (or the property's tax value if higher). Exempt up to EUR 330,539 for eligible first-home buyers aged 35 or under under the young buyers' relief (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Separate 0.6% stamp duty on mortgage principal (>5 yr) is not included in the acquisition share":
      "Droit de timbre (Imposto do Selo, tableau général du droit de timbre, poste 1.1) : 0,8 % sur le prix d’acquisition (ou sur la valeur fiscale du bien si elle est plus élevée). Exonéré jusqu’à 330 539 EUR pour les acheteurs d’un premier logement éligibles, de 35 ans ou moins, grâce à l’aide aux jeunes acheteurs (IMT Jovem ; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Le droit de timbre distinct de 0,6 % sur le capital emprunté (>5 ans) n’est pas inclus dans la part d’acquisition",
    "In Spain the seller normally pays the estate-agent commission on resale homes; no statutory fee is imposed on buyers":
      "En Espagne, le vendeur paie normalement la commission d’agence pour les logements anciens ; aucun frais légal n’est imposé aux acheteurs",
    "Polish Financial Supervision Authority, Recommendation S (7.2): recommended repayment term and mandatory creditworthiness-test cap of 25 years (contracts may run up to 35 years, but affordability must still pass on a 25-year schedule)":
      "Autorité polonaise de surveillance financière, recommandation S (7.2) : durée de remboursement recommandée et plafond obligatoire de 25 ans pour le test de solvabilité (les contrats peuvent aller jusqu’à 35 ans, mais la mensualité doit rester supportable sur un calendrier de 25 ans)",
    "Polish Financial Supervision Authority, Recommendation S (Resolution 242/2023): loans standardly capped at 80% of the home's value (20% deposit); 90% (10% deposit) allowed only with additional collateral or insurance for the portion above 80%":
      "Autorité polonaise de surveillance financière, recommandation S (résolution 242/2023) : prêts habituellement plafonnés à 80 % de la valeur du logement (20 % d’apport) ; 90 % (10 % d’apport) autorisés seulement avec une garantie ou une assurance supplémentaire pour la part au-dessus de 80 %",
    "Polish Financial Supervision Authority, Recommendation S: prudential guideline on debt payments against income, typically 40-50% of net income tested with an interest-rate stress buffer; we use 40% conservatively":
      "Autorité polonaise de surveillance financière, recommandation S : repère de prudence sur les mensualités de dettes par rapport au revenu, en général 40 à 50 % du revenu net, testé avec une marge en cas de hausse des taux ; nous utilisons 40 % par prudence",
    "Lag (2026:226) om begränsning av bostadskrediter § 4 (in force 1 April 2026): loans for buying a home may cover at most 90% of market value (raised from 85%; top-ups capped at 80% under § 5)":
      "Lag (2026:226) om begränsning av bostadskrediter § 4 (en vigueur le 1er avril 2026) : les prêts pour acheter un logement peuvent couvrir au plus 90 % de la valeur de marché (relevé de 85 % ; les compléments de prêt sont plafonnés à 80 % selon le § 5)",
    "Lag (2026:226) § 7: loans above 70% of market value must be repaid by at least 2% a year (1% between 50% and 70%); the former extra 1% debt-to-income surcharge above 4.5 times gross pay was repealed on 1 April 2026":
      "Lag (2026:226) § 7 : les prêts au-dessus de 70 % de la valeur de marché doivent être remboursés d’au moins 2 % par an (1 % entre 50 % et 70 %) ; l’ancien supplément de 1 % pour une dette de plus de 4,5 fois le salaire brut a été abrogé le 1er avril 2026",
    "Lantmäteriet lagfart stamp duty for freehold houses (småhus) only: 1.5% of price (or tax value if higher) plus 825 SEK fee; does not apply to tenant-owned flats":
      "Droit de timbre lagfart de Lantmäteriet, pour les maisons en pleine propriété (småhus) uniquement : 1,5 % du prix (ou de la valeur fiscale si elle est plus élevée) plus des frais de 825 SEK ; ne s’applique pas aux appartements en coopérative",
    "Lantmäteriet pantbrev stamp duty for new mortgage deeds on freehold houses (småhus) only: 2.0% of new deed amount plus 375 SEK fee; does not apply to tenant-owned flats":
      "Droit de timbre pantbrev de Lantmäteriet sur les nouveaux titres hypothécaires, pour les maisons en pleine propriété (småhus) uniquement : 2,0 % du montant du nouveau titre plus des frais de 375 SEK ; ne s’applique pas aux appartements en coopérative",
    "Maximum notary tariff under Ministry of Justice Regulation of 28 June 2004 (Dz.U. 2024 poz. 1566): PLN 1,010 + 0.4% above PLN 60,000 (up to PLN 1,000,000) plus 23% VAT and court registration fees (~0.5% typical estimate)":
      "Tarif notarial maximal selon le règlement du ministère de la Justice du 28 juin 2004 (Dz.U. 2024 poz. 1566) : 1 010 PLN + 0,4 % au-delà de 60 000 PLN (jusqu’à 1 000 000 PLN), plus 23 % de taxe sur la valeur ajoutée et les frais d’enregistrement au tribunal (estimation habituelle d’environ 0,5 %)",
    "Minimum insured down payment on the first CAD 500,000 of the purchase price (Canada Mortgage and Housing Corporation and federal rules)":
      "Apport minimal pour un prêt assuré sur les premiers 500 000 CAD du prix d’achat (Société canadienne d’hypothèques et de logement et règles fédérales)",
    "Minimum insured down payment on the portion from CAD 500,000 to CAD 1,500,000 (effective Dec 15, 2024)":
      "Apport minimal pour un prêt assuré sur la part de 500 000 à 1 500 000 CAD (à compter du 15 décembre 2024)",
    "Most Swedish home loans carry a 3-month variable rate; the European Central Bank series shown covers all fixation periods":
      "La plupart des prêts immobiliers suédois ont un taux variable à 3 mois ; la série affichée de la Banque centrale européenne couvre toutes les durées de fixation du taux",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): 2 percentage points added to the contract rate when contract rate + 2% exceeds 5.25%":
      "Bureau du surintendant des institutions financières, ligne directrice B-20, taux minimal de qualification (test de résistance) : 2 points de pourcentage ajoutés au taux du contrat lorsque ce taux + 2 % dépasse 5,25 %",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): the greater of the mortgage contract rate plus 2% or the 5.25% floor":
      "Bureau du surintendant des institutions financières, ligne directrice B-20, taux minimal de qualification (test de résistance) : le plus élevé entre le taux du contrat hypothécaire plus 2 % et le plancher de 5,25 %",
    "Our assumption: no statutory payment-to-income cap exists in Sweden; banks run a stressed disposable-income test (kvar-att-leva-på). 40% of take-home pay is used as an estimate":
      "Notre hypothèse : il n’existe en Suède aucun plafond légal de mensualité par rapport au revenu ; les banques font un test du revenu disponible en conditions difficiles (kvar-att-leva-på). Nous utilisons 40 % du salaire net comme estimation",
    "Polish mortgages are variable or periodically fixed (typically 5 years); the European Central Bank rate shown covers all fixation periods":
      "Les prêts immobiliers polonais sont à taux variable ou fixe par périodes (en général 5 ans) ; le taux affiché de la Banque centrale européenne couvre toutes les durées de fixation",
    "Portuguese mortgages are predominantly variable or mixed-rate; the European Central Bank rate shown covers all fixation periods":
      "Les prêts immobiliers portugais sont surtout à taux variable ou mixte ; le taux affiché de la Banque centrale européenne couvre toutes les durées de fixation",
    "Real Decreto 716/2009 (implementing Law 2/1981): eligible covered-bond residential mortgages generally lend up to 80% of appraised value, so buyers typically bring a 20% deposit plus buying costs":
      "Real Decreto 716/2009 (application de la loi 2/1981) : les prêts immobiliers résidentiels éligibles aux obligations sécurisées couvrent en général jusqu’à 80 % de la valeur estimée ; les acheteurs apportent donc habituellement 20 % plus les frais d’achat",
    "Standard 25-year amortization for uninsured/conventional loans; 30 years is available for first-time buyers and new builds on insured mortgages since Dec 15, 2024":
      "Amortissement standard de 25 ans pour les prêts classiques non assurés ; 30 ans sont possibles pour les primo-accédants et les logements neufs avec un prêt assuré depuis le 15 décembre 2024",
    "Standard uninsured conventional mortgage down payment of 20%. With mortgage insurance from the Canada Mortgage and Housing Corporation (homes up to CAD 1.5M since Dec 15, 2024): 5% on the first CAD 500,000 and 10% on CAD 500,000 to 1,500,000":
      "Apport habituel de 20 % pour un prêt classique non assuré. Avec l’assurance hypothécaire de la Société canadienne d’hypothèques et de logement (logements jusqu’à 1,5 million de CAD depuis le 15 décembre 2024) : 5 % sur les premiers 500 000 CAD et 10 % de 500 000 à 1 500 000 CAD",
    "Typical buyer assumption: 20% own funds plus buying costs. Circular 02/2025 of the Austrian Financial Market Authority sets a benchmark of loans up to 90% of the home's value (10% minimum own funds plus buying costs), and Austrian banks commonly ask for 20%":
      "Hypothèse pour un acheteur type : 20 % de fonds propres plus les frais d’achat. La circulaire 02/2025 de l’Autorité autrichienne des marchés financiers fixe un repère de prêts allant jusqu’à 90 % de la valeur du logement (10 % de fonds propres au minimum plus les frais d’achat), et les banques autrichiennes demandent couramment 20 %",
    "Typical lawyer/notary contract drafting and escrow fee, about 1.5-2.0% of the price plus 20% VAT; we use 2.0%":
      "Frais habituels d’avocat ou de notaire pour la rédaction du contrat et le séquestre, environ 1,5 à 2,0 % du prix plus 20 % de taxe sur la valeur ajoutée ; nous retenons 2,0 %",
    "Typical tenant-owned flat (bostadsrätt) association fees in 2026: transfer fee 2.5% of price base amount (1,480 SEK) plus pledge fee 1.0% (592 SEK). No lagfart or pantbrev stamp duty applies to tenant-owned flats":
      "Frais d’association habituels pour un appartement en coopérative (bostadsrätt) en 2026 : frais de cession de 2,5 % du montant de base des prix (1 480 SEK) plus frais de mise en gage de 1,0 % (592 SEK). Aucun droit de timbre lagfart ou pantbrev ne s’applique aux appartements en coopérative",
    "all-ages full-time equivalent average annual wage, gross":
      "salaire annuel moyen brut en équivalent temps plein, tous âges",
  },
};

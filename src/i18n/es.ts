/** Every word a reader sees, in Spanish (of Spain, plain enough for Latin America), addressing the reader as "tú". */
import type { Dictionary, PagesDictionary } from "./en";

const plural = new Intl.PluralRules("es-ES");
const one = (n: number) => plural.select(n) === "one";
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "un 6 %", but "más de 99 %" stands as it is. */
const a = (size: string) => (size.startsWith("más de") ? size : `un ${size}`);
const moved = (down: boolean, size: string) => `${down ? "bajó" : "subió"} ${a(size)}`;
/** A flat is "un piso", everything else here "una casa". */
const un = (home: string) => (home.startsWith("piso") ? "un" : "una");

/** What grey means where a chart holds both kinds of it. The key of a chart says it alone; a caption with no swatch names the colour. */
const EITHER = "casi igual, o dos cifras oficiales de sueldo no coinciden";

export const es: Dictionary = {
  site: {
    name: "Starting Out Atlas",
    tagline: "El atlas de datos abiertos para empezar la vida adulta",
    line: (countries) => `Trabajo, sueldo y vivienda de la gente joven desde 2019, en ${countries} países`,
    skip: "Ir al contenido",
    languageButton: (name) => `Idioma: ${name}`,
  },
  pages: { label: "Capítulos", job: "Un empleo", pay: "Sueldo y vida", home: "Tener casa" },
  /** The form behind "Avisar de un error" (components/Feedback.tsx). */
  feedback: {
    title: "Escríbenos",
    category: "¿De qué se trata?",
    categories: { data_error: "Una cifra parece errónea", country_request: "Falta un país o un conjunto de datos", ui_bug: "Algo no funciona", idea: "Una idea" },
    country: "País",
    noCountry: "Ningún país en concreto",
    leftOut: "Aún no están en la web",
    place: "¿Qué parte de la web?",
    places: { sources: "Método y fuentes", site: "Toda la web" },
    note: "Tu mensaje",
    left: (n, count) => `${n} ${count === 1 ? "carácter disponible" : "caracteres disponibles"}`,
    link: "Enlace a una fuente (opcional)",
    privacy: "Mensaje anónimo: no pongas nombres ni datos de contacto, por favor.",
    careful: "No se guardan cookies · Filtro antispam de Cloudflare.",
    send: "Enviar",
    sending: "Enviando…",
    tooShort: (n) => `Escribe al menos ${n} caracteres.`,
    badLink: (n) => `Pon una dirección completa que empiece por https:// y tenga como mucho ${n} caracteres, o déjalo vacío.`,
    check: "La prueba antirrobots aún no ha terminado. Espera un momento y vuelve a enviar.",
    refused: {
      invalid: "No se ha podido aceptar. Revisa el mensaje y el enlace y vuelve a enviar.",
      robot: "No se ha superado la prueba antirrobots. Inténtalo otra vez.",
      busy: "Están llegando muchos mensajes. Espera un minuto y vuelve a enviar.",
      failed: "Ahora mismo no se ha podido enviar tu mensaje. Sigue aquí: inténtalo de nuevo en un momento.",
      not_connected: "En esta copia de la web el envío aún no está conectado. No se ha enviado nada.",
    },
    copy: "Copiar mi mensaje",
    copied: "Copiado",
    thanks: "Gracias. Tu mensaje se ha enviado.",
  },
  common: {
    yourCountry: "Tu país",
    otherCountries: "Otros países",
    since2019: "desde 2019",
    sinceYear: (year) => `desde ${year}`,
    sameAs2019: "Igual que en 2019",
    sameAsYear: (year) => `Igual que en ${year}`,
    aboutSame: "Casi igual",
    noChange: "sin cambios",
    barFor: (name, value) => `Barra de ${name}: ${value}`,
    sources: (names) => `Fuentes: ${names}`,
    details: "Detalles",
    detailsAbout: (title) => `Detalles: ${title}`,
    close: "Cerrar",
    report: "Avisar de un error",
    updated: "Datos actualizados",
    next: (label) => `Siguiente: ${label}`,
    allEstimates: "Todas las cifras son estimaciones nuestras a partir de datos oficiales",
    noFigureList: (names) => `Sin cifra: ${names}`,
    noFigureFor: (country) => `${country}: sin cifra.`,
    noFigure: "sin cifra",
    moreThan: (size) => `más de ${size}`,
  },
  legend: {
    better: (year) => `Más fácil que en ${year}`, worse: (year) => `Más difícil que en ${year}`, same: "Casi igual", sameOrSplit: EITHER.charAt(0).toUpperCase() + EITHER.slice(1),
    line: (year) => `Nivel de ${year}`,
    barIsLatest: "Barra y cifra = último",
    barIsYear: "Barra = año mostrado",
  },
  flip: {
    factCheck: "Dato clave",
    flipToTrend: (s) => `Girar para ver ${s}`,
    backToSummary: "Volver al resumen",
    dragHint: "Arrastra por los años para revisar",
    scrubHintPinned: "Toca fuera para volver al último dato",
    baselineLegend: (y, v) => `Base ${y} (${v})`,
    baselineTag: (y) => `Base ${y}`,
    baselineShort: (y, v) => `En ${y}: ${v}`,
    now: "Ahora",
    word: { better: "Más fácil", worse: "Más difícil", same: "Más o menos igual" },
    worked: {
      pay: (base, amount, sign, hours) => `Imagina que ganabas ${base} al mes en 2019${hours ? " y sigues trabajando las mismas horas" : ""}. Hoy ese sueldo deja ${sign === 0 ? "lo mismo" : `${amount} ${sign > 0 ? "más" : "menos"}`} tras los mismos gastos.`,
      rent: (now, of, was, up) => `${now} de cada ${of} de sueldo se van en alquiler en nuestro ejemplo${up === null ? ", igual que en 2019" : `, frente a ${was} en 2019`}`,
      buyLoan: (now, of, was, up) => `${now} de cada ${of} de sueldo se van en una hipoteca nueva en nuestro ejemplo${up === null ? ", igual que en 2019" : `, frente a ${was} en 2019`}`,
      buyPrice: (who) => `de sueldo por la misma vivienda en nuestro ejemplo · ${who}`,
    },
    exampleWas: {
      rent: (y, v) => `Empezamos cada país con un alquiler del ${v} del sueldo en ${y}, para comparar los países con justicia.`,
      buyLoan: (y, v) => `Empezamos cada país con una cuota del ${v} del sueldo en ${y}, para comparar los países con justicia.`,
      buyPrice: (y, v) => `Empezamos cada país con una vivienda de ${v} en ${y}, para comparar los países con justicia.`,
    },
    exampleLegend: (y, v) => `Nuestro ejemplo, ${y} (${v})`,
    fromShort: (y, v) => `Desde ${v} en ${y}`,
    allAgesUnlessNoted: "Todas las edades salvo indicación",
    homeExample: (n, y) => `Vivienda de ejemplo en todos: ${n} años de sueldo en ${y}`,
    withSince: (delta, since) => `${delta} ${since}`,
    units: { per1000: (n) => `por cada ${n}`, inEvery: (n) => `de cada ${n}`, perJobs: (n) => (/^1([.,]0)?$/.test(n) ? "persona por vacante" : "personas por vacante"), people: "personas", jobs: "empleos" },
    heroWho: {
      jobless_per_1000: (a) => `personas de ${a} años buscan trabajo`,
      jobless_per_1000_25_34: (a) => `personas de ${a} años buscan trabajo`,
      long_jobless_per_1000: (a) => `personas de ${a} años buscan trabajo desde hace un año o más`,
      neet_per_1000: (a) => `personas de ${a} años no trabajan ni estudian`,
      openings: "personas buscando trabajo, todas las edades",
      heads: (a) => `de ${a} años buscando trabajo`,
    },
    pills: {
      pendingSource: (source) => `Pendiente: ${source}`,
      urbanOnly: "Solo ciudades",
      iloEstimate: "Estimación OIT",
      differentRule: "Otra regla",
      shownTo: (year) => `Hasta ${year}`,
      priceOnly: "Solo precio",
      splitCounts: "Dos sueldos difieren",
    },
    keptPaceHighInflation: (pct) => `Tras ${pct} de subida de precios`,
    breakBadge: "Cambió la encuesta",
    noTrend: "Faltan años para mostrar la evolución",
    compareAll: (count) => `Los ${count} países`,
    compareCountryTitle: (country, ages) => `${country}: ${ages} años`,
    compareOpeningsTitle: "Personas buscando y vacantes",
    compareInflationTitle: (country) => `${country}: año a año`,
    compareCountsTitle: (office) => `Qué incluye ${office}`,
    compareLatest: (period) => `Último: ${period}`,
    compareTick: (year) => `Marca = ${year}`,
    markExplain: {
      estimate: "Calculado a partir de cifras oficiales, no de una sola encuesta directa.",
      provisional: "Avance oficial; puede revisarse en próximas actualizaciones.",
    },
    footnote: {
      estimate: "Estimación: calculada a partir de cifras oficiales.",
      provisional: "Provisional: avance oficial, sujeto a revisión.",
    },
    sourcesHeading: "Fuentes y metodología",
    officialSources: "Fuentes estadísticas oficiales",
    metaLabels: {
      ageGroup: "Edad",
      coverage: "Cobertura",
      baseline: "Base 2019",
      latest: "Último dato",
      status: "Estado",
      updated: "Actualizado",
      currency: "Moneda",
      payGroup: "Grupo salarial",
      basket: "Cesta oficial",
    },
    studentsIncluded: "Estudiantes incluidos",
    studentsExcluded: "Ni estudia ni trabaja",
    allAgesCoverage: "Todas las edades (vacantes sin desglose por edad)",
    statusOfficial: "Encuesta oficial",
    statusJobCentres: "Registros de oficinas de empleo",
    provisionalNote: "Esta cifra es provisional y puede revisarse.",
    reportTitle: "Avisar de un error",
    reportPrompt: "¿Ves una cifra o traducción errónea? Envía un aviso sobre este país y vista.",
    reportPromptShort: "¿Ves una cifra o traducción errónea?",
    reportCta: "Marcar esta cifra",
    selectorLabel: "Elige grupo de edad o indicador",
    sliceLabels: {
      ages1524: "15–24 años",
      ages2534: "25–34 años",
      ages1534: "15–34 años",
      long1524: "1 año+ · 15–24",
      neet1524: "Ni estudio/empleo",
      inflationCosts: "Tus gastos",
      inflationCounts: "Qué cuenta",
      buyLoan: "Cuota",
      buyPrice: "Precio casa",
    },
    subtitles: {
      jobless_per_1000: (a) => `por cada 1.000 de ${a} años buscando empleo`,
      jobless_per_1000_25_34: (a) => `por cada 1.000 de ${a} años buscando empleo`,
      long_jobless_per_1000: (a) => `por cada 1.000 de ${a} años buscando un año o más`,
      neet_per_1000: (a) => `por cada 1.000 de ${a} años sin empleo ni estudios`,
      openings: (_t) => "personas buscando trabajo por vacante",
      heads: (a) => `personas de ${a} años buscando empleo`,
      pay: (base, who) => `al mes de un sueldo de ${base} en 2019, tras los mismos gastos de vida · ${who}`,
      rent: (who) => `del sueldo mensual se va en alquiler · ${who}`,
      buyLoan: (who) => `del sueldo mensual para una hipoteca nueva · ${who}`,
      buyPrice: (who) => `de sueldo por una casa de 5 años de sueldo en 2019 · ${who}`,
      inflation: (base) => `al mes hoy por lo que en 2019 costaba ${base}`,
    },
    chartUnits: {
      per1000: (a) => `Buscan trabajo, por cada 1.000 · ${a} años`,
      openings: (_t) => "Personas que buscan trabajo por vacante · Todas las edades",
      people: (a) => `Personas · ${a} años`,
      pay: (currency, who) => `${currency} a precios de 2019 · ${who}`,
      rent: (who) => `% del sueldo · ${who}`,
      buyLoan: (who) => `% del sueldo · ${who}`,
      buyPrice: (who) => `Años de sueldo · ${who}`,
      inflation: (base) => `Lo que costaba ${base} en 2019, al mes`,
    },
    compareScope: {
      hunting: (ages, students) => `Por 1.000 de ${ages} años${students ? " · Estudiantes incluidos" : ""}`,
      openings: (_ten) => "Personas por vacante · Todas las edades",
      pay: () => `Nuestro ejemplo: desde 1.000 al mes en 2019 · Moneda propia`,
      rent: () => `Nuestro ejemplo: desde 1.000 al mes en 2019, el 30 % en alquiler · Moneda propia`,
      buyLoan: () => `Nuestro ejemplo: desde 1.000 al mes en 2019, el 30 % en un préstamo nuevo · Moneda propia`,
      buyPrice: () => `Precio en años de sueldo · 5 en 2019`,
      jobCountry: (latest) => `${latest} · Personas buscando trabajo`,
      jobCountryOpenings: (latest, _ten, baseline) => `${latest} · Por vacante · ${baseline}`,
      inflationCosts: (base, from) => `${base}/mes en ${from} · Moneda propia`,
      inflationCounts: () => `Cesta oficial de precios al consumo`,
    },
    dirPhrase: (d, w) => (d === "up" ? `subió desde ${w}` : d === "down" ? `bajó desde ${w}` : `sin cambios en ${w}`),
    dirFromBase: (d, w, y) => (d === "up" ? `subió desde ${w} en ${y}` : d === "down" ? `bajó desde ${w} en ${y}` : `sin cambios desde ${w} en ${y}`),
    fact: {
      rateHeadline: (p) =>
        `En **${p.worse} de ${p.total} países comparables**, frente a **2019**, _${p.more}_ — ${p.inCountry}, **${p.value} por ${p.per}** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rateMissing: (p) =>
        `En **${p.worse} de ${p.total} países comparables**, frente a **2019**, _${p.more}_ — **${p.country}** _${/^los /i.test(p.country) ? "no tienen" : "no tiene"} cifra comparable_.`,
      rateScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, ${p.inCountry}: **${p.value}** _${p.subtitle}_ (_base 2019_).`
          : `**${capital(p.when)}**, ${p.inCountry}: **${p.value}** _${p.subtitle}_ (_${p.dir}_).`,
      openingsHeadline: (p) =>
        `En **${p.all ? `los ${p.total}` : `${p.rose} de ${p.total}`} países comparables**, compite más gente por _cada vacante_ que en **2019** — ${p.inCountry}, **${p.value} por vacante** (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      openingsMissing: (p) =>
        `En **${p.all ? `los ${p.total}` : `${p.rose} de ${p.total}`} países comparables**, compite más gente por _cada vacante_ que en **2019** — **${p.country}** _${/^los /i.test(p.country) ? "no tienen" : "no tiene"} cifra comparable_.`,
      openingsScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, **${p.value} personas** competían por _cada vacante_ ${p.inCountry} (_base 2019_).`
          : `**${capital(p.when)}**, **${p.value} personas** competían por _cada vacante_ ${p.inCountry} (_${p.dir}_).`,
      countryHeadline: (p) =>
        p.isBase
          ? `${capital(p.inCountry)}, **${p.value}** personas de ${p.ages} años _buscaban empleo_ **${p.when}** (_base 2019_).`
          : `${capital(p.inCountry)}, **${p.value}** personas de ${p.ages} años _buscaban empleo_ **${p.when}** (_${p.dir}_).`,
      countryMissing: (p) =>
        `**${capital(p.country)}** _${/^los /i.test(p.country) ? "no tienen" : "no tiene"} cifra comparable_ para ${p.ages} años.`,
      payHeadline: (p) => {
        const prices = p.cpiPct && p.tone === "same" ? ` los precios subieron un **${p.cpiPct}** y el sueldo solo siguió el ritmo:` : p.cpiPct && p.tone === "worse" ? ` los precios subieron un **${p.cpiPct}** y el sueldo se quedó atrás:` : "";
        const now = !p.gap
          ? `el sueldo de ejemplo: **${p.result}** al mes`
          : `un sueldo de **${p.base}** al mes en 2019, subido como el sueldo medio, ${p.gap.sign > 0 ? `hoy deja **${p.gap.amount}** al mes tras el mismo coste de la vida` : p.gap.sign < 0 ? `hoy se queda **${p.gap.amount}** al mes corto para el mismo coste de la vida` : "hoy cubre justo el mismo coste de la vida, sin que sobre nada"}`;
        return `Desde **2019**, el sueldo ha superado el coste de la vida en **${p.up} de ${p.total} países comparables** y se ha quedado atrás en **${p.down}**. ${capital(p.inCountry)},${prices} ${now}${p.caveat ? ` (_${lowerFirst(p.caveat)}_)` : ""}.`;
      },
      payScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, el sueldo de ejemplo ${p.inCountry} se iba entero en gastos de vida (_base 2019_).`
          : `**${capital(p.when)}**, el sueldo de ejemplo ${p.inCountry}: **${p.value}** tras los mismos gastos de vida (_${p.dir}_).`,
      rentHeadline: (p) =>
        `El alquiler se lleva **${p.more ? "más" : "menos"}** sueldo que en **2019** en **${p.leadCount} de ${p.total} países comparables** — ${p.inCountry}, **${p.value}** del sueldo en nuestro ejemplo (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      rentMissing: (p) =>
        `El alquiler se lleva **${p.more ? "más" : "menos"}** sueldo que en **2019** en **${p.leadCount} de ${p.total} países comparables** — **${p.country}** _${/^los /i.test(p.country) ? "no tienen" : "no tiene"} serie comparable de alquiler_.`,
      rentScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, el alquiler se llevaba **${p.value}** del sueldo ${p.inCountry} en nuestro ejemplo (_base 2019_).`
          : `**${capital(p.when)}**, el alquiler se llevaba **${p.value}** del sueldo ${p.inCountry} en nuestro ejemplo (_${p.dir}_).`,
      buyLoanHeadline: (p) =>
        p.priceOnly
          ? `Una hipoteca nueva se lleva más sueldo que en **2019** en **${p.up} de ${p.total} países comparables** — ${p.inCountry}, una casa cuesta **${p.value}** de sueldo en nuestro ejemplo (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`
          : `Una hipoteca nueva se lleva más sueldo que en **2019** en **${p.up} de ${p.total} países comparables** — ${p.inCountry}, **${p.value}** del sueldo en nuestro ejemplo (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyLoanScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, ${p.priceOnly ? `una casa costaba **${p.value}** de sueldo` : `una hipoteca nueva se llevaba **${p.value}** del sueldo`} ${p.inCountry} en nuestro ejemplo (_base 2019_).`
          : `**${capital(p.when)}**, ${p.priceOnly ? `una casa costaba **${p.value}** de sueldo` : `una hipoteca nueva se llevaba **${p.value}** del sueldo`} ${p.inCountry} en nuestro ejemplo (_${p.dir}_).`,
      buyPriceHeadline: (p) =>
        `El precio de la casa subió más que el sueldo desde **2019** en **${p.up} de ${p.total} países comparables** — ${p.inCountry}, una casa cuesta **${p.value}** de sueldo en nuestro ejemplo (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""}).`,
      buyPriceScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, una casa costaba **${p.value}** de sueldo ${p.inCountry} en nuestro ejemplo (_base 2019_).`
          : `**${capital(p.when)}**, una casa costaba **${p.value}** de sueldo ${p.inCountry} en nuestro ejemplo (_${p.dir}_).`,
      inflationCostsHeadline: (p) =>
        `${capital(p.inCountry)}, el coste de la vida que en **2019** era de **${p.base}** al mes fue de **${p.cost}** _${p.when}_.`,
      inflationCostsScrubbed: (p) =>
        p.isBase
          ? `**${capital(p.when)}**, el coste mensual de la vida estaba en **${p.base}** ${p.inCountry} (_base 2019_).`
          : `**${capital(p.when)}**, lo que costaba **${p.base}** en **2019** costó **${p.cost}** ${p.inCountry} (_${p.dir}_).`,
      inflationCountsHeadline: (p) =>
        p.homeStated
          ? `${capital(p.inCountry)}, la inflación oficial cuenta _${p.rentUrbanOnly ? "solo el alquiler urbano" : "tu alquiler"}_ — y **deja fuera** _el precio de comprar casa_.`
          : `${capital(p.inCountry)}, la inflación oficial cuenta _tu alquiler_; _no hay dato oficial sobre el precio de la casa_.`,
    },
  },
  passport: {
    paths: {
      job: (ages) => `De cada 1.000 (${ages} años)`,
    },
    jobEstimate: "Esta cifra es una estimación.",
    noRentSeries: "No hemos encontrado una serie oficial de alquileres desde 2019 que se pueda comparar.",
    otherCount: (result) => `Otra cifra oficial de sueldo, de otros años: ${result}.`,
    secondPeriod: (period) => `La segunda cifra de sueldo abarca ${period}.`,
    before: "País anterior",
    after: "País siguiente",
    share: "Compartir ficha",
    shared: "Guardada",
    making: "Creando tu ticket…",
    sharedDone: "Compartido",
    savedCopied: "Guardado en Descargas · enlace copiado",
    savedOnly: "Guardado en Descargas",
    seeYours: "Mira tu país:",
    pricesIn: (period) => `Precios: ${period}`,
    sentence: (p) => `${p.where}, ${p.now}${p.what ? ` ${p.what}` : ""}${p.dir === "same" ? `, casi igual que en ${p.year}` : `, frente a ${p.was} en ${p.year}`}.`,
    verdict: { better: "Más fácil", worse: "Más difícil", same: "Igual" },
    either: (a, b) => `${a} ${/^(8|11(?!\d))/.test(b) ? "u" : "o"} ${b}`,
    was: {
      job: (was) => `En 2019 eran ${was}.`,
      pay: (_) => "En 2019, el sueldo y los gastos de vida eran de 1.000 cada uno.",
      rent: (was) => `En 2019 era ${was}.`,
      buy: (was) => `En 2019 eran ${was}.`,
    },
    /** A share ticket is read by someone else: no "your country", and nothing about what the page counts. */
    ticket: {
      estimate: "Una estimación, no una encuesta",
      broke: (last) => `Cambió la encuesta: hasta ${last}`,
    },
    badges: {
      from16: "encuesta desde los 16 años",
      secondPeriod: (period) => `segunda cifra: ${period}`,
      otherCount: "segunda cifra: otros años",
    },
    meaning: {
      job: "Personas de 15–24 años sin trabajo que lo estaban buscando, por cada 1.000 de esa edad.",
      pay: "Un ejemplo: 1.000 brutos al mes en 2019, todo gastado en vivir. Lo que sobra o falta tras la subida media y los precios.",
      rent: "Un ejemplo: un alquiler de 300 sobre 1.000 al mes en 2019, y luego las subidas medias de alquiler y sueldo.",
      buy: "Un ejemplo: una hipoteca nueva a 30 años que en 2019 se llevaba el 30 % del sueldo, al interés medio de cada año, y después las subidas medias del precio de las casas y de los sueldos. Los años de sueldo son el precio de una casa que en 2019 costaba cinco.",
    },
  },
  handoff: {
    seen: {
      job: (p) => `${capital(p.inCountry)}, ${p.value} de cada 1.000 personas de ${p.ages} años buscaban trabajo ${p.when}, frente a ${p.was} en 2019.`,
      rent: (p) => `${capital(p.inCountry)}, el alquiler se lleva el ${p.value} del sueldo en nuestro ejemplo, frente al ${p.was} en 2019.`,
      buy: (p) => `${capital(p.inCountry)}, una hipoteca nueva se lleva el ${p.value} del sueldo en nuestro ejemplo, frente al ${p.was} en 2019.`,
    },
    plain: {
      job: (inCountry) => `Ya has visto el mercado laboral ${inCountry}.`,
      rent: (inCountry) => `Ya has visto sueldos, precios y alquiler ${inCountry}.`,
      buy: (inCountry) => `Ya has visto lo que cuesta una casa ${inCountry}.`,
    },
    ask: {
      pay: "Una vez tienes trabajo, ¿el sueldo aguanta los precios y el alquiler?",
      home: "¿Puedes comprar una casa con tu propio sueldo?",
      job: "Volver al principio: ¿es más difícil encontrar trabajo?",
    },
  },
  officialStatistics: "estadísticas oficiales",
  unPopulation: "cifras de población de la ONU",
  unPopulationFull: "Naciones Unidas, World Population Prospects",
  publishers: {
    oecd_taxing_wages: "OCDE", br_tax_law_2026: "ley fiscal brasileña", cn_tax_law: "ley fiscal china", ibge_sidra_5437: "oficina de estadística de Brasil", cbs_prices: "oficina de estadística de los Países Bajos", omi_report: "Observatorio del mercado inmobiliario de la Agencia Tributaria italiana", omi_rents: "Observatorio del mercado inmobiliario de la Agencia Tributaria italiana", mlit_reinfolib: "Ministerio de Territorio, Infraestructuras, Transporte y Turismo de Japón", estat_retail_rent: "Oficina de Estadística de Japón", cbs_housing_costs: "oficina de estadística de los Países Bajos", dvf_stats: "registro francés de compraventas", carte_loyers: "Ministerio de Transición Ecológica de Francia", cso_rppr: "oficina de estadística de Irlanda", cso_rtb_rents: "Residential Tenancies Board", ecb_deposits_eu_west: "Banco Central Europeo",
    ilostat: "Oficina laboral de la ONU", statcan: "Oficina de estadística de Canadá", statcan_jvws: "Oficina de estadística de Canadá", estat_japan: "Oficina de estadística de Japón", japan_cpi: "Oficina de estadística de Japón",
    eurostat: "Eurostat", eurostat_jvs: "Eurostat", eurostat_lci: "Eurostat", destatis_wage_index: "Oficina de estadística alemana", bls_jolts: "Oficina de estadísticas laborales de EE. UU.", bls_cpi: "Oficina de estadísticas laborales de EE. UU.", ons_vacancies: "Oficina de estadística británica", ons_lfs: "Oficina de estadística británica", ons_cpi: "Oficina de estadística británica",
    oecd_wages: "OCDE", oecd_cpi: "OCDE", nbs_wages: "Oficina Nacional de Estadística de China", worldbank: "Banco Mundial", bis_rpp: "Banco de Pagos Internacionales",
    mospi_cpi: "Oficina de estadística de la India", ibge_ipca: "Oficina de estadística de Brasil",
    ecb_mir: "Banco Central Europeo", snb_rates: "Banco Nacional Suizo", rbi_walr: "Banco de la Reserva de la India", boc_rates: "Banco de Canadá", boe_rates: "Banco de Inglaterra",
    berlin_gaa: "Comité de tasación de Berlín", zurich_sales: "Ciudad de Zúrich",
    geneva_ocstat: "Oficina de estadística de Ginebra", nhb_residex: "Banco Nacional de Vivienda de la India",
    bfs_rents: "Oficina de estadística suiza", uk_hpi_ftb: "HM Land Registry", uk_income_tax: "GOV.UK",
    uk_national_insurance: "GOV.UK", uk_stamp_duty: "GOV.UK", wales_ltt: "Gobierno de Gales", scotland_lbtt: "Gobierno de Escocia", ons_pipr: "Oficina de estadística británica", india_income_tax: "Hacienda de la India", 
    census_acs_homes: "Oficina del Censo de EE. UU.", mhlw_openings: "Ministerio de Trabajo de Japón", estat_bsws: "Ministerio de Trabajo de Japón", census_hvs: "Oficina del Censo de EE. UU.", deutschlandatlas_rents: "Deutschlandatlas", nrw_boards: "Comités de tasación de Renania del Norte-Westfalia", hamburg_board: "Comité de tasación de Hamburgo", brandenburg_board: "Comités de tasación de Brandeburgo", luebeck_board: "Comité de tasación de Lübeck", mospi_plfs_cities: "Oficina de estadística de la India",
    bls_cps_earnings: "Oficina de Estadísticas Laborales de EE. UU.", ons_ashe6: "Oficina de estadística británica", ons_ashe8: "Oficina de estadística británica", ba_entgelt: "Agencia Federal de Empleo de Alemania", bfs_lse: "Oficina de estadística suiza", cbs_income: "Oficina de estadística de los Países Bajos", scb_salary: "Oficina de estadística de Suecia", ine_eaes: "Oficina de estadística de España", fhfa_nmdb: "Agencia Federal de Financiación de la Vivienda de EE. UU.", bcb_sgs: "Banco Central de Brasil", pboc_mpr: "Banco Popular de China", de_tax_law_2026: "Legislación fiscal alemana", us_tax_2026: "Haciendas de EE. UU.", estv_tax_calculator: "Administración Federal de Impuestos suiza", scottish_income_tax: "GOV.UK", uk_student_loans: "GOV.UK", ecb_deposit_rates: "Banco Central Europeo", boe_deposit_rates: "Banco de Inglaterra", snb_deposit_rates: "Banco Nacional Suizo", rbi_deposit_rates: "Banco de la Reserva de la India", fdic_national_rates: "Seguro de depósitos de EE. UU.", bmf_fund_example: "Ministerio de Finanzas alemán", fca_projection_rate: "Regulador financiero británico", philadelphia_fed_spf: "Banco de la Reserva Federal de Filadelfia", estv_return_estimate: "Administración Federal de Impuestos suiza", epfo_interest_rate: "Gobierno de la India", india_stamp_duty: "Registros de los estados de la India", statat_vpi: "Oficina de estadística de Austria", gus_cpi: "Oficina de estadística de Polonia", mospi_plfs: "Oficina de estadística de la India",
    mivau_valor_tasado: "Ministerio de Vivienda de España", mivau_serpavi: "Ministerio de Vivienda de España", es_tax_law_2026: "Legislación fiscal española", ecb_deposit_rates_es: "Banco Central Europeo", esma_costs_perf_2025: "Regulador europeo de valores",
    ine_prt_sales: "Oficina de estadística de Portugal", ine_prt_rents: "Oficina de estadística de Portugal", pt_tax_law_2026: "Legislación fiscal portuguesa", pt_cimt_2026: "Legislación fiscal portuguesa", on_ltt: "Ministerio de Finanzas de Ontario", toronto_mltt: "Ayuntamiento de Toronto", bc_ptt: "Gobierno de Columbia Británica", montreal_mutation: "Ayuntamiento de Montreal", ab_land_titles: "Gobierno de Alberta", ecb_deposit_rates_prt: "Banco Central Europeo",
    statcan_census_homes: "Oficina de estadística de Canadá", statcan_cmhc_rents: "Oficina de estadística de Canadá y la corporación federal de vivienda", ca_tax_law_2026: "Legislación fiscal canadiense", boc_deposit_rates: "Banco de Canadá", ifp_fpcanada_pag: "Institutos canadienses de planificación financiera",
    statistik_at_prices: "Oficina de estadística de Austria", statistik_at_rents: "Oficina de estadística de Austria", at_tax_law_2026: "Legislación fiscal austriaca", ecb_deposit_rates_aut: "Banco Central Europeo",
    nbp_barn: "Banco Nacional de Polonia", pl_tax_law_2026: "Legislación fiscal polaca", ecb_deposit_rates_pol: "Banco Central Europeo",
    scb_brf_prices: "Oficina de estadística de Suecia", census_acs_rooms: "Oficina del Censo de EE. UU.", statcan_census_bedrooms: "Oficina de estadística de Canadá", cso_ber_floor_area: "oficina de estadística de Irlanda", geo_dvf: "registro francés de compraventas", ehs_stock_profile: "Ministerio de Vivienda del Reino Unido", cbs_stock_size: "oficina de estadística de los Países Bajos", scb_dwelling_rooms: "Oficina de estadística de Suecia", se_tax_law_2026: "Legislación fiscal sueca", ecb_deposit_rates_swe: "Banco Central Europeo", svensk_forsakring_prognos: "Organismos suecos de seguros y pensiones",
  },
  countries: {
    USA: { name: "Estados Unidos", subject: "Estados Unidos", object: "Estados Unidos", in: "en Estados Unidos" },
    CAN: { name: "Canadá", subject: "Canadá", object: "Canadá", in: "en Canadá" },
    CHN: { name: "China", subject: "China", object: "China", in: "en China" },
    DEU: { name: "Alemania", subject: "Alemania", object: "Alemania", in: "en Alemania" },
    JPN: { name: "Japón", subject: "Japón", object: "Japón", in: "en Japón" },
    IND: { name: "India", subject: "India", object: "India", in: "en India" },
    GBR: { name: "Reino Unido", subject: "el Reino Unido", object: "el Reino Unido", in: "en el Reino Unido" },
    FRA: { name: "Francia", subject: "Francia", object: "Francia", in: "en Francia" },
    ITA: { name: "Italia", subject: "Italia", object: "Italia", in: "en Italia" },
    BRA: { name: "Brasil", subject: "Brasil", object: "Brasil", in: "en Brasil" },
    CHE: { name: "Suiza", subject: "Suiza", object: "Suiza", in: "en Suiza" },
    IRL: { name: "Irlanda", subject: "Irlanda", object: "Irlanda", in: "en Irlanda" },
    AUT: { name: "Austria", subject: "Austria", object: "Austria", in: "en Austria" },
    NLD: { name: "Países Bajos", subject: "los Países Bajos", object: "los Países Bajos", in: "en los Países Bajos" },
    ESP: { name: "España", subject: "España", object: "España", in: "en España" },
    PRT: { name: "Portugal", subject: "Portugal", object: "Portugal", in: "en Portugal" },
    SWE: { name: "Suecia", subject: "Suecia", object: "Suecia", in: "en Suecia" },
    POL: { name: "Polonia", subject: "Polonia", object: "Polonia", in: "en Polonia" },
  },
  cities: {
    "The Hague": "La Haya", Rome: "Roma", Milan: "Milán", Turin: "Turín", Naples: "Nápoles", Genoa: "Génova", Florence: "Florencia", Tokyo: "Tokio", Kyoto: "Kioto", Paris: "París", Marseille: "Marsella", Bordeaux: "Burdeos", Dublin: "Dublín",
    Berlin: "Berlín", Cologne: "Colonia", Dresden: "Dresde", Duisburg: "Duisburgo", Erfurt: "Érfurt", Frankfurt: "Fráncfort", Hamburg: "Hamburgo", Munich: "Múnich",
    London: "Londres", Manchester: "Mánchester", Edinburgh: "Edimburgo",
    "New York": "Nueva York", "Los Angeles": "Los Ángeles", Philadelphia: "Filadelfia", Minneapolis: "Mineápolis",
    Basel: "Basilea", Bern: "Berna", Geneva: "Ginebra", Lucerne: "Lucerna", Zurich: "Zúrich",
    Bengaluru: "Bangalore", Kolkata: "Calcuta", Mumbai: "Bombay", "New Town Kolkata": "New Town (Calcuta)",
    Seville: "Sevilla", Lisbon: "Lisboa", Porto: "Oporto", Coimbra: "Coímbra", Vienna: "Viena", Warsaw: "Varsovia", Kraków: "Cracovia", Wrocław: "Breslavia", Stockholm: "Estocolmo", Gothenburg: "Gotemburgo",
  },
  money: {
    USD: (n, text) => `${text} ${one(n) ? "dólar" : "dólares"}`,
    CAD: (n, text) => `${text} ${one(n) ? "dólar canadiense" : "dólares canadienses"}`,
    EUR: (n, text) => `${text} ${one(n) ? "euro" : "euros"}`,
    JPY: (n, text) => `${text} ${one(n) ? "yen" : "yenes"}`,
    INR: (n, text) => `${text} ${one(n) ? "rupia" : "rupias"}`,
    GBP: (n, text) => `${text} ${one(n) ? "libra" : "libras"}`,
    BRL: (n, text) => `${text} ${one(n) ? "real" : "reales"}`,
    CHF: (n, text) => `${text} ${one(n) ? "franco" : "francos"}`,
    CNY: (n, text) => `${text} ${one(n) ? "yuan" : "yuanes"}`,
    SEK: (n, text) => `${text} ${one(n) ? "corona" : "coronas"}`,
    PLN: (n, text) => `${text} ${one(n) ? "esloti" : "eslotis"}`,
  },
  currencies: {
    USD: "dólares", CAD: "dólares canadienses", EUR: "euros", JPY: "yenes", INR: "rupias", GBP: "libras", BRL: "reales", CHF: "francos", CNY: "yuanes", SEK: "coronas", PLN: "eslotis",
  },
  // The words are read as a pattern: "yen(?:es)?" takes both yen and yenes.
  moneyWords: ["francos", "franco", "euros", "euro", "libras", "libra", "dólares", "dólar", "yen(?:es)?", "rupias", "rupia", "reales", "real", "coronas", "corona", "eslotis", "esloti", "zlotys", "zloty"],
  units: {
    years: (n, text) => `${text}\u00a0${one(n) ? "año" : "años"}`,
    months: (n, text) => `${text}\u00a0${one(n) ? "mes" : "meses"}`,
    yearsAndMonths: (years, months) => `${years} y ${months}`,
    million: (n, text) => (n ? `${text} ${one(n) ? "millón" : "millones"}` : text),
    billion: (text) => `${text}\u00a0mil\u00a0millones`,
    trillion: (text) => `${text}\u00a0${text === "1" ? "billón" : "billones"}`,
    crore: (text) => `${text}\u00a0crore`,
    lakhCrore: (text) => `${text}\u00a0lakh\u00a0crore`,
    short: { thousand: "\u00a0mil", million: "\u00a0M", billion: "\u00a0mil\u00a0M", trillion: "\u00a0B", lakh: " lakh", crore: " crore", lakhCrore: " lakh crore" },
    squareMetres: (text) => `${text} m²`,
    squareFeet: (text) => `${text} pies²`,
    miles: (text) => `${text} millas`,
    kilometres: (text) => `${text} km`,
  },
  period: { baseIs: (who, base) => `Donde el sueldo se compara con los costes, «2019» significa para ${who}: ${base}.`, to: (month, year) => `a ${month} ${year}`, months: (from, to, year) => `${from}–${to} ${year}`, sameMonths: (now, then) => `Donde una cifra es de ${now}, «2019» significa ${then}: un mes intermedio nunca se recogió.`, range: (from, to, year) => `${from} a ${to} de ${year}`, yearTo: (month, year) => `año hasta ${month} ${year}`, named: (label, kind) => kind === "quarters" ? `el ${label}` : `${label}`, when: (label, kind) => kind === "quarters" ? `en el ${label}` : `en ${label}` },
  setup: {
    ownMoney: "Cantidades al mes, en la moneda de cada país.",
    pay: (pay, from) => `Un ejemplo: ${pay} al mes antes de impuestos en ${from}, todo gastado en vivir, y después la subida media. Lo que sobra: últimas cifras, con fecha. Cantidades al mes, en la moneda de cada país.`,
    rent: (rent, pay, from) => `Nuestro ejemplo empieza igual en todos los países en ${from}: ${rent} de alquiler con ${pay} brutos. Partes de hoy: últimas cifras. Cantidades al mes, en la moneda de cada país.`,
    buy: (years, share, from) => `Nuestro ejemplo empieza igual en todos los países en ${from}: casa de ${years} años de sueldo e hipoteca nueva a 30 años del ${share}. Cantidades al mes, en la moneda de cada país.`,
    own: (pay, from, last) => `Escribe tu sueldo. Las cifras en gris son un ejemplo: ${pay} al mes en ${from} y la subida media de sueldo hasta la última cifra oficial, que abarca ${last}.`,
  },

  job: {
    estimated: "estimación",
    fifteen: "Las personas de 15 años se cuentan como que no buscan empleo: la encuesta solo hace estas preguntas a partir de los 16 años.",
    tabs: { hunting: "Buscar trabajo", openings: "Vacantes", yourCountry: "Empleo en tu país" },
    /** Above the first headline of the home page: what the site answers. */
    opening: (year: string, countries: string) => `¿Es más difícil empezar la vida adulta que en ${year}? ${countries} países, cifras oficiales.`,
    rates: {
      jobless_per_1000: { label: "Buscan trabajo", more: "hay más jóvenes buscando trabajo", line: "no tenían trabajo y lo estaban buscando" },
      jobless_per_1000_25_34: { label: "Buscan trabajo", more: "hay más personas de 25–34 años buscando trabajo", line: "no tenían trabajo y lo estaban buscando" },
      long_jobless_per_1000: { label: "Un año o más buscando", more: "hay más jóvenes que llevan un año o más buscando trabajo", line: "llevaban un año o más buscando trabajo" },
      neet_per_1000: { label: "Ni estudian ni trabajan", more: "hay más jóvenes que ni estudian ni trabajan", line: "no trabajaban ni estudiaban ni se formaban" },
    },
    rateHeading: (worse, total, more) => `En ${worse} de ${total} países ${more} que en 2019`,
    rateLine: (p) => `De cada ${p.per} personas de ${p.age} años, cuántas ${p.line}: últimas cifras, cada una con su fecha, frente a 2019.${p.students ? " Incluye estudiantes." : ""}`,
    show: "Ver",
    showOption: (label, age) => `${label}, ${age} años`,
    bar: (name, was, now, when) => `Barra de ${name}: ${was} en 2019, ${now} ${when}`,
    why: {
      CHN: "Estimación de la ONU, no una encuesta",
      JPN: "Solo cuenta personas y vacantes registradas en las oficinas públicas de empleo.",
      FRA: "Define las vacantes a su manera, según la oficina de estadística de la UE.",
    },
    whyNote: (name, why) => `${name}: ${why}`,
    surveyChanged: (names) => `Parte del cambio puede venir de un nuevo método de encuesta: ${names}`,
    surveyChangedHere: (inCountry) => `${capital(inCountry)}, parte del cambio puede deberse a un nuevo método de encuesta.`,
    estimate: (total) => ({ mine: `Tu país: una estimación, no cuenta entre los ${total}`, group: `Estimación, no cuenta entre los ${total}` }),
    otherWay: (total) => ({ mine: `Tu país: contado de otra forma, no cuenta entre los ${total}`, group: `Con otro método, fuera de los ${total}` }),
    aboutHunting: "Sobre este gráfico: buscar trabajo",
    openingsHeading: (rose, total, all) => `En ${all ? `los ${total}` : `${rose} de los ${total}`} países que podemos comparar, más gente compite por cada vacante que en 2019`,
    /** Spain and Portugal: their official vacancy surveys list few open jobs, so many people per job. */
    fewVacancies: "La encuesta oficial registra pocas vacantes",
    openingsLine: (_ten) => `Cuántas personas de cualquier edad buscaban trabajo por cada vacante (las vacantes no se dividen por edad), últimas cifras con fecha frente a 2019.`,
    aboutOpenings: "Sobre este gráfico: vacantes",

    newSurvey: (p) => `${p.country}, encuesta nueva: ${p.value} de cada ${p.per}, de ${p.ages} años, ${p.when}. No comparable con 2019.`,
    noCountHeading: (country) => `No tenemos una cifra comparable para ${country}`,
    noCountEstimate: (name) => `${name} no publica ninguna encuesta hecha así. La estimación de la oficina laboral de la ONU está en «Buscar trabajo».`,
    noCountOther: "Los demás países están en «Buscar trabajo».",
    goHunting: "Ir a Buscar trabajo",
    aboutCountry: "Sobre este gráfico: tu país",
    compareWith: "Comparar 2019 con",
    howMany: (inCountry, when) => `¿Cuántos jóvenes buscaban trabajo ${inCountry} ${when}?`,
    asMany: (inCountry, when, ages) => `${capital(inCountry)}, ${when} buscaban trabajo casi tantas personas de ${ages} años como en 2019`,
    gap: (p) => {
      const of = /mill(ón|ones)$/.test(p.gap) ? " de" : "";
      return `${capital(p.inCountry)}, entre los ${p.ages.replace("–", " y los ")} años había ${p.gap}${of} personas ${p.up ? "más" : "menos"} buscando trabajo${p.when === null ? "" : ` ${p.when}`} que en 2019`;
    },
    countryLine: (when) => `Cifras por edad de entrada (15–24) e inicio laboral (25–34): personas buscando trabajo, ${when} frente a 2019.`,
    aged: (ages) => `De ${ages} años`,
    ofAged: (now, was, per, ages) => `${now} de cada ${per} (${ages} años) · era ${was} en 2019`,
    agedNoFigure: (ages) => `De ${ages} años: no hay cifra comparable.`,
    bothAges: (ages) => `Los dos grupos, ${ages}`,
    indiaNote: "La encuesta de India deja fuera a parte de la gente, así que las cifras reales de personas probablemente serán más altas",
    openElsewhere: (inCountry) => `Las vacantes ${inCountry} se cuentan de otra forma: mira «Vacantes»`,
    openMissing: (inCountry) => `No hay cifra comparable: vacantes ${inCountry}`,
    aboutYoung: "Sobre este gráfico: jóvenes que buscan trabajo",
    perOpenings: (now, was, _ten) => `${now} personas buscando trabajo por cada vacante; ${was} en 2019`,
    openingsCountryLine: (when) => `Personas de cualquier edad que buscaban trabajo, y vacantes (sin desglose por edad), ${when} frente a 2019.`,
    everyone: "Buscan trabajo, cualquier edad",
    openJobs: "Vacantes",
    aboutPeopleJobs: "Sobre este gráfico: personas y vacantes",
  },

  paid: {
    urbanOnly: "solo zonas urbanas",
    provisional: "dato provisional",
    provisionalNote: "La cifra de sueldo es provisional.",
    shownTo: (year) => `datos hasta ${year}`,
    tabs: { pay: "Sueldo", inflation: "Precios", renting: "Alquiler", buying: "Precio e hipoteca", canIBuy: "¿Me lo puedo permitir?", myPay: "Escribe tu sueldo" },
    ours: { china: "Empresas estatales, extranjeras y por acciones", young: "Trabajadores de 25–34 años", younger: "Trabajadores de 22–29 años", all: "Todas las edades, jornada completa" },
    short: { china: "Empresas estatales, extranjeras y por acciones", young: "25–34 años", younger: "22–29 años", all: "Todas las edades" },
    afterColon: (who) => lowerFirst(who),
    otherYears: "Otros años",
    amountsIn: (currency) => `Cantidades en ${currency}`,
    keptUpWithPrices: "el sueldo aguantó los precios",
    payAfterPrices: (up, size) => `el sueldo ${up ? "subió" : "bajó"} ${a(size)} descontando precios`,
    earns: "Sueldo",
    points: (text, one) => `${text}\u00a0${one ? "pto." : "ptos."}`,
    pointsLong: (text, one) => `${text}\u00a0${one ? "punto" : "puntos"}`,
    pointsNote: "Un cambio en puntos son puntos porcentuales",
    /** A second count of other years: another survey, named first. */
    otherSurvey: (who) => `Otra encuesta (${lowerFirst(who)})`,
    shortYears: (text, one) => `${text}\u00a0${one ? "año" : "años"}`,
    bar: (name, who, result) => `Barra de ${name}${who ? `, ${who}` : ""}: ${result}`,
    nothingLeft: "no queda nada",
    justCovered: (pay) => `${pay} cubrían justo los gastos`,
    hourlyIndex: "La cifra de sueldo es un índice oficial del sueldo por hora trabajada, así que el ejemplo mantiene las mismas horas que en 2019.",
    left: (sum) => `${sum === "1" ? "sobra" : "sobran"} ${sum}`,
    short_: (sum) => `${sum === "1" ? "falta" : "faltan"} ${sum}`,
    group: {
      broke: (next, last) => `La encuesta cambió en ${next}: datos hasta ${last}, fuera del recuento`,
      yourCountryBroke: (next, last) => `Tu país: la encuesta cambió en ${next}, datos hasta ${last}, no cuenta`,
      priceOnly: "Sin interés de 2019: solo el precio",
      noRate: "Sin interés publicado: solo el precio",
      yourCountryPriceOnly: "Tu país: sin interés de 2019, solo el precio",
      yourCountryNoRate: "Tu país: sin interés publicado, solo el precio",
      yourCountryPriceOnlyUrban: "Tu país: sin interés de 2019, solo el precio en zonas urbanas",
      yourCountryNoRateUrban: "Tu país: sin interés publicado, solo el precio en zonas urbanas",
      secondSays: "Segunda cifra de sueldo: casi igual",
      even: "Empate (±1\u00a0%)",
      same: "Casi igual que en 2019",
      split: "Dos sueldos oficiales distintos",
      yourCountrySplit: "Tu país: dos sueldos oficiales distintos",
    },
    whoseNote: (young, younger) => `El sueldo es de 25–34 años en ${young}${younger && `, de 22–29 años en ${younger}`}; en el resto, de todas las edades.`,
    pay: {
      heading: (p) => `El sueldo subió más que el coste de la vida en ${p.up} de ${p.total} países${p.apart ? " comparables" : ""} y menos en ${p.down}; en ${p.unclear} no está claro`,
      up: "El sueldo subió más", down: "El sueldo subió menos",
      otherUp: "Otros países: el sueldo subió más", otherDown: "Otros países: el sueldo subió menos", otherSame: "Otros países: empate (±1\u00a0%)",
      urban: "Solo zonas urbanas, fuera del recuento", yourCountryUrban: "Tu país: solo zonas urbanas, así que no cuenta",
      left: "Falta cada mes", right: "Sobra cada mes",
      costShort: "Gastos",
      footTitle: "Sueldo y coste de la vida",
    },
    rent: {
      heading: (p) =>
        p.downCount > p.upCount
          ? `El alquiler se come menos sueldo que en ${p.year} en ${p.down} de ${p.total} países${p.apart ? " comparables" : ""}, y más en ${p.up}`
          : `El alquiler se come más sueldo que en ${p.year} en ${p.up} de ${p.total} países${p.apart ? " comparables" : ""}, y menos en ${p.down}`,
      up: "Más parte del sueldo", down: "Menos parte del sueldo",
      otherUp: "Otros países: más parte del sueldo", otherDown: "Otros países: menos parte del sueldo", otherSame: "Otros países: casi igual que en 2019",
      urban: "Alquiler solo en zonas urbanas, fuera del recuento", yourCountryUrban: "Tu país: alquiler solo de zonas urbanas, así que no cuenta",
      costShort: "Alquiler",
      footTitle: "Sueldo y alquiler",
    },
    buy: {
      heading: (p) => `Una hipoteca nueva se lleva más sueldo que en ${p.year} en ${p.up} de ${p.total} países${p.apart ? " comparables" : ""}`,
      up: "Una hipoteca nueva se lleva más sueldo", down: "Una hipoteca nueva se lleva menos sueldo",
      otherUp: "Otros países: una hipoteca nueva se lleva más sueldo", otherDown: "Otros países: una hipoteca nueva se lleva menos sueldo", otherSame: "Otros países: casi igual que en 2019",
      price: (years) => `Precio: ${years} años de sueldo`,
      priceWas: (years, year) => `Era ${years} en ${year}`,
      urban: "No cuenta: precios de casas solo de ciudades", yourCountryUrban: "Tu país: no cuenta, precios de casas solo de ciudades",
      costShort: "Cuota",
      footTitle: "Sueldo y precio de la casa",
    },
    yearsOfPay: (text) => `${text} años`,
    rentNote: "Alquiler de todos los inquilinos; un contrato nuevo suele costar más",
    noRentFigure: (names) => `Sin cifra de alquiler: ${names}`,
    percentWords: (text) => `${text}\u00a0%`,
  },

  inflation: {
    viewsLabel: "Qué ver",
    views: { costs: "Qué hizo con tus gastos", countries: "Qué cuenta" },
    next: "Qué cuenta la inflación",
    start: "Inicio",
    thatYear: " ese año",
    up: (size) => `sube ${size}`,
    down: (size) => `baja ${size}`,
    bar: (when, cost, base, from) => `Barra: ${cost} ${when}, frente a ${base} en ${from}`,
    costsHeading: (p) => `${capital(p.inCountry)}, lo que en ${p.from} costaba ${p.base} costó ${p.cost} ${p.when}`,
    countsHeading: (inCountry, rentUrbanOnly, homeStated) =>
      homeStated
        ? `${capital(inCountry)}, la inflación cuenta ${rentUrbanOnly ? "el alquiler solo en zonas urbanas, y no" : "tu alquiler, pero no"} el precio de una casa`
        : `${capital(inCountry)}, la inflación cuenta tu alquiler; no hemos encontrado nada oficial sobre el precio de una casa`,
    costsLine: (base, from, homeStated) => `La compra y las facturas de un hogar típico, ${base} al mes en ${from}, a los precios de cada año siguiente.${homeStated ? " Comprar casa no está incluido." : ""}`,
    countsLine: "La inflación es cuánto sube el precio de lo que compra un hogar típico. Si compras otras cosas, tus gastos suben de otra manera.",
    fromYear: "Desde",
    toYear: "Hasta",
    heads: { costs: "Tus gastos", counted: "¿Cuenta?", means: "Qué significa para ti" },
    counted: { yes: "Sí cuenta", part: "En parte", no: "No cuenta", unknown: "No se dice" },
    daily: { label: "Comida, energía, transporte, salir", means: "Las facturas y compras del día a día de un hogar típico." },
    questions: {
      rent: { label: "Tu alquiler", yes: "Lo que pagan de media los inquilinos. Un contrato nuevo puede costar más.", part: "Solo zonas urbanas. Los alquileres de los pueblos no entran.", no: "" },
      own: { label: "Vivir en casa propia", yes: "Se cuenta como el alquiler que daría la casa, no como cuotas de hipoteca.", part: "Solo zonas urbanas, como el alquiler que daría la casa.", no: "Lo que te cuesta no mueve esta cifra." },
      health: { label: "Seguro médico", yes: "", part: "", no: "" },
      loan: { label: "Intereses de la hipoteca", yes: "Cuando suben los intereses, esta cifra también sube.", part: "", no: "Cuando suben los intereses, esta cifra no lo refleja." },
      buy: { label: "El precio de una casa", yes: "", part: "", no: "El precio de las casas puede dispararse sin mover esta cifra." },
    },
    ownerCosts: "Se cuenta por su coste real: intereses, impuestos y reparaciones.",
    ownAustria: "Incluye parte de los costes de quien tiene casa. No el alquiler que daría.",
    ownIreland: "Se cuenta a través de los intereses de la hipoteca.",
    ownChina: "Incluye un coste por esto. No hemos encontrado ninguna página que explique cómo.",
    notStated: "No hemos encontrado ninguna página oficial que diga si cuenta o no.",
    everywhere: "El impuesto sobre la renta y el ahorro quedan fuera en todos los países",
    alsoLeaves: (country, who) => `${capital(country)} ${country.startsWith("los ") ? "dejan" : "deja"} fuera además: ${lowerFirst(who)}`,
    people: { "Rural areas": "La gente de zonas rurales", "People who live alone": "La gente que vive sola", "Housing in villages": "Las casas de los pueblos" },
    footCosts: "Coste de la vida",
    footCounts: "Qué cuenta la inflación",
  },

  myPay: {
    heading: "¿Tu sueldo ha aguantado el coste de la vida?",
    compareTitle: "Tu sueldo y el coste de la vida",
    compareScope: (pay, from) => `Escribe tu sueldo · Gris: nuestro ejemplo, desde ${pay} al mes en ${from}`,
    splitNote: "Gris: las dos cifras oficiales de sueldo no coinciden",
    field: (period, currency) => `Sueldo al mes, ${period}, bruto\u00a0(${currency})`,
    fieldNow: (currency) => `Sueldo al mes ahora, bruto\u00a0(${currency})`,
    slide: (when) => `Desliza para cambiar tu sueldo ${when}`,
    compare: (period) => `Comparar ${period}\u00a0con`,
    wrong: (like) => `Escribe una cantidad completa mayor que 0, como ${like}`,
    example: (text) => `Ejemplo: ${text}`,
    justAbout: (sum, spare) => `por los pelos, con ${sum} al mes ${spare ? "de sobra" : "de menos"}`,
    exactly: "sí, justo",
    spare: (sum) => `sí, con ${sum} de sobra al mes`,
    missing: (sum) => `no, con ${sum} de menos al mes`,
    twoAnswers: (example) => `${example ? "Ejemplo: dos" : "Dos"} cifras oficiales de sueldo, dos respuestas`,
    inOtherYears: (bought) => `en otros años, ${bought}`,
    paidWho: (sum, cost, who) => `Sueldo *${sum}*, gastos *${cost}*: ${lowerFirst(who)}`,
    neededBoth: (then, from) => `Gastos: lo que en ${from} pagabas con ${then} al mes, a los precios de cada respuesta.`,
    typeBoth: (year) => `Escribe también tu sueldo de ${year}`,
    check: "Revisa la cantidad marcada",
    needed: (then, from, needed, when) => `Lo que en ${from} pagabas con ${then} al mes costaba *${needed}* al mes ${when}.`,
    steepInflationEven: (pct) => `Los precios subieron ${a(pct)}: incluso aguantar el ritmo deja casi nula ganancia real; cualquier subida menor pierde poder de compra.`,
    steepInflationBehind: (pct) => `Los precios subieron ${a(pct)} y este sueldo quedó por detrás.`,
    reached: (now) => `Con la subida media, el sueldo llegó a *${now}*.`,
    earned: (now) => `Ganabas *${now}*.`,
    finding: (p) => {
      const { pay, second } = p;
      const who = p.whose === "pay" ? "el sueldo" : p.whose === "example" ? "el sueldo de ejemplo" : "tu sueldo";
      const after = (x: { down: boolean; size: string }, before: boolean) => (x.down === before ? a(x.size) : moved(x.down, x.size));
      if (pay && second?.costs) {
        const other = pay.down === second.down && p.costsDown === second.costs.down
          ? `${second.size} y ${second.costs.size}` : `sueldo ${moved(second.down, second.size)}, gastos ${moved(second.costs.down, second.costs.size)}`;
        return `${capital(p.inCountry)}, el sueldo ${moved(pay.down, pay.size)} y los gastos ${p.costsDown === pay.down ? a(p.costs) : moved(p.costsDown, p.costs)} (otra cifra: ${other}), desde ${p.from}`;
      }
      let said = "";
      if (pay) {
        if (p.otherYears) said = ` y el sueldo de ${p.otherYears} ${moved(pay.down, pay.size)}`;
        else if (!second) said = ` y ${who} ${pay.flat ? "no cambió" : p.whose === "yours" ? moved(pay.down, pay.size) : after(pay, p.costsDown)}`;
        else if (second.equal) said = ` y el sueldo ${after(pay, p.costsDown)} ${p.apart ? "según las dos cifras, de fechas distintas" : "según las dos cifras oficiales"}`;
        else said = ` y el sueldo ${after(pay, p.costsDown)} o ${after(second, pay.down)}, según dos cifras oficiales`;
      }
      return `${capital(p.inCountry)}, el coste de la vida ${moved(p.costsDown, p.costs)}${said}, desde ${p.from}`;
    },
    since: (from) => `Cambio desde ${from}, en porcentaje.`,
    colours: (p) => {
      const who = p.whose === "pay" ? "el sueldo" : p.whose === "example" ? "el sueldo de ejemplo" : "tu sueldo";
      return [
        `En negro, ${who}`,
        [...(p.more ? [`En naranja, lo que subió más que ${who}`] : []), ...(p.less ? [p.more ? "en azul, lo que subió menos" : `En azul, lo que subió menos que ${who}`] : [])].join("; "),
        p.split && p.same ? `En gris: ${EITHER}` : p.split ? "En gris: dos cifras oficiales de sueldo no coinciden" : p.same ? "En gris: casi igual" : "",
      ].filter(Boolean).join(". ");
    },
    bars: {
      /** The second count of this name is a raise before prices here, so it is named by whom it counts. */
      afterPrices: "Sueldo descontados los precios, todas las edades", allAges: "Sueldo: todas las edades",
      pay: (who) => `Sueldo: ${who}`,
      example: "Sueldo de ejemplo", average: "Sueldo medio", yours: "Tu sueldo",
      costs: "Coste de la vida", rent: "Solo alquiler", rentUrban: "Alquiler, solo zonas urbanas", homes: "Precio de las casas", homesUrban: "Casas, solo zonas urbanas",
      payment: "Cuota de hipoteca nueva", paymentUrban: "Cuota, solo zonas urbanas",
    },
    costsThen: (change) => `el coste de la vida entonces ${change}`,
    noNewer: (year) => `No hay cifra posterior a ${year}`,
    fell: (size) => `bajó ${size}`,
    up: (size) => `subió ${size}`,
    bar: (label, change) => `Barra de ${label}: ${change}`,
    footAverage: (who) => `Sueldo medio: ${lowerFirst(who)}`,
    footYours: "Tu sueldo es el que has escrito, antes de impuestos",
    footTitle: "Mi sueldo",
  },

  buy: {
    heading: "¿Puedes comprar esta casa?",
    home: { eur_per_sqm: "piso de 75 m²", jpy_per_sqm: "piso de 60 m²", chf_per_sqm: "piso de 75 m²", inr_per_sqft_carpet: "piso de 600 pies²", usd_typical_home: "casa típica", gbp_first_home: "casa típica de primera compra", eur_first_home: "primera vivienda típica", eur_average_home: "vivienda media", own_typed: "vivienda", pln_per_sqm: "piso de 75 m²", cad_median_home: "casa típica", sek_typical_home: "piso típico" },
    soldHome: "vivienda de 75 m²",
    costsAbout: (home, city, price, period) => `${capital(un(home))} ${home} en ${city} cuesta ${/[£₹]/.test(price) ? "unas" : "unos"} ${price} (${period}).`,
    aroundAbout: (home, city, price, period) => `${capital(un(home))} ${home} en ${city} y alrededores cuesta ${/[£₹]/.test(price) ? "unas" : "unos"} ${price} (${period}).`,
    appraisedSay: (home, city, price, period) => `Los tasadores valoraron ${un(home)} ${home} en ${city} en unos ${price} (${period}).`,
    lendersSay: (home, city, price, period) => `Los prestamistas valoraron ${un(home)} ${home} en ${city}, medido por dentro de las paredes, en unas ${price} (${period}).`,
    ownersSay: (city, price, period) => `Los propietarios de ${city} y alrededores valoran una casa típica en unos ${price} (${period}).`,
    homeOf: (price, city, size) => `Una casa de ${price} en ${city}${size ? `, unos ${size}` : ""}.`,
    homeIn: (city) => `Una casa en ${city}.`,
    greyBoth: (whose) => `En gris, un ejemplo: ${whose}, y un año de sueldo neto ahorrado.`,
    greySavings: "La cifra de ahorros en gris es un ejemplo: un año de sueldo neto.",
    greyPay: (whose) => `El sueldo en gris es un ejemplo: ${whose}.`,
    whoseCity: (p) => `el sueldo mediano a jornada completa de quienes viven ${p.usa ? "en y alrededor de" : "en"} ${p.city}, todas las edades (${p.year})`,
    whoseNation: (p) => `sueldo típico a jornada completa ${p.where}, ${p.from ? `de ${p.from} a ${p.to} años` : `hasta ${p.to} años`} (${p.year})`,
    whoseNationAnyHours: (p) => `sueldo medio ${p.where}, de ${p.from} a ${p.to} años, con jornada parcial y trabajo de parte del año (${p.year})`,
    whoseNationAll: (p) => `sueldo medio a jornada completa ${p.where}, todas las edades (${p.year})`,
    whoseIndia: (year) => `sueldo de asalariado de gran ciudad, todas las edades, media de las ciudades (${year})`,
    whoseAll: (p) => `sueldo medio a tiempo completo ${p.where}, todas las edades (${p.year})`,
    payStart: "Sueldo de ejemplo",
    startCity: (city, year) => `${city}, todas las edades, ${year}`,
    startYoung: (p) => `${p.nation}, ${p.ages} años, ${p.year}`,
    shortNation: { GBR: "R. Unido", USA: "EE. UU." },
    noPriceYet: (city) => `No tenemos un precio oficial de vivienda en ${city}, así que escríbelo tú.`,
    pendingPrices: (_source, city) => `Precios oficiales por ciudad aún sin autorizar · Escribe un precio para ${city}`,
    pendingDetail: (source) => `Los precios oficiales por ciudad (${source}) esperan permiso escrito antes de publicarse.`,
    typeHere: "Escribe un precio",
    typePrice: "Escribe el precio de la casa",
    typeRate: "Escribe el interés de tu préstamo",
    ownRate: "Interés del préstamo al año",
    noRate: (country) => `No podemos mostrar aquí un interés medio oficial de las hipotecas nuevas en ${country}, así que escribe el que te ofrece tu banco.`,
    reach: (most, city) => `Hoy este sueldo y estos ahorros dan para una casa de hasta unos ${most} en ${city}.`,
    reachNone: "Aún no cabe ninguna casa: la entrada y los gastos tienen que salir de los ahorros.",
    clearPrice: "Borrar",
    noCity: (country, city) => `Sin precios urbanos para ${country.object} · Mostrando ${city}`,
    cityCoverage: (priced, total) => `Precios por ciudad en ${priced} de ${total} países`,
    seeHomePrices: (total) => `Ver los ${total}`,
    country: "País",
    city: "Ciudad",
    field: {
      price: "Precio de la casa", pay: "Sueldo bruto al mes", savings: "Ahorros", monthly: "Ahorras cada mes", rent: "Tu alquiler al mes",
      second: "Sueldo bruto al mes de otra persona", debts: "Otros préstamos que pagas al mes", net: "Sueldo neto al mes", running: "Gastos de la casa al mes",
    },
    isYear: (month) => `¿Es un sueldo anual? = ${month} al mes`,
    payBasis: { label: "Tu sueldo es", gross: "Bruto", net: "Neto" },
    beforeTaxIs: (money) => `≈ ${money} brutos al mes`,
    homeSize: {
      ownerHomes: (rooms, bedrooms, year) => `Las viviendas en las que viven sus dueños aquí suelen tener ${rooms ? `${rooms} habitaciones (cocina incluida) y ` : ""}${bedrooms} dormitorios · ${year}`,
      certifiedHomes: (size, place, year, flats) => `Todas las viviendas con certificado energético en ${place} miden de media ${size}${flats ? ` (pisos: ${flats})` : ""}, no solo las de quienes compran por primera vez · ${year}`,
      soldMean: (size, year) => `Las viviendas vendidas aquí en ${year} medían de media ${size}; el precio es el de una vivienda de ese tamaño`,
      soldMedian: (size, rooms, year) => `La mitad de los pisos vendidos aquí en ${year} medían menos de ${size}${rooms ? `, con ${rooms} habitaciones sin contar la cocina lo más habitual` : ""}; el precio es el de ${size}`,
      ownerHomesEngland: (size, year) => `Las viviendas en las que viven sus dueños en Inglaterra miden de media ${size}, todos los dueños; no hay cifra oficial para quien compra por primera vez · ${year}`,
      allHomes: (size, place, year) => `Una vivienda típica en ${place} mide ${size}, contando todas las viviendas, no solo las vendidas · ${year}`,
      flats: (rooms, place, year) => `Un piso típico en ${place} tiene ${rooms} habitaciones y cocina · ${year}`,
      noneExample: (size) => `No hemos encontrado un tamaño oficial de las viviendas vendidas aquí; usamos ${size} como ejemplo`,
      none: "No hemos encontrado un tamaño oficial de las viviendas vendidas aquí",
    },
    writeLike: (like) => `Escríbelo entero, como ${like}`,
    rateLike: (like) => `Escribe un interés anual por debajo del 30 %, como ${like}`,
    more: "Cambiar ahorro, segundo sueldo, deudas o hipoteca",
    rate: "Interés",
    rateNow: (rate) => `Interés *${rate}* al año`,
    startFrom: "Partir de",
    average: (period) => `Media de ${period}`,
    mark: (label, rate) => `${label}: ${rate}`,
    backTo: (label, rate) => `Recuperar: ${label}, ${rate}`,
    loanYears: "Años para pagar la hipoteca",
    yearsOption: (n, text) => `${text} ${one(n) ? "año" : "años"}`,
    repayShare: "Parte de la hipoteca que devuelves el primer año",
    studentLoan: "Préstamo estudiantil",
    noStudentLoan: "Ninguno",
    planOption: (name, rate, over) => `${name}: ${rate} del sueldo por encima de ${over} al año`,
    planNote: "Sale de tu propio sueldo, no del de una segunda persona.",
    checkFigure: "Revisa la cifra marcada.",
    targetHome: (home, city) => `${capital(home.replace(/^piso\b/, "piso típico"))} en ${city}`,
    ticketVerdict: { better: "A tu alcance", worse: "Fuera de tu alcance", same: "Muy justo" },
    customHome: (city) => `Tu vivienda objetivo en ${city}`,
    resetPrice: "Usar precio típico",
    adjust: (label) => `Ajustar ${lowerFirst(label)}`,
    share: "Compartir resultado",
    shared: "Guardado",
    flipsBlue: (city, price) => `Encaja en ${city} (${price})`,
    loanFitsCity: (city, price) => `Hipoteca viable en ${city} (${price})`,
    trendSplit: {
      easierNational: (city) => `A nivel nacional aflojó desde 2019; ${city} sigue sin encajar.`,
      harderNational: (city) => `A nivel nacional subió desde 2019; ${city} sí encaja.`,
    },
    loanLabel: { none: "Hipoteca", gbp: "Hipoteca necesaria", usd: "Hipoteca, impuesto y seguro al mes", other: "Cuota al mes" },
    noLoan: "Sin hipoteca",
    savingsCover: "te basta con tus ahorros",
    swissTest: (counted, limit) => `el banco prueba con un interés más alto, ${counted} al mes; suele poner el tope en ${limit}`,
    canTest: (counted, limit) => `el banco prueba con un interés más alto, ${counted} al mes; suele poner el tope en ${limit}`,
    stopAt: (limit) => `el tope habitual de la cuota es ${limit} al mes`,
    stopAtLoan: (limit) => `los bancos suelen prestar hasta ${limit}`,
    cashNeeded: "Dinero que necesitas",
    cashStill: "Dinero que te falta",
    youHave: (p) => `tienes ${p.savings}${p.need ? ` de ${/[£₹]/.test(p.need) ? "las" : "los"} ${p.need} para entrada, impuestos y gastos` : ""}${p.wait ? `; tardarías ${p.wait}` : ""}`,
    shortMonth: "Te falta cada mes",
    leftMonth: "Te queda para vivir al mes",
    costWords: { loan: "la hipoteca", tax: "el impuesto", insurance: "el seguro", upkeep: "el mantenimiento", debts: "otros préstamos" },
    afterCosts: (p) => `${p.short ? "el sueldo neto no cubre" : "tras"} ${p.list}${p.uk ? ", sin contar el impuesto municipal" : ", una vez comprada"}`,
    afterStudentLoan: (plan) => `; el préstamo estudiantil (${plan}) sale antes del sueldo`,
    stampIn: (costs, estimate) => `; incluye ${costs} de timbre y registro del estado${estimate ? ", una estimación" : ""}`,
    lookAt: "Qué mirar",
    views: { rent: "¿Y alquilar?", time: "Con los años", near: "Más baratas" },
    verdict: {
      tooBig: (p) => {
        const pay = p.example ? (p.salaried ? "el sueldo medio de un asalariado" : "el sueldo medio") : "este sueldo";
        if (!p.short) return `No. La hipoteca es demasiado grande para ${pay}.`;
        return p.example ? `No. La hipoteca es demasiado grande para ${pay}, y faltan ${p.short} en ahorros.` : `No. La hipoteca es demasiado grande para este sueldo, y te faltan ${p.short} en ahorros.`;
      },
      noLoanNoUpkeep: (p) => `Sí, sin hipoteca, pero ${p.example ? (p.salaried ? "el sueldo medio de un asalariado" : "el sueldo medio") : "este sueldo"} no cubre el mantenimiento.`,
      noLoan: (example) => (example ? "Sí. Con un año de ahorros basta, sin hipoteca." : "Sí. Con tus ahorros basta, sin hipoteca."),
      tooDear: (example) => `No. Costaría más al mes que ${example ? "el sueldo neto medio" : "lo que cobras neto"}.`,
      stretch: (p) => {
        const pay = p.salaried ? "el sueldo medio de un asalariado" : "el sueldo medio";
        if (p.example) return p.short ? `Muy justo con ${pay}, incluso tras ahorrar ${/[£₹]/.test(p.short) ? "las" : "los"} ${p.short} que faltan.` : `Posible con ${pay} y un año de ahorros, pero muy justo.`;
        return p.short ? `Muy justo, incluso cuando ahorres ${/[£₹]/.test(p.short) ? "las" : "los"} ${p.short} que faltan.` : "Posible, pero muy justo.";
      },
      notYet: (p) =>
        p.example ? `Todavía no. ${p.salaried ? "El sueldo medio de un asalariado" : "El sueldo medio"} basta, pero faltan ${p.short} en ahorros.` : `Todavía no. Te faltan ${p.short} en ahorros.`,
      yes: (p) => (p.example ? `Sí, con ${p.salaried ? "el sueldo medio de un asalariado" : "el sueldo medio"} y un año de ahorros.` : "Sí, con este sueldo y estos ahorros."),
    },
    typeRent: "Escribe un alquiler para comparar comprar y alquilar",
    averageRent: (own, rent) => `Comprar esta casa cuesta ${own} al mes; un piso de dos dormitorios se alquila por ${rent}`,
    /** The Dutch and Irish rent: a city's average, the same whatever the price. */
    cityAverageRent: (own, rent, city, renters) =>
      renters ? `Comprar esta casa cuesta ${own} al mes; los hogares que alquilan en ${city} pagan ${rent} al mes (la cifra del medio)` : `Comprar esta casa cuesta ${own} al mes; un contrato de alquiler nuevo en ${city} cuesta de media ${rent} al mes`,
    sameRent: "Alquilar cuesta al mes lo mismo que comprar",
    rentDiff: (diff, less) => `Alquilar cuesta ${diff} ${less ? "menos" : "más"} al mes que comprar`,
    rentLine: (p) => {
      const costs = p.usa ? `${p.loan ? "hipoteca, " : ""}impuesto, seguro y mantenimiento, sin suministros,` : p.loan ? "hipoteca y mantenimiento" : "solo mantenimiento, porque no hay hipoteca,";
      const against = {
        yours: "a tu alquiler",
        average: `al alquiler medio de un piso de dos dormitorios (${p.period})`,
        asking_same_size: "al alquiler medio que se pide por un piso del mismo tamaño",
        three_bed_bills: "al alquiler mediano, con suministros, que pagan hoy los inquilinos por una casa de tres dormitorios",
        three_rooms: "al alquiler de 3 habitaciones",
        renters_pay: "lo que pagan los hogares inquilinos de la ciudad, el valor central tras las ayudas al alquiler",
        new_tenancies: "el alquiler medio de los contratos nuevos",
        all_leases: `al alquiler mediano declarado en la renta para contratos nuevos y vigentes (${p.period})`,
        new_leases: `al alquiler mediano por m² en nuevos contratos (${p.period})`,
        two_bed_cma: `al alquiler medio de un piso de dos habitaciones en el área metropolitana (${p.period})`,
        net_stock: `al alquiler neto medio de todo el parque, incluida vivienda pública y cooperativa (${p.period})`,
      }[p.against];
      return `Coste al mes en ${p.city}, en ${p.currency}: ${costs} frente ${against}${p.scaled ? ", ajustado a tu precio" : ""}.`;
    },
    noRent: (city) => `No hemos encontrado un dato oficial de alquiler para ${city}.`,
    noRentWhy: { SWE: "La oficina de estadística de Suecia publica el alquiler solo por metro cuadrado y sus precios de pisos no dan el tamaño, así que escribe el alquiler que pagarías." },
    buyRow: "Comprar",
    rentRow: "Alquilar",
    buyKey: (loan) => (loan ? "Comprar: préstamo y gastos" : "Comprar: gastos"),
    rentKey: "Alquilar: el alquiler",
    differentHomes: "La primera casa suele ser más grande que un piso de dos dormitorios. Escribe el alquiler de una como esta para ver qué sale mejor con los años.",
    otherHomes: "Ese alquiler es lo que pagan en general los inquilinos de la ciudad, no el de una casa como esta. Escribe el alquiler de una como esta para ver qué sale mejor con los años.",
    rateSaid: {
      yours: (rate) => `Interés de la hipoteca: ${rate} al año, tu propia cifra.`,
      usa: (rate, period) => `Interés de la hipoteca: ${rate} al año, media de EE. UU. de las nuevas hipotecas convencionales de compra, ${period}, para todas sus ciudades.`,
      gbr: (rate, period) => `Interés de la hipoteca: ${rate} al año, media británica a tipo fijo 5 años con esta entrada, ${period}.`,
      national: (rate, period) => `Interés de la hipoteca: ${rate} al año, media nacional de las nuevas hipotecas, ${period}.`,
    },
    earnLabel: "Si alquilas, los ahorros van a",
    earnName: { fund: "Fondo de acciones", provident: "Fondo de previsión", account: "Cuenta de ahorro" },
    earnSaid: (p) => `${p.name}: ${p.rate} al año antes de impuestos, ${p.from} (${p.period}).`,
    earnFromOwn: { fund: "el depósito a plazo nuevo medio", account: "el depósito a plazo nuevo medio" },
    earnFrom: {
      DEU: { fund: "el ejemplo del Ministerio de Finanzas para fondos", account: "la media de los nuevos depósitos a plazo" },
      GBR: { fund: "la hipótesis media del regulador para cuentas sin impuestos", account: "la media de los bonos fijos a un año" },
      USA: { fund: "la previsión para las acciones de EE. UU. a 10 años", account: "la media de los depósitos a 12 meses" },
      CHE: { fund: "la estimación de Hacienda para participaciones de fondos", account: "la media de los depósitos a dos años" },
      IND: { fund: "el interés del Employees’ Provident Fund: sobre todo bonos, no acciones", account: "la media de los nuevos depósitos a plazo" },
      ESP: { fund: "la media a 10 años de los fondos europeos de acciones tras comisiones", account: "la media de los nuevos depósitos a plazo" },
      PRT: { fund: "la media a 10 años de los fondos europeos de acciones tras comisiones", account: "la media de los nuevos depósitos a plazo" },
      CAN: { fund: "la guía a largo plazo de los planificadores financieros canadienses para acciones", account: "la media de los depósitos garantizados a un año" },
      AUT: { fund: "la media a 10 años de los fondos europeos de acciones tras comisiones", account: "la media de los nuevos depósitos a plazo" },
      POL: { fund: "la media a 10 años de los fondos europeos de acciones tras comisiones", account: "la media de los nuevos depósitos a plazo hasta 1 año" },
      SWE: { fund: "el estándar sueco de previsión de pensiones para acciones globales", account: "la media de los nuevos depósitos a plazo hasta 1 año" },
    },
    wins: (p) => {
      const start = p.counting ? "Contando los gastos de compra y lo que podrían rendir tus ahorros, si" : "Si";
      const end = p.years === null ? `alquilar y ahorrar la diferencia sigue saliendo mejor después de ${p.horizon} años.` : `comprar sale mejor que alquilar y ahorrar la diferencia al cabo de ${p.years === 1 ? "un año" : `${p.yearsText} años`}.`;
      return `${start} precios y alquileres suben un ${p.rise} al año, ${end}`;
    },
    fromDayOne: "Es tuya desde el primer día",
    noLoanLine: "Tus ahorros pagan todo el precio, así que no hay hipoteca que devolver.",
    timeHeading: (p) => {
      const lead = p.sure ? "" : "Si te dieran esta hipoteca: ";
      if (p.share !== null) return `${lead}${p.sure ? "El" : "el"} ${p.share} es tuyo ${p.fromStart ? "desde el primer día" : "a los 15 años"}; el resto puede seguir como hipoteca`;
      return `${lead}${p.sure ? "Toda" : "toda"} tuya al cabo de ${p.yearsText} ${one(p.years) ? "año" : "años"}`;
    },
    timeLine: (rate) => `Tu parte del precio de la casa cada año, si el precio y el interés del ${rate} no cambian.`,
    riseIf: (p) =>
      `${p.years ? `Si el interés sube al ${p.rate} al cabo de ${p.yearsText} años` : `Si el interés sube al ${p.rate}`}, la hipoteca costaría *${p.payment} al mes, ${p.more} más* que ${/[£₹]/.test(p.first) ? "las" : "los"} ${p.first} del principio.`,
    riseLeft: (sum) => `Te quedarían ${sum} para vivir, con el sueldo de hoy.`,
    riseShort: (sum) => `Te faltarían ${sum} al mes, con el sueldo de hoy.`,
    riseNothing: (p) =>
      p.usa ? "Si los intereses suben más adelante, a ti no te cambia nada: la hipoteca habitual aquí mantiene su interés los 30 años." : `Si el interés sube al ${p.rate}, a ti no te cambia nada: esta hipoteca se termina de pagar antes de que su interés pueda cambiar.`,
    yearReadout: (year, share, owed) => `Año ${year}: *${share} tuyo*, ${owed} por pagar`,
    shareChart: (today, last, span) => `Tu parte de la casa, año a año: ${today} hoy, ${last} al cabo de ${span} años`,
    stillOwed: "Por pagar",
    yours: "Tuyo",
    today: "Hoy",
    spanYears: (text) => `${text} años`,
    yearsAfter: "Años desde la compra",
    yearValue: (year, share) => `Año ${year}: ${share} tuyo`,
    noCheaper: "Ninguna ciudad más barata de nuestra lista encaja con este sueldo",
    cheaperStill: (city) => `${city} es aún más barata, y también sería un sí`,
    averageCould: (city) => `Con el sueldo medio y un año de ahorros se podría comprar hoy en ${city}`,
    youCould: (city) => `Hoy podrías comprar en ${city}`,
    payCovers: (p) => `${p.example ? "El sueldo medio" : "Tu sueldo"} ya cubre la hipoteca en ${p.here}; ${p.there} es más barata`,
    nearest: (p) => `${p.city} es la ciudad más cercana donde ${p.example ? "el sueldo medio" : "tu sueldo"} podría cubrir la hipoteca, una vez ahorrada la entrada`,
    checkedYours: (cities, n) => `Hemos mirado cuánto costaría una casa como la tuya en ${cities} ${n === 1 ? "ciudad más" : "ciudades más"}.`,
    checked: (home, cities, n) => `Hemos mirado el precio de ${un(home)} ${home} en ${cities} ${n === 1 ? "ciudad más" : "ciudades más"}.`,
    /** On the share ticket, where the pay or savings are the example's. */
    ticket: { pay: "Sueldo de ejemplo", savings: "Ahorros de ejemplo", yearSaved: "un año de sueldo neto" },
    nearYours: (p) =>
      `Tu precio, y lo que costaría una casa parecida en otro sitio: ajustado según el precio típico de cada ciudad${p.dated ? " en el año indicado" : ""}, en ${p.currency}. Distancia en línea recta desde ${p.city}.`,
    nearTypical: (p) =>
      `${p.by === "owners" ? "Valor de una casa típica según los propietarios, ciudad y alrededores" : p.by === "lenders" ? `Valoración de ${un(p.home)} ${p.home} por los prestamistas` : p.by === "appraised" ? `Valor tasado de ${un(p.home)} ${p.home}` : `${p.whole || /(típic|medi)[oa]\b/i.test(p.home) ? "Precio" : "Precio típico"} de ${un(p.home)} ${p.home}`}, en ${p.currency}${p.dated ? ", en el año indicado" : ""}. Distancia en línea recta desde ${p.city}.`,
    footNote: "Límite del banco, sueldo neto y mantenimiento: estimaciones, no una oferta",
    footTitle: "Cómo se calcula",

    loanTitle: "La hipoteca",
    testTitle: "La prueba del banco",
    test: {
      DEU: () => "La cuota es el interés más la parte que se devuelve.",
      GBR: () => "Los bancos británicos miran el tamaño del préstamo frente a tu sueldo anual. Los préstamos de más de 4,5 veces el sueldo se consideran altos; algunos bancos los conceden.",
      USA: (city) => `La cuota de una hipoteca a 30 años, más el impuesto sobre la casa y el seguro de ${city}. El banco no cuenta el mantenimiento.`,
      CHE: (_, rate) => `Los bancos suizos no prueban con el interés de hoy. Cuentan un interés del ${rate}, o el tuyo si es mayor, más el mantenimiento y la devolución de parte del préstamo.`,
      IND: () => "La cuota de la hipoteca.",
      ESP: () => "La cuota frente al sueldo neto, según la recomendación de prudencia del banco central.",
      PRT: () => "La cuota frente al sueldo neto, según el límite de 2026 del banco central.",
      CAN: (_, rate, n) => `Los bancos canadienses prueban la cuota con ${n.points} puntos porcentuales sobre tu interés, o al menos el ${rate}.`,
      AUT: () => "La cuota frente al sueldo neto, según la referencia de 2025 del regulador.",
      POL: (_, __, n) => `La cuota frente al sueldo neto, probada en un máximo de ${n.years} años según la guía del regulador.`,
      SWE: (_, __, n) => `Los intereses más la devolución del ${n.repay} del préstamo cada año, el mínimo legal para un préstamo alto.`,
      IRL: () => "Los bancos irlandeses miran el préstamo frente a tu sueldo anual bruto: quien compra por primera vez suele poder pedir hasta 4 veces ese sueldo.",
      own: () => "La cuota del préstamo, devuelto en cuotas mensuales iguales.",
    },
    timesLimit: (times, afterDebts, limit) => `El límite habitual es ${times} veces tu sueldo anual${afterDebts ? ", tras restar otros préstamos" : ""}: ${limit}.`,
    beforeTax: "sueldo antes de impuestos",
    takeHome: "sueldo neto",
    comfortable: (share, most, pay) => `Hasta el ${share} del ${pay} vas con holgura; hasta el ${most}, muy justo.`,
    mostStop: (share, pay) => `La mayoría de los bancos ponen el tope en el ${share} del ${pay}.`,
    allDebtsMost: (share) => `Sumando todas las demás deudas, como mucho el ${share}.`,
    limitAll: (p) => `Tu límite es de ${p.limit} al mes: el ${p.share} del ${p.pay} para todas las deudas, menos tus ${p.debts} de otros préstamos.`,
    limitShare: (p) => `Tu límite es de ${p.limit} al mes: el ${p.share} del ${p.pay}${p.lessDebts ? ", menos otros préstamos" : ""}.`,
    debtsOff: (debts, first) => `Tus otros préstamos, ${debts} al mes, ${first ? "se restan primero de tu sueldo" : "ocupan parte del límite"}.`,
    nothingToLive: "La hipoteca entra en el límite, pero no te quedaría nada para vivir.",
    needsPay: (p) =>
      `${p.comfortable ? "Para ir con holgura, esta" : "Esta"} casa pide ${p.own ? "que tu sueldo sea de" : "un sueldo de"} ${/[£₹]/.test(p.need) ? "unas" : "unos"} *${p.need} al mes* antes de impuestos${p.second ? `, además del segundo sueldo de ${p.second}` : ""}.`,
    loanAt: (p) => `Hipoteca: ${p.loan} al ${p.rate}${p.years ? ` a ${p.years} años` : ""}.${p.yours ? " Tu interés." : ""}`,
    cashTitle: "El dinero de entrada",
    cashFromSavings: (loan) => (loan ? "Los bancos casi nunca prestan la entrada ni los gastos de compra, así que ambos salen de tus ahorros." : "Tus ahorros pagan el precio y los gastos."),
    priceAndFees: (costs) => `El precio más ${costs} de impuestos y gastos.`,
    depositAndFees: (deposit, costs) => `Una entrada de ${deposit} más ${costs} de impuestos y gastos.`,
    allSavings: "Metemos todos tus ahorros, así pides menos. Guarda algo para reparaciones e imprevistos.",
    waitFor: (p) =>
      `Ahorrando ${p.example ? "por ejemplo " : ""}${p.monthly} al mes, lo reúnes en *${p.wait}*, si el precio no cambia.${p.stillBig ? " La hipoteca seguiría siendo demasiado grande." : ""}`,
    saySaving: "Di cuánto ahorras cada mes para ver cuánto tardas.",
    walesDeposit: "Gales no tiene rebaja de impuestos por primera casa. Se puede dar una entrada del 5\u00a0% con un interés más alto.",
    ukDeposit: "Los impuestos son los de quien compra por primera vez. Se puede dar una entrada del 5\u00a0% con un interés más alto.",
    usDeposit: "Hay entradas más pequeñas, con un coste extra.",
    swissCash: (sum) => `Al menos ${sum} tienen que salir de fuera de tu plan de pensiones de empresa.`,
    liveTitle: "Lo que queda para vivir",
    liveBands: (period) => `calculado con los tramos de impuestos de ${period}`,
    liveOecd: (period) => `estimado con las normas fiscales de ${period}`,
    liveBut: { IND: ", antes de las aportaciones al fondo de previsión", CHE: ", antes de las aportaciones al plan de pensiones de empresa", GBR: ", antes de las aportaciones a la pensión. Las ciudades escocesas usan el impuesto de Escocia", USA: ", antes del seguro médico. Se cuentan los impuestos del estado y de la ciudad", DEU: "", ESP: ". Se aplican los tramos autonómicos; Bilbao usa el régimen de Bizkaia", PRT: ". Tarifa general de adulto; no incluye rebajas juveniles ni deducciones por facturas", CAN: ". Se cuentan los impuestos federales y provinciales y las cotizaciones", AUT: ". Incluye la cuota de vivienda de Viena", POL: ". Tarifa general (mayores de 26 años); no incluye la exención para menores de 26", SWE: ". Se aplica el tipo medio municipal y regional" },
    liveOn: (how, but) => `Para comida, calefacción, transporte y todo lo demás. El sueldo neto es el de una persona soltera sin hijos, ${how}${but}.`,
    secondTaxed: "El segundo sueldo tributa por separado.",
    costIs: (usa) => `El coste de la casa es ${usa ? "impuesto, seguro y mantenimiento" : "solo mantenimiento, el 1\u00a0% del precio al año"}, una estimación, salvo que escribas el tuyo.`,
    withDeposit: "Esto es con la entrada completa ya ahorrada.",
    addsTitle: "Cómo salen las cuentas",
    sum: {
      price: "Precio de la casa", fees: "+ Impuestos y gastos", savings: "− Tus ahorros", toSave: "− Por ahorrar", loan: "= Hipoteca", left: "= Ahorro que sobra, sin hipoteca",
      takeHome: "Sueldo neto al mes", payment: "− Cuota de la hipoteca", costsUsa: "− Impuesto, seguro, mantenimiento", upkeep: "− Mantenimiento de la casa", debts: "− Otros préstamos",
      leftUk: "= Queda, sin el impuesto municipal", leftMonth: "= Queda cada mes",
    },
    mostTitle: "Lo máximo que puedes pagar",
    mostNoPay: (most, city) => `Sin sueldo, ningún banco presta. Solo con tus ahorros puedes comprar en ${city} una casa de hasta ${/[£₹]/.test(most) ? "unas" : "unos"} *${most}*.`,
    mostStretch: (most, stretch, city) => `Hoy, en ${city}, hasta ${/[£₹]/.test(most) ? "unas" : "unos"} *${most}* vas con holgura y hasta ${/[£₹]/.test(stretch) ? "unas" : "unos"} *${stretch}*, muy justo.`,
    mostLimited: (most, city, byPay) => `Lo máximo que puedes pagar hoy en ${city} son ${/[£₹]/.test(most) ? "unas" : "unos"} *${most}*; el límite lo ${byPay ? "pone tu sueldo" : "ponen tus ahorros"}.`,
    saveFirst: "Primero ahorra para la entrada.",
    mustCover: "Tus ahorros tienen que cubrir todo el precio, los impuestos y los gastos.",
    covers: (cash, pay) => `Tus ahorros cubren la entrada y los gastos de una casa de hasta ${cash}. Tu sueldo aguanta la hipoteca de una de hasta ${pay}, una vez ahorrada su entrada. Hoy manda la cifra más baja.`,
    guide: "Es una orientación, no una oferta de préstamo. Cada banco decide por su cuenta.",
    rateTitle: "El interés de la hipoteca",
    rateAverage: (from) => `Lo que cobra el banco al año por el dinero que debes. La media es de ${from}.`,
    rateFrom: {
      IND: (period) => `${period}, de las hipotecas nuevas en la banca comercial`,
      GBR: (period) => `${period}, de préstamos con interés fijo a 5 años. Con menos entrada cuesta más, así que cambia con tus ahorros hasta que lo pongas tú`,
      other: (period, product) => `${period}: ${product}`,
    },
    rateGermany: "Cuanta más entrada, suele ser más bajo. El control no sigue tus ahorros: ajústalo tú. Con un interés más bajo, este préstamo tarda más en pagarse, porque devuelves cada año un 2 % más el interés que te ahorras.",
    depositRate: (deposit, rate) => `Entrada del ${deposit}: ${rate}`,
    rateUsa: "Esta media es de préstamos convencionales nuevos para comprar vivienda (sin seguro público). Se publica por trimestres, así que tiene algunos meses. Tu interés puede ser distinto.",
    rateSwiss: (test) => `Los bancos te ponen a prueba con un ${test} más o menos. Por debajo, mover el control cambia lo que pagas, no su respuesta. La media es de los intereses que publican los bancos; el que acuerdes puede ser más bajo.`,
    rateIndia: "La mayoría de las hipotecas en India tienen interés variable, que puede cambiar después de comprar. Tu banco puede pedir más o menos que esta media, que no incluye a las entidades de financiación de vivienda.",
    rateNote: {
      BRA: "La media de Brasil deja fuera el ajuste por inflación o por tipo de referencia que la mayoría de los préstamos suma a la deuda, así que el coste real es mayor.",
      CHN: "La cifra de China es la media de los préstamos personales nuevos para vivienda en el último mes de cada trimestre.",
    },
    scoreTitle: (germany) => (germany ? "¿Importa mi puntuación de crédito (SCHUFA)?" : "¿Importa la puntuación de crédito?"),
    schufa: "Los bancos pueden consultarla antes de prestar. La puntuación de SCHUFA va de 100 a 999:",
    schufaBands: {
      top: { label: "776 o más", means: "Excelente: la mayor probabilidad de conseguir préstamo." },
      good: { label: "De 709 a 775", means: "Buena: probabilidad alta de préstamo." },
      fair: { label: "De 642 a 708", means: "Aceptable: aún hay bastantes opciones de préstamo." },
      low: { label: "Menos de 642", means: "Suficiente: puede costar más conseguir préstamo." },
      debts: { label: "Deudas impagadas registradas", means: "Sin puntuación hasta que se salden." },
    },
    schufaBand: (label, means) => `${label}: ${means}`,
    swissScore: "No. Los bancos suizos no usan ninguna puntuación para quien compra casa. Piden un extracto del registro de cobro de deudas de menos de seis meses. Una deuda abierta ahí hace poco probable el préstamo.",
    scoreOther: "A menudo sí: los bancos miran tu puntuación y pueden cobrar más si es baja. No tenemos una cifra oficial del interés para cada puntuación, así que no mostramos ninguna.",
    cheaperTitle: "Ciudades más baratas",
    cheaperText: (city) => `Si escribes un precio, cada una de las demás ciudades lo muestra ajustado según su precio típico frente al de ${city}. Es una estimación de una casa parecida, no el precio de una en venta.`,
    rentOrBuyTitle: "Alquilar o comprar",
    rentOrBuy: "Dos personas tienen el mismo dinero y gastan lo mismo cada mes. Una compra. La otra alquila y ahorra el resto. Buscamos el primer año en que quien compra, después de vender, tiene más.",
    assume: (rise, earn, sell) => `Suponemos que los precios y los alquileres suben un ${rise} al año, que los ahorros rinden un ${earn} y que vender cuesta un ${sell}. Son estimaciones.`,
    flat: (years, text) => `Si en cambio las casas no suben de precio: ${years === null ? "quien alquila sigue por delante" : `quien compra va por delante al cabo de ${text} ${one(years) ? "año" : "años"}`}.`,
    cityRent: {
      NLD: "El alquiler de la ciudad: lo que pagan al mes los hogares inquilinos, el valor central tras las ayudas al alquiler. La mayoría vive en vivienda social; un alquiler privado nuevo suele ser más alto.",
      FRA: "El alquiler de la ciudad: el alquiler por m² de los pisos en oferta, gastos incluidos (mapa de alquileres 2025).",
      IRL: "El alquiler de la ciudad: el alquiler mensual medio de los contratos nuevos registrados en el Residential Tenancies Board.",
      DEU: "El alquiler de la ciudad: la media por m² que se pide por las casas en oferta, sin calefacción ni otros suministros.",
      GBR: "El alquiler de la ciudad: alquiler medio de un piso de dos dormitorios. La primera casa suele ser más grande.",
      USA: "El alquiler de la ciudad: el alquiler mediano, con suministros, que pagan hoy los inquilinos por una casa de tres dormitorios.",
      CHE: "El alquiler de la ciudad: el típico de los inquilinos recientes.",
      ESP: "El alquiler de la ciudad: el mediano declarado en la renta para contratos vigentes y nuevos de pisos (todos juntos, no solo los nuevos).",
      PRT: "El alquiler de la ciudad: el mediano por m² en nuevos contratos de alquiler de los últimos 12 meses.",
      CAN: "El alquiler de la ciudad: el medio de un piso de dos habitaciones en el área metropolitana (Ottawa incluye Gatineau).",
      AUT: "El alquiler de la ciudad: el neto medio por m² en todos los alquileres de Viena, incluida vivienda municipal y cooperativa (sin gastos comunes). No hay alquileres oficiales separados para Graz ni Linz. Quien alquila hoy en el mercado libre suele pagar más.",
    },
    sourcesTitle: "Cada cifra, con su fuente y fecha",
    row: {
      price: (city) => `Precio de la casa en ${city}`,
      rent: (city) => `Alquiler en ${city}`,
      size: (city) => `Tamaño de la vivienda detrás del precio en ${city}`,
      rooms: (n) => `${n} habitaciones`,
      bedrooms: (n) => `${n} dormitorios`,
      flats: (size) => `pisos ${size}`,
      rate: "Interés",
      lendersValue: (city) => `Valoración de los prestamistas en ${city}, por dentro de las paredes`,
      ownersValue: (city) => `Valor de la casa en ${city} y alrededores, estimado por sus propietarios`,
      appraisedValue: (city) => `Valor tasado de la vivienda en ${city}`,
      pay: (who) => `Sueldo típico: ${who}`,
      cityPay: (city) => `Sueldo mediano a jornada completa en ${city}, todas las edades`,
      studentLoan: (plan) => `Devolución del préstamo estudiantil (${plan})`,
      above: (rate, over) => `${rate} del sueldo por encima de ${over} al año`,
      stamp_duty: "Impuesto de timbre del estado",
      registration: "Tasa de registro del estado",
      byPrice: (rates) => `${rates}, según el precio`,
      earns: (name) => `${name}, rentabilidad anual`,
      takeHome: "Sueldo neto",
      fromBands: "Según los tramos de impuestos",
      between: "Entre niveles de sueldo calculados con las normas fiscales",
      buyerTax: "Impuesto de compra, primera casa",
      buyerTaxWales: "Impuesto de compra (en Gales no hay rebaja por primera casa)",
      propertyTax: (city) => `Impuesto sobre la casa en ${city}`,
      ofValue: (share) => `${share} del valor de la casa al año`,
      insurance: (city) => `Seguro de hogar en ${city}`,
      buyTax: (city) => `Impuesto de compra en ${city}`,
      perSquareMetre: (price) => `${price} por m²`,
      perSquareFoot: (price) => `${price} por pie²`,
      threeRooms: (rent) => `${rent} por 3 habitaciones al mes`,
      aMonth: (sum) => `${sum} al mes`,
      aYear: (sum) => `${sum} al año`,
      none: "Ninguno",
      times: (n) => `${n} veces`,
    },
    rulesFor: { PRT: { buying_fees: "Tasa de escritura y registro de la propiedad" }, SWE: { buying_fees: "Tasas de traspaso y de prenda de la cooperativa de vivienda" }, CAN: { buying_fees: "Abogado, seguro de título y gastos de cierre" } },
    rules: {
      buying_cost_share: "Impuestos y gastos al comprar, sobre el precio", starter_price_limit: "Quien tiene menos de 35 años no paga impuesto de transmisión por su primera vivienda hasta",
      max_payment_share_net: "Máximo que puede llevarse el préstamo del sueldo neto", max_payment_share_gross: "Máximo que puede llevarse la casa del sueldo antes de impuestos",
      max_debt_share_gross: "Máximo que pueden llevarse la casa y todas las deudas del sueldo antes de impuestos", max_loan_income_multiple: "Préstamo máximo, en años de sueldo antes de impuestos",
      deposit_share: "Entrada, sobre el precio", loan_years: "Duración del préstamo", fix_years: "Años con el interés fijo", initial_repayment_share: "Parte del préstamo devuelta el primer año",
      test_rate: "Interés con el que te pone a prueba el banco", upkeep_share: "Mantenimiento al año, sobre el precio", buying_fees: "Gestiones legales, sin inspección ni comisiones del banco", notary_registry_share: "Notaría y registro, sobre el precio",
      agent_share: "Agencia, sobre el precio", closing_cost_share: "Gastos de compra, sobre el precio", stamp_duty_registration_share: "Impuesto de timbre y registro, sobre el precio",
      max_loan_share_upto_30l: "Préstamo máximo hasta ₹30 lakh, sobre el precio", max_loan_share_30l_75l: "Préstamo máximo de ₹30 a 75 lakh, sobre el precio", max_loan_share_over_75l: "Préstamo máximo de más de ₹75 lakh, sobre el precio",
      price_rent_growth: "Subida anual de precios y alquileres", savings_return: "Rendimiento anual de los ahorros", selling_cost_share: "Coste de vender, sobre el precio",
      stamp_duty_share: "Impuesto de sello por la compra, sobre el precio", registry_share: "Tasa del registro de la propiedad, sobre el precio",
      mortgage_lien_share: "Tasa de inscripción de la hipoteca, sobre el préstamo", notary_share: "Gastos de notaría y contrato, sobre el precio",
     
      max_loan_years_upto_35: "Plazo máximo del préstamo (hasta 35 años)", max_loan_years_over_35: "Plazo máximo del préstamo (más de 35 años)",
    },
    undated: "sin fecha en la página oficial",
    dateNote: "La fecha de una norma bancaria es la de la última vez que la comprobamos. El texto y la fuente de cada norma están en «Normas bancarias y gastos de compra», al final de esta página.",
    kindsTitle: "Qué significan Oficial y Estimación",
    kind: { official: "Oficial", market: "Mercado", estimate: "Estimación" },
    kinds: (uk) =>
      `*Oficial*: un organismo público o un banco central. *Estimación*: un supuesto o una cifra calculada por nosotros. No se cuentan: ${uk ? "el impuesto municipal, los gastos de comunidad" : "los gastos de comunidad"}, la mudanza ni la energía.`,
  },
  longView: {
    switchLabel: "Comparar con",
    parents: (year) => `Cuando empezaron tus padres (${year})`,
    sinceLower: (year) => `desde ${year}`,
    cardLine: "de sueldo medio de todos los asalariados por una vivienda",
    scopeLine: "Precio de la vivienda frente al sueldo medio de todos los asalariados, no solo de los jóvenes. No incluye tipos de interés ni alquiler.",
    allWorkers: "Sueldo medio, todos los asalariados",
    noFigureCard: (from, year, noPay) => `Sin dato de ${from}: los precios oficiales empiezan en ${year}${noPay ? ", y no hay serie oficial de sueldo medio" : ""}`,
    noFigureNone: (from, hasHomes) => `Sin dato de ${from}: ${hasHomes ? "no hay serie oficial de sueldo medio" : "no hay serie oficial de precios de vivienda"}`,
    backTo: (year) => `Volver a ${year}`,
    exampleNote: (n, year) => `Empezamos cada país con una vivienda de ${n} años de sueldo en ${year}, para comparar los países con justicia.`,
    fact: (title, inCountry, value, was, from) => `${title}: ${inCountry}, una vivienda cuesta ${value} de sueldo medio (${was} en ${from}).`,
    factYear: (inCountry, year, value) => `En ${year}, ${inCountry}, una vivienda costaba ${value} de sueldo medio.`,
    since: (year) => `Desde ${year}`,
    title: (more, total, year) => `Desde ${year}, una vivienda cuesta más años de sueldo en ${more} de ${total} países`,
    scope: (n, from) => `Precio de la vivienda en años de sueldo medio, todos los asalariados · Vivienda de ejemplo en todas partes: ${n} años de sueldo en ${from}`,
    fromTo: (start, now) => `${start} → ${now} años`,
    more: (year) => `Una vivienda cuesta más años de sueldo que en ${year}`,
    less: (year) => `Una vivienda cuesta menos años de sueldo que en ${year}`,
    same: (year) => `Más o menos igual que en ${year}, dentro del 1 %`,
    later: (year) => `Sin cifra desde ${year}: una serie oficial empieza más tarde`,
    noFigure: "Sin cifra",
    homesFrom: (year) => `Los precios de vivienda empiezan en ${year}`,
    payNone: "sin serie oficial de sueldo medio",
    homesNone: "sin serie de precios de vivienda",
    sources: "Banco de Pagos Internacionales, Organización para la Cooperación y el Desarrollo Económicos (OCDE)",
    whose: (from) =>
      `Aquí el sueldo es el salario anual medio de todos los asalariados a tiempo completo, de todas las edades, de la Organización para la Cooperación y el Desarrollo Económicos (OCDE): ninguna serie oficial de sueldos de jóvenes llega hasta ${from}. Los precios son los de la vivienda residencial del Banco de Pagos Internacionales. Ambos en moneda local a precios de cada año; los años de sueldo los calculamos nosotros con los dos.`,
  },
  split: {
    label: "Comprar solo o con alguien",
    solo: "Solo",
    two: "A medias",
    line: "A medias: tu pareja o compañero de piso gana y ahorra lo mismo que tú (o el sueldo de la segunda persona en «Cambiar ahorro mensual»). El préstamo, la entrada y los gastos se reparten a partes iguales.",
    kicker: "Para los dos juntos",
    each: (payment, cash) => `Cada uno: ${payment} al mes de préstamo y mantenimiento, y ${cash} del efectivo necesario.`,
    eachNoLoan: (cash, upkeep) => `Cada uno: ${cash} del efectivo necesario y ${upkeep} al mes de mantenimiento.`,
  },
  move: {
    instead: (name) => `Aquí lo tienes para ${name}; toca un país para cambiar.`,
    view: "¿Mudarte?",
    pay: "Sueldo mensual bruto, el mismo en las dos ciudades",
    from: "Desde",
    to: "A",
    heading: (there, more) => `En ${there} te quedan ${more} más al mes`,
    same: (a, b) => `En ${a} y en ${b} te queda más o menos lo mismo al mes`,
    line: (p) => `Lo que queda al mes: sueldo neto menos ${p.rent}, con el mismo sueldo de ${p.pay} brutos al mes${p.split ? ", con el alquiler a medias" : ""}.`,
    key: "Queda tras impuestos y alquiler",
    parts: (net, rent) => `Neto ${net} · alquiler ${rent}`,
    left: (v) => `quedan ${v}`,
    short: (v) => `faltan ${v}`,
    rent: {
      GBR: "el alquiler medio de una vivienda de dos dormitorios",
      USA: "el alquiler mediano, con suministros, que pagan los inquilinos por tres dormitorios",
      CHE: "el alquiler medio de un piso de 3 habitaciones",
      ESP: "el alquiler mediano declarado a Hacienda",
      CAN: "el alquiler medio de un piso de dos dormitorios",
      IRL: "el alquiler medio de los contratos nuevos",
    },
    taxSame: (where) => `Los impuestos no cambian de una ciudad a otra ${where}; solo cambia el alquiler.`,
    taxRegion: "Los impuestos siguen al estado, la provincia, el cantón o la comunidad de cada ciudad, calculados según la ley: una estimación.",
    missing: (list) => `Sin alquiler oficial para ${list}, así que no se incluyen.`,
    none: (where, why) =>
      ({
        perSqm: `Sin comparación ${where}: los alquileres oficiales de sus ciudades son por metro cuadrado y habría que suponer un tamaño de piso.`,
        benefit: `Sin comparación ${where}: su alquiler oficial por ciudad es lo que pagan todos los hogares inquilinos tras las ayudas, no el alquiler de un piso al que puedas mudarte.`,
        none: `Sin comparación ${where}: no encontramos un alquiler mensual oficial para sus ciudades.`,
        one: `Sin comparación ${where}: solo una ciudad tiene alquiler mensual oficial.`,
      })[why],
  },
  link: {
    shared: (reach) => `Alguien ha compartido este cálculo contigo: esta vivienda ${reach ? "estaba" : "no estaba"} a su alcance. Escribe tu sueldo y tus ahorros.`,
    ticket: (host) => `Prueba tu ciudad: ${host}`,
    text: (city, verdict) => `${city}: ${verdict} Prueba tu ciudad:`,
  },
};

export const esPages: PagesDictionary = {
  meta: {
    job: { title: "Encontrar empleo · Starting Out Atlas", description: (countries) => `¿Cuesta más que en 2019 que la gente joven encuentre trabajo? ${countries} países, cada uno comparado con su propio 2019.` },
    paid: { title: "Tu sueldo · Starting Out Atlas", description: (countries) => `¿Han aguantado los sueldos el coste de la vida, el alquiler y el precio de las casas desde 2019? ${countries} países, cada uno comparado con su propio 2019, en dinero.` },
    home: { title: "Tener casa · Starting Out Atlas", description: (countries) => `¿Puede una persona joven permitirse aún una vivienda? Precios y préstamos frente al sueldo desde 2019, y desde que empezaron tus padres, en ${countries} países.` },
    credits: { title: "Créditos y licencia · Starting Out Atlas", description: "De quién son las cifras, con qué condiciones y cómo puedes usar esta web." },
    notFound: { title: "Página no encontrada · Starting Out Atlas", description: "No hay ninguna página en esta dirección." },
    imageAlt: "Starting Out Atlas: ¿es más difícil empezar la vida adulta que en 2019?",
  },
  notFound: { heading: "Página no encontrada", text: "No hay ninguna página en esta dirección: elige arriba Encontrar empleo o Tu sueldo." },
  footer: {
    line: "Estadísticas oficiales, cada país frente a su propio 2019.",
    updated: (date) => `Datos actualizados el ${date}.`,
    sources: "Hecho con cifras publicadas por la oficina laboral de la ONU, el Banco Mundial, la OCDE, Eurostat, el Banco de Pagos Internacionales, las oficinas nacionales de estadística y otros organismos públicos. Cada gráfico nombra las suyas.",
    licence: "© 2026 Gaurav Hada. Gratis para aprender y otros usos no comerciales, citando la autoría; el uso comercial requiere permiso previo por escrito.",
    credits: "Créditos y licencia",
    codeLicence: "Licencia del código",
    contentLicence: "Licencia del contenido",
    follow: "Sigue las novedades:",
  },
  method: "Método completo y todas las fuentes",
  /** The countries tested and left out, folded under the method. */
  missing: {
    title: "Países y datos que faltan",
    intro: "El 25 de diciembre de 2026 se probaron otros ocho países y se dejaron fuera. «Falta» quiere decir que nuestras pruebas de ese día no lo encontraron, no que el país no publique nada; una nueva publicación puede cambiarlo.",
    country: "País",
    what: "Qué falta",
    know: "¿Conoces estos datos?",
    rows: {
      DNK: "Una cifra de 2025 comparable con la de 2019 (en 2025 cambió la forma de contar); un recuento oficial de vacantes. Además, sus dos datos oficiales de sueldos no coinciden.",
      BEL: "Una cifra de 2025 de la segunda fuente oficial sobre sueldos. Con las cifras que hay, las dos fuentes dan respuestas opuestas.",
      FIN: "Un recuento fiable de las personas de 15–24 años que llevan un año o más buscando trabajo, para 2019 y para el último año.",
      CZE: "Una cifra de 2022, un año que falta en uno de sus conjuntos de datos. Además, sus dos datos oficiales de sueldos no coinciden.",
      NOR: "Un recuento de las personas de 15–24 años que llevan un año o más buscando trabajo que se publique y no se oculte.",
      KOR: "Un recuento de las personas de 15–24 años que llevan un año o más buscando trabajo que se publique y no se oculte; un recuento de la oficina laboral de la ONU (OIT) de las personas de 15–24 años que ni trabajan ni estudian.",
      NZL: "Una cifra de 2025 de las personas de 15–24 años que llevan un año o más buscando trabajo.",
      AUS: "Un índice oficial anual de alquileres que llegue a 2025: no apareció ninguno por las vías probadas.",
    },
  },
  jobNotes: {
    dates: { label: "Fechas", text: "Cada cifra es la última oficial y lleva su fecha. Las cifras mensuales y trimestrales son la media de los últimos cuatro trimestres, para que cada estación cuente una vez. Algunos países se quedan antes: su cifra es anual o cambió la encuesta." },
    who: (per) => ({ label: `Quiénes son las ${per} personas`, text: `Todas las de esa edad, estudiantes incluidos. Cada grupo de edad tiene sus propias ${per}, así que las dos cifras no se pueden sumar; las personas sí.` }),
    news: { label: "Por qué las noticias dan cifras más altas", text: "Las noticias suelen dar la tasa de paro: de quienes trabajan o buscan trabajo, cuántos lo buscan. Nosotros contamos sobre todas las personas de esa edad. Muchos estudiantes no hacen ninguna de las dos cosas, así que nuestra cifra es menor, con las mismas encuestas." },
    looking: { label: "Buscar trabajo", text: "Sin empleo, con disponibilidad para empezar y habiendo buscado en las últimas cuatro semanas. Quien tiene aunque sea una hora de trabajo pagado a la semana cuenta como ocupado. El titular cuenta los países con una encuesta hecha igual. Estados Unidos y Canadá cuentan además a quienes están despedidos temporalmente. Estados Unidos y el Reino Unido preguntan a partir de los 16 años." },
    care: (countries) => ({ label: "Compara con cuidado", text: `${countries}: la encuesta cambió después de 2019, así que parte del cambio puede venir de ahí. La oficina de estadística británica avisa de que sus cifras desde 2023 son menos fiables.` }),
    openJobs: { label: "Vacantes", text: "La media de cuatro trimestres, o del año natural, según la encuesta a empresas de cada país. Quienes buscan trabajo tienen cualquier edad desde los 15 o 16 años. La agencia de empleo alemana cuenta más personas por cada vacante porque incluye a todas las que están apuntadas, no solo a las que han buscado en las últimas cuatro semanas. España y Portugal declaran muchas menos vacantes que sus vecinos, y Suecia cambió su encuesta a empresas en 2024, así que lee esos tres con cuidado." },
    china: { label: "China", text: "China no publica ninguna encuesta hecha así. La cifra que se muestra es una estimación de la oficina laboral de la ONU, que avisa de que estas estimaciones no deben usarse para comparar países, así que no entra en el recuento. La cifra propia de China solo cubre zonas urbanas." },
    neet: { label: "Ni estudian ni trabajan", text: "Sin empleo y sin estar en el instituto, la universidad ni en formación, busquen trabajo o no." },
    india: { label: "India", text: "Su encuesta abarca menos personas de las que viven allí, así que las cifras reales de personas probablemente serán más altas. Las cifras por cada 1.000 no se ven afectadas." },
  },
  paidNotes: {
    dates: { label: "Fechas", text: "Cada cifra es la última oficial y lleva su fecha. Las cifras mensuales y trimestrales son la media de los últimos cuatro trimestres, para que cada estación cuente una vez. Algunos países se quedan antes: su cifra es anual o cambió la encuesta." },
    example: (p) => ({ label: "La persona de ejemplo", text: `La misma persona en todas las pestañas: ${p.pay} al mes antes de impuestos en 2019, todo necesario para vivir, ${p.rent} de alquiler y una casa de ${p.home} en mente, o una hipoteca nueva que se llevaba el ${p.share} del sueldo. Son cantidades redondas que nos hemos inventado, no medias, y van en la moneda de cada país, sin convertir. Los cambios que se les aplican son las cifras oficiales, y sus subidas de sueldo son las medias. «¿Me llega?» parte en cambio del sueldo típico de cada país, porque las casas reales tienen precios reales.` }),
    pay: { label: "Sueldo", text: "Sueldo medio antes de impuestos, de todas las edades o, en algunos países, de 25–34 años; la encuesta de India no dice si es antes de impuestos. Cada país se compara con su propio 2019, en su moneda." },
    twoPay: { label: "Dos cifras de sueldo", text: "Las oficinas de estadística cuentan el sueldo de varias maneras, así que contrastamos la nuestra con una segunda cifra oficial. Un país tiene una sola respuesta solo cuando las dos coinciden; si no, se muestran ambas. En Sueldo, un país cuenta como por delante o por detrás solo cuando las dos sitúan el sueldo a más de un 1\u00a0% de los gastos. El sueldo a jornada completa reparte todos los salarios del país entre los empleos a jornada completa." },
    chinaIndia: { label: "China e India", text: "Las dos cifras de sueldo de China y la de alquiler de India solo cubren zonas urbanas, así que no entran en los titulares. La segunda cifra de sueldo de India va de 2017–18 a 2023–24, así que Sueldo muestra cuánto menos da de sí, no una cantidad desde 2019. Los precios de la vivienda de Brasil, China e India solo cubren ciudades. India cambió su encuesta de sueldos en enero de 2025, así que sus cifras de sueldo, alquiler y vivienda acaban en 2024." },
    living: { label: "Coste de la vida", text: "El índice de precios al consumo de cada país: lo que compra un hogar típico, desde comida y energía hasta alquiler, ropa, teléfono, transporte y ocio. Las noticias llaman «inflación» a su subida. Comprar casa no entra, así que el precio de las casas tiene su propio gráfico. Algunas oficinas cuentan el coste de quien tiene casa como el alquiler que daría; Canadá, Irlanda y Suecia cuentan los intereses; otras dejan fuera ese coste." },
    counts: { label: "Qué cuenta la inflación", text: "El impuesto sobre la renta y el ahorro quedan fuera en todos los países porque la cifra solo recoge lo que los hogares compran para usar; Italia e India lo dicen del gasto en general, sin nombrarlos. No hemos encontrado ninguna página oficial vigente sobre los intereses de hipoteca en China, Italia ni España, sobre la compra de casa en Portugal, ni sobre el seguro médico en China, Suecia o el Reino Unido, así que ahí pone «no se dice». Las frases de China y Alemania sobre la compra de casa o los intereses vienen de documentos antiguos de sus oficinas." },
    imf: (p) => ({ label: "La revisión del FMI", text: `El Fondo Monetario Internacional pone nota de la A a la D a las cifras de precios que recibe de cada país. ${p.good} países tienen aquí una A: son adecuadas para su trabajo. ${p.countries} tienen una B: algunas carencias, pero adecuadas en general. ${p.notes}` }),
    imfNote: (country, note) => `${country}: ${note}`,
    rent: { label: "Alquiler", text: "La media de lo que pagan todos los inquilinos, con contratos antiguos y nuevos, así que se mueve más despacio que el alquiler que se pide por un piso vacío. Un contrato nuevo suele costar más." },
    homeYears: (share) => ({ label: "Compra: la hipoteca y el precio", text: `Las cifras del préstamo usan la cuota mensual de una hipoteca nueva a 30 años, al interés medio de ese año; en 2019 era el ${share} del sueldo bruto. Para un año posterior multiplicamos esa parte por lo que subieron las casas y por lo que cambió con el interés la cuota del mismo préstamo, y dividimos por lo que subió el sueldo. Suponemos que la entrada es la misma parte del precio en los dos años, así que se anula. Los años de sueldo son el precio frente a un año entero de sueldo bruto: el listón para ahorrar la entrada.` }),
    same: { label: "Casi igual", text: "En los gráficos de alquiler y casa: ha cambiado un 1\u00a0% o menos. Las barritas muestran la dirección exacta." },
    canIBuy: (pending) => ({
      label: "¿Me llega?",
      text: `El préstamo es el precio más impuestos y gastos, menos tus ahorros, una vez ahorrada la entrada. Se supone que el precio y el interés no cambian mientras ahorras. El sueldo neto es el de una persona soltera sin hijos: calculado con los tramos de impuestos en el Reino Unido e India, y leído entre niveles de sueldo calculados con las normas fiscales en Alemania, Estados Unidos, Suiza, España, Portugal, Canadá, Austria, Polonia y Suecia. Los impuestos de compra en Inglaterra y Escocia son los de quien compra por primera vez; Gales no tiene rebaja para ello. El sueldo en Escocia tributa con los tramos de Escocia. Un préstamo estudiantil británico solo se descuenta si eliges uno. En Suiza el préstamo debe bajar a dos tercios del precio en 15 años; el resto puede quedarse. El impuesto y el seguro de la casa en Estados Unidos son lo que pagaban habitualmente en 2025 los propietarios del área de cada ciudad. El precio de las casas en Estados Unidos es el valor mediano que los propietarios dan a la suya, ciudad y alrededores (2025). En Alemania son precios medios de venta de los comités oficiales de tasación. ${pending ? "Los precios por ciudad en India aún están en preparación: el National Housing Bank (NHB) tiene que confirmar que podemos mostrar sus cifras oficiales. Hasta entonces escribes tú el precio; se añaden el timbre y el registro del estado, algunos estimados." : "Los precios por ciudad en India son tasaciones de entidades prestamistas del National Housing Bank (NHB) por pie cuadrado interior; se añaden el timbre y el registro del estado, algunos estimados."} Los precios de las ciudades de España, Portugal, Canadá, Austria, Polonia y Suecia vienen de sus oficinas de estadística, del Ministerio de Vivienda de España y del banco central de Polonia. Los precios de las ciudades de Países Bajos, Francia e Irlanda vienen de sus oficinas de estadística y del registro abierto de ventas de viviendas de Francia. Los precios de las ciudades italianas son estimaciones del observatorio del mercado inmobiliario de la Agencia Tributaria italiana: el valor de todas las viviendas vendidas en un año dividido por su superficie; los alquileres vienen de sus datos abiertos. Los precios de las ciudades japonesas son el precio mediano por metro cuadrado de los pisos de segunda mano vendidos, del Ministerio de Territorio, Infraestructura, Transporte y Turismo; los alquileres vienen de la Encuesta de Precios al por Menor de la Oficina de Estadística de Japón. Japón no tiene un tipo de interés medio oficial, así que lo escribes tú. Donde no hay un precio oficial abierto por ciudad, escribes tú el precio; el sueldo, los impuestos y el tipo de interés siguen siendo los de ese país, mientras que los límites del préstamo y los gastos de compra son una suposición nuestra, marcada como tal.`,
    }),
    rateUp: { label: "Si sube el interés", text: "Lo que aún se debe cuando terminan los años de interés fijo, pagado en los años que quedan, con un interés dos puntos más alto. Es una prueba, no una previsión." },
    rentOrBuy: { label: "Alquilar o comprar", text: "No se incluye: el impuesto sobre la renta de ninguna de las dos partes, los gastos de comunidad ni la mudanza. La subida de precios y el rendimiento del ahorro son supuestos, no previsiones; un cambio pequeño mueve la respuesta en años." },
    payCare: (countries) => ({ label: "Sueldo: compara con cuidado", text: `${countries}: la encuesta de sueldos cambió después de 2019.` }),
    homesCare: (countries) => ({ label: "Casas: compara con cuidado", text: `${countries}: la forma de seguir el precio de las casas cambió después de 2019.` }),
    rentCare: (countries) => ({ label: "Alquiler: compara con cuidado", text: `${countries}: la forma de seguir los alquileres cambió después de 2019.` }),
  },
  credits: {
    loanRate: "Fuente: tipos hipotecarios",
    people: "Fuente: personas", openings: "Fuente: vacantes", germanyOther: "El otro recuento de Alemania",
    iab: "Instituto de Investigación del Empleo (IAB), vacantes, tercer trimestre de 2025",
    pay: "Fuente: sueldo", living: "Fuente: coste de la vida", how: "Fuente: cómo se calcula la inflación", secondPay: "Fuente: segundo recuento de sueldo", homes: "Fuente: precio de las casas",
    rent: "Fuente: alquiler", canIBuy: "Fuente: ¿Me llega?", bankRules: "Fuente: normas bancarias, puntuaciones de crédito, alquilar o comprar",
  },
  foot: {
    second: "¿Coinciden otras cifras oficiales con las nuestras?",
    secondLine: () => "Cuánto más o menos daba de sí el sueldo medio que en 2019, según la cifra de esta página y según otra oficial, cada una con su fecha.",
    here: (value) => `Aquí: ${value}`,
    other: (value, years) => `Otro recuento: ${value}${years ? ` (${years})` : ""}.`,
    years: (from, to) => `de ${from} a ${to}`,
    more: (size) => `${size} más`,
    less: (size) => `${size} menos`,
    facts: "Qué cuenta la cifra de inflación de cada país, en palabras de su oficina",
    inList: (label) => lowerFirst(label),
    counts: (label) => `Cuenta: ${label}`,
    leavesOut: (label) => `Deja fuera: ${label}`,
    method: "Método completo, país por país",
    methodRows: { pay: "Sueldo", living: "Coste de la vida", homes: "Casas", rent: "Alquiler" },
    noComparable: "No hay cifra comparable.",
    rules: "Normas bancarias y gastos de compra detrás de «¿Me llega?»",
    loanRate: (rate, product, period) => `Interés de la hipoteca: ${rate}, ${product}, ${period}.`,
    rule: (amount, source) => `${capital(amount)}: ${source}.`,
    range: (from, to) => `de ${from} a ${to}`,
    times: (range) => `${range} veces`,
    years_: (range) => `${range} años`,
  },
  creditsPage: String.raw`# Créditos y licencia

Gratis para aprender y otros usos no comerciales, citando la autoría. El uso comercial requiere permiso por escrito de Gaurav Hada. Los datos de las fuentes siguen bajo las condiciones de cada editor.

## Licencia y autoría

<details>
<summary><strong>Quién lo ha hecho</strong></summary>

Starting Out Atlas está escrito y construido por **Gaurav Hada**. Se apoya en el trabajo de estadísticos, investigadores
y autores de software. Ningún editor, organismo, empresa o autor citado aquí respalda este proyecto ni lo ha revisado.
Los errores en el uso de sus cifras son del proyecto.

</details>

<details>
<summary><strong>Licencias y cómo citar el proyecto</strong></summary>

Gratis para aprender, enseñar, uso personal y otros usos no comerciales, citando la autoría. El uso comercial requiere permiso previo por escrito de Gaurav Hada: pídelo con una incidencia (issue) de GitHub en el repositorio del proyecto.

- **Código:** PolyForm Noncommercial License 1.0.0.\
  [Texto de la licencia PolyForm](https://polyformproject.org/licenses/noncommercial/1.0.0)
- **Textos, gráficos y conjuntos de datos propios del proyecto:** CC BY-NC 4.0.\
  [Texto de la licencia CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/legalcode)
- **Datos de las fuentes:** no cambian de licencia. Siguen bajo las condiciones de cada editor, indicadas abajo.
- **Tipografía y software:** sus propias licencias, indicadas abajo.

Para citar el proyecto: Starting Out Atlas, © 2026 Gaurav Hada, usado bajo CC BY-NC 4.0.

</details>

## Fuentes de datos

<details>
<summary><strong>Cómo leer la lista de fuentes</strong></summary>

El proyecto usa estadísticas oficiales, bancos centrales, registros públicos y datos abiertos, además de GeoNames y una página
enlazada de SCHUFA. Las páginas de condiciones de los editores se leyeron el 25 de diciembre de 2026. Cuando una página no se pudo abrir o
no resuelve la duda, la entrada lo dice; eso no significa que los datos sean de libre uso. El proyecto selecciona,
reordena y calcula a partir de estas cifras, así que lo que muestra la web no es la presentación original del editor.
Algunas fuentes solo se usan en archivos de datos publicados que aún no tienen página en la web.

</details>

<details>
<summary><strong>Organismos internacionales</strong></summary>

**[ILOSTAT, International Labour Organization](<https://ilostat.ilo.org/data/>)**\
Jóvenes que buscan trabajo o que ni estudian ni trabajan, sueldo por edad, empleos de titulados.\
[Condiciones: CC BY 4.0 para los datos de la OIT](https://www.ilo.org/rights-and-permissions)

**[Naciones Unidas, World Population Prospects](<https://population.un.org/wpp/>)**\
Personas de 15 años, para contar a quienes tienen 15 años en EE. UU.; leídas de la copia de la OIT.\
[Condiciones: los informes propios de la ONU sobre ello son CC BY 3.0 IGO](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf)

**[Instituto de Investigación del Empleo (IAB), vacantes](<https://idw-online.de/en/news862774>)**\
El otro recuento de vacantes de Alemania, enlazado para comparar; no se copia ninguna de sus cifras.

**[Banco Mundial, World Development Indicators](<https://data.worldbank.org/indicator>)**\
Precios al consumo, tasas de paro juvenil y cifras de poder adquisitivo.\
[Condiciones: CC BY 4.0 por defecto](https://datacatalog.worldbank.org/public-licenses)

**[OCDE, salarios medios anuales](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE>)** y
**[OCDE, índice de precios del alquiler](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS>)**\\
Sueldos y alquileres.\\
[Condiciones: datos reutilizables para cualquier fin citando la fuente (copia de Internet Archive)](https://web.archive.org/web/20261224041034/https://www.oecd.org/en/about/terms-conditions.html)

**[Banco de Pagos Internacionales, precios de vivienda](<https://data.bis.org/topics/RPP>)**\
Índice de precios de la vivienda.\
[Condiciones: estadísticas reutilizables citando la fuente; en un producto comercial, sin coste extra](https://data.bis.org/help/legal)

**Eurostat**: [base de datos](<https://ec.europa.eu/eurostat/data/database>),
[vacantes](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_nace2/default/table>),
[vacantes por trimestre](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table>),
[sobrecualificación](<https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan>),
[índice de costes laborales](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_a/default/table?lang=en>),
[índice de costes laborales por trimestre](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table>)\
Trabajo y estudios de los jóvenes, puestos vacantes, ingresos, empleos de titulados, adultos que viven con sus padres, alquileres de Irlanda y el
segundo recuento de sueldos de siete países. Source: Eurostat.\
[Condiciones: reutilización citando la fuente e indicando cambios; algunos datos de fuera de la UE no admiten uso comercial](https://ec.europa.eu/eurostat/help/copyright-notice)

**Fondo Monetario Internacional**, informes por país del Artículo IV, la nota dada a las cifras de precios de cada país:
[Estados Unidos](<https://www.imf.org/-/media/files/publications/cr/2026/english/1usaea2026001.pdf>) ·
[Canadá](<https://www.imf.org/-/media/files/publications/cr/2026/english/1canea2026001.pdf>) ·
[China](<https://www.imf.org/-/media/files/publications/cr/2026/english/1chnea2026001-source-pdf.pdf>) ·
[Alemania](<https://www.imf.org/-/media/files/publications/cr/2026/english/1deuea2026001.pdf>) ·
[Japón](<https://www.imf.org/-/media/files/publications/cr/2026/english/1jpnea2026001.pdf>) ·
[India](<https://www.imf.org/-/media/files/publications/cr/2025/english/1indea2025003-source-pdf.pdf>) ·
[Reino Unido](<https://www.imf.org/-/media/files/publications/cr/2026/english/1gbrea2026001.pdf>) ·
[Francia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1fraea2026001.pdf>) ·
[Italia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1itaea2026001.pdf>) ·
[Brasil](<https://www.imf.org/-/media/files/publications/cr/2026/english/1braea2026001.pdf>) ·
[Suiza](<https://www.imf.org/-/media/files/publications/cr/2026/english/1cheea2026001.pdf>) ·
[Irlanda](<https://www.imf.org/-/media/files/publications/cr/2026/english/1irlea2026001.pdf>) ·
[Austria](<https://www.imf.org/-/media/files/publications/cr/2026/english/1autea2026002.pdf>) ·
[Países Bajos](<https://www.imf.org/-/media/files/publications/cr/2026/english/1nldea2026001.pdf>) ·
[España](<https://www.imf.org/-/media/files/publications/cr/2026/english/1espea2026001.pdf>) ·
[Portugal](<https://www.imf.org/-/media/files/publications/cr/2026/english/1prtea2026001.pdf>) ·
[Suecia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1sweea2026001.pdf>) ·
[Polonia](<https://www.imf.org/-/media/files/publications/cr/2026/english/1polea2026001-source-pdf.pdf>)\
[Condiciones: los datos del FMI se pueden reutilizar citando la fuente, el uso comercial necesita permiso; las publicaciones tienen más restricciones](https://www.imf.org/en/about/copyright-and-terms)

</details>

<details>
<summary><strong>Estados Unidos</strong></summary>

**Oficina de Estadísticas Laborales de EE. UU.**: [vacantes](<https://www.bls.gov/jlt/>),
[precios al consumo](<https://www.bls.gov/cpi/>),
[sueldo por hora](<https://data.bls.gov/timeseries/CES0500000003>),
[el hueco de 2025 en la recogida de precios](<https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm>)\
Vacantes, precios, índice de alquiler y un segundo recuento de sueldo.\
[Condiciones: dominio público, se pide citar](https://www.bls.gov/opub/copyright-information.htm)

**Oficina del Censo de EE. UU.**: [Tabla AD-1](<https://www.census.gov/data/tables/time-series/demo/families/adults.html>),
[archivos de la Current Population Survey](<https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html>),
[American Community Survey, archivos de un año](<https://www.census.gov/programs-surveys/acs/data/summary-file.html>) (tablas B25077, B25031, B24021, B25103, B25141),
[Housing Vacancy Survey, tabla 11A](<https://www.census.gov/housing/hvs/data/histtabs.html>)\
Adultos que viven con sus padres, empleos de titulados, valor de las viviendas, alquileres, sueldos, impuesto sobre la propiedad, seguro del hogar y el
alquiler pedido en todo el país.\
[Condiciones: publicado como datos abiertos](https://www.census.gov/about/policies/open-gov.html)

**[Banco de la Reserva Federal de Nueva York, mercado laboral de titulados](<https://www.newyorkfed.org/research/college-labor-market>)**\
Empleos y sueldos de titulados. © 2026 Federal Reserve Bank of New York. El contenido de la Fed de Nueva York está sujeto a las
condiciones de uso de newyorkfed.org.\
[Condiciones: se permite reutilizar citando la fuente, pero las copias deben mantener las mismas condiciones; no se puede usar su nombre con fines comerciales](https://www.newyorkfed.org/privacy/termsofuse.html)

**Consumer Financial Protection Bureau**: [calculadora de deuda e ingresos](<https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf>),
[guía de la hipoteca](<https://files.consumerfinance.gov/f/documents/cfpb_your-home-loan-toolkit_print_2026-08.pdf>), [seguro hipotecario privado](<https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/>), [gastos de compra](<https://www.consumerfinance.gov/owning-a-home/prepare/figure-out-how-much-you-want-to-spend/>)\
Pautas de préstamo y gastos de compra.\
[Condiciones: dominio público](https://www.consumerfinance.gov/privacy/website-privacy-policy/)

**[Departamento de Justicia de EE. UU., declaración sobre las comisiones de agencia](<https://www.justice.gov/atr/media/1421661/dl?inline=>)**\
[Condiciones: dominio público salvo indicación contraria](https://www.justice.gov/legalpolicies)

</details>

<details>
<summary><strong>Canadá</strong></summary>

**Statistics Canada**: [datos](<https://www150.statcan.gc.ca/n1/en/type/data>),
[vacantes](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410044101>),
[archivos públicos de la encuesta de población activa](<https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X>),
[cómo se calcula la inflación](<https://www150.statcan.gc.ca/n1/pub/62f0014m/62f0014m2026005-eng.htm>),
[sueldo semanal](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020401>),
[sueldos según las empresas](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020301>)\
Empleo, vacantes, titulados, alquileres, precios y jóvenes que viven con sus padres. Fuente: Statistics Canada, productos
indicados, fechas de referencia mostradas. Reproducido y distribuido «tal cual» con permiso de
Statistics Canada.\
[Condiciones: licencia abierta de Statistics Canada, se permite el uso comercial](https://www.statcan.gc.ca/en/terms-conditions/open-licence)

**[Banco de Canadá, intereses hipotecarios](<https://www.bankofcanada.ca/rates/banking-and-financial-statistics/>)**\
Intereses de préstamos, recogidos pero no mostrados.\
[Condiciones: reutilización citando la fuente e indicando cambios](https://www.bankofcanada.ca/terms/)

</details>

<details>
<summary><strong>Reino Unido</strong></summary>

Contiene información del sector público bajo la Open Government Licence v3.0.
Contiene datos de HM Land Registry © Crown copyright and database right 2026.

**Office for National Statistics**: [recuentos de empleo de la Encuesta de Población Activa](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa>), [vacantes](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms>),
[índice de alquiler](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23>),
[alquileres privados por ciudad](<https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics>),
[jóvenes adultos que viven con sus padres](<https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/youngadultslivingwiththeirparents>),
[ponderaciones](<https://www.ons.gov.uk/economy/inflationandpriceindices/articles/consumerpriceinflationupdatingweights/2026>),
[precios sin los costes de propietarios](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23>),
[sueldo semanal](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/timeseries/kab9/emp>)\
[Condiciones: Open Government Licence v3.0 para la mayor parte del contenido](https://www.ons.gov.uk/help/terms-conditions)

**[HM Land Registry, UK House Price Index](<https://www.gov.uk/government/collections/uk-house-price-index-reports>)**\
Precios de casas de primera compra por ciudad.\
[Condiciones: Open Government Licence v3.0](https://www.gov.uk/government/publications/about-the-uk-house-price-index/about-the-uk-house-price-index)

**GOV.UK**: [impuesto sobre la renta](<https://www.gov.uk/income-tax-rates>),
[National Insurance](<https://www.gov.uk/national-insurance-rates-letters>),
[impuesto de compra](<https://www.gov.uk/stamp-duty-land-tax/residential-property-rates>),
[English Housing Survey](<https://www.gov.uk/government/statistics/chapters-for-english-housing-survey-2025-to-2026-headline-findings-on-demographics-and-household-resilience/chapter-2-housing-costs-and-affordability>)\
[Condiciones: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Ministerio de Educación británico, mercado laboral de titulados](<https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-statistics>)**\
[Condiciones: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[Gobierno de Escocia, política fiscal de 2026 a 2027](<https://www.gov.scot/publications/scottish-budget-2026-2027/pages/4/>)**\
[Condiciones: Open Government Licence](https://www.gov.scot/crown-copyright/)

**[Gobierno de Gales, Land Transaction Tax](<https://www.gov.wales/land-transaction-tax-rates-and-bands>)**\
[Condiciones: Open Government Licence](https://www.gov.wales/copyright-statement)

**[Banco de Inglaterra, intereses ofrecidos a los hogares](<https://www.bankofengland.co.uk/boeapps/database/>)**\
Intereses hipotecarios del Reino Unido.\
[Condiciones: base de datos bajo la Open Government Licence](https://www.bankofengland.co.uk/legal)

**[Banco de Inglaterra y FCA, préstamos de 4,5 veces el sueldo o más](<https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement>)**\
Una norma sobre préstamos.\
[Condiciones: restrictivas. El material del banco fuera de su base de datos es para uso no comercial; cualquier otro uso necesita permiso](https://www.bankofengland.co.uk/legal)

**[Gobierno británico, consulta sobre la reforma de la compraventa de viviendas](<https://www.gov.uk/government/consultations/home-buying-and-selling-reform/home-buying-and-selling-reform>)**\
Coste medio de la gestión legal de una compra.\
[Condiciones: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

</details>

<details>
<summary><strong>Alemania y la zona euro</strong></summary>

**[Banco Central Europeo, estadísticas de tipos de interés](<https://data.ecb.europa.eu/data/datasets/MIR>)**\
Interés hipotecario de Alemania. Fuente: estadísticas del BCE.\
[Condiciones: reutilización libre citando la fuente, sin modificar las estadísticas](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Deutsche Bundesbank, estadísticas de tipos de interés](https://www.bundesbank.de/en/statistics/money-and-capital-markets/interest-rates-and-yields)**\
Sustituto del interés hipotecario alemán cuando no se puede acceder al BCE.\
[Condiciones: la misma política de reutilización de los bancos centrales europeos](https://www.bundesbank.de/en/homepage/user-information/terms-of-use-regarding-the-reuse-of-escb-statistics-621188)

**[Deutsche Bundesbank, Informe de Estabilidad Financiera 2025](<https://publikationen.bundesbank.de/publikationen-de/berichte-studien/finanzstabilitaetsberichte/finanzstabilitaetsbericht-2025-968826>)**\
Cómo son las nuevas hipotecas en Alemania.\
[Condiciones: reproducción citando la fuente, como figura en otras publicaciones del Bundesbank; no confirmado para este informe](https://www.bundesbank.de/en/homepage/imprint)

**[BaFin, nota de supervisión 12/2026 sobre el mercado de la vivienda alemán](<https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Aufsichtsmitteilung/2026/aufsichtsmitteilung_12_2026_Deutscher_Wohnimmobilienmarkt.html>)**\
[Condiciones: se puede guardar, compartir y reproducir citando la fuente](https://www.bafin.de/EN/service/nutzungsbedingungen/nutzungsbedingungen_node_en.html)

**Destatis, Oficina Federal de Estadística**: [cómo se calcula la inflación](<https://www.destatis.de/DE/Methoden/Qualitaet/Qualitaetsberichte/Preise/verbraucherpreis.pdf?__blob=publicationFile&v=6>),
[sueldo real](<https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/02/PD26_068_62321.html>),
[índice de salarios nominales](<https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Realloehne-Nominalloehne/_inhalt.html>),
[ingresos](<https://www.destatis.de/EN/Themes/Labour/Earnings/_node.html>)\
[Condiciones: reutilización citando la fuente](https://www.destatis.de/EN/Service/Legal-Notice/_node.html)

**[Gutachterausschüsse NRW, informes municipales del mercado inmobiliario](<https://www.boris.nrw.de/>)**\
Precios de pisos en Colonia, Münster y Wuppertal, tal como los publica el comité de cada ciudad.
Gutachterausschüsse für Grundstückswerte in Nordrhein-Westfalen.\
[Condiciones: Datenlizenz Deutschland Zero 2.0](https://ckan.open.nrw.de/dataset/ad760913-eb7b-4843-b3b7-dc9100b788ca)

**[Gutachterausschuss de Berlín, informe del mercado inmobiliario](<https://www.berlin.de/gutachterausschuss/marktinformationen/marktanalyse/>)**\
Precios de pisos en Berlín.\
[Condiciones: Datenlizenz Deutschland Zero 2.0, indicada en el informe](https://www.berlin.de/gutachterausschuss/_assets/amarktinformationen/amarktanalyse/04-03-010-2500.pdf)

**[Gutachterausschuss Hamburg, Immobilienmarktbericht 2026](<https://daten-hamburg.de/opendata/immobilienmarktberichte/IMB2026.pdf>)**\
Precios de pisos en Hamburgo. Gutachterausschuss für Grundstückswerte in Hamburg, dl-de/by-2-0, cifras seleccionadas y
reorganizadas.\
[Condiciones: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschüsse Brandenburg, Grundstücksmarktbericht](<https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/GMB_Land.pdf>)**\
Precios de pisos en Potsdam. © Gutachterausschüsse für Grundstückswerte BB 2026, dl-de/by-2-0,
https://gutachterausschuss.brandenburg.de, cifras seleccionadas.\
[Condiciones: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschuss Lübeck, Grundstücksmarktübersicht](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)**\
Precios de pisos en Lübeck. Gutachterausschuss für Grundstückswerte in der Hansestadt Lübeck.\
[Condiciones: se permite la reproducción citando la fuente, según el informe](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)

**[Deutschlandatlas, alquileres anunciados por distrito](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)**\
Alquileres de ciudades alemanas. Deutschlandatlas del Gobierno federal, tabla de datos de Statistisches Bundesamt, datos de alquiler del
BBSR.\
[Condiciones: se permite copiar y distribuir citando la fuente, según el archivo de datos](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)

**[SCHUFA, niveles de puntuación](<https://www.schufa.de/en/scoring-data/new-score/>)**\
Enlazado para explicar cómo funciona la puntuación; no se republica ningún dato de SCHUFA.\
[Condiciones: todos los derechos reservados; solo copias privadas y no comerciales](https://www.schufa.de/global/impressum/)

</details>

<details>
<summary><strong>Suiza</strong></summary>

**[Banco Nacional Suizo, tipos de interés](<https://data.snb.ch/en/topics/ziredev/cube/zikrepro>)**\
Interés hipotecario en Suiza. Fuente: Banco Nacional Suizo.\
[Condiciones: no es una licencia abierta. Solo uso no comercial](https://www.snb.ch/en/srv/disclaimer_copyright)

**Oficina Federal de Estadística**: [alquileres en las mayores ciudades](<https://statistik.admin.ch/de/asset/36398555>),
[cómo se calcula la inflación](<https://dam-api.bfs.admin.ch/hub/api/dam/assets/36894291/master>),
[sueldo real](<https://www.bfs.admin.ch/news/de/2026-0493>)\
[Condiciones: la tabla de alquileres y el documento de método llevan la marca OPEN-BY, uso libre citando; la nota de prensa no se revisó](https://statistik.admin.ch/de/asset/36398555)

**[Oficina Federal de la Vivienda, cómo evalúan los bancos una hipoteca](<https://www.bwo.admin.ch/dam/fr/sd-web/VGHH8lAetJB1/Sicherung_Wohnraum_im_Alter_DE_Bericht_final.pdf>)**\
Cifras sueltas sobre los límites habituales de los bancos.\
[Condiciones: la web federal pide consentimiento escrito para reproducir; las cifras se citan con el enlace](https://www.admin.ch/gov/de/start/rechtliches.html)

**[Statistik Stadt Zürich, precios de venta de pisos](<https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157>)**\
[Condiciones: CC0](https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157)

**[OCSTAT, oficina de estadística de Ginebra, precios de venta de pisos](<https://statistique.ge.ch/domaines/05/05_05/tableaux.asp>)**\
Source: OCSTAT.\
[Condiciones: uso libre indicando la fuente (rsGE B 4 40, art. 21)](https://silgeneve.ch/legis/data/rsg_b4_40.htm)

</details>

<details>
<summary><strong>India</strong></summary>

**[Ministerio de Estadística de la India, IPC de vivienda](<https://esankhyiki.mospi.gov.in/macroindicators?product=cpi>)**
y [ingresos por ciudad, encuesta de población activa 2025](<https://www.mospi.gov.in/uploads/latestReleases/latest_release_1782725204673_8c25a276-1b11-4737-b5b9-82061dad2ff8_Million_+cities-combined_Press_note.pdf>)\
Índice de alquileres y sueldo típico en las grandes ciudades.\
[Condiciones: los conjuntos de datos se pueden reutilizar citando; cada informe tiene sus propias condiciones](https://www.mospi.gov.in/CopyrightPolicy)

**[MoSPI, boletín trimestral de la encuesta de empleo](<https://www.mospi.gov.in/>)**\\
[Condiciones: los datos pueden reutilizarse citando la fuente](https://www.mospi.gov.in/CopyrightPolicy)

**[Press Information Bureau, cómo se calcula la inflación](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2227012&reg=3&lang=1>)**\
[Condiciones: reproducción libre, fiel y citando la fuente](https://www.pib.gov.in/content/102_2_Copyright-Policy.aspx?reg=3&lang=1)

**[Economic Survey 2024-25, Gobierno de la India, gráfico XII.10](<https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/eschapter/echap12.pdf>)**\
Una segunda comparación de sueldos, citada.\
[Condiciones: las normas de la web del ministerio piden permiso para reproducir](https://www.indiabudget.gov.in/budget2024-25/website-policies.php)

**[Banco de la Reserva de la India, tipos de los préstamos](<https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080>)**\
Interés hipotecario.\
[Condiciones: se puede reproducir con exactitud y sin cambios, citando la fuente](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**National Housing Bank, RESIDEX**: [precios desde 2025](<https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024>)\
Precios de la vivienda en ciudades. Source: National Housing Bank.\
[Condiciones: la web de RESIDEX pide permiso previo por escrito para reproducir (copia de Internet Archive)](https://web.archive.org/web/20250208100358/https://residex.nhbonline.org.in/Disclaimer.aspx).
La [web principal del banco](https://www.nhb.org.in/copyright-policy/) permite la reproducción libre citando la fuente.

**[NITI Aayog, marco para la vivienda asequible](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)**\
Rango del impuesto de timbre.\
[Condiciones: CC BY-NC-SA 4.0, no comercial y compartir igual](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)

**[Departamento del impuesto sobre la renta de la India, impuestos de asalariados](<https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1>)**\
[Condiciones: reproducción libre, fiel y citando la fuente](https://www.incometax.gov.in/iec/foportal/using-the-portal/webSitePolicies)

</details>

<details>
<summary><strong>Japón</strong></summary>

**Oficina de Estadística de Japón**: [encuesta de población activa](<https://www.stat.go.jp/english/data/roudou/index.html>),
[encuesta sobre la situación laboral](<https://www.stat.go.jp/english/data/shugyou/index.html>),
[índice de precios al consumo](<https://www.stat.go.jp/english/data/cpi/index.html>),
[cómo se calcula la inflación](<https://www.stat.go.jp/english/data/cpi/1585.html>)\
[Condiciones: uso libre citando la fuente, se permite el uso comercial](https://www.stat.go.jp/english/info/riyou.html)

**e-Stat**: [censo de población](<https://www.e-stat.go.jp/stat-search/files?toukei=00200521>) y la
encuesta básica sobre la estructura salarial\
[Condiciones: uso libre citando la fuente, se permite el uso comercial](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministerio de Salud, Trabajo y Bienestar, estadística de colocación](<https://www.e-stat.go.jp/stat-search/files?toukei=00450222>)**\
Puestos vacantes por persona que busca empleo. Source: MHLW, tabla de e-Stat, cálculos de este proyecto.\
[Condiciones: condiciones de uso de e-Stat, uso libre citando](https://www.e-stat.go.jp/en/terms-of-use)

**[Ministerio de Salud, Trabajo y Bienestar, índice de sueldo real](<https://www.mhlw.go.jp/toukei/itiran/roudou/monthly/r07/25cp/dl/sankou25cp.pdf>)**\
[encuesta mensual de trabajo](<https://www.e-stat.go.jp/stat-search/files?toukei=00450071&tstat=000001011791>)\\
[Condiciones: uso libre citando la fuente (Public Data License 1.0)](https://www.mhlw.go.jp/chosakuken/index.html)

</details>

<details>
<summary><strong>China, Francia, Italia y Brasil</strong></summary>

**National Bureau of Statistics of China** (citado de la web del National Bureau of Statistics, www.stats.gov.cn): [salarios medios](<https://www.stats.gov.cn/sj/zxfb/>),
[cómo se calcula la inflación](<https://www.stats.gov.cn/english/PressRelease/202610/t20261015_1965500.html>),
[sueldos en empresas privadas](<https://www.stats.gov.cn/english/PressRelease/202605/t20260518_1963740.html>)\
[Condiciones: restrictivas. Se puede citar, indicando la fuente, para noticias o información pública gratuita](https://www.stats.gov.cn/english/nbs/200701/t20070104_59236.html)

**Insee**: [cómo se calcula la inflación](<https://www.insee.fr/fr/statistiques/serie/011815651>),
[sueldo real](<https://www.insee.fr/fr/statistiques/9087193>)\
Fuente: Insee.\
[Condiciones: licencia abierta Etalab 2.0, se permite el uso comercial](https://www.insee.fr/fr/information/2008466)

**Istat**: [cómo se calcula la inflación](<https://www.istat.it/wp-content/uploads/2026/02/NOTA_INFORMATIVA_PANIERE_2026-1.pdf>),
[sueldo real de convenio](<https://www.istat.it/wp-content/uploads/2026/05/Sintesi-Rapporto-Annuale-2026.pdf>)\
[Condiciones: CC BY 4.0 salvo que se indique](https://www.istat.it/en/legal-notice/)

**IBGE**: [censo](<https://sidra.ibge.gov.br/pesquisa/censo-demografico/series-temporais>),
[PNAD Contínua](<https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html>),
[el alquiler en el índice de precios](<https://sidra.ibge.gov.br/tabela/7060>),
[ingresos de todos los empleos](<https://sidra.ibge.gov.br/tabela/6390>),
[cómo se calcula la inflación](<https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html>),
[sueldo real](<https://biblioteca.ibge.gov.br/visualizacao/livros/liv102275_informativo.pdf>)\
[Condiciones: los datos de sus publicaciones se pueden reutilizar citando al IBGE (copia de Internet Archive)](https://web.archive.org/web/20261210115136/https://biblioteca.ibge.gov.br/biblioteca-servicos.html)

</details>

<details>
<summary><strong>Irlanda, Austria, Países Bajos, España, Portugal, Suecia y Polonia</strong></summary>

Cómo se hace la cifra de inflación de cada país. El resto de sus cifras vienen de Eurostat, ILOSTAT, la OCDE, el Banco
Mundial y el BPI, citados arriba.

**[Oficina Central de Estadística de Irlanda (CSO)](<https://www.cso.ie/en/methods/prices/consumerpriceindex/methodologydocuments/csoconsumerpriceindexmethodology/>)**\
[Condiciones: CC BY 4.0](https://cso.ie/en/aboutus/whoweare/copyrightpolicy)

**[STATISTIK AUSTRIA](<https://www.statistik.at/fileadmin/shared/QM/Standarddokumentationen/VW/std_v_vpi_hvpi.pdf>)**\
[datos mensuales de precios al consumo](<https://data.statistik.gv.at/web/meta.jsp?dataset=OGD_vpi25c18_VPI_2025COICOP18_1>)\\
[Condiciones: reutilización, comercial o no, citando a STATISTIK AUSTRIA](https://www.statistik.at/en/about-us/responsibilities-and-principles/legal-basis/website-information)

**[Oficina de Estadística de los Países Bajos (CBS)](<https://www.cbs.nl/nl-nl/longread/diversen/2026/cpi-lange-onderzoeksbeschrijving/1-wat-meet-de-cpi->)**\
[Condiciones: CC BY 4.0](https://www.cbs.nl/en-gb/about-us/website/copyright)

**[Instituto Nacional de Estadística, España](<https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf>)**\
Elaboración propia con datos extraídos del sitio web del INE: [www.ine.es](https://www.ine.es)\
[Condiciones: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Instituto de Estadística de Portugal (INE)](<https://www.ine.pt/publicacoes/DOCMET_PDF_246_1_0.pdf>)**\
Fonte: Instituto Nacional de Estatística, IP – Portugal.\
[Condiciones: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=pt)

**[Oficina de Estadística de Suecia (SCB)](<https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf>)**\
Source: Statistics Sweden.\
[Condiciones: CC BY 4.0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/)

**[Oficina de Estadística de Polonia (GUS)](<https://stat.gov.pl/metainformacje/opis-wskaznikow-gus/wielkosci-i-wskazniki-oglaszane-gus/wskaznik-cen-towarow-i-uslug-konsumpcyjnych/>)**\
[datos mensuales de precios al consumo](<https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/>)\\
Source: Statistics Poland.\
[Condiciones: reutilización indicando la fuente](https://stat.gov.pl/en/copyright/)

</details>

<details>
<summary><strong>Sueldo por edad y ciudad, intereses, impuestos y ahorro</strong></summary>

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 6 (age group)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/agegroupashetable6>)**\\
Sueldo por edad.\\
[Condiciones: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[UK Office for National Statistics, Annual Survey of Hours and Earnings, table 8 (place of residence)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/placeofresidencebylocalauthorityashetable8>)**\\
Sueldo por ciudad.\\
[Condiciones: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[US Bureau of Labor Statistics, Current Population Survey, usual weekly earnings (LEU0252888500)](<https://www.bls.gov/cps/earnings.htm>)**\\
Sueldo por edad.\\
[Condiciones: dominio público](https://www.bls.gov/opub/copyright-information.htm)

**[Statistics of the Federal Employment Agency, Germany: gross monthly pay](<https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html?topic_f=beschaeftigung-entgelt-entgelt>)**\\
Sueldo por edad.\\
[Condiciones: uso libre citando la fuente](https://statistik.arbeitsagentur.de/DE/Home/Service/Impressum/impressum_node.html)

**[Federal Statistical Office, Swiss Earnings Structure Survey](<https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0304010000_205/>)**\\
Sueldo por edad.\\
[Condiciones: uso libre citando la fuente](https://opendata.swiss/en/terms-of-use)

**[Statistics Sweden, salary structure statistics by age](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/>)**\\
Sueldo por edad.\\
[Condiciones: CC0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Japan MHLW, Basic Survey on Wage Structure (e-Stat)](<https://www.e-stat.go.jp/en/stat-search/files?toukei=00450091&tstat=000001011429>)**\\
Sueldo por edad.\\
[Condiciones: CC BY 4.0](https://www.e-stat.go.jp/en/terms-of-use)

**[US Federal Housing Finance Agency, National Mortgage Database aggregate statistics](<https://www.fhfa.gov/data/nmdb>)**\\
Interés hipotecario.\\
[Condiciones: dominio público](https://www.fhfa.gov/about/fhfa-policies/website-privacy-policy)

**[Banco Central do Brasil, time series 20774](<https://dadosabertos.bcb.gov.br/dataset/20774-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-direcionados---pessoas-fisicas---fi>)**\\
Interés hipotecario.\\
[Condiciones: ODbL](http://www.opendefinition.org/licenses/odc-odbl)

**[People's Bank of China, China Monetary Policy Report](<https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html>)**\\
Interés hipotecario.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html)

**[German tax and social insurance law, 2026](<https://www.gesetze-im-internet.de/estg/__32a.html>)**\\
Impuestos y cotizaciones sobre el sueldo.\\
[Condiciones: las leyes y avisos oficiales no tienen derechos de autor](https://www.gesetze-im-internet.de/urhg/__5.html)

**[US Internal Revenue Service and state revenue departments, 2026](<https://www.irs.gov/pub/irs-drop/rp-25-32.pdf>)**\\
Impuestos y cotizaciones sobre el sueldo.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.irs.gov/)

**[Swiss Federal Tax Administration, tax calculator](<https://swisstaxcalculator.estv.admin.ch/>)**\\
Impuestos y cotizaciones sobre el sueldo.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[GOV.UK, Scottish Income Tax](<https://www.gov.uk/scottish-income-tax>)**\\
Impuestos y cotizaciones sobre el sueldo.\\
[Condiciones: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[GOV.UK, Repaying your student loan](<https://www.gov.uk/repaying-your-student-loan>)**\\
Impuestos y cotizaciones sobre el sueldo.\\
[Condiciones: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[European Central Bank, bank interest rates on household term deposits, Germany](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.DE.B.L22.A.R.A.2250.EUR.N>)**\\
Interés de las cuentas de ahorro.\\
[Condiciones: uso libre citando la fuente](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Reserve Bank of India, weighted average rate on fresh rupee term deposits](<https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx>)**\\
Interés de las cuentas de ahorro.\\
[Condiciones: uso libre citando la fuente](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**[US Federal Deposit Insurance Corporation, national deposit rates](<https://www.fdic.gov/national-rates-and-rate-caps>)**\\
Interés de las cuentas de ahorro.\\
[Condiciones: dominio público](https://www.fdic.gov/policies)

**[German Finance Ministry, monthly report December 2026](<https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2026/12/Inhalte/Kapitel-2-Analysen/2-2-finanzbildung-fuer-alle-lebensphasen.html>)**\\
Rendimiento supuesto del ahorro a largo plazo.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.bundesfinanzministerium.de/Web/DE/Meta/Impressum/impressum.html)

**[Financial Conduct Authority, Handbook Notice 51: projection rates](<https://www.fca.org.uk/publication/handbook/handbook-notice-51.pdf>)**\\
Rendimiento supuesto del ahorro a largo plazo.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.fca.org.uk/legal)

**[Federal Reserve Bank of Philadelphia, Survey of Professional Forecasters](<https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/spf-q1-2026>)**\\
Rendimiento supuesto del ahorro a largo plazo.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.philadelphiafed.org/about-us/legal-notice)

**[Swiss Federal Tax Administration, report on capital and wealth taxes, 2023](<https://www.estv2.admin.ch/stp/berichte/stp-berichte-2023-20231122-de.pdf>)**\\
Rendimiento supuesto del ahorro a largo plazo.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[Press Information Bureau, India: Employees' Provident Fund interest rate](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2234502&reg=48&lang=2>)**\\
Rendimiento supuesto del ahorro a largo plazo.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://www.pib.gov.in/)

**[State registration departments and laws, stamp duty and registration fees](<https://igr.karnataka.gov.in/>)**\\
Impuesto de timbre y tasas de registro por estado.\\
[Condiciones: sin licencia abierta; cifras citadas con su fuente](https://registration.telangana.gov.in/)

</details>

<details>
<summary><strong>«¿Puedo comprar?» en España, Portugal, Canadá, Austria, Polonia y Suecia</strong></summary>

Precios y alquileres de las ciudades, normas fiscales y de préstamo y tipos de ahorro de la calculadora de vivienda en estos seis países.

**España**

**[Ministerio de Vivienda y Agenda Urbana: valor tasado de la vivienda](<https://cdn.transportes.gob.es/estadistica/BoletinOnline2/35103500.xls>)**\\
Precio de la vivienda por metro cuadrado en las ciudades.\\
[Condiciones: reutilización permitida citando la fuente (Ley 37/2007)](https://datos.gob.es/es/aviso-legal)

**[Ministerio de Vivienda y Agenda Urbana: índice de alquileres de las declaraciones de la renta](<https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv>)**\\
Alquileres en las ciudades.\\
[Condiciones: reutilización permitida citando la fuente (Ley 37/2007)](https://datos.gob.es/es/aviso-legal)

**[Instituto Nacional de Estadística (INE), Encuesta Anual de Estructura Salarial](<https://www.ine.es/jaxiT3/Tabla.htm?t=28201>)**\\
Sueldo de las personas de 25 a 34 años, con jornada parcial y trabajo de parte del año. Elaboración propia con datos extraídos del sitio web del INE.\\
[Condiciones: CC BY 4.0](https://www.ine.es/dyngs/AYU/index.htm?cid=125)

**[Instituto Nacional de Estadística (INE), Estadística de Hipotecas](<https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736170236&menu=ultiDatos&idp=1254735576757>)**\\
Cuánto duran las nuevas hipotecas. Elaboración propia con datos extraídos del sitio web del INE.\\
[Condiciones: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[Legislación española del IRPF y la Seguridad Social, 2026](<https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf>)**\\
Sueldo neto.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf)

**[Banco Central Europeo, tipos de los depósitos a plazo de los hogares, España](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.ES.B.L22.A.R.A.2250.EUR.N>)**\\
Lo que rinde el ahorro en una cuenta bancaria.\\
[Condiciones: libre citando la fuente, cifras sin cambios](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Banco de España, Portal del Cliente Bancario: hipotecas](<https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/>)**\\
Qué parte del sueldo neto puede ir a la cuota del préstamo.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/)

**[Real Decreto 716/2009](<https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352>)**\\
El límite habitual del préstamo: 80 % del precio.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352)

**[Ley 5/2019 de contratos de crédito inmobiliario](<https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814>)**\\
Quién paga cada gasto de la hipoteca.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814)

**[Real Decreto 1426/1989, aranceles notariales](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111>)**\\
Gastos de notaría.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111)

**[Real Decreto 1427/1989, aranceles registrales](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112>)**\\
Gastos del registro de la propiedad.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112)

**[Agència Tributària de Catalunya, impuesto de transmisiones](<https://atc.gencat.cat/ca/tributs/itpajd/>)**\\
Impuesto al comprar en Barcelona.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://atc.gencat.cat/ca/tributs/itpajd/)

**[Agència Tributària Valenciana, impuesto de transmisiones](<https://atv.gva.es/va/>)**\\
Impuesto al comprar en Valencia.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://atv.gva.es/va/)

**[Junta de Andalucía, impuesto de transmisiones](<https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html>)**\\
Impuesto al comprar en Sevilla y Málaga.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html)

**[Diputación Foral de Bizkaia, impuesto de transmisiones](<https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados>)**\\
Impuesto al comprar en Bilbao.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados)

**Portugal**

**[Instituto Nacional de Estadística de Portugal (INE), precio mediano de venta por metro cuadrado](<https://www.ine.pt/xurl/indx/0012234/EN>)**\\
Precio de la vivienda en las ciudades, los 12 meses hasta cada trimestre. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Condiciones: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Instituto Nacional de Estadística de Portugal (INE), alquiler mediano por metro cuadrado de los nuevos contratos](<https://www.ine.pt/xurl/indx/0014696/EN>)**\\
Alquileres en las ciudades, los 12 meses hasta cada trimestre. Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[Condiciones: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[Legislación portuguesa del IRS y la Seguridad Social, 2026](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx>)**\\
Sueldo neto.\\
[Condiciones: texto legal oficial, de libre reutilización](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx)

**[Banco Central Europeo, tipos de los depósitos a plazo de los hogares, Portugal](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.L22.A.R.A.2250.EUR.N>)**\\
Lo que rinde el ahorro en una cuenta bancaria.\\
[Condiciones: libre citando la fuente, cifras sin cambios](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Banco de Portugal, Recomendación macroprudencial 1/2026](<https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf>)**\\
Límites de préstamo sobre precio, cuota sobre sueldo y plazo.\\
[Condiciones: reutilizado con atribución, sin licencia declarada](https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf)

**[Autoridad Tributaria y Aduanera de Portugal: código del impuesto de transmisiones](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx>)**\\
Impuesto al comprar, por tramos del precio.\\
[Condiciones: texto legal oficial, de libre reutilización](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx)

**[Código del Impuesto de Sellos, Portugal](<https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777>)**\\
Impuesto de sellos al comprar.\\
[Condiciones: texto legal oficial, de libre reutilización](https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777)

**[Decreto-ley 48-A/2024, alivio para compradores de hasta 35 años](<https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024>)**\\
Citado en las notas; no entra en las cuentas.\\
[Condiciones: texto legal oficial, de libre reutilización](https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024)

**[Instituto de los Registros y del Notariado, Portugal: escritura en una sola oficina](<https://justica.gov.pt/Servicos/Casa-pronta>)**\\
Tasa de escritura y registro.\\
[Condiciones: reutilizado con atribución, sin licencia declarada](https://justica.gov.pt/Servicos/Casa-pronta)

**Canadá**

**[Estadística de Canadá, censo de 2021: valor de las viviendas en propiedad](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810025601>)**\\
Precio de la vivienda en las ciudades: lo que los propietarios dijeron que valía su casa. Source: Statistics Canada, table 98-10-0256-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Condiciones: Licencia abierta de Estadística de Canadá, uso comercial permitido](https://www.statcan.gc.ca/en/reference/licence)

**[Estadística de Canadá y Sociedad Canadiense de Hipotecas y Vivienda, encuesta del mercado de alquiler](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410013301>)**\\
Alquileres de un piso de dos dormitorios en las ciudades. Source: Statistics Canada, table 34-10-0133-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[Condiciones: Licencia abierta de Estadística de Canadá, uso comercial permitido](https://www.statcan.gc.ca/en/reference/licence)

**[Agencia Tributaria de Canadá, Revenu Québec y leyes fiscales provinciales, 2026](<https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/>)**\\
Sueldo neto.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/)

**[Banco de Canadá, tipo de los depósitos a un año](<https://www.bankofcanada.ca/valet/observations/V80691339/csv>)**\\
Lo que rinde el ahorro en una cuenta bancaria.\\
[Condiciones: reutilización citando la fuente](https://www.bankofcanada.ca/terms/)

**[Instituto de Planificación Financiera y FP Canada, pautas de supuestos de proyección](<https://institutpf.org/en/projection-assumption-guidelines>)**\\
Lo que puede rendir un fondo de acciones.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://institutpf.org/en/projection-assumption-guidelines)

**[Superintendencia de Instituciones Financieras de Canadá, directriz B-20](<https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages>)**\\
El tipo más alto con el que el banco prueba el préstamo.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages)

**[Sociedad Canadiense de Hipotecas y Vivienda, límites de endeudamiento](<https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator>)**\\
Qué parte del sueldo pueden llevarse la vivienda y otras deudas.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator)

**[Ministerio de Finanzas de Canadá, normas de hipotecas aseguradas](<https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html>)**\\
Reglas de entrada en préstamos asegurados.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html)

**[Ministerio de Finanzas de Ontario, impuesto de transmisión de tierras](<https://www.ontario.ca/document/land-transfer-tax>)**\\
Impuesto al comprar en Ottawa y Toronto.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.ontario.ca/document/land-transfer-tax)

**[Ayuntamiento de Toronto, impuesto municipal de transmisión](<https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/>)**\\
El impuesto propio de Toronto al comprar.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/)

**[Gobierno de Columbia Británica, impuesto de transmisión de propiedades](<https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax>)**\\
Impuesto al comprar en Vancouver.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax)

**[Ayuntamiento de Montreal, derechos de transmisión inmobiliaria](<https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279>)**\\
Impuesto al comprar en Montreal.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279)

**[Gobierno de Alberta, tasas del registro de la propiedad](<https://www.alberta.ca/land-titles-overview>)**\\
Tasas de registro en Calgary.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.alberta.ca/land-titles-overview)

**Austria**

**[Estadística de Austria, precios medios de la vivienda del registro de la propiedad](<https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise>)**\\
Precio de los pisos por metro cuadrado en las ciudades. Source: STATISTIK AUSTRIA.\\
[Condiciones: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Estadística de Austria, microcenso de costes de la vivienda](<https://www.statistik.at/statistiken/bevoelkerung-und-soziales/wohnen/wohnkosten>)**\\
El alquiler por metro cuadrado de Viena. Source: STATISTIK AUSTRIA.\\
[Condiciones: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[Legislación austriaca del impuesto sobre la renta y la seguridad social, 2026](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570>)**\\
Sueldo neto.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570)

**[Banco Central Europeo, tipos de los depósitos a plazo de los hogares, Austria](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.AT.B.L22.A.R.A.2250.EUR.N>)**\\
Lo que rinde el ahorro en una cuenta bancaria.\\
[Condiciones: libre citando la fuente, cifras sin cambios](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Autoridad del Mercado Financiero de Austria, circular 02/2025](<https://www.fma.gv.at/en/>)**\\
Referencias de préstamo sobre precio, cuota sobre sueldo y plazo.\\
[Condiciones: reutilizado con atribución, sin licencia declarada](https://www.fma.gv.at/en/)

**[Leyes austriacas del impuesto de transmisiones y de tasas judiciales](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531>)**\\
Impuesto y tasas de registro al comprar.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531)

**Polonia**

**[Banco Nacional de Polonia, base de datos de precios de la vivienda](<https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx>)**\\
Precio de los pisos por metro cuadrado en las ciudades.\\
[Condiciones: reutilizado con atribución, sin licencia declarada](https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx)

**[Legislación polaca del impuesto sobre la renta y la seguridad social, 2026](<https://www.podatki.gov.pl/pit/>)**\\
Sueldo neto.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.podatki.gov.pl/pit/)

**[Banco Central Europeo, tipos de los depósitos a plazo de los hogares, Polonia](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PL.B.L22.F.R.A.2250.PLN.N>)**\\
Lo que rinde el ahorro en una cuenta bancaria.\\
[Condiciones: libre citando la fuente, cifras sin cambios](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Autoridad de Supervisión Financiera de Polonia, Recomendación S](<https://www.knf.gov.pl/>)**\\
Reglas de entrada, cuota sobre sueldo y plazo.\\
[Condiciones: reutilizado con atribución, sin licencia declarada](https://www.knf.gov.pl/)

**[Ministerio de Finanzas de Polonia, impuesto sobre actos de derecho civil](<https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/>)**\\
Impuesto al comprar un piso de segunda mano.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/)

**Suecia**

**[Oficina de estadística de Suecia, precios de venta de pisos en cooperativa](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BO__BO0501__BO0501C/FastprisBRFRegionAr/>)**\\
Precio de los pisos en las ciudades. Source: Statistics Sweden.\\
[Condiciones: CC0, reutilización libre](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[Ley sueca del impuesto sobre la renta, 2026](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/>)**\\
Sueldo neto.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/)

**[Banco Central Europeo, tipos de los depósitos a plazo de los hogares, Suecia](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.SE.B.L22.F.R.A.2250.SEK.N>)**\\
Lo que rinde el ahorro en una cuenta bancaria.\\
[Condiciones: libre citando la fuente, cifras sin cambios](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[Asociación Sueca de Seguros y Agencia Sueca de Pensiones, estándar para previsiones de pensiones](<https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/>)**\\
Lo que puede rendir un fondo de acciones.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/)

**[Ley 2026:226 sobre límites a los préstamos para vivienda](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/>)**\\
Reglas de préstamo sobre precio y amortización.\\
[Condiciones: texto legal oficial, de libre reutilización](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/)

**[Autoridad sueca de cartografía, catastro y registro (Lantmäteriet), impuesto de timbre](<https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/>)**\\
Citado en las notas: los pisos en cooperativa no lo pagan.\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/)

**Para varios de estos países**

**[Autoridad Europea de Valores y Mercados, costes y rentabilidad de los productos de inversión minorista, 2025](<https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf>)**\\
Una rentabilidad pasada a 10 años de los fondos de acciones, tras costes (España, Portugal, Austria, Polonia).\\
[Condiciones: sin licencia abierta; cifra citada con su fuente y enlace](https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf)

</details>

<details>
<summary><strong>Lugares</strong></summary>

**[GeoNames](<https://www.geonames.org/>)**\
Coordenadas de ciudades, recortadas a las que usa la web.\
[Condiciones: CC BY 4.0](https://www.geonames.org/about.html)

</details>

<details>
<summary><strong>Otros documentos citados</strong></summary>

Lo que se afirma sobre qué cuenta la cifra de precios de cada país lleva su enlace y su frase citada en los
archivos de datos del proyecto: documentos y páginas de método de las oficinas de arriba, y de la UNECE. Las normas de préstamos, gastos e impuestos de
la herramienta de vivienda llevan su cita escrita, incluidas leyes alemanas, leyes fiscales de cantones suizos, los requisitos hipotecarios de la
Asociación Suiza de Banqueros y los límites del Banco de la Reserva de la India. Esos textos siguen siendo de sus autores; sus
condiciones no se han comprobado una a una.

</details>

## Diseño, tipografía y software

<details>
<summary><strong>Investigación y orientación</strong></summary>

Las definiciones siguen las notas de comparabilidad de la documentación del proyecto, que se basan en las definiciones laborales de la OIT,
las clasificaciones de ocupaciones ISCO-08 y de educación ISCED, y las categorías de precios COICOP.

El diseño de la página se inspiró en estos trabajos.

### Gráficos claros

- [Franconeri, Padilla, Shah, Zacks y Hullman, The Science of Visual Data Communication (2021)](https://par.nsf.gov/servlets/purl/10350294)
- [Ajani y colegas, sobre gráficos centrados y despejados](https://par.nsf.gov/servlets/purl/10350268)
- [Borkin y colegas, Beyond Memorability (2016)](https://vcg.seas.harvard.edu/publications/20150101-beyond-memorability-visualization-recognition-and-recall/paper)
- [Kong y colegas, sobre títulos de gráficos y memoria (2019)](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1145/3290605.3300576?fields=title,abstract)

### Palabras, adornos, relato y movimiento

- [Stokes y colegas, sobre el texto en gráficos de líneas (2022)](https://arxiv.org/html/2208.01780v3)
- [Bateman y colegas, sobre los adornos en los gráficos (2010)](https://sites.stat.columbia.edu/gelman/communication/Bateman2010.pdf)
- [Segel y Heer, Narrative Visualization (2010)](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf)
- [Tversky y colegas, sobre la animación (2002)](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf)

### Cómo se lee una página

- [Nielsen Norman Group, lo poco que leen los usuarios](https://www.nngroup.com/articles/how-little-do-users-read/)
- [Nielsen Norman Group, desplazamiento y atención](https://www.nngroup.com/articles/scrolling-and-attention/)
- [Datawrapper, el texto en las visualizaciones de datos](https://www.datawrapper.de/blog/text-in-data-visualizations/)

### Ejemplos de gráficos publicados

- [Financial Times, Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md)
- [Pew Research Center, gráficos publicados](https://www.pewresearch.org/short-reads/2026/08/19/after-a-long-fade-is-teen-summer-employment-in-the-us-rebounding/)
- [Our World in Data, gráficos publicados](https://ourworldindata.org/grapher/unemployment-rate-for-young-people)

</details>

<details>
<summary><strong>Tipografía</strong></summary>

Recortada a los caracteres latinos y devanagari que usa la web y servida desde la propia web.

[Instrument Sans](https://github.com/Instrument/instrument-sans), Copyright 2022 The Instrument Sans Project Authors.

[Noto Sans Devanagari](https://github.com/notofonts/devanagari), Copyright 2022 The Noto Project Authors.

[SIL Open Font License 1.1](/fonts/OFL.txt)

</details>

<details>
<summary><strong>Software de código abierto</strong></summary>

Cada uno conserva su licencia.

**Web:** Astro, React, Tailwind CSS, Zod, clsx y tailwind-merge (MIT).

**Proceso de datos:** Python; Pydantic (MIT), pypdf y xlrd (BSD), certifi (MPL 2.0).

**Construcción y pruebas:** TypeScript y Playwright (Apache 2.0); Vitest, pytest, Ruff y Astro check (MIT);
Wrangler (MIT o Apache 2.0).

</details>`,
  licences: { code: "Licencia completa del código", content: "Licencia completa de textos, gráficos y datos recopilados" },
  data: {
    "Gross monthly earnings of all employees, full-time, part-time and marginal, including special payments (nominal wage index).":
      "Ganancias brutas mensuales de todos los empleados, a jornada completa, parcial y marginal, con pagas extra (índice de salarios nominales).",
    "All-worker pay, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100. The office links the old and new survey over 2022 and says the break cannot be fully removed.":
      "Sueldo de todos los trabajadores, no de 25-34 años: la serie de la OIT termina en 2022. Con base 2019 = 100. La oficina enlaza la encuesta antigua y la nueva a lo largo de 2022 y dice que la ruptura no puede eliminarse del todo.",
    "Rebased so that 2019 = 100. October 2025 was never collected, so 2026 is January to the newest quarter against the same months of 2019. 2025 is the bureau's own annual average.":
      "Con base 2019 = 100. Octubre de 2025 nunca se recogió, así que 2026 va de enero al trimestre más reciente frente a los mismos meses de 2019. 2025 es la media anual de la propia oficina.",
    "Pay after prices, all ages":
      "Sueldo descontados los precios, todas las edades",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff. The 2026 figure is provisional.":
      "Edades 22-29 de las estadísticas nacionales. Con base 2019 = 100. 2021: nueva clasificación de ocupaciones (SOC 2020) en la ponderación; la ONS publicó 2021 con la antigua y la nueva. 2020 y 2021 incluyen personal en suspensión temporal. La cifra de 2026 es provisional.",
    "Eurostat labour cost index, wages and salaries per hour worked, gross, all ages, industry, construction and services (NACE B to S), public sector included in most of them.":
      "Índice de costes laborales de Eurostat, sueldos y salarios por hora trabajada, brutos, todas las edades, industria, construcción y servicios (NACE B a S), con el sector público en la mayoría.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      "Sueldo por hora de todos los trabajadores, no de 25-34 años: la encuesta cambió en 2021 y 2024. Con base 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      "Sueldo por hora de todos los trabajadores, no de 25-34 años: la serie de la OIT termina en 2020. Con base 2019 = 100.",
    "All-worker pay per hour, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.":
      "Sueldo por hora de todos los trabajadores, no de 25-34 años: las cifras de la OIT para 25-34 vienen de una encuesta anual de ingresos (EU-SILC), algunas en euros. Con base 2019 = 100.",
    "All-worker pay per hour, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      "Sueldo por hora de todos los trabajadores, no de 25-34 años: la encuesta cambió en 2021. Con base 2019 = 100.",
    "National consumer price index. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent).":
      "Índice de precios al consumo nacional. El CPI-U cuenta el coste de la casa de los propietarios como un alquiler imputado (alquiler equivalente del propietario).",
    "Rebased so that 2019 = 100. October 2025 was not collected; 2025 is the bureau's own annual average.":
      "Con base 2019 = 100. Octubre de 2025 no se recogió; 2025 es la media anual de la propia oficina.",
    "National consumer price index. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      "Índice de precios al consumo nacional. El IPC de Canadá cuenta directamente los costes de los propietarios: intereses de hipoteca, coste de reposición e impuesto sobre la propiedad, así que las subidas de tipos de 2022-2023 lo elevaron.",
    "National consumer price index. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      "Índice de precios al consumo nacional. El IPC de China da poco peso a la vivienda; la casa en propiedad entra como alquiler imputado.",
    "National consumer price index. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Índice de precios al consumo nacional. El IPC nacional alemán (VPI) cuenta la casa en propiedad como un alquiler equivalente; el IPCA de la UE no.",
    "National consumer price index. Japan's CPI includes an imputed rent for owner-occupied homes.":
      "Índice de precios al consumo nacional. El IPC de Japón incluye un alquiler imputado para las casas en propiedad.",
    "National consumer price index. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      "Índice de precios al consumo nacional. El IPC de India recoge la vivienda (alquileres) solo en ciudades y pueblos grandes; la vivienda rural no se mide.",
    "Rebased so that 2019 = 100. The years before 2025 are MOSPI's own linked back series.":
      "Con base 2019 = 100. Los años anteriores a 2025 son la serie enlazada hacia atrás por MOSPI.",
    "National consumer price index. For the UK the index is CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      "Índice de precios al consumo nacional. Para el Reino Unido, el Banco Mundial recoge el CPIH, que cuenta el coste de la casa de los propietarios como alquiler imputado; las noticias citan el CPI, que lo deja fuera (3,4 % frente a 3,9 % en 2025).",
    "National consumer price index. French CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo nacional. El IPC francés deja fuera la casa en propiedad.",
    "National consumer price index. Italian CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo nacional. El IPC italiano deja fuera la casa en propiedad.",
    "National consumer price index. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      "Índice de precios al consumo nacional. El IPCA cubre a familias urbanas de 16 zonas que ganan de 1 a 40 salarios mínimos; solo alquiler, sin costes de propietarios.",
    "National consumer price index. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      "Índice de precios al consumo nacional. El IPC suizo cuenta la casa en propiedad como un alquiler equivalente, así que los alquileres pesan mucho. No incluye las primas del seguro médico obligatorio, que subieron con fuerza.",
    "National consumer price index. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Índice de precios al consumo nacional. El IPC de Irlanda cuenta el coste de los propietarios mediante los intereses de la hipoteca, así que las subidas de tipos de 2022-2023 lo elevaron; el IPCA de la UE los deja fuera.",
    "National consumer price index. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Índice de precios al consumo nacional. El IPC nacional de Austria cuenta parte del coste de quienes viven en su casa, pero no la compra de una vivienda.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Austria's own 12-month change on the same month of 2025.":
      "Con base 2019 = 100. Los meses de 2026 siguen la variación a 12 meses de Statistics Austria sobre el mismo mes de 2025.",
    "National consumer price index. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Índice de precios al consumo nacional. El IPC neerlandés cuenta la vivienda en propiedad como un alquiler equivalente; el IPCA de la UE no.",
    "National consumer price index. Spanish CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo nacional. El IPC español deja fuera la vivienda en propiedad.",
    "National consumer price index. Portuguese CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo nacional. El IPC portugués deja fuera la vivienda en propiedad.",
    "National consumer price index. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Índice de precios al consumo nacional. El IPC de Suecia cuenta directamente el coste de los propietarios, entre otros los intereses y la depreciación, así que las subidas de tipos de 2022-2023 lo elevaron.",
    "National consumer price index. Polish CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo nacional. El IPC polaco deja fuera la vivienda en propiedad.",
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Poland's own 12-month change on the same month of 2025.":
      "Con base 2019 = 100. Los meses de 2026 siguen la variación a 12 meses de la oficina polaca sobre el mismo mes de 2025.",
    "BIS selected residential property prices, nominal, quarterly; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: viviendas de segunda mano, por vivienda, desestacionalizados (Reserva Federal, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, quarterly; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: índice de precios de propiedad residencial hasta 2021, MLS Home Price Index desde 2022.",
    "BIS selected residential property prices, nominal, quarterly; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; 70 ciudades: viviendas de segunda mano en 70 ciudades grandes y medianas (BPI a partir de los índices municipales de la NBS).",
    "BIS selected residential property prices, nominal, quarterly; national: Destatis House Price Index, all dwellings.":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: índice de precios de vivienda de Destatis, todas las viviendas.",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (MLIT).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, ajustados por calidad (MLIT).",
    "BIS selected residential property prices, nominal, quarterly; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; 10 ciudades y luego 18: viviendas nuevas y usadas en 10 ciudades hasta el 1.er trimestre de 2022, 18 ciudades desde el 2.º trimestre de 2022 (RBI).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, per dwelling (ONS).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, por vivienda (ONS).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (INSEE).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, ajustados por calidad (INSEE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, ajustados por calidad (Banco de Italia, Istat).",
    "BIS selected residential property prices, nominal, quarterly; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; áreas metropolitanas: viviendas nuevas y usadas en áreas metropolitanas (Banco Central de Brasil).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, ajustados por calidad, compradas con préstamo (Oficina Federal de Estadística).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, ajustados por calidad (Oficina Central de Estadística de Irlanda, CSO).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Central Bank of Austria).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas (Banco Central de Austria).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, ajustados por calidad (Oficina de Estadística de los Países Bajos, CBS; NVM).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, ajustados por calidad (Eurostat con datos del INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, based on sales (INE).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas, a partir de ventas (INE).",
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Statistics Sweden).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: todas las viviendas (Oficina de Estadística de Suecia, SCB).",
    "BIS selected residential property prices, nominal, quarterly; national: new and existing flats only (Statistics Poland).":
      "BPI, precios de vivienda seleccionados, nominales, trimestrales; nacional: solo pisos nuevos y usados (Oficina de Estadística de Polonia, GUS).",
    "BLS CPI-U rent of primary residence, monthly.":
      "Alquiler de la vivienda habitual, BLS CPI-U, mensual.",
    "Statistics Canada CPI rent, monthly.":
      "IPC de alquiler de Statistics Canada, mensual.",
    "OECD CPI CP041 actual rentals for housing, national index, monthly.":
      "IPC de la OCDE CP041, alquileres reales de vivienda, índice nacional, mensual.",
    "Statistics Bureau CPI national rent (家賃), monthly.":
      "Alquiler nacional (家賃) en el IPC de la oficina de estadística, mensual.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals. The 2012 base ends in December 2025 and is not chained to the 2024 base.":
      "Con base 2019 = 100. Grupo vivienda, no los alquileres reales (COICOP 04.1). La base 2012 termina en diciembre de 2025 y no está enlazada con la base 2024.",
    "ONS CPI 04.1 actual rentals for housing, monthly.":
      "IPC de la ONS 04.1, alquileres reales de vivienda, mensual.",
    "Eurostat harmonised CPI CP041 actual rentals for housing, monthly.":
      "IPC armonizado de Eurostat CP041, alquileres reales de vivienda, mensual.",
    "IBGE IPCA residential rent, monthly changes chained to an index.":
      "Alquiler de vivienda del IPCA del IBGE, variaciones mensuales encadenadas en un índice.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest.":
      "Con base 2019 = 100. Para Irlanda no se usa la serie de la OCDE: incluye también intereses de hipoteca.",
    "Rebased so that 2019 = 100. The national rent series the OECD carries stops at December 2025.":
      "Con base 2019 = 100. La serie nacional de alquiler de la OCDE termina en diciembre de 2025.",
    "Yearly pay per full-time job":
      "Sueldo anual por puesto a jornada completa",
    "OECD average annual wage: national-accounts wage bill per full-time-equivalent employee, gross, mean, all ages and sectors. Part-time work is counted as a share of a full-time job, so a shift to part-time does not lower it.": "Salario medio anual de la OCDE: masa salarial de las cuentas nacionales por empleado equivalente a jornada completa, bruto, media, todas las edades y sectores. El trabajo a tiempo parcial cuenta como una fracción de un empleo completo, así que pasar a parcial no lo reduce.",
    "All-worker fallback, not 25-34: the survey changed in 2020, 2025. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: la encuesta cambió en 2020 y 2025. Recalculado para que 2019 = 100.",
    "Labour Force Survey: usual gross pay of employees, mean, full- and part-time, monthly as derived by the ILO.": "Encuesta de población activa: sueldo bruto habitual de los asalariados, media, jornada completa y parcial, mensual según lo calcula la OIT.",
    "Ages 25-34 from ILOSTAT. Rebased so that 2019 = 100.": "Edades 25-34 de ILOSTAT. Recalculado para que 2019 = 100.",
    "NBS average yearly wage of employed persons in urban NON-PRIVATE units (state, collective, joint-stock and foreign-invested units with 5 or more staff), gross, mean, all ages. Private firms, the self-employed and rural work are left out.": "Salario medio anual de la NBS de los ocupados en entidades urbanas NO PRIVADAS (estatales, colectivas, por acciones y con inversión extranjera, con 5 o más empleados), bruto, media, todas las edades. Quedan fuera las empresas privadas, los autónomos y el trabajo rural.",
    "All-worker fallback, not 25-34: no 25-34 pay series is published. 2020 and 2022 are read from the next year's release (figure minus its increase). Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: no se publica una serie de sueldos de 25-34. 2020 y 2022 se toman de la publicación del año siguiente (la cifra menos su subida). Recalculado para que 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: la serie de la OIT termina en 2022. Recalculado para que 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO publishes no 25-34 earnings series. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: la OIT no publica una serie de ingresos de 25-34. Recalculado para que 2019 = 100.",
    "Periodic Labour Force Survey: earnings of employees (regular salaried and casual), mean. The self-employed, about half of Indian workers, are not in it.": "Encuesta periódica de población activa: ingresos de los empleados (asalariados fijos y eventuales), media. No incluye a los autónomos, cerca de la mitad de quienes trabajan en India.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100.": "Edades 25-34 de ILOSTAT, que se mantienen aunque la encuesta cambió en 2025: no hay una serie de todos los trabajadores a la que recurrir. Recalculado para que 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series has no 2019 figure. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: la serie de la OIT no tiene cifra de 2019. Recalculado para que 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: la encuesta cambió en 2021 y 2024. Recalculado para que 2019 = 100.",
    "All-worker fallback, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: la serie de la OIT termina en 2020. Recalculado para que 2019 = 100.",
    "Continuous PNAD: usual gross pay of employees from the main job, mean, full- and part-time.": "PNAD Continua: sueldo bruto habitual de los empleados en su trabajo principal, media, jornada completa y parcial.",
    "All-worker fallback, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: las cifras de 25-34 de la OIT vienen de una encuesta anual de ingresos (EU-SILC), algunas en euros. Recalculado para que 2019 = 100.",
    "All-worker fallback, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.": "Dato de todos los trabajadores en lugar de 25-34 años: la encuesta cambió en 2021. Recalculado para que 2019 = 100.",
    "World Bank consumer price index, annual average. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent). The World Bank series ends in 2024; 2025 is carried forward with BLS CPI-U, the same index.": "Índice de precios al consumo del Banco Mundial, media anual. El CPI-U cuenta el coste de la casa de los propietarios como un alquiler imputado (alquiler equivalente del propietario). La serie del Banco Mundial termina en 2024; 2025 se prolonga con el CPI-U de la BLS, el mismo índice.",
    "Rebased so that 2019 = 100. 2025 carried forward with BLS CPI-U (the World Bank series ends earlier).": "Recalculado para que 2019 = 100. 2025 prolongado con el CPI-U de la BLS (la serie del Banco Mundial termina antes).",
    "World Bank consumer price index, annual average. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC de Canadá cuenta directamente los costes de los propietarios: intereses de hipoteca, coste de reposición e impuesto sobre la propiedad, así que las subidas de tipos de 2022-2023 lo elevaron.",
    "Rebased so that 2019 = 100.": "Recalculado para que 2019 = 100.",
    "World Bank consumer price index, annual average. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC de China da poco peso a la vivienda; la casa en propiedad entra como alquiler imputado.",
    "World Bank consumer price index, annual average. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC nacional alemán (VPI) cuenta la casa en propiedad como un alquiler equivalente; el IPCA de la UE no.",
    "World Bank consumer price index, annual average. Japan's CPI includes an imputed rent for owner-occupied homes.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC de Japón incluye un alquiler imputado para las casas en propiedad.",
    "World Bank consumer price index, annual average. India's CPI prices housing (rents) in towns only; rural housing is not priced.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC de India recoge la vivienda (alquileres) solo en ciudades y pueblos grandes; la vivienda rural no se mide.",
    "World Bank consumer price index, annual average. For the UK the World Bank carries CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).": "Índice de precios al consumo del Banco Mundial, media anual. Para el Reino Unido, el Banco Mundial recoge el CPIH, que cuenta el coste de la casa de los propietarios como alquiler imputado; las noticias citan el CPI, que lo deja fuera (3,4 % frente a 3,9 % en 2025).",
    "World Bank consumer price index, annual average. French CPI leaves out owner-occupied housing.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC francés deja fuera la casa en propiedad.",
    "World Bank consumer price index, annual average. Italian CPI leaves out owner-occupied housing.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC italiano deja fuera la casa en propiedad.",
    "World Bank consumer price index, annual average. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.": "Índice de precios al consumo del Banco Mundial, media anual. El IPCA cubre a familias urbanas de 16 zonas que ganan de 1 a 40 salarios mínimos; solo alquiler, sin costes de propietarios.",
    "World Bank consumer price index, annual average. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.": "Índice de precios al consumo del Banco Mundial, media anual. El IPC suizo cuenta la casa en propiedad como un alquiler equivalente, así que los alquileres pesan mucho. No incluye las primas del seguro médico obligatorio, que subieron con fuerza.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: viviendas de segunda mano, por vivienda, desestacionalizados (Reserva Federal, CoreLogic, NAR).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: índice de precios de propiedad residencial hasta 2021, MLS Home Price Index desde 2022.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; 70 ciudades: viviendas de segunda mano en 70 ciudades grandes y medianas (BPI a partir de los índices municipales de la NBS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Destatis House Price Index, all dwellings.": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: índice de precios de vivienda de Destatis, todas las viviendas.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (MLIT).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, ajustados por calidad (MLIT).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; 10 ciudades y luego 18: viviendas nuevas y usadas en 10 ciudades hasta el 1.er trimestre de 2022, 18 ciudades desde el 2.º trimestre de 2022 (RBI).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, per dwelling (ONS).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, por vivienda (ONS).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (INSEE).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, ajustados por calidad (INSEE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Bank of Italy, Istat).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, ajustados por calidad (Banco de Italia, Istat).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; áreas metropolitanas: viviendas nuevas y usadas en áreas metropolitanas (Banco Central de Brasil).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).": "Precios de vivienda residencial seleccionados del BPI, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, ajustados por calidad, compradas con préstamo (Oficina Federal de Estadística).",
    "BLS CPI-U rent of primary residence, annual average.": "Alquiler de la vivienda habitual del CPI-U de la BLS, media anual.",
    "Statistics Canada CPI rent, annual mean of the monthly index.": "Alquiler del IPC de Statistics Canada, media anual del índice mensual.",
    "OECD CPI CP041 actual rentals for housing, annual index.": "IPC de la OCDE, CP041 alquileres efectivos de vivienda, índice anual.",
    "Statistics Bureau CPI national rent (家賃), annual mean.": "Alquiler nacional del IPC de la Oficina de Estadística de Japón (家賃), media anual.",
    "2015-base and 2020-base files spliced on 2020, then rebased so that 2019 = 100.": "Series con base 2015 y base 2020 empalmadas en 2020 y recalculadas para que 2019 = 100.",
    "MOSPI CPI Housing group, Urban, All India. Rural Housing is unpublished.": "Grupo Vivienda del IPC del MOSPI, urbano, toda la India. La vivienda rural no se publica.",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals.": "Recalculado para que 2019 = 100. Vivienda, no los alquileres efectivos de COICOP 04.1.",
    "ONS CPI 04.1 actual rentals for housing, annual index.": "IPC de la ONS, 04.1 alquileres efectivos de vivienda, índice anual.",
    "IBGE IPCA residential rent, monthly changes chained to an index, then annual mean.": "Alquiler residencial del IPCA del IBGE, cambios mensuales encadenados en un índice y luego media anual.",
    "Monthly changes chained from January 2019, then rebased so that 2019 = 100.": "Cambios mensuales encadenados desde enero de 2019 y recalculados para que 2019 = 100.",
    "Notary and land registry fees under the GNotKG fee law, about 1.5-2% of the price": "Gastos de notaría y registro según la ley de aranceles GNotKG, alrededor del 1,5-2 % del precio",
    "Agent fee: by law (BGB sections 656c-656d) a buyer of a flat or house pays at most half; usually 3.57% of the price, VAT included, lower in some states (about 2.98% in Bremen and Hesse)": "Comisión de la agencia: por ley (artículos 656c-656d del BGB) quien compra un piso o casa paga como mucho la mitad; normalmente el 3,57 % del precio, IVA incluido, menos en algunos estados federados (cerca del 2,98 % en Bremen y Hesse)",
    "Grunderwerbsteuer rate set by each state (Grunderwerbsteuergesetz section 11 and state laws)": "Tipo del impuesto de compra (Grunderwerbsteuer) que fija cada estado federado (artículo 11 de la ley del impuesto y leyes regionales)",
    "Typical German initial repayment (Tilgung): 2% of the loan a year, on top of interest": "Devolución inicial habitual en Alemania (Tilgung): 2 % del préstamo al año, además de los intereses",
    "Our assumption: fixed for 10 years. The rate shown is for loans fixed for over 10 years; the borrower may leave after 10 years (BGB section 489)": "Nuestro supuesto: fijo durante 10 años. El interés mostrado es para préstamos fijados a más de 10 años; el prestatario puede salir a los 10 años (artículo 489 del BGB)",
    "Assumption: the seller pays the same agent fee as the buyer": "Supuesto: quien vende paga la misma comisión de agencia que quien compra",
    "Bank of England and FCA, policy statement PS19/26, October 2026: a loan of 4.5 times yearly pay before tax or more counts as high, and such loans should stay within 15% of new lending. Some lenders go higher for some buyers": "Banco de Inglaterra y FCA, declaración de política PS19/26, octubre de 2026: un préstamo de 4,5 veces el sueldo anual antes de impuestos o más se considera alto, y estos préstamos no deben pasar del 15 % de los nuevos. Algunos bancos prestan más a ciertos compradores",
    "A 10% deposit. English Housing Survey 2025-26: 63% of first-time buyers put down less than 20%. 5% is possible at a higher rate": "Una entrada del 10 %. English Housing Survey 2025-26: el 63 % de quienes compran por primera vez da menos del 20 %. Es posible dar un 5 % con un interés más alto",
    "A 30-year loan. English Housing Survey 2025-26: 62% of first-time buyers with a mortgage took 30 years or more": "Un préstamo a 30 años. English Housing Survey 2025-26: el 62 % de los primeros compradores con hipoteca la pidió a 30 años o más",
    "The Bank of England rate shown is for loans fixed for 5 years": "El interés del Banco de Inglaterra mostrado es para préstamos fijados a 5 años",
    "Assumption: agent and legal fees of about 2% of the price when selling": "Supuesto: comisión de agencia y gastos legales de alrededor del 2 % del precio al vender",
    "The rate of the 30-year fixed mortgage never changes": "El interés de la hipoteca fija a 30 años no cambia nunca",
    "US consumer regulator CFPB: consider keeping the mortgage at 28 to 35% of pay before tax": "El regulador de consumo de EE. UU. (CFPB): plantéate mantener la hipoteca entre el 28 y el 35 % del sueldo antes de impuestos",
    "The rate shown is for a mortgage fixed for 10 years": "El interés mostrado es para una hipoteca fija a 10 años",
    "Typical Swiss bank expectation: own funds of 20% of the price, as banks lend up to 80%": "Lo que suelen pedir los bancos suizos: fondos propios del 20 % del precio, porque prestan hasta el 80 %",
    "Swiss Bankers Association minimum requirements for mortgages, recognised by the regulator FINMA: at least 10% own funds, measured on the value the bank accepts for the home; money from the workplace pension does not count towards it": "Requisitos mínimos para hipotecas de la Asociación Suiza de Banqueros, reconocidos por el regulador FINMA: al menos un 10 % de fondos propios, sobre el valor que el banco acepta para la casa; el dinero del plan de pensiones de empresa no cuenta para ello",
    "Swiss Bankers Association minimum requirements: the loan must fall to two thirds of the value the bank accepts for the home": "Requisitos mínimos de la Asociación Suiza de Banqueros: el préstamo debe bajar a dos tercios del valor que el banco reconoce a la casa",
    "Swiss Bankers Association minimum requirements: two thirds must be reached within 15 years": "Requisitos mínimos de la Asociación Suiza de Banqueros: los dos tercios deben alcanzarse en 15 años",
    "Typical notary and land registry fees, about 0.2% (Zurich) to 0.7% of the price; set by each canton": "Gastos habituales de notaría y registro, del 0,2 % (Zúrich) al 0,7 % del precio; los fija cada cantón",
    "Canton of Zurich: no property transfer tax since 2005": "Cantón de Zúrich: sin impuesto de transmisión de propiedad desde 2005",
    "Canton of Geneva registration duty (LDE art. 33): 3%; a rebate for lower-priced main homes (Casatax) is not counted": "Derecho de registro del cantón de Ginebra (LDE art. 33): 3 %; no se cuenta la rebaja para viviendas habituales baratas (Casatax)",
    "Typical Swiss agent fee paid by the seller, 2-3% of the price": "Comisión habitual de agencia en Suiza que paga quien vende, del 2 al 3 % del precio",
    "Most Indian home loans have a floating rate, which can change at any time": "La mayoría de las hipotecas de India tienen interés variable, que puede cambiar en cualquier momento",
    "Reserve Bank of India loan-to-value cap: up to 90% of the price for loans up to Rs 30 lakh": "Límite préstamo-valor del Banco de la Reserva de la India: hasta el 90 % del precio en préstamos de hasta 30 lakh de rupias",
    "Reserve Bank of India loan-to-value cap: up to 80% for loans of Rs 30-75 lakh": "Límite préstamo-valor del Banco de la Reserva de la India: hasta el 80 % en préstamos de 30 a 75 lakh de rupias",
    "Reserve Bank of India loan-to-value cap: up to 75% for loans above Rs 75 lakh": "Límite préstamo-valor del Banco de la Reserva de la India: hasta el 75 % en préstamos de más de 75 lakh de rupias",
    "Income tax, new regime, tax year 2025-26: standard deduction for employees, taken off yearly pay before the bands": "Impuesto sobre la renta, nuevo régimen, año fiscal 2025-26: deducción estándar para asalariados, que se resta del sueldo anual antes de los tramos",
    "Income tax, new regime, tax year 2025-26: no tax up to Rs 12 lakh of taxable income; just above it, never more tax than the income over the limit": "Impuesto sobre la renta, nuevo régimen, año fiscal 2025-26: sin impuesto hasta 12 lakh de rupias de renta imponible; justo por encima, el impuesto nunca supera lo que se pasa del límite",
    "Health and education cess: 4% on top of the income tax": "Recargo de sanidad y educación: un 4 % sobre el impuesto sobre la renta",
    "Assumption: agent fee of 2% when selling; no official figure found": "Supuesto: comisión de agencia del 2 % al vender; no hemos encontrado cifra oficial",
    "new housing loan, rate fixed over 10 years": "hipoteca nueva, interés fijo a más de 10 años",
    "loan of up to 75% of the price, rate fixed for 5 years": "hipoteca de hasta el 75 % del precio, interés fijo a 5 años",
    "mortgage with the rate fixed for 10 years": "hipoteca con interés fijo a 10 años",
    "new housing loan, average across commercial banks": "hipoteca nueva, media de la banca comercial",
    "average full-time job in the whole country": "empleo medio a jornada completa en todo el país",
    "average salaried job in a city of over a million": "empleo asalariado medio en una ciudad de más de un millón de habitantes",
    "Current Population Survey: median usual weekly pay of full-time wage and salary workers aged 25 to 34, gross.": "Encuesta de población: mediana del sueldo semanal habitual de asalariados a jornada completa de 25 a 34 años, bruto.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100.": "Edades 25–34 de la estadística nacional. Índice con 2019 = 100.",
    "Basic Survey on Wage Structure: mean pay of full-time employees aged 25 to 34 at private firms of 10 or more, June pay times 12 plus bonuses.": "Encuesta básica de salarios: sueldo medio de empleados a jornada completa de 25 a 34 años en empresas privadas de 10 o más, paga de junio por 12 más primas.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the ministry re-worked 2019 on it (all-age scheduled pay 306.0 thousand yen against 307.7 first published). The 2019 figure here is the first published one.": "Edades 25–34 de la estadística nacional. Índice con 2019 = 100. 2020: nuevo método de estimación; el ministerio recalculó 2019 con él (salario fijo de todas las edades: 306,0 mil yenes frente a 307,7 publicados al principio). La cifra de 2019 aquí es la primera publicada.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the 2019 figure here is the ministry's own re-working of 2019 on it.": "Edades 25–34 de la estadística nacional. Índice con 2019 = 100. 2020: nuevo método de estimación; la cifra de 2019 es el recálculo del propio ministerio con él.",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2023: new table: the survey's upper age limit rose from 66 to 68, which does not touch ages 25 to 34.": "Edades 25–34 de la estadística nacional. Índice con 2019 = 100. 2023: tabla nueva: la edad máxima de la encuesta subió de 66 a 68, lo que no afecta a las edades de 25 a 34.",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100. It ends before 2025, when the survey changed with no link to the old figures.": "Edades 25–34 de ILOSTAT, mantenidas aunque la encuesta cambió en 2025: no hay una serie de todos los trabajadores que la sustituya. Índice con 2019 = 100. Termina antes de 2025, cuando la encuesta cambió sin enlace con las cifras antiguas.",
    "Annual Survey of Hours and Earnings: median gross annual pay of full-time employees aged 22 to 29 in the same job for over a year.": "Encuesta anual de horas y salarios: mediana del sueldo bruto anual de empleados a jornada completa de 22 a 29 años que llevan más de un año en el mismo puesto.",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff.": "Edades 22–29 de la estadística nacional. Índice con 2019 = 100. 2021: nueva clasificación de ocupaciones (SOC 2020) en la ponderación; la ONS publicó 2021 con la antigua y la nueva. 2020 y 2021 incluyen personal en suspensión temporal.",
    "Salary structure statistics: mean monthly salary at full time of employees aged 25 to 34, all sectors.": "Estadística de estructura salarial: sueldo mensual medio a jornada completa de empleados de 25 a 34 años, todos los sectores.",
    "full-time employees in social insurance, trainees left out, median gross monthly pay times 12": "empleados a jornada completa con seguro social, sin aprendices, mediana del sueldo bruto mensual por 12",
    "full-time employees aged 22 to 29, median gross annual pay (same job over a year)": "empleados a jornada completa de 22 a 29 años, mediana del sueldo bruto anual (mismo puesto durante un año)",
    "new conventional home-purchase loans, all terms (average contract rate, quarterly)": "préstamos convencionales nuevos para comprar vivienda, todos los plazos (interés medio del contrato, trimestral)",
    "full-time wage and salary workers aged 25 to 34, median usual weekly pay times 52": "asalariados a jornada completa de 25 a 34 años, mediana del sueldo semanal habitual por 52",
    "employees aged up to 29, median gross monthly pay at full time, times 12": "empleados de hasta 29 años, mediana del sueldo bruto mensual a jornada completa, por 12",
    "Bureau of Labor Statistics": "Oficina de Estadísticas Laborales",
    "Statistics Canada": "Oficina de estadística de Canadá",
    "National Bureau of Statistics": "Oficina Nacional de Estadística",
    "Destatis": "Destatis",
    "Statistics Bureau": "Oficina de Estadística",
    "Statistics ministry (MoSPI)": "Ministerio de Estadística (MoSPI)",
    "Office for National Statistics": "Oficina de Estadística Nacional",
    "Insee": "Insee",
    "Istat": "Istat",
    "IBGE": "IBGE",
    "Federal Statistical Office": "Oficina Federal de Estadística",
    "Rent": "Alquiler",
    "What owners’ homes would rent for": "Lo que costaría alquilar la casa del propietario",
    "Health insurance you buy": "Seguro médico que pagas tú",
    "Buying a home": "Comprar casa",
    "Home-loan interest": "Intereses de hipoteca",
    "Owners’ real costs, with loan interest": "Costes reales del propietario, con los intereses",
    "Health insurance": "Seguro médico",
    "A cost for owners’ homes": "Un coste por la casa en propiedad",
    "Private health insurance": "Seguro médico privado",
    "Public health insurance": "Seguro médico público",
    "Rent, urban areas only": "Alquiler, solo zonas urbanas",
    "What owners’ homes in urban areas would rent for": "Lo que costaría alquilar las casas de propietarios en zonas urbanas",
    "Housing in villages": "Casas de los pueblos",
    "Rural areas": "Zonas rurales",
    "People who live alone": "Gente que vive sola",
    "Council tax": "Impuesto municipal",
    "National Insurance": "Cotizaciones sociales (National Insurance)",
    "Top-up health insurance": "Seguro médico complementario",
    "Owners’ homes": "Casas en propiedad",
    "Accident insurance": "Seguro de accidentes",
    "Private health plans": "Planes médicos privados",
    "Yearly car tax": "Impuesto anual del coche",
    "Extra hospital insurance": "Seguro hospitalario extra",
    "Compulsory health insurance": "Seguro médico obligatorio",
    "What you pay yourself is in. What your employer pays is not.": "Entra lo que pagas tú. No entra lo que paga tu empresa.",
    "Eye and dental care are in. Insurance is not.": "Entran la óptica y el dentista. El seguro no.",
    "Private insurance is in. Public insurance is not.": "Entra el seguro privado. El público no.",
    "What you pay into public insurance does not show.": "Lo que pagas al seguro público no se refleja.",
    "A higher premium does not show.": "Una prima más cara no se refleja.",
    "Top-up insurance is in. Public insurance is not.": "Entra el seguro complementario. El público no.",
    "Accident insurance is in. We found nothing on the rest.": "Entra el seguro de accidentes. No hemos encontrado nada sobre el resto.",
    "Private health plans are in.": "Entran los planes médicos privados.",
    "Extra hospital insurance is in. The compulsory one is not.": "Entra el seguro hospitalario extra. El obligatorio no.",
    "Hourly pay in private firms": "Sueldo por hora en empresas privadas",
    "Weekly pay, all ages": "Sueldo semanal, todas las edades",
    "Private firms": "Empresas privadas",
    "All employees, bonuses included": "Todos los empleados, con pagas extra",
    "The labour ministry’s pay index": "El índice de sueldos del Ministerio de Trabajo",
    "Salaried men, 2017–18 to 2023–24": "Hombres asalariados, de 2017–18 a 2023–24",
    "Average weekly pay": "Sueldo semanal medio",
    "Take-home pay in private firms": "Sueldo neto en empresas privadas",
    "Pay set in union contracts": "Sueldo fijado en convenios colectivos",
    "Pay from all jobs": "Sueldo de todos los empleos",
    "The same mix of jobs each year": "Mismos empleos cada año",
    "No prices were collected in October 2025: government shutdown.": "En octubre de 2025 no se recogieron precios: cierre del Gobierno.",
    "It does not publish how much each item counts, says the IMF, so nobody outside can check.": "No publica cuánto pesa cada artículo, dice el FMI, así que nadie de fuera puede comprobarlo.",
    "Until February 2026 its shopping list dated from 2011–12.": "Hasta febrero de 2026 su lista de la compra era de 2011–12.",
    "The news quotes a version without homeowners’ costs: 3.4% in 2025 alone.": "Las noticias citan una versión sin costes de propietarios: un 3,4 % solo en 2025.",
    "Compulsory health insurance is left out.": "El seguro médico obligatorio queda fuera.",
    "World Bank consumer price index, annual average. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      "Índice de precios al consumo del Banco Mundial, media anual. El IPC de Irlanda cuenta el coste de los propietarios mediante los intereses de la hipoteca, así que las subidas de tipos de 2022-2023 lo elevaron; el IPCA de la UE los deja fuera.",
    "World Bank consumer price index, annual average. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      "Índice de precios al consumo del Banco Mundial, media anual. El IPC nacional de Austria cuenta parte del coste de quienes viven en su casa, pero no la compra de una vivienda.",
    "World Bank consumer price index, annual average. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      "Índice de precios al consumo del Banco Mundial, media anual. El IPC neerlandés cuenta la vivienda en propiedad como un alquiler equivalente; el IPCA de la UE no.",
    "World Bank consumer price index, annual average. Spanish CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo del Banco Mundial, media anual. El IPC español deja fuera la vivienda en propiedad.",
    "World Bank consumer price index, annual average. Portuguese CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo del Banco Mundial, media anual. El IPC portugués deja fuera la vivienda en propiedad.",
    "World Bank consumer price index, annual average. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      "Índice de precios al consumo del Banco Mundial, media anual. El IPC de Suecia cuenta directamente el coste de los propietarios, entre otros los intereses y la depreciación, así que las subidas de tipos de 2022-2023 lo elevaron.",
    "World Bank consumer price index, annual average. Polish CPI leaves out owner-occupied housing.":
      "Índice de precios al consumo del Banco Mundial, media anual. El IPC polaco deja fuera la vivienda en propiedad.",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Central Statistics Office).":
      "BPI, precios de vivienda seleccionados, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, ajustados por calidad (Oficina Central de Estadística de Irlanda, CSO).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Central Bank of Austria).":
      "BPI, precios de vivienda seleccionados, nominales, media anual de cuatro trimestres; nacional: todas las viviendas (Banco Central de Austria).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      "BPI, precios de vivienda seleccionados, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, ajustados por calidad (Oficina de Estadística de los Países Bajos, CBS; NVM).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      "BPI, precios de vivienda seleccionados, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, ajustados por calidad (Eurostat con datos del INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, based on sales (INE).":
      "BPI, precios de vivienda seleccionados, nominales, media anual de cuatro trimestres; nacional: todas las viviendas, a partir de ventas (INE).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Statistics Sweden).":
      "BPI, precios de vivienda seleccionados, nominales, media anual de cuatro trimestres; nacional: todas las viviendas (Oficina de Estadística de Suecia, SCB).",
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: new and existing flats only (Statistics Poland).":
      "BPI, precios de vivienda seleccionados, nominales, media anual de cuatro trimestres; nacional: solo pisos nuevos y usados (Oficina de Estadística de Polonia, GUS).",
    "Eurostat HICP CP041 actual rentals for housing, annual index.":
      "Eurostat, IPCA CP041 alquileres efectivos de vivienda, índice anual.",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest (148.6 in 2025, against 133.6 for rents alone).":
      "Con base 2019 = 100. Para Irlanda no se usa la serie de la OCDE: incluye también intereses de hipoteca (148,6 en 2025, frente a 133,6 solo de alquileres).",
    "Our assumption: the loan payment at most 35% of take-home pay. No law sets a limit. Deutsche Bundesbank, Financial Stability Report 2025: new loans take 31% of income on average":
      "Nuestro supuesto: la cuota, como mucho el 35 % del sueldo neto. Ninguna ley fija un límite. Deutsche Bundesbank, Informe de Estabilidad Financiera 2025: los préstamos nuevos se llevan de media el 31 % de los ingresos",
    "Our assumption: own funds of 20% of the price, plus all buying costs. Deutsche Bundesbank, Financial Stability Report 2025: buyers put in a little more than a fifth on average":
      "Nuestro supuesto: fondos propios del 20 % del precio, más todos los gastos de compra. Deutsche Bundesbank, Informe de Estabilidad Financiera 2025: los compradores ponen de media algo más de una quinta parte",
    "Our assumption: above 40% of take-home pay is too much. No law sets a limit; the regulator BaFin (notice 12/2026) counts 41% of new loans above 40% of income":
      "Nuestro supuesto: más del 40 % del sueldo neto es demasiado. Ninguna ley fija un límite; según el supervisor BaFin (nota 12/2026), el 41 % de los préstamos nuevos supera el 40 % de los ingresos",
    "new home loans to households, all fixation periods (annualised agreed rate)":
      "préstamos nuevos a hogares para vivienda, todos los plazos de tipo fijo (tipo anual acordado)",
    "average full-time wage, all ages":
      "sueldo medio a tiempo completo, todas las edades",
    "Our assumption, used for every country that sets no such rule: the loan payment at most 35% of take-home pay":
      "Nuestra suposición para todo país sin una regla propia: la cuota del préstamo como mucho el 35 % del sueldo neto",
    "Our assumption, used for every country that sets no such rule: above 40% of take-home pay is too much":
      "Nuestra suposición para todo país sin una regla propia: más del 40 % del sueldo neto es demasiado",
    "Our assumption, used for every country that sets no such rule: own funds of 20% of the price, plus the buying costs":
      "Nuestra suposición para todo país sin una regla propia: fondos propios del 20 % del precio, más los gastos de compra",
    "Our assumption, used for every country that sets no such rule: a loan over 25 years, repaid in equal monthly amounts":
      "Nuestra suposición para todo país sin una regla propia: un préstamo a 25 años, devuelto en cuotas mensuales iguales",
    "Our assumption, used for every country that sets no such rule: the rate stays the same for the first 5 years":
      "Nuestra suposición para todo país sin una regla propia: el interés se mantiene igual los primeros 5 años",
    "Our assumption, used for every country that sets no such rule: taxes and fees when buying of about 5% of the price; the real figure depends on the region and the home":
      "Nuestra suposición para todo país sin una regla propia: impuestos y gastos de compra de alrededor del 5 % del precio; la cifra real depende de la región y de la vivienda",
    "Assumption: agent and legal fees of about 3% of the price when selling":
      "Suposición: gastos de agencia y legales de alrededor del 3 % del precio al vender",
    "Assumption: prices and rents rise with the central bank's inflation goal (European Central Bank, Riksbank, Bank of Canada and Bank of Japan 2%, Narodowy Bank Polski 2.5%, Banco Central do Brasil 3%; China: the government's consumer price goal of about 2%)":
      "Suposición: precios y alquileres suben con el objetivo de inflación del banco central (Banco Central Europeo, Riksbank, Banco de Canadá y Banco de Japón 2 %, Narodowy Bank Polski 2,5 %, Banco Central do Brasil 3 %; China: el objetivo de precios del Gobierno de alrededor del 2 %)",
    "new real-estate loans to households, market and regulated rates, without the inflation or reference-rate adjustment added to the balance":
      "préstamos inmobiliarios nuevos a hogares, tipos de mercado y regulados, sin el ajuste por inflación o tipo de referencia que se suma a la deuda",
    "people aged 25 to 39 with work, average usual monthly earnings from the main job, times 12":
      "personas de 25 a 39 años con trabajo, ingreso mensual habitual medio del trabajo principal, por 12",
    "new uninsured mortgage, rate fixed for 5 years or more":
      "hipoteca nueva sin seguro, tipo fijo 5 años o más",
    "new personal housing loans (weighted average, quarter's last month)":
      "préstamos personales nuevos para vivienda (media ponderada, último mes del trimestre)",
    "average wage in urban non-private units (state and large firms in towns), all ages":
      "sueldo medio en unidades urbanas no privadas (Estado y grandes empresas en ciudades), todas las edades",
    "employees aged 25 to 34, part-time and part-year included, mean gross yearly earnings":
      "asalariados de 25 a 34 años, con tiempo parcial y parte del año, ganancia bruta anual media",
    "High Council for Financial Stability (HCSF), decision D-HCSF-2021-7, binding since January 2022: loan payments, insurance included, at most 35% of net income":
      "Alto Consejo de Estabilidad Financiera (HCSF), decisión D-HCSF-2021-7, vinculante desde enero de 2022: cuotas del préstamo, seguro incluido, como mucho el 35 % de los ingresos netos",
    "HCSF decision D-HCSF-2021-7: banks may go above 35% for only 20% of their new loans, mostly first homes; we count 35% as the limit":
      "Decisión D-HCSF-2021-7 del HCSF: los bancos solo pueden pasar del 35 % en el 20 % de sus préstamos nuevos, sobre todo primeras viviendas; contamos el 35 % como límite",
    "Our assumption: French banks usually ask for about 10% of the price as own funds, enough to pay the notary fees":
      "Nuestra suposición: los bancos franceses suelen pedir alrededor del 10 % del precio como fondos propios, lo justo para los gastos de notaría",
    "HCSF decision D-HCSF-2021-7: at most 25 years (27 for a new home)":
      "Decisión D-HCSF-2021-7 del HCSF: como mucho 25 años (27 para una vivienda nueva)",
    "Most French home loans have a rate fixed for the whole loan (Banque de France)":
      "La mayoría de las hipotecas francesas tienen un tipo fijo durante todo el préstamo (Banque de France)",
    "Notaires de France: buying an older home costs about 7% to 8% of the price in transfer taxes and notary fees (about 2% to 3% for a new home)":
      "Notaires de France: comprar una vivienda usada cuesta alrededor del 7 % al 8 % del precio en impuestos de transmisión y notaría (alrededor del 2 % al 3 % si es nueva)",
    "Our assumption: an agent's fee of about 5% of the price when selling":
      "Nuestra suposición: una comisión de agencia de alrededor del 5 % del precio al vender",
    "Central Bank of Ireland mortgage measures: first-time buyers may borrow up to 90% of the price":
      "Medidas hipotecarias del Banco Central de Irlanda: quien compra por primera vez puede pedir hasta el 90 % del precio",
    "Our assumption: a 30-year loan, common for first-time buyers in Ireland":
      "Nuestra suposición: un préstamo a 30 años, habitual para quien compra por primera vez en Irlanda",
    "Our assumption: the rate is fixed for 4 years":
      "Nuestra suposición: el tipo es fijo durante 4 años",
    "Our assumption: legal, valuation and survey fees of about 1% of the price":
      "Nuestra suposición: gastos legales, de tasación y de inspección de alrededor del 1 % del precio",
    "Our assumption: agent and legal fees of about 2% of the price when selling":
      "Nuestra suposición: gastos de agencia y legales de alrededor del 2 % del precio al vender",
    "Central Bank of Ireland mortgage measures (since January 2023): first-time buyers may borrow up to 4 times their yearly pay before tax; banks may go higher for some loans":
      "Medidas hipotecarias del Banco Central de Irlanda (desde enero de 2023): quien compra por primera vez puede pedir hasta 4 veces su sueldo anual bruto; los bancos pueden ir más allá en algunos préstamos",
    "Irish stamp duty on homes (Revenue): 1% up to €1 million":
      "Impuesto de timbre irlandés sobre viviendas (Revenue): 1 % hasta 1 millón de €",
    "full-time employees aged 25 to 34, private firms of 10 or more: mean June pay times 12 plus bonuses":
      "asalariados a tiempo completo de 25 a 34 años, empresas privadas de 10 o más: sueldo medio de junio por 12 más pagas extra",
    "people aged 25 to 34 with a wage, part-time and part-year included, median yearly wage":
      "personas de 25 a 34 años con sueldo, con tiempo parcial y parte del año, sueldo anual mediano",
    "Our assumption: the loan payment at most 35% of take-home pay. Dutch lenders follow tables set each year by the government (Nibud housing-cost ratios) by income and rate; they are not modelled here":
      "Nuestra suposición: la cuota del préstamo como mucho el 35 % del sueldo neto. Los bancos neerlandeses siguen tablas que el Gobierno fija cada año según ingresos e interés (ratios de gasto en vivienda del Nibud); aquí no se reproducen",
    "Dutch mortgage rules (Tijdelijke regeling hypothecair krediet): a loan of up to 100% of the home's value; the buying costs come from savings":
      "Normas hipotecarias neerlandesas (Tijdelijke regeling hypothecair krediet): un préstamo de hasta el 100 % del valor de la vivienda; los gastos de compra salen de los ahorros",
    "Revenue Agency property market observatory and Italian Banking Association (Rapporto Immobiliare 2026): a home counts as affordable when the loan payment takes at most 30% of a household's disposable income. No law sets a limit":
      "Observatorio del mercado inmobiliario de la Agencia Tributaria italiana y Asociación Bancaria Italiana (Rapporto Immobiliare 2026): una vivienda se considera asequible cuando la cuota del préstamo se lleva como máximo el 30 % de la renta disponible del hogar. Ninguna ley fija un límite",
    "Our assumption: above 35% of take-home pay is too much; Italian banks usually stop at about a third of income":
      "Nuestra suposición: más del 35 % del sueldo neto es demasiado; los bancos italianos suelen pararse en torno a un tercio de los ingresos",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): in 2025 loans covered about 79% of the value of the homes bought with one, so buyers brought about a fifth themselves":
      "Observatorio del mercado inmobiliario de la Agencia Tributaria italiana (Rapporto Immobiliare 2026): en 2025 los préstamos cubrieron cerca del 79 % del valor de las viviendas compradas con uno, así que los compradores pusieron cerca de una quinta parte",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): new home loans ran 25.6 years on average in 2025":
      "Observatorio del mercado inmobiliario de la Agencia Tributaria italiana (Rapporto Immobiliare 2026): los nuevos préstamos para vivienda duraron 25,6 años de media en 2025",
    "Our estimate: about 6% of the price. A first home bought from a private seller pays 2% registration tax on its land-registry value, usually far below the price, plus €50 mortgage and €50 cadastral tax (Revenue Agency); notary fees of about 1.5% to 2.5%; and an agent's fee of about 3% plus VAT, which in Italy the buyer pays too. A second home pays 9%; a new first home bought from a builder pays VAT of 4% instead":
      "Nuestra estimación: cerca del 6 % del precio. Una primera vivienda comprada a un particular paga un 2 % de impuesto de registro sobre su valor catastral, normalmente muy por debajo del precio, más 50 € de impuesto hipotecario y 50 € de impuesto catastral (Agencia Tributaria); notaría de entre el 1,5 % y el 2,5 %; y una comisión de agencia de cerca del 3 % más IVA, que en Italia también paga el comprador. Una segunda vivienda paga el 9 %; una primera vivienda nueva comprada a promotor paga en su lugar un IVA del 4 %",
    "Our assumption: an agent's fee of about 3% plus 22% VAT when selling":
      "Nuestra suposición: una comisión de agencia de cerca del 3 % más un 22 % de IVA al vender",
    "Our assumption: the loan payment at most 35% of take-home pay. Japan Housing Finance Agency, Flat 35: all loan payments at most 35% of yearly pay before tax (30% below ¥4 million); private banks set their own tests":
      "Nuestra suposición: la cuota del préstamo como máximo el 35 % del sueldo neto. Japan Housing Finance Agency, Flat 35: todas las cuotas de préstamos como máximo el 35 % del sueldo anual bruto (30 % por debajo de 4 millones de ¥); los bancos privados aplican sus propias pruebas",
    "Japan Housing Finance Agency, Flat 35: a home loan of up to 35 years, the usual length in Japan":
      "Japan Housing Finance Agency, Flat 35: un préstamo para vivienda de hasta 35 años, el plazo habitual en Japón",
    "Our estimate: about 7% of the price for a pre-owned flat. The agent's fee is at most 3% of the price plus ¥60,000 plus consumption tax (Ministry of Land, Infrastructure, Transport and Tourism ceiling); registration and licence tax, real estate acquisition tax and stamp duty are charged on the assessed value, below the price (National Tax Agency); loan fees and insurance come on top":
      "Nuestra estimación: cerca del 7 % del precio para un piso de segunda mano. La comisión de agencia es como máximo el 3 % del precio más 60.000 ¥ más el impuesto sobre el consumo (tope del Ministerio de Territorio, Infraestructuras, Transporte y Turismo); el impuesto de registro y licencia, el impuesto de adquisición de inmuebles y el timbre se cobran sobre el valor de tasación, inferior al precio (Agencia Tributaria Nacional); las comisiones y el seguro del préstamo van aparte",
    "Our assumption: the agent's fee when selling, at most 3% plus ¥60,000 plus consumption tax":
      "Nuestra suposición: la comisión de agencia al vender, como máximo el 3 % más 60.000 ¥ más el impuesto sobre el consumo",
    "Dutch tax law (Wet IB 2001, art. 3.119c): mortgage interest is deductible only on a loan repaid in full within 30 years. The deduction itself is not counted here":
      "Ley fiscal neerlandesa (Wet IB 2001, art. 3.119c): los intereses solo se deducen si el préstamo se devuelve entero en 30 años. La deducción en sí no se cuenta aquí",
    "Our assumption: the rate is fixed for 10 years, the most common Dutch choice":
      "Nuestra suposición: el tipo es fijo durante 10 años, la opción más común en los Países Bajos",
    "Our assumption: notary, valuation and advice fees of about 1% of the price":
      "Nuestra suposición: gastos de notaría, tasación y asesoría de alrededor del 1 % del precio",
    "Our assumption: agent fees of about 1.5% of the price when selling":
      "Nuestra suposición: gastos de agencia de alrededor del 1,5 % del precio al vender",
    "Dutch transfer tax (Wet op belastingen van rechtsverkeer, art. 14): 2% on a home the buyer will live in":
      "Impuesto neerlandés de transmisión (Wet op belastingen van rechtsverkeer, art. 14): 2 % sobre una vivienda en la que vivirá quien compra",
    "Dutch transfer tax, starters' exemption 2026 (art. 15, first paragraph, under p): a buyer under 35 pays none on a first home worth up to €555,000":
      "Impuesto neerlandés de transmisión, exención para jóvenes 2026 (art. 15, apartado 1, letra p): quien tiene menos de 35 años no paga nada por una primera vivienda de hasta 555.000 €",
    "employees aged 25 to 34, mean monthly salary at full time, times 12":
      "asalariados de 25 a 34 años, sueldo mensual medio a tiempo completo, por 12",
    "Assumption: prices and rents rise with the central bank's inflation goal (euro area, US and UK 2%, India 4%, Switzerland under 2%, taken as 1%)":
      "Supuesto: precios y alquileres suben con el objetivo de inflación del banco central (zona euro, EE. UU. y Reino Unido 2 %, India 4 %, Suiza menos del 2 %, tomado como 1 %)",
    "Assumption: savings left in the bank earn one point more than prices rise":
      "Supuesto: el ahorro en el banco rinde un punto más de lo que suben los precios",
    "Assumption: upkeep costs 1% of the price a year":
      "Supuesto: el mantenimiento cuesta el 1\u00a0% del precio al año",
    "Legal work, about £1,540 for a buyer (UK government, home buying and selling reform consultation). A survey and lender fees are not included":
      "Gestiones legales, unas 1.540 libras para quien compra (Gobierno británico, consulta sobre la reforma de la compraventa). No incluyen inspección ni comisiones del banco",
    "fixed-rate loan to buy a home, insured by the government (FHA)":
      "hipoteca a tipo fijo para comprar casa, asegurada por el Estado (FHA)",
    "US consumer regulator CFPB, home loan toolkit: housing payment (loan, tax, insurance) at or below 28% of pay before tax":
      "Regulador de consumo de EE. UU. (CFPB), guía de hipotecas: el pago de la vivienda (préstamo, impuesto, seguro), como mucho el 28 % del sueldo bruto",
    "US consumer regulator CFPB: with 20% down, a conventional loan needs no private mortgage insurance":
      "Regulador de consumo de EE. UU. (CFPB): con un 20 % de entrada, un préstamo convencional no necesita seguro hipotecario privado",
    "US consumer regulator CFPB: closing costs are usually 2-5% of the price; we use 3%":
      "Regulador de consumo de EE. UU. (CFPB): los gastos de cierre suelen ser del 2 al 5 % del precio; usamos el 3 %",
    "A 30-year loan with a fixed rate, the most common US home loan":
      "Préstamo a 30 años con tipo fijo, el más común en EE. UU.",
    "US consumer regulator CFPB, debt-to-income tool: the housing payment and all other monthly debts together at most 36% of pay before tax":
      "Regulador de consumo de EE. UU. (CFPB), herramienta de deuda e ingresos: el pago de la vivienda y todas las demás deudas mensuales, como mucho el 36 % del sueldo bruto",
    "Agent commission when selling: 5-6% of the price up to 2024, says the US Department of Justice; we use 6%":
      "Comisión de la agencia al vender: 5-6 % del precio hasta 2024, según el Departamento de Justicia de EE. UU.; usamos el 6 %",
    "Federal Office for Housing, on Swiss banks' usual limit: housing costs, counted at the test rate below, at most a third of pay before tax":
      "Oficina Federal de la Vivienda, sobre el límite habitual de los bancos suizos: el coste de la vivienda, calculado con el interés de prueba de abajo, como mucho un tercio del sueldo bruto",
    "Federal Office for Housing, on Swiss banks' usual test: whether you could still pay at a rate of about 5%":
      "Oficina Federal de la Vivienda, sobre la prueba habitual de los bancos suizos: si podrías seguir pagando con un interés de en torno al 5 %",
    "Federal Office for Housing, on Swiss banks' usual allowance for upkeep and running costs: 1% of the price a year":
      "Oficina Federal de la Vivienda, sobre lo que suelen contar los bancos suizos por mantenimiento y gastos: 1 % del precio al año",
    "Our assumption: loan payments at most 50% of take-home pay. No official limit was found":
      "Nuestro supuesto: las cuotas, como mucho el 50 % del sueldo neto. No encontramos ningún límite oficial",
    "Stamp duty and registration together, 5-7% of the price (NITI Aayog, the government's policy institute, December 2025); each state sets its own. We use the top of the range":
      "Impuesto de timbre y registro juntos, 5-7 % del precio (NITI Aayog, el instituto de políticas del Gobierno, diciembre de 2025); cada estado fija los suyos. Usamos el valor más alto",
    "Our assumption: a 20-year loan":
      "Nuestro supuesto: un préstamo a 20 años",
    "Central Statistics Office":
      "Oficina Central de Estadística de Irlanda (CSO)",
    "Hourly pay in industry and services":
      "Sueldo por hora en industria y servicios",
    "Statistics Austria":
      "Statistik Austria",
    "Statistics Netherlands":
      "Oficina de Estadística de los Países Bajos (CBS)",
    "Top-up insurance is in. The compulsory one is not.":
      "Entra el seguro complementario. El obligatorio, no.",
    "Statistics Spain (INE)":
      "Instituto Nacional de Estadística (INE)",
    "Statistics Portugal":
      "Instituto de Estadística de Portugal (INE)",
    "Statistics Sweden":
      "Oficina de Estadística de Suecia (SCB)",
    "Statistics Poland":
      "Oficina de Estadística de Polonia (GUS)",
    "Act on Tax on Civil Law Transactions (art. 7): 2% transfer tax on secondary-market purchases. First-time buyers are exempt under art. 9 pkt 17 since 31 August 2023; primary-market purchases carry VAT instead":
      "Ley del impuesto sobre las transacciones de derecho civil (art. 7): impuesto de transmisiones del 2\u00a0% en las compras de vivienda de segunda mano. Quienes compran su primera vivienda están exentos según el art. 9 pkt 17 desde el 31 de agosto de 2023; las compras de vivienda nueva pagan en su lugar el impuesto sobre el valor añadido",
    "Andalusia property transfer tax on resale homes: 7% (reduced 3.5% exists for qualifying under-35 buyers up to price caps)":
      "Impuesto de transmisiones de Andalucía en la vivienda usada: 7\u00a0% (existe un 3,5\u00a0% reducido para compradores menores de 35 años que cumplan los requisitos, con límites de precio)",
    "Assumption: prices and rents rise with the Bank of Canada's 2% inflation-control target midpoint":
      "Supuesto: precios y alquileres suben al ritmo del punto medio (2\u00a0%) del objetivo de control de la inflación del Banco de Canadá",
    "Assumption: prices and rents rise with the National Bank of Poland's continuous inflation target (2.5%)":
      "Supuesto: precios y alquileres suben al ritmo del objetivo continuo de inflación del Banco Nacional de Polonia (2,5\u00a0%)",
    "Assumption: prices and rents rise with the Riksbank inflation target of 2% a year":
      "Supuesto: precios y alquileres suben al ritmo del objetivo de inflación del Riksbank, el banco central sueco, del 2\u00a0% al año",
    "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)":
      "Supuesto: precios y alquileres suben al ritmo de la meta de inflación del banco central de la zona del euro (2\u00a0%)",
    "Assumption: prices and rents rise with the euro-area inflation goal (2%)":
      "Supuesto: precios y alquileres suben al ritmo de la meta de inflación de la zona del euro (2\u00a0%)",
    "Assumption: typical Austrian seller estate-agent commission (3% plus 20% VAT)":
      "Supuesto: comisión habitual de agencia inmobiliaria que paga el vendedor en Austria (3\u00a0% más 20\u00a0% de impuesto sobre el valor añadido)",
    "Assumption: typical Canadian seller brokerage commission and legal costs, about 5% of the price":
      "Supuesto: comisión habitual de agencia y gastos legales del vendedor en Canadá, en torno al 5\u00a0% del precio",
    "Assumption: typical estate-agent fee paid by the seller in Poland (no statutory rate)":
      "Supuesto: comisión habitual de agencia inmobiliaria que paga el vendedor en Polonia (no hay tarifa fijada por ley)",
    "Assumption: typical estate-agent fee paid by the seller in Spain (about 3-5% plus VAT; no statutory rate)":
      "Supuesto: comisión habitual de agencia inmobiliaria que paga el vendedor en España (entre el 3\u00a0% y el 5\u00a0% aproximadamente, más impuesto sobre el valor añadido; no hay tarifa fijada por ley)",
    "Assumption: typical estate-agent fee paid by the seller when selling":
      "Supuesto: comisión habitual de agencia inmobiliaria que paga el vendedor al vender",
    "Assumption: typical estate-agent fee paid by the seller when selling (no statutory rate)":
      "Supuesto: comisión habitual de agencia inmobiliaria que paga el vendedor al vender (no hay tarifa fijada por ley)",
    "Assumption: typical legal, title insurance and closing disbursements (about CAD 1,500)":
      "Supuesto: gastos habituales de abogado, seguro del título de propiedad y cierre de la compra (unos 1.500 CAD)",
    "Assumption: upkeep allowance of 1% of price a year (tenant-owned flats also pay a monthly association fee)":
      "Supuesto: una reserva para mantenimiento del 1\u00a0% del precio al año (los pisos de cooperativa también pagan una cuota mensual a la cooperativa)",
    "Austrian mortgages mix fixed and variable terms; the European Central Bank rate shown covers all fixation periods":
      "Las hipotecas austriacas combinan plazos a tipo fijo y variable; el tipo del Banco Central Europeo que se muestra cubre todos los periodos de tipo fijo",
    "Banco de España prudence guideline: monthly debt payments (mortgage plus other debts) should stay within 30-35% of net monthly income; no statutory cap applies":
      "Recomendación de prudencia del Banco de España: las cuotas mensuales de tus deudas (hipoteca más otras deudas) no deberían pasar del 30-35\u00a0% de los ingresos netos mensuales; no hay un tope legal",
    "Banco de Portugal macroprudential guideline: average new-loan maturity convergence target of 30 years. Maximum allowed maturity is 40 years for borrowers aged 35 or under and 35 years for borrowers over 35 (Recommendation n. 1/2026)":
      "Guía macroprudencial del Banco de Portugal: objetivo de que el plazo medio de los préstamos nuevos se acerque a 30 años. El plazo máximo permitido es de 40 años para quienes tienen 35 años o menos y de 35 años para mayores de 35 (Recomendación n.º 1/2026)",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (effective 1 August 2026): limit on debt payments lowered from 50% to 45% of net monthly income, with up to 10% of new lending volume per half-year permitted above the limit as documented exceptions":
      "Recomendación macroprudencial n.º 1/2026 del Banco de Portugal (en vigor desde el 1 de agosto de 2026): el límite de las cuotas de deudas baja del 50\u00a0% al 45\u00a0% de los ingresos netos mensuales, y hasta un 10\u00a0% del volumen de préstamos nuevos de cada semestre puede superar el límite como excepciones justificadas por escrito",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: loans of at most 90% of the home's value for a main residence (80% for other purposes), measured on the lower of purchase price and bank valuation":
      "Recomendación macroprudencial n.º 1/2026 del Banco de Portugal: préstamos de como máximo el 90\u00a0% del valor de la vivienda si es tu vivienda habitual (80\u00a0% para otros usos), calculado sobre el menor entre el precio de compra y la tasación del banco",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 35 years where the oldest borrower is over 35":
      "Recomendación macroprudencial n.º 1/2026 del Banco de Portugal: plazo máximo de 35 años cuando el titular de mayor edad tiene más de 35 años",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 40 years where the oldest borrower is aged 35 or under":
      "Recomendación macroprudencial n.º 1/2026 del Banco de Portugal: plazo máximo de 40 años cuando el titular de mayor edad tiene 35 años o menos",
    "Bank of Canada rate shown is for residential mortgages fixed for 5 years and over":
      "El tipo del Banco de Canadá que se muestra es el de hipotecas para vivienda con tipo fijo a 5 años o más",
    "Bizkaia (Basque Country) property transfer tax on residential homes: 4% (2.5% reduced rate exists for qualifying main homes/families)":
      "Impuesto de transmisiones de Bizkaia (País Vasco) en viviendas: 4\u00a0% (existe un 2,5\u00a0% reducido para viviendas habituales y familias que cumplan los requisitos)",
    "Buyer's purchase-deed notary fee (Real Decreto 1426/1989), land registry fee (Real Decreto 1427/1989), paperwork agency and appraisal under Law 5/2019 (the bank pays the loan deed, its registry, paperwork agency and stamp duty); typically about 1.0-1.5% of the price":
      "Arancel del notario por la escritura de compraventa (Real Decreto 1426/1989), arancel del registro de la propiedad (Real Decreto 1427/1989), gestoría y tasación según la Ley 5/2019 (el banco paga la escritura del préstamo, su registro, su gestoría y el impuesto de actos jurídicos documentados); suele ser en torno al 1,0-1,5\u00a0% del precio",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: housing costs at most 39% of gross household income. We hold only the loan payment at the test rate against it; property tax and heating, which the official test adds, have no official figure for each city and are left out, so the real limit is lower":
      "Límite de la Corporación Hipotecaria y de Vivienda de Canadá para hipotecas aseguradas: gastos de la vivienda de como mucho el 39\u00a0% de los ingresos brutos del hogar. Aquí solo comparamos con él la cuota del préstamo al tipo de prueba; el impuesto sobre la propiedad y la calefacción, que la prueba oficial suma, no tienen una cifra oficial por ciudad y quedan fuera, así que el límite real es más bajo",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: total debt service (housing costs plus all other debts) at most 44% of gross household income":
      "Límite de la Corporación Hipotecaria y de Vivienda de Canadá para hipotecas aseguradas: el total de pagos de deudas (gastos de la vivienda más todas las demás deudas) no puede pasar del 44\u00a0% de los ingresos brutos del hogar",
    "Casa Pronta one-stop deed service (Institute of Registries and Notary) statutory fee: EUR 700 for purchase plus mortgage registration (EUR 375 for purchase only), single property; does not include bank appraisal or mortgage arrangement fees":
      "Tarifa legal del servicio Casa Pronta, que hace la escritura en un solo trámite (Instituto de los Registros y del Notariado): 700 EUR por la compra más el registro de la hipoteca (375 EUR solo por la compra), para un inmueble; no incluye la tasación del banco ni las comisiones de contratar la hipoteca",
    "Catalonia property transfer tax on resale homes, by slices of the price: 10% up to EUR 600,000 (11% EUR 600,000-900,000, 12% EUR 900,000-1,500,000, 13% over EUR 1,500,000; reduced 5% exists for qualifying under-35 buyers)":
      "Impuesto de transmisiones de Cataluña en la vivienda usada, por tramos del precio: 10\u00a0% hasta 600.000 EUR (11\u00a0% de 600.000 a 900.000 EUR, 12\u00a0% de 900.000 a 1.500.000 EUR, 13\u00a0% por encima de 1.500.000 EUR; existe un 5\u00a0% reducido para compradores menores de 35 años que cumplan los requisitos)",
    "Comunidad de Madrid property transfer tax on resale homes: 6% (a 10% rebate on tax applies for main homes up to EUR 250,000, not modelled)":
      "Impuesto de transmisiones de la Comunidad de Madrid en la vivienda usada: 6\u00a0% (hay una rebaja del 10\u00a0% del impuesto para viviendas habituales de hasta 250.000 EUR, que no calculamos aquí)",
    "Comunitat Valenciana property transfer tax on resale homes: 9% from 1 June 2026 (Law 5/2025; 11% over EUR 1,000,000; reduced 6% exists for qualifying under-35 buyers)":
      "Impuesto de transmisiones de la Comunitat Valenciana en la vivienda usada: 9\u00a0% desde el 1 de junio de 2026 (Ley 5/2025; 11\u00a0% por encima de 1.000.000 EUR; existe un 6\u00a0% reducido para compradores menores de 35 años que cumplan los requisitos)",
    "Equivalent linear term at the statutory 2% annual amortisation above 70% of the home's value (no statutory final maturity; amortisation drops to 1% between 50% and 70% and to 0% at or below 50%)":
      "Plazo equivalente si devolvieras la misma cantidad cada año, al ritmo que marca la ley: 2\u00a0% al año mientras el préstamo supere el 70\u00a0% del valor de la vivienda (la ley no fija un vencimiento final; la devolución baja al 1\u00a0% entre el 50\u00a0% y el 70\u00a0% y al 0\u00a0% en el 50\u00a0% o por debajo)",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending: supervisory maximum maturity benchmark of 35 years":
      "Autoridad de los Mercados Financieros de Austria, Circular 02/2025 sobre préstamos para vivienda: referencia de supervisión de 35 años como plazo máximo",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending (26 June 2025, after the binding home-lending regulation expired on 30 June 2025): non-binding supervisory benchmark of 40% debt-service-to-net-income (including 13th/14th salaries); banks may deviate with documented credit assessment":
      "Autoridad de los Mercados Financieros de Austria, Circular 02/2025 sobre préstamos para vivienda (26 de junio de 2025, después de que la norma obligatoria sobre estos préstamos venciera el 30 de junio de 2025): referencia de supervisión no vinculante de dedicar como máximo el 40\u00a0% de los ingresos netos a las cuotas de deudas (incluidas las pagas 13.ª y 14.ª); los bancos pueden apartarse de ella si documentan su evaluación del crédito",
    "Federal insured-mortgage purchase price cap (raised from CAD 1.0M to CAD 1.5M effective Dec 15, 2024)":
      "Precio máximo federal para comprar con hipoteca asegurada (subió de 1,0 millones a 1,5 millones CAD desde el 15 de diciembre de 2024)",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 1: 1.1% land-register ownership entry fee (temporary main-home exemption expired 30 June 2026); a 1.2% lien fee also applies on any mortgage registered":
      "Ley de tasas judiciales de Austria (Gerichtsgebührengesetz), apartado 9 lit. b Z 1 de la tarifa: tasa del 1,1\u00a0% por inscribir la propiedad en el registro (la exención temporal para vivienda habitual terminó el 30 de junio de 2026); además, toda hipoteca que se inscriba paga una tasa del 1,2\u00a0%",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 4: 1.2% land-register mortgage lien fee on the registered lien amount (temporary main-home exemption expired 30 June 2026)":
      "Ley de tasas judiciales de Austria (Gerichtsgebührengesetz), apartado 9 lit. b Z 4 de la tarifa: tasa del 1,2\u00a0% por inscribir la hipoteca en el registro, sobre el importe inscrito (la exención temporal para vivienda habitual terminó el 30 de junio de 2026)",
    "Real Estate Transfer Tax Act 1987 (Grunderwerbsteuergesetz) s.7: standard real estate transfer tax of 3.5% of the purchase price":
      "Ley del impuesto sobre transmisiones de inmuebles de 1987 (Grunderwerbsteuergesetz), § 7: impuesto general de transmisiones del 3,5\u00a0% del precio de compra",
    "National Statistics Institute, mortgage statistics (2025-2026): about 63-64% of new residential mortgages are fixed-rate for the full term; the European Central Bank rate shown covers all fixations":
      "Instituto Nacional de Estadística, estadísticas de hipotecas (2025-2026): en torno al 63-64\u00a0% de las nuevas hipotecas para vivienda tienen tipo fijo durante todo el plazo; el tipo del Banco Central Europeo que se muestra cubre todos los periodos de tipo fijo",
    "National Statistics Institute, mortgage statistics (2025-2026): average term of newly originated residential mortgages is about 25 years (up to 30 years standard maximum)":
      "Instituto Nacional de Estadística, estadísticas de hipotecas (2025-2026): el plazo medio de las nuevas hipotecas para vivienda es de unos 25 años (el máximo habitual es de 30 años)",
    "Immobilienmaklerverordnung maximum buyer commission above EUR 48,448.52: 3% plus 20% VAT = 3.6% (when an agent is involved)":
      "Immobilienmaklerverordnung (reglamento austriaco de agentes inmobiliarios), comisión máxima del comprador por encima de 48.448,52 EUR: 3\u00a0% más 20\u00a0% de impuesto sobre el valor añadido = 3,6\u00a0% (cuando interviene un agente)",
    "Stamp duty (Imposto do Selo, General Stamp Duty Table item 1.1): 0.8% on acquisition price (or the property's tax value if higher). Exempt up to EUR 330,539 for eligible first-home buyers aged 35 or under under the young buyers' relief (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Separate 0.6% stamp duty on mortgage principal (>5 yr) is not included in the acquisition share":
      "Impuesto de sello (Imposto do Selo, apartado 1.1 de la Tabla General del Impuesto de Sello): 0,8\u00a0% sobre el precio de compra (o sobre el valor fiscal del inmueble si es mayor). Exento hasta 330.539 EUR para quienes compran su primera vivienda, tienen 35 años o menos y cumplen los requisitos de la ayuda para jóvenes compradores (la versión joven del impuesto municipal de transmisiones; Decreto-Lei n.º 48-A/2024, Lei n.º 73-A/2025). El impuesto de sello aparte del 0,6\u00a0% sobre el capital de la hipoteca (más de 5 años) no está incluido en la parte de la compra",
    "In Spain the seller normally pays the estate-agent commission on resale homes; no statutory fee is imposed on buyers":
      "En España, el vendedor normalmente paga la comisión de la agencia en la vivienda usada; la ley no impone ninguna tarifa a los compradores",
    "Polish Financial Supervision Authority, Recommendation S (7.2): recommended repayment term and mandatory creditworthiness-test cap of 25 years (contracts may run up to 35 years, but affordability must still pass on a 25-year schedule)":
      "Autoridad de Supervisión Financiera de Polonia, Recomendación S (7.2): plazo de devolución recomendado y tope obligatorio de 25 años en la prueba de solvencia (los contratos pueden durar hasta 35 años, pero debes poder pagarlo igualmente calculado a 25 años)",
    "Polish Financial Supervision Authority, Recommendation S (Resolution 242/2023): loans standardly capped at 80% of the home's value (20% deposit); 90% (10% deposit) allowed only with additional collateral or insurance for the portion above 80%":
      "Autoridad de Supervisión Financiera de Polonia, Recomendación S (Resolución 242/2023): los préstamos tienen como tope normal el 80\u00a0% del valor de la vivienda (20\u00a0% de entrada); el 90\u00a0% (10\u00a0% de entrada) solo se permite con una garantía adicional o un seguro para la parte que pasa del 80\u00a0%",
    "Polish Financial Supervision Authority, Recommendation S: prudential guideline on debt payments against income, typically 40-50% of net income tested with an interest-rate stress buffer; we use 40% conservatively":
      "Autoridad de Supervisión Financiera de Polonia, Recomendación S: guía de prudencia sobre las cuotas de deudas en relación con los ingresos, normalmente el 40-50\u00a0% de los ingresos netos, comprobado con un margen por si suben los tipos de interés; usamos el 40\u00a0% por prudencia",
    "Lag (2026:226) om begränsning av bostadskrediter § 4 (in force 1 April 2026): loans for buying a home may cover at most 90% of market value (raised from 85%; top-ups capped at 80% under § 5)":
      "Lag (2026:226) om begränsning av bostadskrediter § 4 (en vigor desde el 1 de abril de 2026): los préstamos para comprar una vivienda pueden cubrir como máximo el 90\u00a0% del valor de mercado (antes era el 85\u00a0%; las ampliaciones del préstamo se limitan al 80\u00a0% según el § 5)",
    "Lag (2026:226) § 7: loans above 70% of market value must be repaid by at least 2% a year (1% between 50% and 70%); the former extra 1% debt-to-income surcharge above 4.5 times gross pay was repealed on 1 April 2026":
      "Lag (2026:226) § 7: los préstamos por encima del 70\u00a0% del valor de mercado deben devolverse al menos a razón del 2\u00a0% al año (1\u00a0% entre el 50\u00a0% y el 70\u00a0%); el antiguo 1\u00a0% extra para deudas de más de 4,5 veces los ingresos brutos se eliminó el 1 de abril de 2026",
    "Lantmäteriet lagfart stamp duty for freehold houses (småhus) only: 1.5% of price (or tax value if higher) plus 825 SEK fee; does not apply to tenant-owned flats":
      "Impuesto de Lantmäteriet por inscribir la propiedad (lagfart), solo para casas en propiedad (småhus): 1,5\u00a0% del precio (o del valor fiscal si es mayor) más una tasa de 825 SEK; no se aplica a los pisos de cooperativa",
    "Lantmäteriet pantbrev stamp duty for new mortgage deeds on freehold houses (småhus) only: 2.0% of new deed amount plus 375 SEK fee; does not apply to tenant-owned flats":
      "Impuesto de Lantmäteriet por nuevas escrituras hipotecarias (pantbrev), solo en casas en propiedad (småhus): 2,0\u00a0% del importe de la nueva escritura más una tasa de 375 SEK; no se aplica a los pisos de cooperativa",
    "Maximum notary tariff under Ministry of Justice Regulation of 28 June 2004 (Dz.U. 2024 poz. 1566): PLN 1,010 + 0.4% above PLN 60,000 (up to PLN 1,000,000) plus 23% VAT and court registration fees (~0.5% typical estimate)":
      "Tarifa máxima del notario según el Reglamento del Ministerio de Justicia de 28 de junio de 2004 (Dz.U. 2024 poz. 1566): 1.010 PLN + 0,4\u00a0% de lo que pase de 60.000 PLN (hasta 1.000.000 PLN), más 23\u00a0% de impuesto sobre el valor añadido y las tasas judiciales de registro (estimación habitual: ~0,5\u00a0%)",
    "Minimum insured down payment on the first CAD 500,000 of the purchase price (Canada Mortgage and Housing Corporation and federal rules)":
      "Entrada mínima con hipoteca asegurada sobre los primeros 500.000 CAD del precio de compra (normas de la Corporación Hipotecaria y de Vivienda de Canadá y federales)",
    "Minimum insured down payment on the portion from CAD 500,000 to CAD 1,500,000 (effective Dec 15, 2024)":
      "Entrada mínima con hipoteca asegurada sobre la parte de 500.000 a 1.500.000 CAD (desde el 15 de diciembre de 2024)",
    "Most Swedish home loans carry a 3-month variable rate; the European Central Bank series shown covers all fixation periods":
      "La mayoría de las hipotecas suecas tienen un tipo variable a 3 meses; la serie del Banco Central Europeo que se muestra cubre todos los periodos de tipo fijo",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): 2 percentage points added to the contract rate when contract rate + 2% exceeds 5.25%":
      "Oficina del Superintendente de Instituciones Financieras, tipo mínimo de evaluación de la Guideline B-20 (prueba de esfuerzo): se suman 2 puntos porcentuales al tipo del contrato cuando el tipo del contrato + 2\u00a0% supera el 5,25\u00a0%",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): the greater of the mortgage contract rate plus 2% or the 5.25% floor":
      "Oficina del Superintendente de Instituciones Financieras, tipo mínimo de evaluación de la Guideline B-20 (prueba de esfuerzo): el mayor entre el tipo del contrato de la hipoteca más 2\u00a0% y el mínimo del 5,25\u00a0%",
    "Our assumption: no statutory payment-to-income cap exists in Sweden; banks run a stressed disposable-income test (kvar-att-leva-på). 40% of take-home pay is used as an estimate":
      "Supuesto nuestro: en Suecia no hay un tope legal de las cuotas según los ingresos; los bancos hacen una prueba del dinero que te quedaría para vivir en un escenario difícil (kvar-att-leva-på). Usamos como estimación el 40\u00a0% del sueldo neto",
    "Polish mortgages are variable or periodically fixed (typically 5 years); the European Central Bank rate shown covers all fixation periods":
      "Las hipotecas polacas son variables o fijas durante un periodo (normalmente 5 años); el tipo del Banco Central Europeo que se muestra cubre todos los periodos de tipo fijo",
    "Portuguese mortgages are predominantly variable or mixed-rate; the European Central Bank rate shown covers all fixation periods":
      "Las hipotecas portuguesas son sobre todo a tipo variable o mixto; el tipo del Banco Central Europeo que se muestra cubre todos los periodos de tipo fijo",
    "Real Decreto 716/2009 (implementing Law 2/1981): eligible covered-bond residential mortgages generally lend up to 80% of appraised value, so buyers typically bring a 20% deposit plus buying costs":
      "Real Decreto 716/2009 (que desarrolla la Ley 2/1981): las hipotecas para vivienda que pueden respaldar cédulas hipotecarias suelen prestar hasta el 80\u00a0% del valor de tasación, así que los compradores normalmente ponen un 20\u00a0% de entrada más los gastos de compra",
    "Standard 25-year amortization for uninsured/conventional loans; 30 years is available for first-time buyers and new builds on insured mortgages since Dec 15, 2024":
      "Devolución habitual en 25 años en préstamos convencionales sin seguro; desde el 15 de diciembre de 2024, las hipotecas aseguradas permiten 30 años a quienes compran su primera vivienda y para obra nueva",
    "Standard uninsured conventional mortgage down payment of 20%. With mortgage insurance from the Canada Mortgage and Housing Corporation (homes up to CAD 1.5M since Dec 15, 2024): 5% on the first CAD 500,000 and 10% on CAD 500,000 to 1,500,000":
      "Entrada habitual del 20\u00a0% en una hipoteca convencional sin seguro. Con un seguro hipotecario de la Corporación Hipotecaria y de Vivienda de Canadá (viviendas de hasta 1,5 millones CAD desde el 15 de diciembre de 2024): 5\u00a0% sobre los primeros 500.000 CAD y 10\u00a0% de 500.000 a 1.500.000 CAD",
    "Typical buyer assumption: 20% own funds plus buying costs. Circular 02/2025 of the Austrian Financial Market Authority sets a benchmark of loans up to 90% of the home's value (10% minimum own funds plus buying costs), and Austrian banks commonly ask for 20%":
      "Supuesto para un comprador típico: 20\u00a0% de ahorros propios más los gastos de compra. La Circular 02/2025 de la Autoridad de los Mercados Financieros de Austria fija como referencia préstamos de hasta el 90\u00a0% del valor de la vivienda (mínimo 10\u00a0% de ahorros propios más los gastos de compra), y los bancos austriacos suelen pedir el 20\u00a0%",
    "Typical lawyer/notary contract drafting and escrow fee, about 1.5-2.0% of the price plus 20% VAT; we use 2.0%":
      "Gastos habituales de abogado o notario por redactar el contrato y custodiar el dinero, en torno al 1,5-2,0\u00a0% del precio más 20\u00a0% de impuesto sobre el valor añadido; usamos el 2,0\u00a0%",
    "Typical tenant-owned flat (bostadsrätt) association fees in 2026: transfer fee 2.5% of price base amount (1,480 SEK) plus pledge fee 1.0% (592 SEK). No lagfart or pantbrev stamp duty applies to tenant-owned flats":
      "Cuotas habituales de la cooperativa en un piso de cooperativa (bostadsrätt) en 2026: cuota de traspaso del 2,5\u00a0% del importe base de precios (1.480 SEK) más cuota de pignoración del 1,0\u00a0% (592 SEK). Los pisos de cooperativa no pagan los impuestos lagfart ni pantbrev",
    "all-ages full-time equivalent average annual wage, gross":
      "salario medio anual bruto equivalente a tiempo completo, todas las edades",
  },
};

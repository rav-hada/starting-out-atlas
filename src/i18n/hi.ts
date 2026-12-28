/**
 * Hindi (India), with the respectful "आप". Same keys as en.ts; see the notes there. Written for parents who read a Hindi
 * newspaper on a phone: everyday words, short sentences, digits 0-9, lakh and crore, "।" at the end.
 * One word for one thing: वेतन (pay), हाथ में आने वाला वेतन (take-home), बढ़ोतरी (raise), औसत, रोज़मर्रा का खर्च (living costs), महँगाई,
 * किराया, घर की कीमत, लोन, किस्त, डाउन पेमेंट, बचत, काम की तलाश, खाली नौकरियाँ, सरकारी आँकड़े, सिर्फ़ शहरी इलाके.
 * In Latin letters on purpose: the site's name, "Gaurav Hada", OECD, BIS, GOV.UK, SCHUFA, index and data set codes, names of laws
 * and licences, titles of the linked sources (marked as English, as on every translated page), credit lines a publisher words itself, addresses.
 */
import type { Dictionary, PagesDictionary } from "./en";

/** "बढ़ा" or "घटा" after a size. वेतन and खर्च are both masculine. */
const moved = (down: boolean, size: string) => `${size} ${down ? "घटा" : "बढ़ा"}`;

/** A kind of home before का / की / के: "75 m² के फ़्लैट". */
const oblique = (home: string) => home.replace(" का ", " के ");

/** Whose pay the bars compare with: as a subject, and before से. */
const payOf = (whose: "pay" | "example" | "yours") => (whose === "pay" ? ["वेतन", "वेतन"] : whose === "example" ? ["उदाहरण का वेतन", "उदाहरण के वेतन"] : ["आपका वेतन", "आपके वेतन"]);

const EITHER = "लगभग उतना ही, या वेतन के दो सरकारी आँकड़े अलग-अलग";

export const hi: Dictionary = {
  site: {
    name: "Starting Out Atlas",
    tagline: "अपने पैरों पर खड़े होने का खुला डेटा एटलस",
    line: (countries) => `${countries} देशों में 2019 से युवाओं की नौकरी, कमाई और घर का हाल`,
    skip: "सीधे मुख्य हिस्से पर जाएँ",
    languageButton: (name) => `भाषा: ${name}`,
  },
  pages: { label: "हिस्से", job: "नौकरी", pay: "कमाई-खर्च", home: "अपना घर" },
  feedback: {
    title: "हमें लिखें",
    category: "बात किस बारे में है?",
    categories: { data_error: "कोई आँकड़ा गलत लगता है", country_request: "कोई देश या आँकड़े नहीं हैं", ui_bug: "कुछ काम नहीं कर रहा", idea: "एक सुझाव" },
    country: "देश",
    noCountry: "कोई एक देश नहीं",
    leftOut: "अभी वेबसाइट पर नहीं",
    place: "वेबसाइट का कौन-सा हिस्सा?",
    places: { sources: "तरीका और स्रोत", site: "पूरी वेबसाइट" },
    note: "आपका संदेश",
    left: (n, count) => `${n} ${count === 1 ? "अक्षर बचा" : "अक्षर बचे"}`,
    link: "स्रोत का लिंक (चाहें तो)",
    privacy: "संदेश गुमनाम है। इसमें नाम या फ़ोन-पता न लिखें।",
    careful: "कोई कुकी सेव नहीं होती · स्पैम की जाँच Cloudflare करता है।",
    send: "भेजें",
    sending: "भेज रहे हैं…",
    tooShort: (n) => `कम से कम ${n} अक्षर लिखें।`,
    badLink: (n) => `https:// से शुरू होने वाला पूरा पता लिखें, जिसमें ${n} से ज़्यादा अक्षर न हों। या इसे खाली छोड़ दें।`,
    check: "रोबोट की जाँच अभी पूरी नहीं हुई है। थोड़ा रुकें, फिर दोबारा भेजें।",
    refused: {
      invalid: "यह संदेश लिया नहीं जा सका। संदेश और लिंक जाँचकर दोबारा भेजें।",
      robot: "रोबोट की जाँच पूरी नहीं हो पाई। कृपया दोबारा कोशिश करें।",
      busy: "इस समय बहुत संदेश आ रहे हैं। एक मिनट रुकें, फिर दोबारा भेजें।",
      failed: "आपका संदेश अभी नहीं जा सका। वह यहीं है, थोड़ी देर में दोबारा कोशिश करें।",
      not_connected: "वेबसाइट की इस कॉपी में संदेश भेजने की सुविधा अभी जुड़ी नहीं है। कुछ भी नहीं भेजा गया।",
    },
    copy: "मेरा संदेश कॉपी करें",
    copied: "कॉपी हो गया",
    thanks: "धन्यवाद। आपका संदेश भेज दिया गया है।",
  },
  common: {
    yourCountry: "आपका देश",
    otherCountries: "दूसरे देश",
    since2019: "2019 से",
    sinceYear: (year) => `${year} से`,
    sameAs2019: "2019 जितना ही",
    sameAsYear: (year) => `${year} जितना ही`,
    aboutSame: "लगभग उतना ही",
    noChange: "कोई बदलाव नहीं",
    barFor: (name, value) => `पट्टी, ${name}: ${value}`,
    sources: (names) => `स्रोत: ${names}`,
    details: "विवरण",
    detailsAbout: (title) => `विवरण: ${title}`,
    close: "बंद करें",
    report: "गलती बताएँ",
    updated: "आँकड़े अपडेट हुए",
    next: (label) => `आगे: ${label}`,
    allEstimates: "यहाँ हर आँकड़ा सरकारी आँकड़ों से निकाला गया हमारा अनुमान है",
    noFigureList: (names) => `आँकड़ा नहीं: ${names}`,
    noFigureFor: (country) => `${country}: आँकड़ा नहीं।`,
    noFigure: "आँकड़ा नहीं",
    moreThan: (size) => `${size} से ज़्यादा`,
  },
  legend: {
    better: (year) => `${year} से आसान`,
    worse: (year) => `${year} से मुश्किल`,
    same: "लगभग वैसा ही",
    sameOrSplit: "लगभग वैसा ही, या वेतन के दो सरकारी आँकड़े अलग-अलग",
    line: (year) => `${year} का स्तर`,
    barIsLatest: "बार और संख्या = ताज़ा",
    barIsYear: "बार = दिखाया गया वर्ष",
  },
  flip: {
    factCheck: "मुख्य बात",
    flipToTrend: (s) => `${s} का रुझान देखें`,
    backToSummary: "सारांश पर लौटें",
    dragHint: "साल बदलने के लिए उँगली चलाएँ",
    scrubHintPinned: "ताज़ा आँकड़े के लिए बाहर टैप करें",
    baselineLegend: (y, v) => `${y} आधार (${v})`,
    baselineTag: (y) => `${y} आधार`,
    baselineShort: (y, v) => `${y} में: ${v}`,
    now: "अब",
    word: { better: "आसान", worse: "मुश्किल", same: "लगभग वैसा ही" },
    worked: {
      pay: (base, amount, sign, hours) => `मान लीजिए 2019 में महीने का वेतन ${base} था${hours ? " और आप आज भी उतने ही घंटे काम करते हैं" : ""}। आज उन्हीं खर्चों के बाद उस वेतन से ${sign === 0 ? "उतना ही" : `${amount} ${sign > 0 ? "ज़्यादा" : "कम"}`} बचता है।`,
      rent: (now, of, was, up) => `हमारे उदाहरण में वेतन के हर ${of} में से ${now} किराये में जाते हैं${up === null ? ", 2019 जितने ही" : `, 2019 में ${was} जाते थे`}`,
      buyLoan: (now, of, was, up) => `हमारे उदाहरण में वेतन के हर ${of} में से ${now} नए होम लोन की किस्त में जाते हैं${up === null ? ", 2019 जितने ही" : `, 2019 में ${was} जाते थे`}`,
      buyPrice: (who) => `का वेतन, उसी घर के लिए हमारे उदाहरण में · ${who}`,
    },
    exampleWas: {
      rent: (y, v) => `हम हर देश को ${y} में वेतन के ${v} किराये से शुरू करते हैं, ताकि देशों की तुलना बराबरी से हो।`,
      buyLoan: (y, v) => `हम हर देश को ${y} में वेतन के ${v} लोन किस्त से शुरू करते हैं, ताकि देशों की तुलना बराबरी से हो।`,
      buyPrice: (y, v) => `हम हर देश को ${y} में ${v} के घर से शुरू करते हैं, ताकि देशों की तुलना बराबरी से हो।`,
    },
    exampleLegend: (y, v) => `हमारा उदाहरण, ${y} (${v})`,
    fromShort: (y, v) => `${y} में ${v} से`,
    allAgesUnlessNoted: "सभी उम्र, जब तक अलग न लिखा हो",
    homeExample: (n, y) => `हर देश में उदाहरण वाला घर: ${y} में ${n} साल का वेतन`,
    withSince: (delta, since) => `${since} ${delta}`,
    units: { per1000: (n) => `हर ${n} में`, inEvery: (n) => `हर ${n} में से`, perJobs: (n) => (/^1([.,]0)?$/.test(n) ? "व्यक्ति हर खाली नौकरी पर" : "लोग हर खाली नौकरी पर"), people: "लोग", jobs: "नौकरियाँ" },
    heroWho: {
      jobless_per_1000: (a) => `${a} साल के लोग काम ढूँढ रहे हैं`,
      jobless_per_1000_25_34: (a) => `${a} साल के लोग काम ढूँढ रहे हैं`,
      long_jobless_per_1000: (a) => `${a} साल के लोग साल भर या उससे ज़्यादा से काम ढूँढ रहे हैं`,
      neet_per_1000: (a) => `${a} साल के लोग न काम कर रहे हैं, न पढ़ाई`,
      openings: "काम ढूँढते लोग, सभी उम्र",
      heads: (a) => `${a} साल के युवा जो काम की तलाश में हैं`,
    },
    pills: {
      pendingSource: (source) => `लंबित: ${source} की मंज़ूरी`,
      urbanOnly: "सिर्फ़ शहर",
      iloEstimate: "ILO अनुमान",
      differentRule: "अलग नियम",
      shownTo: (year) => `${year} तक`,
      priceOnly: "सिर्फ़ कीमत",
      splitCounts: "दो वेतन आँकड़े अलग-अलग",
    },
    keptPaceHighInflation: (pct) => `${pct} दाम बढ़ने के बावजूद`,
    breakBadge: "सर्वे का तरीका बदला",
    noTrend: "रुझान दिखाने के लिए कम साल हैं",
    compareAll: (count) => `सभी ${count} देश`,
    compareCountryTitle: (country, ages) => `${country}: उम्र ${ages} साल`,
    compareOpeningsTitle: "काम ढूँढते लोग और खाली पद",
    compareInflationTitle: (country) => `${country}: साल दर साल`,
    compareCountsTitle: (office) => `${office} क्या गिनता है`,
    compareLatest: (period) => `ताज़ा: ${period}`,
    compareTick: (year) => `निशान = ${year}`,
    markExplain: {
      estimate: "एक सीधे सर्वे के बजाय सरकारी आँकड़ों से निकाला गया।",
      provisional: "शुरुआती सरकारी आँकड़ा; आगे अपडेट में बदल सकता है।",
    },
    footnote: {
      estimate: "अनुमान: सरकारी आँकड़ों से निकाला गया।",
      provisional: "शुरुआती: पहला सरकारी आँकड़ा, बदलाव संभव।",
    },
    sourcesHeading: "स्रोत और तरीका",
    officialSources: "सरकारी सांख्यिकी स्रोत",
    metaLabels: {
      ageGroup: "उम्र समूह",
      coverage: "दायरा",
      baseline: "2019 आधार",
      latest: "ताज़ा आँकड़ा",
      status: "स्थिति",
      updated: "आख़िरी अपडेट",
      currency: "मुद्रा",
      payGroup: "वेतन समूह",
      basket: "सरकारी बास्केट",
    },
    studentsIncluded: "छात्र शामिल हैं",
    studentsExcluded: "न काम, न पढ़ाई, न प्रशिक्षण",
    allAgesCoverage: "सभी उम्र (खाली पद उम्र से नहीं बँटे)",
    statusOfficial: "सरकारी सर्वे",
    statusJobCentres: "सरकारी रोज़गार केंद्र रिकॉर्ड",
    provisionalNote: "यह आँकड़ा शुरुआती है और बाद में बदल सकता है।",
    reportTitle: "गलती बताएँ",
    reportPrompt: "कोई आँकड़ा या अनुवाद गलत लगा? इस देश और आँकड़े के बारे में बताएँ।",
    reportPromptShort: "आँकड़ा या अनुवाद गलत है?",
    reportCta: "आँकड़े की सूचना दें",
    selectorLabel: "उम्र समूह या पैमाना चुनें",
    sliceLabels: {
      ages1524: "15–24 साल",
      ages2534: "25–34 साल",
      ages1534: "15–34 साल",
      long1524: "1 साल+ · 15–24",
      neet1524: "न काम/पढ़ाई",
      inflationCosts: "आपका खर्च",
      inflationCounts: "क्या गिना जाता है",
      buyLoan: "लोन किस्त",
      buyPrice: "घर की कीमत",
    },
    subtitles: {
      jobless_per_1000: (a) => `${a} साल के हर 1,000 में काम की तलाश`,
      jobless_per_1000_25_34: (a) => `${a} साल के हर 1,000 में काम की तलाश`,
      long_jobless_per_1000: (a) => `${a} साल के हर 1,000 में साल भर से तलाश`,
      neet_per_1000: (a) => `${a} साल के हर 1,000 में न काम न पढ़ाई`,
      openings: (_t) => "हर खाली नौकरी पर दावेदार",
      heads: (a) => `${a} साल के काम ढूँढते लोग`,
      pay: (base, who) => `हर महीने, 2019 के ${base} वेतन से उन्हीं खर्चों के बाद · ${who}`,
      rent: (who) => `महीने के वेतन का हिस्सा किराये में · ${who}`,
      buyLoan: (who) => `महीने के वेतन का हिस्सा जो नए होम लोन की किस्त में जाता है · ${who}`,
      buyPrice: (who) => `2019 में 5 साल के वेतन वाले घर की कीमत · ${who}`,
      inflation: (base) => `अब हर महीने, जिसकी कीमत 2019 में ${base} थी`,
    },
    chartUnits: {
      per1000: (a) => `काम की तलाश में, हर 1,000 में · ${a} साल`,
      openings: (_t) => "काम ढूँढते लोग, हर खाली पद पर · सभी उम्र",
      people: (a) => `लोग · ${a} साल`,
      pay: (currency, who) => `2019 के दाम पर ${currency} · ${who}`,
      rent: (who) => `वेतन का % · ${who}`,
      buyLoan: (who) => `वेतन का % · ${who}`,
      buyPrice: (who) => `कितने साल का वेतन · ${who}`,
      inflation: (base) => `जो 2019 में ${base} का था, हर महीने`,
    },
    compareScope: {
      hunting: (ages, students) => `${ages} साल के हर 1,000 में${students ? " · छात्र शामिल" : ""}`,
      openings: (_ten) => "हर खाली पद पर लोग · सभी उम्र",
      pay: () => `हमारा उदाहरण: 2019 में 1,000 महीने से शुरू · अपनी मुद्रा`,
      rent: () => `हमारा उदाहरण: 2019 में 1,000 महीने से शुरू, उसका 30% किराये में · अपनी मुद्रा`,
      buyLoan: () => `हमारा उदाहरण: 2019 में 1,000 महीने से शुरू, उसका 30% नए लोन में · अपनी मुद्रा`,
      buyPrice: () => `घर की कीमत, कितने साल का वेतन · 2019 में 5`,
      jobCountry: (latest) => `${latest} · काम की तलाश में लोग`,
      jobCountryOpenings: (latest, _ten, baseline) => `${latest} · हर खाली पद पर · ${baseline}`,
      inflationCosts: (base, from) => `${from} में ${base}/महीना · अपनी मुद्रा`,
      inflationCounts: () => `आधिकारिक उपभोक्ता मूल्य बास्केट`,
    },
    dirPhrase: (d, w) => (d === "up" ? `${w} से बढ़ा` : d === "down" ? `${w} से घटा` : `${w} जितना ही`),
    dirFromBase: (d, w, y) => (d === "up" ? `${y} के ${w} से बढ़ा` : d === "down" ? `${y} के ${w} से घटा` : `${y} के ${w} जितना ही`),
    fact: {
      rateHeadline: (p) =>
        `**${p.total} में से ${p.worse} तुलना लायक देशों** में **2019** से ज़्यादा _${p.more}_ — ${p.inCountry} **${p.per} में से ${p.value}** (_${p.dir}_${p.caveat ? `, ${p.caveat}` : ""})।`,
      rateMissing: (p) =>
        `**${p.total} में से ${p.worse} तुलना लायक देशों** में **2019** से ज़्यादा _${p.more}_ — **${p.country}** का _तुलना योग्य आँकड़ा नहीं_ है।`,
      rateScrubbed: (p) =>
        p.isBase
          ? `**${p.when}** ${p.inCountry}, _${p.subtitle}_: **${p.value}** (_2019 आधार_)।`
          : `**${p.when}** ${p.inCountry}, _${p.subtitle}_: **${p.value}** (_${p.dir}_)।`,
      openingsHeadline: (p) =>
        `**${p.all ? `सभी ${p.total}` : `${p.total} में से ${p.rose}`} तुलना लायक देशों** में _हर खाली नौकरी_ पर **2019** से ज़्यादा लोग हैं — ${p.inCountry} **${p.value} लोग** (_${p.dir}_${p.caveat ? `, ${p.caveat}` : ""})।`,
      openingsMissing: (p) =>
        `**${p.all ? `सभी ${p.total}` : `${p.total} में से ${p.rose}`} तुलना लायक देशों** में _हर खाली नौकरी_ पर **2019** से ज़्यादा लोग हैं — **${p.country}** का _तुलना योग्य आँकड़ा नहीं_ है।`,
      openingsScrubbed: (p) =>
        p.isBase
          ? `**${p.when}** ${p.inCountry} _हर खाली नौकरी_ पर **${p.value} लोग** थे (_2019 आधार_)।`
          : `**${p.when}** ${p.inCountry} _हर खाली नौकरी_ पर **${p.value} लोग** थे (_${p.dir}_)।`,
      countryHeadline: (p) =>
        p.isBase
          ? `**${p.when}** ${p.inCountry} ${p.ages} साल के **${p.value}** लोग _काम ढूँढ रहे थे_ (_2019 आधार_)।`
          : `**${p.when}** ${p.inCountry} ${p.ages} साल के **${p.value}** लोग _काम ढूँढ रहे थे_ (_${p.dir}_)।`,
      countryMissing: (p) =>
        `**${p.country}** में ${p.ages} साल की _तुलना योग्य संख्या नहीं_ है।`,
      payHeadline: (p) => {
        const prices = p.cpiPct && p.tone === "same" ? ` दाम **${p.cpiPct}** बढ़े और वेतन बस बराबर टिक पाया:` : p.cpiPct && p.tone === "worse" ? ` दाम **${p.cpiPct}** बढ़े और वेतन पीछे रह गया:` : "";
        const now = !p.gap
          ? `उदाहरण वाला वेतन: **${p.result}** हर महीने`
          : `2019 में **${p.base}** महीने का वेतन, औसत वेतन जितना बढ़ने पर, ${p.gap.sign > 0 ? `आज उन्हीं खर्चों के बाद हर महीने **${p.gap.amount}** बचते हैं` : p.gap.sign < 0 ? `आज उन्हीं खर्चों के लिए हर महीने **${p.gap.amount}** कम पड़ता है` : "आज उन्हीं खर्चों को बस पूरा करता है, कुछ नहीं बचता"}`;
        return `**2019** से **${p.total} में से ${p.up} तुलना लायक देशों** में वेतन रोज़मर्रा के खर्च से आगे निकला और **${p.down}** में पीछे रहा। ${p.inCountry}${prices} ${now}${p.caveat ? ` (_${p.caveat}_)` : ""}।`;
      },
      payScrubbed: (p) =>
        p.isBase
          ? `**${p.when}**, ${p.inCountry} उदाहरण वाला वेतन पूरा खर्च में जाता था (_2019 आधार_)।`
          : `**${p.when}**, ${p.inCountry} उदाहरण वाला वेतन, उन्हीं खर्चों के बाद: **${p.value}** (_${p.dir}_)।`,
      rentHeadline: (p) =>
        `**${p.total} में से ${p.leadCount} तुलना लायक देशों** में किराया **2019** से वेतन का **${p.more ? "ज़्यादा" : "कम"}** हिस्सा ले रहा है — ${p.inCountry}, वेतन का **${p.value}** हमारे उदाहरण में (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""})।`,
      rentMissing: (p) =>
        `**${p.total} में से ${p.leadCount} तुलना लायक देशों** में किराया **2019** से वेतन का **${p.more ? "ज़्यादा" : "कम"}** हिस्सा ले रहा है — **${p.country}** के लिए _तुलना योग्य किराया आँकड़ा नहीं_ है।`,
      rentScrubbed: (p) =>
        p.isBase
          ? `**${p.when}**, ${p.inCountry} वेतन का **${p.value}** किराये में गया हमारे उदाहरण में (_2019 आधार_)।`
          : `**${p.when}**, ${p.inCountry} वेतन का **${p.value}** किराये में गया हमारे उदाहरण में (_${p.dir}_)।`,
      buyLoanHeadline: (p) =>
        p.priceOnly
          ? `**${p.total} में से ${p.up} तुलना लायक देशों** में नया होम लोन **2019** से वेतन का ज़्यादा हिस्सा लेता है — ${p.inCountry}, घर की कीमत **${p.value}** का वेतन है हमारे उदाहरण में (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""})।`
          : `**${p.total} में से ${p.up} तुलना लायक देशों** में नया होम लोन **2019** से वेतन का ज़्यादा हिस्सा लेता है — ${p.inCountry}, वेतन का **${p.value}** हमारे उदाहरण में (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""})।`,
      buyLoanScrubbed: (p) =>
        p.isBase
          ? `**${p.when}**, ${p.inCountry} ${p.priceOnly ? `घर की कीमत **${p.value}** का वेतन थी` : `नया होम लोन वेतन का **${p.value}** लेता था`} हमारे उदाहरण में (_2019 आधार_)।`
          : `**${p.when}**, ${p.inCountry} ${p.priceOnly ? `घर की कीमत **${p.value}** का वेतन थी` : `नया होम लोन वेतन का **${p.value}** लेता था`} हमारे उदाहरण में (_${p.dir}_)।`,
      buyPriceHeadline: (p) =>
        `**${p.total} में से ${p.up} तुलना लायक देशों** में **2019** से घर की कीमतें वेतन से तेज़ बढ़ीं — ${p.inCountry}, घर की कीमत **${p.value}** का वेतन है हमारे उदाहरण में (_${p.dir}_${p.caveat ? `; ${p.caveat}` : ""})।`,
      buyPriceScrubbed: (p) =>
        p.isBase
          ? `**${p.when}**, ${p.inCountry} घर की कीमत **${p.value}** का वेतन थी हमारे उदाहरण में (_2019 आधार_)।`
          : `**${p.when}**, ${p.inCountry} घर की कीमत **${p.value}** का वेतन थी हमारे उदाहरण में (_${p.dir}_)।`,
      inflationCostsHeadline: (p) =>
        `${p.inCountry}, जो रोज़मर्रा के खर्च **2019** में **${p.base}** महीने के थे, वे _${p.when}_ **${p.cost}** के हो गए।`,
      inflationCostsScrubbed: (p) =>
        p.isBase
          ? `**${p.when}**, ${p.inCountry} महीने का खर्च **${p.base}** था (_2019 आधार_)।`
          : `**${p.when}**, ${p.inCountry} जो **2019** में **${p.base}** का था, वह **${p.cost}** का पड़ा (_${p.dir}_)।`,
      inflationCountsHeadline: (p) =>
        p.homeStated
          ? `${p.inCountry}, सरकारी महँगाई में _${p.rentUrbanOnly ? "सिर्फ़ शहरी किराया" : "आपका किराया"}_ गिना जाता है — और _घर खरीदने की कीमत_ **शामिल नहीं** है।`
          : `${p.inCountry}, सरकारी महँगाई में _आपका किराया_ गिना जाता है; _घर की कीमत पर कोई सरकारी बयान नहीं_ है।`,
    },
  },
  passport: {
    paths: {
      job: (ages) => `${ages} साल के हर 1,000 लोगों में से`,
    },
    jobEstimate: "यह आँकड़ा एक अनुमान है।",
    noRentSeries: "हमें 2019 से अब तक के किराये के ऐसे सरकारी आँकड़े नहीं मिले, जिनसे तुलना हो सके।",
    otherCount: (result) => `दूसरे सालों के लिए वेतन की एक और सरकारी गिनती: ${result}।`,
    secondPeriod: (period) => `वेतन की दूसरी गिनती की अवधि: ${period}।`,
    before: "पिछला देश",
    after: "अगला देश",
    share: "टिकट शेयर करें",
    shared: "सेव हो गया",
    making: "आपका टिकट बन रहा है…",
    sharedDone: "शेयर हो गया",
    savedCopied: "डाउनलोड में सेव · लिंक कॉपी हो गया",
    savedOnly: "डाउनलोड में सेव हो गया",
    seeYours: "अपना देश देखें:",
    pricesIn: (period) => `कीमतें: ${period}`,
    sentence: (p) => `${p.where} ${p.now}${p.what ? ` ${p.what}` : ""}${p.dir === "same" ? `, लगभग ${p.year} जितना` : `; ${p.year} में यह ${p.was} था`}।`,
    verdict: { better: "आसान", worse: "मुश्किल", same: "वैसा ही" },
    either: (a, b) => `${a} या ${b}`,
    was: {
      job: (was) => `2019 में यह आँकड़ा ${was} था।`,
      pay: (_) => "2019 में वेतन और खर्च, दोनों 1,000 थे।",
      rent: (was) => `2019 में यह आँकड़ा ${was} था।`,
      buy: (was) => `2019 में यह आँकड़ा ${was} था।`,
    },
    ticket: {
      estimate: "यह अनुमान है, सर्वे नहीं",
      broke: (last) => `सर्वे बदला: आँकड़े ${last} तक के`,
    },
    badges: {
      from16: "सर्वे 16 साल से",
      secondPeriod: (period) => `दूसरी गिनती: ${period}`,
      otherCount: "दूसरा आँकड़ा: अन्य वर्ष",
    },
    meaning: {
      job: "15–24 साल के हर 1,000 लोगों में से वे, जिनके पास नौकरी नहीं थी और जो काम ढूँढ रहे थे।",
      pay: "एक उदाहरण: 2019 में टैक्स से पहले हर महीने 1,000 का वेतन, जो पूरा खर्च हो जाता था। अब खर्च भी बढ़ा है और वेतन भी, औसत बढ़ोतरी के हिसाब से। देखिए कि कितना बचता है या कम पड़ता है।",
      rent: "एक उदाहरण: 2019 में हर महीने 1,000 के वेतन में से 300 किराया। उसके बाद किराया और वेतन औसत हिसाब से बढ़े।",
      buy: "एक उदाहरण: 30 साल का नया होम लोन, जिसकी किस्त 2019 में वेतन का 30% थी। हर साल की औसत ब्याज दर ली गई है, फिर घर की कीमत और वेतन में औसत बढ़ोतरी। “कितने साल का वेतन” उस घर की कीमत है, जो 2019 में पाँच साल के वेतन जितनी थी।",
    },
  },
  handoff: {
    seen: {
      job: (p) => `${p.inCountry} ${p.when} ${p.ages} साल के हर 1,000 लोगों में से ${p.value} काम की तलाश में थे। 2019 में यह आँकड़ा ${p.was} था।`,
      rent: (p) => `${p.inCountry}, हमारे उदाहरण में, वेतन का ${p.value} किराये में जाता है। 2019 में यह आँकड़ा ${p.was} था।`,
      buy: (p) => `${p.inCountry}, हमारे उदाहरण में, नए होम लोन की किस्त वेतन का ${p.value} ले जाती है। 2019 में यह आँकड़ा ${p.was} था।`,
    },
    plain: {
      job: (inCountry) => `आपने ${inCountry} नौकरियों का हाल देख लिया।`,
      rent: (inCountry) => `आपने ${inCountry} वेतन, महँगाई और किराये का हाल देख लिया।`,
      buy: (inCountry) => `आपने देख लिया कि ${inCountry} घर लेने में कितना लगता है।`,
    },
    ask: {
      pay: "नौकरी मिल भी जाए, तो क्या वेतन महँगाई और किराये के साथ बढ़ पाता है?",
      home: "क्या अपने वेतन से घर खरीद पाएँगे?",
      job: "फिर शुरू से: क्या अब नौकरी पाना ज़्यादा मुश्किल है?",
    },
  },
  officialStatistics: "सरकारी आँकड़े",
  unPopulation: "संयुक्त राष्ट्र के आबादी के आँकड़े",
  unPopulationFull: "संयुक्त राष्ट्र, विश्व आबादी रिपोर्ट (World Population Prospects)",
  publishers: {
    oecd_taxing_wages: "OECD", br_tax_law_2026: "ब्राज़ील का टैक्स कानून", cn_tax_law: "चीन का टैक्स कानून", ibge_sidra_5437: "ब्राज़ील का सांख्यिकी कार्यालय", cbs_prices: "नीदरलैंड्स का सांख्यिकी कार्यालय", omi_report: "इटली के राजस्व विभाग की संपत्ति बाज़ार वेधशाला", omi_rents: "इटली के राजस्व विभाग की संपत्ति बाज़ार वेधशाला", mlit_reinfolib: "जापान का भूमि, अवसंरचना, परिवहन और पर्यटन मंत्रालय", estat_retail_rent: "जापान का सांख्यिकी ब्यूरो", cbs_housing_costs: "नीदरलैंड्स का सांख्यिकी कार्यालय", dvf_stats: "फ़्रांस का संपत्ति बिक्री रजिस्टर", carte_loyers: "फ़्रांस का पारिस्थितिकी मंत्रालय", cso_rppr: "आयरलैंड का सांख्यिकी कार्यालय", cso_rtb_rents: "Residential Tenancies Board", ecb_deposits_eu_west: "यूरोपीय सेंट्रल बैंक",
    ilostat: "संयुक्त राष्ट्र का श्रम संगठन", statcan: "कनाडा का सांख्यिकी कार्यालय", statcan_jvws: "कनाडा का सांख्यिकी कार्यालय", estat_japan: "जापान का सांख्यिकी ब्यूरो", japan_cpi: "जापान का सांख्यिकी ब्यूरो",
    eurostat: "यूरोस्टैट", eurostat_jvs: "यूरोस्टैट", eurostat_lci: "यूरोस्टैट", destatis_wage_index: "जर्मनी का सांख्यिकी कार्यालय", bls_jolts: "अमेरिका का श्रम सांख्यिकी ब्यूरो", bls_cpi: "अमेरिका का श्रम सांख्यिकी ब्यूरो", ons_vacancies: "ब्रिटेन का सांख्यिकी कार्यालय", ons_lfs: "ब्रिटेन का सांख्यिकी कार्यालय", ons_cpi: "ब्रिटेन का सांख्यिकी कार्यालय",
    oecd_wages: "OECD", oecd_cpi: "OECD", nbs_wages: "चीन का राष्ट्रीय सांख्यिकी ब्यूरो", worldbank: "विश्व बैंक", bis_rpp: "अंतरराष्ट्रीय निपटान बैंक (BIS)",
    mospi_cpi: "भारत का सांख्यिकी मंत्रालय", ibge_ipca: "ब्राज़ील का सांख्यिकी कार्यालय",
    ecb_mir: "यूरोपीय सेंट्रल बैंक", snb_rates: "स्विस नेशनल बैंक", rbi_walr: "भारतीय रिज़र्व बैंक", boc_rates: "बैंक ऑफ़ कनाडा", boe_rates: "बैंक ऑफ़ इंग्लैंड",
    berlin_gaa: "बर्लिन का संपत्ति मूल्यांकन बोर्ड", zurich_sales: "ज़्यूरिख शहर प्रशासन",
    geneva_ocstat: "जिनेवा का सांख्यिकी कार्यालय", nhb_residex: "राष्ट्रीय आवास बैंक",
    bfs_rents: "स्विट्ज़रलैंड का सांख्यिकी कार्यालय", uk_hpi_ftb: "ब्रिटेन का भूमि रजिस्ट्री कार्यालय", uk_income_tax: "GOV.UK",
    uk_national_insurance: "GOV.UK", uk_stamp_duty: "GOV.UK", wales_ltt: "वेल्स की सरकार", scotland_lbtt: "स्कॉटलैंड की सरकार", ons_pipr: "ब्रिटेन का सांख्यिकी कार्यालय", india_income_tax: "भारत का आयकर विभाग",
    census_acs_homes: "अमेरिका का जनगणना ब्यूरो", mhlw_openings: "जापान का श्रम मंत्रालय", estat_bsws: "जापान का श्रम मंत्रालय", census_hvs: "अमेरिका का जनगणना ब्यूरो", deutschlandatlas_rents: "Deutschlandatlas", nrw_boards: "नॉर्थ राइन-वेस्टफ़ेलिया के संपत्ति मूल्यांकन बोर्ड", hamburg_board: "हैम्बर्ग का संपत्ति मूल्यांकन बोर्ड", brandenburg_board: "ब्रांडेनबर्ग के संपत्ति मूल्यांकन बोर्ड", luebeck_board: "ल्यूबेक का संपत्ति मूल्यांकन बोर्ड", mospi_plfs_cities: "भारत का सांख्यिकी मंत्रालय",
    bls_cps_earnings: "अमेरिका का श्रम सांख्यिकी ब्यूरो", ons_ashe6: "ब्रिटेन का सांख्यिकी कार्यालय", ons_ashe8: "ब्रिटेन का सांख्यिकी कार्यालय", ba_entgelt: "जर्मनी की रोज़गार एजेंसी", bfs_lse: "स्विट्ज़रलैंड का सांख्यिकी कार्यालय", cbs_income: "नीदरलैंड का सांख्यिकी कार्यालय", scb_salary: "स्वीडन का सांख्यिकी कार्यालय", ine_eaes: "स्पेन का सांख्यिकी कार्यालय", fhfa_nmdb: "अमेरिका की आवास वित्त एजेंसी", bcb_sgs: "ब्राज़ील का केंद्रीय बैंक", pboc_mpr: "पीपुल्स बैंक ऑफ़ चाइना", de_tax_law_2026: "जर्मनी का टैक्स कानून", us_tax_2026: "अमेरिका के टैक्स विभाग", estv_tax_calculator: "स्विट्ज़रलैंड का संघीय टैक्स विभाग", scottish_income_tax: "GOV.UK", uk_student_loans: "GOV.UK", ecb_deposit_rates: "यूरोपीय सेंट्रल बैंक", boe_deposit_rates: "बैंक ऑफ़ इंग्लैंड", snb_deposit_rates: "स्विस नेशनल बैंक", rbi_deposit_rates: "भारतीय रिज़र्व बैंक", fdic_national_rates: "अमेरिका की जमा बीमा संस्था", bmf_fund_example: "जर्मनी का वित्त मंत्रालय", fca_projection_rate: "ब्रिटेन की वित्तीय नियामक संस्था", philadelphia_fed_spf: "फ़िलाडेल्फ़िया का फ़ेडरल रिज़र्व बैंक", estv_return_estimate: "स्विट्ज़रलैंड का संघीय टैक्स विभाग", epfo_interest_rate: "भारत सरकार", india_stamp_duty: "भारत के राज्यों के रजिस्ट्री दफ़्तर", statat_vpi: "ऑस्ट्रिया का सांख्यिकी कार्यालय", gus_cpi: "पोलैंड का सांख्यिकी कार्यालय", mospi_plfs: "भारत का सांख्यिकी मंत्रालय",
    mivau_valor_tasado: "स्पेन का आवास मंत्रालय", mivau_serpavi: "स्पेन का आवास मंत्रालय", es_tax_law_2026: "स्पेन का टैक्स कानून", ecb_deposit_rates_es: "यूरोपीय सेंट्रल बैंक", esma_costs_perf_2025: "यूरोप की शेयर बाज़ार नियामक संस्था",
    ine_prt_sales: "पुर्तगाल का सांख्यिकी कार्यालय", ine_prt_rents: "पुर्तगाल का सांख्यिकी कार्यालय", pt_tax_law_2026: "पुर्तगाल का टैक्स कानून", pt_cimt_2026: "पुर्तगाल का टैक्स कानून", on_ltt: "ओंटारियो का वित्त मंत्रालय", toronto_mltt: "टोरंटो नगर निगम", bc_ptt: "ब्रिटिश कोलंबिया सरकार", montreal_mutation: "मॉन्ट्रियल नगर निगम", ab_land_titles: "अल्बर्टा सरकार", ecb_deposit_rates_prt: "यूरोपीय सेंट्रल बैंक",
    statcan_census_homes: "कनाडा का सांख्यिकी कार्यालय", statcan_cmhc_rents: "कनाडा का सांख्यिकी कार्यालय और कनाडा की आवास एजेंसी", ca_tax_law_2026: "कनाडा का टैक्स कानून", boc_deposit_rates: "बैंक ऑफ़ कनाडा", ifp_fpcanada_pag: "कनाडा के वित्तीय योजना संस्थान",
    statistik_at_prices: "ऑस्ट्रिया का सांख्यिकी कार्यालय", statistik_at_rents: "ऑस्ट्रिया का सांख्यिकी कार्यालय", at_tax_law_2026: "ऑस्ट्रिया का टैक्स कानून", ecb_deposit_rates_aut: "यूरोपीय सेंट्रल बैंक",
    nbp_barn: "पोलैंड का राष्ट्रीय बैंक", pl_tax_law_2026: "पोलैंड का टैक्स कानून", ecb_deposit_rates_pol: "यूरोपीय सेंट्रल बैंक",
    scb_brf_prices: "स्वीडन का सांख्यिकी कार्यालय", census_acs_rooms: "अमेरिका का जनगणना ब्यूरो", statcan_census_bedrooms: "कनाडा का सांख्यिकी कार्यालय", cso_ber_floor_area: "आयरलैंड का सांख्यिकी कार्यालय", geo_dvf: "फ़्रांस का संपत्ति बिक्री रजिस्टर", ehs_stock_profile: "ब्रिटेन का आवास मंत्रालय", cbs_stock_size: "नीदरलैंड्स का सांख्यिकी कार्यालय", scb_dwelling_rooms: "स्वीडन का सांख्यिकी कार्यालय", se_tax_law_2026: "स्वीडन का टैक्स कानून", ecb_deposit_rates_swe: "यूरोपीय सेंट्रल बैंक", svensk_forsakring_prognos: "स्वीडन की बीमा और पेंशन संस्थाएँ",
  },
  countries: {
    USA: { name: "अमेरिका", subject: "अमेरिका", object: "अमेरिका", in: "अमेरिका में" },
    CAN: { name: "कनाडा", subject: "कनाडा", object: "कनाडा", in: "कनाडा में" },
    CHN: { name: "चीन", subject: "चीन", object: "चीन", in: "चीन में" },
    DEU: { name: "जर्मनी", subject: "जर्मनी", object: "जर्मनी", in: "जर्मनी में" },
    JPN: { name: "जापान", subject: "जापान", object: "जापान", in: "जापान में" },
    IND: { name: "भारत", subject: "भारत", object: "भारत", in: "भारत में" },
    GBR: { name: "ब्रिटेन", subject: "ब्रिटेन", object: "ब्रिटेन", in: "ब्रिटेन में" },
    FRA: { name: "फ़्रांस", subject: "फ़्रांस", object: "फ़्रांस", in: "फ़्रांस में" },
    ITA: { name: "इटली", subject: "इटली", object: "इटली", in: "इटली में" },
    BRA: { name: "ब्राज़ील", subject: "ब्राज़ील", object: "ब्राज़ील", in: "ब्राज़ील में" },
    CHE: { name: "स्विट्ज़रलैंड", subject: "स्विट्ज़रलैंड", object: "स्विट्ज़रलैंड", in: "स्विट्ज़रलैंड में" },
    IRL: { name: "आयरलैंड", subject: "आयरलैंड", object: "आयरलैंड", in: "आयरलैंड में" },
    AUT: { name: "ऑस्ट्रिया", subject: "ऑस्ट्रिया", object: "ऑस्ट्रिया", in: "ऑस्ट्रिया में" },
    NLD: { name: "नीदरलैंड", subject: "नीदरलैंड", object: "नीदरलैंड", in: "नीदरलैंड में" },
    ESP: { name: "स्पेन", subject: "स्पेन", object: "स्पेन", in: "स्पेन में" },
    PRT: { name: "पुर्तगाल", subject: "पुर्तगाल", object: "पुर्तगाल", in: "पुर्तगाल में" },
    SWE: { name: "स्वीडन", subject: "स्वीडन", object: "स्वीडन", in: "स्वीडन में" },
    POL: { name: "पोलैंड", subject: "पोलैंड", object: "पोलैंड", in: "पोलैंड में" },
  },
  cities: {
    // A country without open city prices is its own one place; the page names it as the country.
    Austria: "ऑस्ट्रिया", Brazil: "ब्राज़ील", Canada: "कनाडा", China: "चीन", Spain: "स्पेन", Italy: "इटली", Japan: "जापान", Poland: "पोलैंड", Portugal: "पुर्तगाल", Sweden: "स्वीडन",
    Paris: "पेरिस", Rome: "रोम", Milan: "मिलान", Turin: "तूरिन", Naples: "नेपल्स", Genoa: "जेनोआ", Palermo: "पलेर्मो", Bologna: "बोलोन्या", Florence: "फ़्लोरेंस", Tokyo: "टोक्यो", Yokohama: "योकोहामा", Osaka: "ओसाका", Nagoya: "नागोया", Sapporo: "साप्पोरो", Fukuoka: "फ़ुकुओका", Kawasaki: "कावासाकी", Kobe: "कोबे", Kyoto: "क्योटो", Lyon: "ल्योन", Marseille: "मार्सेय", Toulouse: "तूलूज़", Bordeaux: "बोर्दो", Lille: "लील", Amsterdam: "एम्स्टर्डम", Rotterdam: "रॉटरडैम", "The Hague": "द हेग", Utrecht: "यूट्रेक्ट", Eindhoven: "आइंडहोवन", Dublin: "डबलिन", Cork: "कॉर्क", Galway: "गॉलवे", Limerick: "लिमरिक",
    Berlin: "बर्लिन", Bochum: "बोखुम", Bonn: "बॉन", Chemnitz: "केमनित्ज़", Cologne: "कोलोन", Dortmund: "डॉर्टमुंड", Dresden: "ड्रेसडेन", Duisburg: "डुइसबर्ग", "Düsseldorf": "डसेलडोर्फ़", Erfurt: "एरफ़र्ट", Frankfurt: "फ़्रैंकफ़र्ट", Hamburg: "हैम्बर्ग", Karlsruhe: "कार्ल्सरूहे", Leipzig: "लाइपज़िग", "Lübeck": "ल्यूबेक", Munich: "म्यूनिख", "Münster": "म्यूंस्टर", Potsdam: "पॉट्सडैम", Stuttgart: "श्टुटगार्ट", Wiesbaden: "वीसबाडेन",
    London: "लंदन", Birmingham: "बर्मिंघम", Leeds: "लीड्स", Glasgow: "ग्लासगो", Sheffield: "शेफ़ील्ड", Manchester: "मैनचेस्टर", Edinburgh: "एडिनबरा", Liverpool: "लिवरपूल", Bristol: "ब्रिस्टल", Cardiff: "कार्डिफ़", Leicester: "लेस्टर", Coventry: "कोवेंट्री", "Newcastle upon Tyne": "न्यूकैसल", Brighton: "ब्राइटन", Plymouth: "प्लिमथ", Southampton: "साउथैम्पटन", Portsmouth: "पोर्ट्समथ", Reading: "रेडिंग", Hull: "हल", Swansea: "स्वॉन्ज़ी", Oxford: "ऑक्सफ़ोर्ड", Cambridge: "कैम्ब्रिज", York: "यॉर्क", Norwich: "नॉरिच",
    Charlotte: "शार्लट", Austin: "ऑस्टिन", Orlando: "ऑरलैंडो", "San Antonio": "सैन एंटोनियो", Portland: "पोर्टलैंड", Sacramento: "सैक्रामेंटो", "Las Vegas": "लास वेगस", Pittsburgh: "पिट्सबर्ग", Nashville: "नैशविल", Raleigh: "रॉली", Essen: "एसेन", "Mönchengladbach": "मोंशेनग्लाडबाख", Wuppertal: "वुपरटाल",
    "New York": "न्यूयॉर्क", "Los Angeles": "लॉस एंजिलिस", Chicago: "शिकागो", Dallas: "डलास", Houston: "ह्यूस्टन", Washington: "वॉशिंगटन", Philadelphia: "फ़िलाडेल्फ़िया", Miami: "मियामी", Atlanta: "अटलांटा", Boston: "बॉस्टन", Phoenix: "फ़ीनिक्स", "San Francisco": "सैन फ़्रांसिस्को", Riverside: "रिवरसाइड", Detroit: "डेट्रॉइट", Seattle: "सिएटल", Minneapolis: "मिनियापोलिस", "San Diego": "सैन डिएगो", Tampa: "टैम्पा", Denver: "डेनवर", Baltimore: "बाल्टीमोर",
    Basel: "बासेल", Bern: "बर्न", Geneva: "जिनेवा", Lucerne: "लूसर्न", Zurich: "ज़्यूरिख",
    Ahmedabad: "अहमदाबाद", Bengaluru: "बेंगलुरु", Bhiwadi: "भिवाड़ी", Bhopal: "भोपाल", Bhubaneswar: "भुवनेश्वर", "Bidhan Nagar": "बिधाननगर", Chakan: "चाकण", Chandigarh: "चंडीगढ़", Chennai: "चेन्नई", Coimbatore: "कोयंबटूर", Dehradun: "देहरादून", Delhi: "दिल्ली", Faridabad: "फ़रीदाबाद", Gandhinagar: "गांधीनगर", Ghaziabad: "गाज़ियाबाद", "Greater Noida": "ग्रेटर नोएडा", Gurugram: "गुरुग्राम", Guwahati: "गुवाहाटी", Howrah: "हावड़ा", Hyderabad: "हैदराबाद", Indore: "इंदौर", Jaipur: "जयपुर", "Kalyan Dombivali": "कल्याण-डोंबिवली", Kanpur: "कानपुर", Kochi: "कोच्चि", Kolkata: "कोलकाता", Lucknow: "लखनऊ", Ludhiana: "लुधियाना", Meerut: "मेरठ", "Mira Bhayander": "मीरा-भायंदर", Mumbai: "मुंबई", Nagpur: "नागपुर", Nashik: "नासिक", "Navi Mumbai": "नवी मुंबई", "New Town Kolkata": "न्यू टाउन कोलकाता", Noida: "नोएडा", Panvel: "पनवेल", Patna: "पटना", "Pimpri Chinchwad": "पिंपरी-चिंचवड़", Pune: "पुणे", Raipur: "रायपुर", Rajkot: "राजकोट", Ranchi: "रांची", Surat: "सूरत", Thane: "ठाणे", Thiruvananthapuram: "तिरुवनंतपुरम", Vadodara: "वडोदरा", "Vasai Virar": "वसई-विरार", Vijayawada: "विजयवाड़ा", Visakhapatnam: "विशाखापत्तनम",
    Madrid: "मैड्रिड", Barcelona: "बार्सिलोना", Valencia: "वेलेंसिया", Seville: "सेविल", Málaga: "मालागा", Bilbao: "बिलबाओ",
    Lisbon: "लिस्बन", Porto: "पोर्टो", Braga: "ब्रागा", Coimbra: "कोयंब्रा", Faro: "फ़ारो",
    Toronto: "टोरंटो", Vancouver: "वैंकूवर", Montreal: "मॉन्ट्रियल", Calgary: "कैलगरी", Ottawa: "ओटावा",
    Vienna: "वियना", Graz: "ग्राज़", Linz: "लिंज़",
    Warsaw: "वारसॉ", Kraków: "क्राको", Wrocław: "व्रोत्सवाव",
    Stockholm: "स्टॉकहोम", Gothenburg: "गॉथनबर्ग", Malmö: "माल्मो", Uppsala: "उप्साला",
  },
  money: {
    USD: (_, text) => `${text} डॉलर`,
    CAD: (_, text) => `${text} कनाडाई डॉलर`,
    EUR: (_, text) => `${text} यूरो`,
    JPY: (_, text) => `${text} येन`,
    INR: (n, text) => `${text} ${n === 1 ? "रुपया" : "रुपये"}`,
    GBP: (_, text) => `${text} पाउंड`,
    BRL: (_, text) => `${text} ब्राज़ीली रियाल`,
    CHF: (_, text) => `${text} स्विस फ़्रैंक`,
    CNY: (_, text) => `${text} युआन`,
    SEK: (_, text) => `${text} स्वीडिश क्रोना`,
    PLN: (_, text) => `${text} पोलिश ज़्लॉटी`,
  },
  currencies: {
    USD: "डॉलर", CAD: "कनाडाई डॉलर", EUR: "यूरो", JPY: "येन", INR: "रुपये", GBP: "पाउंड", BRL: "ब्राज़ीली रियाल", CHF: "स्विस फ़्रैंक", CNY: "युआन", SEK: "स्वीडिश क्रोना", PLN: "पोलिश ज़्लॉटी",
  },
  moneyWords: ["रुपये", "रुपए", "रुपया", "रुपयों", "यूरो", "डॉलर", "पाउंड", "पौंड", "फ़्रैंक", "फ्रैंक", "येन", "युआन", "रियाल", "क्रोना", "ज़्लॉटी", "francs", "franc", "euros", "euro", "pounds", "pound", "dollars", "dollar", "yen", "rupees", "rupee", "reais", "real", "kronor", "krona", "zlotys", "zloty", "złoty"],
  units: {
    years: (_, text) => `${text}\u00a0साल`,
    months: (n, text) => `${text}\u00a0${n === 1 ? "महीना" : "महीने"}`,
    yearsAndMonths: (years, months) => `${years} ${months}`,
    // Hindi counts in lakh and crore, so the figure in millions is converted, not just renamed.
    million: (n, text) => { if (!n) return text; const say = (v: number) => new Intl.NumberFormat("hi-IN", { maximumFractionDigits: 2 }).format(v); return n >= 10 ? `${say(n / 10)} करोड़` : n >= 0.1 ? `${say(n * 10)} लाख` : `${say(n * 1000)} हज़ार`; },
    billion: (text) => `${text}\u00a0अरब`,
    trillion: (text) => `${text}\u00a0ट्रिलियन`,
    crore: (text) => `${text}\u00a0करोड़`,
    lakhCrore: (text) => `${text}\u00a0लाख\u00a0करोड़`,
    short: { thousand: " हज़ार", million: " मिलियन", billion: " अरब", trillion: " ट्रिलियन", lakh: " लाख", crore: " करोड़", lakhCrore: " लाख करोड़" },
    squareMetres: (text) => `${text} m²`,
    squareFeet: (text) => `${text} वर्ग फ़ुट`,
    miles: (text) => `${text} मील`,
    kilometres: (text) => `${text} किमी`,
  },
  period: {
    baseIs: (who, base) => `${who} के लिए, जहाँ वेतन को खर्च के साथ रखा गया है, वहाँ “2019” का मतलब है: ${base}।`,
    to: (month, year) => `${month} ${year} तक`,
    months: (from, to, year) => `${from}–${to} ${year}`,
    sameMonths: (now, then) => `जहाँ आँकड़ा ${now} का है, वहाँ “2019” का मतलब ${then} है। बीच के एक महीने के आँकड़े कभी जुटाए ही नहीं गए।`,
    range: (from, to, year) => `${from} से ${to} ${year}`,
    yearTo: (month, year) => `${month} ${year} तक का साल`,
    named: (label) => `${label}`,
    when: (label, kind) => (kind === "quarters" ? label.replace(/का साल$/, "के साल में") : `${label} में`),
  },
  setup: {
    ownMoney: "रकम हर महीने की है, हर देश की अपनी मुद्रा में।",
    pay: (pay, from) => `एक उदाहरण: ${from} में टैक्स से पहले ${pay} का वेतन, जो पूरा खर्च हो जाता था। फिर वेतन में औसत बढ़ोतरी। अब कितना बचता है, यह सबसे नए आँकड़ों से, तारीख के साथ। रकम हर महीने की है, हर देश की अपनी मुद्रा में।`,
    rent: (rent, pay, from) => `हमारे उदाहरण में ${from} में हर देश की शुरुआत एक जैसी है: टैक्स से पहले ${pay} के वेतन में से ${rent} किराया। हिस्से सबसे नए आँकड़ों से निकाले गए हैं। रकम हर महीने की है, हर देश की अपनी मुद्रा में।`,
    buy: (years, share, from) => `हमारे उदाहरण में ${from} में हर देश की शुरुआत एक जैसी है: ${years} साल के वेतन जितनी कीमत का घर, और 30 साल का नया लोन, जिसकी किस्त वेतन का ${share} है। रकम हर महीने की है, हर देश की अपनी मुद्रा में।`,
    own: (pay, from, last) => `अपना वेतन लिखें। स्लेटी रंग के आँकड़े सिर्फ़ उदाहरण हैं: ${from} में हर महीने ${pay}, और सबसे नए सरकारी आँकड़े तक औसत बढ़ोतरी। उस आँकड़े की अवधि: ${last}।`,
  },
  job: {
    estimated: "अनुमान",
    fifteen: "15 साल वालों को काम न ढूँढने वालों में गिना गया है, क्योंकि सर्वे 16 साल की उम्र से ही काम के बारे में पूछता है।",
    tabs: { hunting: "काम की तलाश", openings: "खाली नौकरियाँ", yourCountry: "आपके देश में" },
    opening: (year, countries) => `क्या अपने पैरों पर खड़ा होना अब ${year} से ज़्यादा मुश्किल है? ${countries} देश, सरकारी आँकड़े।`,
    rates: {
      jobless_per_1000: { label: "काम की तलाश", more: "युवा काम की तलाश में हैं", line: "बिना नौकरी के थे और काम ढूँढ रहे थे" },
      jobless_per_1000_25_34: { label: "काम की तलाश", more: "25–34 साल के लोग काम की तलाश में हैं", line: "बिना नौकरी के थे और काम ढूँढ रहे थे" },
      long_jobless_per_1000: { label: "साल भर से तलाश", more: "युवा एक साल या उससे भी ज़्यादा समय से काम ढूँढ रहे हैं", line: "एक साल या उससे भी ज़्यादा समय से काम ढूँढ रहे थे" },
      neet_per_1000: { label: "न नौकरी, न पढ़ाई", more: "युवा न नौकरी में हैं, न पढ़ाई में", line: "न नौकरी में थे, न पढ़ाई या ट्रेनिंग में" },
    },
    rateHeading: (worse, total, more) => `${total} में से ${worse} देशों में 2019 के मुकाबले ज़्यादा ${more}`,
    rateLine: (p) => `${p.age} साल के हर ${p.per} लोगों में से कितने ${p.line}? सबसे नए आँकड़े तारीख के साथ, 2019 से तुलना।${p.students ? " पढ़ने वाले भी गिने गए हैं।" : ""}`,
    show: "दिखाएँ",
    showOption: (label, age) => `${label}, उम्र ${age}`,
    bar: (name, was, now, when) => `पट्टी, ${name}: 2019 में ${was}, ${when} ${now}`,
    why: {
      CHN: "संयुक्त राष्ट्र के श्रम संगठन का अनुमान, सर्वे नहीं",
      JPN: "सिर्फ़ सरकारी जॉब सेंटर में दर्ज लोग और नौकरियाँ गिनी जाती हैं।",
      FRA: "यूरोस्टैट के मुताबिक, यहाँ खाली नौकरी का मतलब कुछ अलग माना जाता है।",
    },
    whyNote: (name, why) => `${name}: ${why}`,
    surveyChanged: (names) => `बदलाव का कुछ हिस्सा सर्वे के नए तरीके की वजह से भी हो सकता है: ${names}`,
    surveyChangedHere: (inCountry) => `${inCountry} बदलाव का कुछ हिस्सा सर्वे के नए तरीके की वजह से भी हो सकता है।`,
    estimate: (total) => ({ mine: `आपका देश: अनुमान है, ${total} देशों की गिनती में शामिल नहीं`, group: `अनुमान, ${total} देशों की गिनती में शामिल नहीं` }),
    otherWay: (total) => ({ mine: `आपका देश: गिनने का तरीका अलग, ${total} देशों की गिनती में शामिल नहीं`, group: `अलग तरीके से गिने गए, ${total} देशों की गिनती में शामिल नहीं` }),
    aboutHunting: "इस चार्ट के बारे में: काम की तलाश",
    openingsHeading: (rose, total, all) => `तुलना वाले ${all ? `सभी ${total}` : `${total} में से ${rose}`} देशों में हर खाली नौकरी के लिए होड़ 2019 से ज़्यादा है`,
    /** Spain and Portugal: their official vacancy surveys list few open jobs, so many people per job. */
    fewVacancies: "सरकारी सर्वे में खाली पद कम दर्ज होते हैं",
    openingsLine: (_ten) => `हर खाली नौकरी पर सभी उम्र के कितने लोग काम ढूँढ रहे थे (खाली पद उम्र के हिसाब से जारी नहीं होते)। सबसे नए आँकड़े तारीख के साथ, 2019 से तुलना।`,
    aboutOpenings: "इस चार्ट के बारे में: खाली नौकरियाँ",

    newSurvey: (p) => `${p.country}, नया सर्वे: ${p.when} ${p.ages} साल के हर ${p.per} में से ${p.value} काम की तलाश में थे। इसकी तुलना 2019 से नहीं हो सकती।`,
    noCountHeading: (country) => `${country} के लिए हमारे पास ऐसी गिनती नहीं, जिससे तुलना हो सके`,
    noCountEstimate: (name) => `${name} में इस तरह गिनने वाला कोई सर्वे जारी नहीं होता। संयुक्त राष्ट्र के श्रम संगठन का अनुमान “काम की तलाश” में है।`,
    noCountOther: "दूसरे देश “काम की तलाश” में दिखाए गए हैं।",
    goHunting: "“काम की तलाश” देखें",
    aboutCountry: "इस चार्ट के बारे में: आपका देश",
    compareWith: "2019 की तुलना इससे",
    howMany: (inCountry, when) => `${inCountry} ${when} कितने युवा काम की तलाश में थे?`,
    asMany: (inCountry, when, ages) => `${inCountry} ${when} ${ages} साल के लगभग उतने ही लोग काम ढूँढ रहे थे, जितने 2019 में`,
    gap: (p) =>
      `${p.inCountry}${p.when === null ? "" : ` ${p.when}`} काम ढूँढने वाले ${p.ages} साल के लोग 2019 के मुकाबले ${p.gap} ${p.up ? "ज़्यादा" : "कम"} थे`,
    countryLine: (when) => `काम की शुरुआत (15–24) और शुरुआती करियर (25–34) की अलग-अलग गिनती: काम ढूँढ रहे लोग, ${when}, 2019 से तुलना।`,
    aged: (ages) => `उम्र ${ages}`,
    ofAged: (now, was, per, ages) => `${ages} साल के हर ${per} में ${now} · 2019 में ${was} था`,
    agedNoFigure: (ages) => `उम्र ${ages}: तुलना लायक आँकड़ा नहीं।`,
    bothAges: (ages) => `दोनों उम्र वर्ग, ${ages}`,
    indiaNote: "भारत के सर्वे में कुछ लोग छूट जाते हैं, इसलिए असली संख्या शायद ज़्यादा है",
    openElsewhere: (inCountry) => `${inCountry} खाली नौकरियाँ अलग तरीके से गिनी जाती हैं: “खाली नौकरियाँ” देखें`,
    openMissing: (inCountry) => `तुलना लायक आँकड़ा नहीं: ${inCountry} खाली नौकरियाँ`,
    aboutYoung: "इस चार्ट के बारे में: काम ढूँढते युवा",
    perOpenings: (now, was, _ten) => `हर खाली नौकरी पर ${now} लोग काम की तलाश में, 2019 में ${was}`,
    openingsCountryLine: (when) => `सभी उम्र के काम ढूँढ रहे लोग और खाली नौकरियाँ (उम्र के हिसाब से अलग नहीं), ${when}, 2019 से तुलना।`,
    everyone: "काम ढूँढते लोग, सभी उम्र",
    openJobs: "खाली नौकरियाँ",
    aboutPeopleJobs: "इस चार्ट के बारे में: लोग और खाली नौकरियाँ",
  },

  paid: {
    urbanOnly: "सिर्फ़ शहरी इलाके",
    provisional: "शुरुआती",
    provisionalNote: "वेतन का यह आँकड़ा शुरुआती है और बदल सकता है।",
    shownTo: (year) => `${year} तक दिखाया`,
    tabs: { pay: "वेतन", inflation: "कीमतें", renting: "किराया", buying: "घर की कीमत और कर्ज़", canIBuy: "क्या घर बस में है?", myPay: "अपना वेतन लिखें" },
    ours: { china: "सरकारी, विदेशी और शेयर वाली कंपनियाँ", young: "25–34 साल के कर्मचारी", younger: "22–29 साल के कर्मचारी", all: "सभी उम्र, पूरे समय की नौकरी" },
    short: { china: "सरकारी, विदेशी और शेयर वाली कंपनियाँ", young: "25–34 साल", younger: "22–29 साल", all: "सभी उम्र" },
    afterColon: (who) => `${who}`,
    otherYears: "दूसरे साल",
    amountsIn: (currency) => `रकम ${currency} में`,
    keptUpWithPrices: "वेतन महँगाई के बराबर बढ़ा",
    payAfterPrices: (up, size) => `महँगाई घटाकर वेतन ${moved(!up, size)}`,
    earns: "वेतन",
    points: (text, _one) => `${text} अंक`,
    pointsLong: (text, _one) => `${text}\u00a0अंक`,
    pointsNote: "अंक यानी प्रतिशत अंक: दो प्रतिशत के बीच का सीधा फ़र्क",
    otherSurvey: (who) => `दूसरा सर्वे (${who})`,
    shortYears: (text, _one) => `${text} साल`,
    bar: (name, who, result) => `पट्टी, ${name}${who ? `, ${who}` : ""}: ${result}`,
    nothingLeft: "कुछ नहीं बचा",
    justCovered: (pay) => `${pay} से खर्च बस पूरे होते थे`,
    hourlyIndex: "वेतन का आँकड़ा हर काम के घंटे के वेतन का सरकारी सूचकांक है, इसलिए उदाहरण में काम के घंटे 2019 जितने ही माने गए हैं।",
    left: (sum) => `${sum} बचे`,
    short_: (sum) => `${sum} कम पड़े`,
    group: {
      broke: (next, last) => `${next} में सर्वे बदला: ${last} तक दिखाया, गिनती में नहीं`,
      yourCountryBroke: (next, last) => `आपका देश: ${next} में सर्वे बदला, ${last} तक दिखाया, गिनती में नहीं`,
      priceOnly: "2019 की लोन ब्याज दर नहीं, इसलिए सिर्फ़ कीमत",
      noRate: "लोन ब्याज दर का खुला आँकड़ा नहीं, इसलिए सिर्फ़ कीमत",
      yourCountryPriceOnly: "आपका देश: 2019 की लोन ब्याज दर नहीं, इसलिए सिर्फ़ कीमत",
      yourCountryNoRate: "आपका देश: लोन ब्याज दर का खुला आँकड़ा नहीं, इसलिए सिर्फ़ कीमत",
      yourCountryPriceOnlyUrban: "आपका देश: 2019 की लोन ब्याज दर नहीं, इसलिए सिर्फ़ शहरों की कीमत",
      yourCountryNoRateUrban: "आपका देश: लोन ब्याज दर का खुला आँकड़ा नहीं, इसलिए सिर्फ़ शहरों की कीमत",
      secondSays: "वेतन की दूसरी गिनती: लगभग उतना ही",
      even: "लगभग बराबर, 1% के अंदर",
      same: "लगभग 2019 जितना",
      split: "वेतन के दो सरकारी आँकड़े अलग-अलग हैं",
      yourCountrySplit: "आपका देश: वेतन के दो सरकारी आँकड़े अलग-अलग हैं",
    },
    whoseNote: (young, younger) => `${young} में वेतन 25–34 साल वालों का है${younger && `, ${younger} में 22–29 साल वालों का`}, बाकी देशों में सभी उम्र का।`,
    pay: {
      heading: (p) =>
        `${p.apart ? "तुलना लायक " : ""}${p.total} देशों में से ${p.up} में वेतन खर्च से ज़्यादा बढ़ा, ${p.down} में पीछे रहा; ${p.unclear} में तस्वीर साफ़ नहीं`,
      up: "वेतन खर्च से आगे", down: "वेतन पीछे रहा",
      otherUp: "दूसरे देश: वेतन खर्च से आगे", otherDown: "दूसरे देश: वेतन पीछे रहा", otherSame: "दूसरे देश: लगभग बराबर, 1% के अंदर",
      urban: "सिर्फ़ शहरी इलाके, इसलिए गिनती में नहीं", yourCountryUrban: "आपका देश: सिर्फ़ शहरी इलाके, इसलिए गिनती में नहीं",
      left: "हर महीने कम पड़ता है", right: "हर महीने बचता है",
      costShort: "खर्च",
      footTitle: "वेतन और रोज़मर्रा का खर्च",
    },
    rent: {
      heading: (p) => {
        const of = `${p.apart ? "तुलना लायक " : ""}${p.total} देशों में से`;
        return p.downCount > p.upCount
          ? `${of} ${p.down} में किराया अब ${p.year} के मुकाबले वेतन का छोटा हिस्सा लेता है, ${p.up} में बड़ा`
          : `${of} ${p.up} में किराया अब ${p.year} के मुकाबले वेतन का बड़ा हिस्सा लेता है, ${p.down} में छोटा`;
      },
      up: "किराया वेतन का बड़ा हिस्सा लेता है", down: "किराया वेतन का छोटा हिस्सा लेता है",
      otherUp: "दूसरे देश: किराया वेतन का बड़ा हिस्सा लेता है", otherDown: "दूसरे देश: किराया वेतन का छोटा हिस्सा लेता है", otherSame: "दूसरे देश: लगभग 2019 जितना",
      urban: "किराया सिर्फ़ शहरी इलाकों का, इसलिए गिनती में नहीं", yourCountryUrban: "आपका देश: किराया सिर्फ़ शहरी इलाकों का, इसलिए गिनती में नहीं",
      costShort: "किराया",
      footTitle: "वेतन और किराया",
    },
    buy: {
      heading: (p) =>
        `${p.apart ? "तुलना लायक " : ""}${p.total} देशों में से ${p.up} में नया होम लोन ${p.year} के मुकाबले वेतन का बड़ा हिस्सा लेता है`,
      up: "नया होम लोन वेतन का बड़ा हिस्सा लेता है", down: "नया होम लोन वेतन का छोटा हिस्सा लेता है",
      otherUp: "दूसरे देश: नया होम लोन वेतन का बड़ा हिस्सा लेता है", otherDown: "दूसरे देश: नया होम लोन वेतन का छोटा हिस्सा लेता है", otherSame: "दूसरे देश: लगभग 2019 जितना",
      price: (years) => `कीमत: ${years} साल के वेतन जितनी`,
      priceWas: (years, year) => `${year} में ${years} था`,
      urban: "गिनती में नहीं: घर की कीमतें सिर्फ़ शहरों की हैं", yourCountryUrban: "आपका देश: गिनती में नहीं, घर की कीमतें सिर्फ़ शहरों की हैं",
      costShort: "लोन\u00a0किस्त",
      footTitle: "वेतन और घर की कीमत",
    },
    yearsOfPay: (text) => `${text} साल`,
    rentNote: "किराया सभी किरायेदारों का औसत है; नया किराया अक्सर ज़्यादा होता है",
    noRentFigure: (names) => `किराये का आँकड़ा नहीं: ${names}`,
    percentWords: (text) => `${text}%`,
  },

  inflation: {
    viewsLabel: "क्या दिखाएँ",
    views: { costs: "आपके खर्च पर असर", countries: "क्या-क्या गिना जाता है" },
    next: "महँगाई में क्या गिना जाता है",
    start: "शुरुआत",
    thatYear: " (उस साल)",
    up: (size) => `${size} बढ़त`,
    down: (size) => `${size} गिरावट`,
    bar: (when, cost, base, from) => `पट्टी: ${when} ${cost}, जबकि ${from} में ${base}`,
    costsHeading: (p) => `${p.inCountry} ${p.from} में जो सामान ${p.base} में आता था, ${p.when} वह ${p.cost} का हो गया`,
    countsHeading: (inCountry, rentUrbanOnly, homeStated) =>
      homeStated
        ? `${inCountry}, महँगाई के आँकड़े में ${rentUrbanOnly ? "सिर्फ़ शहरों का किराया" : "आपका किराया"} गिना जाता है, घर की कीमत नहीं`
        : `${inCountry}, महँगाई के आँकड़े में आपका किराया गिना जाता है; घर की कीमत के बारे में हमें कोई सरकारी जानकारी नहीं मिली`,
    costsLine: (base, from, homeStated) => `एक आम परिवार का सामान और बिल, जो ${from} में महीने के ${base} में आते थे, बाद के हर साल के दाम पर।${homeStated ? " इसमें घर खरीदना शामिल नहीं है।" : ""}`,
    countsLine: "आम परिवार जो खरीदता है, उसके दाम बढ़ना ही महँगाई है। अगर आप कुछ और खरीदते हैं, तो आपका खर्च अलग तरह से बढ़ेगा।",
    fromYear: "किस साल से",
    toYear: "किस साल तक",
    heads: { costs: "आपका खर्च", counted: "गिना जाता है?", means: "आपके लिए इसका मतलब" },
    counted: { yes: "हाँ", part: "कुछ हद तक", no: "नहीं", unknown: "बताया नहीं" },
    daily: { label: "खाना, बिजली-ईंधन, आना-जाना, बाहर घूमना", means: "एक आम परिवार के रोज़ के बिल और खरीदारी।" },
    questions: {
      rent: { label: "आपका किराया", yes: "किरायेदार औसतन जो देते हैं। नया किराया इससे ज़्यादा हो सकता है।", part: "सिर्फ़ शहरी इलाके। गाँवों का किराया इसमें नहीं है।", no: "" },
      own: { label: "अपने घर में रहना", yes: "उस किराये के रूप में गिना जाता है जो यह घर दिला सकता था, लोन की किस्त के रूप में नहीं।", part: "सिर्फ़ शहरी इलाके, उस किराये के रूप में जो घर दिला सकता था।", no: "अपने घर पर आपका खर्च इस आँकड़े को नहीं बदलता।" },
      health: { label: "स्वास्थ्य बीमा", yes: "", part: "", no: "" },
      loan: { label: "होम लोन का ब्याज", yes: "लोन की ब्याज दर बढ़े, तो यह आँकड़ा भी बढ़ता है।", part: "", no: "लोन की ब्याज दर बढ़े, तो भी इस आँकड़े में वह नहीं दिखती।" },
      buy: { label: "घर की कीमत", yes: "", part: "", no: "घरों की कीमतें तेज़ी से बढ़ें, तब भी यह आँकड़ा नहीं बदलता।" },
    },
    ownerCosts: "असली खर्च के हिसाब से गिना जाता है: लोन का ब्याज, टैक्स और मरम्मत।",
    ownAustria: "घर मालिकों के कुछ खर्च शामिल हैं। घर से मिल सकने वाला किराया शामिल नहीं है।",
    ownIreland: "होम लोन के ब्याज के ज़रिए गिना जाता है।",
    ownChina: "इसके लिए कुछ खर्च शामिल है। वह कैसे गिना जाता है, यह बताने वाला कोई पेज हमें नहीं मिला।",
    notStated: "हमें कोई सरकारी पेज नहीं मिला जो बताए कि यह गिना जाता है या नहीं।",
    everywhere: "इनकम टैक्स और बचत कहीं भी नहीं गिने जाते",
    alsoLeaves: (country, who) => `${country} में ${who} भी गिनती में शामिल नहीं हैं`,
    people: { "Rural areas": "गाँवों में रहने वाले लोग", "People who live alone": "अकेले रहने वाले लोग", "Housing in villages": "गाँवों के घर" },
    footCosts: "रोज़मर्रा का खर्च",
    footCounts: "महँगाई में क्या गिना जाता है",
  },

  myPay: {
    heading: "क्या आपका वेतन महँगाई के साथ बढ़ पाया?",
    compareTitle: "आपका वेतन और रोज़मर्रा का खर्च",
    compareScope: (pay, from) => `अपना वेतन लिखें · स्लेटी: हमारा उदाहरण, ${from} में ${pay} महीने से शुरू`,
    splitNote: "स्लेटी: वेतन की दो सरकारी गिनतियाँ अलग हैं",
    // `period` is a bare year or already ends in में.
    field: (period, currency) => `${period.endsWith("में") ? period : `${period} में`} महीने का वेतन, टैक्स से पहले\u00a0(${currency})`,
    fieldNow: (currency) => `अभी महीने का वेतन, टैक्स से पहले\u00a0(${currency})`,
    slide: (when) => `खिसकाकर बदलें: ${when} आपका वेतन`,
    compare: (period) => `${period.replace(/का साल$/, "के साल")} की तुलना किस साल\u00a0से`,
    wrong: (like) => `0 से बड़ी पूरी रकम लिखें, जैसे ${like}`,
    example: (text) => `उदाहरण: ${text}`,
    justAbout: (sum, spare) => `लगभग बराबर: हर महीने ${sum} ${spare ? "बचते हैं" : "कम पड़ते हैं"}`,
    exactly: "हाँ, ठीक बराबर",
    spare: (sum) => `हाँ, हर महीने ${sum} बचते हैं`,
    missing: (sum) => `नहीं, हर महीने ${sum} कम पड़ते हैं`,
    twoAnswers: (example) => `${example ? "उदाहरण: " : ""}वेतन के दो सरकारी आँकड़े, इसलिए दो जवाब`,
    inOtherYears: (bought) => `दूसरे सालों में ${bought}`,
    paidWho: (sum, cost, who) => `वेतन *${sum}*, खर्च *${cost}*: ${who}`,
    neededBoth: (then, from) => `खर्च यानी ${from} में महीने के ${then} में जो आता था, वही हर जवाब के समय के दाम पर।`,
    typeBoth: (year) => `${year} का अपना वेतन भी लिखें`,
    check: "चिह्नित रकम जाँचें",
    needed: (then, from, needed, when) => `${from} में महीने के ${then} में जो आता था, ${when} उसके लिए महीने में *${needed}* लगे।`,
    steepInflationEven: (pct) => `दाम ${pct} उछल गए: बराबरी पर रहने में भी असली बढ़त न के बराबर है — इससे कम बढ़ोतरी पीछे छूट जाती है।`,
    steepInflationBehind: (pct) => `दाम ${pct} उछल गए और यह वेतन पीछे रह गया।`,
    reached: (now) => `औसत बढ़ोतरी के साथ वेतन *${now}* तक पहुँचा।`,
    earned: (now) => `आपका वेतन *${now}* था।`,
    finding: (p) => {
      const { pay, second } = p;
      const [who] = payOf(p.whose);
      const start = `${p.inCountry} ${p.from} से`;
      // Two counts over two periods: each pay stands with its own living costs.
      if (pay && second?.costs) {
        return `${start} एक गिनती में वेतन ${moved(pay.down, pay.size)} और रोज़मर्रा का खर्च ${moved(p.costsDown, p.costs)}; दूसरी गिनती में वेतन ${moved(second.down, second.size)} और खर्च ${moved(second.costs.down, second.costs.size)}`;
      }
      let said = "";
      if (pay) {
        if (p.otherYears) said = ` और वेतन (${p.otherYears}) ${moved(pay.down, pay.size)}`;
        else if (!second) said = ` और ${who} ${pay.flat ? "नहीं बदला" : moved(pay.down, pay.size)}`;
        else if (second.equal) said = ` और वेतन ${moved(pay.down, pay.size)} (${p.apart ? "दोनों गिनतियों में, अलग-अलग तारीखों तक" : "दोनों सरकारी गिनतियों में"})`;
        else said = ` और वेतन ${pay.down === second.down ? `${pay.size} या ${moved(second.down, second.size)}` : `${moved(pay.down, pay.size)} या ${moved(second.down, second.size)}`} (दो सरकारी गिनतियाँ)`;
      }
      return `${start} रोज़मर्रा का खर्च ${moved(p.costsDown, p.costs)}${said}`;
    },
    since: (from) => `${from} से अब तक का बदलाव, प्रतिशत में।`,
    colours: (p) => {
      const [who, than] = payOf(p.whose);
      return [
        `काला: ${who}`,
        [...(p.more ? [`नारंगी: ${than} से ज़्यादा बढ़ा`] : []), ...(p.less ? [p.more ? "नीला: कम बढ़ा" : `नीला: ${than} से कम बढ़ा`] : [])].join(", "),
        p.split && p.same ? `स्लेटी: ${EITHER}` : p.split ? "स्लेटी: वेतन के दो सरकारी आँकड़े अलग-अलग" : p.same ? "स्लेटी: लगभग उतना ही" : "",
      ].filter(Boolean).join("। ");
    },
    bars: {
      afterPrices: "महँगाई घटाकर वेतन, सभी उम्र", allAges: "वेतन: सभी उम्र",
      pay: (who) => `वेतन: ${who}`,
      example: "उदाहरण का वेतन", average: "औसत वेतन", yours: "आपका वेतन",
      costs: "रोज़मर्रा का खर्च", rent: "सिर्फ़ किराया", rentUrban: "किराया, सिर्फ़ शहरी इलाके", homes: "घर की कीमतें", homesUrban: "घर की कीमतें, सिर्फ़ शहर",
      payment: "नए होम लोन की किस्त", paymentUrban: "लोन की किस्त, सिर्फ़ शहर",
    },
    costsThen: (change) => `तब के खर्च में ${change}`,
    noNewer: (year) => `${year} के बाद का आँकड़ा नहीं`,
    fell: (size) => `${size} गिरावट`,
    up: (size) => `${size} बढ़त`,
    bar: (label, change) => `पट्टी, ${label}: ${change}`,
    footAverage: (who) => `औसत वेतन: ${who}`,
    footYours: "आपका वेतन वही है जो आपने लिखा, टैक्स से पहले",
    footTitle: "मेरा वेतन",
  },

  buy: {
    heading: "क्या आप यह घर खरीद सकते हैं?",
    home: { eur_per_sqm: "75 m² का फ़्लैट", jpy_per_sqm: "60 m² का फ़्लैट", chf_per_sqm: "75 m² का फ़्लैट", inr_per_sqft_carpet: "600 वर्ग फ़ुट का फ़्लैट", usd_typical_home: "आम घर", gbp_first_home: "पहली खरीद का आम घर", eur_first_home: "आम पहला घर", eur_average_home: "औसत घर", own_typed: "घर", pln_per_sqm: "75 m² का फ़्लैट", cad_median_home: "आम घर", sek_typical_home: "आम फ़्लैट" },
    soldHome: "75 m² का घर",
    costsAbout: (home, city, price, period) => `${city} में ${oblique(home)} की कीमत लगभग ${price} है (${period})।`,
    aroundAbout: (home, city, price, period) => `${city} और आसपास ${oblique(home)} की कीमत लगभग ${price} है (${period})।`,
    appraisedSay: (home, city, price, period) => `मूल्यांकनकर्ताओं ने ${city} में ${oblique(home)} की कीमत लगभग ${price} आँकी (${period})।`,
    ownersSay: (city, price, period) => `${city} के आसपास के घर के मालिक एक आम घर की कीमत लगभग ${price} मानते हैं (${period})।`,
    lendersSay: (home, city, price, period) => `लोन देने वालों ने ${city} में ${oblique(home)} (दीवारों के अंदर का माप) की कीमत लगभग ${price} आँकी (${period})।`,
    homeOf: (price, city, size) => `${city} में ${price} का घर${size ? `, लगभग ${size}` : ""}।`,
    homeIn: (city) => `${city} में एक घर।`,
    greyBoth: (whose) => `हल्के रंग के आँकड़े सिर्फ़ उदाहरण हैं: ${whose}, और साल भर के हाथ में आने वाले वेतन जितनी बचत।`,
    greySavings: "हल्के रंग में लिखी बचत एक उदाहरण है: साल भर का हाथ में आने वाला वेतन।",
    greyPay: (whose) => `हल्के रंग में लिखा वेतन एक उदाहरण है: ${whose}।`,
    whoseCity: (p) => `${p.city} ${p.usa ? "के आसपास" : "में"} पूरे समय की नौकरी का वेतन, सभी उम्र (${p.year})`,
    whoseNation: (p) => `${p.where} पूरे समय की नौकरी का वेतन, ${p.from ? `उम्र ${p.from}–${p.to} साल` : `${p.to} साल तक की उम्र`} (${p.year})`,
    whoseNationAnyHours: (p) => `${p.where} औसत वेतन, उम्र ${p.from}–${p.to} साल, पार्ट-टाइम और साल के कुछ महीनों का काम भी गिना गया (${p.year})`,
    whoseNationAll: (p) => `${p.where} पूरे समय की नौकरी का औसत वेतन, सभी उम्र (${p.year})`,
    whoseIndia: (year) => `बड़े शहरों में नौकरीपेशा लोगों का औसत वेतन, सभी उम्र (${year})`,
    whoseAll: (p) => `${p.where} पूरे समय की नौकरी का औसत वेतन, सभी उम्र (${p.year})`,
    payStart: "उदाहरण का वेतन",
    startCity: (city, year) => `${city}, सभी उम्र, ${year}`,
    startYoung: (p) => `${p.nation}, उम्र ${p.ages}, ${p.year}`,
    shortNation: { GBR: "ब्रिटेन", USA: "अमेरिका" },
    noPriceYet: (city) => `${city} के घर की कोई सरकारी कीमत हमारे पास नहीं है, इसलिए खुद लिखें।`,
    pendingPrices: (_source, city) => `शहर की सरकारी कीमतें अभी मंज़ूर नहीं · ${city} की कीमत लिखें`,
    pendingDetail: (source) => `शहरों के सरकारी घर दाम (${source}) दिखाने के लिए लिखित अनुमति का इंतज़ार है।`,
    typeHere: "कीमत लिखें",
    typePrice: "घर की कीमत लिखें",
    typeRate: "अपने लोन की ब्याज दर लिखें",
    ownRate: "लोन की सालाना ब्याज दर",
    noRate: (country) => `${country} में नए होम लोन की कोई आधिकारिक औसत दर हम यहाँ नहीं दिखा सकते, इसलिए अपने बैंक की बताई दर लिखें।`,
    reach: (most, city) => `इस वेतन और बचत से आज ${city} में लगभग ${most} तक का घर लिया जा सकता है।`,
    reachNone: "अभी कोई घर बजट में नहीं आता: डाउन पेमेंट और फ़ीस बचत से ही देनी होती है।",
    clearPrice: "हटाएँ",
    noCity: (country, city) => `${country.object} के शहर दाम नहीं · ${city} दिखाया गया`,
    cityCoverage: (priced, total) => `${total} में से ${priced} देशों के शहर दाम`,
    seeHomePrices: (total) => `सभी ${total} देखें`,
    country: "देश",
    city: "शहर",
    field: {
      price: "घर की कीमत", pay: "महीने का वेतन, टैक्स से पहले", savings: "बचत", monthly: "हर महीने की बचत", rent: "आपका मासिक किराया",
      second: "दूसरे व्यक्ति का महीने का वेतन, टैक्स से पहले", debts: "दूसरे लोन की मासिक किस्त", net: "महीने का वेतन, टैक्स के बाद", running: "घर का हर महीने का खर्च",
    },
    isYear: (month) => `क्या यह सालाना रकम है? = ${month} प्रति माह`,
    payBasis: { label: "आपका वेतन", gross: "टैक्स से पहले", net: "टैक्स के बाद" },
    beforeTaxIs: (money) => `≈ ${money} महीना, टैक्स से पहले`,
    homeSize: {
      ownerHomes: (rooms, bedrooms, year) => `यहाँ जिन घरों में मालिक खुद रहते हैं, उनमें आम तौर पर ${rooms ? `${rooms} कमरे (रसोई समेत) और ` : ""}${bedrooms} बेडरूम होते हैं · ${year}`,
      certifiedHomes: (size, place, year, flats) => `${place} में ऊर्जा रेटिंग वाले सभी घर औसतन ${size} के हैं${flats ? ` (फ़्लैट: ${flats})` : ""}, सिर्फ़ पहली बार खरीदने वालों के नहीं · ${year}`,
      soldMean: (size, year) => `${year} में यहाँ बिके घर औसतन ${size} के थे; कीमत इसी आकार के घर की है`,
      soldMedian: (size, rooms, year) => `${year} में यहाँ बिके आधे फ़्लैट ${size} से छोटे थे${rooms ? `, आम तौर पर रसोई के अलावा ${rooms} कमरे` : ""}; कीमत ${size} की है`,
      ownerHomesEngland: (size, year) => `इंग्लैंड में जिन घरों में मालिक खुद रहते हैं, वे औसतन ${size} के हैं, सभी मालिक मिलाकर; पहली बार खरीदने वालों का अलग सरकारी आँकड़ा नहीं · ${year}`,
      allHomes: (size, place, year) => `${place} में एक आम घर ${size} का है, सभी घर गिनकर, सिर्फ़ बिके हुए नहीं · ${year}`,
      flats: (rooms, place, year) => `${place} में एक आम फ़्लैट में ${rooms} कमरे और रसोई होती है · ${year}`,
      noneExample: (size) => `हमें यहाँ बिके घरों का कोई सरकारी आकार नहीं मिला; हम उदाहरण के लिए ${size} लेते हैं`,
      none: "हमें यहाँ बिके घरों का कोई सरकारी आकार नहीं मिला",
    },
    writeLike: (like) => `पूरी रकम लिखें, जैसे ${like}`,
    rateLike: (like) => `30% से कम सालाना दर लिखें, जैसे ${like}`,
    more: "मासिक बचत, दूसरी आमदनी, दूसरे लोन या होम लोन बदलें",
    rate: "लोन की ब्याज दर",
    rateNow: (rate) => `लोन की ब्याज दर *${rate}* सालाना`,
    startFrom: "कहाँ से शुरू करें",
    average: (period) => `${period} का औसत`,
    mark: (label, rate) => `${label} ${rate}`,
    backTo: (label, rate) => `वापस लाएँ: ${label}, ${rate}`,
    loanYears: "लोन कितने साल में चुकाएँगे",
    yearsOption: (_n, text) => `${text} साल`,
    repayShare: "पहले साल में लोन का कितना हिस्सा चुकाएँगे",
    studentLoan: "स्टूडेंट लोन",
    noStudentLoan: "नहीं है",
    planOption: (name, rate, over) => `${name}: साल में ${over} से ऊपर के वेतन का ${rate}`,
    planNote: "यह आपके अपने वेतन से कटता है, दूसरे व्यक्ति के वेतन से नहीं।",
    checkFigure: "चिह्नित रकम जाँचें।",
    targetHome: (home, city) => `${city} में ${home.includes("आम") ? home : home.replace("फ़्लैट", "आम फ़्लैट")}`,
    ticketVerdict: { better: "पहुँच में", worse: "पहुँच से बाहर", same: "मुश्किल से" },
    customHome: (city) => `${city} में आपका चुना हुआ घर`,
    resetPrice: "आम कीमत",
    adjust: (label) => `${label} बदलें`,
    share: "टिकट शेयर करें",
    shared: "सेव हो गया",
    flipsBlue: (city, price) => `${city} में बात बनती है (${price})`,
    loanFitsCity: (city, price) => `${city} में लोन मिल सकता है (${price})`,
    trendSplit: {
      easierNational: (city) => `पूरे देश में 2019 से घर लेना आसान हुआ है, पर ${city} में अब भी बैंक के नियम पूरे नहीं होते।`,
      harderNational: (city) => `पूरे देश में 2019 से घर की कीमतें वेतन से तेज़ बढ़ीं, पर ${city} में अब भी बात बनती है।`,
    },
    loanLabel: { none: "लोन", gbp: "कितना लोन चाहिए", usd: "हर महीने लोन, टैक्स और बीमा", other: "लोन की मासिक किस्त" },
    noLoan: "लोन नहीं चाहिए",
    savingsCover: "आपकी बचत काफ़ी है",
    swissTest: (counted, limit) => `बैंक ऊँची ब्याज दर पर जाँचता है: ${counted} महीना; सीमा आम तौर पर ${limit} है`,
    canTest: (counted, limit) => `बैंक ऊँची ब्याज दर पर जाँचता है: ${counted} महीना; सीमा आम तौर पर ${limit} है`,
    stopAt: (limit) => `बैंक आम तौर पर ${limit} से ज़्यादा की मासिक किस्त मंज़ूर नहीं करते`,
    stopAtLoan: (limit) => `बैंक आम तौर पर ${limit} तक का लोन देते हैं`,
    cashNeeded: "जेब से कितना चाहिए",
    cashStill: "अभी और कितना चाहिए",
    youHave: (p) =>
      `${p.need ? `डाउन पेमेंट, टैक्स और फ़ीस के ${p.need} में से ` : ""}आपके पास ${p.savings} हैं${p.wait ? `; ${p.wait} और लगेंगे` : ""}`,
    shortMonth: "हर महीने कम पड़ता है",
    leftMonth: "गुज़ारे के लिए, हर महीने",
    costWords: { loan: "लोन", tax: "टैक्स", insurance: "बीमा", upkeep: "रखरखाव", debts: "दूसरे लोन" },
    afterCosts: (p) =>
      `${p.short ? `हाथ में आने वाले वेतन से ${p.list} का खर्च पूरा नहीं होता` : `${p.list} का खर्च निकालने के बाद`}${p.uk ? ", काउंसिल टैक्स अभी बाकी" : ", घर आपका होने पर"}`,
    afterStudentLoan: (plan) => `; वेतन से पहले ${plan} स्टूडेंट लोन कटता है`,
    stampIn: (costs, estimate) => `; इसमें राज्य की स्टांप ड्यूटी और रजिस्ट्रेशन के ${costs} शामिल हैं${estimate ? " (अनुमान)" : ""}`,
    lookAt: "क्या देखना है",
    views: { rent: "खरीदें या किराया?", time: "समय के साथ", near: "सस्ते शहर" },
    verdict: {
      tooBig: (p) => {
        const pay = p.example ? (p.salaried ? "नौकरीपेशा लोगों के औसत वेतन" : "औसत वेतन") : "इस वेतन";
        if (!p.short) return `नहीं। ${pay} के हिसाब से लोन बहुत बड़ा है।`;
        return `नहीं। ${pay} के हिसाब से लोन बहुत बड़ा है, और ${p.example ? "" : "आपके पास "}${p.short} नकद भी कम है।`;
      },
      noLoanNoUpkeep: (p) => `हाँ। लोन नहीं लेना पड़ेगा, पर ${p.example ? (p.salaried ? "नौकरीपेशा लोगों के औसत वेतन" : "औसत वेतन") : "इस वेतन"} से रखरखाव का खर्च नहीं निकलता।`,
      noLoan: (example) => (example ? "हाँ। साल भर की बचत से ही, बिना लोन के।" : "हाँ। आपकी बचत से ही, बिना लोन के।"),
      tooDear: (example) => `नहीं। महीने का खर्च ${example ? "हाथ में आने वाले औसत वेतन" : "आपके हाथ में आने वाले वेतन"} से ज़्यादा होगा।`,
      stretch: (p) => {
        const pay = p.salaried ? "नौकरीपेशा लोगों के औसत वेतन" : "औसत वेतन";
        if (p.example) return p.short ? `मुश्किल से। कम पड़ रहे ${p.short} बचा लें, तब भी ${pay} पर हाथ तंग रहेगा।` : `मुश्किल से। ${pay} और साल भर की बचत से हो सकता है, पर हाथ तंग रहेगा।`;
        return p.short ? `मुश्किल से। कम पड़ रहे ${p.short} बचा लें, तब भी हाथ तंग रहेगा।` : "मुश्किल से। हो सकता है, पर हाथ तंग रहेगा।";
      },
      notYet: (p) =>
        p.example ? `अभी नहीं। ${p.salaried ? "नौकरीपेशा का औसत वेतन" : "औसत वेतन"} काफ़ी है, पर ${p.short} नकद कम है।` : `अभी नहीं। आपके पास ${p.short} नकद कम है।`,
      yes: (p) => (p.example ? `हाँ। ${p.salaried ? "नौकरीपेशा लोगों के औसत वेतन" : "औसत वेतन"} और साल भर की बचत से हो जाएगा।` : "हाँ। इस वेतन और बचत से हो जाएगा।"),
    },
    typeRent: "खरीदने और किराये की तुलना के लिए किराया लिखें",
    averageRent: (own, rent) => `यह घर खरीदें तो महीने के ${own} लगेंगे; दो बेडरूम वाले घर का किराया ${rent} है`,
    /** The Dutch and Irish rent: a city's average, the same whatever the price. */
    cityAverageRent: (own, rent, city, renters) =>
      renters ? `यह घर खरीदें तो महीने के ${own} लगेंगे; ${city} में किराये पर रहने वाले परिवार बीच के आंकड़े के हिसाब से ${rent} महीना देते हैं` : `यह घर खरीदें तो महीने के ${own} लगेंगे; ${city} में नए किरायेनामे का औसत मासिक किराया ${rent} है`,
    sameRent: "हर महीने किराये पर भी उतना ही खर्च, जितना खरीदने पर",
    rentDiff: (diff, less) => `किराये पर रहना खरीदने से हर महीने ${diff} ${less ? "सस्ता" : "महँगा"} है`,
    rentLine: (p) => {
      const costs = p.usa ? `${p.loan ? "लोन, " : ""}टैक्स, बीमा और रखरखाव (बिल अलग)` : p.loan ? "लोन और रखरखाव" : "सिर्फ़ रखरखाव (लोन नहीं है)";
      const against = {
        yours: "आपका किराया",
        average: `दो बेडरूम वाले घर का औसत किराया (${p.period})`,
        asking_same_size: "उतने ही बड़े फ़्लैट के लिए माँगा जा रहा औसत किराया",
        three_bed_bills: "तीन बेडरूम वाले घर का बीच का किराया (बिल समेत), जो किरायेदार अभी देते हैं",
        three_rooms: "3 कमरों का किराया",
        renters_pay: "शहर में किराये पर रहने वाले परिवार जो देते हैं, आवास सहायता के बाद बीच का आंकड़ा",
        new_tenancies: "नए किरायानामों का औसत किराया",
        all_leases: `टैक्स रिटर्न पर पुराने और नए किराये के करारों का बीच का किराया (${p.period})`,
        new_leases: `नए किराये के करारों का प्रति m² बीच का किराया (${p.period})`,
        two_bed_cma: `शहरी इलाके में दो बेडरूम वाले अपार्टमेंट का औसत किराया (${p.period})`,
        net_stock: `सरकारी और सहकारी आवास सहित सभी किराये के घरों का औसत शुद्ध किराया (${p.period})`,
      }[p.against];
      return `${p.city} में महीने का खर्च, ${p.currency} में। एक तरफ़ ${costs}, दूसरी तरफ़ ${against}${p.scaled ? "। किराया आपकी कीमत के हिसाब से घटाया-बढ़ाया गया है" : ""}।`;
    },
    noRent: (city) => `${city} के किराये का कोई सरकारी आँकड़ा हमें नहीं मिला।`,
    noRentWhy: { SWE: "स्वीडन का सांख्यिकी कार्यालय किराया सिर्फ़ प्रति वर्ग मीटर बताता है, और उसके फ़्लैट के दामों में फ़्लैट का आकार नहीं होता, इसलिए जो किराया आप देंगे, वह लिखें।" },
    buyRow: "खरीद",
    rentRow: "किराया",
    buyKey: (loan) => (loan ? "खरीदने पर: लोन और घर का खर्च" : "खरीदने पर: घर का खर्च"),
    rentKey: "किराये पर: किराया",
    differentHomes: "पहला घर अक्सर दो बेडरूम वाले फ़्लैट से बड़ा होता है। लंबे समय में क्या सस्ता पड़ेगा, यह देखने के लिए ऐसे ही घर का किराया लिखें।",
    otherHomes: "यह किराया शहर के किरायेदार आम तौर पर देते हैं, ऐसे घर का किराया नहीं। लंबे समय में क्या सस्ता पड़ेगा, यह देखने के लिए ऐसे ही घर का किराया लिखें।",
    rateSaid: {
      yours: (rate) => `लोन की ब्याज दर: ${rate} सालाना, जो आपने खुद रखी है।`,
      usa: (rate, period) => `लोन की ब्याज दर: ${rate} सालाना। यह घर खरीदने के नए सामान्य लोन का अमेरिकी औसत है (${period}), जो हर अमेरिकी शहर पर लगाया गया है।`,
      gbr: (rate, period) => `लोन की ब्याज दर: ${rate} सालाना। यह इतने डाउन पेमेंट पर 5 साल के लिए तय दर वाले लोन का ब्रिटेन का औसत है (${period})।`,
      national: (rate, period) => `लोन की ब्याज दर: ${rate} सालाना, नए होम लोन का देश भर का औसत (${period})।`,
    },
    earnLabel: "किराये पर रहें, तो बचत कहाँ लगेगी",
    earnName: { fund: "शेयर फ़ंड", provident: "प्रोविडेंट फ़ंड (PF)", account: "बचत खाता" },
    earnSaid: (p) => `${p.name}: टैक्स से पहले ${p.rate} सालाना, ${p.from} (${p.period})।`,
    earnFromOwn: { fund: "नई सावधि जमा का औसत", account: "नई सावधि जमा का औसत" },
    earnFrom: {
      DEU: { fund: "वित्त मंत्रालय के फ़ंड वाले उदाहरण से", account: "नई फ़िक्स्ड डिपॉज़िट (FD) का औसत" },
      GBR: { fund: "वित्तीय नियामक का टैक्स-मुक्त खातों के लिए बीच का अनुमान", account: "एक साल के फ़िक्स्ड बॉन्ड का औसत" },
      USA: { fund: "अमेरिकी शेयरों पर 10 साल के लिए जानकारों का अनुमान", account: "12 महीने की FD का औसत" },
      CHE: { fund: "टैक्स दफ़्तर का फ़ंड यूनिट के लिए अनुमान", account: "दो साल की FD का औसत" },
      IND: { fund: "कर्मचारी प्रोविडेंट फ़ंड (EPF) की दर: पैसा ज़्यादातर बॉन्ड में लगता है, शेयरों में नहीं", account: "नई फ़िक्स्ड डिपॉज़िट (FD) का औसत" },
      ESP: { fund: "खर्च काटकर यूरोपीय शेयर फ़ंड का 10 साल का औसत", account: "नई फ़िक्स्ड डिपॉज़िट (FD) का औसत" },
      PRT: { fund: "खर्च काटकर यूरोपीय शेयर फ़ंड का 10 साल का औसत", account: "नई फ़िक्स्ड डिपॉज़िट (FD) का औसत" },
      CAN: { fund: "कनाडाई वित्तीय योजनाकारों का शेयरों के लिए लंबा अनुमान", account: "एक साल की गारंटीड जमा का औसत" },
      AUT: { fund: "खर्च काटकर यूरोपीय शेयर फ़ंड का 10 साल का औसत", account: "नई फ़िक्स्ड डिपॉज़िट (FD) का औसत" },
      POL: { fund: "खर्च काटकर यूरोपीय शेयर फ़ंड का 10 साल का औसत", account: "1 साल तक की नई फ़िक्स्ड डिपॉज़िट (FD) का औसत" },
      SWE: { fund: "दुनिया भर के शेयरों के लिए स्वीडन का पेंशन अनुमान मानक", account: "1 साल तक की नई फ़िक्स्ड डिपॉज़िट (FD) का औसत" },
    },
    wins: (p) => {
      const start = p.counting ? "खरीद की फ़ीस और बचत से होने वाली कमाई जोड़कर: अगर" : "अगर";
      const end = p.years === null ? `${p.horizon} साल बाद भी किराये पर रहकर बाकी पैसा बचाना ही फ़ायदे में रहेगा।` : `${p.years === 1 ? "एक साल" : `${p.yearsText} साल`} बाद घर खरीदना ज़्यादा फ़ायदे का हो जाएगा।`;
      return `${start} कीमतें और किराया हर साल ${p.rise} बढ़ें, तो ${end}`;
    },
    fromDayOne: "घर पहले दिन से आपका है",
    noLoanLine: "पूरी कीमत आपकी बचत से चुक जाती है, इसलिए कोई लोन नहीं रहता।",
    timeHeading: (p) => {
      const lead = p.sure ? "" : "अगर यह लोन मिले, तो ";
      if (p.share !== null) return `${lead}${p.fromStart ? "पहले दिन से" : "15 साल बाद"} घर का ${p.share} हिस्सा आपका; बाकी पर लोन चलता रह सकता है`;
      return `${lead}${p.yearsText} साल बाद पूरा घर आपका`;
    },
    timeLine: (rate) => `घर की कीमत में हर साल आपका हिस्सा, अगर कीमत और लोन की ${rate} ब्याज दर वही रहे।`,
    riseIf: (p) =>
      `${p.years ? `अगर ${p.yearsText} साल बाद ब्याज दर ${p.rate} हो जाए` : `अगर ब्याज दर ${p.rate} हो जाए`}, तो लोन की किस्त *${p.payment} महीना, यानी ${p.more} ज़्यादा* होगी। शुरुआत की किस्त ${p.first} है।`,
    riseLeft: (sum) => `आज के वेतन पर, गुज़ारे के लिए ${sum} बचेंगे।`,
    riseShort: (sum) => `आज के वेतन पर, हर महीने ${sum} कम पड़ेंगे।`,
    riseNothing: (p) =>
      p.usa ? "आगे ब्याज दर बढ़े, तो भी आप पर असर नहीं: यहाँ के आम लोन में पूरे 30 साल दर वही रहती है।" : `ब्याज दर ${p.rate} हो जाए, तो भी आप पर असर नहीं: दर बदलने से पहले ही यह लोन चुक जाता है।`,
    yearReadout: (year, share, owed) => `साल ${year}: *${share} आपका*, ${owed} बाकी`,
    shareChart: (today, last, span) => `घर में आपका हिस्सा, साल दर साल: आज ${today}, ${span} साल बाद ${last}`,
    stillOwed: "बाकी लोन",
    yours: "आपका",
    today: "आज",
    spanYears: (text) => `${text} साल`,
    yearsAfter: "खरीदने के बाद के साल",
    yearValue: (year, share) => `${year} साल: ${share} आपका`,
    noCheaper: "हमारी सूची का कोई सस्ता शहर इस वेतन में नहीं आता",
    cheaperStill: (city) => `${city} और भी सस्ता है, वहाँ भी जवाब “हाँ” होगा`,
    averageCould: (city) => `औसत वेतन और साल भर की बचत से आज ${city} में घर लिया जा सकता है`,
    youCould: (city) => `आप आज ${city} में घर खरीद सकते हैं`,
    payCovers: (p) => `${p.here} में लोन ${p.example ? "औसत वेतन" : "आपके वेतन"} से निकल जाता है; ${p.there} और सस्ता है`,
    nearest: (p) => `सबसे पास का शहर ${p.city} है, जहाँ डाउन पेमेंट जुड़ने पर ${p.example ? "औसत वेतन" : "आपके वेतन"} से लोन मिल सकता है`,
    checkedYours: (cities, n) => `आपके जैसे घर की कीमत हमने ${n === 1 ? "एक और शहर" : `${cities} और शहरों`} में देखी।`,
    checked: (home, cities, n) => `हमने ${n === 1 ? "एक और शहर" : `${cities} और शहरों`} में ${oblique(home)} की कीमत देखी।`,
    ticket: { pay: "उदाहरण का वेतन", savings: "उदाहरण की बचत", yearSaved: "साल भर का हाथ में आने वाला वेतन" },
    nearYours: (p) =>
      `आपकी कीमत, और वैसा ही घर दूसरी जगह कितने का होगा। यह हर शहर की आम कीमत के हिसाब से निकाला गया है${p.dated ? " (साल साथ में लिखा है)" : ""}, ${p.currency} में। दूरी ${p.city} से सीधी रेखा में है।`,
    nearTypical: (p) => {
      const home = oblique(p.home);
      const what = p.by === "owners" ? "घर के मालिकों के हिसाब से आम घर की कीमत (शहर और उसके उपनगर)" : p.by === "lenders" ? `लोन देने वालों की आँकी हुई ${home} की कीमत` : p.by === "appraised" ? `${home} का मूल्यांकन किया गया मूल्य` : `${home} की ${p.whole || /^(आम|औसत)/.test(home) ? "" : "आम "}कीमत`;
      return `${what}, ${p.currency} में${p.dated ? ", साल साथ में लिखा है" : ""}। दूरी ${p.city} से सीधी रेखा में है।`;
    },
    footNote: "बैंक की सीमा, हाथ में आने वाला वेतन और रखरखाव अनुमान हैं, लोन का वादा नहीं",
    footTitle: "यह हिसाब कैसे लगा",

    loanTitle: "लोन",
    testTitle: "बैंक लोन कैसे जाँचता है",
    test: {
      DEU: () => "लोन की किस्त में ब्याज और लोन का चुकाया जाने वाला हिस्सा, दोनों होते हैं।",
      GBR: () => "ब्रिटेन के बैंक देखते हैं कि लोन आपके सालाना वेतन से कितने गुना है। वेतन के 4.5 गुना से ऊपर का लोन बड़ा माना जाता है; कुछ बैंक इसे भी देते हैं।",
      USA: (city) => `30 साल के लोन की किस्त, साथ में ${city} का प्रॉपर्टी टैक्स और बीमा। बैंक रखरखाव नहीं गिनता।`,
      CHE: (_, rate) => `स्विस बैंक आज की दर से जाँच नहीं करते। वे ${rate} ब्याज (या आपकी दर ज़्यादा हो तो वह), रखरखाव और लोन का कुछ हिस्सा चुकाना जोड़ते हैं।`,
      IND: () => "लोन की किस्त।",
      ESP: () => "केंद्रीय बैंक की सावधानी वाली सलाह के अनुसार, हाथ में आने वाले वेतन के सामने लोन की किस्त।",
      PRT: () => "केंद्रीय बैंक की 2026 की सीमा के अनुसार, हाथ में आने वाले वेतन के सामने लोन की किस्त।",
      CAN: (_, rate, n) => `कनाडाई बैंक आपकी दर से ${n.points} प्रतिशत अंक ऊपर, या कम से कम ${rate} पर किस्त की जाँच करते हैं।`,
      AUT: () => "नियामक के 2025 के मानक के अनुसार, हाथ में आने वाले वेतन के सामने लोन की किस्त।",
      POL: (_, __, n) => `नियामक की सलाह के अनुसार, अधिकतम ${n.years} साल पर परखी गई हाथ में आने वाले वेतन के सामने लोन की किस्त।`,
      SWE: (_, __, n) => `ब्याज और हर साल लोन का ${n.repay} मूलधन वापस चुकाना, बड़े लोन के लिए क़ानूनी न्यूनतम।`,
      IRL: () => "आयरलैंड के बैंक लोन की रकम को टैक्स से पहले की सालाना कमाई से मिलाते हैं: पहली बार खरीदने वाले आम तौर पर उसकी 4 गुना तक रकम उधार ले सकते हैं।",
      own: () => "लोन की किस्त, हर महीने बराबर किस्तों में चुकाई गई।",
    },
    timesLimit: (times, afterDebts, limit) => `आम सीमा आपके सालाना वेतन का ${times} गुना है${afterDebts ? " (दूसरे लोन घटाकर)" : ""}: ${limit}।`,
    beforeTax: "टैक्स से पहले के वेतन",
    takeHome: "हाथ में आने वाले वेतन",
    comfortable: (share, most, pay) => `${pay} का ${share} तक आराम से चल जाता है, ${most} तक मुश्किल से।`,
    mostStop: (share, pay) => `ज़्यादातर बैंक ${pay} के ${share} से ज़्यादा की किस्त मंज़ूर नहीं करते।`,
    allDebtsMost: (share) => `बाकी सभी लोन मिलाकर, ज़्यादा से ज़्यादा ${share}।`,
    limitAll: (p) => `आपकी सीमा ${p.limit} महीना है: सभी लोन के लिए ${p.pay} का ${p.share}, उसमें से दूसरे लोन के ${p.debts} घटाकर।`,
    limitShare: (p) => `आपकी सीमा ${p.limit} महीना है: ${p.pay} का ${p.share}${p.lessDebts ? ", दूसरे लोन घटाकर" : ""}।`,
    debtsOff: (debts, first) => `आपके दूसरे लोन के ${debts} महीना ${first ? "पहले ही वेतन से घटा दिए जाते हैं" : "सीमा का कुछ हिस्सा ले लेते हैं"}।`,
    nothingToLive: "लोन सीमा के अंदर है, पर गुज़ारे के लिए कुछ नहीं बचेगा।",
    needsPay: (p) =>
      `${p.comfortable ? "यह घर आराम से लेने" : "यह घर लेने"} के लिए ${p.own ? "आपका अपना वेतन" : "वेतन"} महीने में लगभग *${p.need}* (टैक्स से पहले) होना चाहिए${p.second ? `, और साथ में ${p.second} का दूसरा वेतन` : ""}।`,
    loanAt: (p) => `लोन: ${p.loan}, ब्याज दर ${p.rate}${p.years ? `, ${p.years} साल के लिए` : ""}।${p.yours ? " दर आपकी रखी हुई है।" : ""}`,
    cashTitle: "नकद रकम",
    cashFromSavings: (loan) => (loan ? "डाउन पेमेंट और खरीद के खर्च के लिए बैंक शायद ही लोन देते हैं, इसलिए ये दोनों आपकी बचत से जाते हैं।" : "कीमत और फ़ीस आपकी बचत से दी जाती है।"),
    priceAndFees: (costs) => `कीमत, और साथ में ${costs} टैक्स और फ़ीस।`,
    depositAndFees: (deposit, costs) => `${deposit} डाउन पेमेंट, और साथ में ${costs} टैक्स और फ़ीस।`,
    allSavings: "हमने आपकी पूरी बचत लगा दी है, ताकि लोन कम लेना पड़े। मरम्मत और मुसीबत के समय के लिए कुछ पैसा बचाकर रखें।",
    waitFor: (p) =>
      `${p.example ? "उदाहरण के लिए, " : ""}हर महीने ${p.monthly} बचाएँ और कीमत वही रहे, तो *${p.wait}* में रकम जुड़ जाएगी।${p.stillBig ? " लोन तब भी बहुत बड़ा रहेगा।" : ""}`,
    saySaving: "कितना समय लगेगा, यह जानने के लिए अपनी मासिक बचत लिखें।",
    walesDeposit: "वेल्स में पहली बार घर खरीदने वालों को टैक्स में छूट नहीं मिलती। ऊँची ब्याज दर पर 5% डाउन पेमेंट से भी काम हो सकता है।",
    ukDeposit: "टैक्स पहली बार घर खरीदने वाले के हिसाब से है। ऊँची ब्याज दर पर 5% डाउन पेमेंट से भी काम हो सकता है।",
    usDeposit: "इससे छोटा डाउन पेमेंट भी हो सकता है, पर उसका अलग खर्च लगता है।",
    swissCash: (sum) => `इसमें से कम से कम ${sum} आपकी नौकरी वाली पेंशन के बाहर से आने चाहिए।`,
    liveTitle: "गुज़ारे के लिए क्या बचता है",
    liveBands: (period) => `जो ${period} के टैक्स स्लैब से निकाला गया है`,
    liveOecd: (period) => `जिसका अनुमान ${period} के टैक्स नियमों से लगाया गया है`,
    liveBut: { IND: ", PF की कटौती से पहले", CHE: ", नौकरी वाली पेंशन की कटौती से पहले", GBR: ", पेंशन की कटौती से पहले। स्कॉटलैंड के शहरों में वहाँ का इनकम टैक्स लगा है", USA: ", स्वास्थ्य बीमा से पहले। शहर वाले राज्य और शहर के इनकम टैक्स शामिल हैं", DEU: "", ESP: "। क्षेत्रीय टैक्स दरें लागू हैं; बिलबाओ में बिज़काया का टैक्स स्लैब लिया गया है", PRT: "। सामान्य वयस्क दर लागू है; युवाओं की छूट और रसीद क्रेडिट बाहर हैं", CAN: "। संघीय व प्रांतीय टैक्स और सामाजिक कटौतियाँ शामिल हैं", AUT: "। वियना का आवास योगदान शामिल है", POL: "। सामान्य वयस्क दर (26 साल से ऊपर); 26 से कम उम्र वालों की टैक्स छूट बाहर है", SWE: "। औसत नगरपालिका और क्षेत्रीय टैक्स दर लागू है" },
    liveOn: (how, but) => `खाना, हीटिंग, आना-जाना और बाकी सब इसी में से। हाथ में आने वाला वेतन बिना बच्चों वाले अकेले व्यक्ति का है, ${how}${but}।`,
    secondTaxed: "दूसरे वेतन पर टैक्स अलग से लगता है।",
    costIs: (usa) => `घर के खर्च में ${usa ? "प्रॉपर्टी टैक्स, बीमा और रखरखाव" : "सिर्फ़ रखरखाव (साल में कीमत का 1%)"} गिना है। आप खुद रकम न लिखें, तो यह अनुमान है।`,
    withDeposit: "यह हिसाब पूरा डाउन पेमेंट जुड़ जाने के बाद का है।",
    addsTitle: "पूरा हिसाब",
    sum: {
      price: "घर की कीमत", fees: "+ टैक्स और फ़ीस", savings: "− आपकी बचत", toSave: "− अभी बचाना बाकी", loan: "= लोन", left: "= बची बचत, लोन नहीं",
      takeHome: "हर महीने हाथ में आने वाला वेतन", payment: "− लोन की किस्त", costsUsa: "− प्रॉपर्टी टैक्स, बीमा, रखरखाव", upkeep: "− घर का रखरखाव", debts: "− दूसरे लोन",
      leftUk: "= बचा, काउंसिल टैक्स से पहले", leftMonth: "= हर महीने बचा",
    },
    mostTitle: "आप ज़्यादा से ज़्यादा कितना दे सकते हैं",
    mostNoPay: (most, city) => `बिना वेतन के कोई बैंक लोन नहीं देता। सिर्फ़ बचत से ${city} में लगभग *${most}* तक का घर आ सकता है।`,
    mostStretch: (most, stretch, city) => `आज ${city} में लगभग *${most}* तक का घर आराम से और लगभग *${stretch}* तक का मुश्किल से लिया जा सकता है।`,
    mostLimited: (most, city, byPay) => `आज ${city} में आप ज़्यादा से ज़्यादा लगभग *${most}* दे सकते हैं। यह सीमा आपके ${byPay ? "वेतन" : "पास की बचत"} से तय हुई है।`,
    saveFirst: "पहले डाउन पेमेंट के लिए बचत करें।",
    mustCover: "पूरी कीमत, टैक्स और फ़ीस आपकी बचत से ही देनी होगी।",
    covers: (cash, pay) => `आपकी बचत से ${cash} तक के घर का डाउन पेमेंट और फ़ीस निकल जाती है। आपका वेतन ${pay} तक के घर का लोन उठा सकता है, बशर्ते उसका डाउन पेमेंट जुड़ जाए। आज इन दोनों में से छोटी रकम ही लागू है।`,
    guide: "यह सिर्फ़ अंदाज़ा देने के लिए है, लोन का प्रस्ताव नहीं। हर बैंक अपना फ़ैसला खुद करता है।",
    rateTitle: "लोन की ब्याज दर",
    rateAverage: (from) => `बकाया रकम पर बैंक हर साल जो लेता है। औसत का आधार: ${from}।`,
    rateFrom: {
      IND: (period) => `${period}, कमर्शियल बैंकों के नए होम लोन`,
      GBR: (period) => `${period}, 5 साल के लिए तय दर वाले लोन। डाउन पेमेंट कम हो तो दर ज़्यादा होती है, इसलिए जब तक आप खुद न बदलें, यह आपकी बचत के साथ बदलती है`,
      other: (period, product) => `${period}, ${product}`,
    },
    rateGermany: "डाउन पेमेंट बड़ा हो तो दर अक्सर कम हो जाती है। पर यहाँ स्लाइडर आपकी बचत के साथ अपने-आप नहीं चलता: इसे खुद रखें। कम दर पर यहाँ लोन चुकने में ज़्यादा समय लगता है, क्योंकि आप हर साल उसका 2% और ब्याज में बची रकम ही चुकाते हैं।",
    depositRate: (deposit, rate) => `${deposit} डाउन पेमेंट: ${rate}`,
    rateUsa: "यह औसत घर खरीदने के नए सामान्य लोन (बिना सरकारी बीमा वाले) का है। यह हर तिमाही छपता है, इसलिए कुछ महीने पुराना है। आपकी दर अलग हो सकती है।",
    rateSwiss: (test) => `बैंक आपको लगभग ${test} की दर पर परखते हैं। इससे नीचे स्लाइडर खिसकाने पर आपका खर्च बदलता है, बैंक का जवाब नहीं। यह औसत बैंकों की घोषित दरों का है; आपकी तय दर इससे कम हो सकती है।`,
    rateIndia: "भारत में ज़्यादातर होम लोन की दर बदलती रहती है, यानी घर खरीदने के बाद भी बदल सकती है। आपका बैंक इस औसत से कम या ज़्यादा दर बता सकता है। इस औसत में हाउसिंग फ़ाइनेंस कंपनियाँ शामिल नहीं हैं।",
    rateNote: {
      BRA: "ब्राज़ील के औसत में महंगाई या संदर्भ दर का वह समायोजन शामिल नहीं है जो ज़्यादातर लोन बकाया रकम में जोड़ते हैं, इसलिए असली लागत ज़्यादा है।",
      CHN: "चीन का आंकड़ा हर तिमाही के आख़िरी महीने में नए निजी होम लोन का औसत है।",
    },
    scoreTitle: (germany) => (germany ? "क्या मेरा क्रेडिट स्कोर (SCHUFA) मायने रखता है?" : "क्या क्रेडिट स्कोर मायने रखता है?"),
    schufa: "लोन देने से पहले बैंक इसे देख सकते हैं। SCHUFA का स्कोर 100 से 999 तक होता है:",
    schufaBands: {
      top: { label: "776 या ज़्यादा", means: "बहुत बढ़िया: लोन मिलने की सबसे अच्छी उम्मीद।" },
      good: { label: "709 से 775", means: "अच्छा: लोन मिलने की अच्छी उम्मीद।" },
      fair: { label: "642 से 708", means: "ठीक-ठाक: लोन की उम्मीद फिर भी अच्छी।" },
      low: { label: "642 से कम", means: "कामचलाऊ: लोन मिलना मुश्किल हो सकता है।" },
      debts: { label: "रिकॉर्ड में बकाया कर्ज़", means: "कर्ज़ निपटने तक कोई स्कोर नहीं।" },
    },
    schufaBand: (label, means) => `${label}: ${means}`,
    swissScore: "नहीं। स्विस बैंक घर खरीदने वालों के लिए कोई स्कोर नहीं देखते। वे कर्ज़ वसूली रजिस्टर का छह महीने से कम पुराना ब्योरा माँगते हैं। उसमें कोई बकाया कर्ज़ हो, तो लोन मिलना मुश्किल है।",
    scoreOther: "अक्सर हाँ: बैंक आपका स्कोर देखते हैं और कम स्कोर पर ज़्यादा ब्याज ले सकते हैं। किस स्कोर पर कितनी दर होगी, इसका कोई सरकारी आँकड़ा हमारे पास नहीं है, इसलिए हम कुछ नहीं दिखाते।",
    cheaperTitle: "सस्ते शहर",
    cheaperText: (city) => `आप कोई कीमत लिखें, तो हर दूसरे शहर में वह उस शहर की आम कीमत और ${city} की आम कीमत के फ़र्क के हिसाब से बदलकर दिखती है। यह वैसे ही घर का अनुमान है, बिक रहे किसी घर की कीमत नहीं।`,
    rentOrBuyTitle: "किराया या खरीद",
    rentOrBuy: "मान लीजिए दो लोगों के पास बराबर नकद है और दोनों हर महीने बराबर खर्च करते हैं। एक घर खरीदता है। दूसरा किराये पर रहता है और बाकी पैसा बचाता है। हम देखते हैं कि किस साल से घर बेचने के बाद भी खरीदने वाले के पास ज़्यादा पैसा होता है।",
    assume: (rise, earn, sell) => `हमने माना है कि कीमतें और किराया हर साल ${rise} बढ़ते हैं, बचत पर ${earn} कमाई होती है और घर बेचने में ${sell} खर्च होता है। ये अनुमान हैं।`,
    flat: (years, text) => `अगर घर की कीमतें बिल्कुल न बढ़ें: ${years === null ? "किरायेदार ही आगे रहेगा" : `${text} साल बाद खरीदने वाला आगे होगा`}।`,
    cityRent: {
      NLD: "शहर का किराया: किराये पर रहने वाले परिवार हर महीने जो देते हैं, आवास सहायता के बाद बीच का आंकड़ा। ज़्यादातर सरकारी सामाजिक घरों में रहते हैं; नया निजी किराया आम तौर पर ज़्यादा होता है।",
      FRA: "शहर का किराया: किराये पर दिए जा रहे फ़्लैटों का प्रति m² किराया, शुल्क सहित (किराया नक्शा 2025)।",
      IRL: "शहर का किराया: Residential Tenancies Board में दर्ज नए किरायानामों का औसत मासिक किराया।",
      DEU: "शहर का किराया: किराये के लिए खाली घरों का प्रति m² औसत माँगा गया किराया, हीटिंग और दूसरे बिल छोड़कर।",
      GBR: "शहर का किराया: दो बेडरूम वाले घर का औसत किराया। आम तौर पर पहला घर इससे बड़ा होता है।",
      USA: "शहर का किराया: तीन बेडरूम वाले घर का बीच का किराया (बिल समेत), जो किरायेदार अभी देते हैं।",
      CHE: "शहर का किराया: हाल में आए किरायेदारों का आम किराया।",
      ESP: "शहर का किराया: टैक्स रिटर्न पर घोषित पुराने और नए फ़्लैट करारों का बीच का किराया (सिर्फ़ नए करार नहीं, सभी एक साथ)।",
      PRT: "शहर का किराया: पिछले 12 महीनों के नए किराये के करारों का प्रति m² बीच का किराया।",
      CAN: "शहर का किराया: शहरी इलाके में दो बेडरूम वाले अपार्टमेंट का औसत किराया (ओटावा में गैटिन्यू शामिल है)।",
      AUT: "शहर का किराया: वियना के सभी किराये के घरों का प्रति m² औसत शुद्ध किराया, सरकारी और सहकारी आवास सहित (खर्च छोड़कर)। ग्राज़ और लिंज़ के अलग सरकारी किराये उपलब्ध नहीं हैं। आज खुले बाज़ार में किराये पर लेने वाले आमतौर पर ज़्यादा देते हैं।",
    },
    sourcesTitle: "हर आँकड़ा, उसका स्रोत और तारीख",
    row: {
      price: (city) => `${city} में घर की कीमत`,
      rent: (city) => `${city} में किराया`,
      size: (city) => `${city} में कीमत के पीछे के घर का आकार`,
      rooms: (n) => `${n} कमरे`,
      bedrooms: (n) => `${n} बेडरूम`,
      flats: (size) => `फ़्लैट ${size}`,
      rate: "लोन की ब्याज दर",
      lendersValue: (city) => `${city} में लोन देने वालों की आँकी कीमत, दीवारों के अंदर के माप पर`,
      ownersValue: (city) => `${city} और आसपास घर की कीमत, मालिकों के अनुमान से`,
      appraisedValue: (city) => `${city} में घर का मूल्यांकन किया गया मूल्य`,
      pay: (who) => `आम वेतन: ${who}`,
      cityPay: (city) => `${city} में पूरे समय की नौकरी का बीच का वेतन, सभी उम्र`,
      studentLoan: (plan) => `${plan} स्टूडेंट लोन की वापसी`,
      above: (rate, over) => `${over} से ऊपर के वेतन का ${rate}`,
      stamp_duty: "राज्य की स्टांप ड्यूटी",
      registration: "राज्य की रजिस्ट्रेशन फ़ीस",
      byPrice: (rates) => `${rates}, कीमत के हिसाब से`,
      earns: (name) => `${name}, सालाना कमाई`,
      takeHome: "हाथ में आने वाला वेतन",
      fromBands: "टैक्स स्लैब से",
      between: "टैक्स नियमों से निकाले गए दो वेतन स्तरों के बीच का हिसाब",
      buyerTax: "घर खरीद पर टैक्स, पहली बार खरीदने वाला",
      buyerTaxWales: "घर खरीद पर टैक्स (वेल्स में पहली बार खरीदने वालों को छूट नहीं)",
      propertyTax: (city) => `${city} में प्रॉपर्टी टैक्स`,
      ofValue: (share) => `हर साल घर की कीमत का ${share}`,
      insurance: (city) => `${city} में घर का बीमा`,
      buyTax: (city) => `${city} में घर खरीद पर टैक्स`,
      perSquareMetre: (price) => `${price} प्रति m²`,
      perSquareFoot: (price) => `${price} प्रति वर्ग फ़ुट`,
      threeRooms: (rent) => `3 कमरों के ${rent} महीना`,
      aMonth: (sum) => `${sum} महीना`,
      aYear: (sum) => `${sum} सालाना`,
      none: "कुछ नहीं",
      times: (n) => `${n} गुना`,
    },
    rulesFor: { PRT: { buying_fees: "रजिस्ट्री और ज़मीन के रिकॉर्ड में दर्ज करने की फ़ीस" }, SWE: { buying_fees: "हाउसिंग सोसाइटी की ट्रांसफ़र और गिरवी फ़ीस" }, CAN: { buying_fees: "वकील, टाइटल बीमा और सौदा पूरा करने का खर्च" } },
    rules: {
      buying_cost_share: "खरीदते समय टैक्स और फ़ीस, कीमत का हिस्सा", starter_price_limit: "35 साल से कम उम्र के खरीदार पहले घर पर इस कीमत तक ट्रांसफ़र टैक्स नहीं देते",
      max_payment_share_net: "हाथ में आने वाले वेतन से लोन पर अधिकतम खर्च", max_payment_share_gross: "टैक्स से पहले के वेतन से घर पर अधिकतम खर्च",
      max_debt_share_gross: "टैक्स से पहले के वेतन से घर और सभी लोन पर अधिकतम खर्च", max_loan_income_multiple: "सबसे बड़ा लोन, टैक्स से पहले के कितने साल के वेतन जितना",
      deposit_share: "डाउन पेमेंट, कीमत का हिस्सा", loan_years: "लोन की अवधि", fix_years: "कितने साल ब्याज दर वही रहती है", initial_repayment_share: "पहले साल में चुकाया जाने वाला लोन का हिस्सा",
      test_rate: "बैंक किस दर पर परखता है", upkeep_share: "साल का रखरखाव, कीमत का हिस्सा", buying_fees: "कानूनी काम (सर्वे या बैंक की फ़ीस नहीं)", notary_registry_share: "नोटरी और ज़मीन रजिस्ट्री, कीमत का हिस्सा",
      agent_share: "एजेंट, कीमत का हिस्सा", closing_cost_share: "खरीदते समय की फ़ीस, कीमत का हिस्सा", stamp_duty_registration_share: "स्टांप ड्यूटी और रजिस्ट्रेशन, कीमत का हिस्सा",
      max_loan_share_upto_30l: "₹30 लाख तक का सबसे बड़ा लोन, कीमत का हिस्सा", max_loan_share_30l_75l: "₹30 से 75 लाख का सबसे बड़ा लोन, कीमत का हिस्सा", max_loan_share_over_75l: "₹75 लाख से ऊपर का सबसे बड़ा लोन, कीमत का हिस्सा",
      price_rent_growth: "कीमत और किराये में सालाना बढ़त", savings_return: "बचत पर सालाना कमाई", selling_cost_share: "बेचने का खर्च, कीमत का हिस्सा",
      stamp_duty_share: "खरीद पर स्टांप ड्यूटी, कीमत का हिस्सा", registry_share: "ज़मीन रजिस्ट्री फ़ीस, कीमत का हिस्सा",
      mortgage_lien_share: "लोन बंधक दर्ज करने की फ़ीस, लोन का हिस्सा", notary_share: "नोटरी और करार फ़ीस, कीमत का हिस्सा",
     
      max_loan_years_upto_35: "लोन की अधिकतम अवधि (35 साल या कम)", max_loan_years_over_35: "लोन की अधिकतम अवधि (35 साल से ज़्यादा)",
    },
    undated: "सरकारी पेज पर तारीख नहीं",
    dateNote: "बैंक के नियम के साथ लिखी तारीख वह है जब हमने उसे आखिरी बार जाँचा था। हर नियम के शब्द और स्रोत इस पेज के नीचे “बैंक के नियम और खरीद के खर्च” में हैं।",
    kindsTitle: "“सरकारी” और “अनुमान” का मतलब",
    kind: { official: "सरकारी", market: "बाज़ार", estimate: "अनुमान" },
    kinds: (uk) =>
      `*सरकारी*: किसी सरकारी दफ़्तर या केंद्रीय बैंक का आँकड़ा। *अनुमान*: हमारी मानी हुई या निकाली हुई रकम। इसमें शामिल नहीं: ${uk ? "काउंसिल टैक्स, सर्विस चार्ज" : "घर के रखरखाव प्रबंधन की फ़ीस"}, घर बदलने का खर्च और बिजली-गैस के बिल।`,
  },
  longView: {
    switchLabel: "किससे तुलना",
    parents: (year) => `जब आपके माता-पिता ने शुरुआत की (${year})`,
    sinceLower: (year) => `${year} से`,
    cardLine: "का औसत वेतन (सभी कर्मचारी), एक घर के लिए",
    scopeLine: "घर की कीमत, सभी कर्मचारियों के औसत वेतन के हिसाब से, सिर्फ़ युवाओं के नहीं। लोन की ब्याज दरें और किराया शामिल नहीं।",
    allWorkers: "औसत वेतन, सभी कर्मचारी",
    noFigureCard: (from, year, noPay) => `${from} का कोई आँकड़ा नहीं: आधिकारिक कीमतें ${year} से शुरू होती हैं${noPay ? ", और औसत वेतन की कोई आधिकारिक सीरीज़ नहीं है" : ""}`,
    noFigureNone: (from, hasHomes) => `${from} का कोई आँकड़ा नहीं: ${hasHomes ? "औसत वेतन की कोई आधिकारिक सीरीज़ नहीं है" : "घर की कीमतों की कोई आधिकारिक सीरीज़ नहीं है"}`,
    backTo: (year) => `${year} पर वापस`,
    exampleNote: (n, year) => `हम हर देश को ${year} में ${n} साल के वेतन वाले घर से शुरू करते हैं, ताकि देशों की तुलना बराबरी से हो।`,
    fact: (title, inCountry, value, was, from) => `${title} — ${inCountry} एक घर की कीमत ${value} का औसत वेतन है (${from} में ${was})।`,
    factYear: (inCountry, year, value) => `${year} में ${inCountry} एक घर की कीमत ${value} का औसत वेतन थी।`,
    since: (year) => `${year} से`,
    title: (more, total, year) => `${year} से अब तक ${total} में से ${more} देशों में घर खरीदने में ज़्यादा साल का वेतन लगता है`,
    scope: (n, from) => `घर की कीमत, औसत वेतन के सालों में, सभी कर्मचारी · हर जगह उदाहरण का घर: ${from} में ${n} साल का वेतन`,
    fromTo: (start, now) => `${start} → ${now} साल`,
    more: (year) => `घर में ${year} से ज़्यादा साल का वेतन लगता है`,
    less: (year) => `घर में ${year} से कम साल का वेतन लगता है`,
    same: (year) => `लगभग ${year} जितना, 1% के भीतर`,
    later: (year) => `${year} से कोई आँकड़ा नहीं: सरकारी आँकड़ों की शृंखला बाद में शुरू होती है`,
    noFigure: "आँकड़ा नहीं",
    homesFrom: (year) => `घरों की कीमतें ${year} से ही उपलब्ध हैं`,
    payNone: "औसत वेतन की कोई सरकारी शृंखला नहीं",
    homesNone: "घरों की कीमतों की कोई शृंखला नहीं",
    sources: "अंतरराष्ट्रीय निपटान बैंक (BIS), आर्थिक सहयोग और विकास संगठन (OECD)",
    whose: (from) =>
      `यहाँ वेतन का मतलब है आर्थिक सहयोग और विकास संगठन (OECD) के अनुसार हर उम्र के सभी पूर्णकालिक कर्मचारियों का औसत सालाना वेतन: युवाओं के वेतन की कोई सरकारी शृंखला ${from} तक पीछे नहीं जाती। घरों की कीमतें बैंक फ़ॉर इंटरनेशनल सेटलमेंट्स के आवासीय संपत्ति मूल्य हैं। दोनों स्थानीय मुद्रा में, उसी साल की कीमतों पर हैं; वेतन के कितने साल लगते हैं, यह हिसाब हमारा अपना है।`,
  },
  split: {
    label: "अकेले या किसी के साथ खरीदें",
    solo: "अकेले",
    two: "आधा-आधा",
    line: "आधा-आधा: आपका जीवनसाथी या रूममेट उतना ही कमाता और बचाता है जितना आप (या “मासिक बचत … बदलें” में लिखा दूसरे व्यक्ति का वेतन)। लोन, नकद और खर्च आधे-आधे बँटते हैं।",
    kicker: "आप दोनों मिलाकर",
    each: (payment, cash) => `हर एक को चाहिए: लोन और रखरखाव के लिए हर महीने ${payment}, और ज़रूरी नकद में से ${cash}।`,
    eachNoLoan: (cash, upkeep) => `हर एक को चाहिए: ज़रूरी नकद में से ${cash}, और रखरखाव के लिए हर महीने ${upkeep}।`,
  },
  move: {
    instead: (name) => `यहाँ ${name} के लिए दिखाया है; बदलने के लिए कोई देश चुनें।`,
    view: "शहर बदलें?",
    pay: "टैक्स से पहले महीने का वेतन, दोनों शहरों में एक जैसा",
    from: "कहाँ से",
    to: "कहाँ तक",
    heading: (there, more) => `${there} में आपके पास हर महीने ${more} ज़्यादा बचते हैं`,
    same: (a, b) => `${a} और ${b} में हर महीने लगभग बराबर बचता है`,
    line: (p) => `हर महीने बचत = टैक्स के बाद का वेतन − ${p.rent}; टैक्स से पहले दोनों शहरों में वही ${p.pay} प्रति माह${p.split ? ", किराया आधा-आधा" : ""}।`,
    key: "टैक्स और किराए के बाद बचत",
    parts: (net, rent) => `हाथ में ${net} · किराया ${rent}`,
    left: (v) => `${v} बचे`,
    short: (v) => `${v} कम पड़ते हैं`,
    rent: {
      GBR: "दो बेडरूम वाले घर का औसत किराया",
      USA: "तीन बेडरूम वाले घर का बीच का किराया, बिल मिलाकर, जो किराएदार देते हैं",
      CHE: "3 कमरों वाले फ़्लैट का औसत किराया",
      ESP: "टैक्स रिटर्न में दर्ज किराया-अनुबंधों का बीच का किराया",
      CAN: "दो बेडरूम वाले अपार्टमेंट का औसत किराया",
      IRL: "नए किराया-अनुबंधों का औसत किराया",
    },
    taxSame: (where) => `${where} टैक्स हर शहर में एक जैसा है, सिर्फ़ किराया अलग है।`,
    taxRegion: "टैक्स हर शहर के अपने राज्य, प्रांत, कैंटन या क्षेत्र के हिसाब से है, टैक्स कानून से निकाला गया: एक अनुमान।",
    missing: (list) => `${list} के लिए कोई सरकारी किराया नहीं, इसलिए ये शामिल नहीं हैं।`,
    none: (where, why) =>
      ({
        perSqm: `${where} तुलना नहीं: वहाँ के शहरों के सरकारी किराए सिर्फ़ प्रति वर्ग मीटर हैं, और फ़्लैट का आकार अंदाज़े से मानना पड़ता।`,
        benefit: `${where} तुलना नहीं: वहाँ का सरकारी शहरी किराया वह है जो सभी किराएदार परिवार आवास सहायता के बाद देते हैं, न कि उस घर का किराया जिसमें आप जा सकें।`,
        none: `${where} तुलना नहीं: हमें वहाँ के शहरों का कोई सरकारी मासिक किराया नहीं मिला।`,
        one: `${where} तुलना नहीं: सिर्फ़ एक शहर का सरकारी मासिक किराया है।`,
      })[why],
  },
  link: {
    shared: (reach) => `किसी ने यह हिसाब आपके साथ साझा किया है: यह घर ${reach ? "उनकी पहुँच में था" : "उनकी पहुँच से बाहर था"}। अपना वेतन और अपनी बचत लिखें।`,
    ticket: (host) => `अपना शहर आज़माएँ: ${host}`,
    text: (city, verdict) => `${city}: ${verdict} अपना शहर आज़माएँ:`,
  },
};

// Sentences that many of the texts share.
const REBASED = "2019 को 100 मानकर गिना गया।";
const AW = "यह 25–34 साल वालों का नहीं, सभी कर्मचारियों का वेतन है।";
const AWH = "यह 25–34 साल वालों का नहीं, सभी कर्मचारियों का हर घंटे का वेतन है।";
const FB = "25–34 साल वालों की जगह सभी कर्मचारियों का वेतन लिया गया है।";
const CPI = "उपभोक्ता कीमतों का राष्ट्रीय सूचकांक (CPI)।";
const WB = "विश्व बैंक का उपभोक्ता कीमतों का सूचकांक (CPI), पूरे साल का औसत।";
const BISQ = "घरों की कीमतों के BIS के चुने हुए आँकड़े, हर तिमाही के, महँगाई घटाए बिना।";
const BISY = "घरों की कीमतों के BIS के चुने हुए आँकड़े, साल की चार तिमाहियों का औसत, महँगाई घटाए बिना।";
const NAT = "ये आँकड़े पूरे देश के हैं:";
const A2534 = "25–34 साल के आँकड़े देश के सरकारी आँकड़ों से।";
const A2229 = "22–29 साल के आँकड़े देश के सरकारी आँकड़ों से।";
const ILOKEPT = "25–34 साल के आँकड़े ILOSTAT से। 2025 में सर्वे बदला, फिर भी इन्हें रखा गया है, क्योंकि इनकी जगह लेने के लिए सभी कर्मचारियों का कोई आँकड़ा है ही नहीं।";
const SBA = "स्विस बैंकर्स एसोसिएशन की कम से कम शर्तें";
const RBI = "भारतीय रिज़र्व बैंक (RBI) की सीमा:";
const TAX = "इनकम टैक्स, नई व्यवस्था, टैक्स वर्ष 2025-26:";
const EHS = "इंग्लिश हाउसिंग सर्वे 2025-26:";
const CFPB = "अमेरिका की उपभोक्ता संस्था CFPB";
const FOH = "स्विट्ज़रलैंड के संघीय आवास कार्यालय के मुताबिक, स्विस बैंक आम तौर पर";

export const hiPages: PagesDictionary = {
  meta: {
    job: { title: "नौकरी पाना · Starting Out Atlas", description: (countries) => `क्या आज युवाओं के लिए नौकरी पाना 2019 के मुकाबले ज़्यादा मुश्किल है? ${countries} देश, हर देश की तुलना उसके अपने 2019 से।` },
    paid: { title: "कमाई और खर्च · Starting Out Atlas", description: (countries) => `क्या 2019 के बाद वेतन रोज़मर्रा के खर्च, किराये और घर की कीमतों के साथ बढ़ पाया है? ${countries} देश, हर देश की तुलना उसके अपने 2019 से, पैसों में।` },
    home: { title: "अपना घर · Starting Out Atlas", description: (countries) => `क्या युवा अब भी घर खरीद सकते हैं? 2019 से, और आपकी शुरुआत के दिनों से, वेतन के हिसाब से घर की कीमतें और कर्ज़, ${countries} देशों में।` },
    credits: { title: "श्रेय और लाइसेंस · Starting Out Atlas", description: "आँकड़े किसके हैं, किन शर्तों पर हैं और आप इस वेबसाइट का इस्तेमाल कैसे कर सकते हैं।" },
    notFound: { title: "पेज नहीं मिला · Starting Out Atlas", description: "इस पते पर कोई पेज नहीं है।" },
    imageAlt: "Starting Out Atlas: क्या अपने पैरों पर खड़ा होना अब 2019 के मुकाबले ज़्यादा मुश्किल है?",
  },
  notFound: { heading: "पेज नहीं मिला", text: "इस पते पर कोई पेज नहीं है। ऊपर “नौकरी” या “कमाई-खर्च” चुनें।" },
  footer: {
    line: "सरकारी आँकड़े, हर देश की तुलना उसके अपने 2019 से।",
    updated: (date) => `आँकड़े ${date} को अपडेट हुए।`,
    sources: "ये पेज संयुक्त राष्ट्र के श्रम संगठन (ILO), विश्व बैंक, OECD, यूरोस्टैट, अंतरराष्ट्रीय निपटान बैंक (BIS), देशों के सांख्यिकी कार्यालयों और दूसरी सार्वजनिक संस्थाओं के छपे आँकड़ों पर बने हैं। हर चार्ट अपना स्रोत बताता है।",
    licence: "© 2026 Gaurav Hada. सीखने और दूसरे गैर-व्यावसायिक इस्तेमाल के लिए मुफ़्त, बस श्रेय दें। व्यावसायिक इस्तेमाल के लिए पहले से लिखित मंज़ूरी ज़रूरी है।",
    credits: "श्रेय और लाइसेंस",
    codeLicence: "कोड का लाइसेंस",
    contentLicence: "सामग्री का लाइसेंस",
    follow: "नई जानकारी पाएँ:",
  },
  method: "पूरा तरीका और सभी स्रोत",
  missing: {
    title: "जो देश और आँकड़े शामिल नहीं हैं",
    intro: "25 दिसंबर 2026 को आठ और देशों को परखा गया और उन्हें शामिल नहीं किया गया। “नहीं मिला” का मतलब है कि उस दिन हमारी जाँच में वह आँकड़ा नहीं मिला। इसका यह मतलब नहीं कि वह देश उसे छापता ही नहीं। कोई नई रिपोर्ट आने पर यह बदल सकता है।",
    country: "देश",
    what: "क्या नहीं मिला",
    know: "ये आँकड़े पता हैं?",
    rows: {
      DNK: "2025 का ऐसा आँकड़ा जिसकी तुलना 2019 से हो सके (2025 में गिनती का तरीका बदल गया); खाली नौकरियों की सरकारी गिनती। इसके वेतन के दो सरकारी आँकड़े भी अलग-अलग हैं।",
      BEL: "वेतन के दूसरे सरकारी स्रोत से 2025 का आँकड़ा। जो आँकड़े मौजूद हैं, उनमें दोनों स्रोत उलटे जवाब देते हैं।",
      FIN: "एक साल या उससे ज़्यादा समय से काम की तलाश कर रहे 15–24 साल के लोगों की भरोसेमंद गिनती, 2019 और सबसे नए साल, दोनों के लिए।",
      CZE: "2022 का आँकड़ा। इसके आँकड़ों के एक सेट में यह साल छूटा हुआ है। इसके वेतन के दो सरकारी आँकड़े भी अलग-अलग हैं।",
      NOR: "एक साल या उससे ज़्यादा समय से काम की तलाश कर रहे 15–24 साल के लोगों की ऐसी गिनती जो छापी गई हो, रोकी न गई हो।",
      KOR: "एक साल या उससे ज़्यादा समय से काम की तलाश कर रहे 15–24 साल के लोगों की ऐसी गिनती जो छापी गई हो, रोकी न गई हो; और संयुक्त राष्ट्र के श्रम संगठन (ILO) की उन 15–24 साल के लोगों की गिनती जो न नौकरी में हैं, न पढ़ाई में।",
      NZL: "एक साल या उससे ज़्यादा समय से काम की तलाश कर रहे 15–24 साल के लोगों का 2025 का आँकड़ा।",
      AUS: "किराये का ऐसा सरकारी सालाना सूचकांक जो 2025 तक पहुँचता हो: हमने जिन रास्तों से खोजा, उनमें कोई नहीं मिला।",
    },
  },
  jobNotes: {
    dates: { label: "तारीखें", text: "हर आँकड़ा सबसे नया सरकारी आँकड़ा है और उसके साथ उसकी तारीख दी गई है। महीने और तिमाही के आँकड़ों का पिछली चार तिमाहियों का औसत लिया गया है, ताकि हर मौसम एक बार गिना जाए। कुछ देशों के आँकड़े पहले ही रुक जाते हैं: या तो वे साल में एक बार आते हैं, या उनका सर्वे बदल गया।" },
    who: (per) => ({ label: `ये ${per} लोग कौन हैं`, text: `उस उम्र का हर व्यक्ति, पढ़ने वाले भी। उम्र के हर समूह के अपने ${per} लोग हैं, इसलिए दोनों आँकड़े आपस में जोड़े नहीं जा सकते। हाँ, लोगों की गिनती जोड़ी जा सकती है।` }),
    news: { label: "खबरों में आँकड़ा बड़ा क्यों", text: "खबरें आम तौर पर बेरोज़गारी दर बताती हैं: जो लोग काम कर रहे हैं या ढूँढ रहे हैं, उनमें से कितने ढूँढ रहे हैं। हम उस उम्र के सभी लोगों में से गिनते हैं। बहुत से पढ़ने वाले न काम करते हैं, न ढूँढते हैं। इसलिए उन्हीं सर्वे से निकला हमारा आँकड़ा छोटा होता है।" },
    looking: { label: "काम की तलाश", text: "यानी नौकरी नहीं है, काम शुरू करने को तैयार हैं और पिछले चार हफ़्तों में काम ढूँढा है। हफ़्ते में एक घंटा भी पैसे लेकर काम करने वाले को काम पर माना जाता है। शीर्षक में वही देश गिने गए हैं जिनका सर्वे एक ही तरीके से होता है। अमेरिका और कनाडा कुछ समय के लिए काम से हटाए गए लोगों को भी गिनते हैं। अमेरिका और ब्रिटेन के सर्वे 16 साल की उम्र से शुरू होते हैं।" },
    care: (countries) => ({ label: "सावधानी से तुलना करें", text: `इन देशों ने 2019 के बाद अपना सर्वे बदला: ${countries}। इसलिए बदलाव का कुछ हिस्सा इस वजह से भी हो सकता है। ब्रिटेन का सांख्यिकी कार्यालय चेताता है कि 2023 से उसके आँकड़े कम भरोसेमंद हैं।` }),
    openJobs: { label: "खाली नौकरियाँ", text: "यह चार तिमाहियों या कैलेंडर साल का औसत है, जो हर देश के नियोक्ताओं (नौकरी देने वालों) के सर्वे से लिया गया है। काम ढूँढने वालों में 15 या 16 साल से ऊपर हर उम्र के लोग हैं। जर्मनी की रोज़गार एजेंसी हर खाली नौकरी पर ज़्यादा लोग गिनती है। वजह यह है कि वह अपने यहाँ नाम लिखाने वाले हर व्यक्ति को गिनती है, सिर्फ़ पिछले चार हफ़्तों में काम ढूँढने वालों को नहीं। स्पेन और पुर्तगाल अपने पड़ोसियों से बहुत कम खाली नौकरियाँ बताते हैं। स्वीडन ने 2024 में नियोक्ताओं का अपना सर्वे बदला। इसलिए इन तीनों के आँकड़े सावधानी से पढ़ें।" },
    china: { label: "चीन", text: "चीन इस तरीके से गिनती वाला कोई सर्वे नहीं छापता। यहाँ दिखाया आँकड़ा संयुक्त राष्ट्र के श्रम संगठन का अनुमान है। यह संगठन खुद कहता है कि ऐसे अनुमानों से देशों की तुलना नहीं करनी चाहिए, इसलिए इसे गिनती में शामिल नहीं किया गया। चीन का अपना आँकड़ा सिर्फ़ शहरी इलाकों का है।" },
    neet: { label: "न नौकरी में, न पढ़ाई में", text: "जिनके पास नौकरी नहीं है और जो स्कूल, विश्वविद्यालय या किसी ट्रेनिंग में भी नहीं हैं, चाहे वे काम ढूँढ रहे हों या नहीं।" },
    india: { label: "भारत", text: "भारत के सर्वे में वहाँ रहने वाले सभी लोग नहीं आते, इसलिए लोगों की असली गिनती शायद ज़्यादा है। हर 1,000 वाले आँकड़ों पर इसका असर नहीं पड़ता।" },
  },
  paidNotes: {
    dates: { label: "तारीखें", text: "हर आँकड़ा सबसे नया सरकारी आँकड़ा है और उसके साथ उसकी तारीख दी गई है। महीने और तिमाही के आँकड़ों का पिछली चार तिमाहियों का औसत लिया गया है, ताकि हर मौसम एक बार गिना जाए। कुछ देशों के आँकड़े पहले ही रुक जाते हैं: या तो वे साल में एक बार आते हैं, या उनका सर्वे बदल गया।" },
    example: (p) => ({ label: "उदाहरण वाला व्यक्ति", text: `हर टैब पर एक ही व्यक्ति है। 2019 में उसका वेतन टैक्स से पहले ${p.pay} महीना था और वह पूरा का पूरा गुज़ारे में लग जाता था। उसका किराया ${p.rent} था, उसके मन में ${p.home} का घर था, या ऐसा नया होम लोन जिसकी किस्त में वेतन का ${p.share} चला जाता। ये हमारी बनाई हुई गोल रकमें हैं, औसत नहीं। हर देश में ये उसी देश की मुद्रा में हैं, बदली नहीं गईं। इन पर जो बदलाव लगाए गए हैं, वे सरकारी आँकड़े हैं, और इस व्यक्ति की बढ़ोतरी औसत बढ़ोतरी के बराबर है। “घर खरीद पाएँगे?” वाला हिस्सा इसकी जगह हर देश के आम वेतन से शुरू होता है, क्योंकि असली घरों की कीमतें भी असली होती हैं।` }),
    pay: { label: "वेतन", text: "टैक्स से पहले का औसत वेतन, सभी उम्र के लोगों का या कुछ देशों में 25–34 साल के लोगों का। भारत का सर्वे यह नहीं बताता कि वेतन टैक्स से पहले का है या नहीं। हर देश की तुलना उसके अपने 2019 से, उसकी अपनी मुद्रा में है।" },
    twoPay: { label: "वेतन के दो आँकड़े", text: "सांख्यिकी कार्यालय वेतन कई तरीकों से गिनते हैं, इसलिए हम अपने आँकड़े को एक दूसरे सरकारी आँकड़े से मिलाकर देखते हैं। किसी देश के लिए एक जवाब तभी दिया जाता है जब दोनों आँकड़े एक-सी बात कहें, वरना दोनों दिखाए जाते हैं। “वेतन” वाले हिस्से में कोई देश आगे या पीछे तभी माना जाता है जब दोनों आँकड़े वेतन को खर्च से 1% से ज़्यादा दूर बताएँ। पूरे समय की नौकरी का वेतन निकालने के लिए देश के कुल वेतन को पूरे समय वाली नौकरियों में बाँटा जाता है।" },
    chinaIndia: { label: "चीन और भारत", text: "चीन के वेतन के दोनों आँकड़े और भारत का किराये का आँकड़ा सिर्फ़ शहरी इलाकों का है, इसलिए वे बड़े शीर्षकों में शामिल नहीं हैं। भारत का वेतन का दूसरा आँकड़ा 2017–18 से 2023–24 तक का है। इसलिए “वेतन” वाले हिस्से में यह दिखाया गया है कि उस वेतन से अब कितना कम सामान खरीदा जा सकता है; 2019 के बाद की कोई रकम नहीं दिखाई गई। ब्राज़ील, चीन और भारत में घर की कीमतें सिर्फ़ शहरों की हैं। भारत ने जनवरी 2025 में वेतन का अपना सर्वे बदला, इसलिए उसके वेतन, किराये और घर के आँकड़े 2024 पर रुक जाते हैं।" },
    living: { label: "रोज़मर्रा का खर्च", text: "हर देश का उपभोक्ता मूल्य सूचकांक: यानी एक आम परिवार जो कुछ खरीदता है, खाने और बिजली-गैस से लेकर किराया, कपड़े, फ़ोन, आना-जाना और घूमना-फिरना तक। खबरें इसके बढ़ने को “महँगाई” कहती हैं। घर खरीदना इसमें शामिल नहीं है, इसलिए घर की कीमतों का अलग चार्ट है। कुछ कार्यालय घर के मालिकों का खर्च उस किराये के बराबर गिनते हैं जो उनके घर से मिल सकता था। कनाडा, आयरलैंड और स्वीडन लोन का ब्याज गिनते हैं। बाकी देश ये खर्च छोड़ देते हैं।" },
    counts: { label: "महँगाई में क्या गिना जाता है", text: "इनकम टैक्स और बचत हर देश में बाहर रहते हैं, क्योंकि इस आँकड़े में सिर्फ़ वह आता है जो परिवार इस्तेमाल के लिए खरीदते हैं। इटली और भारत यह बात खर्च के लिए आम तौर पर कहते हैं, इनकम टैक्स या बचत का नाम लेकर नहीं। कुछ बातों पर हमें कोई मौजूदा सरकारी पेज नहीं मिला: चीन, इटली या स्पेन के लिए होम लोन के ब्याज पर, पुर्तगाल के लिए घर खरीदने पर, और चीन, स्वीडन या ब्रिटेन के लिए स्वास्थ्य बीमा पर। इसलिए वहाँ पेज पर “बताया नहीं” लिखा है। घर खरीदने या लोन के ब्याज पर चीन और जर्मनी वाले वाक्य उनके कार्यालयों के पुराने दस्तावेज़ों से लिए गए हैं।" },
    imf: (p) => ({ label: "IMF की जाँच", text: `अंतरराष्ट्रीय मुद्रा कोष (IMF) को हर देश से कीमतों के जो आँकड़े मिलते हैं, उन्हें वह A से D तक ग्रेड देता है। यहाँ के ${p.good} देशों को A मिला है: यानी आँकड़े उसके काम के लिए ठीक हैं। इन देशों को B मिला है: ${p.countries}। B का मतलब है कि कुछ कमियाँ हैं, पर कुल मिलाकर आँकड़े ठीक हैं। ${p.notes}` }),
    imfNote: (country, note) => `${country}: ${note}`,
    rent: { label: "किराया", text: "यह सभी किरायेदारों के किराये का औसत है, पुराने और नए दोनों तरह के किरायानामे मिलाकर। इसलिए यह खाली फ़्लैट के लिए माँगे जाने वाले किराये से धीरे बदलता है। नया किरायानामा अक्सर महँगा पड़ता है।" },
    homeYears: (share) => ({ label: "घर खरीदना: लोन और कीमत", text: `लोन के आँकड़े उस साल की औसत ब्याज दर पर 30 साल के नए लोन की महीने की किस्त से निकाले गए हैं। 2019 में इस किस्त में टैक्स से पहले के वेतन का ${share} चला जाता था। बाद के किसी साल के लिए हम इस हिस्से को दो चीज़ों से गुणा करते हैं: घर की कीमतें कितनी बढ़ीं, और ब्याज दर बदलने से उसी लोन की किस्त कितनी बदली। फिर उसे वेतन की बढ़ोतरी से भाग देते हैं। हम मानते हैं कि दोनों सालों में डाउन पेमेंट कीमत का एक जितना हिस्सा है, इसलिए हिसाब में वह कट जाता है। “इतने साल का वेतन” का मतलब है कि घर की कीमत टैक्स से पहले के कितने साल के पूरे वेतन जितनी है। इससे पता चलता है कि डाउन पेमेंट जोड़ना कितना मुश्किल होगा।` }),
    same: { label: "लगभग उतना ही", text: "किराये और घर के चार्ट पर: बदलाव करीब 1% या उससे कम। वहाँ की छोटी पट्टियाँ दिखाती हैं कि बदलाव किस तरफ़ हुआ।" },
    canIBuy: (pending) => ({
      label: "घर खरीद पाएँगे?",
      text: `डाउन पेमेंट जुड़ जाने के बाद लोन की रकम होती है: घर की कीमत, उस पर टैक्स और फ़ीस, और उसमें से आपकी बचत घटाकर। हम मानते हैं कि जब तक आप बचत करते हैं, तब तक कीमत और लोन की ब्याज दर वही रहती हैं। हाथ में आने वाला वेतन बिना बच्चों वाले अकेले व्यक्ति का है। ब्रिटेन और भारत में इसे टैक्स के स्लैब से निकाला गया है। जर्मनी, अमेरिका, स्विट्ज़रलैंड, स्पेन, पुर्तगाल, कनाडा, ऑस्ट्रिया, पोलैंड और स्वीडन में इसे हर देश के टैक्स नियमों से कुछ वेतनों के लिए निकाला गया है, और बीच के वेतनों के लिए उन्हीं से अंदाज़ा लगाया गया है। इंग्लैंड और स्कॉटलैंड में खरीद पर लगने वाले टैक्स पहली बार घर खरीदने वालों के हिसाब से हैं। वेल्स में उन्हें कोई छूट नहीं मिलती। स्कॉटलैंड के वेतन पर स्कॉटलैंड के स्लैब से टैक्स लगाया गया है। ब्रिटेन का स्टूडेंट लोन तभी काटा जाता है जब आप उसे चुनें। स्विट्ज़रलैंड में 15 साल के अंदर लोन घटाकर कीमत के दो-तिहाई तक लाना होता है, बाकी बना रह सकता है। अमेरिका में प्रॉपर्टी टैक्स और बीमा की रकम वह है जो हर शहर के इलाके के घर के मालिकों ने 2025 में आम तौर पर चुकाई। अमेरिका में घर की कीमत वह बीच की कीमत है जो मालिक अपने घर की बताते हैं, उपनगरों समेत शहर के लिए (2025)। जर्मनी की कीमतें सरकारी मूल्यांकन बोर्डों से ली गई औसत बिक्री कीमतें हैं। ${pending ? "भारत के शहरों में घर की कीमतों के आँकड़े अभी तैयार किए जा रहे हैं: राष्ट्रीय आवास बैंक (NHB) को पुष्टि करनी है कि हम उसके सरकारी आँकड़े दिखा सकते हैं। तब तक कीमत आप खुद लिखते हैं; राज्य की स्टांप ड्यूटी और रजिस्ट्रेशन फ़ीस जोड़ी जाती है, जिनमें से कुछ अनुमान हैं।" : "भारत के शहरों की कीमतें राष्ट्रीय आवास बैंक (NHB) के ऋणदाताओं के प्रति वर्ग फ़ुट कारपेट एरिया मूल्यांकन हैं; राज्य की स्टांप ड्यूटी और रजिस्ट्रेशन फ़ीस जोड़ी जाती है, जिनमें से कुछ अनुमान हैं।"} स्पेन, पुर्तगाल, कनाडा, ऑस्ट्रिया, पोलैंड और स्वीडन के शहरों की कीमतें उनके सांख्यिकी दफ़्तरों, स्पेन के आवास मंत्रालय और पोलैंड के केंद्रीय बैंक से आती हैं। नीदरलैंड्स, फ़्रांस और आयरलैंड के शहरों की कीमतें उनके सांख्यिकी दफ़्तरों और फ़्रांस में घरों की बिक्री के खुले रजिस्टर से आती हैं। इटली के शहरों की कीमतें इटली की राजस्व एजेंसी की प्रॉपर्टी बाज़ार वेधशाला के अनुमान हैं: साल भर में बिके सभी घरों का कुल मूल्य, उनके कुल क्षेत्रफल से भाग देकर; किराए उसी के खुले आँकड़ों से हैं। जापान के शहरों की कीमतें बिके हुए पुराने फ़्लैटों की प्रति वर्ग मीटर बीच की कीमत हैं, भूमि, अवसंरचना, परिवहन और पर्यटन मंत्रालय से; किराए जापान के सांख्यिकी ब्यूरो के खुदरा मूल्य सर्वे से हैं। जापान में होम लोन की कोई सरकारी औसत दर नहीं है, इसलिए दर आप लिखते हैं। जहाँ शहर की कोई खुली सरकारी कीमत नहीं है, वहाँ कीमत आप लिखते हैं; वेतन, टैक्स और लोन की दर फिर भी उसी देश के होते हैं, जबकि लोन की सीमाएँ और खरीद का खर्च हमारी अपनी धारणा है, जिसे ऐसा ही बताया गया है।`,
    }),
    rateUp: { label: "अगर ब्याज दर बढ़े तो", text: "तय दर वाले साल खत्म होने पर जो लोन बाकी रहता है, उसे बचे हुए सालों में दो अंक ऊँची दर पर चुकाने का हिसाब। यह एक परख है, भविष्यवाणी नहीं।" },
    rentOrBuy: { label: "किराया या खरीद", text: "इसमें ये शामिल नहीं हैं: दोनों तरफ़ का इनकम टैक्स, मकान के प्रबंधन की फ़ीस और घर बदलने का खर्च। कीमतों का बढ़ना और बचत पर कमाई अनुमान के तौर पर मानी गई हैं, ये भविष्यवाणी नहीं हैं। इनमें छोटा-सा बदलाव भी जवाब को कई साल आगे-पीछे कर देता है।" },
    payCare: (countries) => ({ label: "वेतन: सावधानी से तुलना करें", text: `इन देशों ने 2019 के बाद वेतन का सर्वे बदला: ${countries}।` }),
    homesCare: (countries) => ({ label: "घर: सावधानी से तुलना करें", text: `इन देशों ने 2019 के बाद घर की कीमतें दर्ज करने का तरीका बदला: ${countries}।` }),
    rentCare: (countries) => ({ label: "किराया: सावधानी से तुलना करें", text: `इन देशों ने 2019 के बाद किराया दर्ज करने का तरीका बदला: ${countries}।` }),
  },
  credits: {
    loanRate: "स्रोत: होम लोन की ब्याज दरें",
    people: "स्रोत: लोग", openings: "स्रोत: खाली नौकरियाँ", germanyOther: "जर्मनी की दूसरी गिनती",
    iab: "रोज़गार अनुसंधान संस्थान (IAB), खाली नौकरियाँ, 2025 की तीसरी तिमाही",
    pay: "स्रोत: वेतन", living: "स्रोत: रोज़मर्रा का खर्च", how: "स्रोत: महँगाई कैसे निकलती है", secondPay: "स्रोत: वेतन की दूसरी गिनती", homes: "स्रोत: घर की कीमतें",
    rent: "स्रोत: किराया", canIBuy: "स्रोत: घर खरीद पाएँगे?", bankRules: "स्रोत: बैंक के नियम, क्रेडिट स्कोर, किराया या खरीद",
  },
  foot: {
    second: "क्या दूसरे सरकारी आँकड़े हमारे आँकड़ों से मेल खाते हैं?",
    secondLine: () => "औसत वेतन से 2019 के मुकाबले कितना ज़्यादा या कम सामान खरीदा जा सकता था: एक इस पेज के आँकड़े से और एक दूसरे सरकारी आँकड़े से, दोनों अपनी तारीख के साथ।",
    here: (value) => `यहाँ: ${value}`,
    other: (value, years) => `दूसरी गिनती: ${value}${years ? ` (${years})` : ""}।`,
    years: (from, to) => `${from} से ${to}`,
    more: (size) => `${size} ज़्यादा`,
    less: (size) => `${size} कम`,
    facts: "हर देश के महँगाई के आँकड़े में क्या गिना जाता है, उसके कार्यालय के अपने शब्दों में",
    inList: (label) => `${label}`,
    counts: (label) => `शामिल: ${label}`,
    leavesOut: (label) => `शामिल नहीं: ${label}`,
    method: "पूरा तरीका, देश-दर-देश",
    methodRows: { pay: "वेतन", living: "खर्च", homes: "घर", rent: "किराया" },
    noComparable: "तुलना लायक आँकड़ा नहीं।",
    rules: "“घर खरीद पाएँगे?” के पीछे बैंक के नियम और खरीद के खर्च",
    loanRate: (rate, product, period) => `लोन की ब्याज दर: ${rate}, ${product}, ${period}।`,
    rule: (amount, source) => `${amount}: ${source}।`,
    range: (from, to) => `${from} से ${to}`,
    times: (range) => `${range} गुना`,
    years_: (range) => `${range} साल`,
  },
  creditsPage: `# श्रेय और लाइसेंस

सीखने और दूसरे गैर-व्यावसायिक इस्तेमाल के लिए मुफ़्त, बस श्रेय दें। व्यावसायिक इस्तेमाल के लिए Gaurav Hada की लिखित मंज़ूरी ज़रूरी है। मूल आँकड़े हर प्रकाशक की अपनी शर्तों के तहत रहते हैं।

## लाइसेंस और श्रेय

<details>
<summary><strong>इसे किसने बनाया</strong></summary>

Starting Out Atlas को **Gaurav Hada** ने लिखा और बनाया है। यह सांख्यिकीविदों, शोधकर्ताओं
और सॉफ़्टवेयर लिखने वालों के काम पर टिका है। यहाँ जिन प्रकाशकों, एजेंसियों, कंपनियों या लेखकों के नाम हैं, उनमें से किसी ने इस प्रोजेक्ट का समर्थन या इसकी जाँच नहीं की है।
उनके आँकड़ों के इस्तेमाल में कोई गलती हो, तो वह इस प्रोजेक्ट की अपनी है।

</details>

<details>
<summary><strong>लाइसेंस और प्रोजेक्ट को श्रेय कैसे दें</strong></summary>

सीखने, पढ़ाने, निजी और दूसरे गैर-व्यावसायिक इस्तेमाल के लिए मुफ़्त, बस श्रेय दें। व्यावसायिक इस्तेमाल के लिए Gaurav Hada की पहले से लिखित मंज़ूरी ज़रूरी है: इसके लिए प्रोजेक्ट की रिपॉज़िटरी (कोड के भंडार) में GitHub issue के ज़रिए पूछें।

- **कोड:** PolyForm Noncommercial License 1.0.0।\\
  [PolyForm लाइसेंस का पाठ](https://polyformproject.org/licenses/noncommercial/1.0.0)
- **प्रोजेक्ट का अपना लिखा हुआ, चार्ट और तैयार किए गए आँकड़ों के संग्रह:** CC BY-NC 4.0।\\
  [CC BY-NC 4.0 लाइसेंस का पाठ](https://creativecommons.org/licenses/by-nc/4.0/legalcode)
- **मूल आँकड़े:** यह प्रोजेक्ट इन पर कोई नया लाइसेंस नहीं देता। ये हर प्रकाशक की अपनी शर्तों के तहत रहते हैं, जो नीचे दी गई हैं।
- **अक्षरों का डिज़ाइन (टाइपफ़ेस) और सॉफ़्टवेयर:** इनके अपने लाइसेंस हैं, जो नीचे दिए गए हैं।

प्रोजेक्ट को श्रेय ऐसे दें: Starting Out Atlas, © 2026 Gaurav Hada, CC BY-NC 4.0 के तहत इस्तेमाल।

</details>

## आँकड़ों के स्रोत

<details>
<summary><strong>स्रोतों की सूची कैसे पढ़ें</strong></summary>

यह प्रोजेक्ट सरकारी आँकड़ों, केंद्रीय बैंकों, सार्वजनिक रजिस्टरों और खुले डेटा का इस्तेमाल करता है। इनके अलावा GeoNames और SCHUFA के एक पेज का लिंक भी है।
प्रकाशकों की शर्तों वाले पेज 25 दिसंबर 2026 को पढ़े गए थे। जहाँ कोई पेज नहीं खुला या उससे बात साफ़ नहीं होती,
वहाँ ऐसा लिख दिया गया है। इसका यह मतलब नहीं कि आँकड़े दोबारा इस्तेमाल के लिए खुले हैं। प्रोजेक्ट इन आँकड़ों में से चुनता है,
उन्हें नए क्रम में रखता है और उनसे हिसाब लगाता है। इसलिए वेबसाइट पर जो दिखता है, वह प्रकाशक की अपनी प्रस्तुति नहीं है।
कुछ स्रोत सिर्फ़ उन छपी हुई डेटा फ़ाइलों में काम आते हैं, जिनका अभी वेबसाइट पर कोई पेज नहीं है।

</details>

<details>
<summary><strong>अंतरराष्ट्रीय संगठन</strong></summary>

**[ILOSTAT, अंतरराष्ट्रीय श्रम संगठन (ILO)](<https://ilostat.ilo.org/data/>)**\\
काम की तलाश वाले युवा, न नौकरी न पढ़ाई वाले युवा, उम्र के हिसाब से वेतन, स्नातकों की नौकरियाँ।\\
[शर्तें: ILO के डेटासेट पर CC BY 4.0](https://www.ilo.org/rights-and-permissions)

**[संयुक्त राष्ट्र, विश्व जनसंख्या अनुमान (World Population Prospects)](<https://population.un.org/wpp/>)**\\
15 साल के लोगों की गिनती, ताकि अमेरिका के 15 साल वालों को गिना जा सके; ILO की प्रति से लिया गया।\\
[शर्तें: इस पर संयुक्त राष्ट्र की अपनी रिपोर्टें CC BY 3.0 IGO के तहत हैं](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf)

**[रोज़गार अनुसंधान संस्थान (IAB), खाली नौकरियाँ](<https://idw-online.de/en/news862774>)**\\
जर्मनी में खाली नौकरियों की दूसरी गिनती, तुलना के लिए लिंक दिया गया है; इसका कोई आँकड़ा यहाँ नहीं लिया गया।

**[विश्व बैंक, विश्व विकास संकेतक](<https://data.worldbank.org/indicator>)**\\
उपभोक्ता कीमतें, युवा बेरोज़गारी दर और क्रय-शक्ति (पैसे से कितना खरीदा जा सकता है) के आँकड़े।\\
[शर्तें: आम तौर पर CC BY 4.0](https://datacatalog.worldbank.org/public-licenses)

**[OECD, औसत सालाना वेतन](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE>)** और
**[OECD, किराया मूल्य सूचकांक](<https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS>)**\\
वेतन और किराये।\\
[शर्तें: श्रेय देकर आँकड़े किसी भी काम के लिए इस्तेमाल हो सकते हैं (इंटरनेट आर्काइव की प्रति)](https://web.archive.org/web/20261224041034/https://www.oecd.org/en/about/terms-conditions.html)

**[अंतरराष्ट्रीय निपटान बैंक (BIS), रिहायशी संपत्ति की कीमतें](<https://data.bis.org/topics/RPP>)**\\
घर की कीमतों का सूचकांक।\\
[शर्तें: श्रेय देकर आँकड़े दोबारा इस्तेमाल हो सकते हैं; व्यावसायिक उत्पाद में शामिल करें तो इनके लिए अलग शुल्क न लें](https://data.bis.org/help/legal)

**यूरोस्टैट**: [डेटाबेस](<https://ec.europa.eu/eurostat/data/database>),
[खाली नौकरियाँ](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_nace2/default/table>),
[तिमाही के हिसाब से खाली नौकरियाँ](<https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table>),
[ज़रूरत से ज़्यादा पढ़े-लिखे कर्मचारी](<https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan>),
[श्रम लागत सूचकांक](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_a/default/table?lang=en>),
[तिमाही के हिसाब से श्रम लागत सूचकांक](<https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table>)\\
युवाओं का काम और पढ़ाई, खाली नौकरियाँ, कमाई, स्नातकों की नौकरियाँ, माता-पिता के साथ रहने वाले वयस्क, आयरलैंड के किराये और
सात देशों के लिए वेतन की दूसरी गिनती। स्रोत: यूरोस्टैट।\\
[शर्तें: श्रेय देकर और बदलाव बताकर दोबारा इस्तेमाल; यूरोपीय संघ से बाहर के कुछ आँकड़े व्यावसायिक इस्तेमाल के लिए नहीं](https://ec.europa.eu/eurostat/help/copyright-notice)

**अंतरराष्ट्रीय मुद्रा कोष (IMF)**, आर्टिकल IV की देश रिपोर्टें, जिनमें हर देश के कीमत के आँकड़ों को ग्रेड दिया गया है:
[अमेरिका](<https://www.imf.org/-/media/files/publications/cr/2026/english/1usaea2026001.pdf>) ·
[कनाडा](<https://www.imf.org/-/media/files/publications/cr/2026/english/1canea2026001.pdf>) ·
[चीन](<https://www.imf.org/-/media/files/publications/cr/2026/english/1chnea2026001-source-pdf.pdf>) ·
[जर्मनी](<https://www.imf.org/-/media/files/publications/cr/2026/english/1deuea2026001.pdf>) ·
[जापान](<https://www.imf.org/-/media/files/publications/cr/2026/english/1jpnea2026001.pdf>) ·
[भारत](<https://www.imf.org/-/media/files/publications/cr/2025/english/1indea2025003-source-pdf.pdf>) ·
[ब्रिटेन](<https://www.imf.org/-/media/files/publications/cr/2026/english/1gbrea2026001.pdf>) ·
[फ़्रांस](<https://www.imf.org/-/media/files/publications/cr/2026/english/1fraea2026001.pdf>) ·
[इटली](<https://www.imf.org/-/media/files/publications/cr/2026/english/1itaea2026001.pdf>) ·
[ब्राज़ील](<https://www.imf.org/-/media/files/publications/cr/2026/english/1braea2026001.pdf>) ·
[स्विट्ज़रलैंड](<https://www.imf.org/-/media/files/publications/cr/2026/english/1cheea2026001.pdf>) ·
[आयरलैंड](<https://www.imf.org/-/media/files/publications/cr/2026/english/1irlea2026001.pdf>) ·
[ऑस्ट्रिया](<https://www.imf.org/-/media/files/publications/cr/2026/english/1autea2026002.pdf>) ·
[नीदरलैंड](<https://www.imf.org/-/media/files/publications/cr/2026/english/1nldea2026001.pdf>) ·
[स्पेन](<https://www.imf.org/-/media/files/publications/cr/2026/english/1espea2026001.pdf>) ·
[पुर्तगाल](<https://www.imf.org/-/media/files/publications/cr/2026/english/1prtea2026001.pdf>) ·
[स्वीडन](<https://www.imf.org/-/media/files/publications/cr/2026/english/1sweea2026001.pdf>) ·
[पोलैंड](<https://www.imf.org/-/media/files/publications/cr/2026/english/1polea2026001-source-pdf.pdf>)\\
[शर्तें: IMF के आँकड़े श्रेय देकर दोबारा इस्तेमाल हो सकते हैं, व्यावसायिक इस्तेमाल के लिए अनुमति चाहिए; प्रकाशनों पर पाबंदी ज़्यादा है](https://www.imf.org/en/about/copyright-and-terms)

</details>

<details>
<summary><strong>अमेरिका</strong></summary>

**अमेरिका का श्रम सांख्यिकी ब्यूरो**: [खाली नौकरियाँ](<https://www.bls.gov/jlt/>),
[उपभोक्ता कीमतें](<https://www.bls.gov/cpi/>),
[घंटे के हिसाब से वेतन](<https://data.bls.gov/timeseries/CES0500000003>),
[2025 में कीमतें जुटाने में आया अंतराल](<https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm>)\\
खाली नौकरियाँ, कीमतें, किराया सूचकांक और वेतन की दूसरी गिनती।\\
[शर्तें: सार्वजनिक संपत्ति (पब्लिक डोमेन), हवाला देने का अनुरोध](https://www.bls.gov/opub/copyright-information.htm)

**अमेरिका का जनगणना ब्यूरो**: [तालिका AD-1](<https://www.census.gov/data/tables/time-series/demo/families/adults.html>),
[मौजूदा जनसंख्या सर्वे (Current Population Survey) की फ़ाइलें](<https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html>),
[अमेरिकन कम्युनिटी सर्वे की एक साल वाली फ़ाइलें](<https://www.census.gov/programs-surveys/acs/data/summary-file.html>) (तालिकाएँ B25077, B25031, B24021, B25103, B25141),
[मकान खाली रहने का सर्वे (Housing Vacancy Survey), तालिका 11A](<https://www.census.gov/housing/hvs/data/histtabs.html>)\\
माता-पिता के साथ रहने वाले वयस्क, स्नातकों की नौकरियाँ, घरों की कीमत, किराये, वेतन, प्रॉपर्टी टैक्स, घर का बीमा और देश भर में
माँगा जाने वाला किराया।\\
[शर्तें: खुले डेटा के रूप में प्रकाशित](https://www.census.gov/about/policies/open-gov.html)

**[न्यूयॉर्क का फ़ेडरल रिज़र्व बैंक, कॉलेज वालों का नौकरी बाज़ार](<https://www.newyorkfed.org/research/college-labor-market>)**\\
स्नातकों की नौकरियाँ और वेतन। © 2026 Federal Reserve Bank of New York. Content from the New York Fed subject to the
Terms of Use at newyorkfed.org.\\
[शर्तें: श्रेय देकर दोबारा इस्तेमाल की छूट, पर प्रतियों पर यही शर्तें लागू रहेंगी; उसके नाम का व्यावसायिक इस्तेमाल नहीं](https://www.newyorkfed.org/privacy/termsofuse.html)

**उपभोक्ता वित्तीय सुरक्षा ब्यूरो**: [कमाई के मुकाबले कर्ज़ का हिसाब लगाने का औज़ार](<https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf>),
[होम लोन मार्गदर्शिका](<https://files.consumerfinance.gov/f/documents/cfpb_your-home-loan-toolkit_print_2026-08.pdf>), [निजी मॉर्गेज बीमा](<https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/>), [सौदा पूरा करने के खर्च](<https://www.consumerfinance.gov/owning-a-home/prepare/figure-out-how-much-you-want-to-spend/>)\\
कर्ज़ देने के दिशानिर्देश और घर खरीदने के खर्च।\\
[शर्तें: पब्लिक डोमेन](https://www.consumerfinance.gov/privacy/website-privacy-policy/)

**[अमेरिका का न्याय विभाग, एजेंट के कमीशन पर बयान](<https://www.justice.gov/atr/media/1421661/dl?inline=>)**\\
[शर्तें: जहाँ अलग से न लिखा हो, पब्लिक डोमेन](https://www.justice.gov/legalpolicies)

</details>

<details>
<summary><strong>कनाडा</strong></summary>

**कनाडा का सांख्यिकी कार्यालय (Statistics Canada)**: [आँकड़े](<https://www150.statcan.gc.ca/n1/en/type/data>),
[खाली नौकरियाँ](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410044101>),
[श्रम बल सर्वे की सार्वजनिक फ़ाइलें](<https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X>),
[महँगाई कैसे निकलती है](<https://www150.statcan.gc.ca/n1/pub/62f0014m/62f0014m2026005-eng.htm>),
[हफ़्ते का वेतन](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020401>),
[नियोक्ताओं से मिले वेतन के आँकड़े](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410020301>)\\
नौकरियाँ, खाली नौकरियाँ, स्नातक, किराये, कीमतें और माता-पिता के साथ रहना। Source: Statistics Canada, products as
listed, reference dates as shown. Reproduced and distributed on an "as is" basis with the permission of
Statistics Canada.\\
[शर्तें: Statistics Canada Open Licence, व्यावसायिक इस्तेमाल की छूट](https://www.statcan.gc.ca/en/terms-conditions/open-licence)

**[बैंक ऑफ़ कनाडा, होम लोन की ब्याज दरें](<https://www.bankofcanada.ca/rates/banking-and-financial-statistics/>)**\\
लोन की ब्याज दरें, जुटाई गईं पर दिखाई नहीं गईं।\\
[शर्तें: श्रेय देकर और बदलाव बताकर दोबारा इस्तेमाल](https://www.bankofcanada.ca/terms/)

</details>

<details>
<summary><strong>ब्रिटेन</strong></summary>

Contains public sector information licensed under the Open Government Licence v3.0.
Contains HM Land Registry data © Crown copyright and database right 2026.

**ब्रिटेन का सांख्यिकी कार्यालय (ONS)**: [श्रम बल सर्वे की नौकरी की गिनती](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/employmentunemploymentandeconomicinactivitybyagegroupnotseasonallyadjusteda05nsa>),
[खाली नौकरियाँ](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/ap2y/lms>),
[किराया सूचकांक](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7ce/mm23>),
[शहर के हिसाब से निजी किराये](<https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics>),
[माता-पिता के साथ रहने वाले युवा वयस्क](<https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/families/datasets/youngadultslivingwiththeirparents>),
[भार (कीमत सूचकांक में हर चीज़ का हिस्सा)](<https://www.ons.gov.uk/economy/inflationandpriceindices/articles/consumerpriceinflationupdatingweights/2026>),
[घर के मालिकों के खर्च के बिना कीमतें](<https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23>),
[हफ़्ते का वेतन](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/timeseries/kab9/emp>)\\
[शर्तें: ज़्यादातर सामग्री पर Open Government Licence v3.0](https://www.ons.gov.uk/help/terms-conditions)

**[HM Land Registry, ब्रिटेन का घर कीमत सूचकांक](<https://www.gov.uk/government/collections/uk-house-price-index-reports>)**\\
पहली बार खरीदने वालों के लिए शहर के हिसाब से घर की कीमतें।\\
[शर्तें: Open Government Licence v3.0](https://www.gov.uk/government/publications/about-the-uk-house-price-index/about-the-uk-house-price-index)

**GOV.UK**: [आयकर](<https://www.gov.uk/income-tax-rates>),
[नेशनल इंश्योरेंस](<https://www.gov.uk/national-insurance-rates-letters>),
[स्टांप ड्यूटी](<https://www.gov.uk/stamp-duty-land-tax/residential-property-rates>),
[इंग्लिश हाउसिंग सर्वे](<https://www.gov.uk/government/statistics/chapters-for-english-housing-survey-2025-to-2026-headline-findings-on-demographics-and-household-resilience/chapter-2-housing-costs-and-affordability>)\\
[शर्तें: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[ब्रिटेन का शिक्षा विभाग, स्नातकों के नौकरी बाज़ार के आँकड़े](<https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-statistics>)**\\
[शर्तें: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

**[स्कॉटलैंड सरकार, 2026 से 2027 की कर नीति](<https://www.gov.scot/publications/scottish-budget-2026-2027/pages/4/>)**\\
[शर्तें: Open Government Licence](https://www.gov.scot/crown-copyright/)

**[वेल्स सरकार, ज़मीन के सौदे पर टैक्स (Land Transaction Tax)](<https://www.gov.wales/land-transaction-tax-rates-and-bands>)**\\
[शर्तें: Open Government Licence](https://www.gov.wales/copyright-statement)

**[बैंक ऑफ़ इंग्लैंड, परिवारों के लिए बताई गई ब्याज दरें](<https://www.bankofengland.co.uk/boeapps/database/>)**\\
ब्रिटेन में होम लोन की ब्याज दरें।\\
[शर्तें: डेटाबेस Open Government Licence के तहत](https://www.bankofengland.co.uk/legal)

**[बैंक ऑफ़ इंग्लैंड और FCA, वेतन के 4.5 गुना या उससे ज़्यादा का कर्ज़](<https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement>)**\\
कर्ज़ देने का एक नियम।\\
[शर्तें: पाबंदी वाली। डेटाबेस से बाहर की बैंक सामग्री गैर-व्यावसायिक इस्तेमाल के लिए है; दूसरे इस्तेमाल के लिए अनुमति चाहिए](https://www.bankofengland.co.uk/legal)

**[ब्रिटेन सरकार, घर खरीदने-बेचने में सुधार पर परामर्श](<https://www.gov.uk/government/consultations/home-buying-and-selling-reform/home-buying-and-selling-reform>)**\\
घर खरीदने का औसत कानूनी खर्च।\\
[शर्तें: Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

</details>

<details>
<summary><strong>जर्मनी और यूरो क्षेत्र</strong></summary>

**[यूरोपीय सेंट्रल बैंक, ब्याज दर के आँकड़े](<https://data.ecb.europa.eu/data/datasets/MIR>)**\\
जर्मनी में होम लोन की ब्याज दर। स्रोत: ECB के आँकड़े।\\
[शर्तें: श्रेय देकर मुफ़्त दोबारा इस्तेमाल, आँकड़ों में बदलाव न हो](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[जर्मनी का केंद्रीय बैंक (Deutsche Bundesbank), ब्याज दर के आँकड़े](https://www.bundesbank.de/en/statistics/money-and-capital-markets/interest-rates-and-yields)**\\
जब ECB से आँकड़े न मिल सकें, तब जर्मनी की होम लोन दर के लिए विकल्प।\\
[शर्तें: यूरोपीय केंद्रीय बैंकों की वही दोबारा इस्तेमाल वाली नीति](https://www.bundesbank.de/en/homepage/user-information/terms-of-use-regarding-the-reuse-of-escb-statistics-621188)

**[Deutsche Bundesbank, वित्तीय स्थिरता रिपोर्ट 2025](<https://publikationen.bundesbank.de/publikationen-de/berichte-studien/finanzstabilitaetsberichte/finanzstabilitaetsbericht-2025-968826>)**\\
जर्मनी के नए होम लोन कैसे होते हैं।\\
[शर्तें: स्रोत बताकर दोबारा छापने की छूट, जैसा Bundesbank के दूसरे प्रकाशनों पर छपा है; इस रिपोर्ट के लिए पुष्टि नहीं हुई](https://www.bundesbank.de/en/homepage/imprint)

**[BaFin (जर्मनी की वित्तीय निगरानी संस्था), जर्मन मकान बाज़ार पर निगरानी सूचना 12/2026](<https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Aufsichtsmitteilung/2026/aufsichtsmitteilung_12_2026_Deutscher_Wohnimmobilienmarkt.html>)**\\
[शर्तें: स्रोत बताकर रखने, बाँटने और दोबारा छापने की छूट](https://www.bafin.de/EN/service/nutzungsbedingungen/nutzungsbedingungen_node_en.html)

**Destatis, जर्मनी का संघीय सांख्यिकी कार्यालय**: [महँगाई कैसे निकलती है](<https://www.destatis.de/DE/Methoden/Qualitaet/Qualitaetsberichte/Preise/verbraucherpreis.pdf?__blob=publicationFile&v=6>),
[महँगाई घटाकर वेतन](<https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/02/PD26_068_62321.html>),
[वेतन का सूचकांक](<https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Realloehne-Nominalloehne/_inhalt.html>),
[कमाई](<https://www.destatis.de/EN/Themes/Labour/Earnings/_node.html>)\\
[शर्तें: श्रेय देकर दोबारा इस्तेमाल](https://www.destatis.de/EN/Service/Legal-Notice/_node.html)

**[Gutachterausschüsse NRW, शहरों की संपत्ति बाज़ार रिपोर्टें](<https://www.boris.nrw.de/>)**\\
कोलोन, म्यूंस्टर और वुपर्टाल में फ़्लैट की कीमतें, जैसी हर शहर का बोर्ड छापता है।
Gutachterausschüsse für Grundstückswerte in Nordrhein-Westfalen.\\
[शर्तें: Datenlizenz Deutschland Zero 2.0](https://ckan.open.nrw.de/dataset/ad760913-eb7b-4843-b3b7-dc9100b788ca)

**[Gutachterausschuss Berlin, संपत्ति बाज़ार रिपोर्ट](<https://www.berlin.de/gutachterausschuss/marktinformationen/marktanalyse/>)**\\
बर्लिन में फ़्लैट की कीमतें।\\
[शर्तें: Datenlizenz Deutschland Zero 2.0, रिपोर्ट में लिखा है](https://www.berlin.de/gutachterausschuss/_assets/amarktinformationen/amarktanalyse/04-03-010-2500.pdf)

**[Gutachterausschuss Hamburg, Immobilienmarktbericht 2026](<https://daten-hamburg.de/opendata/immobilienmarktberichte/IMB2026.pdf>)**\\
हैम्बर्ग में फ़्लैट की कीमतें। Gutachterausschuss für Grundstückswerte in Hamburg, dl-de/by-2-0, आँकड़े चुने और
नए क्रम में रखे गए।\\
[शर्तें: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschüsse Brandenburg, Grundstücksmarktbericht](<https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/GMB_Land.pdf>)**\\
पॉट्सडैम में फ़्लैट की कीमतें। © Gutachterausschüsse für Grundstückswerte BB 2026, dl-de/by-2-0,
https://gutachterausschuss.brandenburg.de, आँकड़े चुने गए।\\
[शर्तें: Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0)

**[Gutachterausschuss Lübeck, Grundstücksmarktübersicht](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)**\\
ल्यूबेक में फ़्लैट की कीमतें। Gutachterausschuss für Grundstückswerte in der Hansestadt Lübeck.\\
[शर्तें: स्रोत का नाम देकर दोबारा छापने की छूट, रिपोर्ट में लिखा है](<https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1>)

**[Deutschlandatlas, ज़िलेवार माँगे जाने वाले किराये](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)**\\
जर्मन शहरों के किराये। संघीय सरकार का Deutschlandatlas, डेटा तालिका Statistisches Bundesamt की, किराये के आँकड़े
BBSR के।\\
[शर्तें: स्रोत का नाम देकर कॉपी करने और बाँटने की छूट, डेटा फ़ाइल में लिखा है](<https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien>)

**[SCHUFA, स्कोर की श्रेणियाँ](<https://www.schufa.de/en/scoring-data/new-score/>)**\\
स्कोर कैसे काम करता है, यह बताने के लिए लिंक दिया गया है; SCHUFA का कोई आँकड़ा दोबारा नहीं छापा गया।\\
[शर्तें: सर्वाधिकार सुरक्षित; सिर्फ़ निजी, गैर-व्यावसायिक प्रतियाँ](https://www.schufa.de/global/impressum/)

</details>

<details>
<summary><strong>स्विट्ज़रलैंड</strong></summary>

**[स्विस नेशनल बैंक, ब्याज दरें](<https://data.snb.ch/en/topics/ziredev/cube/zikrepro>)**\\
स्विट्ज़रलैंड में होम लोन की ब्याज दर। स्रोत: Swiss National Bank।\\
[शर्तें: खुला लाइसेंस नहीं। सिर्फ़ गैर-व्यावसायिक इस्तेमाल](https://www.snb.ch/en/srv/disclaimer_copyright)

**स्विट्ज़रलैंड का संघीय सांख्यिकी कार्यालय**: [सबसे बड़े शहरों के किराये](<https://statistik.admin.ch/de/asset/36398555>),
[महँगाई कैसे निकलती है](<https://dam-api.bfs.admin.ch/hub/api/dam/assets/36894291/master>),
[महँगाई घटाकर वेतन](<https://www.bfs.admin.ch/news/de/2026-0493>)\\
[शर्तें: किराये की तालिका और तरीके वाले दस्तावेज़ पर OPEN-BY लिखा है, श्रेय देकर मुफ़्त इस्तेमाल; प्रेस विज्ञप्ति की जाँच नहीं हुई](https://statistik.admin.ch/de/asset/36398555)

**[आवास का संघीय कार्यालय, बैंक होम लोन को कैसे परखते हैं](<https://www.bwo.admin.ch/dam/fr/sd-web/VGHH8lAetJB1/Sicherung_Wohnraum_im_Alter_DE_Bericht_final.pdf>)**\\
बैंकों की आम सीमाओं के अलग-अलग आँकड़े।\\
[शर्तें: संघीय वेबसाइट दोबारा छापने के लिए लिखित सहमति माँगती है; आँकड़े लिंक के साथ उद्धृत किए गए हैं](https://www.admin.ch/gov/de/start/rechtliches.html)

**[Statistik Stadt Zürich, फ़्लैट की बिक्री कीमतें](<https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157>)**\\
[शर्तें: CC0](https://data.stadt-zuerich.ch/dataset/bau_hae_preis_stockwerkeigentum_stadtquartier_od5157)

**[OCSTAT, जिनेवा का सांख्यिकी कार्यालय, फ़्लैट की बिक्री कीमतें](<https://statistique.ge.ch/domaines/05/05_05/tableaux.asp>)**\\
स्रोत: OCSTAT।\\
[शर्तें: स्रोत बताकर मुफ़्त इस्तेमाल (rsGE B 4 40, art. 21)](https://silgeneve.ch/legis/data/rsg_b4_40.htm)

</details>

<details>
<summary><strong>भारत</strong></summary>

**[सांख्यिकी और कार्यक्रम कार्यान्वयन मंत्रालय (MoSPI), CPI आवास](<https://esankhyiki.mospi.gov.in/macroindicators?product=cpi>)**
और [शहरों की कमाई, श्रम बल सर्वे 2025](<https://www.mospi.gov.in/uploads/latestReleases/latest_release_1782725204673_8c25a276-1b11-4737-b5b9-82061dad2ff8_Million_+cities-combined_Press_note.pdf>)\\
किराया सूचकांक और बड़े शहरों का आम वेतन।\\
[शर्तें: श्रेय देकर डेटासेट दोबारा इस्तेमाल हो सकते हैं; रिपोर्ट पर उसकी अपनी शर्तें लागू हैं](https://www.mospi.gov.in/CopyrightPolicy)

**[MoSPI, श्रम बल का तिमाही बुलेटिन](<https://www.mospi.gov.in/>)**\\
[शर्तें: श्रेय देकर डेटासेट दोबारा इस्तेमाल हो सकते हैं](https://www.mospi.gov.in/CopyrightPolicy)

**[पत्र सूचना कार्यालय (PIB), महँगाई कैसे निकलती है](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2227012&reg=3&lang=1>)**\\
[शर्तें: सही-सही और स्रोत का श्रेय देकर मुफ़्त दोबारा छापने की छूट](https://www.pib.gov.in/content/102_2_Copyright-Policy.aspx?reg=3&lang=1)

**[आर्थिक सर्वेक्षण 2024-25, भारत सरकार, चार्ट XII.10](<https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/eschapter/echap12.pdf>)**\\
वेतन की एक दूसरी तुलना, उद्धृत।\\
[शर्तें: मंत्रालय की वेबसाइट नीति दोबारा छापने के लिए अनुमति माँगती है](https://www.indiabudget.gov.in/budget2024-25/website-policies.php)

**[भारतीय रिज़र्व बैंक (RBI), कर्ज़ की ब्याज दरें](<https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64080>)**\\
होम लोन की ब्याज दर।\\
[शर्तें: सही-सही, बिना बदलाव और श्रेय के साथ दोबारा छापा जा सकता है](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**राष्ट्रीय आवास बैंक (NHB), RESIDEX**: [2025 से कीमतें](<https://residex.nhbonline.org.in/DashboardBY2024/DashboardBY2024>)\\
शहरों में घर की कीमतें। स्रोत: राष्ट्रीय आवास बैंक।\\
[शर्तें: RESIDEX साइट दोबारा छापने के लिए पहले से लिखित अनुमति माँगती है (इंटरनेट आर्काइव की प्रति)](https://web.archive.org/web/20250208100358/https://residex.nhbonline.org.in/Disclaimer.aspx)।
[बैंक की मुख्य वेबसाइट](https://www.nhb.org.in/copyright-policy/) आभार जताकर मुफ़्त दोबारा छापने की छूट देती है।

**[नीति आयोग, किफ़ायती मकानों का ढाँचा](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)**\\
स्टांप ड्यूटी की सीमा।\\
[शर्तें: CC BY-NC-SA 4.0, गैर-व्यावसायिक और इन्हीं शर्तों पर आगे बाँटना](<https://www.niti.gov.in/sites/default/files/2026-01/A_Comprehensive_Framework_to_Promote_Affordable_Housing.pdf>)

**[आयकर विभाग, वेतन पाने वालों का टैक्स](<https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1>)**\\
[शर्तें: सही-सही और स्रोत का श्रेय देकर मुफ़्त दोबारा छापने की छूट](https://www.incometax.gov.in/iec/foportal/using-the-portal/webSitePolicies)

</details>

<details>
<summary><strong>जापान</strong></summary>

**जापान का सांख्यिकी ब्यूरो**: [श्रम बल सर्वे](<https://www.stat.go.jp/english/data/roudou/index.html>),
[रोज़गार स्थिति सर्वे](<https://www.stat.go.jp/english/data/shugyou/index.html>),
[उपभोक्ता मूल्य सूचकांक](<https://www.stat.go.jp/english/data/cpi/index.html>),
[महँगाई कैसे निकलती है](<https://www.stat.go.jp/english/data/cpi/1585.html>)\\
[शर्तें: श्रेय देकर मुफ़्त इस्तेमाल, व्यावसायिक इस्तेमाल की छूट](https://www.stat.go.jp/english/info/riyou.html)

**e-Stat**: [जनगणना](<https://www.e-stat.go.jp/stat-search/files?toukei=00200521>) और
वेतन ढाँचे का बुनियादी सर्वे\\
[शर्तें: श्रेय देकर मुफ़्त इस्तेमाल, व्यावसायिक इस्तेमाल की छूट](https://www.e-stat.go.jp/en/terms-of-use)

**[स्वास्थ्य, श्रम और कल्याण मंत्रालय, नौकरी दिलाने के आँकड़े](<https://www.e-stat.go.jp/stat-search/files?toukei=00450222>)**\\
हर नौकरी चाहने वाले पर खाली नौकरियाँ। स्रोत: MHLW, e-Stat की तालिका, हिसाब इस प्रोजेक्ट का।\\
[शर्तें: e-Stat के इस्तेमाल की शर्तें, श्रेय देकर मुफ़्त इस्तेमाल](https://www.e-stat.go.jp/en/terms-of-use)

**[स्वास्थ्य, श्रम और कल्याण मंत्रालय, महँगाई घटाकर वेतन का सूचकांक](<https://www.mhlw.go.jp/toukei/itiran/roudou/monthly/r07/25cp/dl/sankou25cp.pdf>)**\\
[मासिक श्रम सर्वे](<https://www.e-stat.go.jp/stat-search/files?toukei=00450071&tstat=000001011791>)\\
[शर्तें: श्रेय देकर मुफ़्त इस्तेमाल (Public Data License 1.0)](https://www.mhlw.go.jp/chosakuken/index.html)

</details>

<details>
<summary><strong>चीन, फ़्रांस, इटली और ब्राज़ील</strong></summary>

**चीन का राष्ट्रीय सांख्यिकी ब्यूरो** (राष्ट्रीय सांख्यिकी ब्यूरो की वेबसाइट www.stats.gov.cn से उद्धृत): [औसत वेतन](<https://www.stats.gov.cn/sj/zxfb/>),
[महँगाई कैसे निकलती है](<https://www.stats.gov.cn/english/PressRelease/202610/t20261015_1965500.html>),
[निजी कंपनियों का वेतन](<https://www.stats.gov.cn/english/PressRelease/202605/t20260518_1963740.html>)\\
[शर्तें: पाबंदी वाली। खबर या मुफ़्त सार्वजनिक जानकारी के लिए श्रेय देकर उद्धृत करें](https://www.stats.gov.cn/english/nbs/200701/t20070104_59236.html)

**Insee**: [महँगाई कैसे निकलती है](<https://www.insee.fr/fr/statistiques/serie/011815651>),
[महँगाई घटाकर वेतन](<https://www.insee.fr/fr/statistiques/9087193>)\\
Source : Insee.\\
[शर्तें: Etalab Open Licence 2.0, व्यावसायिक इस्तेमाल की छूट](https://www.insee.fr/fr/information/2008466)

**Istat**: [महँगाई कैसे निकलती है](<https://www.istat.it/wp-content/uploads/2026/02/NOTA_INFORMATIVA_PANIERE_2026-1.pdf>),
[महँगाई घटाकर अनुबंध वाला वेतन](<https://www.istat.it/wp-content/uploads/2026/05/Sintesi-Rapporto-Annuale-2026.pdf>)\\
[शर्तें: जहाँ अलग न लिखा हो, CC BY 4.0](https://www.istat.it/en/legal-notice/)

**IBGE**: [जनगणना](<https://sidra.ibge.gov.br/pesquisa/censo-demografico/series-temporais>),
[PNAD Contínua](<https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html>),
[मूल्य सूचकांक में किराया](<https://sidra.ibge.gov.br/tabela/7060>),
[सभी कामों से मिलने वाला वेतन](<https://sidra.ibge.gov.br/tabela/6390>),
[महँगाई कैसे निकलती है](<https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html>),
[महँगाई घटाकर वेतन](<https://biblioteca.ibge.gov.br/visualizacao/livros/liv102275_informativo.pdf>)\\
[शर्तें: इसके प्रकाशनों के आँकड़े IBGE का हवाला देकर दोबारा इस्तेमाल हो सकते हैं (इंटरनेट आर्काइव की प्रति)](https://web.archive.org/web/20261210115136/https://biblioteca.ibge.gov.br/biblioteca-servicos.html)

</details>

<details>
<summary><strong>आयरलैंड, ऑस्ट्रिया, नीदरलैंड, स्पेन, पुर्तगाल, स्वीडन और पोलैंड</strong></summary>

हर देश का महँगाई का आँकड़ा कैसे बनता है। इनके बाकी आँकड़े यूरोस्टैट, ILOSTAT, OECD, विश्व
बैंक और BIS से आते हैं, जो ऊपर दिए गए हैं।

**[आयरलैंड का केंद्रीय सांख्यिकी कार्यालय](<https://www.cso.ie/en/methods/prices/consumerpriceindex/methodologydocuments/csoconsumerpriceindexmethodology/>)**\\
[शर्तें: CC BY 4.0](https://cso.ie/en/aboutus/whoweare/copyrightpolicy)

**[STATISTIK AUSTRIA](<https://www.statistik.at/fileadmin/shared/QM/Standarddokumentationen/VW/std_v_vpi_hvpi.pdf>)**\\
[महीने के उपभोक्ता मूल्य आँकड़े](<https://data.statistik.gv.at/web/meta.jsp?dataset=OGD_vpi25c18_VPI_2025COICOP18_1>)\\
[शर्तें: STATISTIK AUSTRIA का हवाला देकर दोबारा इस्तेमाल, व्यावसायिक हो या नहीं](https://www.statistik.at/en/about-us/responsibilities-and-principles/legal-basis/website-information)

**[नीदरलैंड का सांख्यिकी कार्यालय (CBS)](<https://www.cbs.nl/nl-nl/longread/diversen/2026/cpi-lange-onderzoeksbeschrijving/1-wat-meet-de-cpi->)**\\
[शर्तें: CC BY 4.0](https://www.cbs.nl/en-gb/about-us/website/copyright)

**[Instituto Nacional de Estadística, स्पेन](<https://www.ine.es/metodologia/t25/metodologia_IPC_base_2025.pdf>)**\\
Elaboración propia con datos extraídos del sitio web del INE: [www.ine.es](https://www.ine.es)\\
[शर्तें: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[पुर्तगाल का सांख्यिकी कार्यालय](<https://www.ine.pt/publicacoes/DOCMET_PDF_246_1_0.pdf>)**\\
Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[शर्तें: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=pt)

**[स्वीडन का सांख्यिकी कार्यालय](<https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf>)**\\
स्रोत: Statistics Sweden।\\
[शर्तें: CC BY 4.0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/)

**[पोलैंड का सांख्यिकी कार्यालय](<https://stat.gov.pl/metainformacje/opis-wskaznikow-gus/wielkosci-i-wskazniki-oglaszane-gus/wskaznik-cen-towarow-i-uslug-konsumpcyjnych/>)**\\
[महीने के उपभोक्ता मूल्य आँकड़े](<https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/>)\\
स्रोत: Statistics Poland।\\
[शर्तें: स्रोत बताकर दोबारा इस्तेमाल](https://stat.gov.pl/en/copyright/)

</details>

<details>
<summary><strong>उम्र और शहर के हिसाब से वेतन, होम लोन दरें, टैक्स और बचत</strong></summary>

**[ब्रिटेन का सांख्यिकी कार्यालय, काम के घंटे और कमाई का सालाना सर्वे, तालिका 6 (आयु वर्ग)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/agegroupashetable6>)**\\
उम्र के हिसाब से वेतन।\\
[शर्तें: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[ब्रिटेन का सांख्यिकी कार्यालय, काम के घंटे और कमाई का सालाना सर्वे, तालिका 8 (रहने की जगह)](<https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/placeofresidencebylocalauthorityashetable8>)**\\
शहर के हिसाब से वेतन।\\
[शर्तें: Open Government Licence v3.0](https://www.ons.gov.uk/help/termsandconditions)

**[अमेरिका का श्रम सांख्यिकी ब्यूरो, मौजूदा जनसंख्या सर्वे, हफ़्ते की आम कमाई (LEU0252888500)](<https://www.bls.gov/cps/earnings.htm>)**\\
उम्र के हिसाब से वेतन।\\
[शर्तें: पब्लिक डोमेन](https://www.bls.gov/opub/copyright-information.htm)

**[जर्मनी की संघीय रोज़गार एजेंसी के आँकड़े: महीने का कुल वेतन](<https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html?topic_f=beschaeftigung-entgelt-entgelt>)**\\
उम्र के हिसाब से वेतन।\\
[शर्तें: स्रोत का नाम देकर मुफ़्त इस्तेमाल](https://statistik.arbeitsagentur.de/DE/Home/Service/Impressum/impressum_node.html)

**[स्विट्ज़रलैंड का संघीय सांख्यिकी कार्यालय, कमाई के ढाँचे का सर्वे](<https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0304010000_205/>)**\\
उम्र के हिसाब से वेतन।\\
[शर्तें: स्रोत का नाम देकर मुफ़्त इस्तेमाल](https://opendata.swiss/en/terms-of-use)

**[स्वीडन का सांख्यिकी कार्यालय, उम्र के हिसाब से वेतन ढाँचे के आँकड़े](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/>)**\\
उम्र के हिसाब से वेतन।\\
[शर्तें: CC0](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[जापान का MHLW, वेतन ढाँचे का बुनियादी सर्वे (e-Stat)](<https://www.e-stat.go.jp/en/stat-search/files?toukei=00450091&tstat=000001011429>)**\\
उम्र के हिसाब से वेतन।\\
[शर्तें: CC BY 4.0](https://www.e-stat.go.jp/en/terms-of-use)

**[अमेरिका की Federal Housing Finance Agency, राष्ट्रीय मॉर्गेज डेटाबेस के कुल आँकड़े](<https://www.fhfa.gov/data/nmdb>)**\\
होम लोन की ब्याज दर।\\
[शर्तें: पब्लिक डोमेन](https://www.fhfa.gov/about/fhfa-policies/website-privacy-policy)

**[ब्राज़ील का केंद्रीय बैंक, समय-श्रृंखला 20774](<https://dadosabertos.bcb.gov.br/dataset/20774-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-direcionados---pessoas-fisicas---fi>)**\\
होम लोन की ब्याज दर।\\
[शर्तें: ODbL](http://www.opendefinition.org/licenses/odc-odbl)

**[चीन का केंद्रीय बैंक (People's Bank of China), मौद्रिक नीति रिपोर्ट](<https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html>)**\\
होम लोन की ब्याज दर।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/index.html)

**[जर्मनी का टैक्स और सामाजिक बीमा कानून, 2026](<https://www.gesetze-im-internet.de/estg/__32a.html>)**\\
वेतन पर टैक्स और सामाजिक सुरक्षा का अंशदान।\\
[शर्तें: कानूनों और सरकारी सूचनाओं पर कॉपीराइट नहीं होता](https://www.gesetze-im-internet.de/urhg/__5.html)

**[अमेरिका की Internal Revenue Service और राज्यों के राजस्व विभाग, 2026](<https://www.irs.gov/pub/irs-drop/rp-25-32.pdf>)**\\
वेतन पर टैक्स और सामाजिक सुरक्षा का अंशदान।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.irs.gov/)

**[स्विट्ज़रलैंड का संघीय कर प्रशासन, टैक्स कैलकुलेटर](<https://swisstaxcalculator.estv.admin.ch/>)**\\
वेतन पर टैक्स और सामाजिक सुरक्षा का अंशदान।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[GOV.UK, स्कॉटलैंड का आयकर](<https://www.gov.uk/scottish-income-tax>)**\\
वेतन पर टैक्स और सामाजिक सुरक्षा का अंशदान।\\
[शर्तें: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[GOV.UK, अपना स्टूडेंट लोन चुकाना](<https://www.gov.uk/repaying-your-student-loan>)**\\
वेतन पर टैक्स और सामाजिक सुरक्षा का अंशदान।\\
[शर्तें: Open Government Licence v3.0](https://www.gov.uk/help/terms-conditions)

**[यूरोपीय सेंट्रल बैंक, परिवारों की सावधि जमा पर बैंक ब्याज दरें, जर्मनी](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.DE.B.L22.A.R.A.2250.EUR.N>)**\\
बचत खातों पर ब्याज।\\
[शर्तें: स्रोत का नाम देकर मुफ़्त इस्तेमाल](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[भारतीय रिज़र्व बैंक, नई रुपया सावधि जमा पर भारित औसत दर](<https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx>)**\\
बचत खातों पर ब्याज।\\
[शर्तें: स्रोत का नाम देकर मुफ़्त इस्तेमाल](https://www.rbi.org.in/Scripts/Disclaimer.aspx)

**[अमेरिका का जमा बीमा निगम (FDIC), देश भर की जमा दरें](<https://www.fdic.gov/national-rates-and-rate-caps>)**\\
बचत खातों पर ब्याज।\\
[शर्तें: पब्लिक डोमेन](https://www.fdic.gov/policies)

**[जर्मनी का वित्त मंत्रालय, दिसंबर 2026 की मासिक रिपोर्ट](<https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2026/12/Inhalte/Kapitel-2-Analysen/2-2-finanzbildung-fuer-alle-lebensphasen.html>)**\\
लंबी अवधि की बचत पर अनुमानित कमाई।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.bundesfinanzministerium.de/Web/DE/Meta/Impressum/impressum.html)

**[ब्रिटेन की Financial Conduct Authority, Handbook Notice 51: अनुमान की दरें](<https://www.fca.org.uk/publication/handbook/handbook-notice-51.pdf>)**\\
लंबी अवधि की बचत पर अनुमानित कमाई।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.fca.org.uk/legal)

**[फ़िलाडेल्फ़िया का फ़ेडरल रिज़र्व बैंक, पेशेवर अनुमान लगाने वालों का सर्वे](<https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/spf-q1-2026>)**\\
लंबी अवधि की बचत पर अनुमानित कमाई।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.philadelphiafed.org/about-us/legal-notice)

**[स्विट्ज़रलैंड का संघीय कर प्रशासन, पूँजी और संपत्ति करों पर रिपोर्ट, 2023](<https://www.estv2.admin.ch/stp/berichte/stp-berichte-2023-20231122-de.pdf>)**\\
लंबी अवधि की बचत पर अनुमानित कमाई।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.admin.ch/gov/en/start/terms-and-conditions.html)

**[पत्र सूचना कार्यालय, भारत: कर्मचारी भविष्य निधि की ब्याज दर](<https://www.pib.gov.in/PressReleasePage.aspx?PRID=2234502&reg=48&lang=2>)**\\
लंबी अवधि की बचत पर अनुमानित कमाई।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://www.pib.gov.in/)

**[राज्यों के पंजीकरण विभाग और कानून, स्टांप ड्यूटी और रजिस्ट्रेशन फ़ीस](<https://igr.karnataka.gov.in/>)**\\
राज्य के हिसाब से स्टांप ड्यूटी और रजिस्ट्रेशन फ़ीस।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़े श्रेय के साथ उद्धृत](https://registration.telangana.gov.in/)

</details>

<details>
<summary><strong>स्पेन, पुर्तगाल, कनाडा, ऑस्ट्रिया, पोलैंड और स्वीडन में “क्या मैं खरीद सकता हूँ?”</strong></summary>

इन छह देशों में घर के कैलकुलेटर के लिए शहरों की कीमतें और किराये, टैक्स और लोन के नियम और बचत की दरें।

**स्पेन**

**[स्पेन का आवास और शहरी एजेंडा मंत्रालय: घरों का आँका गया मूल्य](<https://cdn.transportes.gob.es/estadistica/BoletinOnline2/35103500.xls>)**\\
शहरों में प्रति वर्ग मीटर घर की कीमत।\\
[शर्तें: श्रेय देकर इस्तेमाल की अनुमति (स्पेन का सार्वजनिक डेटा कानून)](https://datos.gob.es/es/aviso-legal)

**[स्पेन का आवास और शहरी एजेंडा मंत्रालय: टैक्स रिटर्न से किराया सूचकांक](<https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv>)**\\
शहरों के किराये।\\
[शर्तें: श्रेय देकर इस्तेमाल की अनुमति (स्पेन का सार्वजनिक डेटा कानून)](https://datos.gob.es/es/aviso-legal)

**[स्पेन का सांख्यिकी कार्यालय (INE), सालाना वेतन ढाँचा सर्वे](<https://www.ine.es/jaxiT3/Tabla.htm?t=28201>)**\\
25 से 34 साल के लोगों का वेतन, पार्ट-टाइम और साल के कुछ महीनों का काम भी गिना गया। Elaboración propia con datos extraídos del sitio web del INE.\\
[शर्तें: CC BY 4.0](https://www.ine.es/dyngs/AYU/index.htm?cid=125)

**[स्पेन का सांख्यिकी कार्यालय (INE), होम लोन आँकड़े](<https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736170236&menu=ultiDatos&idp=1254735576757>)**\\
नए होम लोन कितने साल चलते हैं। Elaboración propia con datos extraídos del sitio web del INE.\\
[शर्तें: CC BY 4.0](https://www.ine.es/dyngs/AYU/es/index.htm?cid=125)

**[स्पेन का इनकम टैक्स और सामाजिक सुरक्षा कानून, 2026](<https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf>)**\\
टैक्स के बाद का वेतन।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf)

**[यूरोपीय सेंट्रल बैंक, परिवारों की सावधि जमा की दरें, स्पेन](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.ES.B.L22.A.R.A.2250.EUR.N>)**\\
बैंक खाते में बचत पर कितना मिलता है।\\
[शर्तें: स्रोत बताकर खुलकर, आँकड़े बिना बदले](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[बैंक ऑफ़ स्पेन, ग्राहकों के लिए होम लोन की सलाह](<https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/>)**\\
टैक्स के बाद के वेतन का कितना हिस्सा किस्त में जा सकता है।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/financiacion/hipotecas/)

**[शाही आदेश 716/2009](<https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352>)**\\
सामान्य सीमा: लोन कीमत का ज़्यादा से ज़्यादा 80%।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.boe.es/buscar/act.php?id=BOE-A-2009-7352)

**[कानून 5/2019, होम लोन के अनुबंध](<https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814>)**\\
होम लोन का कौन-सा खर्च कौन देता है।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814)

**[शाही आदेश 1426/1989, नोटरी फ़ीस](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111>)**\\
नोटरी फ़ीस।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28111)

**[शाही आदेश 1427/1989, ज़मीन रजिस्ट्री फ़ीस](<https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112>)**\\
ज़मीन रजिस्ट्री फ़ीस।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.boe.es/buscar/act.php?id=BOE-A-1989-28112)

**[कैटेलोनिया की टैक्स एजेंसी, हस्तांतरण टैक्स](<https://atc.gencat.cat/ca/tributs/itpajd/>)**\\
बार्सिलोना में खरीद पर टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://atc.gencat.cat/ca/tributs/itpajd/)

**[वालेंसिया की टैक्स एजेंसी, हस्तांतरण टैक्स](<https://atv.gva.es/va/>)**\\
वालेंसिया में खरीद पर टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://atv.gva.es/va/)

**[अंदालूसिया की क्षेत्रीय सरकार, हस्तांतरण टैक्स](<https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html>)**\\
सेविया और मालागा में खरीद पर टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html)

**[बिस्के की प्रांतीय परिषद, हस्तांतरण टैक्स](<https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados>)**\\
बिलबाओ में खरीद पर टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.bizkaia.eus/es/web/bizkaia/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados)

**पुर्तगाल**

**[पुर्तगाल का सांख्यिकी कार्यालय (INE), प्रति वर्ग मीटर बिक्री की बीच की कीमत](<https://www.ine.pt/xurl/indx/0012234/EN>)**\\
शहरों में घर की कीमत, हर तिमाही तक के 12 महीने। Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[शर्तें: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[पुर्तगाल का सांख्यिकी कार्यालय (INE), नए किरायानामों का प्रति वर्ग मीटर बीच का किराया](<https://www.ine.pt/xurl/indx/0014696/EN>)**\\
शहरों के किराये, हर तिमाही तक के 12 महीने। Fonte: Instituto Nacional de Estatística, IP – Portugal.\\
[शर्तें: CC BY 4.0](https://www.ine.pt/xportal/xmain?xpid=INE&xpgid=ine_cont_inst&INST=3585857&xlang=en)

**[पुर्तगाल का इनकम टैक्स और सामाजिक सुरक्षा कानून, 2026](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx>)**\\
टैक्स के बाद का वेतन।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs68.aspx)

**[यूरोपीय सेंट्रल बैंक, परिवारों की सावधि जमा की दरें, पुर्तगाल](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.L22.A.R.A.2250.EUR.N>)**\\
बैंक खाते में बचत पर कितना मिलता है।\\
[शर्तें: स्रोत बताकर खुलकर, आँकड़े बिना बदले](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[बैंक ऑफ़ पुर्तगाल, वित्तीय स्थिरता सिफ़ारिश 1/2026](<https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf>)**\\
कीमत के मुकाबले लोन, वेतन के मुकाबले किस्त और लोन की अवधि की सीमाएँ।\\
[शर्तें: श्रेय के साथ दोबारा उपयोग, कोई लाइसेंस घोषित नहीं](https://www.bportugal.pt/sites/default/files/documents/2026-07/Recomendacao_Macroprudencial_n.1-2026.pdf)

**[पुर्तगाल का टैक्स और सीमा शुल्क प्राधिकरण: संपत्ति हस्तांतरण टैक्स कानून](<https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx>)**\\
खरीद पर टैक्स, कीमत की स्लैब के हिसाब से।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimt/Pages/cimt17.aspx)

**[पुर्तगाल का स्टांप ड्यूटी कानून](<https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777>)**\\
खरीद पर स्टांप ड्यूटी।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://dre.pt/web/guest/legislacao-consolidada/-/legislation/58157777)

**[आदेश-कानून 48-A/2024, 35 साल तक के खरीदारों को राहत](<https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024>)**\\
नोट में बताया गया; हिसाब में नहीं लिया गया।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://diariodarepublica.pt/dr/detalhe/decreto-lei/48-a-2024)

**[पुर्तगाल का रजिस्ट्री और नोटरी संस्थान: एक ही जगह रजिस्ट्री](<https://justica.gov.pt/Servicos/Casa-pronta>)**\\
रजिस्ट्री और दर्ज करने की फ़ीस।\\
[शर्तें: श्रेय के साथ दोबारा उपयोग, कोई लाइसेंस घोषित नहीं](https://justica.gov.pt/Servicos/Casa-pronta)

**कनाडा**

**[सांख्यिकी कनाडा, जनगणना 2021: अपने घरों का मूल्य](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810025601>)**\\
शहरों में घर की कीमत: मालिकों ने अपने घर का जितना मूल्य बताया। Source: Statistics Canada, table 98-10-0256-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[शर्तें: सांख्यिकी कनाडा का खुला लाइसेंस, व्यावसायिक इस्तेमाल की अनुमति](https://www.statcan.gc.ca/en/reference/licence)

**[सांख्यिकी कनाडा और कनाडा मॉर्टगेज एवं हाउसिंग कॉर्पोरेशन, किराया बाज़ार सर्वे](<https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410013301>)**\\
शहरों में दो बेडरूम के फ़्लैट का किराया। Source: Statistics Canada, table 34-10-0133-01. Reproduced and distributed on an "as is" basis with the permission of Statistics Canada.\\
[शर्तें: सांख्यिकी कनाडा का खुला लाइसेंस, व्यावसायिक इस्तेमाल की अनुमति](https://www.statcan.gc.ca/en/reference/licence)

**[कनाडा राजस्व एजेंसी, रेवेन्यू क्यूबेक और प्रांतों के टैक्स कानून, 2026](<https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/>)**\\
टैक्स के बाद का वेतन।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/)

**[बैंक ऑफ़ कनाडा, एक साल की जमा पर दर](<https://www.bankofcanada.ca/valet/observations/V80691339/csv>)**\\
बैंक खाते में बचत पर कितना मिलता है।\\
[शर्तें: श्रेय देकर दोबारा इस्तेमाल](https://www.bankofcanada.ca/terms/)

**[इंस्टीट्यूट ऑफ़ फ़ाइनेंशियल प्लानिंग और एफ़पी कनाडा, अनुमान के दिशानिर्देश](<https://institutpf.org/en/projection-assumption-guidelines>)**\\
शेयर फ़ंड से कितना मिल सकता है।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://institutpf.org/en/projection-assumption-guidelines)

**[कनाडा का वित्तीय संस्थान अधीक्षक कार्यालय, दिशानिर्देश B-20](<https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages>)**\\
वह ऊँची दर जिस पर बैंक लोन की जाँच करते हैं।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages)

**[कनाडा मॉर्टगेज एवं हाउसिंग कॉर्पोरेशन, कर्ज़ की सीमाएँ](<https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator>)**\\
वेतन का कितना हिस्सा घर और दूसरे कर्ज़ में जा सकता है।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.cmhc-schl.gc.ca/consumers/home-buying/calculators/affordability-calculator)

**[कनाडा का वित्त विभाग, बीमित होम लोन के नियम](<https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html>)**\\
बीमित लोन पर डाउन पेमेंट के नियम।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.canada.ca/en/department-finance/news/2024/09/government-announces-boldest-mortgage-reforms-in-decades-to-unlock-homeownership-for-more-canadians.html)

**[ओंटारियो का वित्त मंत्रालय, ज़मीन हस्तांतरण टैक्स](<https://www.ontario.ca/document/land-transfer-tax>)**\\
ओटावा और टोरंटो में खरीद पर टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.ontario.ca/document/land-transfer-tax)

**[टोरंटो नगर निगम, नगर ज़मीन हस्तांतरण टैक्स](<https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/>)**\\
टोरंटो का अपना खरीद टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/)

**[ब्रिटिश कोलंबिया सरकार, संपत्ति हस्तांतरण टैक्स](<https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax>)**\\
वैंकूवर में खरीद पर टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax)

**[मॉन्ट्रियल नगर निगम, संपत्ति हस्तांतरण शुल्क](<https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279>)**\\
मॉन्ट्रियल में खरीद पर टैक्स।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279)

**[अल्बर्टा सरकार, ज़मीन रजिस्ट्री फ़ीस](<https://www.alberta.ca/land-titles-overview>)**\\
कैलगरी में रजिस्ट्रेशन फ़ीस।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.alberta.ca/land-titles-overview)

**ऑस्ट्रिया**

**[स्टैटिस्टिक ऑस्ट्रिया, ज़मीन रजिस्ट्री से फ़्लैटों की औसत कीमतें](<https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise>)**\\
शहरों में प्रति वर्ग मीटर फ़्लैट की कीमत। Source: STATISTIK AUSTRIA.\\
[शर्तें: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[स्टैटिस्टिक ऑस्ट्रिया, आवास खर्च का माइक्रो-सर्वे](<https://www.statistik.at/statistiken/bevoelkerung-und-soziales/wohnen/wohnkosten>)**\\
वियना का प्रति वर्ग मीटर किराया। Source: STATISTIK AUSTRIA.\\
[शर्तें: CC BY 4.0](https://www.statistik.at/ueber-uns/impressum/offene-daten-nutzungsbedingungen)

**[ऑस्ट्रिया का इनकम टैक्स और सामाजिक बीमा कानून, 2026](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570>)**\\
टैक्स के बाद का वेतन।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570)

**[यूरोपीय सेंट्रल बैंक, परिवारों की सावधि जमा की दरें, ऑस्ट्रिया](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.AT.B.L22.A.R.A.2250.EUR.N>)**\\
बैंक खाते में बचत पर कितना मिलता है।\\
[शर्तें: स्रोत बताकर खुलकर, आँकड़े बिना बदले](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[ऑस्ट्रिया का वित्तीय बाज़ार प्राधिकरण, परिपत्र 02/2025](<https://www.fma.gv.at/en/>)**\\
कीमत के मुकाबले लोन, वेतन के मुकाबले किस्त और अवधि के मानक।\\
[शर्तें: श्रेय के साथ दोबारा उपयोग, कोई लाइसेंस घोषित नहीं](https://www.fma.gv.at/en/)

**[ऑस्ट्रिया के हस्तांतरण टैक्स और अदालती फ़ीस कानून](<https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531>)**\\
खरीद पर टैक्स और रजिस्ट्रेशन फ़ीस।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004531)

**पोलैंड**

**[पोलैंड का नेशनल बैंक, घरों की कीमतों का डेटाबेस](<https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx>)**\\
शहरों में प्रति वर्ग मीटर फ़्लैट की कीमत।\\
[शर्तें: श्रेय के साथ दोबारा उपयोग, कोई लाइसेंस घोषित नहीं](https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx)

**[पोलैंड का इनकम टैक्स और सामाजिक बीमा कानून, 2026](<https://www.podatki.gov.pl/pit/>)**\\
टैक्स के बाद का वेतन।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.podatki.gov.pl/pit/)

**[यूरोपीय सेंट्रल बैंक, परिवारों की सावधि जमा की दरें, पोलैंड](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PL.B.L22.F.R.A.2250.PLN.N>)**\\
बैंक खाते में बचत पर कितना मिलता है।\\
[शर्तें: स्रोत बताकर खुलकर, आँकड़े बिना बदले](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[पोलैंड का वित्तीय निगरानी प्राधिकरण, सिफ़ारिश S](<https://www.knf.gov.pl/>)**\\
डाउन पेमेंट, वेतन के मुकाबले किस्त और अवधि के नियम।\\
[शर्तें: श्रेय के साथ दोबारा उपयोग, कोई लाइसेंस घोषित नहीं](https://www.knf.gov.pl/)

**[पोलैंड का वित्त मंत्रालय, दीवानी लेनदेन टैक्स](<https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/>)**\\
पुराने फ़्लैट की खरीद पर टैक्स।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.podatki.gov.pl/pcc-sd/abc-pcc/zwolnienia-pcc/)

**स्वीडन**

**[स्वीडन का सांख्यिकी कार्यालय, सहकारी फ़्लैटों की बिक्री की कीमतें](<https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BO__BO0501__BO0501C/FastprisBRFRegionAr/>)**\\
शहरों में फ़्लैट की कीमत। Source: Statistics Sweden.\\
[शर्तें: CC0, खुलकर दोबारा इस्तेमाल](https://www.scb.se/en/About-us/about-the-website-and-terms-of-use/open-data-api/)

**[स्वीडन का इनकम टैक्स कानून, 2026](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/>)**\\
टैक्स के बाद का वेतन।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/)

**[यूरोपीय सेंट्रल बैंक, परिवारों की सावधि जमा की दरें, स्वीडन](<https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.SE.B.L22.F.R.A.2250.SEK.N>)**\\
बैंक खाते में बचत पर कितना मिलता है।\\
[शर्तें: स्रोत बताकर खुलकर, आँकड़े बिना बदले](https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html)

**[स्वीडन का बीमा संघ और स्वीडिश पेंशन एजेंसी, पेंशन अनुमान का मानक](<https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/>)**\\
शेयर फ़ंड से कितना मिल सकता है।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.svenskforsakring.se/globalassets/rekommendationer/rekommendationer-om-standardiserade-ord-och-berakningar/rekommendation-om-anvandning-av-standard-for-pensionsprognoser_.pdf/)

**[कानून 2026:226, होम लोन की सीमा](<https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/>)**\\
कीमत के मुकाबले लोन और चुकाने के नियम।\\
[शर्तें: सरकारी कानूनी पाठ, खुलकर दोबारा इस्तेमाल](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2026226-om-begransning-av-bostadskrediter_sfs-2026-226/)

**[स्वीडन का नक्शा, भू-अभिलेख और रजिस्ट्री प्राधिकरण (लांतमेतेरियत), स्टांप ड्यूटी](<https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/>)**\\
नोट में बताया गया: सहकारी फ़्लैटों पर यह नहीं लगती।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.lantmateriet.se/sv/fastighet-och-mark/kopa-aga-salja-eller-ge-bort/Stampelskatt-och-avgifter/)

**इनमें से कई देशों के लिए**

**[यूरोपीय प्रतिभूति और बाज़ार प्राधिकरण, खुदरा निवेश उत्पादों की लागत और प्रदर्शन, 2025](<https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf>)**\\
शेयर फ़ंड का पिछले 10 साल का औसत रिटर्न, खर्च के बाद (स्पेन, पुर्तगाल, ऑस्ट्रिया, पोलैंड)।\\
[शर्तें: खुला लाइसेंस नहीं; आँकड़ा श्रेय और लिंक के साथ उद्धृत](https://www.esma.europa.eu/sites/default/files/2026-03/ESMA50-1949966494-4065_Market_Report_-_Costs_and_Performance_of_EU_Retail_Investment_Products.pdf)

</details>

<details>
<summary><strong>जगहें</strong></summary>

**[GeoNames](<https://www.geonames.org/>)**\\
शहरों के निर्देशांक (नक्शे पर उनकी जगह), सिर्फ़ उन शहरों के जो वेबसाइट पर हैं।\\
[शर्तें: CC BY 4.0](https://www.geonames.org/about.html)

</details>

<details>
<summary><strong>दूसरे उद्धृत दस्तावेज़</strong></summary>

हर देश के कीमत के आँकड़े में क्या गिना जाता है, इस पर हर कथन का अपना लिंक और उद्धृत वाक्य
प्रोजेक्ट की डेटा फ़ाइलों में दिया गया है: ये ऊपर बताए कार्यालयों और UNECE के तरीके वाले दस्तावेज़ और पेज हैं। घर वाले औज़ार में कर्ज़, फ़ीस और टैक्स के नियमों के साथ
उनका लिखित हवाला है, जिनमें जर्मन कानून, स्विस कैंटन के कर अधिनियम, Swiss Bankers
Association की होम लोन से जुड़ी शर्तें और भारतीय रिज़र्व बैंक की सीमाएँ शामिल हैं। ये पाठ अपने लेखकों के ही हैं; इनकी
शर्तें एक-एक करके नहीं जाँची गईं।

</details>

## डिज़ाइन, अक्षर और सॉफ़्टवेयर

<details>
<summary><strong>शोध और मार्गदर्शन</strong></summary>

परिभाषाएँ प्रोजेक्ट के दस्तावेज़ों में लिखी तुलना की टिप्पणियों के हिसाब से हैं। ये ILO की श्रम परिभाषाओं,
ISCO-08 के पेशा वर्गीकरण, ISCED के शिक्षा वर्गीकरण और COICOP की कीमत श्रेणियों पर टिकी हैं।

पेज का डिज़ाइन नीचे दिए काम से प्रेरित है।

### साफ़ चार्ट

- [Franconeri, Padilla, Shah, Zacks और Hullman, The Science of Visual Data Communication (2021)](https://par.nsf.gov/servlets/purl/10350294)
- [Ajani और साथी, एक बात पर ध्यान रखने वाले और बिना भीड़ के चार्ट पर](https://par.nsf.gov/servlets/purl/10350268)
- [Borkin और साथी, Beyond Memorability (2016)](https://vcg.seas.harvard.edu/publications/20150101-beyond-memorability-visualization-recognition-and-recall/paper)
- [Kong और साथी, चार्ट के शीर्षक और याद रहने पर (2019)](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1145/3290605.3300576?fields=title,abstract)

### शब्द, सजावट, कहानी और हलचल

- [Stokes और साथी, लाइन चार्ट में लिखे पाठ पर (2022)](https://arxiv.org/html/2208.01780v3)
- [Bateman और साथी, चार्ट की सजावट पर (2010)](https://sites.stat.columbia.edu/gelman/communication/Bateman2010.pdf)
- [Segel और Heer, Narrative Visualization (2010)](https://vis.stanford.edu/files/2010-Narrative-InfoVis.pdf)
- [Tversky और साथी, एनिमेशन पर (2002)](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf)

### लोग पेज कैसे पढ़ते हैं

- [Nielsen Norman Group, पढ़ने वाले कितना कम पढ़ते हैं](https://www.nngroup.com/articles/how-little-do-users-read/)
- [Nielsen Norman Group, स्क्रोल करना और ध्यान](https://www.nngroup.com/articles/scrolling-and-attention/)
- [Datawrapper, डेटा के चित्रों में लिखा पाठ](https://www.datawrapper.de/blog/text-in-data-visualizations/)

### छपे हुए चार्ट के उदाहरण

- [Financial Times, Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md)
- [Pew Research Center, छपे हुए चार्ट](https://www.pewresearch.org/short-reads/2026/08/19/after-a-long-fade-is-teen-summer-employment-in-the-us-rebounding/)
- [Our World in Data, छपे हुए चार्ट](https://ourworldindata.org/grapher/unemployment-rate-for-young-people)

</details>

<details>
<summary><strong>अक्षरों का डिज़ाइन (टाइपफ़ेस)</strong></summary>

दोनों टाइपफ़ेस वेबसाइट पर इस्तेमाल होने वाले लैटिन और देवनागरी अक्षरों तक सीमित करके वेबसाइट से ही दिए जाते हैं।

[Instrument Sans](https://github.com/Instrument/instrument-sans), Copyright 2022 The Instrument Sans Project Authors.

[Noto Sans Devanagari](https://github.com/notofonts/devanagari), Copyright 2022 The Noto Project Authors.

[SIL Open Font License 1.1](/fonts/OFL.txt)

</details>

<details>
<summary><strong>ओपन-सोर्स सॉफ़्टवेयर</strong></summary>

हर एक का अपना लाइसेंस है।

**वेबसाइट:** Astro, React, Tailwind CSS, Zod, clsx और tailwind-merge (MIT)।

**डेटा तैयार करने की कड़ी:** Python; Pydantic (MIT), pypdf और xlrd (BSD), certifi (MPL 2.0)।

**बनाना और जाँचना:** TypeScript और Playwright (Apache 2.0); Vitest, pytest, Ruff और Astro check (MIT);
Wrangler (MIT या Apache 2.0)।

</details>
`,
  licences: { code: "कोड का पूरा लाइसेंस", content: "लिखी सामग्री, चार्ट और तैयार आँकड़ों का पूरा लाइसेंस" },

  data: {
    "Gross monthly earnings of all employees, full-time, part-time and marginal, including special payments (nominal wage index).":
      "सभी कर्मचारियों की महीने की कुल कमाई (टैक्स से पहले): पूरे समय, आधे समय और छोटे-मोटे काम वाले, खास भुगतान समेत (नॉमिनल वेतन सूचकांक)।",
    "All-worker pay, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100. The office links the old and new survey over 2022 and says the break cannot be fully removed.":
      `${AW} संयुक्त राष्ट्र के श्रम संगठन (ILO) के आँकड़े 2022 में रुक जाते हैं। ${REBASED} सांख्यिकी कार्यालय ने 2022 में पुराने और नए सर्वे को आपस में जोड़ा है। पर उसका कहना है कि दोनों का फ़र्क पूरी तरह मिटाया नहीं जा सकता।`,
    "Rebased so that 2019 = 100. October 2025 was never collected, so 2026 is January to the newest quarter against the same months of 2019. 2025 is the bureau's own annual average.":
      `${REBASED} अक्टूबर 2025 के आँकड़े कभी जुटाए ही नहीं गए। इसलिए 2026 में जनवरी से सबसे नई तिमाही तक की तुलना 2019 के उन्हीं महीनों से है। 2025 का आँकड़ा ब्यूरो का अपना सालाना औसत है।`,
    "Pay after prices, all ages":
      "महँगाई घटाकर वेतन, सभी उम्र",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff. The 2026 figure is provisional.":
      `${A2229} ${REBASED} 2021: आँकड़ों को वज़न देने में पेशों का नया वर्गीकरण (SOC 2020) इस्तेमाल हुआ। ONS ने 2021 के आँकड़े पुराने और नए, दोनों पर छापे। 2020 और 2021 में अस्थायी छुट्टी पर भेजे गए कर्मचारी भी शामिल हैं। 2026 का आँकड़ा शुरुआती है, जो बदल सकता है।`,
    "Eurostat labour cost index, wages and salaries per hour worked, gross, all ages, industry, construction and services (NACE B to S), public sector included in most of them.":
      "यूरोस्टैट का श्रम लागत सूचकांक: हर घंटे काम का वेतन, टैक्स से पहले, सभी उम्र। उद्योग, निर्माण और सेवाएँ (NACE B से S तक), ज़्यादातर में सरकारी क्षेत्र भी शामिल।",
    "All-worker pay per hour, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      `${AWH} सर्वे 2021 और 2024 में बदला। ${REBASED}`,
    "All-worker pay per hour, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      `${AWH} ILO के आँकड़े 2020 में रुक जाते हैं। ${REBASED}`,
    "All-worker pay per hour, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.":
      `${AWH} 25–34 साल के ILO के आँकड़े आमदनी के सालाना सर्वे (EU-SILC) से आते हैं, जिनमें कुछ यूरो में हैं। ${REBASED}`,
    "All-worker pay per hour, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      `${AWH} सर्वे 2021 में बदला। ${REBASED}`,
    "National consumer price index. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent).":
      `${CPI} CPI-U में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता।`,
    "Rebased so that 2019 = 100. October 2025 was not collected; 2025 is the bureau's own annual average.":
      `${REBASED} अक्टूबर 2025 के आँकड़े नहीं जुटाए गए। 2025 का आँकड़ा ब्यूरो का अपना सालाना औसत है।`,
    "National consumer price index. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      `${CPI} कनाडा का CPI घर के मालिकों का खर्च सीधे गिनता है: होम लोन का ब्याज, घर दोबारा बनाने की लागत और प्रॉपर्टी टैक्स। इसलिए 2022-2023 में ब्याज दरें बढ़ीं तो सूचकांक भी ऊपर गया।`,
    "National consumer price index. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      `${CPI} चीन के CPI में घर के खर्च का वज़न कम है। अपने घर में रहने का खर्च अनुमानित किराये के रूप में गिना जाता है।`,
    "National consumer price index. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      `${CPI} जर्मनी के राष्ट्रीय CPI (VPI) में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता। यूरोपीय संघ का HICP इसे नहीं गिनता।`,
    "National consumer price index. Japan's CPI includes an imputed rent for owner-occupied homes.":
      `${CPI} जापान के CPI में अपने घर में रहने वालों के लिए अनुमानित किराया शामिल है।`,
    "National consumer price index. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      `${CPI} भारत का CPI घर का खर्च (किराया) सिर्फ़ शहरों में गिनता है। गाँवों के घरों का खर्च इसमें नहीं है।`,
    "Rebased so that 2019 = 100. The years before 2025 are MOSPI's own linked back series.":
      `${REBASED} 2025 से पहले के सालों के आँकड़े सांख्यिकी मंत्रालय (MoSPI) ने खुद पुरानी और नई शृंखला जोड़कर बनाए हैं।`,
    "National consumer price index. For the UK the index is CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      `${CPI} ब्रिटेन के लिए CPIH सूचकांक लिया गया है, जो अपने घर में रहने वालों का खर्च अनुमानित किराये के रूप में गिनता है। खबरों में CPI बताया जाता है, जिसमें यह खर्च नहीं होता (2025 के लिए 3.4%, जबकि यहाँ 3.9%)।`,
    "National consumer price index. French CPI leaves out owner-occupied housing.":
      `${CPI} फ़्रांस के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "National consumer price index. Italian CPI leaves out owner-occupied housing.":
      `${CPI} इटली के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "National consumer price index. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      `${CPI} IPCA में 16 इलाकों के वे शहरी परिवार आते हैं जिनकी कमाई 1 से 40 न्यूनतम वेतन के बीच है। इसमें सिर्फ़ किराया है, घर के मालिकों का खर्च नहीं।`,
    "National consumer price index. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      `${CPI} स्विट्ज़रलैंड के CPI में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता, इसलिए किराये का वज़न भारी है। अनिवार्य स्वास्थ्य बीमा का प्रीमियम इसमें नहीं है, जबकि वह तेज़ी से बढ़ा है।`,
    "National consumer price index. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      `${CPI} आयरलैंड का CPI घर के मालिकों का खर्च होम लोन के ब्याज के ज़रिये गिनता है। इसलिए 2022-2023 में ब्याज दरें बढ़ीं तो सूचकांक भी ऊपर गया। यूरोपीय संघ का HICP इस ब्याज को नहीं गिनता।`,
    "National consumer price index. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      `${CPI} ऑस्ट्रिया का राष्ट्रीय CPI घर के मालिकों के खर्च का कुछ हिस्सा गिनता है, पर घर की खरीद को नहीं।`,
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Austria's own 12-month change on the same month of 2025.":
      `${REBASED} 2026 के महीनों के आँकड़े ऑस्ट्रिया के सांख्यिकी कार्यालय के हैं: 2025 के उसी महीने से 12 महीने का बदलाव।`,
    "National consumer price index. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      `${CPI} नीदरलैंड के CPI में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता। यूरोपीय संघ का HICP इसे नहीं गिनता।`,
    "National consumer price index. Spanish CPI leaves out owner-occupied housing.":
      `${CPI} स्पेन के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "National consumer price index. Portuguese CPI leaves out owner-occupied housing.":
      `${CPI} पुर्तगाल के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "National consumer price index. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      `${CPI} स्वीडन का CPI घर के मालिकों का खर्च सीधे गिनता है, जिसमें होम लोन का ब्याज और घर की घिसावट भी है। इसलिए 2022-2023 में ब्याज दरें बढ़ीं तो सूचकांक भी ऊपर गया।`,
    "National consumer price index. Polish CPI leaves out owner-occupied housing.":
      `${CPI} पोलैंड के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "Rebased so that 2019 = 100. The months of 2026 are Statistics Poland's own 12-month change on the same month of 2025.":
      `${REBASED} 2026 के महीनों के आँकड़े पोलैंड के सांख्यिकी कार्यालय के हैं: 2025 के उसी महीने से 12 महीने का बदलाव।`,
    "BIS selected residential property prices, nominal, quarterly; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      `${BISQ} ${NAT} पुराने घर, प्रति घर, मौसमी उतार-चढ़ाव हटाकर (Federal Reserve, CoreLogic, NAR)।`,
    "BIS selected residential property prices, nominal, quarterly; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      `${BISQ} ${NAT} 2021 तक Residential Property Price Index, 2022 से MLS Home Price Index।`,
    "BIS selected residential property prices, nominal, quarterly; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      `${BISQ} ये आँकड़े 70 बड़े और मझोले शहरों के पुराने घरों के हैं (शहरों के NBS सूचकांकों से BIS की गणना)।`,
    "BIS selected residential property prices, nominal, quarterly; national: Destatis House Price Index, all dwellings.":
      `${BISQ} ${NAT} Destatis का घर कीमत सूचकांक, सभी तरह के घर।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (MLIT).":
      `${BISQ} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (MLIT)।`,
    "BIS selected residential property prices, nominal, quarterly; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      `${BISQ} ये आँकड़े पहले 10, फिर 18 शहरों के नए और पुराने घरों के हैं: 2022 की पहली तिमाही (Q1) तक 10 शहर, दूसरी तिमाही (Q2) से 18 शहर (RBI)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, per dwelling (ONS).":
      `${BISQ} ${NAT} सभी घर, प्रति घर (ONS)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (INSEE).":
      `${BISQ} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (INSEE)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      `${BISQ} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (बैंक ऑफ़ इटली, Istat)।`,
    "BIS selected residential property prices, nominal, quarterly; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      `${BISQ} ये आँकड़े महानगरों के नए और पुराने घरों के हैं (ब्राज़ील का केंद्रीय बैंक)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      `${BISQ} ${NAT} लोन से खरीदे गए सभी घर, गुणवत्ता का फ़र्क हटाकर (संघीय सांख्यिकी कार्यालय)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Central Statistics Office).":
      `${BISQ} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (केंद्रीय सांख्यिकी कार्यालय)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Central Bank of Austria).":
      `${BISQ} ${NAT} सभी घर (ऑस्ट्रिया का केंद्रीय बैंक)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      `${BISQ} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (नीदरलैंड का सांख्यिकी कार्यालय, NVM)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      `${BISQ} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (INE के आँकड़ों पर यूरोस्टैट)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings, based on sales (INE).":
      `${BISQ} ${NAT} सभी घर, बिक्री के आधार पर (INE)।`,
    "BIS selected residential property prices, nominal, quarterly; national: all dwellings (Statistics Sweden).":
      `${BISQ} ${NAT} सभी घर (स्वीडन का सांख्यिकी कार्यालय)।`,
    "BIS selected residential property prices, nominal, quarterly; national: new and existing flats only (Statistics Poland).":
      `${BISQ} ${NAT} सिर्फ़ नए और पुराने फ़्लैट (पोलैंड का सांख्यिकी कार्यालय)।`,
    "BLS CPI-U rent of primary residence, monthly.":
      "अमेरिका के श्रम सांख्यिकी ब्यूरो का CPI-U: मुख्य घर का किराया, हर महीने का।",
    "Statistics Canada CPI rent, monthly.":
      "कनाडा के सांख्यिकी कार्यालय का CPI किराया, हर महीने का।",
    "OECD CPI CP041 actual rentals for housing, national index, monthly.":
      "OECD का CPI CP041: घर का असल में दिया गया किराया, राष्ट्रीय सूचकांक, हर महीने का।",
    "Statistics Bureau CPI national rent (家賃), monthly.":
      "जापान के सांख्यिकी ब्यूरो के CPI का राष्ट्रीय किराया (家賃), हर महीने का।",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals. The 2012 base ends in December 2025 and is not chained to the 2024 base.":
      `${REBASED} यह घर के पूरे खर्च का आँकड़ा है, सिर्फ़ असल किराये (COICOP 04.1) का नहीं। 2012 आधार वाली शृंखला दिसंबर 2025 में खत्म होती है और उसे 2024 आधार वाली से जोड़ा नहीं गया है।`,
    "ONS CPI 04.1 actual rentals for housing, monthly.":
      "ब्रिटेन के सांख्यिकी कार्यालय (ONS) का CPI 04.1: घर का असल में दिया गया किराया, हर महीने का।",
    "Eurostat harmonised CPI CP041 actual rentals for housing, monthly.":
      "यूरोस्टैट का एक जैसे नियमों वाला CPI CP041: घर का असल में दिया गया किराया, हर महीने का।",
    "IBGE IPCA residential rent, monthly changes chained to an index.":
      "IBGE का IPCA घर किराया: हर महीने के बदलाव जोड़कर बनाया गया सूचकांक।",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest.":
      `${REBASED} आयरलैंड के लिए OECD के आँकड़े नहीं लिए गए, क्योंकि उनमें होम लोन का ब्याज भी शामिल है।`,
    "Rebased so that 2019 = 100. The national rent series the OECD carries stops at December 2025.":
      `${REBASED} OECD के पास जो राष्ट्रीय किराया आँकड़े हैं, वे दिसंबर 2025 पर रुक जाते हैं।`,
    "Yearly pay per full-time job":
      "पूरे समय की एक नौकरी का साल भर का वेतन",
    "OECD average annual wage: national-accounts wage bill per full-time-equivalent employee, gross, mean, all ages and sectors. Part-time work is counted as a share of a full-time job, so a shift to part-time does not lower it.":
      "OECD का औसत सालाना वेतन: देश के राष्ट्रीय खातों का कुल वेतन, पूरे समय के बराबर गिने गए हर कर्मचारी पर बाँटा हुआ। टैक्स से पहले, औसत, सभी उम्र और क्षेत्र। आधे समय के काम को पूरी नौकरी के हिस्से के रूप में गिना जाता है, इसलिए आधे समय का काम बढ़ने से यह आँकड़ा घटता नहीं।",
    "All-worker fallback, not 25-34: the survey changed in 2020, 2025. Rebased so that 2019 = 100.":
      `${FB} सर्वे 2020 और 2025 में बदला। ${REBASED}`,
    "Labour Force Survey: usual gross pay of employees, mean, full- and part-time, monthly as derived by the ILO.":
      "श्रम बल सर्वे: कर्मचारियों का आम तौर पर मिलने वाला औसत वेतन, टैक्स से पहले, पूरे और आधे समय वाले, ILO का निकाला हुआ महीने का आँकड़ा।",
    "Ages 25-34 from ILOSTAT. Rebased so that 2019 = 100.":
      `25–34 साल के आँकड़े ILOSTAT से। ${REBASED}`,
    "NBS average yearly wage of employed persons in urban NON-PRIVATE units (state, collective, joint-stock and foreign-invested units with 5 or more staff), gross, mean, all ages. Private firms, the self-employed and rural work are left out.":
      "चीन के सांख्यिकी ब्यूरो (NBS) का आँकड़ा: शहरों की गैर-निजी संस्थाओं (सरकारी, सामूहिक, साझा-शेयर और विदेशी निवेश वाली, 5 या ज़्यादा कर्मचारी) में काम करने वालों का साल का औसत वेतन, टैक्स से पहले, सभी उम्र। निजी कंपनियाँ, अपना काम करने वाले और गाँवों का काम इसमें शामिल नहीं हैं।",
    "All-worker fallback, not 25-34: no 25-34 pay series is published. 2020 and 2022 are read from the next year's release (figure minus its increase). Rebased so that 2019 = 100.":
      `${FB} 25–34 साल के वेतन के आँकड़े छपते ही नहीं। 2020 और 2022 के आँकड़े अगले साल की रिपोर्ट से निकाले गए हैं (आँकड़े में से उसकी बढ़ोतरी घटाकर)। ${REBASED}`,
    "All-worker fallback, not 25-34: the ILO series stops in 2022. Rebased so that 2019 = 100.":
      `${FB} ILO के आँकड़े 2022 में रुक जाते हैं। ${REBASED}`,
    "All-worker fallback, not 25-34: the ILO publishes no 25-34 earnings series. Rebased so that 2019 = 100.":
      `${FB} ILO 25–34 साल की कमाई के आँकड़े छापता ही नहीं। ${REBASED}`,
    "Periodic Labour Force Survey: earnings of employees (regular salaried and casual), mean. The self-employed, about half of Indian workers, are not in it.":
      "नियमित श्रम बल सर्वे (PLFS): वेतन वाले और दिहाड़ी कर्मचारियों की औसत कमाई। अपना काम करने वाले इसमें शामिल नहीं हैं, जबकि भारत के करीब आधे कामगार वही हैं।",
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100.":
      `${ILOKEPT} ${REBASED}`,
    "All-worker fallback, not 25-34: the ILO series has no 2019 figure. Rebased so that 2019 = 100.":
      `${FB} ILO के पास 2019 का आँकड़ा नहीं है। ${REBASED}`,
    "All-worker fallback, not 25-34: the survey changed in 2021, 2024. Rebased so that 2019 = 100.":
      `${FB} सर्वे 2021 और 2024 में बदला। ${REBASED}`,
    "All-worker fallback, not 25-34: the ILO series stops in 2020. Rebased so that 2019 = 100.":
      `${FB} ILO के आँकड़े 2020 में रुक जाते हैं। ${REBASED}`,
    "Continuous PNAD: usual gross pay of employees from the main job, mean, full- and part-time.":
      "लगातार चलने वाला PNAD सर्वे: मुख्य नौकरी से कर्मचारियों का आम तौर पर मिलने वाला औसत वेतन, टैक्स से पहले, पूरे और आधे समय वाले।",
    "All-worker fallback, not 25-34: the ILO's 25-34 figures come from a yearly income survey (EU-SILC), some of them in euros. Rebased so that 2019 = 100.":
      `${FB} 25–34 साल के ILO के आँकड़े आमदनी के सालाना सर्वे (EU-SILC) से आते हैं, जिनमें कुछ यूरो में हैं। ${REBASED}`,
    "All-worker fallback, not 25-34: the survey changed in 2021. Rebased so that 2019 = 100.":
      `${FB} सर्वे 2021 में बदला। ${REBASED}`,
    "World Bank consumer price index, annual average. CPI-U counts owners' housing costs as an imputed rent (owners' equivalent rent). The World Bank series ends in 2024; 2025 is carried forward with BLS CPI-U, the same index.":
      `${WB} CPI-U में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता। विश्व बैंक के आँकड़े 2024 तक हैं। 2025 का आँकड़ा उसी सूचकांक, यानी अमेरिकी श्रम सांख्यिकी ब्यूरो के CPI-U से आगे बढ़ाया गया है।`,
    "Rebased so that 2019 = 100. 2025 carried forward with BLS CPI-U (the World Bank series ends earlier).":
      `${REBASED} 2025 का आँकड़ा BLS CPI-U से आगे बढ़ाया गया (विश्व बैंक के आँकड़े पहले ही खत्म हो जाते हैं)।`,
    "World Bank consumer price index, annual average. Canada's CPI counts owners' costs directly: mortgage interest, replacement cost and property tax, so rate rises in 2022-2023 lifted it.":
      `${WB} कनाडा का CPI घर के मालिकों का खर्च सीधे गिनता है: होम लोन का ब्याज, घर दोबारा बनाने की लागत और प्रॉपर्टी टैक्स। इसलिए 2022-2023 में ब्याज दरें बढ़ीं तो सूचकांक भी ऊपर गया।`,
    "Rebased so that 2019 = 100.":
      REBASED,
    "World Bank consumer price index, annual average. China's CPI gives housing a small weight; owner-occupied housing enters as an imputed rent.":
      `${WB} चीन के CPI में घर के खर्च का वज़न कम है। अपने घर में रहने का खर्च अनुमानित किराये के रूप में गिना जाता है।`,
    "World Bank consumer price index, annual average. German national CPI (VPI) counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      `${WB} जर्मनी के राष्ट्रीय CPI (VPI) में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता। यूरोपीय संघ का HICP इसे नहीं गिनता।`,
    "World Bank consumer price index, annual average. Japan's CPI includes an imputed rent for owner-occupied homes.":
      `${WB} जापान के CPI में अपने घर में रहने वालों के लिए अनुमानित किराया शामिल है।`,
    "World Bank consumer price index, annual average. India's CPI prices housing (rents) in towns only; rural housing is not priced.":
      `${WB} भारत का CPI घर का खर्च (किराया) सिर्फ़ शहरों में गिनता है। गाँवों के घरों का खर्च इसमें नहीं है।`,
    "World Bank consumer price index, annual average. For the UK the World Bank carries CPIH, which counts owner-occupiers' housing costs as an imputed rent; the news quotes CPI, which leaves them out (3.4% against 3.9% for 2025).":
      `${WB} ब्रिटेन के लिए विश्व बैंक CPIH लेता है, जो अपने घर में रहने वालों का खर्च अनुमानित किराये के रूप में गिनता है। खबरों में CPI बताया जाता है, जिसमें यह खर्च नहीं होता (2025 के लिए 3.4%, जबकि यहाँ 3.9%)।`,
    "World Bank consumer price index, annual average. French CPI leaves out owner-occupied housing.":
      `${WB} फ़्रांस के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "World Bank consumer price index, annual average. Italian CPI leaves out owner-occupied housing.":
      `${WB} इटली के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "World Bank consumer price index, annual average. IPCA covers urban families in 16 areas earning 1 to 40 minimum wages; rent only, no owners' costs.":
      `${WB} IPCA में 16 इलाकों के वे शहरी परिवार आते हैं जिनकी कमाई 1 से 40 न्यूनतम वेतन के बीच है। इसमें सिर्फ़ किराया है, घर के मालिकों का खर्च नहीं।`,
    "World Bank consumer price index, annual average. Swiss CPI prices owner-occupied homes as a rental equivalent, so rents weigh heavily. Compulsory health-insurance premiums, which rose sharply, are not in it.":
      `${WB} स्विट्ज़रलैंड के CPI में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता, इसलिए किराये का वज़न भारी है। अनिवार्य स्वास्थ्य बीमा का प्रीमियम इसमें नहीं है, जबकि वह तेज़ी से बढ़ा है।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: existing dwellings, per dwelling, seasonally adjusted (Federal Reserve, CoreLogic, NAR).":
      `${BISY} ${NAT} पुराने घर, प्रति घर, मौसमी उतार-चढ़ाव हटाकर (Federal Reserve, CoreLogic, NAR)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Residential Property Price Index to 2021, MLS Home Price Index from 2022.":
      `${BISY} ${NAT} 2021 तक Residential Property Price Index, 2022 से MLS Home Price Index।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; 70 cities: existing homes in 70 large and medium cities (BIS from NBS city indexes).":
      `${BISY} ये आँकड़े 70 बड़े और मझोले शहरों के पुराने घरों के हैं (शहरों के NBS सूचकांकों से BIS की गणना)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: Destatis House Price Index, all dwellings.":
      `${BISY} ${NAT} Destatis का घर कीमत सूचकांक, सभी तरह के घर।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (MLIT).":
      `${BISY} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (MLIT)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; 10 cities, then 18: new and existing homes in 10 cities to 2022 Q1, 18 cities from 2022 Q2 (RBI).":
      `${BISY} ये आँकड़े पहले 10, फिर 18 शहरों के नए और पुराने घरों के हैं: 2022 की पहली तिमाही (Q1) तक 10 शहर, दूसरी तिमाही (Q2) से 18 शहर (RBI)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, per dwelling (ONS).":
      `${BISY} ${NAT} सभी घर, प्रति घर (ONS)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (INSEE).":
      `${BISY} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (INSEE)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Bank of Italy, Istat).":
      `${BISY} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (बैंक ऑफ़ इटली, Istat)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; metropolitan areas: new and existing homes in metropolitan areas (Central Bank of Brazil).":
      `${BISY} ये आँकड़े महानगरों के नए और पुराने घरों के हैं (ब्राज़ील का केंद्रीय बैंक)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted, homes bought with a loan (Federal Statistical Office).":
      `${BISY} ${NAT} लोन से खरीदे गए सभी घर, गुणवत्ता का फ़र्क हटाकर (संघीय सांख्यिकी कार्यालय)।`,
    "BLS CPI-U rent of primary residence, annual average.":
      "अमेरिका के श्रम सांख्यिकी ब्यूरो का CPI-U: मुख्य घर का किराया, साल का औसत।",
    "Statistics Canada CPI rent, annual mean of the monthly index.":
      "कनाडा के सांख्यिकी कार्यालय का CPI किराया, महीने के सूचकांक का सालाना औसत।",
    "OECD CPI CP041 actual rentals for housing, annual index.":
      "OECD का CPI CP041: घर का असल में दिया गया किराया, सालाना सूचकांक।",
    "Statistics Bureau CPI national rent (家賃), annual mean.":
      "जापान के सांख्यिकी ब्यूरो के CPI का राष्ट्रीय किराया (家賃), साल का औसत।",
    "2015-base and 2020-base files spliced on 2020, then rebased so that 2019 = 100.":
      "2015 आधार और 2020 आधार वाली फ़ाइलें 2020 पर जोड़ी गईं, फिर 2019 को 100 मानकर गिना गया।",
    "MOSPI CPI Housing group, Urban, All India. Rural Housing is unpublished.":
      "सांख्यिकी मंत्रालय (MoSPI) के CPI का आवास समूह, शहरी, पूरा भारत। गाँवों के आवास का आँकड़ा छपता ही नहीं।",
    "Rebased so that 2019 = 100. Housing, not COICOP 04.1 actual rentals.":
      `${REBASED} यह घर के पूरे खर्च का आँकड़ा है, सिर्फ़ असल किराये (COICOP 04.1) का नहीं।`,
    "ONS CPI 04.1 actual rentals for housing, annual index.":
      "ब्रिटेन के सांख्यिकी कार्यालय (ONS) का CPI 04.1: घर का असल में दिया गया किराया, सालाना सूचकांक।",
    "IBGE IPCA residential rent, monthly changes chained to an index, then annual mean.":
      "IBGE का IPCA घर किराया: हर महीने के बदलाव जोड़कर बनाया गया सूचकांक, फिर साल का औसत।",
    "Monthly changes chained from January 2019, then rebased so that 2019 = 100.":
      "जनवरी 2019 से हर महीने के बदलाव जोड़े गए, फिर 2019 को 100 मानकर गिना गया।",
    "Notary and land registry fees under the GNotKG fee law, about 1.5-2% of the price":
      "नोटरी और ज़मीन रजिस्ट्री की फ़ीस, GNotKG फ़ीस कानून के तहत, कीमत का करीब 1.5–2%",
    "Agent fee: by law (BGB sections 656c-656d) a buyer of a flat or house pays at most half; usually 3.57% of the price, VAT included, lower in some states (about 2.98% in Bremen and Hesse)":
      "एजेंट की फ़ीस: कानून (BGB धाराएँ 656c-656d) के मुताबिक फ़्लैट या घर का खरीदार ज़्यादा से ज़्यादा आधी फ़ीस देता है। आम तौर पर यह VAT समेत कीमत का 3.57% होती है, कुछ राज्यों में कम (ब्रेमेन और हेस्से में करीब 2.98%)",
    "Grunderwerbsteuer rate set by each state (Grunderwerbsteuergesetz section 11 and state laws)":
      "Grunderwerbsteuer (घर-ज़मीन खरीद पर टैक्स) की दर हर राज्य तय करता है (Grunderwerbsteuergesetz धारा 11 और राज्यों के कानून)",
    "Typical German initial repayment (Tilgung): 2% of the loan a year, on top of interest":
      "जर्मनी में आम तौर पर शुरू में मूलधन चुकाने की दर (Tilgung): ब्याज के अलावा हर साल लोन का 2%",
    "Our assumption: fixed for 10 years. The rate shown is for loans fixed for over 10 years; the borrower may leave after 10 years (BGB section 489)":
      "हमारा अनुमान: ब्याज दर 10 साल के लिए तय है। दिखाई गई दर 10 साल से ज़्यादा के लिए तय दर वाले लोन की है। लोन लेने वाला 10 साल बाद लोन से बाहर निकल सकता है (BGB धारा 489)",
    "Assumption: the seller pays the same agent fee as the buyer":
      "हमारा अनुमान: बेचने वाला भी एजेंट को उतनी ही फ़ीस देता है जितनी खरीदार",
    "Bank of England and FCA, policy statement PS19/26, October 2026: a loan of 4.5 times yearly pay before tax or more counts as high, and such loans should stay within 15% of new lending. Some lenders go higher for some buyers":
      "बैंक ऑफ़ इंग्लैंड और FCA, नीति बयान PS19/26, अक्टूबर 2026: टैक्स से पहले के साल भर के वेतन का 4.5 गुना या उससे बड़ा लोन ऊँचा माना जाता है। नए दिए जाने वाले लोन में ऐसे लोन 15% से ज़्यादा नहीं होने चाहिए। कुछ बैंक कुछ खरीदारों को इससे ज़्यादा भी देते हैं",
    "A 10% deposit. English Housing Survey 2025-26: 63% of first-time buyers put down less than 20%. 5% is possible at a higher rate":
      `10% डाउन पेमेंट। ${EHS} पहली बार घर खरीदने वालों में से 63% ने 20% से कम डाउन पेमेंट दिया। ऊँची ब्याज दर पर 5% भी हो सकता है`,
    "A 30-year loan. English Housing Survey 2025-26: 62% of first-time buyers with a mortgage took 30 years or more":
      `30 साल का लोन। ${EHS} पहली बार लोन लेकर घर खरीदने वालों में से 62% ने 30 साल या उससे ज़्यादा का लोन लिया`,
    "The Bank of England rate shown is for loans fixed for 5 years":
      "दिखाई गई बैंक ऑफ़ इंग्लैंड की दर 5 साल के लिए तय दर वाले लोन की है",
    "Assumption: agent and legal fees of about 2% of the price when selling":
      "हमारा अनुमान: बेचते समय एजेंट और कानूनी फ़ीस कीमत का करीब 2%",
    "The rate of the 30-year fixed mortgage never changes":
      "30 साल के तय दर वाले होम लोन की दर कभी नहीं बदलती",
    "US consumer regulator CFPB: consider keeping the mortgage at 28 to 35% of pay before tax":
      `${CFPB} की सलाह: होम लोन का खर्च टैक्स से पहले के वेतन के 28 से 35% के अंदर रखने पर विचार करें`,
    "The rate shown is for a mortgage fixed for 10 years":
      "दिखाई गई दर 10 साल के लिए तय दर वाले होम लोन की है",
    "Typical Swiss bank expectation: own funds of 20% of the price, as banks lend up to 80%":
      "स्विस बैंक आम तौर पर चाहते हैं कि कीमत का 20% आपका अपना पैसा हो, क्योंकि वे 80% तक ही लोन देते हैं",
    "Swiss Bankers Association minimum requirements for mortgages, recognised by the regulator FINMA: at least 10% own funds, measured on the value the bank accepts for the home; money from the workplace pension does not count towards it":
      `होम लोन के लिए ${SBA}, जिन्हें नियामक FINMA मानता है: कम से कम 10% अपना पैसा, घर की उस कीमत पर जिसे बैंक मानता है। नौकरी वाली पेंशन का पैसा इसमें नहीं गिना जाता`,
    "Swiss Bankers Association minimum requirements: the loan must fall to two thirds of the value the bank accepts for the home":
      `${SBA}: लोन घटकर बैंक की मानी हुई घर की कीमत के दो-तिहाई पर आना चाहिए`,
    "Swiss Bankers Association minimum requirements: two thirds must be reached within 15 years":
      `${SBA}: दो-तिहाई तक 15 साल के अंदर पहुँचना ज़रूरी है`,
    "Typical notary and land registry fees, about 0.2% (Zurich) to 0.7% of the price; set by each canton":
      "नोटरी और ज़मीन रजिस्ट्री की आम फ़ीस, कीमत का करीब 0.2% (ज़्यूरिख) से 0.7% तक; हर कैंटन (राज्य) खुद तय करता है",
    "Canton of Zurich: no property transfer tax since 2005":
      "ज़्यूरिख कैंटन: 2005 से प्रॉपर्टी ट्रांसफ़र टैक्स नहीं है",
    "Canton of Geneva registration duty (LDE art. 33): 3%; a rebate for lower-priced main homes (Casatax) is not counted":
      "जिनेवा कैंटन का रजिस्ट्रेशन शुल्क (LDE धारा 33): 3%; सस्ते मुख्य घर पर मिलने वाली छूट (Casatax) नहीं गिनी गई है",
    "Typical Swiss agent fee paid by the seller, 2-3% of the price":
      "स्विट्ज़रलैंड में बेचने वाला आम तौर पर एजेंट को कीमत का 2–3% देता है",
    "Most Indian home loans have a floating rate, which can change at any time":
      "भारत के ज़्यादातर होम लोन की ब्याज दर बदलती रहती है, यह कभी भी बदल सकती है",
    "Reserve Bank of India loan-to-value cap: up to 90% of the price for loans up to Rs 30 lakh":
      `${RBI} ₹30 लाख तक के लोन के लिए कीमत का 90% तक लोन`,
    "Reserve Bank of India loan-to-value cap: up to 80% for loans of Rs 30-75 lakh":
      `${RBI} ₹30–75 लाख के लोन के लिए 80% तक`,
    "Reserve Bank of India loan-to-value cap: up to 75% for loans above Rs 75 lakh":
      `${RBI} ₹75 लाख से ऊपर के लोन के लिए 75% तक`,
    "Income tax, new regime, tax year 2025-26: standard deduction for employees, taken off yearly pay before the bands":
      `${TAX} कर्मचारियों की मानक कटौती (स्टैंडर्ड डिडक्शन), जो टैक्स स्लैब लगाने से पहले साल के वेतन से घटाई जाती है`,
    "Income tax, new regime, tax year 2025-26: no tax up to Rs 12 lakh of taxable income; just above it, never more tax than the income over the limit":
      `${TAX} ₹12 लाख तक की कर योग्य आमदनी पर कोई टैक्स नहीं। आमदनी इससे थोड़ी ही ज़्यादा हो, तो टैक्स उस बढ़ी हुई रकम से ज़्यादा नहीं लगता`,
    "Health and education cess: 4% on top of the income tax":
      "स्वास्थ्य और शिक्षा उपकर (सेस): इनकम टैक्स के ऊपर 4%",
    "Assumption: agent fee of 2% when selling; no official figure found":
      "हमारा अनुमान: बेचते समय एजेंट की फ़ीस 2%; कोई सरकारी आँकड़ा नहीं मिला",
    "new housing loan, rate fixed over 10 years":
      "नया होम लोन, 10 साल से ज़्यादा के लिए तय दर",
    "loan of up to 75% of the price, rate fixed for 5 years":
      "कीमत के 75% तक का लोन, 5 साल के लिए तय दर",
    "mortgage with the rate fixed for 10 years":
      "10 साल के लिए तय दर वाला होम लोन",
    "new housing loan, average across commercial banks":
      "नया होम लोन, व्यावसायिक बैंकों का औसत",
    "average full-time job in the whole country":
      "पूरे देश की औसत पूरे समय की नौकरी",
    "average salaried job in a city of over a million":
      "दस लाख से ज़्यादा आबादी वाले शहर की औसत वेतन वाली नौकरी",
    "Current Population Survey: median usual weekly pay of full-time wage and salary workers aged 25 to 34, gross.":
      "करेंट पॉपुलेशन सर्वे: 25 से 34 साल के पूरे समय वाले वेतनभोगियों का हफ़्ते का बीच का (मीडियन) वेतन, टैक्स से पहले।",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100.":
      `${A2534} ${REBASED}`,
    "Basic Survey on Wage Structure: mean pay of full-time employees aged 25 to 34 at private firms of 10 or more, June pay times 12 plus bonuses.":
      "वेतन ढाँचे का बुनियादी सर्वे: 10 या ज़्यादा लोगों वाली निजी कंपनियों में 25 से 34 साल के पूरे समय वाले कर्मचारियों का औसत वेतन, जून के वेतन का 12 गुना और बोनस।",
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the ministry re-worked 2019 on it (all-age scheduled pay 306.0 thousand yen against 307.7 first published). The 2019 figure here is the first published one.":
      `${A2534} ${REBASED} 2020: अनुमान लगाने का नया तरीका आया। मंत्रालय ने 2019 को भी इसी से दोबारा गिना (सभी उम्र का तय वेतन 306.0 हज़ार येन, जबकि पहले 307.7 छपा था)। यहाँ 2019 के लिए पहली बार छपा आँकड़ा लिया गया है।`,
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2020: new estimation method; the 2019 figure here is the ministry's own re-working of 2019 on it.":
      `${A2534} ${REBASED} 2020: अनुमान लगाने का नया तरीका आया। यहाँ 2019 का आँकड़ा वह है जिसे मंत्रालय ने खुद नए तरीके से दोबारा गिना।`,
    "Ages 25-34 from the national statistics. Rebased so that 2019 = 100. 2023: new table: the survey's upper age limit rose from 66 to 68, which does not touch ages 25 to 34.":
      `${A2534} ${REBASED} 2023: नई तालिका आई, जिसमें सर्वे की ऊपरी उम्र सीमा 66 से बढ़कर 68 हुई। इसका 25 से 34 साल वालों पर कोई असर नहीं है।`,
    "Ages 25-34 from ILOSTAT, kept although the survey changed in 2025: there is no all-worker series to fall back on. Rebased so that 2019 = 100. It ends before 2025, when the survey changed with no link to the old figures.":
      `${ILOKEPT} ${REBASED} ये आँकड़े 2025 से पहले ही खत्म हो जाते हैं, क्योंकि 2025 में सर्वे बदला और पुराने आँकड़ों से कोई कड़ी नहीं जोड़ी गई।`,
    "Annual Survey of Hours and Earnings: median gross annual pay of full-time employees aged 22 to 29 in the same job for over a year.":
      "घंटों और कमाई का सालाना सर्वे: एक साल से ज़्यादा से उसी नौकरी में लगे 22 से 29 साल के पूरे समय वाले कर्मचारियों का साल का बीच का (मीडियन) वेतन, टैक्स से पहले।",
    "Ages 22-29 from the national statistics. Rebased so that 2019 = 100. 2021: new occupation classification (SOC 2020) used in weighting; ONS published 2021 on both the old and the new one. 2020 and 2021 include furloughed staff.":
      `${A2229} ${REBASED} 2021: आँकड़ों को वज़न देने में पेशों का नया वर्गीकरण (SOC 2020) इस्तेमाल हुआ। ONS ने 2021 के आँकड़े पुराने और नए, दोनों पर छापे। 2020 और 2021 में अस्थायी छुट्टी पर भेजे गए कर्मचारी भी शामिल हैं।`,
    "Salary structure statistics: mean monthly salary at full time of employees aged 25 to 34, all sectors.":
      "वेतन ढाँचे के आँकड़े: सभी क्षेत्रों में 25 से 34 साल के कर्मचारियों का पूरे समय के काम पर महीने का औसत वेतन।",
    "full-time employees in social insurance, trainees left out, median gross monthly pay times 12":
      "सामाजिक बीमा वाले पूरे समय के कर्मचारी (प्रशिक्षु छोड़कर), महीने के बीच के (मीडियन) वेतन का 12 गुना, टैक्स से पहले",
    "full-time employees aged 22 to 29, median gross annual pay (same job over a year)":
      "22 से 29 साल के पूरे समय वाले कर्मचारी, साल का बीच का (मीडियन) वेतन, टैक्स से पहले (एक साल से उसी नौकरी में)",
    "new conventional home-purchase loans, all terms (average contract rate, quarterly)":
      "घर खरीदने के नए सामान्य लोन, हर अवधि के (करार की औसत ब्याज दर, हर तिमाही)",
    "full-time wage and salary workers aged 25 to 34, median usual weekly pay times 52":
      "25 से 34 साल के पूरे समय वाले वेतनभोगी, हफ़्ते के बीच के (मीडियन) वेतन का 52 गुना",
    "employees aged up to 29, median gross monthly pay at full time, times 12":
      "29 साल तक के कर्मचारी, पूरे समय के काम पर महीने के बीच के (मीडियन) वेतन का 12 गुना, टैक्स से पहले",
    "Bureau of Labor Statistics":
      "अमेरिका का श्रम सांख्यिकी ब्यूरो",
    "Statistics Canada":
      "कनाडा का सांख्यिकी कार्यालय",
    "National Bureau of Statistics":
      "चीन का सांख्यिकी ब्यूरो",
    "Destatis":
      "Destatis",
    "Statistics Bureau":
      "जापान का सांख्यिकी ब्यूरो",
    "Statistics ministry (MoSPI)":
      "सांख्यिकी मंत्रालय (MoSPI)",
    "Office for National Statistics":
      "ब्रिटेन का सांख्यिकी कार्यालय",
    "Insee":
      "Insee",
    "Istat":
      "Istat",
    "IBGE":
      "IBGE",
    "Federal Statistical Office":
      "संघीय सांख्यिकी कार्यालय",
    "Rent":
      "किराया",
    "What owners’ homes would rent for":
      "अपने घर का उतना किराया, जितना किराये पर देने से मिलता",
    "Health insurance you buy":
      "खुद खरीदा स्वास्थ्य बीमा",
    "Buying a home":
      "घर खरीदना",
    "Home-loan interest":
      "होम लोन का ब्याज",
    "Owners’ real costs, with loan interest":
      "घर के मालिकों का असल खर्च, लोन के ब्याज समेत",
    "Health insurance":
      "स्वास्थ्य बीमा",
    "A cost for owners’ homes":
      "अपने घर का कुछ खर्च",
    "Private health insurance":
      "निजी स्वास्थ्य बीमा",
    "Public health insurance":
      "सरकारी स्वास्थ्य बीमा",
    "Rent, urban areas only":
      "किराया, सिर्फ़ शहरी इलाके",
    "What owners’ homes in urban areas would rent for":
      "शहरों में अपने घर का उतना किराया, जितना किराये पर देने से मिलता",
    "Housing in villages":
      "गाँवों में घर का खर्च",
    "Rural areas":
      "गाँव के इलाके",
    "People who live alone":
      "अकेले रहने वाले लोग",
    "Council tax":
      "काउंसिल टैक्स",
    "National Insurance":
      "नेशनल इंश्योरेंस",
    "Top-up health insurance":
      "अतिरिक्त (टॉप-अप) स्वास्थ्य बीमा",
    "Owners’ homes":
      "अपने घर",
    "Accident insurance":
      "दुर्घटना बीमा",
    "Private health plans":
      "निजी हेल्थ प्लान",
    "Yearly car tax":
      "सालाना कार टैक्स",
    "Extra hospital insurance":
      "अस्पताल का अतिरिक्त बीमा",
    "Compulsory health insurance":
      "अनिवार्य स्वास्थ्य बीमा",
    "What you pay yourself is in. What your employer pays is not.":
      "आप जो खुद देते हैं, वह गिना जाता है। आपकी कंपनी जो देती है, वह नहीं।",
    "Eye and dental care are in. Insurance is not.":
      "आँख और दाँत का इलाज गिना जाता है। बीमा नहीं।",
    "Private insurance is in. Public insurance is not.":
      "निजी बीमा गिना जाता है। सरकारी बीमा नहीं।",
    "What you pay into public insurance does not show.":
      "सरकारी बीमा में आप जो देते हैं, वह इसमें नहीं दिखता।",
    "A higher premium does not show.":
      "प्रीमियम बढ़े तो इसमें नहीं दिखता।",
    "Top-up insurance is in. Public insurance is not.":
      "टॉप-अप बीमा गिना जाता है। सरकारी बीमा नहीं।",
    "Accident insurance is in. We found nothing on the rest.":
      "दुर्घटना बीमा गिना जाता है। बाकी के बारे में हमें कुछ नहीं मिला।",
    "Private health plans are in.":
      "निजी हेल्थ प्लान गिने जाते हैं।",
    "Extra hospital insurance is in. The compulsory one is not.":
      "अस्पताल का अतिरिक्त बीमा गिना जाता है। अनिवार्य बीमा नहीं।",
    "Hourly pay in private firms":
      "निजी कंपनियों में हर घंटे का वेतन",
    "Weekly pay, all ages":
      "हफ़्ते का वेतन, सभी उम्र",
    "Private firms":
      "निजी कंपनियाँ",
    "All employees, bonuses included":
      "सभी कर्मचारी, बोनस समेत",
    "The labour ministry’s pay index":
      "श्रम मंत्रालय का वेतन सूचकांक",
    "Salaried men, 2017–18 to 2023–24":
      "नौकरीपेशा पुरुष, 2017–18 से 2023–24",
    "Average weekly pay":
      "हफ़्ते का औसत वेतन",
    "Take-home pay in private firms":
      "निजी कंपनियों में हाथ में आने वाला वेतन",
    "Pay set in union contracts":
      "यूनियन समझौतों में तय वेतन",
    "Pay from all jobs":
      "सभी नौकरियों से वेतन",
    "The same mix of jobs each year":
      "हर साल एक-सी नौकरियों के हिसाब से वेतन",
    "No prices were collected in October 2025: government shutdown.":
      "अक्टूबर 2025 में कीमतें जुटाई ही नहीं गईं: सरकारी कामकाज ठप था।",
    "It does not publish how much each item counts, says the IMF, so nobody outside can check.":
      "IMF के मुताबिक, वह यह नहीं बताता कि किस चीज़ को कितना वज़न मिलता है। इसलिए बाहर का कोई इसकी जाँच नहीं कर सकता।",
    "Until February 2026 its shopping list dated from 2011–12.":
      "फ़रवरी 2026 तक इसकी खरीदारी की सूची 2011–12 की थी।",
    "The news quotes a version without homeowners’ costs: 3.4% in 2025 alone.":
      "खबरों में वह आँकड़ा बताया जाता है जिसमें घर के मालिकों का खर्च नहीं होता: सिर्फ़ 2025 में 3.4%।",
    "Compulsory health insurance is left out.":
      "अनिवार्य स्वास्थ्य बीमा शामिल नहीं है।",
    "World Bank consumer price index, annual average. Ireland's CPI counts owners' costs through mortgage interest, so rate rises in 2022-2023 lifted it; the EU HICP leaves it out.":
      `${WB} आयरलैंड का CPI घर के मालिकों का खर्च होम लोन के ब्याज के ज़रिये गिनता है। इसलिए 2022-2023 में ब्याज दरें बढ़ीं तो सूचकांक भी ऊपर गया। यूरोपीय संघ का HICP इस ब्याज को नहीं गिनता।`,
    "World Bank consumer price index, annual average. Austria's national CPI counts part of owner-occupiers' costs, but not the purchase of a home.":
      `${WB} ऑस्ट्रिया का राष्ट्रीय CPI घर के मालिकों के खर्च का कुछ हिस्सा गिनता है, पर घर की खरीद को नहीं।`,
    "World Bank consumer price index, annual average. Dutch CPI counts owner-occupied homes as a rental equivalent; the EU HICP does not.":
      `${WB} नीदरलैंड के CPI में अपने घर में रहने वालों का खर्च, उतने किराये के बराबर गिना जाता है जितना उस घर को किराये पर देने से मिलता। यूरोपीय संघ का HICP इसे नहीं गिनता।`,
    "World Bank consumer price index, annual average. Spanish CPI leaves out owner-occupied housing.":
      `${WB} स्पेन के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "World Bank consumer price index, annual average. Portuguese CPI leaves out owner-occupied housing.":
      `${WB} पुर्तगाल के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "World Bank consumer price index, annual average. Sweden's CPI counts owners' costs directly, mortgage interest and depreciation among them, so rate rises in 2022-2023 lifted it.":
      `${WB} स्वीडन का CPI घर के मालिकों का खर्च सीधे गिनता है, जिसमें होम लोन का ब्याज और घर की घिसावट भी है। इसलिए 2022-2023 में ब्याज दरें बढ़ीं तो सूचकांक भी ऊपर गया।`,
    "World Bank consumer price index, annual average. Polish CPI leaves out owner-occupied housing.":
      `${WB} पोलैंड के CPI में अपने घर में रहने का खर्च शामिल नहीं है।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Central Statistics Office).":
      `${BISY} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (केंद्रीय सांख्यिकी कार्यालय)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Central Bank of Austria).":
      `${BISY} ${NAT} सभी घर (ऑस्ट्रिया का केंद्रीय बैंक)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Statistics Netherlands, NVM).":
      `${BISY} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (नीदरलैंड का सांख्यिकी कार्यालय, NVM)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, quality-adjusted (Eurostat on INE data).":
      `${BISY} ${NAT} सभी घर, गुणवत्ता का फ़र्क हटाकर (INE के आँकड़ों पर यूरोस्टैट)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings, based on sales (INE).":
      `${BISY} ${NAT} सभी घर, बिक्री के आधार पर (INE)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: all dwellings (Statistics Sweden).":
      `${BISY} ${NAT} सभी घर (स्वीडन का सांख्यिकी कार्यालय)।`,
    "BIS selected residential property prices, nominal, annual mean of four quarters; national: new and existing flats only (Statistics Poland).":
      `${BISY} ${NAT} सिर्फ़ नए और पुराने फ़्लैट (पोलैंड का सांख्यिकी कार्यालय)।`,
    "Eurostat HICP CP041 actual rentals for housing, annual index.":
      "यूरोस्टैट का HICP CP041: घर का असल में दिया गया किराया, सालाना सूचकांक।",
    "Rebased so that 2019 = 100. The OECD series is not used for Ireland: it also contains mortgage interest (148.6 in 2025, against 133.6 for rents alone).":
      `${REBASED} आयरलैंड के लिए OECD के आँकड़े नहीं लिए गए, क्योंकि उनमें होम लोन का ब्याज भी शामिल है (2025 में 148.6, जबकि सिर्फ़ किराये का 133.6)।`,
    "Our assumption: the loan payment at most 35% of take-home pay. No law sets a limit. Deutsche Bundesbank, Financial Stability Report 2025: new loans take 31% of income on average":
      "हमारा अनुमान: लोन की किस्त हाथ में आने वाले वेतन के 35% से ज़्यादा न हो। कोई कानून सीमा तय नहीं करता। जर्मनी का केंद्रीय बैंक (Deutsche Bundesbank), वित्तीय स्थिरता रिपोर्ट 2025: नए लोन में औसतन आमदनी का 31% जाता है",
    "Our assumption: own funds of 20% of the price, plus all buying costs. Deutsche Bundesbank, Financial Stability Report 2025: buyers put in a little more than a fifth on average":
      "हमारा अनुमान: कीमत का 20% आपका अपना पैसा, और ऊपर से खरीद का सारा खर्च। जर्मनी का केंद्रीय बैंक (Deutsche Bundesbank), वित्तीय स्थिरता रिपोर्ट 2025: खरीदार औसतन पाँचवें हिस्से से थोड़ा ज़्यादा खुद लगाते हैं",
    "Our assumption: above 40% of take-home pay is too much. No law sets a limit; the regulator BaFin (notice 12/2026) counts 41% of new loans above 40% of income":
      "हमारा अनुमान: हाथ में आने वाले वेतन का 40% से ज़्यादा जाए तो यह बहुत है। कोई कानून सीमा तय नहीं करता। नियामक BaFin (सूचना 12/2026) के मुताबिक 41% नए लोन में किस्त आमदनी के 40% से ऊपर है",
    "new home loans to households, all fixation periods (annualised agreed rate)":
      "परिवारों को नए होम लोन, ब्याज दर तय रहने की सभी अवधियाँ (सालाना तय दर)",
    "average full-time wage, all ages":
      "पूरे समय की नौकरी का औसत वेतन, सभी उम्र",
    "Our assumption, used for every country that sets no such rule: the loan payment at most 35% of take-home pay":
      "हमारी धारणा, हर उस देश के लिए जिसका अपना नियम नहीं है: लोन की किस्त हाथ में आने वाले वेतन के 35% से ज़्यादा नहीं",
    "Our assumption, used for every country that sets no such rule: above 40% of take-home pay is too much":
      "हमारी धारणा, हर उस देश के लिए जिसका अपना नियम नहीं है: हाथ में आने वाले वेतन के 40% से ज़्यादा बहुत है",
    "Our assumption, used for every country that sets no such rule: own funds of 20% of the price, plus the buying costs":
      "हमारी धारणा, हर उस देश के लिए जिसका अपना नियम नहीं है: कीमत का 20% अपना पैसा, साथ में खरीद का खर्च",
    "Our assumption, used for every country that sets no such rule: a loan over 25 years, repaid in equal monthly amounts":
      "हमारी धारणा, हर उस देश के लिए जिसका अपना नियम नहीं है: 25 साल का लोन, हर महीने बराबर किस्तों में चुकाया गया",
    "Our assumption, used for every country that sets no such rule: the rate stays the same for the first 5 years":
      "हमारी धारणा, हर उस देश के लिए जिसका अपना नियम नहीं है: पहले 5 साल ब्याज दर वही रहती है",
    "Our assumption, used for every country that sets no such rule: taxes and fees when buying of about 5% of the price; the real figure depends on the region and the home":
      "हमारी धारणा, हर उस देश के लिए जिसका अपना नियम नहीं है: खरीदते समय टैक्स और फ़ीस कीमत का लगभग 5%; असली रकम इलाके और घर पर निर्भर है",
    "Assumption: agent and legal fees of about 3% of the price when selling":
      "धारणा: बेचते समय एजेंट और कानूनी फ़ीस कीमत का लगभग 3%",
    "Assumption: prices and rents rise with the central bank's inflation goal (European Central Bank, Riksbank, Bank of Canada and Bank of Japan 2%, Narodowy Bank Polski 2.5%, Banco Central do Brasil 3%; China: the government's consumer price goal of about 2%)":
      "धारणा: कीमतें और किराये केंद्रीय बैंक के महंगाई लक्ष्य के साथ बढ़ते हैं (यूरोपीय सेंट्रल बैंक, रिक्सबैंक, बैंक ऑफ़ कनाडा और बैंक ऑफ़ जापान 2%, पोलैंड का नेशनल बैंक 2.5%, ब्राज़ील का सेंट्रल बैंक 3%; चीन: सरकार का लगभग 2% का कीमत लक्ष्य)",
    "new real-estate loans to households, market and regulated rates, without the inflation or reference-rate adjustment added to the balance":
      "परिवारों को नए रियल एस्टेट लोन, बाज़ार और नियंत्रित दरें, बकाया में जुड़ने वाले महंगाई या संदर्भ दर के समायोजन के बिना",
    "people aged 25 to 39 with work, average usual monthly earnings from the main job, times 12":
      "25 से 39 साल के काम करने वाले लोग, मुख्य काम से आम मासिक कमाई का औसत, गुणा 12",
    "new uninsured mortgage, rate fixed for 5 years or more":
      "नया बिना बीमा वाला होम लोन, दर 5 साल या ज़्यादा के लिए तय",
    "new personal housing loans (weighted average, quarter's last month)":
      "नए निजी होम लोन (भारित औसत, तिमाही का आख़िरी महीना)",
    "average wage in urban non-private units (state and large firms in towns), all ages":
      "शहरी ग़ैर-निजी इकाइयों में औसत वेतन (शहरों में सरकारी और बड़ी कंपनियाँ), सभी उम्र",
    "employees aged 25 to 34, part-time and part-year included, mean gross yearly earnings":
      "25 से 34 साल के कर्मचारी, अंशकालिक और साल के कुछ हिस्से वाले शामिल, सालाना कुल कमाई का औसत",
    "High Council for Financial Stability (HCSF), decision D-HCSF-2021-7, binding since January 2022: loan payments, insurance included, at most 35% of net income":
      "वित्तीय स्थिरता की उच्च परिषद (HCSF), निर्णय D-HCSF-2021-7, जनवरी 2022 से बाध्यकारी: बीमा सहित लोन की किस्तें शुद्ध आय के 35% से ज़्यादा नहीं",
    "HCSF decision D-HCSF-2021-7: banks may go above 35% for only 20% of their new loans, mostly first homes; we count 35% as the limit":
      "HCSF निर्णय D-HCSF-2021-7: बैंक अपने नए लोन में से सिर्फ़ 20% में 35% से ऊपर जा सकते हैं, ज़्यादातर पहले घर के लिए; हम 35% को सीमा मानते हैं",
    "Our assumption: French banks usually ask for about 10% of the price as own funds, enough to pay the notary fees":
      "हमारी धारणा: फ़्रांस के बैंक आम तौर पर कीमत का लगभग 10% अपना पैसा माँगते हैं, जो नोटरी फ़ीस के लिए काफ़ी है",
    "HCSF decision D-HCSF-2021-7: at most 25 years (27 for a new home)":
      "HCSF निर्णय D-HCSF-2021-7: ज़्यादा से ज़्यादा 25 साल (नए घर के लिए 27)",
    "Most French home loans have a rate fixed for the whole loan (Banque de France)":
      "फ़्रांस के ज़्यादातर होम लोन की दर पूरे लोन के लिए तय रहती है (बैंक ऑफ़ फ़्रांस)",
    "Notaires de France: buying an older home costs about 7% to 8% of the price in transfer taxes and notary fees (about 2% to 3% for a new home)":
      "नोटेयर्स दे फ़्रांस: पुराना घर खरीदने पर ट्रांसफ़र टैक्स और नोटरी फ़ीस में कीमत का लगभग 7% से 8% लगता है (नए घर पर लगभग 2% से 3%)",
    "Our assumption: an agent's fee of about 5% of the price when selling":
      "हमारी धारणा: बेचते समय एजेंट की फ़ीस कीमत का लगभग 5%",
    "Central Bank of Ireland mortgage measures: first-time buyers may borrow up to 90% of the price":
      "सेंट्रल बैंक ऑफ़ आयरलैंड के होम लोन नियम: पहली बार खरीदने वाले कीमत का 90% तक उधार ले सकते हैं",
    "Our assumption: a 30-year loan, common for first-time buyers in Ireland":
      "हमारी धारणा: 30 साल का लोन, जो आयरलैंड में पहली बार खरीदने वालों में आम है",
    "Our assumption: the rate is fixed for 4 years":
      "हमारी धारणा: दर 4 साल के लिए तय है",
    "Our assumption: legal, valuation and survey fees of about 1% of the price":
      "हमारी धारणा: कानूनी, मूल्यांकन और जाँच फ़ीस कीमत का लगभग 1%",
    "Our assumption: agent and legal fees of about 2% of the price when selling":
      "हमारी धारणा: बेचते समय एजेंट और कानूनी फ़ीस कीमत का लगभग 2%",
    "Central Bank of Ireland mortgage measures (since January 2023): first-time buyers may borrow up to 4 times their yearly pay before tax; banks may go higher for some loans":
      "सेंट्रल बैंक ऑफ़ आयरलैंड के होम लोन नियम (जनवरी 2023 से): पहली बार खरीदने वाले टैक्स से पहले की सालाना कमाई का 4 गुना तक उधार ले सकते हैं; कुछ लोन में बैंक ज़्यादा दे सकते हैं",
    "Irish stamp duty on homes (Revenue): 1% up to €1 million":
      "घरों पर आयरलैंड का स्टांप शुल्क (रेवेन्यू): 10 लाख यूरो तक 1%",
    "full-time employees aged 25 to 34, private firms of 10 or more: mean June pay times 12 plus bonuses":
      "25 से 34 साल के पूरे समय के कर्मचारी, 10 या ज़्यादा लोगों वाली निजी कंपनियाँ: जून का औसत वेतन गुणा 12, साथ में बोनस",
    "people aged 25 to 34 with a wage, part-time and part-year included, median yearly wage":
      "25 से 34 साल के वेतन पाने वाले लोग, अंशकालिक और साल के कुछ हिस्से वाले शामिल, सालाना वेतन का बीच का आंकड़ा",
    "Our assumption: the loan payment at most 35% of take-home pay. Dutch lenders follow tables set each year by the government (Nibud housing-cost ratios) by income and rate; they are not modelled here":
      "हमारी धारणा: लोन की किस्त हाथ में आने वाले वेतन के 35% से ज़्यादा नहीं। नीदरलैंड्स के बैंक सरकार की हर साल तय तालिकाओं (Nibud आवास खर्च अनुपात) को आय और दर के हिसाब से मानते हैं; वे यहाँ नहीं जोड़ी गई हैं",
    "Dutch mortgage rules (Tijdelijke regeling hypothecair krediet): a loan of up to 100% of the home's value; the buying costs come from savings":
      "नीदरलैंड्स के होम लोन नियम (Tijdelijke regeling hypothecair krediet): घर की कीमत के 100% तक लोन; खरीद का खर्च बचत से आता है",
    "Revenue Agency property market observatory and Italian Banking Association (Rapporto Immobiliare 2026): a home counts as affordable when the loan payment takes at most 30% of a household's disposable income. No law sets a limit":
      "इटली के राजस्व विभाग की संपत्ति बाज़ार वेधशाला और इटली का बैंकिंग संघ (Rapporto Immobiliare 2026): घर तब किफ़ायती माना जाता है जब लोन की किस्त परिवार की खर्च-योग्य आमदनी के 30% से ज़्यादा न हो। कोई कानून सीमा तय नहीं करता",
    "Our assumption: above 35% of take-home pay is too much; Italian banks usually stop at about a third of income":
      "हमारा अनुमान: टेक-होम वेतन के 35% से ज़्यादा बहुत है; इटली के बैंक आम तौर पर आमदनी के लगभग एक-तिहाई पर रुक जाते हैं",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): in 2025 loans covered about 79% of the value of the homes bought with one, so buyers brought about a fifth themselves":
      "इटली के राजस्व विभाग की संपत्ति बाज़ार वेधशाला (Rapporto Immobiliare 2026): 2025 में लोन से खरीदे गए घरों की कीमत का लगभग 79% लोन से आया, यानी खरीदारों ने लगभग पाँचवाँ हिस्सा ख़ुद लगाया",
    "Revenue Agency property market observatory (Rapporto Immobiliare 2026): new home loans ran 25.6 years on average in 2025":
      "इटली के राजस्व विभाग की संपत्ति बाज़ार वेधशाला (Rapporto Immobiliare 2026): 2025 में नए होम लोन औसतन 25.6 साल के थे",
    "Our estimate: about 6% of the price. A first home bought from a private seller pays 2% registration tax on its land-registry value, usually far below the price, plus €50 mortgage and €50 cadastral tax (Revenue Agency); notary fees of about 1.5% to 2.5%; and an agent's fee of about 3% plus VAT, which in Italy the buyer pays too. A second home pays 9%; a new first home bought from a builder pays VAT of 4% instead":
      "हमारा अनुमान: कीमत का लगभग 6%। किसी निजी विक्रेता से खरीदा गया पहला घर अपने भूमि-रिकॉर्ड मूल्य पर 2% रजिस्ट्री टैक्स देता है, जो आम तौर पर कीमत से काफ़ी कम होता है, साथ में €50 बंधक टैक्स और €50 कैडस्ट्रल टैक्स (राजस्व विभाग); नोटरी फ़ीस लगभग 1.5% से 2.5%; और एजेंट की फ़ीस लगभग 3% और VAT, जो इटली में खरीदार भी देता है। दूसरा घर 9% देता है; बिल्डर से खरीदा गया नया पहला घर इसकी जगह 4% VAT देता है",
    "Our assumption: an agent's fee of about 3% plus 22% VAT when selling":
      "हमारा अनुमान: बेचते समय एजेंट की फ़ीस लगभग 3% और 22% VAT",
    "Our assumption: the loan payment at most 35% of take-home pay. Japan Housing Finance Agency, Flat 35: all loan payments at most 35% of yearly pay before tax (30% below ¥4 million); private banks set their own tests":
      "हमारा अनुमान: लोन की किस्त टेक-होम वेतन के 35% तक। Japan Housing Finance Agency, Flat 35: सभी लोन की किस्तें टैक्स से पहले के सालाना वेतन के 35% तक (¥4 मिलियन से कम पर 30%); निजी बैंक अपने परीक्षण ख़ुद तय करते हैं",
    "Japan Housing Finance Agency, Flat 35: a home loan of up to 35 years, the usual length in Japan":
      "Japan Housing Finance Agency, Flat 35: 35 साल तक का होम लोन, जापान में आम अवधि",
    "Our estimate: about 7% of the price for a pre-owned flat. The agent's fee is at most 3% of the price plus ¥60,000 plus consumption tax (Ministry of Land, Infrastructure, Transport and Tourism ceiling); registration and licence tax, real estate acquisition tax and stamp duty are charged on the assessed value, below the price (National Tax Agency); loan fees and insurance come on top":
      "हमारा अनुमान: पुराने फ़्लैट के लिए कीमत का लगभग 7%। एजेंट की फ़ीस अधिकतम कीमत का 3% + ¥60,000 + उपभोग कर है (भूमि, अवसंरचना, परिवहन और पर्यटन मंत्रालय की सीमा); पंजीकरण और लाइसेंस टैक्स, अचल संपत्ति अधिग्रहण टैक्स और स्टांप ड्यूटी आँके गए मूल्य पर लगते हैं, जो कीमत से कम होता है (राष्ट्रीय कर एजेंसी); लोन फ़ीस और बीमा अलग से",
    "Our assumption: the agent's fee when selling, at most 3% plus ¥60,000 plus consumption tax":
      "हमारा अनुमान: बेचते समय एजेंट की फ़ीस, अधिकतम 3% + ¥60,000 + उपभोग कर",
    "Dutch tax law (Wet IB 2001, art. 3.119c): mortgage interest is deductible only on a loan repaid in full within 30 years. The deduction itself is not counted here":
      "नीदरलैंड्स का टैक्स कानून (Wet IB 2001, धारा 3.119c): ब्याज की छूट सिर्फ़ उस लोन पर है जो 30 साल में पूरा चुकाया जाए। यह छूट यहाँ नहीं गिनी गई है",
    "Our assumption: the rate is fixed for 10 years, the most common Dutch choice":
      "हमारी धारणा: दर 10 साल के लिए तय है, नीदरलैंड्स में सबसे आम चुनाव",
    "Our assumption: notary, valuation and advice fees of about 1% of the price":
      "हमारी धारणा: नोटरी, मूल्यांकन और सलाह फ़ीस कीमत का लगभग 1%",
    "Our assumption: agent fees of about 1.5% of the price when selling":
      "हमारी धारणा: बेचते समय एजेंट फ़ीस कीमत का लगभग 1.5%",
    "Dutch transfer tax (Wet op belastingen van rechtsverkeer, art. 14): 2% on a home the buyer will live in":
      "नीदरलैंड्स का ट्रांसफ़र टैक्स (Wet op belastingen van rechtsverkeer, धारा 14): जिस घर में खरीदार खुद रहेगा उस पर 2%",
    "Dutch transfer tax, starters' exemption 2026 (art. 15, first paragraph, under p): a buyer under 35 pays none on a first home worth up to €555,000":
      "नीदरलैंड्स का ट्रांसफ़र टैक्स, नए खरीदारों की छूट 2026 (धारा 15, पहला पैरा, p): 35 साल से कम उम्र का खरीदार 5,55,000 यूरो तक के पहले घर पर कुछ नहीं देता",
    "employees aged 25 to 34, mean monthly salary at full time, times 12":
      "25 से 34 साल के कर्मचारी, पूरे समय पर औसत मासिक वेतन, गुणा 12",
    "Assumption: prices and rents rise with the central bank's inflation goal (euro area, US and UK 2%, India 4%, Switzerland under 2%, taken as 1%)":
      "हमारा अनुमान: कीमतें और किराया केंद्रीय बैंक के महँगाई लक्ष्य जितना बढ़ेंगे (यूरो क्षेत्र, अमेरिका और ब्रिटेन 2%, भारत 4%, स्विट्ज़रलैंड का लक्ष्य 2% से कम है, उसे 1% माना गया)",
    "Assumption: savings left in the bank earn one point more than prices rise":
      "हमारा अनुमान: बैंक में रखी बचत महँगाई से एक अंक ज़्यादा कमाती है",
    "Assumption: upkeep costs 1% of the price a year":
      "अनुमान: रखरखाव पर हर साल कीमत का 1% खर्च होता है",
    "Legal work, about £1,540 for a buyer (UK government, home buying and selling reform consultation). A survey and lender fees are not included":
      "कानूनी काम, खरीदार के लिए करीब £1,540 (ब्रिटेन सरकार का घर खरीद-बिक्री सुधार पर परामर्श)। सर्वे और बैंक की फ़ीस इसमें शामिल नहीं",
    "fixed-rate loan to buy a home, insured by the government (FHA)":
      "घर खरीदने का तय दर वाला लोन, जिसका बीमा सरकार करती है (FHA)",
    "US consumer regulator CFPB, home loan toolkit: housing payment (loan, tax, insurance) at or below 28% of pay before tax":
      `${CFPB}, होम लोन की गाइड: घर के लिए महीने का भुगतान (लोन, टैक्स, बीमा) टैक्स से पहले के वेतन का 28% या उससे कम हो`,
    "US consumer regulator CFPB: with 20% down, a conventional loan needs no private mortgage insurance":
      `${CFPB}: 20% डाउन पेमेंट देने पर सामान्य लोन में निजी होम लोन बीमा की ज़रूरत नहीं`,
    "US consumer regulator CFPB: closing costs are usually 2-5% of the price; we use 3%":
      `${CFPB}: सौदा पूरा करने का खर्च आम तौर पर कीमत का 2–5% होता है; हमने 3% लिया है`,
    "A 30-year loan with a fixed rate, the most common US home loan":
      "30 साल का तय दर वाला लोन, अमेरिका का सबसे आम होम लोन",
    "US consumer regulator CFPB, debt-to-income tool: the housing payment and all other monthly debts together at most 36% of pay before tax":
      `${CFPB}, कर्ज़ और आमदनी का हिसाब लगाने वाला टूल: घर के लिए महीने का भुगतान और महीने के बाकी सारे कर्ज़ मिलाकर टैक्स से पहले के वेतन के 36% से ज़्यादा न हों`,
    "Agent commission when selling: 5-6% of the price up to 2024, says the US Department of Justice; we use 6%":
      "अमेरिका के न्याय विभाग के मुताबिक, 2024 तक घर बेचने पर एजेंट का कमीशन कीमत का 5–6% था; हमने 6% लिया है",
    "Federal Office for Housing, on Swiss banks' usual limit: housing costs, counted at the test rate below, at most a third of pay before tax":
      `${FOH} यह सीमा रखते हैं: घर का खर्च, नीचे बताई जाँच वाली दर पर गिना हुआ, टैक्स से पहले के वेतन के एक-तिहाई से ज़्यादा न हो`,
    "Federal Office for Housing, on Swiss banks' usual test: whether you could still pay at a rate of about 5%":
      `${FOH} यह जाँचते हैं कि ब्याज दर करीब 5% हो जाए तब भी आप किस्त दे पाएँगे या नहीं`,
    "Federal Office for Housing, on Swiss banks' usual allowance for upkeep and running costs: 1% of the price a year":
      `${FOH} रखरखाव और घर चलाने का खर्च हर साल कीमत का 1% मानते हैं`,
    "Our assumption: loan payments at most 50% of take-home pay. No official limit was found":
      "हमारा अनुमान: लोन की किस्तें हाथ में आने वाले वेतन के 50% से ज़्यादा न हों। कोई सरकारी सीमा नहीं मिली",
    "Stamp duty and registration together, 5-7% of the price (NITI Aayog, the government's policy institute, December 2025); each state sets its own. We use the top of the range":
      "स्टांप ड्यूटी और रजिस्ट्रेशन मिलाकर कीमत का 5–7% (सरकार की नीति संस्था, नीति आयोग, दिसंबर 2025); हर राज्य अपनी दर तय करता है। हमने सबसे ऊँची दर ली है",
    "Our assumption: a 20-year loan":
      "हमारा अनुमान: 20 साल का लोन",
    "Central Statistics Office":
      "केंद्रीय सांख्यिकी कार्यालय",
    "Hourly pay in industry and services":
      "उद्योग और सेवाओं में हर घंटे का वेतन",
    "Statistics Austria":
      "ऑस्ट्रिया का सांख्यिकी कार्यालय",
    "Statistics Netherlands":
      "नीदरलैंड का सांख्यिकी कार्यालय",
    "Top-up insurance is in. The compulsory one is not.":
      "टॉप-अप बीमा गिना जाता है। अनिवार्य बीमा नहीं।",
    "Statistics Spain (INE)":
      "स्पेन का सांख्यिकी कार्यालय (INE)",
    "Statistics Portugal":
      "पुर्तगाल का सांख्यिकी कार्यालय",
    "Statistics Sweden":
      "स्वीडन का सांख्यिकी कार्यालय",
    "Statistics Poland":
      "पोलैंड का सांख्यिकी कार्यालय",
    "Act on Tax on Civil Law Transactions (art. 7): 2% transfer tax on secondary-market purchases. First-time buyers are exempt under art. 9 pkt 17 since 31 August 2023; primary-market purchases carry VAT instead":
      "सिविल कानून लेन-देन पर टैक्स का कानून (अनुच्छेद 7): पुराने घरों की खरीद पर 2% हस्तांतरण टैक्स। 31 अगस्त 2023 से पहली बार घर खरीदने वालों को अनुच्छेद 9 pkt 17 के तहत छूट है; नए घरों की खरीद पर इसके बजाय VAT (मूल्यवर्धित टैक्स) लगता है",
    "Andalusia property transfer tax on resale homes: 7% (reduced 3.5% exists for qualifying under-35 buyers up to price caps)":
      "अंडालूसिया, पुराने घरों पर संपत्ति हस्तांतरण टैक्स: 7% (पात्र 35 से कम उम्र के खरीदारों के लिए तय कीमत सीमा तक 3.5% की घटी दर है)",
    "Assumption: prices and rents rise with the Bank of Canada's 2% inflation-control target midpoint":
      "अनुमान: कीमतें और किराये बैंक ऑफ़ कनाडा के 2% महँगाई नियंत्रण लक्ष्य के मध्य बिंदु के साथ बढ़ते हैं",
    "Assumption: prices and rents rise with the National Bank of Poland's continuous inflation target (2.5%)":
      "अनुमान: कीमतें और किराये पोलैंड के राष्ट्रीय बैंक के निरंतर महँगाई लक्ष्य (2.5%) के साथ बढ़ते हैं",
    "Assumption: prices and rents rise with the Riksbank inflation target of 2% a year":
      "अनुमान: कीमतें और किराये स्वीडन के केंद्रीय बैंक रिक्सबैंक के 2% सालाना महँगाई लक्ष्य के साथ बढ़ते हैं",
    "Assumption: prices and rents rise with the euro-area central bank inflation goal (2%)":
      "अनुमान: कीमतें और किराये यूरो क्षेत्र के केंद्रीय बैंक के 2% महँगाई लक्ष्य के साथ बढ़ते हैं",
    "Assumption: prices and rents rise with the euro-area inflation goal (2%)":
      "अनुमान: कीमतें और किराये यूरो क्षेत्र के 2% महँगाई लक्ष्य के साथ बढ़ते हैं",
    "Assumption: typical Austrian seller estate-agent commission (3% plus 20% VAT)":
      "अनुमान: ऑस्ट्रिया में विक्रेता का आम प्रॉपर्टी एजेंट कमीशन (3% और 20% VAT)",
    "Assumption: typical Canadian seller brokerage commission and legal costs, about 5% of the price":
      "अनुमान: कनाडा में विक्रेता का आम ब्रोकरेज कमीशन और कानूनी खर्च, कीमत का लगभग 5%",
    "Assumption: typical estate-agent fee paid by the seller in Poland (no statutory rate)":
      "अनुमान: पोलैंड में विक्रेता द्वारा दी जाने वाली आम प्रॉपर्टी एजेंट फ़ीस (कोई कानूनी दर नहीं)",
    "Assumption: typical estate-agent fee paid by the seller in Spain (about 3-5% plus VAT; no statutory rate)":
      "अनुमान: स्पेन में विक्रेता द्वारा दी जाने वाली आम प्रॉपर्टी एजेंट फ़ीस (लगभग 3–5% और VAT; कोई कानूनी दर नहीं)",
    "Assumption: typical estate-agent fee paid by the seller when selling":
      "अनुमान: बेचते समय विक्रेता द्वारा दी जाने वाली आम प्रॉपर्टी एजेंट फ़ीस",
    "Assumption: typical estate-agent fee paid by the seller when selling (no statutory rate)":
      "अनुमान: बेचते समय विक्रेता द्वारा दी जाने वाली आम प्रॉपर्टी एजेंट फ़ीस (कोई कानूनी दर नहीं)",
    "Assumption: typical legal, title insurance and closing disbursements (about CAD 1,500)":
      "अनुमान: आम कानूनी खर्च, मालिकाना बीमा और समापन फ़ीस (लगभग 1,500 CAD)",
    "Assumption: upkeep allowance of 1% of price a year (tenant-owned flats also pay a monthly association fee)":
      "अनुमान: रखरखाव के लिए कीमत का सालाना 1% (सहकारी फ़्लैट में मासिक सोसायटी शुल्क भी लगता है)",
    "Austrian mortgages mix fixed and variable terms; the European Central Bank rate shown covers all fixation periods":
      "ऑस्ट्रिया के होम लोन में तय और बदलने वाली, दोनों तरह की ब्याज अवधि होती है; दिखाई गई यूरोपीय सेंट्रल बैंक की दर सभी तय-ब्याज अवधियों को समेटती है",
    "Banco de España prudence guideline: monthly debt payments (mortgage plus other debts) should stay within 30-35% of net monthly income; no statutory cap applies":
      "स्पेन के केंद्रीय बैंक (Banco de España) की सावधानी वाली सलाह: मासिक कर्ज़ किस्तें (होम लोन और अन्य कर्ज़) मासिक शुद्ध आय के 30–35% के भीतर रहनी चाहिए; कोई कानूनी सीमा लागू नहीं है",
    "Banco de Portugal macroprudential guideline: average new-loan maturity convergence target of 30 years. Maximum allowed maturity is 40 years for borrowers aged 35 or under and 35 years for borrowers over 35 (Recommendation n. 1/2026)":
      "पुर्तगाल के केंद्रीय बैंक की वित्तीय स्थिरता वाली सलाह: नए लोनों की औसत अवधि को 30 साल के लक्ष्य तक लाना। अधिकतम अवधि 35 साल या कम उम्र के उधारकर्ताओं के लिए 40 साल और 35 से ऊपर वालों के लिए 35 साल है (सिफ़ारिश सं. 1/2026)",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026 (effective 1 August 2026): limit on debt payments lowered from 50% to 45% of net monthly income, with up to 10% of new lending volume per half-year permitted above the limit as documented exceptions":
      "पुर्तगाल के केंद्रीय बैंक, वित्तीय स्थिरता सिफ़ारिश सं. 1/2026 (1 अगस्त 2026 से लागू): कर्ज़ किस्तों की सीमा मासिक शुद्ध आय के 50% से घटाकर 45% की गई; हर छमाही में नए लोन का 10% तक लिखित अपवाद के रूप में इस सीमा से ऊपर दिया जा सकता है",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: loans of at most 90% of the home's value for a main residence (80% for other purposes), measured on the lower of purchase price and bank valuation":
      "पुर्तगाल के केंद्रीय बैंक, वित्तीय स्थिरता सिफ़ारिश सं. 1/2026: मुख्य घर के लिए लोन घर के मूल्य का अधिकतम 90% (अन्य कामों के लिए 80%), जो खरीद मूल्य और बैंक मूल्यांकन में से कम पर गिना जाता है",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 35 years where the oldest borrower is over 35":
      "पुर्तगाल के केंद्रीय बैंक, वित्तीय स्थिरता सिफ़ारिश सं. 1/2026: जहाँ सबसे उम्रदराज उधारकर्ता 35 से ऊपर हो, वहाँ अधिकतम अवधि 35 साल",
    "Banco de Portugal, Macroprudential Recommendation n. 1/2026: maximum maturity of 40 years where the oldest borrower is aged 35 or under":
      "पुर्तगाल के केंद्रीय बैंक, वित्तीय स्थिरता सिफ़ारिश सं. 1/2026: जहाँ सबसे उम्रदराज उधारकर्ता 35 साल या उससे कम उम्र का हो, वहाँ अधिकतम अवधि 40 साल",
    "Bank of Canada rate shown is for residential mortgages fixed for 5 years and over":
      "दिखाई गई बैंक ऑफ़ कनाडा की दर 5 साल या उससे ज़्यादा तय ब्याज वाले आवासीय होम लोन के लिए है",
    "Bizkaia (Basque Country) property transfer tax on residential homes: 4% (2.5% reduced rate exists for qualifying main homes/families)":
      "बिज़काया (बास्क देश), रिहायशी घरों पर संपत्ति हस्तांतरण टैक्स: 4% (पात्र मुख्य घरों और परिवारों के लिए 2.5% की घटी दर है)",
    "Buyer's purchase-deed notary fee (Real Decreto 1426/1989), land registry fee (Real Decreto 1427/1989), paperwork agency and appraisal under Law 5/2019 (the bank pays the loan deed, its registry, paperwork agency and stamp duty); typically about 1.0-1.5% of the price":
      "खरीदार की खरीद-डीड की नोटरी फ़ीस (Real Decreto 1426/1989), भूमि रजिस्ट्री फ़ीस (Real Decreto 1427/1989), कानून 5/2019 के तहत कागज़ी कार्रवाई एजेंसी और मूल्यांकन (लोन डीड, उसकी रजिस्ट्री, कागज़ी कार्रवाई एजेंसी और स्टांप ड्यूटी बैंक भरता है); आम तौर पर कीमत का लगभग 1.0–1.5%",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: housing costs at most 39% of gross household income. We hold only the loan payment at the test rate against it; property tax and heating, which the official test adds, have no official figure for each city and are left out, so the real limit is lower":
      "कनाडा बंधक और आवास निगम की बीमाशुदा होम लोन सीमा: घर का खर्च परिवार की सकल आय का अधिकतम 39%। हम इस सीमा से केवल जाँच दर पर लोन की किस्त मिलाते हैं; प्रॉपर्टी टैक्स और हीटिंग, जिन्हें आधिकारिक जाँच जोड़ती है, का हर शहर के लिए कोई आधिकारिक आंकड़ा नहीं है और वे छोड़ दिए गए हैं, इसलिए असली सीमा इससे कम है",
    "Canada Mortgage and Housing Corporation insured-mortgage limit: total debt service (housing costs plus all other debts) at most 44% of gross household income":
      "कनाडा बंधक और आवास निगम की बीमाशुदा होम लोन सीमा: कुल कर्ज़ सेवा (आवास खर्च और बाकी सभी कर्ज़) परिवार की सकल आय का अधिकतम 44%",
    "Casa Pronta one-stop deed service (Institute of Registries and Notary) statutory fee: EUR 700 for purchase plus mortgage registration (EUR 375 for purchase only), single property; does not include bank appraisal or mortgage arrangement fees":
      "Casa Pronta की एक ही जगह पर डीड वाली सेवा (रजिस्ट्री और नोटरी संस्थान) की कानूनी फ़ीस: एक संपत्ति की खरीद और लोन रजिस्ट्री पर 700 EUR (सिर्फ़ खरीद पर 375 EUR); इसमें बैंक मूल्यांकन या लोन प्रोसेसिंग फ़ीस शामिल नहीं है",
    "Catalonia property transfer tax on resale homes, by slices of the price: 10% up to EUR 600,000 (11% EUR 600,000-900,000, 12% EUR 900,000-1,500,000, 13% over EUR 1,500,000; reduced 5% exists for qualifying under-35 buyers)":
      "कैटेलोनिया, पुराने घरों पर संपत्ति हस्तांतरण टैक्स, कीमत के हिस्सों के हिसाब से: 600,000 EUR तक 10% (600,000–900,000 EUR पर 11%, 900,000–1,500,000 EUR पर 12%, 1,500,000 EUR से ऊपर 13%; पात्र 35 से कम उम्र के खरीदारों के लिए 5% की घटी दर है)",
    "Comunidad de Madrid property transfer tax on resale homes: 6% (a 10% rebate on tax applies for main homes up to EUR 250,000, not modelled)":
      "मैड्रिड क्षेत्र, पुराने घरों पर संपत्ति हस्तांतरण टैक्स: 6% (250,000 EUR तक के मुख्य घरों के टैक्स पर 10% छूट मिलती है, जो यहाँ शामिल नहीं है)",
    "Comunitat Valenciana property transfer tax on resale homes: 9% from 1 June 2026 (Law 5/2025; 11% over EUR 1,000,000; reduced 6% exists for qualifying under-35 buyers)":
      "वेलेंसिया क्षेत्र, पुराने घरों पर संपत्ति हस्तांतरण टैक्स: 1 जून 2026 से 9% (कानून 5/2025; 1,000,000 EUR से ऊपर 11%; पात्र 35 से कम उम्र के खरीदारों के लिए 6% की घटी दर है)",
    "Equivalent linear term at the statutory 2% annual amortisation above 70% of the home's value (no statutory final maturity; amortisation drops to 1% between 50% and 70% and to 0% at or below 50%)":
      "कीमत के 70% से ऊपर लोन पर 2% सालाना अनिवार्य चुकौती से बनने वाली समतुल्य अवधि (कोई कानूनी अंतिम अवधि नहीं; 50–70% पर चुकौती 1% और 50% तक 0% होती है)",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending: supervisory maximum maturity benchmark of 35 years":
      "ऑस्ट्रिया का वित्तीय बाज़ार प्राधिकरण, होम लोन पर परिपत्र 02/2025: निगरानी के लिए अधिकतम 35 साल की अवधि का मानक",
    "Austrian Financial Market Authority, Circular 02/2025 on home lending (26 June 2025, after the binding home-lending regulation expired on 30 June 2025): non-binding supervisory benchmark of 40% debt-service-to-net-income (including 13th/14th salaries); banks may deviate with documented credit assessment":
      "ऑस्ट्रिया का वित्तीय बाज़ार प्राधिकरण, होम लोन पर परिपत्र 02/2025 (26 जून 2025, बाध्यकारी होम लोन नियम 30 जून 2025 को खत्म होने के बाद): निगरानी का गैर-बाध्यकारी मानक कि कर्ज़ किस्तें शुद्ध आय (13वें/14वें वेतन सहित) के 40% तक हों; बैंक लिखित क्रेडिट जाँच के साथ इससे अलग निर्णय ले सकते हैं",
    "Federal insured-mortgage purchase price cap (raised from CAD 1.0M to CAD 1.5M effective Dec 15, 2024)":
      "बीमाशुदा होम लोन की संघीय कीमत सीमा (15 दिसंबर 2024 से 10 लाख CAD से बढ़ाकर 15 लाख CAD की गई)",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 1: 1.1% land-register ownership entry fee (temporary main-home exemption expired 30 June 2026); a 1.2% lien fee also applies on any mortgage registered":
      "न्यायालय शुल्क कानून (Gerichtsgebührengesetz), शुल्क मद 9 lit. b Z 1: भूमि रजिस्टर में मालिकाना हक़ दर्ज करने की 1.1% फ़ीस (मुख्य घर की अस्थायी छूट 30 जून 2026 को समाप्त हुई); किसी भी दर्ज बंधक पर 1.2% गिरवी फ़ीस भी लगती है",
    "Court Fees Act (Gerichtsgebührengesetz), tariff item 9 lit. b Z 4: 1.2% land-register mortgage lien fee on the registered lien amount (temporary main-home exemption expired 30 June 2026)":
      "न्यायालय शुल्क कानून (Gerichtsgebührengesetz), शुल्क मद 9 lit. b Z 4: भूमि रजिस्टर में दर्ज गिरवी राशि पर 1.2% बंधक फ़ीस (मुख्य घर की अस्थायी छूट 30 जून 2026 को समाप्त हुई)",
    "Real Estate Transfer Tax Act 1987 (Grunderwerbsteuergesetz) s.7: standard real estate transfer tax of 3.5% of the purchase price":
      "संपत्ति हस्तांतरण टैक्स कानून 1987 (Grunderwerbsteuergesetz) धारा 7: खरीद मूल्य का 3.5% सामान्य संपत्ति हस्तांतरण टैक्स",
    "National Statistics Institute, mortgage statistics (2025-2026): about 63-64% of new residential mortgages are fixed-rate for the full term; the European Central Bank rate shown covers all fixations":
      "राष्ट्रीय सांख्यिकी संस्थान के होम लोन आँकड़े (2025–2026): लगभग 63–64% नए रिहायशी होम लोन पर पूरी अवधि के लिए ब्याज दर तय होती है; दिखाई गई यूरोपीय सेंट्रल बैंक की दर सभी तय-ब्याज अवधियों को समेटती है",
    "National Statistics Institute, mortgage statistics (2025-2026): average term of newly originated residential mortgages is about 25 years (up to 30 years standard maximum)":
      "राष्ट्रीय सांख्यिकी संस्थान के होम लोन आँकड़े (2025–2026): नए रिहायशी होम लोन की औसत अवधि लगभग 25 साल है (सामान्य अधिकतम 30 साल तक)",
    "Immobilienmaklerverordnung maximum buyer commission above EUR 48,448.52: 3% plus 20% VAT = 3.6% (when an agent is involved)":
      "Immobilienmaklerverordnung (प्रॉपर्टी एजेंट नियम) के अनुसार 48,448.52 EUR से ऊपर खरीदार का अधिकतम कमीशन: 3% और 20% VAT = 3.6% (एजेंट शामिल होने पर)",
    "Stamp duty (Imposto do Selo, General Stamp Duty Table item 1.1): 0.8% on acquisition price (or the property's tax value if higher). Exempt up to EUR 330,539 for eligible first-home buyers aged 35 or under under the young buyers' relief (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025). Separate 0.6% stamp duty on mortgage principal (>5 yr) is not included in the acquisition share":
      "स्टांप ड्यूटी (Imposto do Selo, सामान्य स्टांप ड्यूटी तालिका, मद 1.1): खरीद मूल्य (या ज़्यादा हो तो संपत्ति के टैक्स मूल्य) पर 0.8%। युवा खरीदारों की राहत (IMT Jovem; Decreto-Lei n. 48-A/2024, Lei n. 73-A/2025) के तहत पहली बार घर खरीदने वाले 35 साल या कम उम्र के पात्र खरीदारों को 330,539 EUR तक छूट है। लोन मूलधन (>5 साल) पर अलग 0.6% स्टांप ड्यूटी खरीद वाले हिस्से में शामिल नहीं है",
    "In Spain the seller normally pays the estate-agent commission on resale homes; no statutory fee is imposed on buyers":
      "स्पेन में पुराने घरों पर प्रॉपर्टी एजेंट कमीशन आम तौर पर विक्रेता देता है; खरीदारों पर कोई कानूनी फ़ीस नहीं है",
    "Polish Financial Supervision Authority, Recommendation S (7.2): recommended repayment term and mandatory creditworthiness-test cap of 25 years (contracts may run up to 35 years, but affordability must still pass on a 25-year schedule)":
      "पोलैंड के वित्तीय निगरानी प्राधिकरण की सिफ़ारिश S (7.2): लोन चुकाने की सलाह दी गई अवधि और क्रेडिट क्षमता जाँच की अनिवार्य सीमा 25 साल (करार 35 साल तक के हो सकते हैं, पर किस्त भरने की क्षमता 25 साल के हिसाब से ही पास होनी चाहिए)",
    "Polish Financial Supervision Authority, Recommendation S (Resolution 242/2023): loans standardly capped at 80% of the home's value (20% deposit); 90% (10% deposit) allowed only with additional collateral or insurance for the portion above 80%":
      "पोलैंड के वित्तीय निगरानी प्राधिकरण की सिफ़ारिश S (प्रस्ताव 242/2023): आम तौर पर लोन घर के मूल्य के 80% तक सीमित (20% डाउन पेमेंट); 90% (10% डाउन पेमेंट) की अनुमति केवल तब, जब 80% से ऊपर के हिस्से पर अतिरिक्त गारंटी या बीमा हो",
    "Polish Financial Supervision Authority, Recommendation S: prudential guideline on debt payments against income, typically 40-50% of net income tested with an interest-rate stress buffer; we use 40% conservatively":
      "पोलैंड के वित्तीय निगरानी प्राधिकरण की सिफ़ारिश S: आय के मुकाबले कर्ज़ किस्तों पर सावधानी वाली सलाह, आम तौर पर शुद्ध आय का 40–50%, जिसे ब्याज दर बढ़ने की गुंजाइश के साथ जाँचा जाता है; हम सावधानी से 40% लेते हैं",
    "Lag (2026:226) om begränsning av bostadskrediter § 4 (in force 1 April 2026): loans for buying a home may cover at most 90% of market value (raised from 85%; top-ups capped at 80% under § 5)":
      "Lag (2026:226) om begränsning av bostadskrediter (होम लोन सीमा कानून) § 4 (1 अप्रैल 2026 से लागू): घर खरीदने का लोन बाज़ार मूल्य का अधिकतम 90% हो सकता है (पहले 85%; अतिरिक्त लोन § 5 के तहत 80% तक सीमित)",
    "Lag (2026:226) § 7: loans above 70% of market value must be repaid by at least 2% a year (1% between 50% and 70%); the former extra 1% debt-to-income surcharge above 4.5 times gross pay was repealed on 1 April 2026":
      "Lag (2026:226) § 7: बाज़ार मूल्य के 70% से ऊपर के लोन हर साल कम से कम 2% चुकाने होंगे (50% से 70% के बीच 1%); सकल वेतन के 4.5 गुना से ऊपर के कर्ज़ पर पहले लगने वाली अतिरिक्त 1% चुकौती की शर्त 1 अप्रैल 2026 को हटा दी गई",
    "Lantmäteriet lagfart stamp duty for freehold houses (småhus) only: 1.5% of price (or tax value if higher) plus 825 SEK fee; does not apply to tenant-owned flats":
      "Lantmäteriet की lagfart स्टांप ड्यूटी केवल स्वतंत्र मकानों (småhus) पर: कीमत (या ज़्यादा हो तो टैक्स मूल्य) का 1.5% और 825 SEK फ़ीस; सहकारी फ़्लैट पर लागू नहीं",
    "Lantmäteriet pantbrev stamp duty for new mortgage deeds on freehold houses (småhus) only: 2.0% of new deed amount plus 375 SEK fee; does not apply to tenant-owned flats":
      "Lantmäteriet की pantbrev स्टांप ड्यूटी केवल स्वतंत्र मकानों (småhus) के नए बंधक दस्तावेज़ों पर: नए दस्तावेज़ की राशि का 2.0% और 375 SEK फ़ीस; सहकारी फ़्लैट पर लागू नहीं",
    "Maximum notary tariff under Ministry of Justice Regulation of 28 June 2004 (Dz.U. 2024 poz. 1566): PLN 1,010 + 0.4% above PLN 60,000 (up to PLN 1,000,000) plus 23% VAT and court registration fees (~0.5% typical estimate)":
      "न्याय मंत्रालय के 28 जून 2004 के नियम (Dz.U. 2024 poz. 1566) के तहत अधिकतम नोटरी शुल्क: 1,010 PLN + 60,000 PLN से ऊपर की राशि पर 0.4% (1,000,000 PLN तक), साथ में 23% VAT और कोर्ट रजिस्ट्री फ़ीस (लगभग 0.5% का आम अनुमान)",
    "Minimum insured down payment on the first CAD 500,000 of the purchase price (Canada Mortgage and Housing Corporation and federal rules)":
      "खरीद मूल्य के पहले 500,000 CAD पर न्यूनतम बीमाशुदा डाउन पेमेंट (कनाडा बंधक और आवास निगम और संघीय नियम)",
    "Minimum insured down payment on the portion from CAD 500,000 to CAD 1,500,000 (effective Dec 15, 2024)":
      "500,000 से 1,500,000 CAD के हिस्से पर न्यूनतम बीमाशुदा डाउन पेमेंट (15 दिसंबर 2024 से लागू)",
    "Most Swedish home loans carry a 3-month variable rate; the European Central Bank series shown covers all fixation periods":
      "स्वीडन के ज़्यादातर होम लोन पर 3 महीने की बदलने वाली ब्याज दर होती है; दिखाई गई यूरोपीय सेंट्रल बैंक की श्रृंखला सभी तय-ब्याज अवधियों को समेटती है",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): 2 percentage points added to the contract rate when contract rate + 2% exceeds 5.25%":
      "वित्तीय संस्थान अधीक्षक कार्यालय की गाइडलाइन B-20 की न्यूनतम योग्यता दर (तनाव जाँच): जब करार दर + 2% 5.25% से ऊपर हो, तो करार दर में 2 प्रतिशत अंक जोड़े जाते हैं",
    "Office of the Superintendent of Financial Institutions, Guideline B-20 minimum qualifying rate (stress test): the greater of the mortgage contract rate plus 2% or the 5.25% floor":
      "वित्तीय संस्थान अधीक्षक कार्यालय की गाइडलाइन B-20 की न्यूनतम योग्यता दर (तनाव जाँच): लोन की करार दर जमा 2% या 5.25% की न्यूनतम दर में से जो अधिक हो",
    "Our assumption: no statutory payment-to-income cap exists in Sweden; banks run a stressed disposable-income test (kvar-att-leva-på). 40% of take-home pay is used as an estimate":
      "हमारा अनुमान: स्वीडन में आय के मुकाबले किस्त की कोई कानूनी सीमा नहीं है; बैंक तनाव जाँच करके देखते हैं कि खर्च के लिए कितनी आय बचती है (kvar-att-leva-på)। अनुमान के रूप में हाथ में आने वाले वेतन का 40% लिया गया है",
    "Polish mortgages are variable or periodically fixed (typically 5 years); the European Central Bank rate shown covers all fixation periods":
      "पोलैंड के होम लोन पर ब्याज दर बदलने वाली या कुछ समय के लिए तय (आम तौर पर 5 साल) होती है; दिखाई गई यूरोपीय सेंट्रल बैंक की दर सभी तय-ब्याज अवधियों को समेटती है",
    "Portuguese mortgages are predominantly variable or mixed-rate; the European Central Bank rate shown covers all fixation periods":
      "पुर्तगाल के होम लोन मुख्यतः बदलने वाली या मिश्रित ब्याज दर पर होते हैं; दिखाई गई यूरोपीय सेंट्रल बैंक की दर सभी तय-ब्याज अवधियों को समेटती है",
    "Real Decreto 716/2009 (implementing Law 2/1981): eligible covered-bond residential mortgages generally lend up to 80% of appraised value, so buyers typically bring a 20% deposit plus buying costs":
      "Real Decreto 716/2009 (कानून 2/1981 को लागू करने वाला): कवर्ड बॉन्ड के लिए पात्र होम लोन आम तौर पर मूल्यांकन मूल्य के 80% तक मिलते हैं, इसलिए खरीदार आम तौर पर 20% डाउन पेमेंट और खरीद खर्च खुद लाते हैं",
    "Standard 25-year amortization for uninsured/conventional loans; 30 years is available for first-time buyers and new builds on insured mortgages since Dec 15, 2024":
      "बिना बीमा वाले/सामान्य होम लोन के लिए 25 साल की मानक अवधि; 15 दिसंबर 2024 से बीमाशुदा लोन पर पहली बार घर खरीदने वालों और नए बने मकानों के लिए 30 साल उपलब्ध हैं",
    "Standard uninsured conventional mortgage down payment of 20%. With mortgage insurance from the Canada Mortgage and Housing Corporation (homes up to CAD 1.5M since Dec 15, 2024): 5% on the first CAD 500,000 and 10% on CAD 500,000 to 1,500,000":
      "बिना बीमा वाले सामान्य होम लोन पर मानक 20% डाउन पेमेंट। कनाडा बंधक और आवास निगम के होम लोन बीमा के साथ (15 दिसंबर 2024 से 15 लाख CAD तक के घर): पहले 500,000 CAD पर 5% और 500,000 से 1,500,000 CAD पर 10%",
    "Typical buyer assumption: 20% own funds plus buying costs. Circular 02/2025 of the Austrian Financial Market Authority sets a benchmark of loans up to 90% of the home's value (10% minimum own funds plus buying costs), and Austrian banks commonly ask for 20%":
      "खरीदार का आम अनुमान: 20% अपना पैसा और खरीद खर्च। ऑस्ट्रिया के वित्तीय बाज़ार प्राधिकरण के परिपत्र 02/2025 में लोन घर के मूल्य के 90% तक का मानक है (कम से कम 10% अपना पैसा और खरीद खर्च), और ऑस्ट्रियाई बैंक आम तौर पर 20% माँगते हैं",
    "Typical lawyer/notary contract drafting and escrow fee, about 1.5-2.0% of the price plus 20% VAT; we use 2.0%":
      "करार लिखने और एस्क्रो की आम वकील/नोटरी फ़ीस, कीमत का लगभग 1.5–2.0% और 20% VAT; हम 2.0% उपयोग करते हैं",
    "Typical tenant-owned flat (bostadsrätt) association fees in 2026: transfer fee 2.5% of price base amount (1,480 SEK) plus pledge fee 1.0% (592 SEK). No lagfart or pantbrev stamp duty applies to tenant-owned flats":
      "सहकारी फ़्लैट (bostadsrätt) के 2026 के आम सोसायटी शुल्क: हस्तांतरण फ़ीस कीमत आधार राशि का 2.5% (1,480 SEK) और गिरवी फ़ीस 1.0% (592 SEK)। सहकारी फ़्लैट पर lagfart या pantbrev स्टांप ड्यूटी नहीं लगती",
    "all-ages full-time equivalent average annual wage, gross":
      "सभी उम्र का पूर्णकालिक समतुल्य औसत सालाना सकल वेतन",
  },
};

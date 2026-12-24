/* सारे सवाल, नियम और पत्र के साँचे इसी फ़ाइल में हैं।
   All questions, state rules and letter wording live in this file. Edit the Hindi here, then run build.py.
   Nothing here calls the internet or any AI. */

const DOTS = "……………………";
const val = v => (v == null ? "" : String(v)).trim();
const orDots = v => val(v) || DOTS;
const g = (a, m, f, both) => a.voice === "m" ? m : a.voice === "f" ? f : both;   // करता / करती / करता/करती
const fmtDate = v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(val(v)); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };
const daysBetween = (from, to) => {
  const p = v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(val(v)); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : NaN; };
  return Math.floor((p(to) - p(from)) / 864e5);
};
const stop = s => { s = val(s); return !s || /[।?!.…]$/.test(s) ? s : s + "।"; };
const KA = ["क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ", "ट", "ठ"];

/* ---------- RTI: हर राज्य का नियम ----------
   amt: पत्र में छपने वाली फीस। केवल वहीं भरी है जहाँ सरकारी पेज पर मिली; बाकी में पत्र में खाली जगह छपती है।
   ok: true = नियम सरकारी पेज पर देखा गया; false = पक्का नहीं, दफ़्तर से पूछना है। */
const PAY = {
  cash: "नकद (रसीद ज़रूर लें)", ipo: "पोस्टल ऑर्डर (डाकघर से)", dd: "डिमांड ड्राफ़्ट (बैंक से)",
  stamp: "नॉन-ज्यूडिशियल स्टाम्प", challan: "ट्रेज़री चालान", later: "अभी पता नहीं, दफ़्तर से पूछूँगा/पूछूँगी"
};
const PAY_IN_LETTER = { cash: "नकद", ipo: "पोस्टल ऑर्डर", dd: "डिमांड ड्राफ़्ट", stamp: "नॉन-ज्यूडिशियल स्टाम्प", challan: "ट्रेज़री चालान" };
const PLACES = {
  central: { name: "केंद्र सरकार (रेल, डाकघर, सरकारी बैंक, पासपोर्ट आदि)", pio: "केंद्रीय लोक सूचना अधिकारी", amt: 10, ok: true, pay: ["cash", "ipo", "dd"], words: 500,
    note: "फीस ₹10 है। पोस्टल ऑर्डर या ड्राफ़्ट उस दफ़्तर के “लेखा अधिकारी” (Accounts Officer) के नाम बनवाएँ।" },
  up: { name: "उत्तर प्रदेश", amt: 10, ok: true, pay: ["cash", "ipo", "dd"], words: 500,
    note: "फीस ₹10 है। पोस्टल ऑर्डर या ड्राफ़्ट उसी दफ़्तर (लोक प्राधिकरण) के नाम बनवाएँ। आवेदन 500 शब्दों से ज़्यादा का न हो।" },
  bihar: { name: "बिहार", amt: 10, ok: true, pay: ["cash", "ipo", "dd"],
    note: "फीस ₹10 है। पोस्टल ऑर्डर या ड्राफ़्ट उस दफ़्तर के “लेखा अधिकारी” के नाम बनवाएँ। फीस या बीपीएल के प्रमाण के बिना आवेदन मान्य नहीं होता।" },
  jharkhand: { name: "झारखंड", amt: 10, ok: true, pay: ["cash", "ipo", "dd"],
    note: "फीस ₹10 है। पोस्टल ऑर्डर या ड्राफ़्ट किसके नाम बनेगा, यह दफ़्तर से पूछ लें।" },
  uttarakhand: { name: "उत्तराखंड", amt: 10, ok: true, pay: ["cash", "dd"],
    note: "फीस ₹10 है। ड्राफ़्ट किसके नाम बनेगा, यह दफ़्तर से पूछ लें।" },
  haryana: { name: "हरियाणा", amt: 0, ok: false, pay: ["cash", "ipo", "dd", "challan"], id: true,
    note: "फीस ₹10 बताई गई है, पर एक सरकारी पेज पर ₹50 भी लिखा है। जमा करने से पहले दफ़्तर से पूछ लें। हरियाणा में पहचान प्रमाण की कॉपी लगाना ज़रूरी है।" },
  mp: { name: "मध्य प्रदेश", amt: 0, ok: false, pay: ["cash", "stamp"],
    note: "फीस ₹10 बताई गई है (नकद या नॉन-ज्यूडिशियल स्टाम्प)। जमा करने से पहले दफ़्तर से पूछ लें।" },
  rajasthan: { name: "राजस्थान", amt: 0, ok: false, pay: ["cash", "dd"],
    note: "फीस ₹10 बताई गई है (नकद या ड्राफ़्ट; पोस्टल ऑर्डर नहीं)। जमा करने से पहले दफ़्तर से पूछ लें।" },
  cg: { name: "छत्तीसगढ़", amt: 0, ok: false, pay: ["cash", "stamp", "challan"],
    note: "फीस ₹10 बताई गई है (नकद, नॉन-ज्यूडिशियल स्टाम्प या चालान)। जमा करने से पहले दफ़्तर से पूछ लें।" },
  hp: { name: "हिमाचल प्रदेश", amt: 0, ok: false, pay: ["challan", "cash"],
    note: "फीस ₹10 बताई गई है (ट्रेज़री चालान से)। जमा करने से पहले दफ़्तर से पूछ लें। हर विषय और हर साल के लिए अलग आवेदन देना होता है।" },
  delhi: { name: "दिल्ली सरकार", amt: 0, ok: false, pay: ["cash", "ipo", "dd"],
    note: "फीस ₹10 बताई गई है, पर एक सरकारी पेज पर ₹50 भी लिखा है। जमा करने से पहले दफ़्तर से पूछ लें।" },
  other: { name: "कोई दूसरा राज्य", amt: 0, ok: false, pay: ["cash", "ipo", "dd", "stamp"],
    note: "हर राज्य की फीस और फ़ॉर्म अलग हो सकते हैं। कुछ राज्य पहचान प्रमाण या अपना फ़ॉर्म भी माँग सकते हैं। जमा करने से पहले दफ़्तर से पूछ लें।" }
};

/* ---------- RTI: तैयार सवाल ---------- */
const RTI_TOPICS = {
  app: { name: "मेरे आवेदन या अर्ज़ी का क्या हुआ",
    points: a => {
      const what = `“${orDots(a.t_about)}” के बारे में मेरे आवेदन` + (fmtDate(a.t_date) || val(a.t_ref) ? ` (${[fmtDate(a.t_date) && "दिनांक " + fmtDate(a.t_date), val(a.t_ref) && "रसीद/आवेदन नंबर " + val(a.t_ref)].filter(Boolean).join(", ")})` : "");
      return [`${what} पर अब तक हुई कार्रवाई का तारीख के हिसाब से रिकॉर्ड।`,
        "यह आवेदन किन-किन पदों के अधिकारियों या कर्मचारियों के पास रहा और हर एक के पास कितने दिन रहा, इसका रिकॉर्ड।",
        "ऐसे आवेदन पर फ़ैसला करने की समय-सीमा बताने वाले नियम या आदेश की कॉपी।",
        "इस आवेदन की फ़ाइल में लिखी सभी टिप्पणियों (नोटशीट) और आदेशों की कॉपी।"];
    } },
  money: { name: "सरकारी योजना का मेरा पैसा कहाँ रुका है",
    points: a => {
      const s = `“${orDots(a.t_about)}”`, r = val(a.t_ref) ? ` (आवेदन/लाभार्थी नंबर ${val(a.t_ref)})` : "";
      return [`${s} में मेरे नाम${r} मंज़ूर हुई रकम और मंज़ूरी के आदेश की कॉपी।`,
        "मुझे अब तक भेजे गए हर भुगतान की तारीख, रकम और स्थिति (पहुँचा या वापस हुआ) का रिकॉर्ड।",
        "अगर मेरा भुगतान रुका या वापस हुआ है, तो रिकॉर्ड में लिखा कारण और उस आदेश की कॉपी।",
        "रुका हुआ भुगतान दोबारा चालू कराने के नियम या आदेश की कॉपी।"];
    } },
  work: { name: "गाँव या मोहल्ले के काम का हिसाब (सड़क, नाली आदि)",
    points: a => {
      const w = `“${orDots(a.t_about)}”`;
      return [`${w} के लिए मंज़ूर हुई रकम और मंज़ूरी के आदेश की कॉपी।`,
        "इस काम पर अब तक खर्च हुई रकम और उसके बिल या भुगतान वाउचर की कॉपी।",
        "इस काम के एस्टीमेट और माप पुस्तिका (मेज़रमेंट बुक) की कॉपी।",
        "इस काम के शुरू और पूरे होने की तारीख, और काम करने वाली एजेंसी या ठेकेदार के नाम का रिकॉर्ड।"];
    } },
  ration: { name: "राशन की दुकान का रिकॉर्ड",
    points: a => {
      const w = `“${orDots(a.t_about)}”`;
      return [`राशन की दुकान ${w} को हर महीने मिले राशन की मात्रा का रिकॉर्ड।`,
        "इस दुकान से हर महीने बाँटे गए राशन की कुल मात्रा का रिकॉर्ड।",
        "इस दुकान के खुलने के दिन और समय बताने वाले आदेश की कॉपी।",
        "इस दुकान की जाँच की रिपोर्टों की कॉपी।"];
    } },
  own: { name: "कुछ और, मैं अपने सवाल खुद लिखूँगा/लिखूँगी", points: () => [] }
};
const TOPIC_ABOUT = {
  app: ["आवेदन किस चीज़ के लिए था?", "जैसे: राशन कार्ड, आय प्रमाण पत्र"],
  money: ["किस योजना का पैसा?", "जैसे: विधवा पेंशन, छात्रवृत्ति, मनरेगा मज़दूरी"],
  work: ["कौन सा काम, और कहाँ?", "जैसे: रामपुर गाँव में स्कूल के पास की सड़क"],
  ration: ["दुकान का नाम या नंबर, और जगह?", "जैसे: दुकान नंबर 12, रामपुर"],
  own: ["सूचना किस बारे में चाहिए?", "जैसे: गाँव के अस्पताल में डॉक्टर के आने का समय"]
};

/* ---------- सबके लिए एक जैसे सवाल ---------- */
const STEP_PERSON = who => ({ id: "person", title: who || "यह पत्र किसकी ओर से है?",
  help: "किसी और के लिए भर रहे हैं तो उन्हीं का नाम लिखें। दस्तख़त या अंगूठा भी उन्हीं का लगेगा।",
  fields: [
    { id: "name", type: "text", label: "पूरा नाम", need: "नाम" },
    { id: "parent", type: "text", label: "पिता या पति/पत्नी का नाम", optional: true },
    { id: "voice", type: "choice", label: "पत्र में कैसे लिखें?", def: "b", options: [["m", "करता हूँ"], ["f", "करती हूँ"], ["b", "करता/करती हूँ"]] }
  ] });
const STEP_ADDRESS = why => ({ id: "address", title: "पता और फ़ोन", help: why,
  fields: [
    { id: "addr", type: "area", rows: 3, label: "पूरा पता", hint: "मकान, गाँव या मोहल्ला, डाकघर, ज़िला, पिन कोड", need: "पता" },
    { id: "phone", type: "tel", label: "मोबाइल नंबर", optional: true }
  ] });
const STEP_SIGN = { id: "sign", title: "जगह और तारीख", help: "पत्र के नीचे यही छपेगा।",
  fields: [
    { id: "place", type: "text", label: "जगह", hint: "जैसे: रामपुर", need: "जगह" },
    { id: "date", type: "date", label: "पत्र की तारीख", def: "today", need: "तारीख" }
  ] };

/* ---------- पत्र के टुकड़े ---------- */
const senderLines = a => [`नाम: ${orDots(a.name)}`, val(a.parent) && `पिता/पति/पत्नी का नाम: ${val(a.parent)}`, `पता: ${orDots(a.addr)}`, val(a.phone) && `मोबाइल: ${val(a.phone)}`].filter(Boolean);
const toBlock = lines => ({ t: "to", lines: ["सेवा में,", ...lines.filter(l => val(l))] });
const signBlock = a => ({ t: "sign", left: [`स्थान: ${orDots(a.place)}`, `दिनांक: ${fmtDate(a.date) || DOTS}`],
  right: ["आवेदक के हस्ताक्षर या अंगूठे का निशान", "", `(${orDots(a.name)})`] });
const enclBlock = list => list.length ? [{ t: "encl", head: "साथ में लगे कागज़:", items: list }] : [];

/* ================= 1. आरटीआई ================= */
const RTI = {
  key: "rti", color: "blue", name: "सूचना माँगने का आवेदन (आरटीआई)", short: "आरटीआई",
  tag: "सरकारी दफ़्तर से जानकारी या कागज़ की कॉपी माँगें",
  steps: [
    { id: "place0", title: "दफ़्तर किस सरकार का है?", help: "सूचना का अधिकार भारत के नागरिकों के लिए है। तहसील, पंचायत, ब्लॉक, राशन और बिजली के दफ़्तर अक्सर राज्य के होते हैं।",
      fields: [{ id: "gov", type: "choice", must: "एक चुनें", options: Object.entries(PLACES).map(([k, v]) => [k, v.name]) }] },
    { id: "office", title: "किस दफ़्तर से जानकारी चाहिए?", help: "ठीक से पता न हो तो वह दफ़्तर लिखें जहाँ आपका काम रुका है। जानकारी दूसरे दफ़्तर के पास हो तो उन्हें आपका आवेदन वहाँ भेजना होता है।",
      fields: [
        { id: "office", type: "text", label: "दफ़्तर का नाम", hint: "जैसे: तहसील कार्यालय, रामपुर", need: "दफ़्तर का नाम" },
        { id: "officeAddr", type: "area", rows: 2, label: "दफ़्तर का पता", hint: "ज़िला और पिन कोड भी, पता हो तो", need: "दफ़्तर का पता" }
      ] },
    { id: "topic", title: "किस बारे में जानकारी चाहिए?", fields: [{ id: "topic", type: "choice", must: "एक चुनें", options: Object.entries(RTI_TOPICS).map(([k, v]) => [k, v.name]) }] },
    { id: "about", title: "इसके बारे में बताएँ",
      fields: [
        { id: "t_about", type: "text", must: "यह लिखना ज़रूरी है", label: a => TOPIC_ABOUT[a.topic || "own"][0], hint: a => TOPIC_ABOUT[a.topic || "own"][1] },
        { id: "t_date", type: "date", label: "आवेदन किस तारीख को दिया था?", optional: true, past: true, when: a => a.topic === "app" },
        { id: "t_ref", type: "text", label: "रसीद, आवेदन या लाभार्थी नंबर", optional: true, when: a => a.topic === "app" || a.topic === "money" },
        { id: "period", type: "text", label: "किस समय की जानकारी चाहिए?", hint: "जैसे: जनवरी 2025 से आज तक", need: "किस समय की जानकारी" }
      ] },
    { id: "points", title: "क्या-क्या माँगना है?", help: "जो नहीं चाहिए उसे हटा दें। रिकॉर्ड या कागज़ की कॉपी माँगें। “क्यों” वाले सवाल का जवाब देना ज़रूरी नहीं होता।",
      fields: [
        { id: "points", type: "multi", label: "तैयार सवाल", allOn: true, when: a => a.topic && a.topic !== "own", options: a => RTI_TOPICS[a.topic].points(a).map((p, i) => [String(i), p]) },
        { id: "own1", type: "area", rows: 2, label: a => a.topic === "own" ? "पहला सवाल" : "अपना सवाल जोड़ें", hint: "एक खाने में एक ही सवाल", optional: a => a.topic !== "own", mustIf: a => !rtiPoints(a).length && "कम से कम एक सवाल चाहिए" },
        { id: "own2", type: "area", rows: 2, label: "एक और सवाल", optional: true },
        { id: "own3", type: "area", rows: 2, label: "एक और सवाल", optional: true }
      ] },
    { id: "how", title: "जवाब कैसे चाहिए?",
      fields: [
        { id: "mode", type: "choice", label: "कागज़ कैसे लेंगे?", def: "post", options: [["post", "डाक से घर पर"], ["hand", "खुद दफ़्तर जाकर"]] },
        { id: "life", type: "choice", label: "क्या यह किसी की जान या आज़ादी का मामला है?", hint: "ऐसे मामले में 48 घंटे में जवाब देना होता है। “हाँ” तभी चुनें जब सच में ऐसा हो।", def: "no", options: [["no", "नहीं"], ["yes", "हाँ"]] },
        { id: "lifeWhy", type: "area", rows: 2, label: "कारण लिखें", need: "जान या आज़ादी का कारण", when: a => a.life === "yes" }
      ] },
    { id: "fee", title: "आवेदन की फीस", help: a => (PLACES[a.gov] || PLACES.other).note,
      fields: [
        { id: "bpl", type: "choice", label: "क्या आप गरीबी रेखा से नीचे (बीपीएल) हैं और प्रमाण की कॉपी लगा सकते हैं?", hint: "प्रमाण की कॉपी लगाने पर कोई फीस नहीं लगती।", must: "एक चुनें", options: [["yes", "हाँ, कॉपी लगेगी"], ["no", "नहीं"]] },
        { id: "pay", type: "choice", label: "फीस कैसे देंगे?", def: "later", when: a => a.bpl === "no", options: a => [...(PLACES[a.gov] || PLACES.other).pay, "later"].map(k => [k, PAY[k]]) },
        { id: "payNo", type: "text", label: "पोस्टल ऑर्डर, ड्राफ़्ट, स्टाम्प या चालान का नंबर", optional: true, when: a => a.bpl === "no" && ["ipo", "dd", "stamp", "challan"].includes(a.pay) }
      ] },
    STEP_PERSON("यह आवेदन किसकी ओर से है?"),
    STEP_ADDRESS("जवाब इसी पते पर आएगा।"),
    STEP_SIGN
  ],
  build(a) {
    const p = PLACES[a.gov] || PLACES.other, encl = [];
    const b = [
      toBlock([p.pio || "राज्य लोक सूचना अधिकारी", orDots(a.office), orDots(a.officeAddr)]),
      { t: "sub", text: "विषय: सूचना का अधिकार अधिनियम, 2005 की धारा 6(1) के तहत सूचना पाने के लिए आवेदन" },
      { t: "p", text: "महोदय/महोदया," },
      { t: "h", text: "1. आवेदक" }, { t: "lines", lines: senderLines(a) },
      { t: "h", text: "2. माँगी गई सूचना" },
      { t: "p", text: `मैं भारत ${g(a, "का", "की", "का/की")} नागरिक हूँ। कृपया मुझे नीचे लिखी सूचना और कागज़ों की कॉपी दें।` },
      { t: "lines", lines: [`सूचना का विषय: ${orDots(a.t_about)}`, `किस समय की सूचना: ${orDots(a.period)}`] },
      { t: "ol", items: rtiPoints(a).map((x, i) => [`(${KA[i]})`, stop(x)]) },
      { t: "p", text: a.mode === "hand" ? `मैं सूचना खुद दफ़्तर आकर ${g(a, "लूँगा", "लूँगी", "लूँगा/लूँगी")}।` : "कृपया सूचना डाक से ऊपर लिखे पते पर भेजें।" }
    ];
    if (a.life === "yes") b.push({ t: "h", text: "3. जान या आज़ादी का मामला: हाँ" }, { t: "p", text: `कारण: ${stop(orDots(a.lifeWhy))} इसलिए धारा 7(1) के अनुसार कृपया 48 घंटे के भीतर सूचना दें।` });
    else b.push({ t: "h", text: "3. जान या आज़ादी का मामला: नहीं" });
    b.push({ t: "h", text: "4. आवेदन शुल्क" });
    if (a.bpl === "yes") {
      b.push({ t: "p", text: `मैं गरीबी रेखा से नीचे (बीपीएल) की श्रेणी में ${g(a, "आता", "आती", "आता/आती")} हूँ। प्रमाण की कॉपी साथ लगी है। अधिनियम की धारा 7(5) के अनुसार मुझसे कोई शुल्क न लिया जाए।` });
      encl.push("बीपीएल प्रमाण की कॉपी");
    } else {
      const amt = p.amt ? `₹${p.amt}` : "₹…………";
      const how = PAY_IN_LETTER[a.pay] || DOTS;
      const no = ["ipo", "dd", "stamp", "challan"].includes(a.pay) ? ` (नंबर ${orDots(a.payNo)})` : a.pay === "cash" ? ` (रसीद नंबर ${DOTS})` : ` (नंबर ${DOTS})`;
      b.push({ t: "p", text: `आवेदन शुल्क: ${amt}, ${how}${no}` });
      if (a.pay && !["later", "cash"].includes(a.pay)) encl.push(PAY_IN_LETTER[a.pay]);
    }
    if (p.id) encl.push("पहचान प्रमाण की कॉपी");
    b.push({ t: "h", text: "5. निवेदन" },
      { t: "p", text: "अगर यह सूचना किसी दूसरे दफ़्तर के पास है, तो धारा 6(3) के अनुसार कृपया यह आवेदन 5 दिन के भीतर वहाँ भेजें और मुझे बताएँ।" },
      { t: "p", text: "अगर कोई सूचना देने से मना किया जाए, तो धारा 7(8) के अनुसार कृपया कारण, अपील की समय-सीमा और अपील अधिकारी की जानकारी लिखकर दें।" });
    if (a.life !== "yes") b.push({ t: "p", text: "धारा 7(1) के अनुसार कृपया 30 दिन के भीतर सूचना दें।" });
    b.push(signBlock(a), ...enclBlock(encl));
    return b;
  },
  next(a) {
    const p = PLACES[a.gov] || PLACES.other;
    return [
      a.bpl === "yes" ? "बीपीएल प्रमाण की कॉपी साथ लगाएँ। इसके बिना फीस माफ़ नहीं होती।" : p.note,
      p.id && "पहचान प्रमाण की कॉपी लगाएँ। आधार की कॉपी लगाएँ तो नंबर के पहले 8 अंक ढक दें, और दफ़्तर से पूछ लें कि ऐसी कॉपी चलेगी।",
      "पत्र की दो कॉपी बनाएँ। एक दफ़्तर में दें। दूसरी पर मुहर, तारीख और रसीद लेकर अपने पास रखें। डाक से भेजें तो डाक की रसीद सँभालें।",
      "दफ़्तर को आम तौर पर 30 दिन में जवाब देना होता है। आवेदन सहायक सूचना अधिकारी को दिया हो तो 35 दिन।",
      "जवाब न आए या गलत लगे तो उसी दफ़्तर के बड़े अधिकारी को 30 दिन के भीतर पहली अपील कर सकते हैं।",
      "लिखने में दिक्कत हो तो सूचना अधिकारी को आवेदन लिखने में मदद करनी होती है।"
    ].filter(Boolean);
  }
};
function rtiPoints(a) {
  const base = a.topic && a.topic !== "own" ? RTI_TOPICS[a.topic].points(a).filter((_, i) => !a.points || a.points.includes(String(i))) : [];
  return [...base, a.own1, a.own2, a.own3].map(val).filter(Boolean);
}

/* ================= 2. पेंशन ================= */
const PTYPE = { old: "वृद्धावस्था पेंशन", widow: "विधवा पेंशन", dis: "दिव्यांग पेंशन", other: "कोई और पेंशन" };
const ptype = a => a.ptype === "other" ? orDots(a.ptypeOther) : PTYPE[a.ptype] || DOTS;
const PROBLEM = {
  pending: { name: "आवेदन दिया, पर कोई जवाब नहीं", sub: "आवेदन पर फ़ैसला करने के बारे में" },
  notstart: { name: "मंज़ूर हो गई, पर पैसा नहीं आया", sub: "मंज़ूर पेंशन का भुगतान शुरू करने के बारे में" },
  stopped: { name: "पहले आती थी, अब बंद है", sub: "रुकी हुई पेंशन दोबारा चालू करने के बारे में" },
  less: { name: "कम पैसा आ रहा है", sub: "पेंशन की कम रकम के बारे में" },
  rejected: { name: "आवेदन नामंज़ूर हो गया", sub: "नामंज़ूरी का कारण और अपील की जानकारी पाने के बारे में" },
  dead: { name: "कागज़ों में मृत दिखा दिया है", sub: "रिकॉर्ड में गलती से मृत दिखाने को ठीक करने के बारे में" }
};
const APPLIED = ["pending", "notstart", "rejected"], WAS_PAID = ["stopped", "less", "dead"];
const PASK = {
  pending: ["मेरे आवेदन की अभी की स्थिति लिखकर बताएँ।", "कोई कागज़ कम हो तो उसकी सूची दें।", "मेरे आवेदन पर जल्द फ़ैसला करें और मुझे बताएँ।"],
  notstart: ["पैसा न आने का कारण लिखकर बताएँ।", "बैंक खाते या कागज़ में कोई गलती हो तो सुधारने का तरीका बताएँ।", "पेंशन का भुगतान शुरू करें और नियम के अनुसार बकाया रकम दें।"],
  stopped: ["पेंशन रुकने का कारण लिखकर बताएँ।", "कोई कागज़ या जाँच बाकी हो तो बताएँ।", "पेंशन दोबारा चालू करें और नियम के अनुसार रुके महीनों की बकाया रकम दें।"],
  less: ["हर महीने मिलने वाली सही रकम लिखकर बताएँ।", "रकम कम होने का कारण बताएँ।", "नियम के अनुसार सही रकम और बकाया दें।"],
  rejected: ["आवेदन नामंज़ूर होने का कारण लिखकर बताएँ।", "नामंज़ूरी के आदेश की कॉपी दें।", "अपील किस अधिकारी को और कितने दिन में करनी है, यह बताएँ।"],
  dead: ["मेरी जाँच करके रिकॉर्ड में यह गलती ठीक करें।", "पेंशन दोबारा चालू करें और नियम के अनुसार रुके महीनों की बकाया रकम दें।", "सुधार हो जाने की सूचना मुझे लिखकर दें।"]
};
const PTO = { dswo: "ज़िला समाज कल्याण अधिकारी", bdo: "खंड विकास अधिकारी (बीडीओ)", town: "अधिशासी अधिकारी, नगर पालिका", own: "कोई और अधिकारी" };
const PDOC = { receipt: "आवेदन या पुरानी शिकायत की रसीद की कॉपी", id: "पहचान प्रमाण की कॉपी", bank: "बैंक पासबुक के पहले पन्ने की कॉपी", order: "पेंशन मंज़ूरी या नामंज़ूरी के आदेश की कॉपी", life: "जीवन प्रमाण पत्र की कॉपी", cert: "दिव्यांग प्रमाण पत्र या पति के मृत्यु प्रमाण पत्र की कॉपी" };
const over60 = a => a.problem === "pending" && a.scheme === "central" && a.ptype !== "other" && daysBetween(a.p_applied, a.date) > 60;
const PENSION = {
  key: "pension", color: "gold", name: "पेंशन के बारे में पत्र", short: "पेंशन",
  tag: "पेंशन रुकी है, नहीं आई या आवेदन का जवाब नहीं मिला",
  steps: [
    { id: "ptype", title: "कौन सी पेंशन?", fields: [
      { id: "ptype", type: "choice", must: "एक चुनें", options: Object.entries(PTYPE) },
      { id: "ptypeOther", type: "text", label: "पेंशन का नाम", need: "पेंशन का नाम", when: a => a.ptype === "other" }] },
    { id: "problem", title: "क्या दिक्कत है?", fields: [{ id: "problem", type: "choice", must: "एक चुनें", options: Object.entries(PROBLEM).map(([k, v]) => [k, v.name]) }] },
    { id: "pdetail", title: "थोड़ी जानकारी दें", help: "जो याद न हो उसे खाली छोड़ दें।", fields: [
      { id: "p_applied", type: "date", past: true, label: "आवेदन किस तारीख को दिया था?", need: "आवेदन की तारीख", when: a => APPLIED.includes(a.problem) },
      { id: "scheme", type: "choice", label: "यह पेंशन किस सरकार की है?", def: "dk", when: a => a.problem === "pending" && a.ptype !== "other", options: [["central", "केंद्र की (इंदिरा गांधी राष्ट्रीय पेंशन)"], ["state", "राज्य सरकार की"], ["dk", "पता नहीं"]] },
      { id: "p_last", type: "text", label: "आखिरी बार पेंशन किस महीने आई?", hint: "जैसे: जून 2026", need: "आखिरी बार पेंशन का महीना", when: a => ["stopped", "dead"].includes(a.problem) },
      { id: "p_less", type: "text", label: "कितना मिलता है, और कितना मिलना चाहिए?", hint: "जैसे: 500 मिलता है, 1000 मिलना चाहिए", need: "कितना मिलता है और कितना मिलना चाहिए", when: a => a.problem === "less" },
      { id: "p_ref", type: "text", label: "आवेदन, पेंशन या लाभार्थी नंबर", optional: true },
      { id: "p_bank", type: "text", label: "बैंक का नाम और खाते के आखिरी 4 अंक", hint: "पूरा खाता नंबर न लिखें। जैसे: ग्रामीण बैंक, 4321", optional: true, when: a => a.problem !== "pending" && a.problem !== "rejected" },
      { id: "p_more", type: "area", rows: 3, label: "और कुछ बताना है?", optional: true }] },
    { id: "pprev", title: "क्या पहले भी शिकायत की थी?", fields: [
      { id: "prev", type: "choice", def: "no", options: [["no", "नहीं"], ["yes", "हाँ"]] },
      { id: "prevDate", type: "date", past: true, label: "किस तारीख को?", need: "पुरानी शिकायत की तारीख", when: a => a.prev === "yes" },
      { id: "prevNo", type: "text", label: "शिकायत या रसीद नंबर", optional: true, when: a => a.prev === "yes" }] },
    { id: "pto", title: "पत्र किसे देना है?", help: "जहाँ पेंशन का फ़ॉर्म दिया था, अक्सर वही दफ़्तर होता है। अलग राज्यों में अधिकारी अलग हो सकते हैं, इसलिए पंचायत या ब्लॉक में पूछ लें।", fields: [
      { id: "pto", type: "choice", must: "एक चुनें", options: Object.entries(PTO) },
      { id: "ptoOther", type: "text", label: "अधिकारी का पद", need: "अधिकारी का पद", when: a => a.pto === "own" },
      { id: "ptoAddr", type: "area", rows: 2, label: "दफ़्तर का पता", hint: "ब्लॉक या शहर, और ज़िला", need: "दफ़्तर का पता" }] },
    { id: "pdocs", title: "कौन से कागज़ साथ लगाएँगे?", help: "सिर्फ़ कॉपी लगाएँ, असली कागज़ न दें।", fields: [{ id: "pdocs", type: "multi", optional: true, options: Object.entries(PDOC) }] },
    STEP_PERSON("पेंशन किसके नाम पर है?"),
    STEP_ADDRESS("जवाब इसी पते पर आएगा।"),
    STEP_SIGN
  ],
  build(a) {
    const T = ptype(a), pr = PROBLEM[a.problem] || { sub: DOTS }, ref = val(a.p_ref) ? ` (नंबर ${val(a.p_ref)})` : "";
    const ap = fmtDate(a.p_applied) || DOTS, last = orDots(a.p_last);
    const story = {
      pending: `मैंने दिनांक ${ap} को ${T} के लिए आवेदन${ref} दिया था। अभी तक मुझे इस पर कोई फ़ैसला नहीं बताया गया है।`,
      notstart: `मैंने दिनांक ${ap} को ${T} के लिए आवेदन दिया था। मेरी पेंशन${ref} मंज़ूर हो चुकी है, पर अभी तक कोई पैसा नहीं आया है।`,
      stopped: `मुझे ${T}${ref} मिलती थी। आखिरी बार ${last} में पेंशन आई थी। उसके बाद से पेंशन बंद है।`,
      less: `मुझे ${T}${ref} मिलती है, पर रकम कम आ रही है। ब्योरा: ${stop(orDots(a.p_less))}`,
      rejected: `मैंने दिनांक ${ap} को ${T} के लिए आवेदन${ref} दिया था। मुझे पता चला है कि वह नामंज़ूर हो गया है।`,
      dead: `मुझे ${T}${ref} मिलती थी। आखिरी बार ${last} में पेंशन आई थी। दफ़्तर के रिकॉर्ड में मुझे गलती से मृत दिखा दिया गया है, जबकि मैं जीवित हूँ।`
    }[a.problem] || DOTS;
    const b = [
      toBlock([a.pto === "own" || !a.pto ? orDots(a.ptoOther) : PTO[a.pto], orDots(a.ptoAddr)]),
      { t: "sub", text: `विषय: ${T}: ${pr.sub}` },
      { t: "p", text: "महोदय/महोदया," },
      { t: "p", text: story }
    ];
    if (over60(a)) b.push({ t: "p", text: "आवेदन दिए 60 दिन से ज़्यादा हो चुके हैं। राष्ट्रीय सामाजिक सहायता कार्यक्रम (NSAP) के दिशा-निर्देशों के पैरा 3.2.2 के अनुसार, आवेदन मिलने से फ़ैसले तक 60 दिन से ज़्यादा नहीं लगने चाहिए।" });
    if (val(a.p_bank) && !["pending", "rejected"].includes(a.problem)) b.push({ t: "p", text: `पेंशन का बैंक खाता (आखिरी 4 अंक): ${stop(a.p_bank)}` });
    if (val(a.p_more)) b.push({ t: "p", text: stop(a.p_more) });
    if (a.prev === "yes") b.push({ t: "p", text: `मैंने पहले भी दिनांक ${fmtDate(a.prevDate) || DOTS} को शिकायत की थी${val(a.prevNo) ? ` (नंबर ${val(a.prevNo)})` : ""}, पर दिक्कत ठीक नहीं हुई।` });
    b.push({ t: "p", text: "आपसे निवेदन है कि:" },
      { t: "ol", items: (PASK[a.problem] || []).map((x, i) => [`${i + 1}.`, x]) },
      { t: "p", text: "कृपया इस पत्र की रसीद दें और जवाब नीचे लिखे पते पर भेजें।" },
      { t: "lines", lines: senderLines(a) },
      signBlock(a), ...enclBlock((a.pdocs || []).map(k => PDOC[k])));
    return b;
  },
  next: a => [
    "पत्र की दो कॉपी बनाएँ। एक दफ़्तर में दें। दूसरी पर मुहर और तारीख लेकर अपने पास रखें।",
    "असली कागज़ न दें, सिर्फ़ कॉपी दें। आधार की कॉपी लगाएँ तो नंबर के पहले 8 अंक ढक दें।",
    a.problem === "dead" && "हो सके तो जिनकी पेंशन है वे खुद दफ़्तर जाएँ, या पंचायत से जाँच के लिए कहें।",
    a.problem === "rejected" && "अपील का समय कम हो सकता है। दफ़्तर से जल्दी पूछ लें।",
    "जवाब न मिले तो इसी ऐप से आरटीआई बनाकर पूछ सकते हैं कि पैसा या आवेदन कहाँ रुका है।",
    "पेंशन दिलाने के लिए कोई पैसा माँगे तो न दें।"
  ].filter(Boolean)
};

/* ================= 3. शिकायत ================= */
const CKIND = {
  ration: { name: "राशन", sub: "राशन न मिलने या कम मिलने की शिकायत", to: ["ज़िला शिकायत निवारण अधिकारी (राशन)", "ज़िला आपूर्ति अधिकारी"], ref: "राशन कार्ड नंबर", refIn: "राशन कार्ड नंबर", tip: "राशन कानून में हर ज़िले में शिकायत निवारण अधिकारी रखने का नियम है। पद का नाम अलग हो सकता है, दफ़्तर में पूछ लें।" },
  power: { name: "बिजली", sub: "बिजली से जुड़ी शिकायत", to: ["शिकायत अधिकारी, बिजली विभाग"], ref: "बिजली का उपभोक्ता नंबर", refIn: "उपभोक्ता नंबर", tip: "पहले बिजली दफ़्तर में शिकायत दें। वहाँ हल न हो तो बिजली कंपनी के उपभोक्ता शिकायत निवारण फ़ोरम में जा सकते हैं।" },
  water: { name: "पानी", sub: "पानी की दिक्कत की शिकायत", to: ["सचिव, ग्राम पंचायत", "अधिशासी अधिकारी, नगर पालिका"], tip: "गाँव में पंचायत और शहर में नगर पालिका या जल विभाग को दें।" },
  road: { name: "सड़क, नाली या सफ़ाई", sub: "सड़क, नाली या सफ़ाई की शिकायत", to: ["सचिव, ग्राम पंचायत", "अधिशासी अधिकारी, नगर पालिका"], tip: "गाँव में पंचायत और शहर में नगर पालिका को दें।" },
  office: { name: "सरकारी दफ़्तर में काम रुका है", sub: "रुके हुए काम की शिकायत", to: ["कार्यालय प्रमुख", "ज़िलाधिकारी"], ref: "आवेदन या रसीद नंबर", refIn: "आवेदन/रसीद नंबर", tip: "उसी दफ़्तर के बड़े अधिकारी को दें।" },
  other: { name: "कुछ और", sub: "", to: [], tip: "जिस दफ़्तर का काम है, उसके बड़े अधिकारी को दें।" }
};
const CASK = { fix: "जाँच करके यह दिक्कत जल्द ठीक करें।", due: "मेरा रुका हुआ हक़ (राशन, सेवा या पैसा) नियम के अनुसार दिलाएँ।", tell: "क्या कार्रवाई हुई, यह मुझे लिखकर बताएँ।" };
const CDOC = { photo: "फ़ोटो", receipt: "रसीद या बिल की कॉपी", card: "राशन कार्ड की कॉपी", old: "पुरानी शिकायत की कॉपी" };
const COMPLAINT = {
  key: "complaint", color: "red", name: "शिकायत का पत्र", short: "शिकायत",
  tag: "राशन, बिजली, पानी, सड़क या रुके काम की शिकायत करें",
  alert: "जान का ख़तरा हो या अपराध हुआ हो तो पहले 112 पर फ़ोन करें। यह ऐप पुलिस रिपोर्ट (एफ़आईआर) नहीं लिखता।",
  steps: [
    { id: "ckind", title: "शिकायत किस बारे में है?", fields: [
      { id: "ckind", type: "choice", must: "एक चुनें", options: Object.entries(CKIND).map(([k, v]) => [k, v.name]) },
      { id: "csub", type: "text", label: "शिकायत किस बारे में है, थोड़े शब्दों में", hint: "जैसे: स्कूल में खाना न मिलना", need: "शिकायत का विषय", when: a => a.ckind === "other" }] },
    { id: "cwhat", title: "क्या हुआ?", help: "वही लिखें जो आपने देखा या आपके साथ हुआ। किसी पर बिना सबूत आरोप न लिखें।", fields: [
      { id: "cwhat", type: "area", rows: 6, label: "अपनी बात लिखें", hint: "क्या दिक्कत है, और उससे क्या परेशानी हो रही है", must: "यह लिखना ज़रूरी है" },
      { id: "cwhere", type: "text", label: "कहाँ की बात है?", hint: "दुकान, दफ़्तर, गली या गाँव का नाम", need: "जगह, जहाँ की शिकायत है" },
      { id: "csince", type: "text", label: "कब से?", hint: "जैसे: 5 अक्टूबर से, या 3 महीने से", need: "कब से दिक्कत है" },
      { id: "cref", type: "text", label: a => (CKIND[a.ckind] || {}).ref || "नंबर", optional: true, when: a => !!(CKIND[a.ckind] || {}).ref }] },
    { id: "cprev", title: "क्या पहले भी शिकायत की थी?", fields: PENSION.steps[3].fields },
    { id: "cask", title: "आप क्या चाहते हैं?", fields: [
      { id: "cask", type: "multi", allOn: true, options: Object.entries(CASK) },
      { id: "caskOwn", type: "area", rows: 2, label: "और कुछ चाहिए?", optional: true }] },
    { id: "cto", title: "पत्र किसे देना है?", help: a => (CKIND[a.ckind] || CKIND.other).tip, fields: [
      { id: "cto", type: "text", label: "अधिकारी का पद", need: "अधिकारी का पद", suggest: a => (CKIND[a.ckind] || CKIND.other).to },
      { id: "ctoAddr", type: "area", rows: 2, label: "दफ़्तर का नाम और पता", hint: "ज़िला भी लिखें", need: "दफ़्तर का पता" }] },
    { id: "cdocs", title: "कौन से कागज़ साथ लगाएँगे?", help: "सिर्फ़ कॉपी लगाएँ, असली कागज़ न दें।", fields: [{ id: "cdocs", type: "multi", optional: true, options: Object.entries(CDOC) }] },
    STEP_PERSON("शिकायत कौन कर रहा है?"),
    STEP_ADDRESS("जवाब इसी पते पर आएगा।"),
    STEP_SIGN
  ],
  build(a) {
    const k = CKIND[a.ckind] || CKIND.other;
    const asks = [...Object.keys(CASK).filter(x => !a.cask || a.cask.includes(x)).map(x => CASK[x]), stop(a.caskOwn)].filter(Boolean);
    const b = [
      toBlock([orDots(a.cto), orDots(a.ctoAddr)]),
      { t: "sub", text: `विषय: ${k.sub || orDots(a.csub)}` },
      { t: "p", text: "महोदय/महोदया," },
      { t: "p", text: `मैं आपसे नीचे लिखी शिकायत ${g(a, "करता", "करती", "करता/करती")} हूँ।` },
      { t: "lines", lines: [`जगह: ${orDots(a.cwhere)}`, `कब से: ${orDots(a.csince)}`, k.refIn && val(a.cref) && `${k.refIn}: ${val(a.cref)}`].filter(Boolean) },
      { t: "p", text: stop(orDots(a.cwhat)) }
    ];
    if (a.prev === "yes") b.push({ t: "p", text: `मैंने पहले भी दिनांक ${fmtDate(a.prevDate) || DOTS} को शिकायत की थी${val(a.prevNo) ? ` (नंबर ${val(a.prevNo)})` : ""}, पर दिक्कत ठीक नहीं हुई।` });
    if (asks.length) b.push({ t: "p", text: "आपसे निवेदन है कि:" }, { t: "ol", items: asks.map((x, i) => [`${i + 1}.`, x]) });
    b.push({ t: "p", text: "कृपया मेरी शिकायत दर्ज करके मुझे उसका नंबर या रसीद दें।" },
      { t: "lines", lines: senderLines(a) }, signBlock(a), ...enclBlock((a.cdocs || []).map(x => CDOC[x])));
    return b;
  },
  next: a => [
    "पत्र की दो कॉपी बनाएँ। एक दफ़्तर में दें। दूसरी पर मुहर, तारीख और शिकायत नंबर लेकर अपने पास रखें।",
    a.ckind === "power" && CKIND.power.tip,
    "शिकायत सरकार के मुफ़्त पोर्टल pgportal.gov.in पर भी दे सकते हैं। केंद्र सरकार के दफ़्तरों के लिए वहाँ 21 दिन का समय तय है। राज्य की शिकायत राज्य सरकार को भेज दी जाती है।",
    "अदालत में चल रहे मामले, घर के झगड़े और आरटीआई की शिकायत उस पोर्टल पर नहीं ली जाती।",
    "कानूनी मदद चाहिए तो 15100 पर फ़ोन करें। महिलाओं, दिव्यांग लोगों, अनुसूचित जाति/जनजाति और कम आय वालों को मुफ़्त मदद मिल सकती है।"
  ].filter(Boolean)
};

/* पहली स्क्रीन पर यही क्रम रहता है */
const LETTERS = { pension: PENSION, complaint: COMPLAINT, rti: RTI };

/* पत्र को सादे शब्दों में बदलना (कॉपी और शेयर के लिए) */
function letterText(blocks) {
  return blocks.map(b => {
    if (b.t === "ol") return b.items.map(([n, x]) => `${n} ${x}`).join("\n");
    if (b.t === "encl") return [b.head, ...b.items.map((x, i) => `${i + 1}. ${x}`)].join("\n");
    if (b.t === "sign") return [...b.left, "", ...b.right.filter(Boolean)].join("\n");
    return b.lines ? b.lines.join("\n") : b.text;
  }).join("\n\n");
}
if (typeof module !== "undefined") module.exports = { LETTERS, PLACES, letterText, rtiPoints, daysBetween, RTI_TOPICS, PROBLEM, CKIND, DOTS };

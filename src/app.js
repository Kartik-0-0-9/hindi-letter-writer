/* ऐप का चलना: एक स्क्रीन पर एक सवाल, फिर पत्र। जवाब सिर्फ़ इस पेज की मेमोरी में रहते हैं; कहीं सेव या भेजे नहीं जाते। */
{
  const $ = id => document.getElementById(id), root = $("app");
  let S = { kind: null, step: 0, a: {}, view: "home" };
  const today = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const f = (x, ...r) => typeof x === "function" ? x(...r) : x;
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
    return e;
  };
  const ICON = {
    rti: '<path d="M10 6h20l8 8v14"/><path d="M10 6v36h16"/><path d="M16 18h14M16 25h9"/><circle cx="33" cy="34" r="7"/><path d="m38 39 6 6"/>',
    pension: '<circle cx="31" cy="15" r="9"/><path d="M27.5 11h7M27.5 15h7M29 11c4 0 4 6 0 6l4 4"/><path d="M4 30h7l8 3h8c4 0 4 5 0 5h-8"/><path d="m27 37 12-6c4-2 6 2 3 4L28 45H4"/>',
    complaint: '<path d="M8 20v10h7l17 9V11l-17 9z"/><path d="m15 30 3 12h5l-3-10"/><path d="M37 19c4 3 4 9 0 12M41 14c7 6 7 16 0 22"/>',
    ear: '<path d="M8 19v10h7l11 8V11l-11 8z"/><path d="M32 18c4 3 4 9 0 12M37 13c7 6 7 16 0 22"/>'
  };
  const icon = n => { const s = el("span", { class: "ic", "aria-hidden": "true" }); s.innerHTML = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`; return s; };
  const L = () => LETTERS[S.kind];
  const fieldsOf = st => st.fields.filter(x => !x.when || x.when(S.a));

  /* सुनकर समझना: फ़ोन की अपनी आवाज़, सिर्फ़ सवाल पढ़ती है, जवाब नहीं */
  const hindiVoice = () => { try { return speechSynthesis.getVoices().find(v => /^hi/i.test(v.lang)); } catch { return null; } };
  const hush = () => { try { speechSynthesis.cancel(); } catch {} };
  const say = text => { hush(); const u = new SpeechSynthesisUtterance(text); u.lang = "hi-IN"; const v = hindiVoice(); if (v) u.voice = v; u.rate = .9; speechSynthesis.speak(u); };
  const listenBtn = text => hindiVoice() ? el("button", { type: "button", class: "listen", onclick: () => say(text()) }, icon("ear"), "सुनें") : null;
  try { speechSynthesis.onvoiceschanged = () => { if (S.view === "step" && !document.querySelector(".listen") && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) render(false); }; } catch {}

  function start(kind) { S = { kind, step: 0, a: {}, view: "step" }; render(); }
  function home() { S = { kind: null, step: 0, a: {}, view: "home" }; render(); }
  function setDefaults() {
    for (const st of L().steps) for (const x of st.fields) if (x.def && S.a[x.id] === undefined) S.a[x.id] = x.def === "today" ? today() : x.def;
  }

  /* ----- चेतावनी: ये रोकती नहीं, सिर्फ़ बताती हैं ----- */
  const digits = s => String(s || "").replace(/[०-९]/g, d => "०१२३४५६७८९".indexOf(d));
  function softWarn(x) {
    const v = S.a[x.id]; if (typeof v !== "string" || !v.trim()) return "";
    if (x.type === "tel") return digits(v).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "").length === 10 ? "" : "मोबाइल नंबर 10 अंकों का होना चाहिए। एक बार देख लें।";
    if (x.type === "date") return x.past && v > today() ? "यह तारीख आगे की है। एक बार देख लें।" : "";
    if (x.id === "p_bank" && /\d{5,}/.test(digits(v).replace(/[\s-]/g, ""))) return "पूरा खाता नंबर न लिखें। सिर्फ़ आखिरी 4 अंक रखें।";
    if (/(^|\D)\d{4}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/.test(digits(v))) return "यह आधार नंबर जैसा दिख रहा है। पत्र में पूरा आधार नंबर न लिखें।";
    return "";
  }

  /* ----- एक सवाल ----- */
  function drawField(x) {
    const label = f(x.label, S.a), hint = f(x.hint, S.a), opt = f(x.optional, S.a), id = "f-" + x.id;
    const wrap = el("div", { class: "field", id: "w-" + x.id });
    const warn = el("p", { class: "warn", id: id + "-w", "aria-live": "polite" });
    const refreshWarn = () => { warn.textContent = softWarn(x); };
    const set = v => { S.a[x.id] = v; wrap.querySelector(".err")?.remove(); refreshWarn(); };
    if (x.type === "choice" || x.type === "multi") {
      const opts = f(x.options, S.a), multi = x.type === "multi", fs = el("fieldset", {});
      if (!multi && S.a[x.id] !== undefined && !opts.some(o => o[0] === S.a[x.id])) S.a[x.id] = x.def;
      fs.append(el("legend", { class: label ? "lab" : "sr" }, label || curTitle(), opt && label ? el("i", {}, " (चाहें तो)") : null));
      if (hint) fs.append(el("p", { class: "hint" }, hint));
      const on = k => multi ? (S.a[x.id] === undefined ? !!x.allOn : S.a[x.id].includes(k)) : S.a[x.id] === k;
      opts.forEach(([k, name], i) => fs.append(el("label", { class: "opt" },
        el("input", { type: multi ? "checkbox" : "radio", name: id, id: `${id}-${i}`, value: k, checked: on(k), onchange: e => {
          if (multi) { const cur = opts.map(o => o[0]).filter(on); set(e.target.checked ? opts.map(o => o[0]).filter(q => cur.includes(q) || q === k) : cur.filter(q => q !== k)); }
          else {
            const old = S.a[x.id]; set(k);
            if (x.id === "topic" && old !== k) { delete S.a.points; delete S.a.t_about; delete S.a.t_ref; delete S.a.t_date; }
            if (x.id === "ckind" && old !== k) { delete S.a.cto; delete S.a.cref; }
            redrawStep(`${id}-${i}`);
          }
        } }), el("span", {}, name))));
      wrap.append(fs);
    } else {
      wrap.append(el("label", { class: "lab", for: id }, label, opt ? el("i", {}, " (चाहें तो)") : null));
      if (hint) wrap.append(el("p", { class: "hint", id: id + "-h" }, hint));
      const common = { id, name: x.id, autocomplete: "off", "aria-describedby": [hint && id + "-h", id + "-w"].filter(Boolean).join(" "), oninput: e => set(e.target.value) };
      const inp = x.type === "area" ? el("textarea", { ...common, rows: x.rows || 3 }) : el("input", { ...common, type: x.type, inputmode: x.type === "tel" ? "tel" : null });
      inp.value = S.a[x.id] || "";
      const sug = f(x.suggest, S.a);
      if (sug?.length) wrap.append(el("div", { class: "sug" }, sug.map(s => el("button", { type: "button", onclick: () => { inp.value = s; set(s); } }, s))));
      wrap.append(inp, warn); refreshWarn();
    }
    return wrap;
  }
  const curTitle = () => L().steps[S.step].title;
  const stepSpeech = () => [curTitle(), f(L().steps[S.step].help, S.a), ...fieldsOf(L().steps[S.step]).flatMap(x => [f(x.label, S.a), f(x.hint, S.a), ...(x.type === "choice" ? f(x.options, S.a).map(o => o[1]) : [])])].filter(Boolean).join("। ");
  function drawFields(box) { box.replaceChildren(...fieldsOf(L().steps[S.step]).map(drawField)); }
  function redrawStep(focusId) { drawFields($("fields")); const e = $(focusId); if (e) e.focus({ preventScroll: true }); }

  function next() {
    const bad = [];
    for (const x of fieldsOf(L().steps[S.step])) {
      const v = S.a[x.id], empty = v === undefined || (typeof v === "string" && !v.trim());
      const msg = x.must && empty ? x.must : x.mustIf ? x.mustIf(S.a) : "";
      $("w-" + x.id).querySelector(".err")?.remove();
      if (msg) { $("w-" + x.id).prepend(el("p", { class: "err", role: "alert" }, msg)); bad.push(x.id); }
    }
    if (bad.length) { $("w-" + bad[0]).querySelector("input,textarea")?.focus(); $("w-" + bad[0]).scrollIntoView({ block: "center" }); return; }
    if (S.back) { S.back = false; S.view = "letter"; }
    else if (S.step + 1 < L().steps.length) S.step++; else S.view = "letter";
    render();
  }
  function prev() { S.back = false; if (S.step) S.step--; else return home(); render(); }

  /* ----- पत्र ----- */
  function paper(blocks) {
    const p = el("article", { class: "paper", id: "paper", lang: "hi" });
    for (const b of blocks) {
      if (b.t === "to") p.append(el("div", { class: "to" }, b.lines.map((x, i) => el("div", { class: i ? "in" : "" }, x))));
      else if (b.t === "sub") p.append(el("p", { class: "subj" }, b.text));
      else if (b.t === "h") p.append(el("h3", {}, b.text));
      else if (b.t === "lines") p.append(el("div", { class: "lines" }, b.lines.map(x => el("div", {}, x))));
      else if (b.t === "ol") p.append(el("div", { class: "ol" }, b.items.map(([n, x]) => el("div", {}, el("b", {}, n), el("span", {}, x)))));
      else if (b.t === "sign") p.append(el("div", { class: "sign" }, el("div", {}, b.left.map(x => el("div", {}, x))), el("div", { class: "me" }, b.right.map((x, i) => el("div", { class: i === 1 ? "gap" : "" }, x)))));
      else if (b.t === "encl") p.append(el("div", { class: "encl" }, el("b", {}, b.head), b.items.map((x, i) => el("div", {}, `${i + 1}. ${x}`))));
      else p.append(el("p", {}, b.text));
    }
    return p;
  }
  function blanks() {
    const out = [];
    L().steps.forEach((st, i) => st.fields.forEach(x => { if (x.need && (!x.when || x.when(S.a)) && !String(S.a[x.id] || "").trim()) out.push([x.need, i]); }));
    return out;
  }
  function warnings() {
    const out = [];
    L().steps.forEach((st, i) => st.fields.forEach(x => { if (!x.when || x.when(S.a)) { const w = softWarn(x); if (w) out.push([w, i]); } }));
    if (S.kind === "rti") {
      const lim = (PLACES[S.a.gov] || {}).words, n = rtiPoints(S.a).join(" ").split(/\s+/).filter(Boolean).length;
      if (lim && n > lim - 150) out.push([`आपके सवाल लंबे हैं (${n} शब्द)। पूरा आवेदन ${lim} शब्दों के अंदर रखें।`, L().steps.findIndex(s => s.id === "points")]);
    }
    return out;
  }
  const goTo = i => { S.step = i; S.view = "step"; S.back = true; render(); };
  const jump = ([t, i]) => el("li", {}, el("button", { type: "button", class: "link", onclick: () => goTo(i) }, t));

  function letterView() {
    const blocks = L().build(S.a), text = letterText(blocks), bl = blanks(), wn = warnings(), note = el("p", { class: "done", role: "status" });
    const copy = async () => {
      try { await navigator.clipboard.writeText(text); }
      catch { const t = el("textarea", { class: "sr" }); t.value = text; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} t.remove(); if (!ok) { note.textContent = "कॉपी नहीं हुआ। पत्र को दबाकर चुनें और कॉपी करें।"; return; } }
      note.textContent = "पत्र कॉपी हो गया।";
    };
    const canShare = !PREVIEW && typeof navigator.share === "function";
    return el("section", {},
      el("h1", { tabindex: "-1", id: "title" }, "आपका पत्र तैयार है"),
      el("p", { class: "help" }, "छापने से पहले पूरा पढ़ लें। जो गलत हो उसे बदलें।"),
      el("p", { class: "help" }, "किसी और के लिए लिखा है? पहले पूरा पत्र उन्हें पढ़कर सुनाएँ। उनके हाँ कहने पर ही दस्तख़त या अंगूठा लगवाएँ।"),
      bl.length ? el("div", { class: "box blank" }, el("b", {}, "ये जगहें खाली हैं। यहाँ दबाकर लिखें, या छापने के बाद पेन से भरें:"), el("ul", {}, bl.map(jump))) : null,
      wn.length ? el("div", { class: "box blank" }, el("b", {}, "एक बार देख लें:"), el("ul", {}, wn.map(jump))) : null,
      paper(blocks),
      el("div", { class: "acts" },
        PREVIEW ? null : el("button", { type: "button", class: "main", onclick: () => window.print() }, "छापें या PDF बनाएँ"),
        el("button", { type: "button", class: PREVIEW ? "main" : "", onclick: copy }, "पत्र कॉपी करें"),
        canShare ? el("button", { type: "button", onclick: () => navigator.share({ title: L().short, text }).catch(() => {}) }, "व्हाट्सऐप आदि पर भेजें") : null,
        el("button", { type: "button", onclick: () => { S.step = 0; S.view = "step"; S.back = false; render(); } }, "जवाब बदलें")),
      note,
      PREVIEW ? el("p", { class: "hint" }, "यह जाँच वाला पेज है। छापने का बटन असली ऐप में है।") : null,
      canShare ? el("p", { class: "hint" }, "भेजने पर पत्र उस ऐप और उस व्यक्ति के पास चला जाता है जिसे आप चुनते हैं।") : null,
      el("div", { class: "box" }, el("h2", {}, "अब क्या करें"), el("ol", {}, L().next(S.a).map(x => el("li", {}, x)))),
      el("button", { type: "button", class: "wipe", onclick: home }, "सब मिटाएँ और नया पत्र लिखें"));
  }

  /* ----- स्क्रीन बनाना ----- */
  function render(focus = true) {
    hush();
    document.documentElement.dataset.c = S.kind ? L().color : "home";
    $("bar").hidden = S.view === "home";
    if (S.view === "home") {
      root.replaceChildren(el("section", { class: "home" },
        el("h1", { tabindex: "-1", id: "title" }, "सरकारी दफ़्तर के लिए पत्र लिखें"),
        el("p", { class: "help" }, "कुछ आसान सवालों के जवाब दें। पत्र अपने आप बन जाएगा। यह मुफ़्त है।"),
        el("div", { class: "cards" }, Object.values(LETTERS).map(l => el("button", { type: "button", class: "card " + l.color, onclick: () => start(l.key) }, icon(l.key), el("span", {}, el("b", {}, l.name), el("small", {}, l.tag))))),
        el("div", { class: "box" }, el("h2", {}, "किसी की मदद कर रहे हैं?"),
          el("ul", {}, ["सवाल उन्हें पढ़कर सुनाएँ और जवाब उन्हीं के शब्दों में लिखें।", "नाम और पता उनका लिखें, अपना नहीं।", "आधार, पासबुक या ओटीपी की फ़ोटो न लें।", "इस काम के पैसे न लें। यह ऐप मुफ़्त है।"].map(x => el("li", {}, x)))),
        el("div", { class: "priv" }, el("h2", {}, "आपकी जानकारी कहाँ जाती है?"),
          el("p", {}, "कहीं नहीं। आप जो लिखते हैं वह इसी फ़ोन पर रहता है। पेज बंद करते ही मिट जाता है।"),
          el("p", {}, "आधार नंबर, पूरा खाता नंबर, पिन या ओटीपी कहीं न लिखें।")),
        el("p", { class: "hint" }, "यह सरकारी ऐप नहीं है और कानूनी सलाह नहीं देता। नियम बदल सकते हैं, इसलिए पत्र देने से पहले दफ़्तर से पूछ लें।")));
    } else {
      setDefaults();
      const n = L().steps.length, i = S.view === "letter" ? n : S.step;
      $("where").textContent = S.view === "letter" ? L().short : `${L().short}: सवाल ${i + 1} / ${n}`;
      $("fill").style.width = (i / n * 100) + "%";
      if (S.view === "letter") root.replaceChildren(letterView());
      else {
        const st = L().steps[S.step], box = el("div", { id: "fields" }), help = f(st.help, S.a);
        root.replaceChildren(el("form", { novalidate: true, autocomplete: "off", onsubmit: e => { e.preventDefault(); next(); } },
          S.step === 0 && L().alert ? el("p", { class: "box alert" }, L().alert) : null,
          el("div", { class: "head" }, el("h1", { tabindex: "-1", id: "title" }, st.title), listenBtn(stepSpeech)),
          help ? el("p", { class: "help" }, help) : null, box,
          el("div", { class: "nav" }, el("button", { type: "button", onclick: prev }, "पीछे"), el("button", { type: "submit", class: "main" }, S.back ? "पत्र देखें" : S.step + 1 === n ? "पत्र बनाएँ" : "आगे"))));
        drawFields(box);
      }
    }
    if (focus) { scrollTo(0, 0); $("title")?.focus({ preventScroll: true }); }
  }
  $("homeBtn").addEventListener("click", () => { if (!Object.keys(S.a).length || $("leave").hidden === false) { $("leave").hidden = true; home(); } else { $("leave").hidden = false; $("stay").focus(); } });
  $("stay").addEventListener("click", () => { $("leave").hidden = true; });
  $("go").addEventListener("click", () => { $("leave").hidden = true; home(); });
  addEventListener("beforeunload", e => { if (S.kind && Object.keys(S.a).length > 3 && !PREVIEW) { e.preventDefault(); e.returnValue = ""; } });

  const boot = d => { if (d && LETTERS[d.kind]) S = d; render(false); };
  if (PREVIEW) { window.claude?.hot?.snapshot?.(() => S); window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(); }
  else { boot(); if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {}); }
}

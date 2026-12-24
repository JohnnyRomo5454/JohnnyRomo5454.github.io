/* The demo of the agents: a call, a chat and an invoice. Nothing is saved or sent: it all lives in this page. */
import { AREAS, DAYS, DOC, HOURS, ORDERS, PAPERS, SERVICES, answer, createTalk, createWorld, freeSlots, greeting, ideas, key, makePaper, money, norm, readPaper } from "./brain.js";

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, narrow = () => innerWidth <= 1080;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const remember = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
/* A link that ends in "?work" hides the contact: freelance sites do not allow it before a contract. */
const NO_CONTACT = (() => {
  const asked = new URLSearchParams(location.search).has("work");
  try { if (asked) sessionStorage.setItem("no-contact", "1"); return asked || sessionStorage.getItem("no-contact") === "1"; } catch { return asked; }
})();
const S = { lang: location.hash === "#es" || (location.hash !== "#en" && remember("agents-lang") === "es") ? 1 : 0, mode: "call", sound: true, W: createWorld(), P: PAPERS.map(makePaper), paper: 1, approved: [], state: {} };
const L = (en, es) => (S.lang ? es : en), t = (p) => p[S.lang];
const fresh = () => ({ on: false, ring: false, over: false, busy: false, talk: createTalk(S.lang), lines: [], ev: [], sec: 0 });
const talks = { call: fresh(), chat: fresh() };
const T = () => talks[S.mode];
const MODES = [["call", ["Call", "Llamar"]], ["chat", ["Chat", "Chat"]], ["paper", ["Invoice", "Factura"]]];
const PHONE = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.24c1.100.37 2.300.57 3.600.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z"/></svg>';
const HANG = '<svg viewBox="0 0 24 24" style="transform:rotate(135deg)"><path d="M6.6 10.8a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.24c1.100.37 2.300.57 3.600.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z"/></svg>';
const SEND = '<svg viewBox="0 0 24 24"><path d="M3 20.500 22 12 3 3.500 3 10l13 2-13 2z"/></svg>', MIC = '<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.900V22h2v-3.100A7 7 0 0 0 19 12z"/></svg>';

/* ---------- voice ---------- */
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
let voiceRun = 0, amp = 0, ampTo = 0.08, who = 0, audio;
const voiceOf = (lang) => {
  const all = window.speechSynthesis?.getVoices() || [], want = lang ? /^es[-_](MX|US|419|CO|EC|AR)/i : /^en[-_](US|CA|GB)/i;
  const good = (v) => /natural|neural|google|samantha|paulina|online/i.test(v.name);
  const any = all.filter((v) => v.lang.toLowerCase().startsWith(lang ? "es" : "en"));
  return any.find((v) => want.test(v.lang) && good(v)) || any.find((v) => want.test(v.lang)) || any[0];
};
window.speechSynthesis?.getVoices();
/* Says a text, or waits what it would take to say it. Always ends. */
function speak(text, lang, end) {
  const me = ++voiceRun, finish = () => { if (me !== voiceRun) return; voiceRun++; ampTo = 0.08; end?.(); };
  who = 1; ampTo = 1;
  const v = S.sound && voiceOf(lang);
  if (!v) return setTimeout(finish, calm ? 200 : 700 + text.length * 42);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v; u.lang = v.lang; u.rate = 1.04;
  u.onend = u.onerror = finish;
  speechSynthesis.speak(u);
  setTimeout(finish, 2500 + text.length * 110);
}
const hush = () => { voiceRun++; ampTo = 0.08; window.speechSynthesis?.cancel(); };
function ringTone() {
  if (!S.sound) return;
  try {
    audio ||= new AudioContext(); audio.resume();
    for (const f of [440, 480]) { const o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(0.035, n + 0.04); g.gain.setValueAtTime(0.035, n + 0.95); g.gain.linearRampToValueAtTime(0, n + 1.05); o.connect(g).connect(audio.destination); o.start(n); o.stop(n + 1.1); }
  } catch { /* No sound, then. */ }
}

/* ---------- the talk ---------- */
let tick = 0, jobs = [];
const later = (ms, f) => jobs.push(setTimeout(f, calm ? Math.min(ms, 60) : ms));
function startCall() {
  const c = (talks.call = fresh());
  jobs.forEach(clearTimeout); jobs = []; hush();
  c.on = c.ring = true; ampTo = 0.12; ringTone();
  drawTalk();
  later(1500, () => { c.ring = false; clearInterval(tick); tick = setInterval(() => { c.sec++; const e = $("#time"); if (e) e.textContent = clock(c.sec); }, 1000); ai(c, greeting(true)[S.lang], []); });
}
function startChat() { const c = (talks.chat = fresh()); c.on = true; c.lines.push({ ai: 1, x: greeting(false)[S.lang] }); }
const clock = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
function ai(c, text, ev, over) {
  const src = ev.find((e) => e.src && e.kind !== "person")?.src;
  c.busy = false;
  c.lines.push({ ai: 1, x: text, src });
  for (const e of ev) c.ev.push(e);
  const call = c === talks.call;
  if (over) finishTalk(c, call);
  drawTalk();
  if (ev.some((e) => e.kind === "booked" || e.kind === "free")) drawDocs();
  if (call && S.mode === "call") speak(text, c.talk.lang, () => { if (over) hang(); });
  else if (over && call) hang();
}
function finishTalk(c) {
  if (c.over || !c.talk.wants.length && !c.ev.length) { c.over = true; return; }
  c.over = true;
  const k = c.talk;
  c.ev.push({ kind: "sum", wants: k.wants, did: k.did, todo: k.todo });
}
function hang() {
  const c = talks.call;
  if (!c.on) return;
  hush(); jobs.forEach(clearTimeout); jobs = []; clearInterval(tick); stopMic();
  c.busy = false; c.on = c.ring = false; if (c.lines.length > 1) finishTalk(c); c.ended = true;
  if (S.mode === "call") drawTalk();
}
function tell(text) {
  const c = T(), x = String(text).trim().slice(0, 240);
  if (!x || c.busy || c.over || (S.mode === "call" && (!c.on || c.ring))) return;
  hush();
  c.lines.push({ x }); c.busy = true; who = 0; ampTo = 0.5;
  drawTalk();
  later(S.mode === "call" ? 750 : 950, () => { ampTo = 0.08; const r = answer(S.W, c.talk, x); ai(c, r.say, r.ev, r.over); });
}

/* ---------- microphone ---------- */
let mic = null;
const stopMic = () => { mic?.abort(); mic = null; $(".mic")?.setAttribute("aria-pressed", "false"); };
function listen() {
  if (mic) return stopMic();
  hush();
  mic = new Rec(); mic.lang = T().talk.lang ? "es-US" : "en-US"; mic.interimResults = true;
  const f = $(".say input");
  mic.onresult = (e) => { const r = e.results[e.results.length - 1]; if (f.isConnected) f.value = r[0].transcript; who = 0; ampTo = 0.6; if (r.isFinal) { stopMic(); f.value = ""; tell(r[0].transcript); } };
  mic.onerror = (e) => { if (e.error !== "aborted") toast(["The microphone is not available. You can write instead.", "No se pudo usar el micrófono. Puedes escribir."]); stopMic(); };
  mic.onend = () => { ampTo = 0.08; mic = null; $(".mic")?.setAttribute("aria-pressed", "false"); };
  try { mic.start(); $(".mic").setAttribute("aria-pressed", "true"); } catch { stopMic(); }
}

/* ---------- drawing ---------- */
const HEAD = {
  call: [["Call this business. An AI answers.", "Llama a este negocio. Te contesta una IA."], ["You are the customer of Bright Home, an invented company that cleans and repairs homes.", "Tú eres el cliente de Bright Home, una empresa inventada que limpia y repara casas."]],
  chat: [["Now write to it.", "Ahora escríbele."], ["The same assistant, on the website. Ask anything, also what it should not answer.", "Es el mismo asistente, en la página web. Pregúntale lo que quieras, también lo que no debería contestar."]],
  paper: [["Change a number. It notices.", "Cambia un número. Se da cuenta."], ["It reads the invoices that suppliers send, compares them with the order, and stops the wrong ones.", "Lee las facturas de los proveedores, las compara con el pedido y detiene las que están mal."]],
};
function shell() {
  document.documentElement.lang = L("en", "es");
  document.body.dataset.m = S.mode;
  const h = HEAD[S.mode], paper = S.mode === "paper";
  $("#app").innerHTML = `<div class="demo"><span>${L("Demo with invented data and a simulated AI", "Demo con datos inventados y una IA simulada")}</span><div class="seg" role="group" aria-label="${L("Language", "Idioma")}"><button data-a="lang" data-k="0" aria-pressed="${!S.lang}">EN</button><button data-a="lang" data-k="1" aria-pressed="${!!S.lang}">ES</button></div></div>
<header><span class="d co">Bright Home</span><nav class="modes" aria-label="${L("What to try", "Qué probar")}">${MODES.map(([k, n]) => `<button data-a="mode" data-k="${k}" ${k === S.mode ? 'aria-current="page"' : ""}>${t(n)}</button>`).join("")}</nav>${S.mode === "call" ? `<button class="snd" data-a="sound" aria-pressed="${S.sound}">${S.sound ? L("Sound on", "Con sonido") : L("Sound off", "Sin sonido")}</button>` : ""}</header>
<main><section class="now">${S.mode === "call" ? '<canvas id="wave" aria-hidden="true"></canvas>' : ""}<div class="you"><h1>${t(h[0])}</h1><p class="lead">${t(h[1])}</p>${paper ? `<div class="tabs" role="group" aria-label="${L("Invoices", "Facturas")}">${PAPERS.map((p, i) => `<button data-a="paper" data-k="${i}" aria-pressed="${i === S.paper}">${t(p.tab)}</button>`).join("")}</div>` : '<div class="ideas"></div><div class="slot"></div><button class="count" data-a="tobiz"></button>'}</div>
<div class="mid">${paper ? '<div class="pw"></div>' : '<div class="st"><div class="d3 phone"><div class="face"><div class="scr"></div></div></div></div>'}</div>
<div class="biz" aria-live="polite"></div></section>
${paper ? "" : `<section class="src" id="docs"><h2>${L("It only says what is written here", "Solo dice lo que está escrito aquí")}</h2><p>${L("These are the papers of the business. Change a price or block an hour, and ask it again.", "Estos son los papeles del negocio. Cambia un precio o bloquea una hora y vuelve a preguntarle.")}</p><div class="docs"></div></section>`}
<section class="end"><h2>${L("Want one that answers for you?", "¿Quieres uno que conteste por ti?")}</h2><p>${L("This demo follows fixed rules and speaks with the voice of your browser. For your business it runs on an AI model, with your documents, your calendar and your phone line.", "Esta demo sigue reglas fijas y habla con la voz de tu navegador. En tu negocio funciona con un modelo de IA, tus documentos, tu agenda y tu línea de teléfono.")}</p><div>${NO_CONTACT ? "" : `<a class="wa" href="https://wa.me/593983322890?text=${encodeURIComponent(L("Hi Johnny, I tried your AI agents.", "Hola Johnny, probé tus agentes de IA."))}" target="_blank" rel="noopener">${L("Message me on WhatsApp", "Escríbeme por WhatsApp")}</a>`}<a href="../${S.lang ? "#agents-es" : "#agents"}">${L("See my other projects", "Ver mis otros proyectos")}</a><a href="https://github.com/JohnnyRomo5454/AI-agents">${L("Source code", "Código")}</a></div></section></main>`;
  if (paper) drawPaper(true);
  else { mountPhone(); drawTalk(); drawDocs(); }
}
const NAMES = { call: ["When you call, this fills by itself.", "Cuando llames, esto se llena solo."], chat: ["Every answer leaves a note here.", "Cada respuesta deja una nota aquí."] };
function evHTML(e, n) {
  if (e.kind === "sum") {
    const row = (h, l) => (l.length ? `<p><strong>${h}:</strong> ${esc(l.map(t).join("; "))}</p>` : "");
    return `<li class="sum"><span class="d">${L("Summary", "Resumen")}</span>${row(L("Wanted", "Quería"), e.wants)}${row(L("Done", "Hecho"), e.did)}${row(L("For your team", "Para tu equipo"), e.todo)}${e.did.length || e.todo.length ? "" : `<p>${L("Nothing left to do.", "No queda nada pendiente.")}</p>`}</li>`;
  }
  return `<li class="${e.kind}" data-n="${n}"><b>${esc(t(e.title))}</b><p>${esc(t(e.detail))}</p>${e.src && e.src !== DOC.rules ? `<button data-a="src" data-k="${Object.keys(DOC).find((k) => DOC[k] === e.src)}">${esc(t(e.src))}</button>` : ""}</li>`;
}
function drawTalk() {
  const c = T(), scr = $(".scr");
  if (!scr) return;
  const call = S.mode === "call", ph = scr.closest(".phone");
  ph.classList.toggle("ring", c.ring);
  const ms = () => `<div class="ms" tabindex="0" aria-live="polite" aria-label="${L("Conversation", "Conversación")}">${c.lines.map((l) => `<div class="bb ${l.ai ? "" : "me"}">${esc(l.x)}${l.src && !call ? `<small>${esc(t(l.src))}</small>` : ""}</div>`).join("")}${c.busy ? '<div class="bb ty"><i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i></div>' : ""}</div>`;
  if (call && (!c.lines.length || c.ring)) scr.innerHTML = `<div class="dial"${c.ring ? "" : ' data-a="call" style="cursor:pointer"'}><span class="d av">BH</span><strong>Bright Home</strong><em>${c.ring ? L("Calling…", "Llamando…") : "(555) 555-0142"}</em><button class="key ${c.ring ? "" : "idle"}" ${c.ring ? 'style="background:#e5484d"' : ""} data-a="${c.ring ? "hang" : "call"}" aria-label="${c.ring ? L("Hang up", "Colgar") : L("Call", "Llamar")}">${c.ring ? HANG : PHONE}</button></div>`;
  else {
    const old = $$(".bb:not(.ty)", scr).length;
    scr.innerHTML = `<div class="hd"><span class="d av">BH</span><span>Bright Home<small>${call ? (c.on ? `<span id="time">${clock(c.sec)}</span>` : L(`Call ended, ${clock(c.sec)}`, `Llamada terminada, ${clock(c.sec)}`)) : L("AI assistant", "Asistente de IA")}</small></span></div>${ms()}${call ? `<button class="key off" ${c.on ? "" : 'style="background:#2fb574"'} data-a="${c.on ? "hang" : "call"}" aria-label="${c.on ? L("Hang up", "Colgar") : L("Call again", "Llamar otra vez")}">${c.on ? HANG : PHONE}</button>` : ""}`;
    $$(".bb:not(.ty)", scr).forEach((b, i) => { if (i < old) b.style.animation = "none"; });
    const m = $(".ms", scr); m.scrollTop = m.scrollHeight;
  }
  /* what you can say */
  const open = c.on && !c.ring && !c.over, list = open ? ideas(c.talk, S.W) : [], box = $(".ideas"), slot = $(".slot");
  const sig = JSON.stringify([open, list, c.on, c.over, S.lang, c.talk.lang]);
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig;
    box.innerHTML = open ? list.map((x, n) => `<button style="--n:${n}" data-a="idea">${esc(x[c.talk.lang])}</button>`).join("") : c.ring ? "" : `<button class="go" data-a="${call ? "call" : "again"}">${c.over || c.ended ? (call ? L("Call again", "Llamar otra vez") : L("Start again", "Empezar otra vez")) : L("Call now", "Llamar ahora")}</button>`;
    const typed = $(".say input")?.value || "", had = document.activeElement === $(".say input");
    slot.className = open ? "say" : "slot"; slot.classList.add("slot");
    slot.innerHTML = open ? `<form class="say" style="margin:0;flex:1" data-a="say"><input name="m" maxlength="240" autocomplete="off" enterkeyhint="send" aria-label="${L("Say something", "Di algo")}" placeholder="${L("Or say something else", "O di otra cosa")}" value="${esc(typed)}">${Rec && call ? `<button type="button" class="rd mic" data-a="mic" aria-pressed="false" title="${L("Your browser turns your voice into text. Some browsers use their own online service for it.", "Tu navegador convierte tu voz en texto. Algunos usan su propio servicio en internet.")}" aria-label="${L("Talk", "Hablar")}">${MIC}</button>` : ""}<button class="rd" aria-label="${L("Send", "Enviar")}">${SEND}</button></form>` : "";
    if (had) $(".say input", slot)?.focus({ preventScroll: true });
  }
  $$(".ideas button").forEach((b) => (b.disabled = open && c.busy));
  /* what the business gets */
  const biz = $(".biz"), n = c.ev.length, was = +biz.dataset.n || 0;
  if (biz.dataset.sig !== `${n}${S.lang}${S.mode}${c.sec && !c.on}` || !biz.innerHTML) {
    biz.dataset.sig = `${n}${S.lang}${S.mode}${c.sec && !c.on}`; biz.dataset.n = n;
    biz.innerHTML = `<h2>${L("What the business gets", "Lo que recibe el negocio")}</h2>${n ? `<ul class="ev">${c.ev.map((e, i) => [evHTML(e, i), i]).reverse().map((x) => x[0]).join("")}</ul>` : `<p class="none">${t(NAMES[S.mode])}</p>`}`;
    $$(".ev li", biz).forEach((e, i) => { if (i >= n - was) e.style.animation = "none"; });
  }
  const cnt = $(".count"); if (cnt) cnt.textContent = n ? L(`${n} ${n > 1 ? "notes" : "note"} for the business`, `${n} ${n > 1 ? "notas" : "nota"} para el negocio`) : "";
}
function drawDocs() {
  const d = $(".docs");
  if (!d) return;
  const show = [["deep", 2], ["deep", 3], ["deep", 4], ["standard", 2], ["standard", 3], ["oven"], ["window"], ["sofa"], ["toilet"], ["unclog"]];
  const rows = show.map(([id, b]) => { const s = SERVICES.find((x) => x.id === id), p = S.W.prices[id], n = t(s.n); return `<div class="pr"><span>${n[0].toUpperCase() + n.slice(1)}<small>${b ? (b === 2 ? L("Up to 2 bedrooms", "Hasta 2 cuartos") : L(`${b} bedrooms`, `${b} cuartos`)) : s.per ? L("Each " + s.per[0], "Cada " + s.per[1]) : ""}</small></span><label>$<input inputmode="numeric" maxlength="4" data-p="${id}" data-b="${b || ""}" value="${b ? p[b] : p}" aria-label="${n}"></label></div>`; }).join("");
  const w = (h) => (h > 12 ? h - 12 : h) + (h < 12 ? " am" : " pm");
  d.innerHTML = `<div class="doc" id="doc-prices"><h3>${t(DOC.prices)}</h3>${rows}</div><div><div class="doc" id="doc-calendar"><h3>${t(DOC.calendar)}</h3><div class="wk"><i></i>${DAYS.map((x) => `<b>${t(x)[0].toUpperCase() + t(x).slice(1, 3)}</b>`).join("")}${HOURS.map((h) => `<span>${w(h)}</span>${DAYS.map((_, i) => { const k = key([i, h]), v = S.W.cal[k], shut = i === 4 && h > 11; return shut ? `<div class="sl x">${L("Closed", "Cerrado")}</div>` : v?.name ? `<div class="sl me">${esc(v.name.split(" ")[0])}</div>` : `<button class="sl ${v ? "x" : "f"}" data-a="cal" data-k="${k}" aria-label="${t(DAYS[i])} ${w(h)}: ${v ? L("busy", "ocupado") : L("free", "libre")}">${v ? L("Busy", "Lleno") : L("Free", "Libre")}</button>`; }).join("")}`).join("")}</div></div>
<div class="facts"><div class="doc" id="doc-hours"><h3>${t(DOC.hours)}</h3>${AREAS.map((a) => `<p><strong>${a.n}</strong>, ${a.fee ? L(`$${a.fee} to get there`, `$${a.fee} por el viaje`) : L("no travel fee", "sin cargo de viaje")}</p>`).join("")}<p>${L("Monday to Friday 8 to 6, Saturday 9 to 2", "Lunes a viernes de 8 a 6, sábado de 9 a 2")}</p></div>
<div class="doc" id="doc-rules"><h3>${L("What it never does", "Lo que nunca hace")}</h3><p>${L("Give a discount or a price that is not written", "Dar un descuento o un precio que no esté escrito")}</p><p>${L("Book without a clear yes", "Agendar sin un sí claro")}</p><p>${L("Pretend to be a person", "Hacerse pasar por una persona")}</p><p>${L("Keep somebody who asks for a person", "Retener a quien pide una persona")}</p></div></div></div>`;
}

/* ---------- the invoices ---------- */
let scanT = 0;
function drawPaper(scan) {
  const p = S.P[S.paper], box = $(".pw");
  box.innerHTML = `<div class="pap ${scan && !calm ? "scan" : ""}"><h3>${esc(p.from)}</h3><div class="meta"><span>${L("Invoice", "Factura")} ${p.num}<br>${p.date}</span><span style="text-align:right">${L("Order", "Pedido")} ${p.po}<br>Bright Home</span></div><table><thead><tr><th>${L("Item", "Producto")}</th><th>${L("Qty", "Cant.")}</th><th>${L("Price", "Precio")}</th><th>${L("Amount", "Monto")}</th></tr></thead><tbody>${p.lines.map((l, i) => `<tr><td>${esc(l.n)}</td><td><input class="q" data-l="${i}" data-f="q" inputmode="decimal" value="${l.q}" aria-label="${L("Quantity", "Cantidad")}, ${esc(l.n)}"></td><td><input data-l="${i}" data-f="u" inputmode="decimal" value="${l.u.toFixed(2)}" aria-label="${L("Price", "Precio")}, ${esc(l.n)}"></td><td><input data-l="${i}" data-f="a" inputmode="decimal" value="${l.a.toFixed(2)}" aria-label="${L("Amount", "Monto")}, ${esc(l.n)}"></td></tr>`).join("")}</tbody></table><label class="tt"><span>Total</span><input data-f="total" inputmode="decimal" value="${p.total.toFixed(2)}"></label>${p.note ? `<p class="nt">${esc(t(p.note))}</p>` : ""}</div>`;
  if (scan) { S.res = null; drawResult(); clearTimeout(scanT); scanT = setTimeout(check, calm ? 50 : 850); } else check();
}
function check() { if (S.mode !== "paper") return; S.res = readPaper(S.P[S.paper], S.approved); drawResult(); }
function drawResult() {
  const w = S.res, p = S.P[S.paper], biz = $(".biz"), done = S.state[S.paper];
  $$(".pap .bad").forEach((e) => e.classList.remove("bad"));
  if (!w) { biz.innerHTML = `<h2>${L("Reading it", "La está leyendo")}</h2>`; return; }
  for (const { at } of w) { const e = at === "note" ? $(".pap .nt") : at === "total" ? $("[data-f=total]") : at[0] === "l" ? $(`[data-l="${at.slice(1)}"][data-f=q]`) : $(`[data-l="${at.slice(1)}"][data-f="${at[0]}"]`); e?.classList.add("bad"); }
  const n = w.length;
  biz.innerHTML = done ? `<div class="res ${done === "ok" ? "okk" : ""}"><span class="d">${done === "ok" ? L("Approved", "Aprobada") : L("Sent back", "Devuelta")}</span><p>${done === "ok" ? L(`${money(p.total)} for ${p.from}, ready to pay. If the same invoice comes again, it is stopped.`, `${money(p.total)} para ${p.from}, lista para pagar. Si la misma factura llega otra vez, se detiene.`) : L("The supplier gets the reasons. Nothing is paid.", "El proveedor recibe los motivos. No se paga nada.")}</p><div class="acts"><button data-a="reread">${done === "ok" ? L("Send the same one again", "Enviar la misma otra vez") : L("Start again", "Empezar otra vez")}</button></div></div>`
    : n ? `<div class="res no"><span class="d">${n > 1 ? L(`${n} things are wrong`, `Hay ${n} cosas mal`) : L("1 thing is wrong", "Hay 1 cosa mal")}</span><p>${L("It is not paid until a person looks at it.", "No se paga hasta que la vea una persona.")}</p><ul>${w.map((x) => `<li>${esc(t(x.x))}</li>`).join("")}</ul><div class="acts"><button data-a="reject">${L("Send it back", "Devolverla")}</button></div></div>`
    : `<div class="res okk"><span class="d">${L("Everything matches", "Todo coincide")}</span><p>${L(`The lines add up and match order ${p.po}. Now change any number on the paper.`, `Las cuentas están bien y coinciden con el pedido ${p.po}. Ahora cambia cualquier número del papel.`)}</p><div class="acts"><button data-a="approve">${L(`Approve ${money(p.total)}`, `Aprobar ${money(p.total)}`)}</button></div></div>`;
}

/* ---------- the phone, and the voice that crosses the screen ---------- */
let D3 = null, put3 = null, loading = false, mx = 0, my = 0, rot = [4, -10, 0];
async function mountPhone() {
  put3 = null;
  if (narrow() || navigator.connection?.saveData) return;
  if (!D3 && !loading) { loading = true; try { D3 = await (await import("../devices.js")).start({ allowSlow: new URLSearchParams(location.search).has("3d") }); } catch { D3 = null; } loading = false; }
  const el = $(".d3"), st = $(".st");
  if (!D3 || !el || put3) return;
  put3 = D3.add(el, st, { isPhone: true, tint: S.mode === "chat" ? "#2440F0" : "#0A0E2C" }); el.classList.add("gl");
}
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } });
let last = 0, wt = 0, slow = [];
function frame(now) {
  const raw = now - last, dt = Math.min(50, raw); last = now;
  const el = $(".d3");
  if (el && !narrow() && scrollY < innerHeight) {
    const shake = talks.call.ring && S.mode === "call" && !calm, k = calm ? 1 : 1 - Math.exp(-dt / 220), f = calm ? 0 : Math.sin(now / 1700);
    const still = $(".st").matches(":hover") || $(".st").contains(document.activeElement), to = [still ? rot[0] : 4 - my * 9 + f, still ? rot[1] : -9 + mx * 20 + f, shake ? Math.sin(now / 26) * 1.6 : 0];
    rot = rot.map((v, i) => v + (to[i] - v) * (i === 2 ? 1 : k));
    ["--x", "--y", "--z"].forEach((n, i) => el.style.setProperty(n, rot[i].toFixed(2) + "deg"));
    if (put3) {
      put3(rot, [0, 0]);
      if (raw < 1000 && !document.hidden) { slow.push(raw); if (slow.length === 60) { slow.sort((a, b) => a - b); if (slow[38] > 30 && !D3.lower() && !location.search.includes("3d")) { $(".gl3")?.remove(); el.classList.remove("gl"); put3 = null; D3 = null; loading = true; } slow = []; } }
    }
  }
  wave(dt);
  requestAnimationFrame(frame);
}
function wave(dt) {
  const c = $("#wave");
  if (!c || scrollY > innerHeight) return;
  const w = c.clientWidth, h = c.clientHeight, dp = Math.min(1.5, devicePixelRatio || 1), x = c.getContext("2d");
  if (c.width !== Math.round(w * dp) || c.height !== Math.round(h * dp)) { c.width = Math.round(w * dp); c.height = Math.round(h * dp); }
  amp += (ampTo - amp) * (1 - Math.exp(-dt / 170)); wt += calm ? 0 : dt * 0.001;
  x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, w, h);
  const col = who ? ["#5C72FF", "#93A4FF", "#3a49b8"] : ["#FF7A59", "#C9583B", "#FFB39E"], mid = narrow() ? 330 : h / 2, p = w / 2;
  for (let i = 0; i < 6; i++) {
    x.beginPath(); x.strokeStyle = col[i % 3]; x.globalAlpha = 0.62 - i * 0.075; x.lineWidth = i < 2 ? 3 : 2;
    for (let q = 0; q <= w; q += 8) { const d = Math.abs(q - p) / w, e = Math.exp(-d * 2.2) * (0.35 + 0.65 * Math.abs(Math.sin(q * 0.0042 - wt * 1.6 + i * 0.32))), y = mid + Math.sin(q * (0.011 + i * 0.0014) - wt * (5.5 + i * 0.35) * (q < p ? -1 : 1) + i * 0.75) * e * amp * (190 - i * 16); q ? x.lineTo(q, y) : x.moveTo(q, y); }
    x.stroke();
  }
  x.globalAlpha = 1;
}

/* ---------- what you do ---------- */
let tt;
function toast(x) { const e = $("#toast"); e.textContent = t(x); e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 3400); }
const COLOR = { call: "#0a0e2c", chat: "#2440f0", paper: "#e4ebfb" };
function go(mode, from) {
  if (mode === S.mode) return;
  if (talks.call.on) hang();
  hush(); stopMic();
  const r = from?.getBoundingClientRect();
  S.mode = mode;
  if (mode === "chat" && !talks.chat.on) startChat();
  if (r && !calm) {
    const i = document.createElement("div"), x = r.x + r.width / 2, y = r.y + r.height / 2; i.className = "ink"; i.style.background = COLOR[mode]; document.body.prepend(i);
    i.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(150vmax at ${x}px ${y}px)` }], { duration: 700, easing: "cubic-bezier(.5,.05,.2,1)" }).onfinish = () => i.remove();
  }
  shell(); scrollTo(0, 0);
}
const A = {
  lang: (e) => {
    S.lang = +e.dataset.k; remember("agents-lang", L("en", "es"));
    for (const k of ["call", "chat"]) { const c = talks[k]; if (c.lines.filter((l) => !l.ai).length === 0) { c.talk.lang = S.lang; if (k === "chat" && c.on) c.lines = [{ ai: 1, x: greeting(false)[S.lang] }]; } }
    if (talks.call.on && talks.call.lines.length < 2) hang();
    shell();
  },
  mode: (e) => go(e.dataset.k, e),
  sound: () => { S.sound = !S.sound; if (!S.sound) window.speechSynthesis?.cancel(); const b = $(".snd"); b.setAttribute("aria-pressed", S.sound); b.textContent = S.sound ? L("Sound on", "Con sonido") : L("Sound off", "Sin sonido"); },
  call: startCall,
  hang,
  again: () => { startChat(); drawTalk(); },
  idea: (e) => tell(e.textContent),
  mic: listen,
  tobiz: () => $(".biz").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }),
  src: (e) => { const d = $(`#doc-${{ faq: "rules", warranty: "rules", cancel: "rules" }[e.dataset.k] || e.dataset.k}`); if (!d) return; $$(".hit").forEach((x) => x.classList.remove("hit")); d.classList.add("hit"); d.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); setTimeout(() => d.classList.remove("hit"), 3500); },
  cal: (e) => { const k = e.dataset.k; if (S.W.cal[k]) delete S.W.cal[k]; else S.W.cal[k] = "x"; drawDocs(); $(`[data-a=cal][data-k="${k}"]`)?.focus({ preventScroll: true }); },
  paper: (e) => { S.paper = +e.dataset.k; if (S.state[S.paper] !== "ok") { S.P[S.paper] = makePaper(PAPERS[S.paper]); delete S.state[S.paper]; } $$(".tabs button").forEach((b, i) => b.setAttribute("aria-pressed", i === S.paper)); drawPaper(true); },
  approve: () => { S.state[S.paper] = "ok"; S.approved.push(S.P[S.paper].num); drawResult(); },
  reject: () => { S.state[S.paper] = "no"; drawResult(); },
  reread: () => { const again = S.state[S.paper] === "ok"; delete S.state[S.paper]; if (!again) S.P[S.paper] = makePaper(PAPERS[S.paper]); drawPaper(true); },
};
document.addEventListener("click", (ev) => { const e = ev.target.closest("[data-a]"); if (e && e.tagName !== "FORM") A[e.dataset.a]?.(e); });
document.addEventListener("submit", (ev) => { ev.preventDefault(); const i = ev.target.m; if (i?.value.trim() && !T().busy) { const x = i.value; i.value = ""; tell(x); } });
document.addEventListener("input", (ev) => {
  const e = ev.target;
  if (e.dataset.p) { const n = parseInt(e.value.replace(/\D/g, ""), 10); if (n > 0) { if (e.dataset.b) S.W.prices[e.dataset.p][e.dataset.b] = n; else S.W.prices[e.dataset.p] = n; } }
  if (e.closest(".pap")) { const p = S.P[S.paper], n = /^\s*\$?[\d,]*\.?\d*\s*$/.test(e.value) && /\d/.test(e.value) ? parseFloat(e.value.replace(/[$,\s]/g, "")) : NaN; if (e.dataset.f === "total") p.total = n; else p.lines[+e.dataset.l][e.dataset.f] = n; delete S.state[S.paper]; clearTimeout(scanT); check(); }
});
document.addEventListener("change", (ev) => { const e = ev.target; if (e.dataset.p) { const p = S.W.prices[e.dataset.p]; e.value = e.dataset.b ? p[e.dataset.b] : p; toast(["Changed. Now ask it again.", "Listo. Ahora vuelve a preguntarle."]); } });
addEventListener("pagehide", () => window.speechSynthesis?.cancel());
let wasNarrow = narrow();
addEventListener("resize", () => { if (narrow() !== wasNarrow) { wasNarrow = narrow(); shell(); } });
const want = location.hash.match(/chat|invoice/)?.[0];
if (want) { S.mode = want === "chat" ? "chat" : "paper"; if (S.mode === "chat") startChat(); }
shell();
requestAnimationFrame(frame);

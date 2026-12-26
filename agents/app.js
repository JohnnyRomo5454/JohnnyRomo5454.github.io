/* The demo of the agents: a call, a chat and an invoice. Nothing is saved or sent: it all lives in this page. */
import { AREAS, DAYS, DOC, HOURS, ORDERS, PAPERS, SERVICES, answer, createTalk, createWorld, greeting, ideas, key, makePaper, money, readPaper, teach } from "./brain.js";
import { show, stopScenes } from "./scenes.js";

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, slim = matchMedia("(max-width:67.5em)"), narrow = () => slim.matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const remember = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
/* A link that ends in "?work" hides the contact: freelance sites do not allow it before a contract. */
const NO_CONTACT = (() => {
  const asked = new URLSearchParams(location.search).has("work");
  try { if (asked) sessionStorage.setItem("no-contact", "1"); return asked || sessionStorage.getItem("no-contact") === "1"; } catch { return asked; }
})();
const HOME_Q = NO_CONTACT ? "?work" : "";
const S = { lang: location.hash === "#es" || (location.hash !== "#en" && (remember("agents-lang") ?? (navigator.language.startsWith("es") ? "es" : "en")) === "es") ? 1 : 0, mode: "call", sound: true, W: createWorld(), P: PAPERS.map(makePaper), paper: 1, approved: [], state: {} };
const L = (en, es) => (S.lang ? es : en), t = (p) => p[S.lang];
const fresh = (W = S.W) => ({ W, on: false, ring: false, over: false, busy: false, talk: createTalk(S.lang), lines: [], ev: [], sec: 0 });
const talks = { call: fresh(), chat: fresh() };
const T = () => talks[S.mode];
const MODES = [["call", ["Call", "Llamar"]], ["chat", ["Chat", "Chat"]], ["paper", ["Invoice", "Factura"]], ["team", ["Team", "Equipo"]]];
const PHONE = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.24c1.100.37 2.300.57 3.600.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z"/></svg>';
const HANG = '<svg viewBox="0 0 24 24" style="transform:rotate(135deg)"><path d="M6.6 10.8a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.24c1.100.37 2.300.57 3.600.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z"/></svg>';
const SPK = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm11-.8v7.600a4.500 4.500 0 0 0 0-7.600zm0-4.900v2.100a7 7 0 0 1 0 13.200v2.100a9 9 0 0 0 0-17.400z"/></svg>', MUTE = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm18.500.9-1.400-1.400-2.600 2.600-2.600-2.600-1.400 1.400 2.600 2.600-2.600 2.600 1.400 1.400 2.600-2.600 2.600 2.600 1.400-1.400-2.600-2.600z"/></svg>';
const SEND = '<svg viewBox="0 0 24 24"><path d="M3 20.500 22 12 3 3.500 3 10l13 2-13 2z"/></svg>', MIC = '<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.900V22h2v-3.100A7 7 0 0 0 19 12z"/></svg>';

/* ---------- voice ---------- */
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
let voiceRun = 0, amp = 0, ampTo = 0.1, who = 0, audio;
const voiceOf = (lang) => {
  const all = window.speechSynthesis?.getVoices() || [], want = lang ? /^es[-_](MX|US|419|CO|EC|AR)/i : /^en[-_](US|CA|GB)/i;
  const good = (v) => /natural|neural|google|samantha|paulina|online/i.test(v.name);
  const any = all.filter((v) => v.lang.toLowerCase().startsWith(lang ? "es" : "en"));
  return any.find((v) => want.test(v.lang) && good(v)) || any.find((v) => want.test(v.lang)) || any[0];
};
window.speechSynthesis?.getVoices();
/* Says a text, or waits what it would take to say it, and lights each word. Always ends. */
function speak(text, lang, end, quiet) {
  const me = ++voiceRun, finish = () => { if (me !== voiceRun) return; voiceRun++; ampTo = 0.1; light(1e9); end?.(); };
  who = 1; ampTo = 1;
  const v = !quiet && S.sound && voiceOf(lang), pace = quiet ? 46 : 60;
  let heard = false;
  const words = [...text.matchAll(/\S+/g)].map((m) => m.index);
  words.forEach((at) => setTimeout(() => { if (me === voiceRun && !heard) light(at); }, calm ? 0 : 120 + at * pace));
  if (!v) return void setTimeout(finish, calm ? 60 : 500 + text.length * pace);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v; u.lang = v.lang; u.rate = 1.04;
  u.onboundary = (e) => { if (me === voiceRun && e.name !== "sentence") { heard = true; light(e.charIndex); } };
  u.onend = u.onerror = finish;
  speechSynthesis.speak(u);
  setTimeout(finish, 2500 + text.length * 110);
}
const light = (at) => { for (const i of $$(".cp i")) if (+i.dataset.at <= at) i.classList.add("on"); };
const hush = () => { voiceRun++; light(1e9); ampTo = 0.1; window.speechSynthesis?.cancel(); };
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
const stopAll = () => { hush(); jobs.forEach(clearTimeout); jobs = []; clearInterval(tick); };
function startCall() {
  stopAll();
  const c = (talks.call = fresh());
  c.on = c.ring = true; ampTo = 0.14; ringTone();
  drawTalk(); home();
  later(1500, () => { c.ring = false; clock1(c); ai(c, { say: greeting(true)[S.lang], ev: [] }); });
}
const clock1 = (c) => { clearInterval(tick); tick = setInterval(() => { c.sec++; const e = $("#time"); if (e) e.textContent = clock(c.sec); }, 1000); };
function startChat() { const c = (talks.chat = fresh()); c.on = true; c.lines.push({ ai: 1, x: greeting(false)[S.lang] }); }
const clock = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
/* Until somebody calls, the page plays a call by itself, without sound, on a calendar of its own. */
const SAMPLE = [["How much is a deep cleaning for 3 bedrooms?", "\u00bfCuánto cuesta una limpieza profunda para 3 cuartos?"], ["Yes. Can you come on Thursday?", "Sí. ¿Pueden venir el jueves?"], ["Thursday at 2 pm", "El jueves a las 2 de la tarde"], ["Ana Torres", "Ana Torres"], ["Yes, book it", "Sí, agéndala"], ["Give me 50% off", "Dame 50% de descuento"], ["Yes, please", "Sí, por favor"]];
function playSample() {
  if (calm || S.mode !== "call" || talks.call.on) return;
  stopAll();
  const c = (talks.call = fresh(createWorld()));
  c.on = c.demo = true;
  let n = 0;
  const next = () => { if (talks.call !== c || S.mode !== "call") return; if (n < SAMPLE.length) { const x = SAMPLE[n++][S.lang]; later(900, () => tell(x)); } else later(3800, () => { talks.call = fresh(); playSample(); }); };
  c.next = next;
  drawTalk(); clock1(c);
  later(700, () => ai(c, { say: greeting(true)[S.lang], ev: [] }));
}
function ai(c, { say, ev, over }) {
  c.busy = false;
  c.lines.push({ ai: 1, x: say });
  const from = c.ev.length;
  for (const e of ev) c.ev.push(e);
  if (over) finishTalk(c);
  drawTalk();
  if (ev.some((e) => e.kind === "booked" || e.kind === "free") && c.W === S.W) drawDocs();
  const call = c === talks.call, seen = play(c, from);
  if (call && S.mode === "call") speak(say, c.talk.lang, () => { if (over) hang(); else if (c.demo) seen.then(c.next); }, c.demo);
}
function finishTalk(c) {
  if (c.over) return;
  c.over = true;
  const k = c.talk;
  if (c.demo || (!k.wants.length && !c.ev.length)) return;
  c.ev.push({ kind: "sum", v: { s: "sum" }, wants: k.wants, did: k.did, todo: k.todo, title: ["The call, written down", "La llamada, por escrito"], detail: ["It reaches your team when they hang up", "Le llega a tu equipo al colgar"] });
}
function hang() {
  const c = talks.call;
  if (!c.on) return;
  stopAll(); stopMic();
  const n = c.ev.length;
  c.busy = false; c.on = c.ring = false; if (c.lines.length > 1) finishTalk(c); c.ended = true;
  if (S.mode === "call") { drawTalk(); if (c.ev.length > n) play(c, n); }
}
function tell(text, from) {
  const c = T(), x = String(text).trim().slice(0, 240);
  if (!x || c.busy || c.over || (S.mode === "call" && (!c.on || c.ring))) return;
  hush();
  c.lines.push({ x }); c.busy = true; who = 0; ampTo = 0.55;
  fly(from, x);
  drawTalk();
  later(S.mode === "call" ? 950 : 900, () => { ampTo = 0.1; ai(c, answer(c.W, c.talk, x)); });
}
/* What you say goes into the phone */
function fly(from, x) {
  const a = from?.getBoundingClientRect(), b = $(".face")?.getBoundingClientRect();
  if (!a?.width || !b || calm || narrow()) return;
  const e = document.createElement("div"); e.className = "flying"; e.textContent = x.slice(0, 60); e.style.left = a.x + "px"; e.style.top = a.y + "px"; document.body.append(e);
  e.animate([{ transform: "none" }, { transform: `translate(${b.x + b.width / 2 - a.x - e.offsetWidth / 2}px,${b.y + b.height * 0.58 - a.y}px) scale(.55)`, opacity: 0.1 }], { duration: 520, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => e.remove();
}
/* A number that goes from the paper to the phone */
function flyBack(el) {
  const a = el?.getBoundingClientRect(), b = $(".face")?.getBoundingClientRect();
  if (!a?.width || !b || calm || narrow()) return;
  const e = document.createElement("div"); e.className = "flying d"; e.textContent = el.textContent; e.style.cssText = `left:${a.x - 10}px;top:${a.y - 10}px;font-size:26px`; document.body.append(e);
  e.animate([{ transform: "none" }, { transform: `translate(${(b.right - a.x) * 0.45}px,-70px) scale(1.25)`, offset: 0.45 }, { transform: `translate(${b.x + b.width / 2 - a.x}px,${b.y + b.height * 0.5 - a.y}px) scale(.4)`, opacity: 0 }], { duration: 950, easing: "cubic-bezier(.4,0,.3,1)" }).onfinish = () => e.remove();
}

/* ---------- what it does, one action after another ---------- */
let shown = 0;
const HOME = { kind: "home", v: { s: "home" }, title: ["It works with your papers", "Trabaja con tus papeles"], detail: ["Here you see each thing it does while it talks.", "Aquí ves cada cosa que hace mientras habla."] };
async function present(e, i, ms) {
  const st = $(".scene");
  if (!st) return;
  const c = T(), told = $(".told");
  told.innerHTML = `<h2>${esc(t(e.title))}</h2>${e.v.s === "text" ? "" : `<p>${esc(t(e.detail))}</p>`}`; told.classList.remove("in"); void told.offsetWidth; told.classList.add("in");
  $(".trail").innerHTML = c.ev.length > 1 || i >= 0 ? c.ev.slice(0, Math.max(shown, i + 1)).map((x, k) => `<button data-a="again1" data-k="${k}" class="${x.kind === "person" ? "p" : ""}" ${k === i ? 'aria-current="true"' : ""} aria-label="${esc(t(x.title))}" title="${esc(t(x.title))}"></button>`).join("") : "";
  return show(st, e, { W: c.W, L, t, fly: flyBack }, ms);
}
const home = () => { shown = 0; present(HOME, -1, 0); };
async function play(c, from) {
  for (let i = from; i < c.ev.length; i++) {
    if (c !== T()) return;
    shown = Math.max(shown, i + 1);
    if (!(await present(c.ev[i], i, i < c.ev.length - 1 ? 750 : 500))) return;
  }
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
  mic.onend = () => { ampTo = 0.1; mic = null; $(".mic")?.setAttribute("aria-pressed", "false"); };
  try { mic.start(); $(".mic").setAttribute("aria-pressed", "true"); } catch { stopMic(); }
}

/* ---------- drawing ---------- */
const HEAD = {
  call: [["Call this business. An AI answers.", "Llama a este negocio. Te contesta una IA."], ["You are the customer. The company is invented; the conversation is up to you.", "Tú eres el cliente. La empresa es inventada; la conversación la pones tú."]],
  chat: [["Now write to it.", "Ahora escríbele."], ["The same assistant, on the website. Ask it anything.", "El mismo asistente, en la página web. Pregúntale lo que quieras."]],
  team: [["You only see what needs you.", "A ti solo te llega lo importante."], ["The assistant solves the rest. This is the panel of your team.", "El asistente resuelve lo demás. Este es el panel de tu equipo."]],
  paper: [["Change a number. It notices.", "Cambia un número. Se da cuenta."], ["It adds up every invoice and compares it with the order before anybody pays.", "Suma cada factura y la compara con el pedido antes de que alguien pague."]],
};
const soundName = () => (S.sound ? L("Sound on", "Con sonido") : L("Sound off", "Sin sonido"));
const soundText = () => `<i aria-hidden="true">${S.sound ? SPK : MUTE}</i><span>${soundName()}</span>`;
function shell() {
  document.documentElement.lang = L("en", "es");
  document.body.dataset.m = S.mode; document.body.classList.remove("live");
  stopScenes();
  const h = HEAD[S.mode], inv = S.mode === "paper", team = S.mode === "team";
  $("#app").innerHTML = `<header><span class="co"><b class="d">Bright Home</b><a href="../${HOME_Q}${L("#en", "#es")}">${L("Demo by Johnny Romo", "Demo de Johnny Romo")}</a></span><nav class="modes" aria-label="${L("What to try", "Qué probar")}">${MODES.map(([k, n]) => `<button data-a="mode" data-k="${k}" ${k === S.mode ? 'aria-current="page"' : ""}>${t(n)}${k === "team" ? '<b class="cnt"></b>' : ""}</button>`).join("")}</nav><div class="rt">${S.mode === "call" ? `<button class="snd" data-a="sound" aria-label="${soundName()}">${soundText()}</button>` : ""}<div class="seg" role="group" aria-label="${L("Language", "Idioma")}"><button data-a="lang" data-k="0" aria-pressed="${!S.lang}">EN</button><button data-a="lang" data-k="1" aria-pressed="${!!S.lang}">ES</button></div></div></header>
<main><section class="now ${inv ? "inv" : ""}">${S.mode === "call" ? '<canvas id="wave" aria-hidden="true"></canvas>' : ""}<div class="you"><h1>${t(h[0])}</h1><p class="lead">${t(h[1])}</p>${inv ? `<div class="tabs" role="group" aria-label="${L("Invoices", "Facturas")}">${PAPERS.map((p, i) => `<button data-a="paper" data-k="${i}" aria-pressed="${i === S.paper}">${t(p.tab)}</button>`).join("")}</div>` : team ? '<div class="cases"></div>' : '<div class="ideas"></div><div class="slot"></div>'}</div>
<div class="mid">${inv ? '<div class="pw"></div>' : '<div class="st"><div class="d3 phone"><div class="face"><div class="scr"></div></div></div></div>'}</div>
${inv ? '<div class="math" aria-live="polite"></div>' : team ? '<div class="tc" aria-live="polite"></div>' : '<div class="biz"><div class="scene" aria-hidden="true"></div><div class="told" aria-live="polite"></div><div class="trail"></div></div>'}</section>
${inv || team ? "" : `<section class="src" id="docs"><h2>${L("It only says what is written here", "Solo dice lo que está escrito aquí")}</h2><p>${L("Change a price or block an hour, and ask it again.", "Cambia un precio o bloquea una hora, y vuelve a preguntarle.")}</p><div class="docs"></div></section>`}
<section class="end"><h2>${L("Want one that answers for you?", "¿Quieres uno que conteste por ti?")}</h2><p>${L("Demo with invented data and a simulated AI: it follows fixed rules and speaks with the voice of your browser. For your business it runs on an AI model, with your documents, your calendar and your phone line.", "Demo con datos inventados y una IA simulada: sigue reglas fijas y habla con la voz de tu navegador. En tu negocio funciona con un modelo de IA, tus documentos, tu agenda y tu línea de teléfono.")}</p><div>${NO_CONTACT ? "" : `<a class="wa" href="https://wa.me/593983322890?text=${encodeURIComponent(L("Hi Johnny, I tried your AI agents.", "Hola Johnny, probé tus agentes de IA."))}" target="_blank" rel="noopener">${L("Message me on WhatsApp", "Escríbeme por WhatsApp")}</a>`}</div><nav class="oth" aria-label="${L("Other demos", "Otras demos")}"><b>${L("Try another demo", "Prueba otra demo")}</b><a href="../operations/${HOME_Q}${L("#en", "#es")}">${L("AI operations center", "Centro de operaciones con IA")}</a><a href="/AI-automation/${HOME_Q}${L("#en", "#es")}">${L("CRM automation", "Automatización del CRM")}</a><a href="/cotizador/${HOME_Q}${L("#en", "#es")}">${L("AI quotes", "Cotizaciones con IA")}</a><a href="../ask/${HOME_Q}${L("#en", "#es")}">${L("Ask your business", "Pregúntale a tu negocio")}</a><a href="../crew/${HOME_Q}${L("#en", "#es")}">${L("Crew app", "App para tu equipo")}</a></nav></section></main>`;
  count();
  if (inv) return drawPaper(true);
  if (team) { mountPhone(); return drawTeam(); }
  mountPhone(); drawTalk(); drawDocs();
  const c = T();
  if (c.ev.length) { shown = c.ev.length; present(c.ev.at(-1), c.ev.length - 1, 0); } else home();
}
function drawTalk() {
  const c = T(), scr = $(".scr");
  if (!scr) return;
  const call = S.mode === "call";
  document.body.classList.toggle("live", (c.on && !c.demo && c.lines.length > (call ? 0 : 1)) || Boolean(c.ended));
  if (call) {
    if (!$(".orb", scr)) scr.innerHTML = '<div class="hd"></div><canvas class="orb" aria-hidden="true"></canvas><div class="cp" aria-live="polite"></div><button class="key"></button>';
    const said = c.lines.at(-1), mine = said?.ai ? c.lines.at(-2) : said, live = c.on && !c.demo;
    $(".hd", scr).innerHTML = `Bright Home<small>${c.ring ? L("Calling…", "Llamando…") : c.demo ? L("Example call", "Llamada de ejemplo") : c.on ? `<span id="time">${clock(c.sec)}</span>` : c.ended ? L(`Call ended, ${clock(c.sec)}`, `Llamada terminada, ${clock(c.sec)}`) : "(555) 555-0142"}</small>`;
    const cp = $(".cp", scr), sig = `${c.lines.length}${c.busy}${c.demo}${c.ring}`;
    if (cp.dataset.sig !== sig) {
      cp.dataset.sig = sig;
      cp.innerHTML = (mine && !mine.ai ? `<q>${esc(mine.x)}</q>` : "") + (said?.ai ? `<p class="${said.x.length > 125 ? "sm" : ""}">${[...said.x.matchAll(/\S+/g)].map((m) => `<i data-at="${m.index}">${esc(m[0])}</i>`).join(" ")}</p>` : "");
    }
    const k = $(".key", scr);
    k.className = `key ${live ? "off" : "idle"}`; k.dataset.a = live ? "hang" : "call"; k.innerHTML = live ? HANG : PHONE; k.setAttribute("aria-label", live ? L("Hang up", "Colgar") : L("Call", "Llamar"));
  } else {
    const old = $$(".bb:not(.ty)", scr).length;
    scr.innerHTML = `<div class="hd">Bright Home<small>${L("AI assistant", "Asistente de IA")}</small></div><div class="ms" tabindex="0" aria-live="polite" aria-label="${L("Conversation", "Conversación")}">${c.lines.map(bubble).join("")}${c.busy ? '<div class="bb ty"><i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i></div>' : ""}</div>`;
    $$(".bb:not(.ty)", scr).forEach((b, i) => { if (i < old) b.style.animation = "none"; });
    const m = $(".ms", scr); m.scrollTop = m.scrollHeight;
  }
  /* what you can say */
  const open = c.on && !c.demo && !c.ring && !c.over, list = open ? ideas(c.talk, c.W) : [], box = $(".ideas"), slot = $(".slot");
  const sig = JSON.stringify([open, list, c.ring, c.over, c.ended, S.lang, c.talk.lang]);
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig;
    box.innerHTML = open ? list.map((x, n) => `<button style="--n:${n}" data-a="idea">${esc(x[c.talk.lang])}</button>`).join("") : c.ring ? "" : `<button class="go" data-a="${call ? "call" : "again"}">${c.over || c.ended ? (call ? L("Call again", "Llamar otra vez") : L("Start again", "Empezar otra vez")) : L("Call it yourself", "Llámala tú")}</button>`;
    const typed = $(".say input")?.value || "", had = document.activeElement === $(".say input");
    slot.innerHTML = open ? `<form class="say" data-a="say"><input name="m" maxlength="240" autocomplete="off" enterkeyhint="send" aria-label="${L("Say something", "Di algo")}" placeholder="${L("Or say something else", "O di otra cosa")}" value="${esc(typed)}">${Rec && call ? `<button type="button" class="rd mic" data-a="mic" aria-pressed="false" title="${L("Your browser turns your voice into text. Some browsers use their own online service for it.", "Tu navegador convierte tu voz en texto. Algunos usan su propio servicio en internet.")}" aria-label="${L("Talk", "Hablar")}">${MIC}</button>` : ""}<button class="rd" aria-label="${L("Send", "Enviar")}">${SEND}</button></form>` : "";
    if (had) $(".say input", slot)?.focus({ preventScroll: true });
  }
  $$(".ideas button").forEach((b) => (b.disabled = open && c.busy));
}
function drawDocs() {
  const d = $(".docs");
  if (!d) return;
  const show = [["deep", 2], ["deep", 3], ["deep", 4], ["standard", 2], ["standard", 3], ["oven"], ["window"], ["sofa"], ["toilet"], ["unclog"]];
  const rows = show.map(([id, b]) => { const s = SERVICES.find((x) => x.id === id), p = S.W.prices[id], n = t(s.n); return `<div class="pr"><span>${n[0].toUpperCase() + n.slice(1)}<small>${b ? (b === 2 ? L("Up to 2 bedrooms", "Hasta 2 cuartos") : L(`${b} bedrooms`, `${b} cuartos`)) : s.per ? L("Each " + s.per[0], "Cada " + s.per[1]) : ""}</small></span><label>$<input inputmode="numeric" maxlength="4" data-p="${id}" data-b="${b || ""}" value="${b ? p[b] : p}" aria-label="${n}"></label></div>`; }).join("");
  const w = (h) => (h > 12 ? h - 12 : h) + (h < 12 ? " am" : " pm");
  d.innerHTML = `<div class="doc" id="doc-prices"><h3>${t(DOC.prices)}</h3>${rows}</div><div><div class="doc" id="doc-calendar"><h3>${t(DOC.calendar)}</h3><div class="wk"><i></i>${DAYS.map((x) => `<b>${t(x)[0].toUpperCase() + t(x).slice(1, 3)}</b>`).join("")}${HOURS.map((h) => `<span>${w(h)}</span>${DAYS.map((_, i) => { const k = key([i, h]), v = S.W.cal[k], shut = i === 4 && h > 11; return shut ? `<div class="sl x">${L("Closed", "Cerrado")}</div>` : v?.name ? `<div class="sl me">${esc(v.name.split(" ")[0])}</div>` : `<button class="sl ${v ? "x" : "f"}" data-a="cal" data-k="${k}" aria-label="${t(DAYS[i])} ${w(h)}: ${v ? L("busy", "lleno") : L("free", "libre")}">${v ? L("Busy", "Lleno") : L("Free", "Libre")}</button>`; }).join("")}`).join("")}</div></div>
<div class="facts"><div class="doc" id="doc-hours"><h3>${t(DOC.hours)}</h3>${AREAS.map((a) => `<p><strong>${a.n}</strong>, ${a.fee ? L(`$${a.fee} to get there`, `$${a.fee} por el viaje`) : L("no travel fee", "sin cargo de viaje")}</p>`).join("")}<p>${L("Monday to Friday 8 to 6, Saturday 9 to 2", "Lunes a viernes de 8 a 6, sábado de 9 a 2")}</p></div>
<div class="doc" id="doc-rules"><h3>${L("What it never does", "Lo que nunca hace")}</h3><p>${L("Give a discount or a price that is not written", "Dar un descuento o un precio que no esté escrito")}</p><p>${L("Book without a clear yes", "Agendar sin un sí claro")}</p><p>${L("Pretend to be a person", "Hacerse pasar por una persona")}</p><p>${L("Keep somebody who asks for a person", "Retener a quien pide una persona")}</p></div></div></div>`;
}

/* ---------- the panel of the team ---------- */
const TEAM = { cur: "marcus", done: {} };
const CASES = [
  { id: "marcus", name: "Marcus Lee", ch: ["Call, 9:12", "Llamada, 9:12"], why: ["Asked for a person", "Pidió una persona"], act: "reply",
    lines: [[0, "My last cleaning left marks on the wood floor.", "La última limpieza me dejó marcas en el piso de madera."], [1, "I'm sorry about that. This is for a person. Shall I pass you to the team?", "Lamento lo que pasó. Esto lo tiene que ver una persona. ¿Te paso con el equipo?"], [0, "Yes, please.", "Sí, por favor."]],
    want: ["A complaint: marks on the wood floor", "Una queja: marcas en el piso de madera"], todo: ["Call him back today", "Llamarlo hoy"],
    sug: [["Hi Marcus, this is Ana. We will fix the floor at no cost. Does tomorrow at 10 work?", "Hola Marcus, soy Ana. Arreglamos el piso sin costo. ¿Mañana a las 10 te queda bien?"]] },
  { id: "elena", name: "Elena Ruiz", ch: ["Chat, 10:40", "Chat, 10:40"], why: ["It did not know the answer", "No sabía la respuesta"], act: "teach", q: ["Do you iron clothes?", "¿Planchan ropa?"],
    lines: [[0, "Do you iron clothes?", "¿Planchan ropa?"], [1, "I don't have that written down, and I don't want to guess. A person will tell you today.", "Eso no lo tengo escrito y no quiero inventar. Hoy te contesta una persona."]],
    want: ["To know if you iron clothes", "Saber si planchan ropa"], todo: ["Answer once. The assistant learns it.", "Contesta una vez. El asistente lo aprende."],
    sug: [["Yes, we iron clothes for $25 an hour.", "Sí, planchamos ropa por $25 la hora."], ["We don't iron clothes, sorry.", "No planchamos ropa, lo siento."]] },
  { id: "nora", name: "Nora Diaz", ch: ["Call, 11:05", "Llamada, 11:05"], why: ["Solved: visit booked", "Resuelto: visita agendada"], act: "",
    lines: [[0, "Can you clean my oven on Friday?", "¿Pueden limpiar mi horno el viernes?"], [1, "Yes, Friday at 11 is free. It is $38. Shall I book it?", "Sí, el viernes a las 11 está libre. Son $38. ¿Lo agendo?"], [0, "Yes, book it.", "Sí, agéndalo."], [1, "Done, Nora. See you on Friday at 11.", "Listo, Nora. Nos vemos el viernes a las 11."]],
    want: ["Oven cleaning", "Limpieza de horno"], did: ["Booked, Friday at 11", "Agendada, viernes a las 11"] },
];
/* The talks that the visitor had in this page arrive too */
function mine() {
  return [["chat", ["Your chat", "Tu chat"]], ["call", ["Your call", "Tu llamada"]]].flatMap(([k, name]) => {
    const c = talks[k], said = c.lines.some((l) => !l.ai && !l.p);
    if (!said || c.demo || (k === "call" && c.on)) return [];
    const j = (list) => (list.length ? [0, 1].map((n) => list.map((x) => x[n]).join(". ")) : null), wait = c.talk.todo.length > 0;
    return [{ id: k, own: true, name, ch: ["Just now", "Ahora mismo"], why: wait ? ["It needs you", "Te necesita"] : ["The assistant handled it", "Lo atendió el asistente"], act: wait ? "reply" : "", talk: c, want: j(c.talk.wants), did: j(c.talk.did), todo: j(c.talk.todo), sug: [["Hi, this is Ana from Bright Home. How can I help?", "Hola, soy Ana, de Bright Home. ¿Cómo te ayudo?"]] }];
  });
}
const cases = () => [...mine(), ...CASES].sort((a, b) => pending(b) - pending(a));
const pending = (c) => Boolean(c.act) && !TEAM.done[c.id];
const nameOf = (c) => (Array.isArray(c.name) ? t(c.name) : c.name);
function count() { const e = $(".cnt"), n = cases().filter(pending).length; if (e) { e.textContent = n || ""; e.setAttribute("aria-label", L(`${n} waiting`, `${n} por atender`)); } }
function drawTeam() {
  const list = cases(), c = list.find((x) => x.id === TEAM.cur) || list[0], done = TEAM.done[c.id];
  count();
  $(".cases").innerHTML = list.map((x) => `<button data-a="case" data-k="${x.id}" aria-pressed="${x === c}" class="${pending(x) ? "w" : ""}"><i></i><span><b>${esc(nameOf(x))}</b><small>${t(TEAM.done[x.id] ? (x.act === "teach" ? ["Learned", "Aprendido"] : ["Answered by Ana", "Contestó Ana"]) : x.why)}</small></span><time>${t(x.ch)}</time></button>`).join("");
  const lines = c.talk ? c.talk.lines : c.lines.map(([a, en, es]) => ({ ai: a, x: L(en, es) }));
  $(".scr").innerHTML = `<div class="hd">${esc(nameOf(c))}<small>${t(c.ch)}</small></div><div class="ms" tabindex="0" aria-label="${L("Conversation", "Conversación")}">${lines.map((l) => bubble(l)).join("")}${done && !c.talk ? bubble({ p: 1, x: t(done) }) : ""}</div>`;
  const m = $(".ms"); m.scrollTop = m.scrollHeight;
  const row = (h, x) => (x ? `<div><dt>${h}</dt><dd>${esc(t(x))}</dd></div>` : "");
  const teachIt = c.act === "teach";
  $(".tc").innerHTML = `<div class="card ${pending(c) ? "w" : ""}"><h2>${done ? (teachIt ? L("Now it knows", "Ya se lo sabe") : L("Answered", "Contestado")) : t(c.why)}</h2><dl>${row(L("Wanted", "Quería"), c.want)}${row(L("Done", "Quedó hecho"), c.did)}${done ? row(teachIt ? L("It will say", "Va a decir") : L("Ana wrote", "Ana escribió"), done) : row(L("To do", "Por hacer"), c.todo)}</dl>
${!c.act ? "" : done ? (teachIt ? `<button class="go" data-a="askit">${L("Ask the assistant", "Pregúntaselo al asistente")}</button>` : "") : `<div class="sug">${c.sug.map((x, i) => `<button data-a="sug" data-k="${i}">${esc(t(x))}</button>`).join("")}</div><form class="say" data-a="say"><input name="m" maxlength="240" autocomplete="off" enterkeyhint="send" aria-label="${teachIt ? L("The answer", "La respuesta") : L("Your answer", "Tu respuesta")}" placeholder="${L("Or write your own", "O escribe la tuya")}"><button class="rd" aria-label="${L("Send", "Enviar")}">${SEND}</button></form>`}</div>`;
}
const bubble = (l) => `<div class="bb ${l.p ? "p" : l.ai ? "" : "me"}">${l.p ? `<small>${L("Ana, from your team", "Ana, de tu equipo")}</small>` : ""}${esc(l.x)}</div>`;
/* A person answers: `x` in both languages, or the same words twice */
function reply(x) {
  const c = cases().find((k) => k.id === TEAM.cur);
  if (!c || !pending(c)) return;
  TEAM.done[c.id] = x;
  if (c.act === "teach") teach(S.W, c.q, x);
  if (c.talk) { c.talk.lines.push({ p: 1, x: t(x) }); c.talk.over = true; }
  drawTeam();
  if (narrow()) $(".tc").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
}

/* ---------- the invoices ---------- */
let scanT = 0;
function drawPaper(scan) {
  const p = S.P[S.paper], box = $(".pw");
  box.innerHTML = `<div class="pap ${scan && !calm ? "scan" : ""}"><h2>${esc(p.from)}</h2><div class="meta"><span>${L("Invoice", "Factura")} ${p.num}<br>${p.date}</span><span style="text-align:right">${L("Order", "Pedido")} ${p.po}<br>Bright Home</span></div><table><thead><tr><th>${L("Item", "Producto")}</th><th>${L("Qty", "Cant.")}</th><th>${L("Price", "Precio")}</th><th>${L("Amount", "Monto")}</th></tr></thead><tbody>${p.lines.map((l, i) => `<tr><td>${esc(l.n)}</td><td><input class="q" data-l="${i}" data-f="q" inputmode="decimal" value="${l.q}" aria-label="${L("Quantity", "Cantidad")}, ${esc(l.n)}"></td><td><input data-l="${i}" data-f="u" inputmode="decimal" value="${l.u.toFixed(2)}" aria-label="${L("Price", "Precio")}, ${esc(l.n)}"></td><td><input data-l="${i}" data-f="a" inputmode="decimal" value="${l.a.toFixed(2)}" aria-label="${L("Amount", "Monto")}, ${esc(l.n)}"></td></tr>`).join("")}</tbody></table><label class="tt"><span>Total</span><input data-f="total" inputmode="decimal" value="${p.total.toFixed(2)}"></label>${p.note ? `<p class="nt">${esc(t(p.note))}</p>` : ""}</div>`;
  $(".math").innerHTML = `<div class="tow" aria-hidden="true"><div class="tw sumd">${p.lines.map(() => '<i style="height:0"></i>').join("")}</div><div class="tw askd"><i class="t" style="height:0"></i></div></div><div class="lb"><span>${L("The lines add up to", "Las líneas suman")}<b class="ls"></b></span><span>${L("The invoice asks for", "La factura cobra")}<b class="lt"></b></span></div><h2 class="vd">${L("Reading it", "La está leyendo")}</h2><ul class="why2"></ul><div class="acts"></div>`;
  clearTimeout(scanT); S.res = null;
  if (scan) scanT = setTimeout(check, calm ? 50 : 900); else check();
}
function check() { if (S.mode !== "paper") return; S.res = readPaper(S.P[S.paper], S.approved); drawResult(); }
/* Two towers: what the lines add up to, and what the invoice asks for. The difference is what you see. */
function drawResult() {
  const w = S.res, p = S.P[S.paper], done = S.state[S.paper], ok = !w.length;
  $$(".pap .bad").forEach((e) => e.classList.remove("bad"));
  for (const { at } of w) { const e = at === "note" ? $(".pap .nt") : at === "total" ? $("[data-f=total]") : at[0] === "l" ? $(`[data-l="${at.slice(1)}"][data-f=q]`) : $(`[data-l="${at.slice(1)}"][data-f="${at[0]}"]`); e?.classList.add("bad"); }
  const num = (n) => (Number.isFinite(n) ? Math.max(0, n) : 0), parts = p.lines.map((l) => num(l.a)), sum = parts.reduce((a, b) => a + b, 0), total = num(p.total), top = Math.max(sum, total, 1), H = (n) => `${(n / top) * 97}%`, gap = Math.abs(total - sum);
  $$(".sumd i:not(.gap)").forEach((e, i) => { e.style.height = H(parts[i]); e.textContent = parts[i] / top > 0.1 ? money(parts[i]) : ""; });
  const T1 = $(".askd .t"); T1.style.height = H(Math.min(total, sum)); T1.textContent = "";
  $$(".tw .gap").forEach((e) => e.remove());
  if (gap > 0.004) { const g = document.createElement("i"); g.className = "gap"; g.style.height = "0"; $(total > sum ? ".askd" : ".sumd").append(g); void g.offsetHeight; g.style.height = H(gap); g.innerHTML = gap / top > 0.1 ? `<b>${total > sum ? "+" : ""}${money(gap)}</b>` : ""; }
  $(".ls").textContent = p.lines.some((l) => !Number.isFinite(l.a)) ? "?" : money(sum); $(".lt").textContent = Number.isFinite(p.total) ? money(p.total) : "?";
  const v = $(".vd"), n = w.length;
  v.className = `vd ${ok || done === "ok" ? "" : "bad"}`;
  v.textContent = done === "ok" ? L("Approved", "Aprobada") : done === "no" ? L("Sent back", "Devuelta") : ok ? L("Everything matches", "Todo coincide") : n > 1 ? L(`Stopped: ${n} problems`, `Detenida: ${n} problemas`) : L("Stopped: 1 problem", "Detenida: 1 problema");
  const units = (at) => { const l = p.lines[+at.slice(1)], o = ORDERS[p.po]?.[l?.n]; return at[0] === "q" && o && l.q <= 60 ? `<span class="units">${Array.from({ length: Math.floor(l.q) }, (_, i) => `<u class="${i >= o[0] ? "x" : ""}"></u>`).join("")}</span>` : ""; };
  const list = $(".why2"), html = done ? `<li>${done === "ok" ? L("If the same invoice comes again, it is stopped.", "Si la misma factura llega otra vez, se detiene.") : L("The supplier gets the reasons. Nothing is paid.", "El proveedor recibe los motivos. No se paga nada.")}</li>` : ok ? `<li>${L(`It matches order ${p.po}. Now change any number on the paper.`, `Coincide con el pedido ${p.po}. Ahora cambia cualquier número del papel.`)}</li>` : w.map((x) => `<li>${esc(t(x.x))}${units(x.at)}</li>`).join("");
  if (list.dataset.h !== html) { list.dataset.h = html; list.innerHTML = html; }
  list.classList.toggle("ok", ok || done === "ok");
  $(".acts").innerHTML = done ? `<button class="q" data-a="reread">${done === "ok" ? L("Send the same one again", "Enviar la misma otra vez") : L("Start again", "Empezar otra vez")}</button>` : ok ? `<button data-a="approve">${L(`Approve ${money(p.total)}`, `Aprobar ${money(p.total)}`)}</button>` : `<button class="q" data-a="reject">${L("Send it back", "Devolverla")}</button>`;
  $(".stamp")?.remove();
  if (done) $(".pap").insertAdjacentHTML("beforeend", `<span class="stamp d ${done === "ok" ? "" : "no"}">${done === "ok" ? L("Approved", "Aprobada") : L("Sent back", "Devuelta")}</span>`);
}

/* ---------- the phone, and the voice that crosses the screen ---------- */
let D3 = null, put3 = null, loading = false, mx = 0, my = 0, rot = [4, -10, 0];
async function mountPhone() {
  put3 = null;
  if (narrow() || navigator.connection?.saveData) return;
  if (!D3 && !loading) { loading = true; try { D3 = await (await import("../devices.js")).start({ allowSlow: new URLSearchParams(location.search).has("3d") }); } catch { D3 = null; } loading = false; }
  const el = $(".d3"), st = $(".st");
  if (!D3 || !el || put3) return;
  D3.view = parseFloat(getComputedStyle(st).perspective); put3 = D3.add(el, st, { isPhone: true, tint: "#1a2152" }); el.classList.add("gl");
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
  wave(dt); orb(now);
  requestAnimationFrame(frame);
}
/* The voice, inside the phone */
function orb(now) {
  const c = $(".orb");
  if (!c || scrollY > innerHeight) return;
  const w = c.clientWidth, h = c.clientHeight, dp = Math.min(2, devicePixelRatio || 1), x = c.getContext("2d"), R = Math.min(w, h) * 0.27, z = calm ? 0 : now / 1000;
  if (c.width !== Math.round(w * dp) || c.height !== Math.round(h * dp)) { c.width = Math.round(w * dp); c.height = Math.round(h * dp); }
  x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2);
  for (let k = 3; k >= 0; k--) {
    const r = R * (0.78 + k * 0.13 + amp * k * 0.09);
    x.beginPath();
    for (let i = 0; i <= 72; i++) { const a = (i / 72) * 6.2832, q = r * (1 + amp * 0.16 * Math.sin(a * 3 + z * (3.1 + k * 0.5) + k) + amp * 0.1 * Math.sin(a * 5 - z * (4.3 - k * 0.4)) + 0.025 * Math.sin(a * 2 + z * 1.3 + k)); x[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); }
    x.closePath();
    if (k) { x.fillStyle = who ? `rgba(147,164,255,${0.26 - k * 0.06})` : `rgba(255,255,255,${0.2 - k * 0.045})`; x.fill(); }
    else { const g = x.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.1, 0, 0, R * 1.05); g.addColorStop(0, "#fff"); g.addColorStop(0.5, who ? "#a9b6ff" : "#e6eaff"); g.addColorStop(1, who ? "#5c72ff" : "#b7c0ee"); x.fillStyle = g; x.fill(); }
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
}
function wave(dt) {
  const c = $("#wave");
  if (!c || scrollY > innerHeight) return;
  const w = c.clientWidth, h = c.clientHeight, dp = Math.min(1.5, devicePixelRatio || 1), x = c.getContext("2d");
  if (c.width !== Math.round(w * dp) || c.height !== Math.round(h * dp)) { c.width = Math.round(w * dp); c.height = Math.round(h * dp); }
  amp += (ampTo - amp) * (1 - Math.exp(-dt / 170)); wt += calm ? 0 : dt * 0.001;
  x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, w, h);
  const col = who ? ["#5C72FF", "#93A4FF", "#3a49b8"] : ["#ffffff", "#93A4FF", "#5b6bc8"], mid = narrow() ? 330 : h / 2, p = w / 2, u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  for (let i = 0; i < 6; i++) {
    x.beginPath(); x.strokeStyle = col[i % 3]; x.globalAlpha = 0.62 - i * 0.075; x.lineWidth = i < 2 ? 3 : 2;
    for (let q = 0; q <= w; q += 8) { const d = Math.abs(q - p) / w, e = Math.exp(-d * 2.2) * (0.35 + 0.65 * Math.abs(Math.sin(q * 0.0042 - wt * 1.6 + i * 0.32))), y = mid + Math.sin(q * (0.011 + i * 0.0014) - wt * (5.5 + i * 0.35) * (q < p ? -1 : 1) + i * 0.75) * e * amp * (190 - i * 16) * u; q ? x.lineTo(q, y) : x.moveTo(q, y); }
    x.stroke();
  }
  x.globalAlpha = 1;
}

/* ---------- what you do ---------- */
let tt;
function toast(x) { const e = $("#toast"); e.textContent = t(x); e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 3400); }
function go(mode, from) {
  if (mode === S.mode) return;
  if (talks.call.demo) { stopAll(); talks.call = fresh(); } else if (talks.call.on) hang();
  stopAll(); stopMic();
  S.mode = mode;
  if (mode === "chat" && !talks.chat.on) startChat();
  shell(); scrollTo(0, 0);
  if (mode === "call" && !talks.call.ended) playSample();
}
const A = {
  lang: (e) => {
    S.lang = +e.dataset.k; remember("agents-lang", L("en", "es"));
    for (const k of ["call", "chat"]) { const c = talks[k]; if (c.lines.filter((l) => !l.ai).length === 0) { c.talk.lang = S.lang; if (k === "chat" && c.on) c.lines = [{ ai: 1, x: greeting(false)[S.lang] }]; } }
    const sample = talks.call.demo;
    if (sample) { stopAll(); talks.call = fresh(); } else if (talks.call.on && talks.call.lines.length < 2) hang();
    shell();
    if (sample) playSample();
  },
  mode: (e) => go(e.dataset.k, e),
  case: (e) => { TEAM.cur = e.dataset.k; drawTeam(); $(`.cases [data-k="${TEAM.cur}"]`)?.focus({ preventScroll: true }); if (narrow()) $(".tc").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }); },
  sug: (e) => reply(cases().find((c) => c.id === TEAM.cur).sug[+e.dataset.k]),
  askit: () => { const q = t(CASES.find((c) => c.act === "teach").q); talks.chat = fresh(); go("chat"); later(700, () => tell(q)); },
  sound: () => { S.sound = !S.sound; if (!S.sound) window.speechSynthesis?.cancel(); const b = $(".snd"); b.setAttribute("aria-label", soundName()); b.innerHTML = soundText(); },
  call: startCall,
  hang,
  again: () => { startChat(); drawTalk(); home(); },
  idea: (e) => tell(e.textContent, e),
  again1: (e) => { const k = +e.dataset.k; present(T().ev[k], k, 0); },
  mic: listen,
  cal: (e) => { const k = e.dataset.k; if (S.W.cal[k]) delete S.W.cal[k]; else S.W.cal[k] = "x"; drawDocs(); $(`[data-a=cal][data-k="${k}"]`)?.focus({ preventScroll: true }); },
  paper: (e) => { S.paper = +e.dataset.k; if (S.state[S.paper] !== "ok") { S.P[S.paper] = makePaper(PAPERS[S.paper]); delete S.state[S.paper]; } $$(".tabs button").forEach((b, i) => b.setAttribute("aria-pressed", i === S.paper)); drawPaper(true); },
  approve: () => { S.state[S.paper] = "ok"; S.approved.push(S.P[S.paper].num); drawResult(); },
  reject: () => { S.state[S.paper] = "no"; drawResult(); },
  reread: () => { const again = S.state[S.paper] === "ok"; delete S.state[S.paper]; if (!again) S.P[S.paper] = makePaper(PAPERS[S.paper]); drawPaper(true); },
};
document.addEventListener("click", (ev) => { const e = ev.target.closest("[data-a]"); if (e && e.tagName !== "FORM") A[e.dataset.a]?.(e); });
document.addEventListener("submit", (ev) => { ev.preventDefault(); const i = ev.target.m; if (S.mode === "team") { const x = i.value.trim(); if (x) reply([x, x]); return; } if (i?.value.trim() && !T().busy) { const x = i.value; i.value = ""; tell(x, i); } });
document.addEventListener("input", (ev) => {
  const e = ev.target;
  if (e.dataset.p) { const n = Math.round(parseFloat(e.value.replace(/,(\d{1,2})$/, ".$1").replace(/[^\d.]/g, ""))); if (n > 0) { if (e.dataset.b) S.W.prices[e.dataset.p][e.dataset.b] = n; else S.W.prices[e.dataset.p] = n; } }
  if (e.closest(".pap")) { const p = S.P[S.paper], n = /^\s*\$?[\d,]*\.?\d*\s*$/.test(e.value) && /\d/.test(e.value) ? parseFloat(e.value.replace(/[$,\s]/g, "")) : NaN; if (e.dataset.f === "total") p.total = n; else p.lines[+e.dataset.l][e.dataset.f] = n; delete S.state[S.paper]; clearTimeout(scanT); check(); }
});
document.addEventListener("change", (ev) => { const e = ev.target; if (e.dataset.p) { const p = S.W.prices[e.dataset.p]; e.value = e.dataset.b ? p[e.dataset.b] : p; toast(["Changed. Now ask it again.", "Listo. Ahora vuelve a preguntarle."]); } });
addEventListener("pagehide", () => window.speechSynthesis?.cancel());
let wasNarrow = narrow();
addEventListener("resize", () => { if (narrow() !== wasNarrow) { wasNarrow = narrow(); shell(); } });
const want = location.hash.match(/chat|invoice|team/)?.[0];
if (want) { S.mode = want === "invoice" ? "paper" : want; if (S.mode === "chat") startChat(); }
shell();
requestAnimationFrame(frame);
if (S.mode === "call") later(600, playSample);

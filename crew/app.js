/* A crew app, seen from both sides: the phone of a worker and the computer of the office. Everything lives in this page. */
import * as D from "./data.js";
import { art, I } from "./art.js";
import { DAYS, LONG, TASKS, TODAY, by, clock, hrs, money } from "./data.js";

const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const still = matchMedia("(prefers-reduced-motion:reduce)").matches,
  /* The devices one over the other, without their drawing. The styles have the same measure. */
  slim = matchMedia("(max-width:63.75em)"),
  flat = () => slim.matches;
/* A link that ends in "?work" hides the contact: freelance sites do not allow it before a contract. */
const NO_CONTACT = (() => {
  const asked = new URLSearchParams(location.search).has("work");
  try {
    if (asked) sessionStorage.setItem("no-contact", "1");
    return asked || sessionStorage.getItem("no-contact") === "1";
  } catch {
    return asked;
  }
})();
let es = 0;
try {
  es = (localStorage.getItem("crew-lang") ?? (navigator.language.startsWith("es") ? "es" : "en")) === "es" ? 1 : 0;
} catch {
  // Private windows can block storage: the page starts in English.
}
if (location.hash === "#es") es = 1;
if (location.hash === "#en") es = 0;
const L = (en, sp) => (es ? sp : en),
  t = (x) => (Array.isArray(x) ? x[es] : x),
  P = (en, sp) => (S.pl ? sp : en),
  pt = (x) => x[S.pl];
let C = D.fresh();
const form = () => ({ job: null, from: 8, to: 16, tasks: [], own: "" });
const S = { pl: 1, tab: "day", form: form(), done: null, err: null, rec: 0, shot: 0, rjob: null, sent: null, view: "week", pop: null, job: "kitchen", inv: 1041, il: 0, side: "phone", step: 0, play: 0, news: new Set(), end: false };
const J = (id) => by(C.jobs, id),
  W = (id) => by(C.crew, id),
  fn = (w) => w.name.split(" ")[0];

const STEPS = [
  [["José logs his day", "José anota su día"], ["He writes in Spanish on his phone. The office reads it in English.", "Toca lo que hizo en su celular y la oficina lo ve al momento."]],
  [["He sends a receipt", "Envía un recibo"], ["He takes one photo. Ana approves it, and it goes to the job.", "Toma una foto. Ana lo aprueba y queda en la obra."]],
  [["Ana makes the invoice", "Ana hace la factura"], ["The hours and the receipts are already in it.", "Las horas y los recibos ya están adentro."]],
  [["She pays the crew", "Le paga al equipo"], ["Hours and receipts are added up. José sees it on his phone.", "Las horas y los recibos ya están sumados. José lo ve en su celular."]],
  [["She sees the money", "Mira su dinero"], ["What came in, where it went and what is left.", "Lo que entró, a dónde se fue y lo que queda."]],
];

/* ---------- the page ---------- */
function shell() {
  document.documentElement.lang = L("en", "es");
  document.title = L("Crew app, live demo: hours, invoices and pay. Johnny Romo", "App para tu equipo, demo: horas, facturas y pagos. Johnny Romo");
  put = [];
  $$(".gl3").forEach((x) => x.remove());
  $("#app").innerHTML = `<header><span class="co"><b class="d">Maple Harbor</b><a href="../${NO_CONTACT ? "?work" : ""}${L("#en", "#es")}">${L("Demo by Johnny Romo", "Demo de Johnny Romo")}</a></span><div class="seg" role="group" aria-label="${L("Language", "Idioma")}"><button data-a="lang" data-k="0" aria-pressed="${!es}">EN</button><button data-a="lang" data-k="1" aria-pressed="${!!es}">ES</button></div></header>
<main><section class="now"><div class="say"><h1>${L("The crew logs the day. The office is ready.", "El equipo anota el día. La oficina ya está al día.")}</h1><p class="lead">${L("An invented renovation company. José paints, Ana runs the office.", "Una empresa de remodelación inventada. José pinta y Ana lleva la oficina.")}</p><button class="btn all" data-a="tour"></button><ol class="stp">${STEPS.map((s, i) => `<li><button data-a="step" data-k="${i}"><i>${I.play}</i><span><b>${t(s[0])}</b><small>${t(s[1])}</small></span></button></li>`).join("")}</ol></div>
<div class="who" role="group" aria-label="${L("Screen", "Pantalla")}"><button data-a="side" data-k="phone">${L("José, on site", "José, en la obra")}<u></u></button><button data-a="side" data-k="desk">${L("Ana, in the office", "Ana, en la oficina")}<u></u></button></div>
<div class="st" id="st"><div class="d3 lap" id="lap"><div class="face"><div class="vw"><div class="desk" id="desk"></div></div></div></div><div class="d3 phone" id="ph"><div class="face"><div class="vw"><div class="cel" id="cel"></div></div></div></div></div></section>
<section class="end"><h2>${L("Want one for your crew?", "¿Quieres una para tu equipo?")}</h2><p>${L("I build it around how you already work: your jobs, your rates and your invoice.", "La armo según como ya trabajas: tus obras, tus tarifas y tu factura.")}</p>${NO_CONTACT ? "" : `<a class="btn" href="https://wa.me/593983322890?text=${encodeURIComponent(L("Hi Johnny, I saw the crew app demo.", "Hola Johnny, vi la demo de la app para equipos."))}" target="_blank" rel="noopener">${L("Message me on WhatsApp", "Escríbeme por WhatsApp")}</a>`}<p class="fine">${L("Demo with invented people and amounts. Nothing is saved or sent.", "Demo con personas y montos inventados. No se guarda ni se envía nada.")}</p><nav class="oth" aria-label="${L("Other demos", "Otras demos")}"><b>${L("Try another demo", "Prueba otra demo")}</b>${[["../operations/", "AI operations center", "Centro de operaciones con IA"], ["/AI-automation/", "CRM automation", "Automatización del CRM"], ["../agents/", "AI agents", "Agentes de IA"], ["/cotizador/", "AI quotes", "Cotizaciones con IA"], ["../ask/", "Ask your business", "Pregúntale a tu negocio"]].map((x) => `<a href="${x[0]}${NO_CONTACT ? "?work" : ""}${L("#en", "#es")}">${L(x[1], x[2])}</a>`).join("")}</nav></section></main>`;
  drawPhone();
  drawDesk();
  mark();
  size();
  load3d();
}
function mark() {
  $$(".stp button").forEach((b, i) => {
    b.classList.toggle("on", S.step === i);
    b.classList.toggle("go", S.step === i && !!S.play);
    if (S.step === i) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  });
  $$(".who button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === S.side));
  document.body.dataset.side = S.side;
  $(".all").innerHTML = S.play ? L("Stop", "Parar") : I.play + L("Watch how it works", "Mira cómo funciona");
  const on = $(".stp .on"),
    row = $(".stp");
  if (flat() && on) row.scrollTo({ left: on.offsetLeft - 20, behavior: "smooth" });
}
let tt;
const toast = (x) => {
  const e = $("#toast");
  e.textContent = x;
  e.classList.add("on");
  clearTimeout(tt);
  tt = setTimeout(() => e.classList.remove("on"), 3200);
};
const news = (id) => {
  S.news.add(id);
  setTimeout(() => S.news.delete(id), 1600);
};

/* ---------- the phone of José ---------- */
const TAB = [
  ["day", I.day, "My day", "Mi día"],
  ["rec", I.rec, "Receipt", "Recibo"],
  ["pay", I.pay, "My pay", "Mi pago"],
];
const FOR = { kitchen: ["paint", "ceil", "sand", "cab", "tear", "clean"], bath: ["tile", "grout", "paint", "ceil", "tear", "clean"], deck: ["boards", "rail", "sand", "clean"] };
const jobPick = (cur, a) => `<div class="jp">${C.jobs.map((j) => `<button data-a="${a}" data-k="${j.id}" aria-pressed="${cur === j.id}">${art(j.id, 1)}<span>${pt(j.short)}</span></button>`).join("")}</div>`;
const todays = () => C.entries.filter((e) => e.who === "jose" && e.day === TODAY).sort((a, b) => a.from - b.from);
const PH = {
  day() {
    const mine = todays();
    if (S.done && mine.length)
      return `<div class="okk"><i class="tic">${I.ok}</i><h2>${P(`${hrs(D.hours(mine))} hours saved`, `${hrs(D.hours(mine))} horas guardadas`)}</h2><p>${P("The office already has them.", "La oficina ya las tiene.")}</p><div class="ds">${mine.map((e) => `<div><b>${pt(J(e.job).name)}</b><span>${P(`${clock(e.from)} to ${clock(e.to)}`, `${clock(e.from)} a ${clock(e.to)}`)}</span><small>${esc(saidBy(e))}</small>${e.inv || e.paid ? "" : `<button data-a="edit" data-id="${e.id}">${P("Change", "Cambiar")}</button>`}</div>`).join("")}</div></div><button class="big l" data-a="more">${P("Add another job", "Agregar otra obra")}</button>`;
    const f = S.form,
      bar = (h) => ((h - 6) / 14) * 100;
    return `<h2>${pt(LONG[TODAY])}</h2>${jobPick(f.job, "job")}
<div class="hr"><div><small>${P("I arrived", "Llegué")}</small><span><button data-a="h" data-k="from" data-d="-0.5" aria-label="${P("Earlier", "Más temprano")}">−</button><b>${clock(f.from)}</b><button data-a="h" data-k="from" data-d="0.5" aria-label="${P("Later", "Más tarde")}">+</button></span></div><div><small>${P("I left", "Salí")}</small><span><button data-a="h" data-k="to" data-d="-0.5" aria-label="${P("Earlier", "Más temprano")}">−</button><b>${clock(f.to)}</b><button data-a="h" data-k="to" data-d="0.5" aria-label="${P("Later", "Más tarde")}">+</button></span></div></div>
<div class="tl" aria-hidden="true">${mine.filter((e) => e.id !== f.id).map((e) => `<u style="left:${bar(e.from)}%;width:${bar(e.to) - bar(e.from)}%"></u>`).join("")}<i style="left:${bar(f.from)}%;width:${Math.max(0, bar(f.to) - bar(f.from))}%"></i></div>
<h3>${P("What did you do?", "¿Qué hiciste?")}</h3><div class="tk">${(FOR[f.job] || FOR.kitchen).map((k) => `<button data-a="task" data-k="${k}" aria-pressed="${f.tasks.includes(k)}">${pt(TASKS[k])}</button>`).join("")}</div>
<input class="own" maxlength="80" value="${esc(f.own)}" placeholder="${P("Something else", "Otra cosa")}" aria-label="${P("Something else", "Otra cosa")}">
<p class="er" role="alert">${S.err ? pt(S.err) : ""}</p><button class="big" data-a="save">${P("Save my day", "Guardar mi día")}<em>${f.to > f.from ? hrs(f.to - f.from) + " h" : ""}</em></button>`;
  },
  rec() {
    const r = D.RECEIPTS[S.rec % 3],
      list = C.receipts.filter((x) => x.who === "jose").reverse();
    if (S.sent)
      return `<div class="okk"><i class="tic">${I.ok}</i><h2>${P("Receipt sent", "Recibo enviado")}</h2><div class="ds">${list.map((x) => `<div><b>${pt(x.what)}</b><span>${money(x.amount)}</span><small class="s-${x.st}">${{ new: P("The office is looking at it", "La oficina lo está viendo"), ok: P("Approved", "Aprobado"), no: P("Not approved", "No aprobado") }[x.st]}</small></div>`).join("")}</div></div><button class="big l" data-a="again">${P("Another receipt", "Otro recibo")}</button>`;
    return `<h2>${S.shot ? pt(r.what) : P("Take a photo", "Toma una foto")}</h2><div class="cam ${S.shot ? "got" : ""} ${S.rjob ? "sn" : ""}"><div class="tkt"><b>${r.store}</b>${r.lines.map((l) => `<p><span>${l[0]}</span><span>${money(l[1])}</span></p>`).join("")}<p><span>Tax</span><span>${money(r.tax)}</span></p><p class="tot"><span>TOTAL</span><span>${money(r.amount)}</span></p></div><i class="scan"></i><i class="fr"></i></div>
${S.shot ? `<div class="read"><span>${r.store}</span><b>${money(r.amount)}</b></div>${jobPick(S.rjob, "rjob")}<p class="er" role="alert">${S.err ? pt(S.err) : ""}</p><button class="big" data-a="sendrec">${P("Send it", "Enviarlo")}</button>` : `<button class="shut" data-a="shoot" aria-label="${P("Take the photo", "Tomar la foto")}">${I.cam}</button>`}`;
  },
  pay() {
    const o = D.owed(C, "jose"),
      all = C.entries.filter((e) => e.who === "jose"),
      paid = all.filter((e) => e.paid);
    return `<h2>${P("This week", "Esta semana")}</h2><div class="wb">${DAYS.map((d, i) => `<div><i style="--h:${(D.hours(all.filter((e) => e.day === i)) / 10) * 100}%"></i><b>${hrs(D.hours(all.filter((e) => e.day === i))) || ""}</b><small>${pt(d)}</small></div>`).join("")}</div>
<div class="sum">${o.h ? `<p><span>${hrs(o.h)} h × ${money(W("jose").rate)}</span><b>${money(o.h * W("jose").rate)}</b></p>` : ""}${o.back ? `<p><span>${P("Receipts", "Recibos")}</span><b>${money(o.back)}</b></p>` : ""}</div>
<div class="tp ${o.total ? "" : "pd"}"><span>${o.total ? P("They owe you", "Te deben") : P("Paid", "Pagado")}</span><b class="d">${money(o.total || S.paid || paid.reduce((a, e) => a + e.cost, 0))}</b>${o.total ? "" : `<i class="tic">${I.ok}</i>`}</div>`;
  },
};
const saidBy = (e) => [...e.tasks.map((k) => pt(TASKS[k])), e.own].filter(Boolean).join(". ");
/* Each redraw makes new buttons. The keyboard has to stay on the same one. */
const spotOf = (e) => ["a", "k", "id", "d", "p", "own"].filter((k) => k in e.dataset).map((k) => `[data-${k}="${CSS.escape(e.dataset[k])}"]`).join("") || (e.matches(".own") ? ".own" : "");
function keepFocus(root, draw) {
  const on = root.contains(document.activeElement) ? document.activeElement : null,
    q = on && spotOf(on),
    at = q ? [...root.querySelectorAll(q)].indexOf(on) : -1,
    sel = on && "selectionStart" in on ? on.selectionStart : null;
  draw();
  if (!q) return;
  const all = root.querySelectorAll(q),
    to = all[at] || all[0] || root.querySelector('nav [aria-current="page"]');
  to?.focus({ preventScroll: true });
  if (sel != null && to?.setSelectionRange) to.setSelectionRange(sel, sel);
}
const drawPhone = () => keepFocus($("#cel"), paintPhone);
const drawDesk = () => keepFocus($("#desk"), paintDesk);
function paintPhone() {
  const e = $("#cel"),
    y = $(".pg", e)?.scrollTop || 0;
  e.innerHTML = `<div class="sb"><span>4:12</span></div><div class="ph"><b>${P("Hi, José", "Hola, José")}</b><div class="seg sm" role="group" aria-label="${P("Language of the phone", "Idioma del celular")}"><button data-a="plang" data-k="1" aria-pressed="${!!S.pl}">ES</button><button data-a="plang" data-k="0" aria-pressed="${!S.pl}">EN</button></div></div><div class="pg p-${S.tab}" lang="${P("en", "es")}">${PH[S.tab]()}</div><nav>${TAB.map(([k, i, a, b]) => `<button data-a="tab" data-k="${k}" ${S.tab === k ? 'aria-current="page"' : ""}>${i}<span>${P(a, b)}</span></button>`).join("")}</nav>`;
  $(".pg", e).scrollTop = y;
}

/* ---------- the computer of Ana ---------- */
const NAV = [
  ["week", I.week, "This week", "Esta semana"],
  ["jobs", I.jobs, "Jobs", "Obras"],
  ["inv", I.inv, "Invoices", "Facturas"],
  ["pay", I.pay, "Pay", "Pagos"],
  ["money", I.money, "Money", "Dinero"],
];
const DK = {
  week() {
    const now = C.entries.filter((e) => e.day === TODAY),
      who = new Set(now.map((e) => e.who)),
      miss = C.crew.filter((c) => !who.has(c.id)),
      rs = C.receipts.filter((r) => r.st === "new"),
      r = rs[0];
    return `<div class="hd"><h2>${miss.length ? L(`${fn(miss[0])} has not logged today`, `Falta el día de ${fn(miss[0])}`) : L("Everybody logged today", "Ya anotaron todos")}</h2><p>${L(`${hrs(D.hours(C.entries))} hours this week`, `${hrs(D.hours(C.entries))} horas esta semana`)}</p></div>
${r ? `<div class="ask ${S.news.has(r.id) ? "nw" : ""}" data-r="${r.id}"><i>${I.rec}</i><span><b>${L(`${fn(W(r.who))} sent a receipt`, `${fn(W(r.who))} envió un recibo`)}</b><small>${t(r.what)}, ${t(J(r.job).name)}</small></span><b class="am">${money(r.amount)}</b><button class="bt" data-a="no" data-id="${r.id}">${L("Reject", "Rechazar")}</button><button class="bt p" data-a="yes" data-id="${r.id}">${L("Approve", "Aprobar")}</button></div>` : ""}
<div class="wk ${r ? "sh" : ""}"><div class="wh"><span></span>${DAYS.map((d, i) => `<b class="${i === TODAY ? "td" : ""}">${t(d)}</b>`).join("")}</div>${C.crew
      .map(
        (c) =>
          `<div class="wr"><div class="nm"><b>${c.name}</b><small>${t(c.does)}</small></div>${DAYS.map((_, i) => {
            const es_ = C.entries.filter((e) => e.who === c.id && e.day === i).sort((a, b) => a.from - b.from);
            return `<div class="cl ${i === TODAY ? "td" : ""} ${i === TODAY && !es_.length ? "wait" : ""}" data-c="${c.id}-${i}">${es_.map((e) => `<button class="bk ${e.job} ${S.news.has(e.id) ? "nw" : ""}" style="--h:${e.to - e.from}" data-a="pop" data-id="${e.id}"><b>${t(J(e.job).short)}</b><span>${hrs(e.to - e.from)} h</span></button>`).join("")}</div>`;
          }).join("")}</div>`,
      )
      .join("")}</div>${S.pop ? pop(by(C.entries, S.pop)) : ""}`;
  },
  jobs() {
    const j = J(S.job),
      b = D.toBill(C, S.job),
      done = C.entries.filter((e) => e.job === S.job).sort((a, x) => x.day - a.day || x.from - a.from);
    return `<div class="js">${C.jobs
      .map((x) => {
        const p = D.progress(C, x.id);
        return `<button data-a="jobv" data-k="${x.id}" aria-pressed="${x.id === S.job}">${art(x.id, p, true)}<span><b>${t(x.name)}</b><em>${Math.round(p * 100)}%</em></span></button>`;
      })
      .join("")}</div><div class="jd"><div class="lo"><h3>${L("What was done", "Lo que se hizo")}</h3>${done.map((e) => `<div><time>${t(DAYS[e.day])}</time><span><b>${fn(W(e.who))}</b> ${esc([...e.tasks.map((k) => t(TASKS[k])), e.own].filter(Boolean).join(". "))}</span><em>${hrs(e.to - e.from)} h</em></div>`).join("")}</div><div class="bi"><small>${L("Client", "Cliente")}</small><b>${j.client}</b><small>${j.addr}</small><small class="s">${L("Ready to invoice", "Listo para facturar")}</small><b class="d">${money(b.total)}</b>${b.total ? `<button class="bt p" data-a="mk" data-k="${j.id}">${L("Make the invoice", "Hacer la factura")}</button>` : `<small>${L("Everything is invoiced.", "Todo está facturado.")}</small>`}</div></div>`;
  },
  inv() {
    const rd = C.jobs.map((j) => [j, D.toBill(C, j.id)]).filter((x) => x[1].total),
      ls = C.invoices.slice().reverse(),
      cur = C.invoices.find((i) => i.no === S.inv);
    const ST = { draft: L("Draft", "Borrador"), sent: L("Sent", "Enviada"), paid: L("Paid", "Pagada") };
    return `<div class="iv"><div class="il">${rd.length ? `<h3>${L("Ready to invoice", "Listo para facturar")}</h3>${rd.map(([j, b]) => `<button class="ro mk" data-a="mk" data-k="${j.id}"><span><b>${t(j.name)}</b><small>${hrs(b.hours)} h</small></span><b>${money(b.total)}</b></button>`).join("")}` : ""}<h3>${L("Made", "Hechas")}</h3>${ls.map((i) => `<button class="ro" data-a="seeinv" data-k="${i.no}" aria-pressed="${i.no === S.inv}"><span><b>${i.client}</b><small class="s-${i.st}">${ST[i.st]}</small></span><b>${money(i.total)}</b></button>`).join("")}</div><div class="pw">${cur ? paper(cur) : `<p class="hint">${L("Choose a job on the left to make its invoice.", "Elige una obra a la izquierda para hacer su factura.")}</p>`}</div></div>`;
  },
  pay() {
    const os = C.crew.map((c) => [c, D.owed(C, c.id)]),
      sum = os.reduce((a, x) => a + x[1].total, 0),
      wait = C.receipts.filter((r) => r.st === "new").length;
    return `<div class="hd"><h2>${sum ? L(`${money(sum)} to pay`, `${money(sum)} por pagar`) : L("Everybody is paid", "Todos están pagados")}</h2>${sum ? `<button class="bt" data-a="payall">${L("Pay everybody", "Pagar a todos")}</button>` : ""}</div>${wait ? `<p class="hint l">${L("One receipt still waits for you in This week.", "Todavía hay un recibo por revisar en Esta semana.")}</p>` : ""}<div class="py">${os
      .map(([c, o]) => {
        const mine = C.entries.filter((e) => e.who === c.id);
        return `<div class="pr ${o.total ? "" : "pd"}" data-p="${c.id}"><div class="nm"><b>${c.name}</b><small>${t(c.does)}</small></div><div class="mb" aria-hidden="true">${DAYS.map((_, i) => `<i style="--h:${D.hours(mine.filter((e) => e.day === i)) * 10}%"></i>`).join("")}</div><div class="ra"><b>${hrs(o.h || D.hours(mine))} h</b><span><button data-a="rate" data-k="${c.id}" data-d="-100" aria-label="${L("Lower the rate", "Bajar la tarifa")}: ${c.name}" ${o.total ? "" : "disabled"}>−</button>${money(c.rate)}<button data-a="rate" data-k="${c.id}" data-d="100" aria-label="${L("Raise the rate", "Subir la tarifa")}: ${c.name}" ${o.total ? "" : "disabled"}>+</button></span></div><div class="to"><b class="d">${o.total ? money(o.total) : ""}</b><small>${o.back ? L(`${money(o.back)} in receipts`, `${money(o.back)} en recibos`) : ""}</small></div>${o.total ? `<button class="bt p" data-a="pay" data-k="${c.id}">${L("Pay", "Pagar")}</button>` : `<span class="don">${I.ok}${L("Paid", "Pagado")}</span>`}</div>`;
      })
      .join("")}</div>`;
  },
  money() {
    const m = D.month(C),
      // Narrower on a phone, so the letters stay large
      [vw, x0, x1] = flat() ? [430, 128, 246] : [740, 150, 510],
      xm = (x0 + x1) / 2,
      H = 268,
      k = H / (m.got + m.wait),
      y0 = 40 + m.wait * k,
      parts = [
        [L("Pay", "Pagos"), m.pay, "p1", m.owe ? L(`${money(m.owe)} still to pay`, `Faltan ${money(m.owe)}`) : ""],
        [L("Materials", "Materiales"), m.mat, "p2", ""],
        [L("What is left", "Lo que queda"), m.left, "p3", ""],
      ],
      gap = (H + 60 - m.got * k) / 2;
    let a = y0,
      b = 20;
    const band = parts
      .map(([n, v, c, s]) => {
        const h = v * k,
          d = `M${x0} ${a}C${xm} ${a} ${xm} ${b} ${x1} ${b}V${b + h}C${xm} ${b + h} ${xm} ${a + h} ${x0} ${a + h}Z`,
          o = `<path d="${d}" class="${c}"/><path d="M${x1} ${b}h16v${h}h-16z" class="${c} e"/><g transform="translate(${x1 + 28} ${b + h / 2})"><text y="-5" class="${c}">${n}</text><text y="23" class="v">${money(v)}</text>${s ? `<text y="44" class="s">${s}</text>` : ""}</g>`;
        a += h;
        b += h + gap;
        return o;
      })
      .join("");
    return `<div class="hd"><h2>${L(`${money(m.left)} left this month`, `Te quedan ${money(m.left)} este mes`)}</h2></div><svg class="mf" viewBox="0 0 ${vw} 356" role="img" aria-label="${L("Money of the month", "Dinero del mes")}: ${parts.map((p) => p[0] + " " + money(p[1])).join(", ")}"><g class="rv">${band}</g>${m.wait ? `<path d="M${x0 - 32} 40h32v${m.wait * k - 3}h-32z" class="wt"/>` : ""}<path d="M${x0 - 32} ${y0}h32v${m.got * k}h-32z" class="in"/><g text-anchor="end" transform="translate(${x0 - 42} ${y0 + (m.got * k) / 2})"><text y="-5" class="p3">${L("Came in", "Entró")}</text><text y="23" class="v">${money(m.got)}</text></g>${m.wait ? `<g text-anchor="end" transform="translate(${x0 - 42} ${40 + (m.wait * k) / 2})"><text y="-1" class="s">${L("Not paid yet", "Por cobrar")}</text><text y="19" class="s b">${money(m.wait)}</text></g>` : ""}</svg>`;
  },
};
function pop(e) {
  if (!e) return "";
  const w = W(e.who),
    closed = e.inv || e.paid,
    wrote = [...e.tasks.map((k) => TASKS[k][1]), e.own].filter(Boolean).join(". ");
  return `<div class="veil" data-a="closepop"></div><div class="pop" role="dialog" aria-label="${w.name}"><button class="xx" data-a="closepop" aria-label="${L("Close", "Cerrar")}">${I.x}</button><small>${w.name}, ${es ? LONG[e.day][1].toLowerCase() : LONG[e.day][0]}</small><h3 class="d">${t(J(e.job).name)}</h3><p>${esc([...e.tasks.map((k) => t(TASKS[k])), e.own].filter(Boolean).join(". "))}</p>${
    e.who === "jose" ? (es ? `<p class="qt"><small>En la factura sale así</small>${esc([...e.tasks.map((k) => D.WORK[k][0]), e.own].filter(Boolean).join(", "))}</p>` : `<p class="qt"><small>José wrote</small>${esc(wrote)}</p>`) : ""
  }${e.own && e.who === "jose" ? `<small>${L("In this demo, only the tasks of the list are translated.", "En esta demo solo se traducen las tareas de la lista.")}</small>` : ""}<div class="ch"><span>${clock(e.from)}</span><i></i><span>${clock(e.to)}</span>${closed ? `<em>${e.inv ? L(`In invoice ${e.inv}`, `En la factura ${e.inv}`) : L("Paid", "Pagado")}</em>` : `<b><button data-a="fix" data-d="-0.5" aria-label="${L("Half an hour less", "Media hora menos")}">−</button>${hrs(e.to - e.from)} h<button data-a="fix" data-d="0.5" aria-label="${L("Half an hour more", "Media hora más")}">+</button></b>`}</div></div>`;
}
function paper(i) {
  const l = S.il,
    T = (a, b) => (l ? b : a),
    j = J(i.job);
  return `<div class="pa ${S.news.has(i.no) ? "nw" : ""} ${i.st}" lang="${T("en", "es")}"><header><b class="d">Maple Harbor</b><span>${T("Invoice", "Factura")} ${i.no}</span></header><p class="for"><b>${i.client}</b>${j.name[l]}</p><div class="li">${i.lines.map((x, n) => `<div style="--n:${n}"><span>${esc(x.t[l])}<small>${x.by[l]}${x.h ? `, ${hrs(x.h)} h` : ""}</small></span><b>${money(x.amount)}</b></div>`).join("")}</div><div class="tt" style="--n:${i.lines.length}"><span>Total</span><b class="d">${money(i.total)}</b></div>${i.st === "paid" ? `<i class="stamp d ${S.news.has("p" + i.no) ? "nw2" : ""}">${T("Paid", "Pagada")}</i>` : ""}</div>
<div class="ac"><div class="seg sm" role="group" aria-label="${L("Language of the invoice", "Idioma de la factura")}"><button data-a="ilang" data-k="0" aria-pressed="${!l}">EN</button><button data-a="ilang" data-k="1" aria-pressed="${!!l}">ES</button></div>${i.st === "draft" ? `<button class="bt" data-a="undo" data-k="${i.no}">${L("Undo", "Deshacer")}</button><button class="bt p" data-a="send" data-k="${i.no}">${L(`Send to ${i.client.split(" ")[0]}`, `Enviar a ${i.client.split(" ")[0]}`)}</button>` : i.st === "sent" ? `<span>${L(`${i.client.split(" ")[0]} has it.`, `${i.client.split(" ")[0]} ya la tiene.`)}</span><button class="bt p" data-a="gotpaid" data-k="${i.no}">${L("Mark as paid", "Marcar como pagada")}</button>` : ""}</div>`;
}
let shown = "";
function paintDesk() {
  const e = $("#desk"),
    y = $(".mainv", e)?.scrollTop || 0,
    key = S.view + S.job * 0;
  const n = C.receipts.filter((r) => r.st === "new").length;
  e.innerHTML = `<nav aria-label="${L("Office", "Oficina")}"><span class="d">Maple Harbor</span>${NAV.map(([k, i, a, b]) => `<button data-a="view" data-k="${k}" ${S.view === k ? 'aria-current="page"' : ""}>${i}<span>${k === "week" && flat() ? L("Week", "Semana") : L(a, b)}</span>${k === "week" && n ? `<u>${n}</u>` : ""}</button>`).join("")}</nav><div class="mainv v-${S.view} ${key === shown ? "same" : ""}">${DK[S.view]()}</div>`;
  if (key === shown) $(".mainv", e).scrollTop = y;
  shown = key;
}
const both = () => {
  drawPhone();
  drawDesk();
};

/* ---------- something goes from one screen to the other ---------- */
const seen = (e) => {
  const r = e?.getBoundingClientRect();
  return r && r.width ? r : null;
};
/* Where it is not in view, its button on the switch stands for the other screen */
const spot = (side, s) => (flat() && S.side !== side ? $(`.who [data-k=${side}]`) : $(s));
async function fly(a, b, html, cls = "") {
  const A = seen(a),
    B = seen(b);
  if (!A || !B || still) return;
  const e = document.createElement("div");
  e.className = "fly " + cls;
  e.innerHTML = html;
  document.body.append(e);
  const x0 = A.x + A.width / 2 - e.offsetWidth / 2,
    y0 = A.y + A.height / 2 - e.offsetHeight / 2,
    x1 = B.x + B.width / 2 - e.offsetWidth / 2,
    y1 = B.y + B.height / 2 - e.offsetHeight / 2,
    up = Math.min(y0, y1) - 90;
  const an = e.animate(
    [
      { transform: `translate(${x0}px,${y0}px) scale(.5)`, opacity: 0 },
      { transform: `translate(${x0}px,${y0 - 24}px) scale(1.12)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${(x0 + x1) / 2}px,${Math.max(20, up)}px) rotate(7deg) scale(1.12)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1, offset: 0.94 },
      { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 0 },
    ],
    { duration: 1050, easing: "cubic-bezier(.45,.05,.3,1)" },
  );
  await an.finished.catch(() => {});
  e.remove();
  if (b.closest(".who")) {
    b.classList.remove("ping");
    void b.offsetWidth;
    b.classList.add("ping");
  }
}

/* ---------- what you do ---------- */
const NEXTSTEP = (k) => {
  S.step = k;
  mark();
};
const A = {
  lang: (e) => {
    es = +e.dataset.k;
    try {
      localStorage.setItem("crew-lang", L("en", "es"));
    } catch {
      // Storage blocked: the language lasts until the page closes.
    }
    stop();
    shown = "";
    shell();
  },
  step: (e) => play(+e.dataset.k),
  tour: () => (S.play ? stop() : play(0, true)),
  side: (e) => {
    S.side = e.dataset.k;
    mark();
    size();
  },
  plang: (e) => ((S.pl = +e.dataset.k), drawPhone()),
  tab: (e) => {
    S.tab = e.dataset.k;
    S.err = null;
    drawPhone();
    $(".pg").scrollTop = 0;
  },
  job: (e) => {
    const f = S.form;
    f.job = e.dataset.k;
    f.tasks = f.tasks.filter((k) => FOR[f.job].includes(k));
    S.err = null;
    drawPhone();
  },
  h: (e) => {
    const f = S.form,
      k = e.dataset.k;
    f[k] = Math.max(6, Math.min(20, f[k] + +e.dataset.d));
    S.err = null;
    drawPhone();
  },
  task: (e) => {
    const f = S.form,
      k = e.dataset.k;
    f.tasks = f.tasks.includes(k) ? f.tasks.filter((x) => x !== k) : [...f.tasks, k];
    S.err = null;
    drawPhone();
  },
  save: async (b) => {
    const f = S.form,
      r = D.logDay(C, { ...f, who: "jose", day: TODAY });
    if (r.error) {
      S.err = r.error;
      return drawPhone();
    }
    const en = r.entry,
      from = seen(b) && b.cloneNode(false);
    if (from) {
      const q = b.getBoundingClientRect();
      from.getBoundingClientRect = () => q;
    }
    S.view = "week";
    S.pop = null;
    S.err = null;
    // The office gets it when it lands
    C.entries = C.entries.filter((x) => x !== en);
    drawDesk();
    C.entries.push(en);
    S.done = 1;
    S.form = form();
    drawPhone();
    if (from) await fly(from, spot("desk", '[data-c="jose-3"]'), `<b>${pt(J(en.job).short)}</b> ${hrs(en.to - en.from)} h`, en.job);
    news(en.id);
    both();
  },
  edit: (e) => {
    const x = by(C.entries, e.dataset.id);
    S.form = { id: x.id, job: x.job, from: x.from, to: x.to, tasks: [...x.tasks], own: x.own };
    S.done = null;
    drawPhone();
  },
  more: () => {
    const end = Math.max(...todays().map((e) => e.to));
    S.form = { ...form(), from: Math.min(end, 19), to: Math.min(20, end + 2) };
    S.done = null;
    drawPhone();
  },
  shoot: () => {
    S.shot = 1;
    S.err = null;
    drawPhone();
  },
  rjob: (e) => {
    S.rjob = e.dataset.k;
    S.err = null;
    drawPhone();
  },
  sendrec: async (b) => {
    if (!S.rjob) {
      S.err = ["Choose the job", "Elige la obra"];
      return drawPhone();
    }
    const r = D.RECEIPTS[S.rec % 3],
      q = b.getBoundingClientRect(),
      from = { getBoundingClientRect: () => q };
    S.view = "week";
    S.pop = null;
    drawDesk();
    const x = D.addReceipt(C, "jose", S.rjob, r);
    Object.assign(S, { sent: 1, shot: 0, rec: S.rec + 1, rjob: null });
    drawPhone();
    await fly(from, spot("desk", ".v-week .hd"), `<b>${money(r.amount)}</b>`, "tkf");
    news(x.id);
    drawDesk();
  },
  again: () => ((S.sent = null), drawPhone()),
  view: (e) => {
    S.view = e.dataset.k;
    S.pop = null;
    drawDesk();
  },
  pop: (e) => {
    S.pop = e.dataset.id;
    drawDesk();
    $(".pop .xx")?.focus({ preventScroll: true });
  },
  closepop: () => {
    const id = S.pop;
    S.pop = null;
    drawDesk();
    $(`#desk [data-a=pop][data-id="${CSS.escape(String(id))}"]`)?.focus({ preventScroll: true });
  },
  fix: (e) => {
    const x = by(C.entries, S.pop),
      to = x.to + +e.dataset.d;
    if (to > 20) return;
    const r = D.logDay(C, { ...x, to });
    if (r.error) return toast(t(r.error));
    both();
  },
  yes: (e) => settle(e, true),
  no: (e) => settle(e, false),
  jobv: (e) => ((S.job = e.dataset.k), drawDesk()),
  mk: (e) => {
    const i = D.makeInvoice(C, e.dataset.k);
    if (!i) return;
    S.inv = i.no;
    S.view = "inv";
    news(i.no);
    both();
  },
  seeinv: (e) => ((S.inv = +e.dataset.k), drawDesk()),
  ilang: (e) => ((S.il = +e.dataset.k), drawDesk()),
  undo: (e) => {
    D.undoInvoice(C, +e.dataset.k);
    S.inv = C.invoices.at(-1).no;
    both();
  },
  send: async (e) => {
    const no = +e.dataset.k,
      p = $(".pa");
    if (!D.advance(C, no, "sent")) return;
    if (p && !still) await p.animate([{ transform: "none" }, { transform: "scale(.9)", offset: 0.25 }, { transform: "translate(90%,-60%) rotate(14deg) scale(.25)", opacity: 0 }], { duration: 720, easing: "cubic-bezier(.5,0,.6,1)" }).finished.catch(() => {});
    drawDesk();
  },
  gotpaid: (e) => {
    D.advance(C, +e.dataset.k, "paid");
    news("p" + e.dataset.k);
    drawDesk();
  },
  rate: (e) => {
    const c = W(e.dataset.k);
    c.rate = Math.max(1500, Math.min(9900, c.rate + +e.dataset.d));
    both();
  },
  pay: async (e) => {
    const k = e.dataset.k,
      q = e.getBoundingClientRect(),
      o = D.pay(C, k);
    if (!o) return;
    if (k === "jose") {
      S.paid = o.total;
      S.tab = "pay";
      drawDesk();
      await fly({ getBoundingClientRect: () => q }, spot("phone", "#cel .tp"), `<b>${money(o.total)}</b>`, "tkf");
      drawPhone();
    } else drawDesk();
  },
  payall: () => {
    for (const c of C.crew) {
      const o = D.pay(C, c.id);
      if (o && c.id === "jose") ((S.paid = o.total), (S.tab = "pay"));
    }
    both();
  },
};
function settle(e, yes) {
  if (!D.decide(C, e.dataset.id, yes)) return;
  both();
}
document.addEventListener("click", (ev) => {
  const e = ev.target.closest("[data-a]");
  if (e) A[e.dataset.a]?.(e);
});
document.addEventListener("input", (ev) => {
  if (ev.target.matches(".own")) S.form.own = ev.target.value;
});
document.addEventListener("keydown", (ev) => {
  if (ev.isTrusted && S.play && (ev.key === "Escape" || ev.target.closest("#st,.who"))) stop();
  if (ev.key === "Escape" && S.pop) A.closepop();
  if (ev.key === "Tab" && S.pop) {
    const all = $$(".pop button:not([disabled])"), end = ev.shiftKey ? all[0] : all.at(-1);
    if (document.activeElement === end || !document.activeElement.closest(".pop")) { ev.preventDefault(); (ev.shiftKey ? all.at(-1) : all[0])?.focus(); }
  }
  if (ev.key === "Enter" && ev.target.matches(".own")) A.save($("[data-a=save]"));
});
/* Your hand is worth more than the tour */
document.addEventListener("pointerdown", (ev) => ev.isTrusted && S.play && ev.target.closest("#st,.who") && stop(), true);

/* ---------- the tour: a finger does it once, and then it is your turn ---------- */
let run = 0;
class Stop extends Error {}
const stop = () => {
  run++;
  S.play = 0;
  $("#fing").className = "";
  mark();
};
/* On a phone the screen in use starts under the switch */
const top0 = () => scrollTo({ top: $("#st").getBoundingClientRect().top + scrollY - 78, behavior: still ? "auto" : "smooth" });
const wait = (ms, r) => new Promise((ok, no) => setTimeout(() => (r === run ? ok() : no(new Stop())), still ? Math.min(60, ms) : ms));
async function tap(r, s, after = 650) {
  const side = $(s)?.closest("#cel") ? "phone" : "desk";
  if (flat() && S.side !== side) {
    await wait(500, r);
    S.side = side;
    mark();
    size();
    top0();
    await wait(650, r);
  }
  const e = $(s);
  if (!e) return;
  const box = e.closest(".pg,.mainv");
  if (box && box.scrollHeight > box.clientHeight) e.scrollIntoView({ block: "nearest", behavior: "auto" });
  if (flat()) {
    const q = e.getBoundingClientRect();
    if (q.top < 80 || q.bottom > innerHeight - 24) {
      scrollBy({ top: q.top < 80 ? q.top - 90 : q.top - innerHeight * 0.6, behavior: still ? "auto" : "smooth" });
      await wait(550, r);
    }
  }
  const q = e.getBoundingClientRect(),
    f = $("#fing");
  f.style.transform = `translate(${q.x + q.width / 2}px,${q.y + q.height / 2}px)`;
  f.className = "on";
  await wait(720, r);
  f.className = "on dn";
  await wait(170, r);
  $(s)?.click();
  f.className = "on";
  await wait(after, r);
}
/* Each part starts from a known place, so any of them can be played alone */
function stage(k) {
  C = D.fresh();
  Object.assign(S, { form: form(), done: null, err: null, rec: 0, shot: 0, rjob: null, sent: null, pop: null, job: "kitchen", inv: 1041, tab: "day", view: "week", paid: 0 });
  S.news.clear();
  if (k > 0) {
    D.logDay(C, { who: "jose", day: TODAY, job: "kitchen", from: 8, to: 16, tasks: ["paint", "ceil"], own: "" });
    S.done = 1;
  }
  if (k > 1) {
    D.decide(C, D.addReceipt(C, "jose", "kitchen", D.RECEIPTS[0]).id, true);
    Object.assign(S, { sent: 1, rec: 1 });
  }
  if (k > 2) {
    const i = D.makeInvoice(C, "kitchen");
    D.advance(C, i.no, "sent");
    D.advance(C, i.no, "paid");
    S.inv = i.no;
  }
  if (k > 3) {
    S.paid = D.owed(C, "jose").total;
    C.crew.forEach((c) => D.pay(C, c.id));
  }
  S.tab = ["day", "rec", "day", "pay", "pay"][k];
  if (k === 1) S.sent = null;
  if (flat()) S.side = k < 2 ? "phone" : "desk";
  shown = "";
  both();
}
const PLAY = [
  async (r) => {
    await tap(r, '#cel [data-a=job][data-k="kitchen"]');
    await tap(r, '#cel [data-k="paint"]', 350);
    await tap(r, '#cel [data-k="ceil"]', 700);
    await tap(r, "#cel [data-a=save]", 1900);
    const id = C.entries.at(-1).id;
    await tap(r, `#desk [data-id="${id}"]`, 3400);
    await tap(r, "#desk .xx", 500);
  },
  async (r) => {
    await tap(r, "#cel [data-a=shoot]", 1900);
    await tap(r, '#cel [data-a=rjob][data-k="kitchen"]', 500);
    await tap(r, "#cel [data-a=sendrec]", 2100);
    await tap(r, "#desk [data-a=yes]", 1600);
  },
  async (r) => {
    await tap(r, '#desk [data-a=view][data-k="jobs"]', 1500);
    await tap(r, "#desk .bi [data-a=mk]", 3600);
    await tap(r, "#desk [data-a=send]", 2000);
    await tap(r, "#desk [data-a=gotpaid]", 1900);
  },
  async (r) => {
    await tap(r, '#desk [data-a=view][data-k="pay"]', 1300);
    await tap(r, '#desk [data-a=pay][data-k="jose"]', 2300);
    await tap(r, "#desk [data-a=payall]", 1500);
  },
  async (r) => {
    await tap(r, '#desk [data-a=view][data-k="money"]', 4200);
  },
];
async function play(k, all) {
  const r = ++run;
  S.play = 1;
  try {
    for (let i = k; i < (all ? 5 : k + 1); i++) {
      if (i === k) stage(i);
      else if (i === 1) S.tab = "rec";
      NEXTSTEP(i);
      size();
      both();
      if (flat()) top0();
      await wait(all && i === 0 ? 1500 : 800, r);
      await PLAY[i](r);
    }
    stop();
    toast(L("Now you: press anything on both screens.", "Ahora tú: toca lo que quieras en las dos pantallas."));
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
  }
}

/* ---------- the two devices ---------- */
/* The screens are drawn at one size and scaled, so they look the same on every computer */
function size() {
  const f = flat(),
    letters = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  document.body.classList.toggle("flat", f);
  for (const [id, w, u] of [["lap", 1000, 1168], ["ph", 300, 390]]) {
    const d = $("#" + id),
      W0 = d.offsetWidth;
    d.style.setProperty("--u", W0 / (id === "ph" ? 412 : 1200) + "px");
    d.style.setProperty("--k", ((W0 / (id === "ph" ? 412 : 1200)) * (u / w)) / letters);
  }
}
let D3 = null,
  busy = false,
  put = [],
  mx = 0,
  my = 0;
const POSE = [
  { id: "lap", x: 5, y: -6, z: 0, a: 5 },
  { id: "ph", x: 4, y: 15, z: 0, a: 9 },
];
async function load3d() {
  if (flat() || navigator.connection?.saveData) return;
  if (!D3) {
    if (busy) return;
    busy = true;
    try {
      D3 = await (await import("../devices.js")).start({ allowSlow: new URLSearchParams(location.search).has("3d") });
    } catch {
      D3 = null;
    }
    if (!D3) return;
    busy = false;
  }
  if (put.length) return;
  put = POSE.map((p) => {
    const el = $("#" + p.id);
    const f = D3.add(el, $("#st"), { isPhone: p.id === "ph", tint: "#e9c3d1" });
    el.classList.add("gl");
    return { ...p, el, f, rx: p.x, ry: p.y };
  });
  // The body of the phone is drawn over the computer, and its screen over its body
  const g = $$(".gl3");
  g[0].style.zIndex = 1;
  g[1].style.zIndex = 3;
}
let last = 0,
  slow = [];
function frame(now) {
  const raw = now - last,
    dt = Math.min(50, raw);
  last = now;
  const st = $("#st");
  if (st && !flat() && scrollY < innerHeight * 1.2) {
    const held = st.matches(":hover") || S.play,
      k = still ? 1 : 1 - Math.exp(-dt / 260);
    for (const p of put.length ? put : POSE) {
      const el = p.el || $("#" + p.id),
        f = still ? 0 : Math.sin(now / 1900 + p.y);
      p.rx ??= p.x;
      p.ry ??= p.y;
      if (!held) {
        p.rx += (p.x - my * p.a + f * 0.7 - p.rx) * k;
        p.ry += (p.y + mx * p.a * 1.6 + f - p.ry) * k;
      }
      el.style.setProperty("--x", p.rx.toFixed(2) + "deg");
      el.style.setProperty("--y", p.ry.toFixed(2) + "deg");
      p.f?.([p.rx, p.ry, 0], [0, 0]);
    }
    if (put.length && raw < 1000 && !document.hidden) {
      slow.push(raw);
      if (slow.length === 60) {
        slow.sort((a, b) => a - b);
        if (slow[38] > 30 && !location.search.includes("3d") && !D3.lower()) {
          $$(".gl3").forEach((x) => x.remove());
          $$(".d3").forEach((x) => x.classList.remove("gl"));
          put = [];
          D3 = null;
          busy = true;
        }
        slow = [];
      }
    }
  }
  requestAnimationFrame(frame);
}
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});
let was = flat();
addEventListener("resize", () => {
  if (was !== flat()) {
    was = flat();
    stop();
    shown = "";
    shell();
  } else size();
});
shell();
requestAnimationFrame(frame);
// On a phone nothing moves by itself: the page would scroll under the finger of the person
if (!flat() && !location.search.includes("still")) play(0, true);

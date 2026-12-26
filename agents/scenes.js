/* What the assistant does, shown instead of told: it opens a paper, looks, marks a time, calls a person. */
import { AREAS, DAYS, HOURS, SERVICES, key } from "./brain.js";

const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 30) : ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const node = (cls, html) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; return e; };
const move = (el, frames, ms, more = {}) => (calm || !el ? { finished: Promise.resolve() } : el.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards", ...more }));
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const hour = (h) => (h > 12 ? h - 12 : h) + (h < 12 ? " am" : " pm");

const PRICE_ROWS = [["deep", 2], ["deep", 3], ["deep", 4], ["moveout", 2], ["standard", 2], ["standard", 3], ["oven"], ["window"], ["sofa"], ["toilet"], ["unclog"], ["leak"]];
/* A paper of the business, with a light that goes down until it finds the line */
function paper(title, rows, hit) {
  return node("obj sheet", `<h3>${esc(title)}</h3><div class="rows">${rows.map((r, i) => `<div class="row${hit.includes(i) ? " hit" : ""}"><span>${esc(r[0])}</span>${r[1] ? `<b>${esc(r[1])}</b>` : ""}</div>`).join("")}</div><i class="beam"></i>`);
}
async function read(el, alive) {
  const hit = [...el.querySelectorAll(".hit")].at(-1), beam = el.querySelector(".beam"), to = hit ? hit.offsetTop + hit.offsetHeight / 2 - 30 : el.offsetHeight - 70;
  await wait(380);
  await move(beam, [{ transform: "translateY(0)", opacity: 1 }, { transform: `translateY(${to}px)`, opacity: 1 }], 720, { easing: "cubic-bezier(.5,0,.3,1)" }).finished;
  if (!alive()) return;
  el.classList.add(hit ? "found" : "none");
}
const priceName = (id, k, L) => { const s = SERVICES.find((x) => x.id === id); return cap(L(...s.n)) + (k ? `, ${k === 2 ? L("up to 2", "hasta 2") : k} ${L("bedrooms", "cuartos")}` : ""); };

const make = {
  price({ v }, { W, L }) {
    // The ones it looks for, and as many more as fit
    const fit = matchMedia("(max-width:67.5em)").matches ? 7 : 9;
    const asked = [[v.id, v.k], ...(v.more || []).map((id) => [id])], same = ([a, b], [c, d]) => a === c && (b || 0) === (d || 0), isAsked = (r) => asked.some((x) => same(x, r));
    let rows = [...PRICE_ROWS, ...asked.filter((x) => !PRICE_ROWS.some((r) => same(r, x)))];
    for (let i = rows.length - 1; rows.length > fit && i >= 0; i--) if (!isAsked(rows[i])) rows.splice(i, 1);
    const at = rows.flatMap((r, i) => (isAsked(r) ? [i] : []));
    const el = paper(L("Price list", "Lista de precios"), rows.map(([id, k]) => [priceName(id, k, L), "$" + (k ? W.prices[id][k] : W.prices[id])]), at);
    return { el, act: async (alive, fly) => { await read(el, alive); if (alive()) { await wait(240); fly(el.querySelector(".hit b")); } } };
  },
  text({ v, src }, { L, t }) {
    const n = (i) => "\u2003".repeat(0) + `<div class="row ghost"><span style="width:${[88, 64, 92, 72, 84, 58][i % 6]}%"></span></div>`;
    const el = node("obj sheet", `<h3>${esc(src ? t(src) : "")}</h3><div class="rows">${n(0)}${n(1)}${n(2)}<div class="row hit long"><span>${esc(t(v.x))}</span></div>${n(3)}${n(4)}</div><i class="beam"></i>`);
    return { el, act: async (alive) => read(el, alive) };
  },
  nothing(_, { L }) {
    const el = node("obj pile", [L("Price list", "Lista de precios"), L("Questions", "Preguntas"), L("Warranty", "Garantía")].map((h, i) => `<div class="sheet mini" style="--n:${i}"><h3>${esc(h)}</h3><div class="rows">${[80, 62, 90, 70].map((w) => `<div class="row ghost"><span style="width:${w}%"></span></div>`).join("")}</div></div>`).join("") + `<strong class="d q">?</strong>`);
    return { el, act: async (alive) => {
      await wait(420);
      for (const s of [...el.querySelectorAll(".mini")].reverse()) { if (!alive()) return; move(s, [{}, { transform: "translate(120px,-30px) rotate(16deg)", opacity: 0 }], 460); s.style.opacity = 0; await wait(330); }
      el.classList.add("none");
    } };
  },
  board(W, L, mark = []) {
    return `<div class="bh"><i></i>${DAYS.map((d) => `<b>${cap(L(...d)).slice(0, 3)}</b>`).join("")}</div>${HOURS.map((h) => `<div class="bh"><i>${hour(h)}</i>${DAYS.map((_, d) => { const k = key([d, h]), x = W.cal[k], shut = d === 4 && h > 11; return `<div class="cell ${shut || x ? "busy" : ""} ${x?.name ? "mine" : ""} ${mark.includes(k) ? "pick" : ""}" data-c="${k}" style="--d:${d}">${x?.name ? `<span>${esc(x.name.split(" ")[0])}</span>` : ""}</div>`; }).join("")}</div>`).join("")}`;
  },
  look({ v }, { W, L }) {
    const el = node("obj cal", make.board(W, L, v.slots.map(key)) + '<i class="sweep"></i>');
    return { el, act: async (alive) => {
      await wait(350);
      await move(el.querySelector(".sweep"), [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(430px)", opacity: 1 }], 800, { easing: "ease-in-out" }).finished;
      if (alive()) el.classList.add("found");
    } };
  },
  book({ v }, { W, L }) {
    const el = node("obj cal", make.board(W, L)), k = key(v.slot);
    return { el, act: async (alive) => {
      const c = el.querySelector(`[data-c="${k}"]`), s = c.querySelector("span");
      c.classList.add("late");
      await wait(520);
      if (!alive()) return;
      c.classList.remove("late"); c.classList.add("drop");
      move(s, [{ transform: "translate(60px,-170px) rotate(18deg) scale(1.7)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none" }], 620, { easing: "cubic-bezier(.5,0,.3,1.25)" });
      await wait(560); el.classList.add("done");
    } };
  },
  free({ v }, { W, L }) {
    const el = node("obj cal", make.board(W, L)), c = el.querySelector(`[data-c="${key(v.slot)}"]`);
    c.classList.add("mine", "drop"); c.innerHTML = "<span>&nbsp;</span>";
    return { el, act: async () => { await wait(600); await move(c.firstChild, [{}, { transform: "translate(70px,-150px) rotate(20deg)", opacity: 0 }], 620).finished; c.classList.remove("mine", "drop"); c.classList.add("pick"); el.classList.add("found"); c.innerHTML = ""; } };
  },
  map({ v }, { L }) {
    const P = [[50, 50], [70, 34], [33, 30], [26, 66], [72, 72]], at = AREAS.findIndex((a) => a.n === v.to), out = v.out, T = out ? [97, 12] : at > 0 ? P[at] : null;
    const el = node("obj map", `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" class="r"/><circle cx="50" cy="50" r="24" class="r"/><circle cx="50" cy="50" r="10" class="r"/>${T ? `<path d="M50 50Q${(50 + T[0]) / 2 + 7} ${(50 + T[1]) / 2 - 9} ${T[0]} ${T[1]}" class="go ${out ? "out" : ""}" pathLength="100"/>` : ""}</svg>${AREAS.map((a, i) => `<span style="left:${P[i][0]}%;top:${P[i][1]}%" class="${i === at ? "on" : ""} ${i ? "" : "home"}">${a.n}</span>`).join("")}${out && v.to ? `<span class="far" style="left:88%;top:12%">${esc(v.to)}</span>` : ""}`);
    return { el, act: async () => { await wait(300); el.classList.add("found"); } };
  },
  hours(_, { L }) {
    const D = [["Mon", "Lun", 8, 18], ["Tue", "Mar", 8, 18], ["Wed", "Mié", 8, 18], ["Thu", "Jue", 8, 18], ["Fri", "Vie", 8, 18], ["Sat", "Sáb", 9, 14], ["Sun", "Dom", 0, 0]];
    const el = node("obj hrs", D.map((d, i) => `<div style="--d:${i}"><b>${L(d[0], d[1])}</b><i>${d[3] ? `<u style="left:${((d[2] - 6) / 14) * 100}%;width:${((d[3] - d[2]) / 14) * 100}%"><em>${hour(d[2])}</em><em>${hour(d[3])}</em></u>` : `<s>${L("Closed", "Cerrado")}</s>`}</i></div>`).join(""));
    return { el, act: async () => { await wait(250); el.classList.add("found"); } };
  },
  no({ v }, { L }) {
    const el = node("obj tag", `<div class="price"><small>${L("Price list", "Lista de precios")}</small><strong class="d">$265</strong></div><span class="stick d">${esc(v.tag)}</span>`);
    return { el, act: async () => {
      const s = el.querySelector(".stick");
      await wait(420);
      await move(s, [{ transform: "translate(190px,-150px) rotate(40deg)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "translate(0,0) rotate(-8deg)" }], 460, { easing: "cubic-bezier(.6,0,.9,.6)" }).finished;
      move(el.querySelector(".price"), [{ transform: "none" }, { transform: "scale(.96) rotate(-1.5deg)" }, { transform: "none" }], 260);
      move(s, [{ transform: "rotate(-8deg)" }, { transform: "translate(150px,240px) rotate(150deg)", opacity: 0 }], 760, { easing: "cubic-bezier(.3,.1,.8,.6)" }); s.style.opacity = 0;
      await wait(300); el.classList.add("found");
    } };
  },
  ai(_, { L }) {
    const el = node("obj who", `<i></i><i></i><i></i><strong class="d">${L("AI", "IA")}</strong>`);
    return { el, act: async () => wait(500) };
  },
  person({ detail }, { t, L }) {
    const el = node("obj call2", `<div class="mini-ph"><div><small>${L("Your team", "Tu equipo")}</small><p><b>Bright Home</b>${esc(t(detail))}</p></div></div><i class="wire"></i>`);
    return { el, act: async () => { await wait(450); el.classList.add("found"); move(el.querySelector(".mini-ph"), [0, -5, 5, -5, 5, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 3}deg)` })), 560, { composite: "add", easing: "linear" }); } };
  },
  sum(e, { t, L }) {
    const row = (h, l) => (l.length ? `<div class="row"><small>${h}</small><span>${esc(l.map(t).join(". "))}</span></div>` : "");
    const el = node("obj sheet note", `<h3>${L("Note for your team", "Nota para tu equipo")}</h3><div class="rows">${row(L("Wanted", "Quería"), e.wants)}${row(L("Done", "Quedó hecho"), e.did)}${row(L("To do", "Por hacer"), e.todo.length ? e.todo : [["Nothing", "Nada"]])}</div>`);
    return { el, act: async () => { for (const r of el.querySelectorAll(".row")) move(r, [{ opacity: 0, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }], 650, { delay: 300 + 380 * [...r.parentNode.children].indexOf(r) }); } };
  },
  home(_, { L }) {
    const el = node("obj fan", [L("Price list", "Lista de precios"), L("Calendar", "Agenda"), L("Rules", "Reglas")].map((h, i) => `<div class="sheet mini" style="--n:${i}"><h3>${h}</h3><div class="rows">${(i === 1 ? [30, 30, 30, 30, 30] : [84, 60, 92, 70, 80]).map((w) => `<div class="row ghost"><span style="width:${w}%"></span></div>`).join("")}</div></div>`).join(""));
    return { el, act: async () => {} };
  },
};

let run = 0, now = null;
/* Shows one action. Ends when it has been seen. */
export async function show(stage, e, ctx, ms = 1500) {
  const me = ++run, alive = () => me === run && stage.isConnected;
  const old = now && now.isConnected ? now : null;
  const { el, act } = make[e.v.s](e, ctx);
  now = el;
  if (old) { old.style.pointerEvents = "none"; move(old, [{}, { transform: "translate(-50px,-20px) translateZ(-260px) rotateY(24deg)", opacity: 0 }], 420, { fill: "forwards", easing: "ease-in" }).finished.then(() => old.remove()); }
  stage.append(el);
  move(el, [{ transform: "translate(170px,30px) translateZ(-160px) rotateY(-62deg)", opacity: 0 }, { transform: getComputedStyle(el).transform === "none" ? "none" : getComputedStyle(el).transform, opacity: 1 }], 720);
  await act(alive, ctx.fly);
  if (alive()) await wait(ms);
  return alive();
}
export const stopScenes = () => { run++; };

/* What happens in the company: hours, receipts, invoices and pay. No screens here, and all the money in cents. */
export const DAYS = [["Mon", "Lun"], ["Tue", "Mar"], ["Wed", "Mié"], ["Thu", "Jue"], ["Fri", "Vie"]];
export const LONG = [["Monday", "Lunes"], ["Tuesday", "Martes"], ["Wednesday", "Miércoles"], ["Thursday", "Jueves"], ["Friday", "Viernes"]];
export const TODAY = 3;
/* What the client pays for one hour of work */
export const CLIENT_RATE = 6500;
export const TASKS = {
  paint: ["Painted the walls", "Pinté las paredes"],
  ceil: ["Painted the ceiling", "Pinté el techo"],
  sand: ["Sanded the floor", "Lijé el piso"],
  tile: ["Laid the tiles", "Puse los azulejos"],
  grout: ["Grouted the tiles", "Puse la lechada"],
  cab: ["Installed the cabinets", "Instalé los gabinetes"],
  boards: ["Laid the deck boards", "Puse las tablas de la terraza"],
  rail: ["Put up the railing", "Puse la baranda"],
  tear: ["Took out the old floor", "Quité el piso viejo"],
  clean: ["Cleaned the site", "Limpié la obra"],
};
/* The same work as the invoice says it: nobody says "I" there */
export const WORK = {
  paint: ["Wall painting", "Pintura de paredes"],
  ceil: ["Ceiling painting", "Pintura de techo"],
  sand: ["Floor sanding", "Lijado de piso"],
  tile: ["Tile installation", "Instalación de azulejos"],
  grout: ["Grouting", "Lechada"],
  cab: ["Cabinet installation", "Instalación de gabinetes"],
  boards: ["Deck boards", "Tablas de la terraza"],
  rail: ["Railing", "Baranda"],
  tear: ["Removal of the old floor", "Retiro del piso viejo"],
  clean: ["Site cleaning", "Limpieza de la obra"],
};
export const RECEIPTS = [
  { store: "Harbor Paint", what: ["Paint, 2 gallons", "Pintura, 2 galones"], amount: 8420, lines: [["Interior white 1 gal", 3995], ["Interior white 1 gal", 3995]], tax: 430 },
  { store: "Dock Hardware", what: ["Tape and rollers", "Cinta y rodillos"], amount: 3150, lines: [["Painter's tape x4", 1580], ["Roller set", 1420]], tax: 150 },
  { store: "Bayside Lumber", what: ["Wood trim", "Molduras de madera"], amount: 11865, lines: [["Oak trim 8 ft x6", 11300]], tax: 565 },
];

export function fresh() {
  const jobs = [
    { id: "kitchen", name: ["Maple St kitchen", "Cocina de Maple St"], short: ["Kitchen", "Cocina"], client: "Ellen Park", addr: "18 Maple St", plan: 150, before: 62 },
    { id: "bath", name: ["Harbor Ave bathroom", "Baño de Harbor Ave"], short: ["Bathroom", "Baño"], client: "Rob Stein", addr: "402 Harbor Ave", plan: 110, before: 21 },
    { id: "deck", name: ["Cedar Rd deck", "Terraza de Cedar Rd"], short: ["Deck", "Terraza"], client: "Nina Wolf", addr: "7 Cedar Rd", plan: 90, before: 46 },
  ];
  const crew = [
    { id: "jose", name: "José Luna", does: ["Painter", "Pintor"], rate: 2800 },
    { id: "marta", name: "Marta Silva", does: ["Tiles", "Azulejos"], rate: 3200 },
    { id: "ben", name: "Ben Cole", does: ["Carpenter", "Carpintero"], rate: 3400 },
    { id: "duc", name: "Duc Tran", does: ["Helper", "Ayudante"], rate: 2400 },
  ];
  let n = 0;
  const e = (who, day, job, from, to, ...tasks) => ({ id: "e" + n++, who, day, job, from, to, tasks, own: "", inv: null, paid: false });
  const entries = [
    e("jose", 0, "kitchen", 8, 16, "tear", "clean"), e("jose", 1, "kitchen", 8, 16, "sand"), e("jose", 2, "kitchen", 8, 12, "paint"), e("jose", 2, "deck", 13, 16, "clean"),
    e("marta", 0, "bath", 8, 16, "tear"), e("marta", 1, "bath", 8, 16, "tile"), e("marta", 2, "bath", 9, 16, "tile"), e("marta", 3, "bath", 8, 15, "grout"),
    e("ben", 0, "deck", 7, 15, "boards"), e("ben", 1, "deck", 7, 15, "boards"), e("ben", 2, "kitchen", 8, 16, "cab"), e("ben", 3, "deck", 8, 14, "rail"),
    e("duc", 0, "bath", 8, 12, "tear"), e("duc", 0, "kitchen", 13, 16, "clean"), e("duc", 1, "deck", 8, 16, "boards"), e("duc", 3, "bath", 8, 15, "clean"),
  ];
  return {
    jobs, crew, entries,
    receipts: [
      { id: "r0", who: "marta", job: "bath", day: 1, store: "Tile House", what: ["Tile adhesive", "Pegamento para azulejos"], amount: 6430, st: "ok", inv: null, paid: false },
      { id: "r1", who: "ben", job: "deck", day: 1, store: "Dock Hardware", what: ["Deck screws", "Tornillos para terraza"], amount: 3875, st: "ok", inv: null, paid: false },
    ],
    invoices: [
      { no: 1040, job: "kitchen", client: "Ellen Park", lines: [{ t: WORK.tear, by: ["José, Ben", "José, Ben"], h: 48, amount: 312000 }], total: 312000, st: "paid" },
      { no: 1041, job: "deck", client: "Nina Wolf", lines: [{ t: WORK.boards, by: ["Ben, Duc", "Ben, Duc"], h: 36, amount: 234000 }], total: 234000, st: "sent" },
    ],
    // The month before this week
    month: { got: 1486000, pay: 612000, mat: 214500 },
    made: 100,
  };
}
export const by = (list, id) => list.find((x) => x.id === id);
export const hours = (list) => list.reduce((a, e) => a + e.to - e.from, 0);
export const money = (c, l = 0) => (c < 0 ? "−" : "") + "$" + (Math.abs(c) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const hrs = (h) => String(h).replace(".5", "½").replace(/^0½/, "½");
export const clock = (h) => `${((Math.floor(h) + 11) % 12) + 1}:${h % 1 ? "30" : "00"}`;

/* A day of work. Says what is wrong instead of saving something impossible. */
export function logDay(S, d) {
  const mine = S.entries.filter((e) => e.who === d.who && e.day === d.day && e.id !== d.id);
  if (!d.job) return { error: ["Choose the job", "Elige la obra"] };
  if (!(d.to > d.from)) return { error: ["The end is before the start", "La salida está antes de la llegada"] };
  const hit = mine.find((e) => d.from < e.to && e.from < d.to);
  if (hit) return { error: [`You already have hours from ${clock(hit.from)} to ${clock(hit.to)}`, `Ya tienes horas de ${clock(hit.from)} a ${clock(hit.to)}`] };
  if (!d.tasks.length && !d.own.trim()) return { error: ["Say what you did", "Di qué hiciste"] };
  const old = d.id && by(S.entries, d.id);
  if (old) {
    if (old.inv || old.paid) return { error: ["These hours are already closed", "Estas horas ya están cerradas"] };
    Object.assign(old, { job: d.job, from: d.from, to: d.to, tasks: [...d.tasks], own: d.own.trim() });
    return { entry: old };
  }
  const entry = { id: "e" + S.made++, who: d.who, day: d.day, job: d.job, from: d.from, to: d.to, tasks: [...d.tasks], own: d.own.trim(), inv: null, paid: false };
  S.entries.push(entry);
  return { entry };
}
export function addReceipt(S, who, job, r) {
  const x = { id: "r" + S.made++, who, job, day: TODAY, store: r.store, what: r.what, amount: r.amount, st: "new", inv: null, paid: false };
  S.receipts.push(x);
  return x;
}
export function decide(S, id, yes) {
  const r = by(S.receipts, id);
  if (r.st !== "new") return false;
  r.st = yes ? "ok" : "no";
  return true;
}
/* What a job has ready to charge */
export function toBill(S, job) {
  const es = S.entries.filter((e) => e.job === job && !e.inv),
    rs = S.receipts.filter((r) => r.job === job && r.st === "ok" && !r.inv),
    lines = [];
  for (const c of S.crew) {
    const mine = es.filter((e) => e.who === c.id);
    if (!mine.length) continue;
    const h = hours(mine),
      w = [...new Set(mine.flatMap((e) => e.tasks))].map((k) => WORK[k]),
      own = mine.map((e) => e.own).filter(Boolean).map((x) => [x, x]),
      all = [...w, ...own];
    lines.push({ t: [0, 1].map((i) => all.map((x, k) => (k && !own.includes(x) ? x[i][0].toLowerCase() + x[i].slice(1) : x[i])).join(", ")), by: [c.name, c.name], h, amount: h * CLIENT_RATE, es: mine.map((e) => e.id) });
  }
  for (const r of rs) lines.push({ t: r.what, by: [`Receipt, ${r.store}`, `Recibo, ${r.store}`], amount: r.amount, r: r.id });
  return { lines, total: lines.reduce((a, l) => a + l.amount, 0), hours: hours(es), es, rs };
}
export function makeInvoice(S, job) {
  const b = toBill(S, job);
  if (!b.lines.length) return null;
  const inv = { no: Math.max(...S.invoices.map((i) => i.no)) + 1, job, client: by(S.jobs, job).client, lines: b.lines, total: b.total, st: "draft" };
  b.es.forEach((e) => (e.inv = inv.no));
  b.rs.forEach((r) => (r.inv = inv.no));
  S.invoices.push(inv);
  return inv;
}
const NEXT = { draft: "sent", sent: "paid" };
export function advance(S, no, to) {
  const i = S.invoices.find((x) => x.no === no);
  if (!i || NEXT[i.st] !== to) return false;
  i.st = to;
  return true;
}
/* A draft can be undone: the hours go back to "ready to charge" */
export function undoInvoice(S, no) {
  const i = S.invoices.find((x) => x.no === no);
  if (!i || i.st !== "draft") return false;
  S.entries.forEach((e) => e.inv === no && (e.inv = null));
  S.receipts.forEach((r) => r.inv === no && (r.inv = null));
  S.invoices = S.invoices.filter((x) => x !== i);
  return true;
}
export function owed(S, who) {
  const c = by(S.crew, who),
    es = S.entries.filter((e) => e.who === who && !e.paid),
    rs = S.receipts.filter((r) => r.who === who && r.st === "ok" && !r.paid),
    h = hours(es),
    back = rs.reduce((a, r) => a + r.amount, 0);
  return { h, back, total: h * c.rate + back, es, rs };
}
export function pay(S, who) {
  const o = owed(S, who),
    rate = by(S.crew, who).rate;
  if (!o.total) return null;
  o.es.forEach((e) => Object.assign(e, { paid: true, cost: (e.to - e.from) * rate }));
  o.rs.forEach((r) => (r.paid = true));
  return o;
}
/* Every receipt counts once, as material, also when the money went back to a worker */
export function month(S) {
  const sum = (l, f) => l.reduce((a, x) => a + f(x), 0),
    got = S.month.got + sum(S.invoices.filter((i) => i.st === "paid" && i.no > 1040), (i) => i.total),
    wait = sum(S.invoices.filter((i) => i.st === "sent"), (i) => i.total),
    pays = S.month.pay + sum(S.entries, (e) => (e.paid ? e.cost : 0)),
    mat = S.month.mat + sum(S.receipts.filter((r) => r.st === "ok"), (r) => r.amount);
  return { got, wait, pay: pays, mat, left: got - pays - mat, owe: sum(S.crew, (c) => hours(S.entries.filter((e) => e.who === c.id && !e.paid)) * c.rate) };
}
export const progress = (S, job) => {
  const j = by(S.jobs, job);
  return Math.min(1, (j.before + hours(S.entries.filter((e) => e.job === job))) / j.plan);
};

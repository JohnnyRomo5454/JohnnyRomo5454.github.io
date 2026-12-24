import * as D from "../crew/data.js";
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    bad++;
    if (bad < 20) console.log("FAIL", m);
  }
};
let seed = 7;
const R = (k) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * k);
const inv = (S) => {
  // rules that always hold
  for (const c of S.crew)
    for (let d = 0; d < 5; d++) {
      const es = S.entries.filter((e) => e.who === c.id && e.day === d).sort((a, b) => a.from - b.from);
      for (let i = 1; i < es.length; i++) ok(es[i].from >= es[i - 1].to, "overlap");
    }
  const used = {};
  for (const i of S.invoices) {
    ok(i.total === i.lines.reduce((a, l) => a + l.amount, 0), "total");
    for (const l of i.lines) {
      if (l.es)
        for (const e of l.es) {
          ok(!used[e], "hours charged twice");
          used[e] = 1;
        }
      if (l.r) {
        ok(!used[l.r], "receipt twice");
        used[l.r] = 1;
        ok(S.receipts.find((r) => r.id === l.r).st === "ok", "unapproved receipt charged");
      }
    }
  }
  for (const e of S.entries) ok(!!e.inv === !!used[e.id], "inv mark");
  const m = D.month(S);
  ok(m.got === m.pay + m.mat + m.left && Number.isInteger(m.left), "month");
  for (const c of S.crew) {
    const o = D.owed(S, c.id);
    ok(Number.isInteger(o.total) && o.total >= 0, "owed");
  }
  for (const j of S.jobs) {
    const p = D.progress(S, j.id);
    ok(p >= 0 && p <= 1, "progress");
  }
};
inv(D.fresh());
for (let k = 0; k < 400; k++) {
  const S = D.fresh();
  let paid = 0;
  for (let q = 0; q < 40; q++) {
    const w = S.crew[R(4)].id,
      j = S.jobs[R(3)].id;
    switch (R(9)) {
      case 0:
      case 1: {
        const from = 7 + R(20) / 2,
          to = from + (R(18) - 2) / 2,
          b = S.entries.length,
          r = D.logDay(S, {
            who: w,
            day: R(5),
            job: R(9) ? j : null,
            from,
            to,
            tasks: R(5) ? [Object.keys(D.TASKS)[R(10)]] : [],
            own: R(4) ? "" : "x ",
          });
        ok(r.error ? S.entries.length === b : S.entries.length === b + 1, "log");
        break;
      }
      case 2: {
        const e = S.entries[R(S.entries.length)],
          was = JSON.stringify(e),
          r = D.logDay(S, { ...e, to: e.to + (R(5) - 2) / 2 });
        if (e.inv || e.paid) ok(r.error && JSON.stringify(e) === was, "closed changed");
        break;
      }
      case 3: {
        const r = D.addReceipt(S, w, j, D.RECEIPTS[R(3)]),
          y = R(2);
        ok(D.decide(S, r.id, y) && !D.decide(S, r.id, !y), "decide twice");
        break;
      }
      case 4: {
        const b = D.toBill(S, j),
          i = D.makeInvoice(S, j);
        ok(b.total ? i.total === b.total : i === null, "make");
        ok(D.makeInvoice(S, j) === null, "made twice");
        break;
      }
      case 5: {
        const i = S.invoices[R(S.invoices.length)];
        ok(D.advance(S, i.no, "sent") ? i.st === "sent" : true, "send");
        break;
      }
      case 6: {
        const i = S.invoices[R(S.invoices.length)],
          a = D.month(S).got,
          was = i.st;
        ok(D.advance(S, i.no, "paid") === (was === "sent"), "pay inv");
        ok(D.month(S).got === a + (was === "sent" ? i.total : 0), "got");
        break;
      }
      case 7: {
        const i = S.invoices.find((x) => x.st === "draft");
        if (i) {
          const b = D.toBill(S, i.job).total;
          ok(D.undoInvoice(S, i.no) && D.toBill(S, i.job).total === b + i.total, "undo");
        }
        break;
      }
      case 8: {
        const o = D.owed(S, w).total,
          m = D.month(S),
          r = D.pay(S, w);
        ok(o ? r.total === o : r === null, "pay");
        ok(D.pay(S, w) === null, "pay twice");
        ok(D.month(S).pay - m.pay === (r ? r.total - r.back : 0), "month pay");
        S.crew.find((c) => c.id === w).rate += 100 * (R(3) - 1);
        break;
      }
    }
    inv(S);
  }
}
ok(D.money(123456) === "$1,234.56" && D.money(-5) === "−$0.05", "money");
ok(D.hrs(7.5) === "7½" && D.hrs(0.5) === "½", "hrs");
ok(D.clock(13.5) === "1:30" && D.clock(12) === "12:00", "clock");
for (const t of [...Object.values(D.TASKS), ...Object.values(D.WORK)]) ok(t.length === 2 && t[0] !== t[1], "pair " + t);
for (const r of D.RECEIPTS) ok(r.lines.reduce((a, l) => a + l[1], 0) + r.tax === r.amount, "receipt sum");
console.log(n, "checks", bad, "failed");
process.exitCode = bad ? 1 : 0;

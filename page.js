{
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)],
    kept = (k, v) => {
      try {
        if (v === undefined) return localStorage.getItem(k);
        v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
      } catch {
        return null; // Private windows can block it.
      }
    },
    /* Without movement, because the device asks for it or because of the button at the end. */
    stopped = kept("still") === "1",
    calm = stopped || matchMedia("(prefers-reduced-motion:reduce)").matches,
    /* A phone or a narrow window. The styles have the same measure. */
    slim = matchMedia("(max-width: 51.25em)"),
    /* How much the page grows on a large monitor: 1 up to a window of 1920 x 960. */
    unit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  document.documentElement.classList.toggle("calm", stopped);
  /* The language of the address ("#es", "#crm-es"), or the one chosen before, or the one of the browser. */
  const asked = location.hash.match(/^#(?:\w+-)?(es|en)$/)?.[1] ?? kept("lang") ?? (location.hash ? "en" : navigator.language.slice(0, 2));
  let es = asked === "es",
    ringing = false,
    mx = 0,
    my = 0,
    T0 = 0;
  const T = (a) => a[es ? 1 : 0];
  /* headline */
  const H = [
    ["Messages come in.", "Work gets done."],
    ["Llega el mensaje.", "Sale el trabajo."],
  ];
  const head = () => {
    const l = H[+es];
    let n = 0;
    $("#h1").ariaLabel = l.join(" ");
    $("#h1").innerHTML = l
      .map(
        (x) =>
          `<span class="l" aria-hidden="true">${x
            .split(" ")
            .map((w) => `<span class="w" style="--n:${n++}">${[...w].map((c) => `<i>${c}</i>`).join("")}</span>`)
            .join(" ")}</span>`,
      )
      .join("");
  };
  head();
  if (!calm && matchMedia("(hover:hover)").matches)
    $("header").addEventListener("pointermove", (e) => {
      for (const i of $$("#h1 i")) {
        const r = i.getBoundingClientRect(),
          d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2),
          k = Math.max(0, 1 - d / 230);
        i.style.fontStretch = 80 + 20 * k + "%";
        i.style.transform = k ? `translateY(${-14 * k}px)` : "";
      }
    });
  /* hero flow */
  const FL = [
    {
      b: ["Quote a bathroom", "Cotizar un baño"],
      m: [
        [
          ["New message", "Mensaje nuevo"],
          ["Can you tile my bathroom floor? It is 5 × 8 ft.", "¿Pueden poner azulejo en el piso del baño? Mide 5 × 8 pies."],
        ],
        [
          ["Draft ready", "Borrador listo"],
          ["6 lines, 1 question", "6 trabajos, 1 pregunta"],
        ],
        [
          ["Accepted", "La aceptó"],
          ["Signed on the phone", "Firmó en el celular"],
        ],
      ],
    },
    {
      b: ["Log 8 hours", "Anotar 8 horas"],
      m: [
        [
          ["Day logged", "Día anotado"],
          ["Maple St kitchen, 8 AM to 4 PM", "Cocina de Maple St, de 8 a 4"],
        ],
        [
          ["Pay updated", "Pago actualizado"],
          ["8 h, $200.00", "8 h, $200.00"],
        ],
        [
          ["Ready to invoice", "Listo para cobrar"],
          ["Hours on the job", "Con las horas de la obra"],
        ],
      ],
    },
    {
      b: ["Answer a lead", "Responder a un cliente"],
      m: [
        [
          ["New lead", "Cliente nuevo"],
          ["My roof is leaking. Can someone come today?", "Tengo una gotera en el techo. ¿Alguien puede venir hoy?"],
        ],
        [
          ["Answered", "Respondido"],
          ["Marked as urgent", "Marcado como urgente"],
        ],
        [
          ["Task created", "Tarea creada"],
          ["Call back today", "Llamar hoy"],
        ],
      ],
    },
  ];
  let cur = 0,
    tm = [];
  const cards = $$("#flow .m");
  const play = (k) => {
    cur = k;
    tm.forEach(clearTimeout);
    tm = [];
    const f = FL[k],
      later = (t, fn) => tm.push(setTimeout(fn, calm ? 0 : t));
    $$("#pick button").forEach((b, i) => (b.ariaPressed = i == k));
    cards.forEach((c) => c.classList.remove("on"));
    const small = slim.matches;
    f.m.forEach((m, j) =>
      later([250, 2500, 3900][j], () => {
        const c = cards[j];
        if (small) cards.forEach((x) => x.classList.remove("on"));
        c.children[0].textContent = T(m[0]);
        const s = T(m[1]);
        c.classList.add("on");
        if (j || calm) c.children[1].textContent = s;
        else {
          c.children[1].textContent = "";
          [...s].forEach((_, q) => later(q * 28, () => (c.children[1].textContent = s.slice(0, q + 1))));
        }
      }),
    );
    if (!calm) later(7200, () => play((k + 1) % 3));
  };
  const picks = () => {
    $$("#pick button").forEach((b) => b.remove());
    FL.forEach((f, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = T(f.b);
      b.onclick = () => play(i);
      $("#pick").append(b);
    });
  };
  /* Crew app: one device beside the text, the other one is the one you go into */
  const big = !slim.matches,
    PH = `<div class="d3 phone" data-y="26" data-x="6" data-z="-2" style="--sb:#7A1B42;--sc:#fff"><div class="face"><div class="vw" data-play="w"></div></div></div>`,
    LP = `<div class="d3 lap" data-y="17" data-x="-9"><div class="face"><div class="vw" data-play="a"></div></div></div>`;
  $("#crslot").innerHTML =
    `<div class="st${big ? "" : " wide"}">${big ? PH : LP}</div><p class="note"${big ? ' style="text-align:center;max-width:none;margin-top:3.25rem"' : ""} data-es="Demo con datos inventados">Demo app, with invented data</p>`;
  $("#dst").innerHTML = big ? LP : PH;
  $("#crsteps").dataset.for = big ? "w" : "a";
  $("#pill").dataset.cap = big ? "a" : "w";
  const DT = big ? ["The office sees everything", "La oficina lo ve todo"] : ["The worker logs the day", "El trabajador anota su día"];
  $("#dt").textContent = DT[0];
  /* real recordings of the apps; at[] is the second each step starts */
  const P = {
    ops: {
      at: [0, 6.27, 12.6, 16.9, 22.13],
      atEs: [0, 6.27, 12.6, 16.9, 22.13],
      s: [
        ["A customer writes", "Un cliente escribe"],
        ["The agents write the quote", "Los agentes hacen la cotización"],
        ["You approve it", "Tú la apruebas"],
        ["They book the day", "Ellos agendan el día"],
        ["The calendar fails, and nothing is lost", "Falla la agenda, y no se pierde nada"],
      ],
      who: ["Owner", "Dueño"],
      x: "AI operations center: four agents take a job from the first message to the date, and the owner approves the quote",
      /* The camera: when it leaves, how long it takes, where it looks at and how close. */
      cam: [
        [1.5, 0.67, 0.853, 0.7, 1.72],
        [3.3, 0.67, 0.444, 0.537, 1.42],
        [6.27, 0.67, 0.853, 0.7, 1.72],
        [9.23, 0.67, 0.444, 0.588, 1.42],
        [12.6, 0.67, 0.444, 0.7, 1.6],
        [14.53, 0.67, 0.853, 0.588, 1.72],
        [20.17, 0.67, 0.444, 0.7, 1.5],
        [22.13, 0.67, 0.5, 0.5, 1],
        [25.77, 0.67, 0.444, 0.65, 1.45],
        [33.2, 0.73, 0.5, 0.5, 1],
      ],
    },
    q: {
      at: [0, 1.73, 4.37, 7.43, 9.93, 12.87],
      atEs: [0, 1.73, 4.23, 7.37, 9.87, 12.8],
      s: [
        ["Open your quotes", "Abre tus cotizaciones"],
        ["Choose the customer", "Elige al cliente"],
        ["Describe the job", "Describe el trabajo"],
        ["Get the draft", "Recibe el borrador"],
        ["Check the total", "Revisa el total"],
        ["Send it", "Envíala"],
      ],
      who: ["Contractor", "Contratista"],
      x: "AI Quotes: a contractor turns a job description into a quote",
    },
    qc: {
      at: [0, 2.97, 6.13, 10.23, 14.43],
      atEs: [0, 2.97, 6.13, 10.23, 14.43],
      s: [
        ["Read the quote", "Lee la cotización"],
        ["Choose the extras", "Elige los extras"],
        ["Ask a question", "Haz una pregunta"],
        ["Sign with a finger", "Firma con el dedo"],
        ["Quote accepted", "Cotización aceptada"],
      ],
      who: ["Customer", "Cliente"],
      x: "AI Quotes: a customer signs and accepts the quote",
    },
    w: {
      at: [0, 1.57, 2.5, 4.47, 7.03, 14.17],
      atEs: [0, 1.57, 2.5, 4.47, 7.03, 14.17],
      s: [
        ["Pick the job", "Elige la obra"],
        ["Set the hours", "Pon las horas"],
        ["Tap what you did", "Toca lo que hiciste"],
        ["Save the day", "Guarda el día"],
        ["Take a photo of the receipt", "Toma una foto del recibo"],
        ["See your pay", "Mira cuánto te deben"],
      ],
      who: ["Worker", "Trabajador"],
      x: "Crew app: a worker logs the day",
    },
    a: {
      at: [0, 6.13, 8.5, 10.97, 17.87, 22.27],
      atEs: [0, 6.13, 8.5, 10.97, 17.87, 22.27],
      s: [
        ["José's day arrives", "Llega el día de José"],
        ["Approve the receipt", "Aprueba el recibo"],
        ["See each job", "Mira cada obra"],
        ["Make the invoice", "Haz la factura"],
        ["Pay the crew", "Paga al equipo"],
        ["See the money", "Mira tu dinero"],
      ],
      who: ["Office", "Oficina"],
      x: "Crew app: the owner prepares an invoice",
    },
    ask: {
      at: [0, 6.77, 11.33, 15.43, 21.2],
      atEs: [0, 6.7, 11.03, 15.3, 21.07],
      s: [
        ["What is my busiest hour?", "¿A qué hora vendo más?"],
        ["Which product leaves the lowest margin?", "¿Qué producto deja menos margen?"],
        ["What percentage of sales is latte?", "¿Qué porcentaje de mis ventas es latte?"],
        ["Are we losing money on any job?", "¿En alguna obra perdemos plata?"],
        ["How much did we make this year?", "¿Cuánto ganamos este año?"],
      ],
      who: ["Owner", "Dueño"],
      x: "Ask your business: questions in plain words, answered with a chart and the rows of the spreadsheet",
      move: true,
    },
  };
  for (const [k, p] of Object.entries(P)) {
    p.el = $(`[data-play=${k}]`);
    p.el.innerHTML = `<video muted loop playsinline preload="none" data-f="${k}" aria-label="${p.x}"></video>`;
    p.v = p.el.firstChild;
    p.box = p.el.closest(".st");
    p.v.muted = true;
    p.en = p.at;
    p.v.onerror = () => {
      p.v.onerror = null;
      fetch(p.v.getAttribute("src"))
        .then((r) => r.blob())
        .then((b) => {
          p.v.src = URL.createObjectURL(b);
          if (p.vis && !p.off && !calm) p.start();
        })
        .catch(() => {});
    };
    if (calm) p.v.controls = true;
    else
      p.box.onclick = () => {
        p.off = !p.v.paused;
        p.off ? p.v.pause() : p.start();
      };
    p.list = $(`[data-for=${k}]`);
    p.cap = $(`[data-cap=${k}]`);
    p.n = -1;
    /* A dense screen is read by coming near: the recording is whole, and the page looks at one part of it. */
    if (p.cam && !calm) p.el.classList.add("cam");
    p.look = (t) => {
      if (!p.cam || calm) return;
      let to = [0.5, 0.5, 1],
        from = to,
        k = 1;
      for (const [at, time, ...place] of p.cam) {
        if (t < at) break;
        from = to;
        to = place;
        k = Math.min(1, (t - at) / time);
      }
      k *= k * (3 - 2 * k);
      const now = to.map((n, i) => from[i] + (n - from[i]) * k),
        [x, y, s] = (p.eye = (p.eye ?? now).map((n, i) => n + (now[i] - n) * 0.24)),
        near = big ? s : 1 + (s - 1) * 1.5,
        edge = (c) => (Math.min(0, Math.max(1 - near, 0.5 - c * near)) * 100).toFixed(3) + "%";
      p.v.style.transform = `translate(${edge(x)}, ${edge(y)}) scale(${near.toFixed(4)})`;
    };
    p.start = () => p.v.play().catch(() => {});
    p.show = () => {
      const t = p.v.currentTime,
        d = p.v.duration || 10;
      p.look(t);
      let i = p.at.length - 1;
      while (i && t < p.at[i] - 0.02) i--;
      if (i != p.n) {
        if (p.move && p.n >= 0 && p.vis && big && !calm) strips(p.list.children[i], p.el);
        p.n = i;
        if (p.list)
          [...p.list.children].forEach((l, j) => {
            l.firstChild.classList.toggle("now", i == j);
            l.firstChild.setAttribute("aria-current", i == j);
          });
        if (p.cap) p.cap.textContent = T(p.who) + ": " + T(p.s[i]);
      }
      if (p.list) {
        const e = p.at[i + 1] ?? d;
        p.list.style.setProperty("--k", Math.min(1, (t - p.at[i]) / (e - p.at[i])).toFixed(3));
      }
    };
    p.names = () => {
      p.n = -1;
      if (p.list) {
        p.list.innerHTML = "";
        p.s.forEach((s, i) => {
          const l = document.createElement("li"),
            b = document.createElement("button");
          b.type = "button";
          b.textContent = T(s);
          b.onclick = () => {
            p.v.currentTime = p.at[i] + 0.03;
            p.off = false;
            p.start();
          };
          l.append(b);
          p.list.append(l);
        });
      }
      p.show();
    };
    p.names();
  }
  /* the recordings and the report follow the language of the page */
  /* First the pictures of the devices that are in view, then the rest of the pictures, and each recording when it is near.
     A phone gets a smaller copy, except of the one that fills its screen. */
  let rest = false;
  const put = (v) => {
    const d = "video/" + (es ? "es/" : "") + v.dataset.f;
    if ((v._go || rest || v.closest("#hs")) && v._p != d) {
      v._p = d;
      v.poster = d + ".webp";
    }
    if (!v._go || v._s == d) return;
    v._s = d;
    const on = v._on;
    v.src = d + (big || v.dataset.f == "w" ? "" : "-s") + ".mp4";
    if (on) v.play().catch(() => {});
  };
  const near = new IntersectionObserver(
    (E, o) =>
      E.forEach((e) => {
        if (!e.isIntersecting) return;
        const v = e.target.querySelector("video");
        if (!v._go) {
          v._go = 1;
          v._on = !v.paused;
          put(v);
        }
        o.unobserve(e.target);
      }),
    { rootMargin: "900px 0px" },
  );
  const media = () => {
    for (const v of $$("video[data-f]")) {
      v._on = !v.paused;
      put(v);
    }
    for (const p of Object.values(P)) p.at = es ? p.atEs : p.en;
  };
  media();
  const feed = () =>
    $$(".vw").forEach((e) => {
      const v = e.querySelector("video");
      if (!v) return;
      if (!e.closest("#hs")) return near.observe(e);
      if (navigator.connection?.saveData) return;
      v._go = 1;
      put(v);
      if (!calm) v.play().catch(() => {});
    });
  const start = () => {
    feed();
    if (!navigator.connection?.saveData)
      setTimeout(() => {
        rest = true;
        $$("video[data-f]").forEach(put);
      }, 2000);
  };
  document.readyState == "complete" ? start() : addEventListener("load", () => setTimeout(start, 60));
  const watch = new IntersectionObserver(
    (E) =>
      E.forEach((e) => {
        const p = Object.values(P).find((p) => p.el == e.target);
        p.vis = e.isIntersecting;
        if (calm || p.off) return;
        p.vis ? p.start() : p.v.pause();
      }),
    { threshold: 0.2 },
  );
  Object.values(P).forEach((p) => watch.observe(p.el));
  /* CRM modules drive the report */
  const M = [
    ["Lead capture", "Clientes nuevos"],
    ["Instant reply", "Respuesta rápida"],
    ["Follow-up", "Seguimiento"],
    ["Appointments", "Citas"],
    ["Weekly report", "Reporte semanal"],
    ["Payment check", "Revisión de pagos"],
    ["Invoices", "Facturas"],
    ["Collections", "Cobranza"],
    ["Staff hours", "Horas del equipo"],
    ["Lead agent", "Agente de ventas"],
    ["WhatsApp bot", "Bot de WhatsApp"],
    ["CRM cleanup", "Limpieza del CRM"],
    ["Cold leads", "Clientes antiguos"],
    ["Reviews", "Reseñas"],
    ["Summaries", "Resúmenes"],
  ];
  const mods = () =>
    ($("#mods").innerHTML =
      (big ? M : M.slice(0, 6)).map((m) => `<li>${T(m)}</li>`).join("") +
      (big ? "" : `<li>${T(["and 9 more", "y 9 más"])}</li>`));
  mods();
  const orb = big && !calm;
  if (orb) {
    $("#mods").classList.add("orbit");
    $("#crm .dev").prepend($("#mods"));
  }
  let mi = 0,
    crmOn = false;
  const rep = $("#rep video");
  rep.muted = true;
  if (calm) rep.controls = true;
  new IntersectionObserver(
    (e) => {
      crmOn = e[0].isIntersecting;
      if (!calm) crmOn ? rep.play().catch(() => {}) : rep.pause();
    },
    { threshold: 0.15 },
  ).observe($("#rep"));
  if (calm) $$("#mods li").forEach((l) => l.classList.add("on"));
  else {
    setInterval(
      () => {
        if (!crmOn) return;
        const l = $$("#mods li");
        l.forEach((x) => x.classList.remove("hot"));
        if (mi >= l.length) {
          l.forEach((x) => x.classList.remove("on"));
          mi = 0;
        }
        l[mi].classList.add("on", "hot");
        if (orb) send(l[mi]);
        mi++;
      },
      orb ? 1000 : 420,
    );
  }
  /* agents */
  /* a phone call: it rings, the assistant answers, and the voice crosses the screen */
  const cs = $(".cs"),
    K = [
      [0, "Hi, can someone look at my sink on Friday?", "Hola, ¿pueden venir a ver mi fregadero el viernes?"],
      [
        1,
        "Hi, I am the AI assistant. Friday at 10 is open. Shall I book it?",
        "Hola, soy la asistente de IA. El viernes a las 10 está libre. ¿Te lo agendo?",
      ],
      [0, "Yes, please.", "Sí, por favor."],
      [1, "Done. You are booked for Friday at 10.", "Listo, nos vemos el viernes a las 10."],
    ];
  let kt = [],
    amp = 0,
    ampTo = 0.12,
    who = 0,
    sec = 0,
    tick = 0;
  const say = (w, x) => {
    const b = $("#say"),
      e = document.createElement("span"),
      m = document.createElement("small");
    b.textContent = "";
    if (!x) return;
    m.textContent = T(w ? ["AI receptionist", "Recepcionista de IA"] : ["Caller", "Cliente"]);
    e.append(m, x);
    b.append(e);
  };
  const call = () => {
    kt.forEach(clearTimeout);
    kt = [];
    clearInterval(tick);
    const go = (t, f) => kt.push(setTimeout(f, t)),
      clock = () => ($("#ctime").textContent = "0:" + String(sec).padStart(2, "0"));
    if (calm) {
      say(1, K[1][es ? 2 : 1]);
      clock();
      return;
    }
    ringing = true;
    cs.classList.add("ring");
    ampTo = 0.1;
    say(0, "");
    $("#ctime").textContent = T(["Incoming call", "Llamada entrante"]);
    let t = 2300;
    go(t, () => {
      ringing = false;
      cs.classList.remove("ring");
      sec = 0;
      clock();
      tick = setInterval(() => {
        sec++;
        clock();
      }, 1000);
    });
    for (const l of K) {
      const x = l[es ? 2 : 1];
      go(t, () => {
        who = l[0];
        ampTo = who ? 1 : 0.55;
        say(l[0], x);
      });
      t += 900 + x.length * 48;
      go(t - 260, () => (ampTo = 0.08));
    }
    go(t + 1300, call);
  };
  call();
  if (!calm)
    new IntersectionObserver(
      (e, o) => {
        if (e[0].isIntersecting) {
          o.disconnect();
          call();
        }
      },
      { threshold: 0.4 },
    ).observe($("#call"));
  const cv = $("#wave"),
    cx = cv.getContext("2d"),
    ag = $("#ag");
  let wt = 0,
    agOn = false;
  new IntersectionObserver((e) => (agOn = e[0].isIntersecting)).observe(ag);
  const waves = (t, dt) => {
    if (!agOn) return;
    const r = ag.getBoundingClientRect(),
      c = big ? unit() : 0.8,
      dp = Math.min(2, devicePixelRatio || 1),
      w = document.documentElement.clientWidth,
      h = cv.clientHeight;
    ag.style.setProperty("--off", w / 2 - (r.x + r.width / 2) + "px");
    if (cv.width != Math.round(w * dp) || cv.height != Math.round(h * dp)) {
      cv.width = Math.round(w * dp);
      cv.height = Math.round(h * dp);
    }
    amp += (ampTo - amp) * (1 - Math.exp(-dt / 160));
    wt += calm ? 0 : dt * 0.001;
    cx.setTransform(dp, 0, 0, dp, 0, 0);
    cx.clearRect(0, 0, w, h);
    const pr = $("#call").getBoundingClientRect(),
      mid = pr.y + pr.height / 2 - r.y,
      px = pr.x + pr.width / 2,
      col = who ? ["#93A4FF", "#5C72FF", "#C3CCFF"] : ["#fff", "#DDE3FF", "#C3CCFF"];
    for (let i = 0; i < 9; i++) {
      cx.beginPath();
      cx.strokeStyle = col[i % 3];
      cx.globalAlpha = 0.85 - i * 0.075;
      cx.lineWidth = i < 3 ? 3.5 : 2;
      for (let x = 0; x <= w; x += 6) {
        const d = Math.abs(x - px) / w,
          env = Math.exp(-d * 1.7) * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.0042 - wt * 1.6 + i * 0.32))),
          y =
            mid +
            Math.sin(x * (0.011 + i * 0.0014) - wt * (5.5 + i * 0.35) * (x < px ? -1 : 1) + i * 0.75) *
              env *
              (calm ? 0.5 : amp) *
              (210 - i * 13) *
              c;
        x ? cx.lineTo(x, y) : cx.moveTo(x, y);
      }
      cx.stroke();
    }
    cx.globalAlpha = 1;
    ag.style.setProperty("--px", mx.toFixed(3));
    ag.style.setProperty("--py", my.toFixed(3));
    $("#chat").style.setProperty("--fl", calm ? "0px" : (Math.sin(t / 1300) * 9).toFixed(1) + "px");
    $(".dcard").style.setProperty("--fl", calm ? "0px" : (Math.sin(t / 1500 + 2) * 11).toFixed(1) + "px");
  };
  const C = [
    [1, "Do you work on Saturdays?", "¿Trabajan los sábados?"],
    [0, "Yes, from 9 to 1. Would you like to book a visit?", "Sí, de 9 a 1. ¿Quieres agendar una visita?"],
    [1, "I'd rather talk to a person.", "Mejor quiero hablar con una persona."],
    [0, "Of course. I am passing you to the team now.", "Claro, ya te paso con el equipo."],
  ];
  let ct = [];
  const chat = () => {
    ct.forEach(clearTimeout);
    ct = [];
    const b = $("#chat");
    const add = (c, t) => {
      const d = document.createElement("div");
      if (c) d.className = c;
      if (t) d.textContent = t;
      else d.innerHTML = '<span class="dots"><i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i></span>';
      b.append(d);
      return d;
    };
    b.querySelectorAll("div").forEach((d) => d.remove());
    if (calm) return C.forEach((c) => add(c[0] ? "me" : "", c[es ? 2 : 1]));
    let t = 300;
    for (const c of C) {
      const s = c[es ? 2 : 1];
      if (c[0]) {
        ct.push(setTimeout(() => add("me", s), t));
        t += 900;
      } else {
        let d;
        ct.push(setTimeout(() => (d = add("", 0)), t));
        t += 1300;
        ct.push(
          setTimeout(() => {
            d.remove();
            add("", s);
          }, t),
        );
        t += 1500;
      }
    }
    ct.push(setTimeout(chat, t + 2600));
  };
  chat();
  const heroV = $$("#hs video");
  new IntersectionObserver((e) =>
    heroV.forEach((v) => {
      v.muted = true;
      if (calm) return;
      if (!v._go) return;
      e[0].isIntersecting ? v.play().catch(() => {}) : v.pause();
    }),
  ).observe($("#hs")); /* the 15 modules turn around the laptop; the lit one sends its result to the screen */
  let oa = 0;
  const orbit = (dt) => {
    if (!orb || (!crmOn && oa > 0)) return;
    const o = $("#mods"),
      w = o.clientWidth,
      h = o.clientHeight,
      l = o.children;
    oa += dt * 0.00016;
    for (let i = 0; i < l.length; i++) {
      const a = oa + (i / l.length) * 6.2832,
        z = Math.sin(a),
        k = 0.8 + 0.2 * z,
        e = l[i];
      e.style.transform = `translate(${(w * (0.53 + 0.5 * Math.cos(a))).toFixed(1)}px,${(h * 0.56 + h * 0.27 * z).toFixed(1)}px) scale(${((e.classList.contains("hot") ? 1.22 : 1) * k).toFixed(3)}) rotateX(18deg) rotateY(${(-Math.cos(a) * 24).toFixed(1)}deg)`;
      e.style.zIndex = z > 0 ? 9 : 1;
      e.style.opacity = (0.72 + (0.28 * (z + 1)) / 2).toFixed(2);
    }
  };
  const send = (e) => {
    const a = e.getBoundingClientRect(),
      b = $("#rep").getBoundingClientRect(),
      c = $("#crm .dev").getBoundingClientRect(),
      x0 = a.x + a.width / 2 - c.x,
      y0 = a.y + a.height / 2 - c.y,
      x1 = b.x + b.width / 2 - c.x,
      y1 = b.y + b.height / 2 - c.y;
    for (let i = 0; i < 4; i++) {
      const d = document.createElement("i");
      d.style.cssText = "position:absolute;left:-8px;top:-8px;width:16px;height:16px;border-radius:50%;background:#fff;z-index:12";
      $("#crm .dev").append(d);
      d.animate(
        [
          { transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 },
          { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 60}px) scale(1.2)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${x1}px,${y1}px) scale(.2)`, opacity: 0 },
        ],
        { duration: 620, delay: i * 70, easing: "ease-in-out", fill: "both" },
      ).onfinish = () => d.remove();
    }
  };
  /* a question sends its rows to the screen */
  const strips = (a, b) => {
    const box = b.closest("section"),
      o = box.getBoundingClientRect(),
      f = a.getBoundingClientRect(),
      t = b.getBoundingClientRect();
    for (let i = 0; i < 14; i++) {
      const d = document.createElement("i"),
        w = 90 + (i % 4) * 34,
        x0 = f.x - o.x + (i % 3) * 20,
        y0 = f.y - o.y + (i * f.height) / 14,
        x1 = t.x - o.x + t.width * 0.1 + (i % 5) * 24,
        y1 = t.y - o.y + t.height * (0.3 + i * 0.045);
      d.className = "strip";
      d.style.width = w + "px";
      d.style.opacity = 0;
      box.append(d);
      d.animate(
        [
          { transform: `translate(${x0}px,${y0}px)`, opacity: 0 },
          { transform: `translate(${x0 + 30}px,${y0 - 6}px)`, opacity: 0.9, offset: 0.15 },
          { transform: `translate(${x1}px,${y1}px) scaleX(.5)`, opacity: 0.9, offset: 0.85 },
          { transform: `translate(${x1 + 30}px,${y1}px) scaleX(.2)`, opacity: 0 },
        ],
        { duration: 720, delay: i * 26, easing: "cubic-bezier(.5,0,.2,1)", fill: "both" },
      ).onfinish = () => d.remove();
    }
  };
  /* 3D devices: solid bodies made of stacked layers, turned by scroll and pointer */
  const D3 = $$(".d3").map((el) => {
    const ph = el.classList.contains("phone"),
      add = (c, t, x = "") => {
        const i = document.createElement("i");
        i.className = c;
        i.style.transform = t;
        if (x) i.style.cssText += x;
        el.prepend(i);
      },
      u = (n) => `calc(${n}*var(--u))`;
    const N = ph ? 15 : 6,
      g = ph ? 3 : 2.4;
    for (let k = 1; k <= N; k++) add("e" + (k % 7 == 0 || k == N ? " dk" : ""), `translateZ(${u(-k * g)})`);
    if (ph) {
      for (const [top, h, right] of [
        [200, 34],
        [262, 62],
        [338, 62],
        [286, 100, 1],
      ])
        for (let k = 5; k < 9; k++)
          add("k", `translateZ(${u(-k * g)})`, `;top:${u(top)};height:${u(h)};${right ? "right" : "left"}:${u(-4)}`);
      const b = document.createElement("div");
      b.className = "sbar";
      b.innerHTML = "<span>9:41</span><u></u>";
      b.setAttribute("aria-hidden", "true");
      el.querySelector(".vw").append(b);
    } else
      /* clear of the screen: with both on the same line, Chrome loses half of the screen as it leaves the window */
      for (let k = 0; k < 7; k++) add("b" + (k ? "" : " top"), `translateZ(${u(-32)}) rotateX(82deg) translateZ(${u(-k * 4)})`);
    if (ph) add("sh", "");
    el.querySelector("i.sh")?.style.removeProperty("transform");
    const sh = document.createElement("div");
    sh.className = "shine";
    el.querySelector(".face").append(sh);
    const d = {
      el,
      box: el.closest(".st") || el.closest(".hs"),
      ph,
      dive: !!el.closest(".stage"),
      hero: el.closest("#hs") ? (ph ? 1 : 2) : 0,
      call: !!el.closest("#call"),
      y0: +el.dataset.y,
      x0: +el.dataset.x,
      z0: +(el.dataset.z || 0),
      x: +el.dataset.x,
      y: +el.dataset.y,
      z: 0,
      m: null,
    };
    d.box.addEventListener("pointermove", (e) => {
      if (e.pointerType == "mouse" && !calm) {
        const r = d.box.getBoundingClientRect();
        d.m = [(e.clientX - r.x) / r.width - 0.5, (e.clientY - r.y) / r.height - 0.5];
      }
    });
    d.box.addEventListener("pointerleave", () => (d.m = null));
    // The next size is written in the next frame: inside the notice, the browser would have to measure again.
    const fit = () => el.style.setProperty("--u", el.offsetWidth / (ph ? 412 : 1200) + "px");
    fit();
    new ResizeObserver(() => requestAnimationFrame(fit)).observe(el);
    return d;
  });
  const sm = (x) => {
      x = Math.max(0, Math.min(1, x));
      return x * x * (3 - 2 * x);
    },
    track = $("#dive"),
    pill = $("#pill"),
    dt2 = $("#dt");
  const dive = (d) => {
    const vw = document.documentElement.clientWidth,
      vh = innerHeight,
      r = track.getBoundingClientRect();
    if (d.set == vw + "x" + vh && (r.bottom < -50 || r.top > vh + 300)) return enter(false);
    d.set = vw + "x" + vh;
    const p = calm ? 0 : -r.top / Math.max(1, r.height - vh),
      k = sm(p / 0.36) * (1 - sm((p - 0.8) / 0.2)),
      iw = d.ph ? 390 : 1168,
      ih = d.ph ? 890 : 730,
      fit = Math.min(vw / iw, vh / ih),
      U = Math.min(Math.max(vw / iw, vh / ih), fit * 1.05),
      W = U * (d.ph ? 412 : 1200),
      H = U * (d.ph ? 912 : 790),
      s0 = d.ph ? Math.min((0.62 * vh) / H, (0.7 * vw) / W) : Math.min((0.56 * vw) / W, (0.5 * vh) / H),
      s = s0 + (1 - s0) * k,
      e = d.el;
    e.style.width = W + "px";
    e.style.scale = `${s} ${s} ${s}`;
    e.style.translate = `-50% calc(-50% + ${(d.ph ? 0.06 : -0.03) * vh * (1 - k)}px)`;
    const y = d.y0 * (1 - k),
      x = d.x0 * (1 - k);
    e.style.setProperty("--y", y.toFixed(2) + "deg");
    e.style.setProperty("--x", x.toFixed(2) + "deg");
    e.style.setProperty("--z", (d.z0 * (1 - k)).toFixed(2) + "deg");
    e.style.setProperty("--sh", (50 + y * 3 - k * 90).toFixed(1) + "%");
    d.gl?.([x, y, d.z0 * (1 - k)], [-W / 2, -H / 2 + (d.ph ? 0.06 : -0.03) * vh * (1 - k)], s);
    pill.style.opacity = sm((k - 0.6) / 0.3);
    dt2.style.opacity = 1 - sm(k / 0.35);
    enter(k > 0.3);
  };
  /* hero devices fly in behind the title and leave with the scroll */
  addEventListener("pointermove", (e) => {
    if (e.pointerType == "mouse" && !calm) {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    }
  });
  const fly = (d, t) => {
    if (d.box.getBoundingClientRect().bottom < -innerHeight) return;
    if (ready) T0 ||= t;
    const p1 = d.hero == 1,
      e = calm ? 9 : T0 ? Math.max(0, (t - T0 - (p1 ? 520 : 240)) / 1000) : 0,
      k = e <= 0 ? 0 : 1 - Math.exp(-3.6 * e) * Math.cos(3.4 * e),
      q = calm ? 0 : Math.max(0, scrollY / innerHeight),
      L = big ? 1 : 0.12,
      f = calm ? 0 : Math.sin(t / 1500 + d.hero * 2),
      far = big ? 1 : 0.45;
    d.sx = (d.sx || 0) + (mx - (d.sx || 0)) * 0.07;
    d.sy = (d.sy || 0) + (my - (d.sy || 0)) * 0.07;
    const y = d.y0 + (1 - k) * (p1 ? -260 : 200) + q * L * (p1 ? -70 : -60) + d.sx * 22 + f * 3,
      x = d.x0 + (1 - k) * (p1 ? 70 : -50) + q * L * (p1 ? 20 : -12) - d.sy * 14 + f,
      z = d.z0 + (1 - k) * (p1 ? 60 : -30) + q * L * (p1 ? 26 : 8),
      X = (1 - k) * (p1 ? 60 : -70) * far + q * L * (p1 ? 38 : 62),
      Y = (1 - k) * (p1 ? -70 : 60) + q * L * (p1 ? -18 : 14);
    d.el.style.translate = `${X.toFixed(2)}vw ${(Y + f * 1.1).toFixed(2)}vh`;
    d.el.style.setProperty("--y", y.toFixed(2) + "deg");
    d.el.style.setProperty("--x", x.toFixed(2) + "deg");
    d.el.style.setProperty("--z", z.toFixed(2) + "deg");
    d.el.style.setProperty("--sh", (50 + y * 1.8).toFixed(1) + "%");
    const o = big ? 1 - sm((q - 0.5) / 0.4) : 1;
    d.el.style.opacity = o;
    const cv = o > 0 && d.gl?.([x, y, z], [(X * document.documentElement.clientWidth) / 100, ((Y + f * 1.1) * innerHeight) / 100]);
    if (d.cv) d.cv.style.opacity = o;
  };
  const turn = (t, dt) => {
    for (const d of D3) {
      if (d.dive) {
        dive(d);
        continue;
      }
      if (d.hero) {
        fly(d, t);
        continue;
      }
      const r = d.box.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) continue;
      const s = Math.max(-1, Math.min(1, ((r.top + r.height / 2) / innerHeight) * 2 - 1)),
        sg = Math.sign(d.y0),
        f = calm ? 0 : Math.sin(t / 1700 + d.y0);
      const ty = d.m ? d.m[0] * 18 : d.y0 * (d.ph ? 1.12 : 0.85) + sg * s * 24 + f * 2.5,
        tx = d.m ? (d.ph ? 0 : -7) - d.m[1] * 12 : d.x0 + s * (d.ph ? 14 : -5) + f,
        tz = d.m ? 0 : d.z0,
        k = calm ? 1 : 1 - Math.exp(-dt / 170);
      d.y += (ty - d.y) * k;
      d.x += (tx - d.x) * k;
      d.z += (tz - d.z) * k;
      d.el.style.setProperty("--y", d.y.toFixed(2) + "deg");
      d.el.style.setProperty("--x", d.x.toFixed(2) + "deg");
      d.el.style.setProperty("--z", d.z.toFixed(2) + "deg");
      d.el.style.setProperty("--sh", (50 + d.y * 1.8).toFixed(1) + "%");
      d.el.style.translate =
        d.ph && !calm
          ? d.call && ringing
            ? `${(Math.sin(t / 14) * 5).toFixed(1)}px ${(Math.cos(t / 17) * 3).toFixed(1)}px`
            : `0 ${(f * 7).toFixed(1)}px`
          : "";
      if (d.gl) {
        const [a = "0", b = "0"] = d.el.style.translate.split(" ");
        d.gl([d.x, d.y, d.z], [parseFloat(a) || 0, parseFloat(b) || 0]);
      }
    }
  };
  /* The bodies in 3D. Until they load, or where the graphics are too slow for them, the plain ones stay. */
  const FORCE = new URLSearchParams(location.search).has("3d");
  let ready = false,
    G3 = null,
    slow = [];
  setTimeout(() => (ready = true), 1800);
  const plain = () => {
    G3 = null;
    for (const d of D3) {
      d.gl = null;
      d.el.classList.remove("gl");
      d.cv?.remove();
      d.cv = null;
    }
  };
  if (navigator.connection?.saveData) ready = true;
  else
    import("./devices.js")
      .then(async (m) => {
        G3 = await m.start({ allowSlow: FORCE });
        if (!G3) return;
        G3.view = 1500 * unit();
        for (const d of D3) {
          d.gl = G3.add(d.el, d.box, { isPhone: d.ph, full: d.dive, tint: GROUND[d.el.closest("[data-t]").dataset.t] });
          d.cv = d.el.previousElementSibling;
          d.el.classList.add("gl");
        }
      })
      .catch(() => {})
      .finally(() => (ready = true));
  const pace = (ms) => {
    if (!G3 || calm || document.hidden) return;
    if (G3.lost) return plain();
    slow.push(Math.min(ms, 400));
    const sum = slow.reduce((a, b) => a + b, 0);
    if (slow.length < 70 && sum < 2500) return;
    const m = slow.sort((a, b) => a - b)[(slow.length * 0.65) | 0];
    slow = [];
    if (m > 27 && !FORCE && (m > 70 || !G3.lower())) plain();
  };
  /* write a job, get a quote: the AI Quotes demo engine runs in this page */
  const J = [
      [
        ["Paint a room", "Paint the walls and ceiling of a 12 x 14 room with 8 ft ceilings. Install 2 interior doors."],
        [
          "Pintar un cuarto",
          "Pintar las paredes y el techo de un cuarto de 12 x 14, techo de 8 pies de alto. Instalar 2 puertas interiores.",
        ],
      ],
      [
        ["New floor", "Install laminate floor in a 15 x 20 room and new baseboard."],
        ["Piso nuevo", "Poner piso laminado y zócalo nuevo en una sala de 15 x 20 pies."],
      ],
      [
        ["Bathroom fixes", "Replace the toilet and the faucet. Plumber for 3 hours."],
        ["Arreglos del baño", "Cambiar el inodoro y el grifo. Plomero 3 horas."],
      ],
      [
        ["Dictated", "ok so the tub has to go put in a new one swap the toilet and the floor is 5 by 8 she wants tile"],
        ["Dictado", "bueno mira hay que quitar la tina poner una nueva cambiar el inodoro y el piso mide 5 por 8 y quiere cerámica"],
      ],
    ],
    job = $("#job");
  let seen = [],
    shown = 0,
    run = 0,
    typing = 0,
    touched = false;
  const usd = (c) => "$" + (c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
  let libP;
  const lib = () =>
    (libP ||= new Promise((ok, no) => {
      const e = document.createElement("script");
      e.src = "quote.js";
      e.onload = () => ok(draftQuote);
      e.onerror = () => {
        libP = null;
        no();
      };
      document.head.append(e);
    }));
  const quote = async () => {
    const me = ++run;
    let q = { lines: [], questions: [], total: 0 };
    try {
      if (job.value.trim()) q = await (await lib())(job.value, es);
    } catch {}
    if (me != run) return;
    const ul = $("#lines");
    ul.textContent = "";
    const names = [];
    let n = 0;
    const row = (name, kind) => {
      const li = document.createElement("li");
      li.className = kind;
      names.push(name);
      if (!seen.includes(name)) {
        li.classList.add("new");
        li.style.setProperty("--n", n++);
      }
      ul.append(li);
      return li;
    };
    /* what a line still needs, and how to say it */
    const NEEDS = {
      price: [
        ["No price yet", "Falta el precio"],
        ["Not in the price list", "No está en la lista de precios"],
      ],
      which: [["Which one?", "¿Cuál?"]],
      count: [
        ["How many?", "¿Cuántos?"],
        ["Write how many there are", "Escribe cuántos son"],
      ],
      hours: [
        ["How long?", "¿Cuánto tiempo?"],
        ["For example: 3 hours", "Por ejemplo: 3 horas"],
      ],
      size: [
        ["What size?", "¿De qué tamaño?"],
        ["For example: 12 x 14, 8 ft high", "Por ejemplo: 12 x 14, 8 pies de alto"],
      ],
    };
    for (const l of q.lines) {
      const li = row(l.name, ""),
        a = document.createElement("span"),
        b = document.createElement(l.need ? "em" : "span"),
        c = document.createElement("small"),
        [ask, how] = NEEDS[l.need] ?? [];
      a.textContent = l.name;
      b.textContent = l.need ? T(ask) : usd(l.amount);
      c.textContent = l.need
        ? (l.options ?? (l.need == "size" && q.height ? q.height : T(how)))
        : `${l.qty.toLocaleString("en-US")} ${l.unit} × ${usd(l.cents)}`.replace("  ", " ");
      li.append(a, b, c);
    }
    for (const ask of q.questions.slice(0, 2)) row(ask, "q").textContent = ask;
    if (!q.lines.length && !q.questions.length) {
      const li = document.createElement("li");
      li.className = "none";
      li.textContent =
        job.value.trim().length > 14 && !typing
          ? T([
              "I did not get that one. Try something like: install 3 interior doors.",
              "No entendí ese trabajo. Prueba algo como: instalar 3 puertas interiores.",
            ])
          : T(["The quote prints here while you write.", "Aquí sale la cotización mientras escribes."]);
      ul.append(li);
    }
    seen = names;
    const from = shown,
      t0 = performance.now(),
      go = (t) => {
        if (me != run) return;
        const k = calm ? 1 : Math.min(1, (t - t0) / 500);
        shown = Math.round(from + (q.total - from) * (1 - (1 - k) ** 3));
        $("#total").textContent = usd(k < 1 ? Math.round(shown / 100) * 100 : q.total);
        if (k < 1) requestAnimationFrame(go);
      };
    requestAnimationFrame(go);
  };
  const write = (s) => {
    clearInterval(typing);
    if (calm) {
      job.value = s;
      return quote();
    }
    let n = 0;
    job.value = "";
    typing = setInterval(() => {
      n += 2;
      job.value = s.slice(0, n);
      if (n >= s.length) {
        clearInterval(typing);
        typing = 0;
      }
      if (n % 12 == 0 || !typing) quote();
    }, 38);
  };
  let wait = 0;
  job.addEventListener("input", () => {
    touched = true;
    clearInterval(typing);
    typing = 0;
    clearTimeout(wait);
    wait = setTimeout(quote, 160);
  });
  job.addEventListener("pointerdown", () => {
    if (typing) {
      clearInterval(typing);
      typing = 0;
    }
    touched = true;
  });
  const chips = () => {
    $("#chips").textContent = "";
    J.forEach((j) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = T(j)[0];
      b.onclick = () => {
        touched = true;
        write(T(j)[1]);
      };
      $("#chips").append(b);
    });
    job.placeholder = T(["For example: install 3 interior doors", "Por ejemplo: instalar 3 puertas interiores"]);
  };
  chips();
  quote();
  new IntersectionObserver(
    (e, o) => {
      if (e[0].isIntersecting) {
        o.disconnect();
        lib().catch(() => {});
      }
    },
    { rootMargin: "1200px" },
  ).observe(job);
  new IntersectionObserver(
    (e, o) => {
      if (e[0].isIntersecting && !touched) {
        o.disconnect();
        write(T(J[0])[1]);
      }
    },
    { threshold: 0.5 },
  ).observe(job);
  /* the background follows the project */
  const TH = $$("[data-t]").filter((e) => e != document.documentElement);
  const GROUND = {
    hero: "#E4EBFB",
    ops: "#FFFFFF",
    crm: "#2440F0",
    quotes: "#0B5A44",
    ask: "#E6DFFF",
    team: "#FBCFDD",
    agents: "#0A0E2C",
    hire: "#B7C4FF",
  };
  /* the ball bursts and the new color opens from it */
  const paintTo = (t, first) => {
    const R = document.documentElement,
      c = GROUND[t];
    if (first || calm) {
      R.style.background = c;
      return;
    }
    let x = innerWidth / 2,
      y = innerHeight * 0.6;
    if (G) {
      const h = G.head.getBoundingClientRect();
      x = Math.max(0, Math.min(innerWidth, h.x + h.width / 2));
      y = Math.max(0, Math.min(innerHeight, h.y + h.height / 2));
      G.head.style.transition = "r .18s ease-out";
      G.head.style.r = G.sw * 1.75 + "px";
      setTimeout(() => {
        if (G) {
          G.head.style.transition = "r .7s cubic-bezier(.3,2.2,.5,1)";
          G.head.style.r = "";
        }
      }, 190);
    }
    const el = document.createElement("div");
    el.className = "ink";
    el.style.background = c;
    document.body.append(el);
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20,
      a = el.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], {
        duration: 820,
        easing: "cubic-bezier(.55,.05,.2,1)",
        fill: "both",
      });
    a.onfinish = () => {
      R.style.background = c;
      el.remove();
    };
    for (let i = 0; i < 12; i++) {
      const d = document.createElement("i"),
        g = (i / 12) * 6.283 + 0.2,
        l = 110 + (i % 3) * 75;
      d.className = "drop";
      d.style.background = i % 2 ? getComputedStyle(document.documentElement).getPropertyValue("--c") : c;
      document.body.append(d);
      d.animate(
        [
          { transform: `translate(${x}px,${y}px) scale(1.5)`, opacity: 1 },
          { transform: `translate(${x + Math.cos(g) * l}px,${y + Math.sin(g) * l}px) scale(.2)`, opacity: 0 },
        ],
        { duration: 760 + (i % 4) * 90, easing: "cubic-bezier(.1,.7,.3,1)", fill: "both" },
      ).onfinish = () => d.remove();
    }
  };
  const STEP = $$("#how li"),
    tint = () => {
      let t = "hero";
      for (const e of TH) if (e.getBoundingClientRect().top < innerHeight * 0.55) t = e.dataset.t;
      if (scrollY + innerHeight > document.documentElement.scrollHeight - 80) t = "hire";
      if (document.documentElement.dataset.t != t) {
        paintTo(t, !document.documentElement.dataset.t);
        document.documentElement.dataset.t = t;
        $("meta[name=theme-color]").content = GROUND[t];
      }
      for (const e of STEP) {
        const on = e.getBoundingClientRect().top < innerHeight * 0.62;
        if (on != e._on) {
          e._on = on;
          e.classList.toggle("on", on);
        }
      }
    };
  /* the line */
  const svg = $("#tube"),
    cta = $("#cta");
  /* Freelance sites do not allow contact details before a contract: a link that ends in "?work" hides them in this tab. */
  let clean = new URLSearchParams(location.search).has("work");
  try {
    if (clean) sessionStorage.setItem("no-contact", "1");
    else clean = sessionStorage.getItem("no-contact") === "1";
  } catch {}
  const hello = () => {
    if (!clean)
      cta.href =
        "https://wa.me/593983322890?text=" +
        encodeURIComponent(
          T([
            "Hi Johnny, I saw your portfolio. In my business, what takes too long is: ",
            "Hola Johnny, vi tu portafolio. En mi negocio, lo que me quita tiempo es: ",
          ]),
        );
  };
  hello();
  if (clean) {
    cta.removeAttribute("href");
    cta.innerHTML = '<span data-es="Escríbeme por donde me encontraste">Write to me where you found me</span>';
  }
  cta.insertAdjacentHTML(
    "beforeend",
    Array.from(
      { length: 14 },
      (_, i) =>
        `<s style="--x:${(Math.cos(i * 0.449) * (230 + (i % 3) * 70)) | 0}px;--y:${(Math.sin(i * 0.449) * (130 + (i % 4) * 40)) | 0}px"></s>`,
    ).join(""),
  );
  let G = null,
    pos = 0;
  const NS = "http://www.w3.org/2000/svg";
  const rounded = (p, r) => {
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length - 1; i++) {
      const [a, b, c] = [p[i - 1], p[i], p[i + 1]],
        la = Math.hypot(b[0] - a[0], b[1] - a[1]),
        lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
        q = Math.min(r, la / 2, lc / 2),
        u = [b[0] - ((b[0] - a[0]) / la) * q, b[1] - ((b[1] - a[1]) / la) * q],
        v = [b[0] + ((c[0] - b[0]) / lc) * q, b[1] + ((c[1] - b[1]) / lc) * q],
        s = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0 ? 1 : 0;
      d += `L${u}A${q} ${q} 0 0 ${s} ${v}`;
    }
    return d + `L${p.at(-1)}`;
  };
  const build = () => {
    const w = $("#wrap").getBoundingClientRect(),
      z = unit(),
      W = w.width,
      y = (e, k = 0.5) => {
        const r = $(e).getBoundingClientRect();
        return r.top - w.top + r.height * k;
      },
      sw = big ? 34 * z : 16,
      xl = big ? W * 0.075 : 17,
      xr = W - (big ? W * 0.075 : 17),
      R = big ? 120 * z : 44,
      h = cta.offsetHeight;
    const cb = (() => {
      let e = cta,
        x = 0,
        t = 0;
      while (e && e != $("#wrap")) {
        x += e.offsetLeft;
        t += e.offsetTop;
        e = e.offsetParent;
      }
      return [x, t + h / 2];
    })();
    const y0 = y("#flow"),
      y1 = y("#g1"),
      y2 = y("#g2"),
      y3 = y("#g3"),
      mid = W * 0.5;
    const D = [
      rounded(
        [
          [-w.left - 60, y0],
          [xr, y0],
          [xr, y1],
          [mid, y1],
        ],
        R,
      ),
      rounded(
        [
          [mid - sw * 1.7, y1],
          [xl, y1],
          [xl, y2],
          [mid - sw * 1.7, y2],
        ],
        R,
      ),
      rounded(
        [
          [mid, y2],
          [xr, y2],
          [xr, y3],
          [xl, y3],
          [xl, cb[1]],
          [cb[0] + 20, cb[1]],
        ],
        R,
      ),
    ];
    svg.innerHTML = `<path d="${D[0]}" stroke="var(--pale)" stroke-width="${sw}"/><path d="${D[2]}" stroke="var(--pale)" stroke-width="${sw}"/><path d="${D[0]}" stroke="var(--b)" stroke-width="${sw}"/><path d="${D[2]}" stroke="var(--b)" stroke-width="${sw}"/><path d="${D[1]}"/><g></g><path class="run" d="${D[0]}" stroke="var(--dot)" stroke-width="${sw * 0.42}" stroke-dasharray="0 ${sw * 0.8} 0 ${sw * 0.8} 0 ${sw * 9}"/><path class="run" d="${D[2]}" stroke="var(--dot)" stroke-width="${sw * 0.42}" stroke-dasharray="0 ${sw * 0.8} 0 ${sw * 0.8} 0 ${sw * 9}"/><circle r="${sw * 0.95}" fill="var(--c)" stroke="var(--g)" stroke-width="${sw * 0.2}"/>`;
    const p = svg.querySelectorAll("path"),
      A = p[2],
      B = p[4],
      Cc = p[3],
      la = A.getTotalLength(),
      lb = B.getTotalLength(),
      lc = Cc.getTotalLength();
    const g = svg.querySelector("g"),
      dots = [],
      st = sw * 1.65,
      N = Math.floor(lb / st);
    for (let i = 0; i <= N; i++) {
      const q = B.getPointAtLength((i * lb) / N),
        c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", q.x);
      c.setAttribute("cy", q.y);
      c.setAttribute("r", sw * 0.5);
      c.style.cssText = "transition:fill .25s,r .4s cubic-bezier(.3,2,.5,1);fill:var(--pale)";
      g.append(c);
      dots.push([la + (i * lb) / N, c]);
    }
    const tot = la + lb + lc,
      at = (l) => (l < la ? A.getPointAtLength(l) : l < la + lb ? B.getPointAtLength(l - la) : Cc.getPointAtLength(l - la - lb)),
      tab = [];
    for (let l = 0; l <= tot; l += 14) tab.push([l, at(l).y]);
    if (G3) G3.view = 1500 * z;
    G = {
      A,
      Cc,
      la,
      lb,
      lc,
      tot,
      at,
      tab,
      dots,
      sw,
      run: [p[5], p[6]],
      head: svg.querySelector("g~circle"),
      hero: xr + w.left + 60 - R * 0.6,
      W,
    };
    A.style.strokeDasharray = la + " " + la;
    Cc.style.strokeDasharray = lc + " " + lc;
    paint();
    measure();
  };
  const paint = () => {
    if (!G) return;
    const p = pos;
    G.A.style.strokeDashoffset = Math.max(0, G.la - p);
    G.A.style.opacity = p > 1 ? 1 : 0;
    const c = p - G.la - G.lb;
    G.Cc.style.strokeDashoffset = Math.max(0, G.lc - c);
    G.Cc.style.opacity = c > 0 ? 1 : 0;
    for (const [d, e] of G.dots) {
      const on = p >= d;
      if (e._ !== on) {
        e._ = on;
        e.style.fill = on ? "var(--b)" : "var(--pale)";
        e.style.r = on ? G.sw * 0.5 + "px" : G.sw * 0.36 + "px";
      }
    }
    const q = G.at(Math.min(G.tot, Math.max(0, p)));
    G.head.setAttribute("cx", q.x);
    G.head.setAttribute("cy", q.y);
    cta.classList.toggle("on", p > G.tot - 60);
  };
  const target = () => {
    const Y = scrollY + innerHeight * 0.6 - $("#wrap").offsetTop;
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 60) return G.tot;
    let l = 0,
      a = 0,
      b = G.tab.length - 1;
    while (a <= b) {
      const m = (a + b) >> 1;
      if (G.tab[m][1] <= Y) {
        l = G.tab[m][0];
        a = m + 1;
      } else b = m - 1;
    }
    return Math.max(G.hero, l);
  };
  let off = 0,
    last = 0;
  const loop = (t) => {
    pace(t - last);
    const dt = Math.min(50, t - last);
    last = t;
    if (G) {
      const g = target(),
        d = g - pos;
      if (Math.abs(d) > 0.5) {
        pos += calm ? d : d * (1 - Math.exp(-dt / 260));
        paint();
      }
      if (!calm) {
        off -= dt * 0.14;
        G.run.forEach((r) => (r.style.strokeDashoffset = off));
      }
    }
    tint();
    where();
    turn(t, dt);
    orbit(dt);
    waves(t, dt);
    for (const p of Object.values(P)) if (p.vis || calm) p.show();
    requestAnimationFrame(loop);
  };
  /* A tablet that turns goes from one layout to the other, and some parts are made for one of them. */
  slim.addEventListener("change", () => location.reload());
  new ResizeObserver(() => requestAnimationFrame(build)).observe($("#wrap"));
  document.fonts?.ready.then(build);
  requestAnimationFrame(loop);
  /* The menu. On a computer it stays, except inside the app of the crew. On a phone it comes back when you go up. */
  let lastY = 0,
    inside = false;
  const menu = $("nav");
  const hide = () => {
    const y = scrollY,
      far = Math.abs(y - lastY) > 6;
    menu.classList.toggle("solid", y > 60);
    if (big) menu.classList.toggle("off", inside);
    else if (far) menu.classList.toggle("off", y > lastY && y > 200);
    if (far) lastY = y;
  };
  const enter = (v) => {
    if (v == inside) return;
    inside = v;
    hide();
  };
  addEventListener("scroll", hide, { passive: true });
  menu.addEventListener("focusin", () => menu.classList.remove("off"));
  /* Its small line: the ball rests at the project on the screen, and goes to the next stop as you leave it. */
  const line = $("#stops"),
    stops = $$("#stops a");
  let sx = [],
    sy = [],
    was = "";
  const measure = () => {
    const l = line.getBoundingClientRect().left,
      e = 14 * unit(),
      top = (e) => e.getBoundingClientRect().top + scrollY;
    sx = [-e, ...stops.map((a) => a.getBoundingClientRect().left + a.offsetWidth / 2 - l), line.offsetWidth + e];
    sy = [0, ...stops.map((a) => top($(a.hash))), top($("#how"))];
  };
  const where = () => {
    if (!sx.length || !line.offsetWidth) return;
    const y = scrollY + innerHeight * 0.55;
    let i = 0;
    while (i < sy.length - 1 && y >= sy[i + 1]) i++;
    const way = i < stops.length + 1 ? sm(((y - sy[i]) / (sy[i + 1] - sy[i]) - 0.7) / 0.3) : 0,
      x = Math.round((sx[i] + (sx[i + 1] - sx[i] || 0) * way) * 2) / 2;
    if (was == `${i} ${x}`) return;
    was = `${i} ${x}`;
    line.style.setProperty("--at", x);
    stops.forEach((a, n) => {
      a.classList.toggle("past", x > sx[n + 1] - 4);
      n + 1 == i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    });
  };
  /* The pictures of the index are only for who can point at a row. */
  const faces = () => {
    if (matchMedia("(hover: hover) and (min-width: 75em)").matches)
      for (const i of $$("#map img")) i.src = `img/map/${i.dataset.map}${es ? "-es" : ""}.webp`;
  };
  new IntersectionObserver(
    (e, o) => {
      if (!e[0].isIntersecting) return;
      o.disconnect();
      faces();
    },
    { rootMargin: "600px" },
  ).observe($("#map"));
  /* language */
  const tx = $$("[data-es]");
  tx.forEach((e) => (e.dataset.en = e.textContent));
  const demos = () => {
    for (const [i, d] of [
      ["#opsdemo", "operations/"],
      ["#agdemo", "agents/"],
      ["#askdemo", "ask/"],
      ["#crdemo", "crew/"],
      ["#crm .link", "https://johnnyromo5454.github.io/AI-automation/"],
      ["#quotes .link", "https://johnnyromo5454.github.io/cotizador/"],
    ])
      $(i).href = d + (clean ? "?work" : "") + (es ? "#es" : "#en");
  };
  demos();
  const speak = (v) => {
    es = v;
    demos();
    document.documentElement.lang = es ? "es" : "en";
    document.title = es
      ? "Johnny Romo: apps y automatización con IA para empresas pequeñas"
      : "Johnny Romo: apps and AI automation for small companies";
    $("#lang").textContent = es ? "English" : "Español";
    $("#lang").dataset.short = es ? "EN" : "ES";
    sayStill();
    hello();
    tx.forEach((e) => (e.textContent = es ? e.dataset.es : e.dataset.en));
    if ($("#map img").src) faces();
    measure();
    head();
    picks();
    mods();
    media();
    mi = 0;
    Object.values(P).forEach((p) => {
      p.names();
    });
    chat();
    call();
    play(cur);
    $("#dt").textContent = T(DT);
    chips();
    if (job.value && !touched) write(T(J[0])[1]);
    else quote();
  };
  const still = $("#still"),
    sayStill = () =>
      (still.textContent = T(stopped ? ["Play the animations", "Volver a animar"] : ["Stop the animations", "Detener las animaciones"]));
  if (calm && !stopped) still.remove();
  sayStill();
  still.onclick = () => {
    kept("still", stopped ? null : "1");
    location.reload();
  };
  $("#lang").onclick = () => {
    speak(!es);
    kept("lang", es ? "es" : "en");
    const h = location.hash;
    if (/^#(es|en)$|-es$/.test(h))
      history.replaceState(null, "", location.pathname + location.search + (/^#(es|en)$/.test(h) ? "" : h.slice(0, -3)));
  };
  picks();
  play(0);
  /* a link can open one project, and in Spanish: #map, #crm, #quotes, #try, #ask, #team, #agents, #how, #hire, #es, or #crm-es */
  const go = () => {
    const m = location.hash.match(/^#(?:(map|crm|quotes|try|ask|team|agents|how|hire)(-es)?|(es|en))$/);
    if (!m) return;
    if ((m[2] || m[3] == "es") && !es) speak(true);
    if (m[3] == "en" && es) speak(false);
    if (m[1]) {
      const e = document.getElementById(m[1]);
      const jump = () => e.scrollIntoView({ behavior: "instant" });
      jump();
      document.fonts?.ready.then(jump);
    }
  };
  if (es) speak(true);
  go();
  addEventListener("hashchange", go);
}

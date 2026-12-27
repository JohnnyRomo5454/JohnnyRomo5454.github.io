// The page of IONI. Everything that it says is in the HTML: here it only comes alive.
const all = (what, from = document) => [...from.querySelectorAll(what)];
const one = (what, from = document) => from.querySelector(what);
const still = matchMedia("(prefers-reduced-motion: reduce)");
const small = matchMedia("(max-width: 699px)");
const pictures = new URL("3d/", document.currentScript.src);
const between = (low, value, high) => Math.min(high, Math.max(low, value));
const smooth = (part) => { const t = between(0, part, 1); return t * t * (3 - 2 * t); };
/** The same number each time for the same place, between 0 and 1. */
const chance = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function whenSeen(what, act, options) {
  const watch = new IntersectionObserver((seen) => seen.some((entry) => entry.isIntersecting) && (watch.disconnect(), act()), options);
  watch.observe(what);
}
function whileSeen(what, act, options) {
  new IntersectionObserver((seen) => act(seen.at(-1).isIntersecting), options).observe(what);
}
/** Puts each word in its own piece, so that they can come one by one. */
function words(text, inside = false) {
  const walk = document.createTreeWalker(text, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  let count = 0;
  for (const node of nodes)
    node.replaceWith(...node.data.split(/(\s+)/).filter(Boolean).map((part) => {
      if (/^\s+$/.test(part)) return part;
      const word = document.createElement("span");
      word.className = "word";
      word.style.setProperty("--n", String(count++));
      if (inside) word.append(Object.assign(document.createElement("span"), { textContent: part }));
      else word.textContent = part;
      return word;
    }));
  return count;
}

// ---- the first screen: a question goes in, and it comes out solved
function machine() {
  const stage = one(".machine"), button = one(".still"), pairs = [["phone", "date"], ["chat", "note"], ["page", "table"]];
  const of = (name, what) => all(`${what}[data-n="${name}"]`, stage);
  const again = (list) => list.forEach((path) => { path.classList.remove("go"); void path.getBoundingClientRect(); path.classList.add("go"); });
  const up = (name) => of(name, ".tile").forEach((tile) => tile.classList.add("up"));
  const say = (name) => of(name, ".tag").forEach((tag) => tag.classList.add("here"));
  const clear = () => all(".up, .here, .go", stage).forEach((piece) => piece.classList.remove("up", "here", "go"));
  let turn = 0, next = 0, isStopped = false, isSeen = false;
  async function run() {
    const mine = ++turn, wait = (time) => new Promise((done) => setTimeout(() => mine === turn && done(), time));
    stage.classList.add("live");
    for (;;) {
      const [from, to] = pairs[next % (small.matches ? 2 : 3)];
      clear();
      await wait(350);
      up(from); say(from);
      await wait(1250);
      again(of(from, ".spark"));
      await wait(800);
      up("heart"); up("bubble"); again(all(".ring", stage));
      await wait(620);
      again(of(to, ".spark"));
      await wait(800);
      up(to); say(to);
      await wait(3200);
      next += 1;
    }
  }
  function rest() {
    turn += 1;
    clear();
    const [from, to] = pairs[next % (small.matches ? 2 : 3)];
    for (const name of [from, to]) { up(name); say(name); }
    up("heart"); up("bubble");
  }
  button.hidden = false;
  button.addEventListener("click", () => {
    isStopped = !isStopped;
    button.classList.toggle("off", isStopped);
    stage.classList.toggle("calm", isStopped);
    button.setAttribute("aria-label", isStopped ? button.dataset.go : button.dataset.stop);
    if (isStopped) rest();
    else if (isSeen) run();
  });
  whileSeen(stage, (seen) => {
    isSeen = seen;
    if (seen && !isStopped) run();
    else turn += 1;
  }, { threshold: 0.1 });
}

// ---- the voice: bars of glass on a floor that reflects them
let glass;
const bars = () => (glass ??= ["bar.webp", "bar-lit.webp"].map((name) => Object.assign(new Image(), { src: new URL(name, pictures) })));
/** `plan(size, now)` says each bar: where it stands, how wide and how tall it is, and how lit. It says nothing when all is quiet. */
function voice(canvas, plan) {
  const pen = canvas.getContext("2d"), [rest, lit] = bars();
  let width = 0, height = 0, dots = 1, frame = 0;
  const bar = (image, x, base, wide, tall) => {
    const side = image.naturalWidth, half = side / 2, cap = wide / 2, body = Math.max(0, tall - wide), top = base - Math.max(tall, wide);
    pen.drawImage(image, 0, 0, side, half, x, top, wide, cap);
    pen.drawImage(image, 0, image.naturalHeight - half, side, half, x, base - cap, wide, cap);
    if (body > 0) pen.drawImage(image, 0, half, side, image.naturalHeight - side, x, top + cap - 0.4, wide, body + 0.8);
  };
  const draw = (now) => {
    if (width === 0 || !rest.complete || !lit.complete || rest.naturalWidth === 0) return;
    const list = plan({ width, height }, now);
    pen.setTransform(dots, 0, 0, dots, 0, 0);
    pen.clearRect(0, 0, width, height);
    const floor = Math.min(...list.map((each) => each.base));
    const both = ({ x, base, wide, tall, lit: light }, strength) => {
      pen.globalAlpha = strength;
      bar(rest, x - wide / 2, base, wide, tall);
      if (light < 0.02) return;
      pen.globalAlpha = strength * light;
      bar(lit, x - wide / 2, base, wide, tall);
    };
    for (const each of list) {
      // Upside down, from the foot of the bar.
      pen.setTransform(dots, 0, 0, -dots, 0, 2 * each.base * dots);
      both(each, 0.4);
    }
    pen.setTransform(dots, 0, 0, dots, 0, 0);
    const dark = pen.createLinearGradient(0, floor, 0, height);
    dark.addColorStop(0, "rgb(0 0 0 / 0.1)");
    dark.addColorStop(0.6, "rgb(0 0 0 / 0.8)");
    dark.addColorStop(1, "rgb(0 0 0 / 1)");
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "destination-out";
    pen.fillStyle = dark;
    pen.fillRect(0, floor, width, height - floor);
    pen.globalCompositeOperation = "source-over";
    for (const each of list) both(each, 1);
  };
  const size = () => {
    const box = canvas.getBoundingClientRect();
    dots = Math.min(devicePixelRatio, 2);
    [width, height] = [box.width, box.height];
    [canvas.width, canvas.height] = [Math.round(width * dots), Math.round(height * dots)];
    draw(performance.now());
  };
  new ResizeObserver(size).observe(canvas);
  for (const image of [rest, lit]) image.addEventListener("load", () => draw(performance.now()));
  const loop = (now) => { draw(now); frame = requestAnimationFrame(loop); };
  return {
    draw: () => draw(performance.now()),
    start: () => { cancelAnimationFrame(frame); if (!still.matches) frame = requestAnimationFrame(loop); },
    stop: () => cancelAnimationFrame(frame),
  };
}

// ---- the calls: each line is said, and what matters is noted
const tabs = all(".listen [role=tab]");
/** The three calls follow one another until somebody touches them. */
let alone = true;
let arrival = 0;
function film(call, ended) {
  const lines = all(".lines li", call), data = all("button.datum", call), play = one(".play", call), read = one(".read", call), label = one("span", play);
  const seconds = (text) => { const [m, s] = text.split(":").map(Number); return m * 60 + s; };
  const starts = lines.map((line) => seconds(one("span", line).textContent)), sizes = lines.map((line) => one("p", line).textContent.length);
  const length = starts.at(-1) + sizes.at(-1) / 14 + 1;
  const ends = starts.map((from, n) => Math.min(from + sizes[n] / 13 + 0.5, (starts[n + 1] ?? length) - 0.3));
  const counts = lines.map((line) => words(one("p", line))), paces = sizes.map((size) => Math.max(1500, 700 + size * 47));
  // When each detail is said: in which line, and how far into it.
  const said = new Map(data.map((datum) => {
    const mark = one(`mark[data-k="${datum.dataset.k}"]`, call), line = lines.indexOf(mark.closest("li"));
    return [datum, { mark, line, part: Number(one(".word", mark).style.getPropertyValue("--n")) / counts[line] }];
  }));
  const state = { line: 0, into: 0, isPlaying: false, isOver: false, at: 0 };
  let shape = [], last = 0, seen = false;

  const show = (line) => {
    state.line = line;
    lines.forEach((each, n) => each.classList.toggle("now", n === line));
    lines[line].style.setProperty("--pace", `${(paces[line] * 0.8) / counts[line]}ms`);
  };
  const point = (datum) => {
    call.classList.toggle("pointed", datum !== null);
    for (const each of data) each.setAttribute("aria-pressed", String(each === datum));
    for (const mark of all("mark", call)) mark.classList.toggle("on", datum !== null && mark.dataset.k === datum.dataset.k);
  };
  const name = () => (label.textContent = state.isPlaying ? play.dataset.pause : state.isOver ? play.dataset.again : play.dataset.resume);
  const pause = () => { state.isPlaying = false; call.classList.remove("playing"); name(); };
  const finish = () => {
    pause();
    state.isOver = true;
    state.at = length;
    for (const datum of all(".datum", call)) datum.classList.remove("wait");
    name();
  };
  const go = () => {
    if (state.isOver) { state.isOver = false; state.into = 0; show(0); for (const datum of all(".datum", call)) datum.classList.add("wait"); }
    point(null);
    call.classList.remove("reading");
    read.setAttribute("aria-pressed", "false");
    read.textContent = read.dataset.read;
    state.isPlaying = true;
    call.classList.add("playing");
    name();
    sound.start();
  };
  const step = (now) => {
    const passed = Math.min(80, now - last);
    last = now;
    if (!state.isPlaying || !seen) return;
    state.into += passed;
    const part = state.into / paces[state.line];
    state.at = starts[state.line] + (ends[state.line] - starts[state.line]) * Math.min(1, part);
    for (const [datum, { line, part: from }] of said) if (state.line > line || (state.line === line && part >= from * 0.8 + 0.12)) datum.classList.remove("wait");
    if (part < 1.12) return;
    state.into = 0;
    if (state.line < lines.length - 1) return show(state.line + 1);
    finish();
    ended();
  };
  const sound = voice(one(".voice", call), ({ width, height }, now) => {
    step(now);
    const count = Math.round(width / (width < 700 ? 10 : 18)), room = width / count, base = height * 0.66;
    if (shape.length !== count) shape = Array.from({ length: count }, (_, n) => {
      const time = ((n + 0.5) / count) * length, line = starts.findIndex((from, k) => time >= from && time <= ends[k]);
      if (line < 0) return 0.05 + chance(n) * 0.03;
      const inside = (time - starts[line]) / (ends[line] - starts[line]);
      return (lines[line].classList.contains("it") ? 0.72 : 1) * (0.24 + 0.76 * chance(n * 3.3) * (0.65 + 0.35 * Math.sin(inside * 19 + line))) * Math.min(1, 0.35 + 5 * Math.min(inside, 1 - inside));
    });
    return shape.map((tall, n) => {
      const time = ((n + 0.5) / count) * length, near = state.isPlaying ? Math.exp(-(((time - state.at) / 2.4) ** 2)) : 0;
      const jump = 1 + near * (0.55 * Math.sin(now / 74 + n * 2.1) + 0.35 * Math.sin(now / 41 + n * 5.3));
      return { x: (n + 0.5) * room, base, wide: room * 0.64, tall: base * 0.94 * between(0.03, tall * jump, 1), lit: smooth((state.at - time) / 0.7 + 0.5) };
    });
  });

  for (const datum of data) datum.addEventListener("click", () => {
    const isSame = datum.getAttribute("aria-pressed") === "true", { mark, line, part } = said.get(datum);
    pause();
    for (const each of all(".datum", call)) each.classList.remove("wait");
    point(isSame ? null : datum);
    if (isSame) return;
    show(line);
    state.isOver = false;
    state.into = part * paces[line];
    state.at = starts[line] + (ends[line] - starts[line]) * part;
    name();
    sound.draw();
    const where = call.classList.contains("reading") ? mark : one(".lines", call);
    const bring = (behavior) => {
      const box = where.getBoundingClientRect();
      if (box.top < 100 || box.bottom > innerHeight) scrollTo({ top: scrollY + box.top - 150, behavior });
    };
    bring(still.matches ? "instant" : "smooth");
    // Something else can stop that movement: if it did not arrive, it goes there directly.
    clearTimeout(arrival);
    arrival = setTimeout(() => datum.getAttribute("aria-pressed") === "true" && bring("instant"), 1100);
  });
  play.addEventListener("click", () => (state.isPlaying ? pause() : go()));
  read.addEventListener("click", () => {
    const isReading = call.classList.toggle("reading");
    if (isReading) { finish(); sound.draw(); }
    read.setAttribute("aria-pressed", String(isReading));
    read.textContent = isReading ? read.dataset.back : read.dataset.read;
  });
  show(0);
  call.classList.add(still.matches ? "reading" : "film");
  if (still.matches) { finish(); one(".buttons", call).hidden = true; }
  whileSeen(one(".sound", call), (isSeen) => { seen = isSeen; if (isSeen && !call.hidden) sound.start(); else sound.stop(); });
  return { begin: () => { state.isOver = true; go(); }, end: () => { finish(); point(null); sound.stop(); sound.draw(); }, isIdle: () => !state.isPlaying };
}
const calls = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
let soon = 0;
const films = calls.map((call, index) => film(call, () => {
  if (alone && index + 1 < calls.length) soon = setTimeout(() => alone && open(index + 1), 3600);
}));
function open(index) {
  clearTimeout(soon);
  tabs.forEach((tab, at) => {
    tab.setAttribute("aria-selected", String(at === index));
    tab.tabIndex = at === index ? 0 : -1;
    films[at].end();
    calls[at].hidden = at !== index;
  });
  if (!still.matches) films[index].begin();
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => open(index));
  tab.addEventListener("keydown", ({ key }) => {
    const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[key];
    if (to === undefined) return;
    const chosen = (to + tabs.length) % tabs.length;
    open(chosen);
    tabs[chosen].focus();
  });
});
for (const touch of ["pointerdown", "keydown"]) one(".calls").addEventListener(touch, () => (alone = false));
for (const tab of tabs) tab.addEventListener("pointerdown", () => (alone = false));
if (!still.matches) whenSeen(one(".lines", calls[0]), () => !calls[0].hidden && films[0].isIdle() && films[0].begin(), { threshold: 0.6 });

// ---- the telephone: it turns and changes of side with the page
function telephone() {
  const reel = one(".reel"), phone = one(".phone", reel), screen = one(".glass", reel), chapters = all(".chapter", reel), front = one(".body", phone);
  const yaws = Array.from({ length: 33 }, (_, n) => n * 2 - 32);
  let frames = null, yaw = 0, side = 1, shown = null, frame = 0;
  const canvas = Object.assign(document.createElement("canvas"), { className: "body", width: 461, height: 900 }), pen = canvas.getContext("2d");
  const load = async () => {
    const list = yaws.map((each) => Object.assign(new Image(), { src: new URL(`phone/${String(each + 100).padStart(3, "0")}.webp`, pictures) }));
    await Promise.all(list.map((image) => image.decode()));
    [canvas.width, canvas.height] = [list[0].naturalWidth, list[0].naturalHeight];
    frames = list;
    turn(yaw);
    front.replaceWith(canvas);
  };
  const turn = (to) => {
    const at = frames ? between(0, Math.round((to + 32) / 2), 32) : 16;
    if (shown === at && canvas.isConnected) return;
    shown = at;
    phone.style.setProperty("--yaw", `${yaws[at]}deg`);
    if (!frames) return;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(frames[at], 0, 0);
  };
  const sideOf = (chapter) => (between(0, chapter, chapters.length - 1) % 2 === 0 ? 1 : -1);
  const place = () => {
    const box = reel.getBoundingClientRect(), way = (innerHeight / 2 - box.top) / (box.height / chapters.length), edge = Math.round(way);
    const part = smooth((way - edge + 0.3) / 0.6);
    return { at: between(0, Math.floor(way), chapters.length - 1), side: sideOf(edge - 1) + (sideOf(edge) - sideOf(edge - 1)) * part };
  };
  const loop = (force) => {
    const to = place(), ease = force === true || still.matches ? 1 : 0.16;
    side += (to.side - side) * ease;
    yaw += (to.side * (innerWidth < 820 ? -13 : -22) - yaw) * ease;
    if (screen.dataset.at !== String(to.at)) screen.dataset.at = String(to.at);
    phone.style.setProperty("--side", side.toFixed(4));
    turn(yaw);
  };
  loop(true);
  const run = () => { loop(); frame = requestAnimationFrame(run); };
  whileSeen(reel, (seen) => { cancelAnimationFrame(frame); if (seen) run(); });
  whenSeen(reel, () => load().catch(() => {}), { rootMargin: "1200px" });
}

// ---- one is chosen, and it is the only one in sight
function chooser(buttons, lap) {
  const panels = buttons.map((button) => document.getElementById(button.getAttribute("aria-controls")));
  const choose = (at) => {
    buttons.forEach((button, n) => button.setAttribute("aria-expanded", String(n === at)));
    panels.forEach((panel, n) => (panel.hidden = n !== at));
  };
  let turn = 0;
  buttons.forEach((button, at) => button.addEventListener("click", () => { clearInterval(turn); choose(at); }));
  // One lap by itself, and then the visitor chooses.
  if (!lap || still.matches) return;
  whenSeen(panels[0], () => {
    let at = 0;
    turn = setInterval(() => { at += 1; choose(at % buttons.length); if (at === buttons.length) clearInterval(turn); }, 3800);
  }, { threshold: 0.6 });
}

// ---- what a month would cost, with the minutes that the visitor chooses
function meter() {
  const input = one("#minutes"), strip = one(".strip"), low = Number(input.min), high = Number(input.max);
  const part = () => (input.valueAsNumber - low) / (high - low);
  let at = part(), kick = 0, frame = 0;
  const sound = voice(one(".voice", strip), ({ width, height }, now) => {
    const pad = Number.parseFloat(getComputedStyle(input).left) || 20, count = Math.round((width - 2 * pad) / (width < 700 ? 10 : 19)), room = (width - 2 * pad) / count, base = height * 0.74;
    at += (part() - at) * 0.3;
    kick *= 0.94;
    return Array.from({ length: count }, (_, n) => {
      const place = (n + 0.5) / count, near = Math.exp(-(((place - at) / 0.06) ** 2));
      const tall = 0.2 + 0.5 * chance(n * 1.7) * (0.6 + 0.4 * Math.sin(n / 5)) + near * (0.16 + kick * 0.4 * Math.abs(Math.sin(now / 80 + n)));
      return { x: pad + (n + 0.5) * room, base, wide: room * 0.6, tall: base * between(0.08, tall, 0.96), lit: smooth((at - place) * count + 0.5) };
    });
  });
  const run = () => { sound.draw(); if (kick > 0.01 || Math.abs(part() - at) > 0.001) frame = requestAnimationFrame(run); };
  const update = () => {
    const minutes = input.valueAsNumber, usage = Math.round(minutes * 0.12 + 2);
    one(".question b").textContent = String(minutes);
    input.setAttribute("aria-valuetext", `${minutes} ${input.dataset.unit}`);
    strip.style.setProperty("--at", String(part()));
    one(".usage").textContent = `$${usage}`;
    one(".total dd").textContent = `US$${50 + usage}`;
    kick = still.matches ? 0 : 1;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(run);
  };
  input.addEventListener("input", update);
  strip.style.setProperty("--at", String(part()));
}

// ---- the last screen: the voice, in front of who reads
function lastWord() {
  const section = one(".close");
  const sound = voice(one(".voice", section), ({ width, height }, now) => {
    const focal = Math.max(width * 0.8, height * 0.74), horizon = height * 0.745, list = [], eye = 0.62;
    for (let n = -46; n <= 46; n++) {
      const across = n * 0.19, away = 9.7 - 0.2 * across * across, u = n / 46;
      if (away < 3) continue;
      const x = width / 2 + (focal * across) / away;
      if (x < -60 || x > width + 60) continue;
      const time = now / 1000, talk = 0.5 + 0.5 * Math.sin(time * 1.3) * Math.sin(time * 0.77 + 1);
      const wave = Math.exp(-((u / 0.13) ** 2)) + 0.62 * Math.exp(-(((Math.abs(u) - 0.34) / 0.09) ** 2)) + 0.46 * Math.exp(-(((Math.abs(u) - 0.6) / 0.1) ** 2));
      const tall = 0.2 + wave * (0.5 + 0.5 * chance(n + 90)) * (0.72 + 0.28 * talk + 0.3 * Math.sin(time * 5.1 + n * 1.9) * (0.4 + talk * 0.6)) * 1.32;
      list.push({ x, base: horizon + (focal * eye) / away, wide: (focal * 0.15) / away, tall: (focal * Math.max(0.16, tall)) / away, lit: Math.exp(-((u / 0.1) ** 4)) });
    }
    return list;
  });
  whileSeen(section, (seen) => (seen ? sound.start() : sound.stop()));
}

// ---- the big words, the bar of the top, the line of what it works with, and the button of the telephone
function around() {
  if (!still.matches) for (const title of all("h2:not(.hidden)")) {
    if (title.closest(".works")) continue;
    words(title, true);
    title.classList.add("rise", "unseen");
    whenSeen(title, () => title.classList.remove("unseen"), { threshold: 0.3 });
  }
  const bar = one("header"), line = one(".works ul"), handy = one(".handy"), first = one(".pitch"), last = one(".close");
  const follow = () => {
    bar.classList.toggle("free", scrollY < 24);
    const top = first.getBoundingClientRect(), end = last.getBoundingClientRect();
    handy.classList.toggle("seen", top.bottom < 80 && end.top > innerHeight - 40);
    if (still.matches) return;
    const box = line.parentElement.getBoundingClientRect(), part = between(0, (innerHeight - box.top) / (innerHeight + box.height), 1);
    line.style.transform = `translateX(${(-part * Math.max(0, line.scrollWidth - innerWidth)).toFixed(1)}px)`;
  };
  let waiting = false;
  const soonFollow = () => { if (waiting) return; waiting = true; requestAnimationFrame(() => { waiting = false; follow(); }); };
  addEventListener("scroll", soonFollow, { passive: true });
  addEventListener("resize", soonFollow);
  follow();
  const menu = one(".menu");
  menu.addEventListener("click", ({ target }) => target.closest("a") && (menu.open = false));
  menu.addEventListener("keydown", ({ key }) => key === "Escape" && ((menu.open = false), menu.firstElementChild.focus()));
}

if (!still.matches) machine();
telephone();
chooser(all(".sentence button"), true);
chooser(all(".asks button"), false);
meter();
lastWord();
around();

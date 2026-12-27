// The page of IONI. Everything that it says is in the HTML: here it only comes alive.
const all = (what, from = document) => [...from.querySelectorAll(what)];
const one = (what, from = document) => from.querySelector(what);
const still = matchMedia("(prefers-reduced-motion: reduce)");
const small = matchMedia("(max-width: 699px)");
const upright = matchMedia("(max-width: 1023px) and (orientation: portrait)");
const pictures = new URL("3d/", document.currentScript.src);
const between = (low, value, high) => Math.min(high, Math.max(low, value));
const smooth = (part) => { const t = between(0, part, 1); return t * t * (3 - 2 * t); };

function whenSeen(what, act, options) {
  const watch = new IntersectionObserver((seen) => seen.some((entry) => entry.isIntersecting) && (watch.disconnect(), act()), options);
  watch.observe(what);
}
function whileSeen(what, act, options) {
  new IntersectionObserver((seen) => act(seen.at(-1).isIntersecting), options).observe(what);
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

// ---- the calls: each thing that arrives shows where it was said
function talks() {
  const tabs = all(".listen [role=tab]"), calls = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls"))), frame = one(".calls");
  const point = (call, datum) => {
    for (const each of all("button.datum", call)) each.setAttribute("aria-pressed", String(each === datum));
    for (const mark of all("mark", call)) mark.classList.toggle("on", datum !== null && mark.dataset.k === datum.dataset.k);
  };
  const open = (index) => tabs.forEach((tab, at) => {
    tab.setAttribute("aria-selected", String(at === index));
    tab.tabIndex = at === index ? 0 : -1;
    calls[at].hidden = at !== index;
    point(calls[at], null);
  });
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
  let arrival = 0;
  for (const call of calls) for (const datum of all("button.datum", call)) datum.addEventListener("click", () => {
    const isSame = datum.getAttribute("aria-pressed") === "true";
    point(call, isSame ? null : datum);
    if (isSame) return;
    const mark = one("mark.on", call);
    const bring = (behavior) => {
      const box = mark.getBoundingClientRect();
      if (box.top < 90 || box.bottom > innerHeight) scrollTo({ top: scrollY + box.top - 170, behavior });
    };
    bring(still.matches ? "instant" : "smooth");
    // Something else can stop that movement: if it did not arrive, it goes there directly.
    clearTimeout(arrival);
    arrival = setTimeout(() => datum.getAttribute("aria-pressed") === "true" && bring("instant"), 1100);
  });
  if (still.matches) return;
  frame.classList.add("unseen");
  whenSeen(frame, () => frame.classList.remove("unseen"), { threshold: 0.12 });
}

// ---- the telephone: it turns and changes of side with the page, and what it does comes out of it
function telephone() {
  const pocket = one(".pocket"), reel = one(".reel"), field = one(".field", reel), phone = one(".phone", reel), screen = one(".glass", reel), front = one(".body", phone);
  const chapters = all(".chapter", reel), flying = all(".flying", reel), threads = one(".threads", reel), waves = one(".waves", reel), dock = one(".dock", reel), parts = all("button:not(.hold)", dock), hold = one(".hold", dock);
  const STAY = 8000, CROSSING = 1700;
  const yaws = Array.from({ length: 33 }, (_, n) => n * 2 - 32);
  pocket.classList.add("turns");
  dock.hidden = false;
  const lines = flying.map(() => {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    for (let n = 0; n < 2; n++) group.append(document.createElementNS("http://www.w3.org/2000/svg", "path"));
    group.lastChild.setAttribute("pathLength", "100");
    threads.append(group);
    return group;
  });
  let frames = null, yaw = 0, side = 1, shown = null, frame = 0, waiting = 0, current = 0, isAlone = true, isSeen = false, spread = flying.map(() => 0), size = { width: 0, height: 0, c: 0, away: 0, y: 0, isSmall: false };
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
  const measure = () => {
    const isSmall = upright.matches, width = field.clientWidth, height = field.clientHeight, c = phone.offsetHeight / 16.8;
    size = { isSmall, width, height, c, away: isSmall ? 0 : Math.min(width * 0.22, 330), y: phone.offsetTop + phone.offsetHeight / 2 };
  };
  const sideOf = (chapter) => (chapter % 2 === 0 ? 1 : -1);
  const say = (at) => chapters.forEach((chapter, n) => chapter.classList.toggle("now", n === at));
  const show = (at) => {
    screen.dataset.at = String(at);
    parts.forEach((button, n) => (n === at ? button.setAttribute("aria-current", "true") : button.removeAttribute("aria-current")));
  };
  const draw = () => {
    const x = side * size.away;
    field.style.setProperty("--at", `${x.toFixed(1)}px`);
    field.style.setProperty("--side", side.toFixed(3));
    turn(yaw);
    flying.forEach((piece, n) => {
      const chapter = Number(piece.dataset.c), open = spread[n], group = lines[n];
      piece.style.opacity = open.toFixed(3);
      group.style.opacity = open.toFixed(3);
      if (open < 0.004) return;
      const wish = Number(piece.dataset.x) * size.c * sideOf(chapter), room = size.width / 2 - size.away - (size.isSmall ? 50 : 72), across = between(-room, wish, room), down = Number(piece.dataset.y) * size.c;
      // It leaves the telephone in an arc, and not in a straight line.
      const px = across * open, py = down * open - Math.sin(open * Math.PI) * 1.6 * size.c;
      piece.style.transform = `translate(${(x + px).toFixed(1)}px, ${py.toFixed(1)}px) scale(${(0.3 + 0.7 * open).toFixed(3)})`;
      const ox = size.width / 2 + x, oy = size.y, tx = ox + px, ty = oy + py - 14;
      const way = `M${ox.toFixed(1)} ${(oy + py * 0.25).toFixed(1)}C${(ox + px * 0.7).toFixed(1)} ${(oy + py * 0.25).toFixed(1)} ${(ox + px * 0.5).toFixed(1)} ${ty.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      for (const path of group.children) path.setAttribute("d", way);
    });
  };
  const angle = (chapter) => sideOf(chapter) * (size.isSmall ? -13 : -22);
  const rest = () => {
    [side, yaw] = [sideOf(current), angle(current)];
    spread = flying.map((piece) => (Number(piece.dataset.c) === current ? 1 : 0));
    show(current);
    say(current);
    draw();
  };
  /** From one part to another, without haste: what was out goes in, the telephone crosses, and the new comes out. */
  const go = (to) => {
    if (to === current) return;
    clearTimeout(waiting);
    cancelAnimationFrame(frame);
    current = to;
    show(to);
    if (still.matches) return rest();
    say(-1);
    const from = { side, yaw, spread: [...spread] }, start = performance.now();
    let isSaid = false;
    waves.classList.remove("go");
    const step = (now) => {
      const part = (now - start) / CROSSING, across = smooth((part - 0.12) / 0.66);
      side = from.side + (sideOf(to) - from.side) * across;
      yaw = from.yaw + (angle(to) - from.yaw) * across;
      spread = flying.map((piece, n) => {
        const isNew = Number(piece.dataset.c) === to;
        return isNew ? from.spread[n] + (1 - from.spread[n]) * smooth((part - 0.46) / 0.54) : from.spread[n] * (1 - smooth(part / 0.42));
      });
      if (!isSaid && part > 0.62) { isSaid = true; say(to); waves.classList.add("go"); }
      draw();
      if (part < 1) frame = requestAnimationFrame(step);
      else wait();
    };
    frame = requestAnimationFrame(step);
  };
  /** It stays long enough to be read twice, and only moves on while somebody can see it. */
  const wait = () => {
    clearTimeout(waiting);
    const isRunning = isAlone && isSeen && !still.matches;
    dock.classList.remove("running");
    void dock.offsetWidth;
    dock.classList.toggle("running", isRunning);
    if (isRunning) waiting = setTimeout(() => go((current + 1) % chapters.length), STAY);
  };
  const choose = (to) => { isAlone = false; name(); wait(); go((to + chapters.length) % chapters.length); };
  const name = () => hold.setAttribute("aria-label", isAlone ? hold.dataset.stop : hold.dataset.go);
  dock.style.setProperty("--stay", `${STAY}ms`);
  hold.hidden = still.matches;
  hold.addEventListener("click", () => { isAlone = !isAlone; name(); wait(); });
  parts.forEach((button, n) => button.addEventListener("click", () => choose(n)));
  // With the finger, to one side or to the other.
  let touch = null;
  reel.addEventListener("touchstart", ({ touches }) => (touch = touches.length === 1 ? [touches[0].clientX, touches[0].clientY] : null), { passive: true });
  reel.addEventListener("touchend", ({ changedTouches: [end] }) => {
    if (!touch) return;
    const [x, y] = [end.clientX - touch[0], end.clientY - touch[1]];
    touch = null;
    if (Math.abs(x) > 48 && Math.abs(x) > 1.6 * Math.abs(y)) choose(current + (x < 0 ? 1 : -1));
  });
  measure();
  rest();
  new ResizeObserver(() => { measure(); cancelAnimationFrame(frame); rest(); wait(); }).observe(field);
  whileSeen(reel, (seen) => { isSeen = seen; wait(); }, { threshold: 0.45 });
  whenSeen(reel, () => load().catch(() => {}), { rootMargin: "1200px" });
}

// ---- one is chosen, and it is the only one in sight
function chooser(buttons) {
  const panels = buttons.map((button) => document.getElementById(button.getAttribute("aria-controls")));
  buttons.forEach((button, at) => button.addEventListener("click", () => {
    buttons.forEach((each, n) => each.setAttribute("aria-expanded", String(n === at)));
    panels.forEach((panel, n) => (panel.hidden = n !== at));
  }));
}

// ---- what a month would cost, with the minutes that the visitor chooses
function meter() {
  const input = one("#minutes"), low = Number(input.min), high = Number(input.max);
  const update = () => {
    const minutes = input.valueAsNumber, usage = Math.round(minutes * 0.12 + 2);
    one(".question b").textContent = String(minutes);
    input.setAttribute("aria-valuetext", `${minutes} ${input.dataset.unit}`);
    input.style.setProperty("--at", `${(100 * (minutes - low)) / (high - low)}%`);
    one(".usage").textContent = `$${usage}`;
    one(".total dd").textContent = `US$${50 + usage}`;
  };
  input.addEventListener("input", update);
  update();
}

// ---- the bar of the top, and the button of the telephone
function around() {
  const bar = one("header"), handy = one(".handy"), first = one(".pitch"), reel = one(".reel"), last = one(".close");
  const follow = () => {
    bar.classList.toggle("free", scrollY < 24);
    const top = first.getBoundingClientRect(), stage = reel.getBoundingClientRect(), end = last.getBoundingClientRect();
    handy.classList.toggle("seen", top.bottom < 80 && end.top > innerHeight - 40 && !(stage.top < innerHeight * 0.4 && stage.bottom > innerHeight * 0.7));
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

// ---- the door: it opens when the first pictures are here, and never later than it should
function door() {
  const root = document.documentElement;
  if (!root.classList.contains("opening")) return Promise.resolve();
  const line = one(".door b"), start = performance.now(), wait = (time) => new Promise((done) => setTimeout(done, time));
  const first = [...all(".machine img").map((image) => (image.complete ? Promise.resolve() : new Promise((done) => ["load", "error"].forEach((end) => image.addEventListener(end, done, { once: true }))))), document.fonts.ready];
  let here = 0;
  const move = () => line.style.setProperty("--part", String(Math.max(0.04, Math.min(here / first.length, (performance.now() - start) / 1700))));
  first.forEach((each) => each.then(() => { here += 1; move(); }));
  const beat = setInterval(move, 120);
  return Promise.race([Promise.all([...first, wait(2100)]), wait(4500)]).then(async () => {
    clearInterval(beat);
    line.style.setProperty("--part", "1");
    await wait(320);
    root.classList.add("open");
    setTimeout(() => { root.classList.remove("opening", "open"); one(".door").remove(); }, 800);
  });
}

door().then(() => !still.matches && machine());
talks();
telephone();
chooser(all(".types button"));
chooser(all(".asks button"));
meter();
around();

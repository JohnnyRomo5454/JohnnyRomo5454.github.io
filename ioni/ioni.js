// The calls of the example: they are played, and each detail shows where it was said.
const tabs = [...document.querySelectorAll(".stage [role=tab]")];
const calls = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
const still = matchMedia("(prefers-reduced-motion: reduce)");
let speaking = 0;
let next = 0;
let arrival = 0;
// The three calls follow one another until somebody touches them.
let alone = true;

function point(call, key) {
  for (const datum of call.querySelectorAll("button.datum")) datum.setAttribute("aria-pressed", String(datum.dataset.k === key));
  return [...call.querySelectorAll("mark")].filter((mark) => mark.classList.toggle("on", mark.dataset.k === key))[0];
}

const inSight = (one) => {
  const { top, bottom } = one.getBoundingClientRect();
  return bottom > 120 && top < innerHeight - 120;
};

function count(sum) {
  const end = Number((sum.dataset.end ??= sum.textContent));
  const from = performance.now();
  const step = (now) => {
    const done = Math.min(1, Math.max(0, now - from) / 900);
    sum.textContent = String(Math.round(end * (1 - (1 - done) ** 3)));
    if (done < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Everything that was said and noted is in sight. */
function finish(call) {
  clearTimeout(next);
  call.classList.remove("playing");
  speaking = 0;
  for (const one of call.querySelectorAll(".soon, .wait")) one.classList.remove("soon", "wait");
  const button = call.querySelector(".play");
  button.textContent = button.dataset.again;
}

function play(call) {
  finish(call);
  point(call, "");
  const talk = call.querySelector(".talk");
  const lines = [...talk.children];
  const button = call.querySelector(".play");
  button.textContent = button.dataset.full;
  call.classList.add("playing");
  for (const line of lines) line.classList.add("soon");
  for (const datum of call.querySelectorAll(".datum")) datum.classList.add("wait");
  const say = (at) => {
    if (at === lines.length) {
      finish(call);
      const after = calls.indexOf(call) + 1;
      if (alone && after < calls.length) next = setTimeout(() => alone && inSight(call) && open(after), 5000);
      return;
    }
    speaking = lines[at].classList.contains("it") ? 1 : 0.7;
    lines[at].classList.remove("soon");
    talk.scrollTo({ top: talk.scrollHeight, behavior: "smooth" });
    for (const mark of lines[at].querySelectorAll("mark")) call.querySelector(`.datum[data-k="${mark.dataset.k}"]`)?.classList.remove("wait");
    next = setTimeout(say, 900 + lines[at].querySelector("p").textContent.length * 14, at + 1);
  };
  say(0);
}

function open(index) {
  tabs.forEach((tab, at) => {
    tab.setAttribute("aria-selected", String(at === index));
    tab.tabIndex = at === index ? 0 : -1;
    finish(calls[at]);
    calls[at].hidden = at !== index;
    point(calls[at], "");
  });
  if (still.matches) calls[index].querySelector(".talk").scrollTop = 0;
  else play(calls[index]);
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

for (const call of calls) {
  call.querySelector(".play").addEventListener("click", () => (call.classList.contains("playing") ? finish(call) : play(call)));
  for (const datum of call.querySelectorAll("button.datum"))
    datum.addEventListener("click", () => {
      finish(call);
      const said = point(call, datum.getAttribute("aria-pressed") === "true" ? "" : datum.dataset.k);
      if (said === undefined) return;
      const talk = call.querySelector(".talk");
      const reach = (behavior) => {
        const box = talk.getBoundingClientRect(), line = said.getBoundingClientRect();
        // To a place, and not by a distance: Firefox adds the distance to a movement that has not finished.
        talk.scrollTo({ top: talk.scrollTop + line.top - box.top - box.height / 2, behavior });
        // On a phone the conversation is above: it comes into sight by itself.
        if (box.top < 90 || box.bottom > innerHeight) scrollTo({ top: scrollY + box.top - 100, behavior });
      };
      reach(still.matches ? "instant" : "smooth");
      // Two movements at once can stop each other: if it did not arrive, it goes there directly.
      clearTimeout(arrival);
      arrival = setTimeout(() => {
        const box = talk.getBoundingClientRect(), line = said.getBoundingClientRect();
        if (said.classList.contains("on") && (line.top < box.top || line.bottom > box.bottom || line.top < 0 || line.bottom > innerHeight)) reach("instant");
      }, 1200);
    });
}

const stage = document.querySelector(".stage");
for (const touch of ["pointerdown", "keydown"]) stage.addEventListener(touch, () => (alone = false));

// What moves waits until it is in sight.
const whenSeen = (one, act, options) => {
  const watch = new IntersectionObserver((seen) => seen.some((entry) => entry.isIntersecting) && (watch.disconnect(), act()), options);
  watch.observe(one);
};
if (!still.matches) {
  whenSeen(calls[0].querySelector(".talk"), () => !calls[0].hidden && play(calls[0]), { threshold: 0.4 });
  for (const card of document.querySelectorAll(".card")) {
    card.classList.add("unseen");
    const show = () => {
      card.classList.remove("unseen");
      for (const sum of card.querySelectorAll(".sums b")) count(sum);
    };
    whenSeen(card, show, { threshold: 0.45 });
  }
  for (const card of document.querySelectorAll(".card"))
    card.addEventListener("pointermove", ({ clientX, clientY }) => {
      const { left, top } = card.getBoundingClientRect();
      card.style.setProperty("--x", `${clientX - left}px`);
      card.style.setProperty("--y", `${clientY - top}px`);
    });
}

// On a phone the button to write stays at hand between the first screen and the last.
const handy = document.querySelector(".handy");
const ends = new Map([[document.querySelector(".pitch"), true], [document.querySelector(".close"), false]]);
const watch = new IntersectionObserver((seen) => {
  for (const { target, isIntersecting } of seen) ends.set(target, isIntersecting);
  handy.classList.toggle("seen", ![...ends.values()].includes(true));
});
for (const end of ends.keys()) watch.observe(end);

const menu = document.querySelector(".menu");
menu.addEventListener("click", ({ target }) => target.closest("a") && (menu.open = false));
menu.addEventListener("keydown", ({ key }) => key === "Escape" && ((menu.open = false), menu.firstElementChild.focus()));

// The companies: one lap by itself, and then the visitor chooses.
const kinds = [...document.querySelectorAll(".kinds button")];
let lap = 0;
const choose = (chosen) => kinds.forEach((kind) => kind.setAttribute("aria-expanded", String(kind === chosen)));
for (const kind of kinds)
  kind.addEventListener("click", () => {
    clearInterval(lap);
    choose(kind);
  });
if (!still.matches)
  whenSeen(document.querySelector(".kinds"), () => {
    let at = 0;
    lap = setInterval(() => {
      at += 1;
      choose(kinds[at % kinds.length]);
      if (at === kinds.length) clearInterval(lap);
    }, 3200);
  }, { threshold: 0.5 });

/** Lines that move like a voice: wide while somebody speaks, almost flat in the silence. */
function voice(canvas, { color, lines, middle, strength, energy }) {
  const pen = canvas.getContext("2d");
  let width = 0, height = 0, time = 4, now = 0.25, frame = 0, last = 0;
  const draw = () => {
    pen.clearRect(0, 0, width, height);
    pen.lineWidth = 1;
    for (let line = 0; line < lines; line++) {
      const part = line / (lines - 1);
      pen.strokeStyle = `rgb(${color} / ${(strength * (0.25 + 0.75 * Math.sin(part * Math.PI))).toFixed(3)})`;
      pen.beginPath();
      for (let x = 0; x < width + 24; x += 12) {
        const across = x / width;
        const swell = Math.max(0, Math.sin(across * Math.PI)) ** 0.8 * (0.35 + 0.65 * Math.sin(across * 5.2 + time * 0.5) ** 2);
        const wave = Math.sin(across * 7 + time + part * 2.1) + 0.45 * Math.sin(across * 17 - time * 1.7 + part * 3.4);
        const y = middle(across, height) + wave * swell * (canvas === first ? 2.6 : 1) * height * (0.035 + 0.085 * now) * (0.35 + part);
        if (x === 0) pen.moveTo(x, y);
        else pen.lineTo(x, y);
      }
      pen.stroke();
    }
  };
  const size = () => {
    const box = canvas.getBoundingClientRect(), dots = Math.min(devicePixelRatio, 1.5);
    [width, height] = [box.width, box.height];
    [canvas.width, canvas.height] = [Math.round(width * dots), Math.round(height * dots)];
    pen.setTransform(dots, 0, 0, dots, 0, 0);
    draw();
  };
  const move = (at) => {
    const passed = Math.min(50, at - last) / 1000;
    last = at;
    now += (energy() - now) * Math.min(1, passed * 2.4);
    time += passed * (0.08 + now * 1.5);
    draw();
    frame = requestAnimationFrame(move);
  };
  const sizes = new ResizeObserver(size);
  sizes.observe(canvas);
  if (still.matches) return;
  new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(frame);
    if (isIntersecting) frame = requestAnimationFrame(move);
  }).observe(canvas);
}
const [first, last] = document.querySelectorAll("canvas.voice");
voice(first, { color: "36 64 240", lines: 26, strength: 0.42, energy: () => speaking, middle: (across, height) => height * 0.5 });
voice(last, { color: "255 255 255", lines: 18, strength: 0.3, energy: () => 0.8, middle: (across, height) => height * 0.87 });

// The first screen: the questions go in, and they come out solved.
const hub = document.querySelector(".hub");
const field = hub.querySelector(".field");
const paths = [...hub.querySelectorAll(".lines path:not(.spark)")];
const sparks = [...hub.querySelectorAll(".spark")];
for (const path of [...paths, ...sparks]) path.setAttribute("pathLength", "1");

function join(scene) {
  const { width, height } = field.getBoundingClientRect(), middle = { x: width / 2, y: height / 2 };
  const half = hub.querySelector(".heart").offsetWidth / 2;
  hub.querySelectorAll(`.${scene}`).forEach((chip, at) => {
    const style = getComputedStyle(chip);
    const x = middle.x + (Number(style.getPropertyValue("--x")) * width) / 100, y = middle.y + (Number(style.getPropertyValue("--y")) * height) / 100;
    const side = Math.sign(Math.round(x - middle.x)), end = y - Math.sign(y - middle.y) * (chip.offsetHeight / 2);
    // From the side of the middle piece to the edge of the card, or straight up and down.
    const to = middle.x + (x - middle.x) * 0.82, turn = middle.x + side * (half + (Math.abs(to - middle.x) - half) * 0.45);
    const line = side === 0 ? `M${middle.x} ${middle.y + Math.sign(y - middle.y) * half}V${end}` : `M${middle.x + side * half} ${middle.y}H${turn}Q${to} ${middle.y} ${to} ${end}`;
    paths[at].setAttribute("d", line);
    sparks[at].setAttribute("d", line);
  });
}
new ResizeObserver(() => join(hub.dataset.scene === "asked" ? "asked" : "solved")).observe(field);
if (!still.matches) {
  const pause = hub.querySelector(".still");
  let turn = 0, scene = "asked", isStopped = false, isSeen = false;
  const show = () => {
    clearTimeout(turn);
    if (isStopped || !isSeen) return hub.classList.remove("moving");
    join(scene);
    hub.classList.add("moving");
    hub.dataset.scene = scene;
    turn = setTimeout(() => {
      hub.dataset.scene = "none";
      scene = scene === "asked" ? "solved" : "asked";
      turn = setTimeout(show, 620);
    }, 4600);
  };
  pause.hidden = false;
  pause.addEventListener("click", () => {
    isStopped = !isStopped;
    pause.classList.toggle("off", isStopped);
    pause.setAttribute("aria-label", isStopped ? pause.dataset.go : pause.dataset.stop);
    // Stopped, the cards stay in sight.
    if (isStopped && hub.dataset.scene === "none") hub.dataset.scene = scene;
    show();
  });
  hub.dataset.scene = "none";
  new IntersectionObserver(([{ isIntersecting }]) => {
    isSeen = isIntersecting;
    if (isSeen) turn = setTimeout(show, 250);
    else clearTimeout(turn);
  }, { threshold: 0.15 }).observe(field);
}

// What a month would cost, with the minutes that the visitor chooses.
const minutes = document.querySelector("#minutes");
minutes.addEventListener("input", () => {
  const usage = Math.round(minutes.valueAsNumber * 0.12 + 2);
  document.querySelector(".calc .minutes").textContent = `${minutes.value} ${minutes.dataset.unit}`;
  document.querySelector(".calc .usage").textContent = `$${usage}`;
  document.querySelector(".calc .total dd").textContent = `US$${50 + usage}`;
});

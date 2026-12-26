// The calls of the example: which one is seen, and where each detail came from.
const tabs = [...document.querySelectorAll("[role=tab]")];
const calls = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
const still = matchMedia("(prefers-reduced-motion: reduce)");

function point(call, key) {
  for (const datum of call.querySelectorAll("button.datum")) datum.setAttribute("aria-pressed", String(datum.dataset.k === key));
  const said = [...call.querySelectorAll("mark")].filter((mark) => mark.classList.toggle("on", mark.dataset.k === key));
  return said[0];
}

function open(index) {
  tabs.forEach((tab, at) => {
    tab.setAttribute("aria-selected", String(at === index));
    tab.tabIndex = at === index ? 0 : -1;
    calls[at].hidden = at !== index;
    point(calls[at], "");
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => open(index));
  tab.addEventListener("keydown", ({ key }) => {
    const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[key];
    if (to === undefined) return;
    const next = (to + tabs.length) % tabs.length;
    open(next);
    tabs[next].focus();
  });
});

for (const call of calls)
  for (const datum of call.querySelectorAll("button.datum"))
    datum.addEventListener("click", () => {
      const said = point(call, datum.getAttribute("aria-pressed") === "true" ? "" : datum.dataset.k);
      if (said === undefined) return;
      // On a phone the conversation is above: it comes into sight by itself.
      const { top, bottom } = said.getBoundingClientRect();
      if (top < 0 || bottom > innerHeight) said.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" });
    });

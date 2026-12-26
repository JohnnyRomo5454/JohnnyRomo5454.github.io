/* What goes before the page: its language, and what to say when it cannot open. */
(function () {
  function lang() {
    var asked = /^#\/?(en|es)(?![a-z])/.exec(location.hash);
    return asked ? asked[1] : /^es/i.test(navigator.language) ? "es" : "en";
  }
  document.documentElement.lang = lang();

  /* When it cannot open (an old browser, or a connection that failed), it says so instead of staying empty. */
  function say(event) {
    // Only the code of the page counts: not a picture, nor a notice that the browser gives while the page works.
    var from = event.target;
    if (from && from !== window && from !== document && from.tagName !== "SCRIPT") return;
    if (/ResizeObserver/.test(event.message || "")) return;
    var app = document.getElementById("app");
    if (!app || app.querySelector("button")) return;
    var p = document.createElement("p");
    p.setAttribute("role", "alert");
    p.style.cssText = "max-width:22em;margin:0;padding:15vh 24px;font-size:24px;line-height:1.4";
    p.textContent = lang() === "es"
      ? "La página no pudo abrir. Recárgala o ábrela en un navegador más nuevo."
      : "The page could not open. Reload it, or open it in a newer browser.";
    app.textContent = "";
    app.appendChild(p);
  }
  window.addEventListener("error", say, true);
  if (!("noModule" in document.createElement("script"))) document.addEventListener("DOMContentLoaded", say);
})();

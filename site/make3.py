"""The two pages of IONI, from their words and from the places of the 3D pictures."""
import hashlib, json, os, pathlib, sys, urllib.parse
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from words3 import *
HOME = pathlib.Path(__file__).resolve().parents[1]; OUT = pathlib.Path(os.environ.get("OUT", HOME / "v4")); R3D = HOME / "r3d/out"
def dated(name):
    """A browser keeps a file ten minutes: with its print in the address, a new page never meets an old style."""
    return f"{name}?{hashlib.sha1((OUT / name).read_bytes()).hexdigest()[:8]}"
nl = "\n"
ICONS = dict(
  phone='<path d="M7 4h3l1.500 4-2 1.500a11 11 0 0 0 5 5l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 5 6a2 2 0 0 1 2-2z"/>',
  chat='<path d="M12 4a8 8 0 1 1-4 14.900L4 20l1.100-4A8 8 0 0 1 12 4z"/>',
  done='<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  play='<path d="M8 5l11 7-11 7z"/>', pause='<path d="M8 5v14M16 5v14"/>')
icon = lambda n, c="icon": f'<svg class="{c}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>'
def part(p): return e(p) if isinstance(p, str) else f'<mark data-k="{p[0]}">{e(p[1])}</mark>'
EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
lower = lambda s: s[0].lower() + s[1:]

# ---- the machine
wide, tall = (json.loads((R3D / k / "info.json").read_text()) for k in ("wide", "tall"))
def line(points):
    kept = points[::4] + ([points[-1]] if (len(points) - 1) % 4 else [])
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in kept)
def place(n, key, layout, info):
    if n not in info[key]: return ""
    v = info[key][n]
    if key == "tiles": x0, y0, x1, y1 = v; v = (x0, y0, x1 - x0, y1 - y0)
    # A tag stands on the top of its piece, and not over it.
    else: v = (v[0], info["tiles"][n][1] + .9, 0, info["tiles"][n][3] - 1)
    return "".join(f"--{layout}{k}:{a:.2f}%;" for k, a in zip("xywh", v))
def picture(up, n, small, cls=""):
    source = f"{up}3d/tall-{n}.webp" if small else EMPTY
    return f'<picture{cls}><source media="(max-width: 699px)" srcset="{source}" /><img src="{up}3d/wide-{n}.webp" alt="" decoding="async" /></picture>'
def machine(t):
    up = t["up"]; order = [n for n in ("date", "note", "table", "heart", "bubble", "phone", "chat", "page") if n in wide["tiles"]]
    tiles = nl.join(f'''        <div class="tile{"" if n in tall["tiles"] else " extra"}" data-n="{n}" style="{place(n, "tiles", "w", wide)}{place(n, "tiles", "t", tall)}">{picture(up, n, n in tall["tiles"])}{picture(up, n + "-on", n in tall["tiles"], ' class="on"')}</div>''' for n in order)
    tags = nl.join(f'''        <p class="tag {side}{"" if n in tall["tiles"] else " extra"}" data-n="{n}" style="{place(n, "tops", "w", wide)}{place(n, "tops", "t", tall)}"><span>{e(a)}</span><b>{e(b)}</b></p>''' for i, o, asked, solved in t["machine"] for n, side, (a, b) in ((i, "asked", asked), (o, "solved", solved)))
    def cables(info, c):
        r = info["ratio"] * 100; sq = info["square"]
        return f'<svg class="cables {c}" viewBox="0 0 100 {r:g}" aria-hidden="true"><path class="ring" d="M{"L".join(f"{x} {y}" for x, y in sq)}Z"/>' + "".join(f'<path class="spark" data-n="{n}" pathLength="1" d="{line(p)}"/>' for n, p in info["cables"].items()) + "</svg>"
    return f'''      <div class="machine" role="img" aria-label="{q(t["hubName"])}">
        {picture(up, "base", True)}
        {cables(wide, "wide")}
        {cables(tall, "tall")}
{tiles}
{tags}
      </div>
      <button type="button" class="still" data-stop="{q(t["stop"])}" data-go="{q(t["go"])}" aria-label="{q(t["stop"])}" hidden>{icon("pause")}{icon("play")}</button>'''

# ---- the calls
def call(t, i, c):
    talk = c.get("talk"); lines, fields = [], []
    for at, who, parts, *own in c["lines"]:
        lang = own[0] if own else talk; attr = f' lang="{lang}"' if lang and lang != t["lang"] else ""
        lines.append(f'            <li class="{"it" if who == "a" else "them"}"><b>{t["agent"] if who == "a" else t["caller"]}</b> <span>{at}</span><p{attr}>{"".join(map(part, parts))}</p></li>')
    for key, label, value in c["fields"]:
        inside = f'<span>{e(label)}</span> <b>{e(value)}</b>'
        fields.append(f'              <button type="button" class="datum" data-k="{key}" aria-pressed="false">{inside}</button>' if key else f'              <p class="datum">{inside}</p>')
    return f'''        <div class="call" id="call-{i + 1}" role="tabpanel" aria-labelledby="tab-{i + 1}"{"" if i == 0 else " hidden"}>
          <p class="shop"><b>{e(c["shop"])}</b> {e(c["when"])}</p>
          <ol class="lines">
{nl.join(lines)}
          </ol>
          <div class="sound"><canvas class="voice" aria-hidden="true"></canvas>
            <p class="buttons"><button type="button" class="play" data-pause="{q(t["pause"])}" data-resume="{q(t["resume"])}" data-again="{q(t["again"])}">{icon("play")}{icon("pause")}<span>{e(t["again"])}</span></button><button type="button" class="read" aria-pressed="false" data-read="{q(t["read"])}" data-back="{q(t["back"])}">{e(t["read"])}</button></p></div>
          <div class="record">
            <h3>{e(t["recTitle"])}</h3>
            <p class="hint">{e(t["recHint"])}</p>
            <div class="data">
{nl.join(fields)}
            </div>
            <p class="sent">{e(c["sent"])}</p>
          </div>
        </div>'''

# ---- what the telephone shows
def screens(t):
    u, s = t["ui"], t["small"]
    lock = f'<div class="screen lock"><p class="clock">9:41</p><p class="day">{e(s["day"])}</p><div class="card"><p class="head"><svg viewBox="0 0 490 390">{BUBBLE}</svg><b>{e(u["nHead"])}</b><span>{e(s["now"])}</span></p>' + "".join(f"<p>{e(x)}</p>" for x in u["nBody"]) + f'<p class="todo">{e(u["nTodo"])}</p></div></div>'
    kinds = ["busy", "new", "", "busy", "", "busy", ""]
    day = f'<div class="screen agenda"><p class="big">{e(s["tuesday"])}</p><ol>' + "".join(f'<li class="{k}"><span>{h}</span>' + (f'<p><b>{e(u["ana"])}</b>{e(s["visit"])}</p>' if k == "new" else f'<p>{e(s["busy"] if k else s["free"])}</p>') + "</li>" for h, k in zip(s["hours"], kinds)) + "</ol></div>"
    ring = f'<div class="screen ringing"><p class="kind">{e(s["urgent"])}</p><p class="number">{e(s["number"])}</p><p class="why">{e(s["why"])}</p><p class="by"><svg viewBox="0 0 490 390">{BUBBLE}</svg>{e(s["by"])}</p><p class="take"><span class="no">{icon("phone")}<i>{e(s["leave"])}</i></span><span class="yes">{icon("phone")}<i>{e(s["take"])}</i></span></p></div>'
    thread = f'<div class="screen thread"><p class="missed">{icon("phone")}{e(s["missed"])}</p>' + "".join(f'<p class="{who}">{e(x)}</p>' for who, x in s["thread"]) + "</div>"
    heights = [46, 72, 58, 100, 84, 40, 22]
    week = f'<div class="screen week"><p class="big">{e(s["week"])}</p><div class="sums">' + "".join(f"<p><b>{a}</b>{e(b)}</p>" for a, b in u["weekN"]) + '</div><div class="days">' + "".join(f'<p style="--h:{h}%"><i></i>{l}</p>' for h, l in zip(heights, s["letters"])) + f'</div><div class="card"><p class="head"><b>{e(s["toDo"])}</b></p>' + "".join(f"<p><b>{e(a)}</b>{e(b)}</p>" for a, b in s["who"]) + "</div></div>"
    return nl.join("            " + x for x in (lock, day, ring, thread, week))

def page(t):
    url = BASE + t["path"]; wa = q(WA + urllib.parse.quote(t["message"])); up = t["up"]; does_id, price_id, faq_id, contact_id = t["ids"]
    tabs = nl.join(f'          <button type="button" role="tab" id="tab-{i + 1}" aria-controls="call-{i + 1}" aria-selected="{"true" if i == 0 else "false"}"{"" if i == 0 else " tabindex=" + chr(34) + "-1" + chr(34)}>{e(c["tab"])}</button>' for i, c in enumerate(t["calls"]))
    chapters = nl.join(f'''          <li class="chapter"><div><h3>{e(t["cards"][k][0])}</h3><p>{e(t["cards"][k][1])}</p>{f'<p class="added">{e(t["extraNote"])}</p>' if k in t["added"] else ""}</div></li>''' for k in t["chapters"])
    n = len(t["kinds"]); before, last, end = t["sentence"]
    def kind(i, k): return f'<button type="button" aria-expanded="{"true" if i == 0 else "false"}" aria-controls="kind-{i + 1}">{e(lower(k[1]))}</button>'
    sentence = e(before) + "".join(kind(i, k) + (", " if i < n - 2 else e(last) if i == n - 2 else e(end)) for i, k in enumerate(t["kinds"]))
    def talk(i, k):
        lang = f' lang="{k[6]}"' if len(k) > 6 else ""
        return f'''        <div class="flow" id="kind-{i + 1}"{"" if i == 0 else " hidden"}><p class="ask"><small>{e(t["who"][0])}</small><span{lang}>{e(k[2])}</span></p><p class="reply"><small>{e(t["who"][1])}</small><span{lang}>{e(k[3])}</span></p><p class="got"><small>{e(k[4])}</small><b>{e(k[5])}</b></p></div>'''
    rules = nl.join(f'''        <li><p class="quote">{e(t["rulesShort"][i][0])}</p><h3>{e(a)}</h3><p>{e(b)}</p><svg class="tail" viewBox="60 296 150 96" aria-hidden="true"><path d="M98 296v11C98 326 90 350 74 372C68 380 74 390 84 388C128 378 168 352 196 320L210 296z"/></svg></li>''' for i, (a, b) in enumerate(t["rules"]))
    packs = nl.join(f'''        <div class="pack"><p class="amount"><small>US</small>{e(b)}</p><h3>{e(a)}<span>, {e(c)}</span></h3><ul>{"".join(f"<li>{icon('done')}{e(x)}</li>" for x in d)}</ul></div>''' for a, b, c, d in t["packs"])
    faces = json.loads((R3D / "stairs/faces.json").read_text()) if (R3D / "stairs/faces.json").exists() else [[3.5, 72, 26.5, 94.6]] * 4
    steps = nl.join(f'          <li style="--x:{x0:.2f}%;--y:{y0:.2f}%;--w:{x1 - x0:.2f}%;--h:{y1 - y0:.2f}%"><h3>{e(a)}</h3><p>{e(b)}</p></li>' for (a, b), (x0, y0, x1, y1) in zip(t["steps"], faces))
    asks = nl.join(f'          <button type="button" aria-expanded="{"true" if i == 0 else "false"}" aria-controls="answer-{i + 1}">{e(a)}</button>' for i, (a, b) in enumerate(t["faq"]))
    answers = nl.join(f'          <div id="answer-{i + 1}"{"" if i == 0 else " hidden"}><h3>{e(a)}</h3><p>{e(b)}</p></div>' for i, (a, b) in enumerate(t["faq"]))
    m, u, total = t["calcRows"]
    nav = "".join(f'<a href="#{h}">{e(x)}</a>' for h, x in zip(t["ids"], t["nav"]))
    here, there = f'<span aria-current="true">{t["lang"].upper()}</span>', f'<a href="{t["other"]}" lang="{t["otherLang"]}" hreflang="{t["otherLang"]}" aria-label="{t["otherLang"].upper()}, {q(t["otherName"])}">{t["otherLang"].upper()}</a>'
    both = here + there if t["lang"] == "es" else there + here
    works = "".join(f"<li>{e(w)}</li>" for w in t["works"])
    return f'''<!doctype html>
<html lang="{t["lang"]}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>{e(t["title"])}</title>
    <meta name="description" content="{q(t["desc"])}" />
    <link rel="canonical" href="{url}" />
    <link rel="alternate" hreflang="es" href="{BASE}" />
    <link rel="alternate" hreflang="en" href="{BASE}en/" />
    <link rel="alternate" hreflang="x-default" href="{BASE}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="IONI automations" />
    <meta property="og:locale" content="{"es_US" if t["lang"] == "es" else "en_US"}" />
    <meta property="og:url" content="{url}" />
    <meta property="og:title" content="{q(" ".join(t["h1"]))}" />
    <meta property="og:description" content="{q(t["desc"])}" />
    <meta property="og:image" content="{BASE}preview-{t["lang"]}.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#0c1a78" />
    <link rel="icon" href="{up}icon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="{up}icon.png" />
    <link rel="preload" href="{up}mona-sans.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="{up}{dated("ioni.css")}" />
    <noscript><link rel="stylesheet" href="{up}plain.css" /></noscript>
    <script src="{up}{dated("ioni.js")}" defer></script>
  </head>
  <body>
    <header>
      <a class="logo" href="#top" aria-label="{q(t["home"])}">{LOGO}<span>automations</span></a>
      <nav aria-label="{q(t["menu"])}">{nav}</nav>
      <p class="language">{both}</p>
      <a class="button small" href="#{contact_id}">{e(t["contact"])}</a>
      <details class="menu"><summary aria-label="{q(t["menuName"])}"><i></i></summary><div>{nav}<a href="#{contact_id}">{e(t["contact"])}</a></div></details>
    </header>

    <main id="top">
    <section class="first">
      <h1><span>{e(t["h1"][0])}</span> <span>{e(t["h1"][1])}</span></h1>
      <div class="pitch">
        <p class="lead">{e(t["lead"])}</p>
        <p class="actions"><a class="button" href="{wa}" target="_blank" rel="noopener">{e(t["cta"])}</a><a href="#{price_id}">{e(t["from_"])}</a></p>
      </div>
{machine(t)}
    </section>

    <section class="listen">
      <div class="wide top">
        <h2>{e(t["callsTitle"])}</h2>
        <div class="tabs" role="tablist" aria-label="{q(t["tabsName"])}">
{tabs}
        </div>
      </div>
      <div class="calls">
{nl.join(call(t, i, c) for i, c in enumerate(t["calls"]))}
      </div>
      <p class="wide under">{e(t["invented"])} <a href="{t["demo"]}">{e(t["tryIt"])}</a></p>
    </section>

    <section class="pocket" id="{does_id}">
      <h2 class="wide">{e(t["pocketTitle"])}</h2>
      <div class="reel">
        <div class="track"><div class="phone" aria-hidden="true">
          <div class="glass">
{screens(t)}
          </div>
          <img class="body" src="{up}3d/phone/100.webp" alt="" width="461" height="900" loading="lazy" decoding="async" />
        </div></div>
        <ol>
{chapters}
        </ol>
      </div>
      <p class="wide also">{e(t["also"])}</p>
    </section>

    <section class="works">
      <h2>{e(t["worksTitle"])}</h2>
      <ul>{works}</ul>
    </section>

    <section class="kinds" id="{"empresas" if t["lang"] == "es" else "companies"}">
      <div class="wide">
      <h2 class="hidden">{e(t["kindsTitle"])}</h2>
      <p class="sentence">{sentence}</p>
      <div class="flows">
{nl.join(talk(i, k) for i, k in enumerate(t["kinds"]))}
      </div>
      </div>
    </section>

    <section class="rules">
      <h2 class="wide">{e(t["rulesTitle"])}</h2>
      <ul class="wide">
{rules}
      </ul>
    </section>

    <section class="price" id="{price_id}">
      <div class="wide top"><h2>{e(t["priceTitle"])}</h2><p>{e(t["priceLead"])}</p></div>
      <div class="wide packs">
{packs}
      </div>
      <div class="meter">
        <p class="wide question"><label for="minutes">{e(t["calcAsk"])}</label> <output for="minutes"><b>200</b> {e(t["minutes"])}</output></p>
        <div class="strip"><canvas class="voice" aria-hidden="true"></canvas><input id="minutes" type="range" min="50" max="1000" step="50" value="200" aria-valuetext="200 {q(t["minutes"])}" data-unit="{q(t["minutes"])}" /><i class="knob"></i></div>
        <dl class="wide"><div><dt>{e(m)}</dt><dd>$50</dd></div><div><dt>{e(u)}</dt><dd class="usage">$26</dd></div><div class="total"><dt>{e(total)}</dt><dd>US$76</dd></div></dl>
        <p class="wide note">{e(t["calcNote"])}</p>
      </div>
    </section>

    <section class="start">
      <h2 class="wide">{e(t["stepsTitle"])}</h2>
      <div class="stairs"><img src="{up}3d/stairs.webp" alt="" width="2400" height="1240" loading="lazy" decoding="async" />
        <ol>
{steps}
        </ol>
      </div>
    </section>

    <section class="questions" id="{faq_id}">
      <div class="wide">
        <h2>{e(t["faqTitle"])}</h2>
        <div class="asks">
{asks}
        </div>
        <div class="answers">
{answers}
        <svg class="tail" viewBox="60 296 150 96" aria-hidden="true"><path d="M98 296v11C98 326 90 350 74 372C68 380 74 390 84 388C128 378 168 352 196 320L210 296z"/></svg>
        </div>
      </div>
    </section>

    <section class="close" id="{contact_id}">
      <canvas class="voice" aria-hidden="true"></canvas>
      <div class="wide">
        <h2>{e(t["meTitle"])}</h2>
        <p>{e(t["me"])}</p>
        <a class="button" href="{wa}" target="_blank" rel="noopener">{e(t["cta"])}</a>
      </div>
      <footer class="wide">{e(t["foot"])}</footer>
    </section>
    </main>
    <a class="handy" href="{wa}" target="_blank" rel="noopener" aria-label="{q(t["cta"])}">{icon("chat")}WhatsApp</a>
  </body>
</html>
'''
if __name__ == "__main__":
    OUT.mkdir(exist_ok=True); (OUT / "en").mkdir(exist_ok=True)
    (OUT / "index.html").write_text(page(ES)); (OUT / "en/index.html").write_text(page(EN)); print("ok")

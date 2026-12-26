# Portfolio of Johnny Romo

The page at **[johnnyromo5454.github.io](https://johnnyromo5454.github.io)**, in English and Spanish. Every company, person and price in it is invented.

| Where | What |
|---|---|
| `index.html`, `page.css`, `page.js` | The page. Plain HTML, CSS and JavaScript: there is nothing to build. |
| `operations/` | Demo of the AI operations center. It is a build: `node tools/bring.mjs operations ../ai-operations` brings a new one. |
| `agents/` | Demo of the AI agents: a call, a chat, an invoice and the panel of the team. |
| `crew/` | Demo of the crew app: the phone of a worker and the computer of the office. |
| `ask/` | Demo of Ask your business. It is a build: `node tools/bring.mjs ask ../ask-your-business` brings a new one. |
| `ioni/` | The page of [IONI automations](https://johnnyromo5454.github.io/ioni/), in Spanish, with its English in `ioni/en/`. Its calls are invented; its prices are not. |
| `devices.js` | The laptop and the phones in 3D. Where they cannot run, the page draws simpler ones. |
| `quote.js` | The engine that writes the sample quote inside the page. |
| `video/`, `img/` | Recordings and pictures of the demos. The names that end in `-s` are the copies for phones. |

The demos of [CRM automation](https://github.com/JohnnyRomo5454/AI-automation) and [AI Quotes](https://github.com/JohnnyRomo5454/cotizador) live with their projects.

**Open it here:** `npx serve`, or any other server of static files.
**Change a text:** the English is in the markup, and its Spanish next to it, in `data-es`. In `ioni/` each language has its own file, and the tests say when they differ.
**Link to a part:** `#ops`, `#crm`, `#agents`, `#quotes`, `#ask`, `#team`, and in Spanish `#crm-es`.
**Check it:** `for t in tests/*.test.mjs; do node $t; done`. The same runs on every push.

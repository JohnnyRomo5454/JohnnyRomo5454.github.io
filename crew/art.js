/* The three jobs, drawn. The same drawing is used twice: in line, and painted up to where the work is. */
const P = {
  kitchen: `<path d="M0 128H240V150H0z" class="a"/><path d="M14 14H74V54H14zM166 14H226V54H166z" class="b"/><path d="M44 14V54M196 14V54" class="l"/><path d="M96 10H144V44H96z" class="c"/><path d="M120 10V44M96 27H144" class="l"/><path d="M10 82H230V92H10z" class="d"/><path d="M14 92H92V128H14zM148 92H226V128H148z" class="b"/><path d="M40 92V128M66 92V128M174 92V128M200 92V128" class="l"/><path d="M92 92H148V128H92z" class="d"/><path d="M100 104H140V122H100z" class="c"/><path d="M99 98H141" class="l"/><path d="M182 82V70q0-7 7-7t7 7v3" class="l"/><path d="M28 82V72H42V82z" class="c"/>`,
  bath: `<path d="M0 128H240V150H0z" class="a"/><path d="M10 10H150V98H10z" class="c"/><path d="M10 32H150M10 54H150M10 76H150M38 10V98M66 10V98M94 10V98M122 10V98" class="l"/><path d="M16 92H146L138 128H24z" class="b"/><path d="M12 88H150V96H12z" class="d"/><path d="M28 88V34q0-9 9-9t9 9M40 36H52" class="l"/><path d="M178 18H222V64H178z" class="c"/><path d="M168 84H232V96H168z" class="d"/><path d="M174 96H226V128H174z" class="b"/><path d="M200 96V128M200 84V74H208" class="l"/>`,
  deck: `<path d="M0 0H240V62H0z" class="c"/><path d="M0 12H240M0 24H240M0 36H240M0 48H240" class="l"/><path d="M92 8H148V62H92z" class="b"/><path d="M120 8V62" class="l"/><path d="M34 62H206L238 138H2z" class="d"/><path d="M59 62L36 138M83 62L70 138M108 62L103 138M132 62L137 138M157 62L170 138M181 62L204 138" class="l"/><path d="M2 138H238V150H2z" class="a"/><path d="M2 88H12V150H2zM228 88H238V150H228zM30 40H36V70H30zM204 40H210V70H204z" class="b"/><path d="M7 92L33 44M233 92L207 44M7 108L33 54M233 108L207 54" class="r"/>`,
};
export const art = (id, p, anim) =>
  `<svg class="art ${anim ? "gr" : ""}" viewBox="-2 -2 244 154" aria-hidden="true" style="--p:${(100 - p * 100).toFixed(1)}%"><g class="ln">${P[id]}</g><g class="fl">${P[id]}</g></svg>`;
const s = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const I = {
  day: s('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8.500 15l2.500 2.500 4.500-5"/>'),
  rec: s('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'),
  pay: s('<path d="M3 7h18v11H3zM3 11h18M7 15h4"/>'),
  week: s('<path d="M4 5h16v15H4zM4 10h16M10 10v10M15 10v10"/>'),
  jobs: s('<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>'),
  inv: s('<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>'),
  money: s('<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>'),
  cam: s('<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),
  ok: s('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
  back: s('<path d="M14 6l-6 6 6 6"/>'),
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" class="fill"><path d="M8 5v14l11-7z"/></svg>',
  x: s('<path d="M7 7l10 10M17 7L7 17"/>'),
};

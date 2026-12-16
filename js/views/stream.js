/* The whole estate as one band. What tax takes turns white and leaves it. Used on What you want and in the presentation. */
import { S, name } from '../household.js'; import { nothing } from '../tax/couple.js'; import { mix } from '../lines.js'; import { weave, share, strands, place, rem, bend, TONE } from '../silk.js'; import { money } from '../format.js';
export const parts = () => { const n = nothing(S), keep = S.estate - n.total; return [['mine', keep, 'to your family'], ['state', n.s, `to ${name(S.state)}`], ['fed', n.f, 'to the IRS']].filter(q => q[1] > 500); };
export const streamHtml = cls => `<div class="stream ${cls}"><div class="ends"${cls ? ' data-i="1"' : ''}>${parts().map(q => `<div class="${q[0]}"><b>${money(q[1])}</b><span>${q[2]}</span></div>`).join('')}</div></div>`;
export function streamLines(page, split = true) {
  const e = page.querySelector('.stream'), box = place(e, page), P = parts(), lab = [...e.querySelectorAll('.ends>div')], u0 = rem(), T = box.h * .6, high = lab.map(q => q.offsetHeight), thick = P.map(q => Math.max(3, T * q[1] / S.estate)), gap = .9 * u0, tall = thick.map((h, i) => Math.max(h, high[i])), mid = box.y + box.h * .48;
  /* each label sits at the middle of its own band */
  let y = Math.max(0, (box.h - tall.reduce((a, b) => a + b, gap * (P.length - 1))) / 2); const at = tall.map(h => { const c = y + h / 2; y += h + gap; return c; }); lab.forEach((q, i) => { q.style.top = at[i] - high[i] / 2 + 'px'; });
  const x1 = split ? Math.min(...lab.map(q => place(q, page).x)) - 1.4 * u0 : innerWidth + 20, n = share(strands(T, split || P.length > 1 ? 2.5 : 2.5), P.map(q => q[1]), 4); let a = 0;
  return weave(P.map((q, i) => { const a0 = a, w = q[1] / S.estate; a += w; return { n: n[i], tone: split ? TONE[q[0]] : 0, alpha: i && split ? .95 : .8, light: i ? 4 : 8, spread: .5, at: (u, t) => { const v = a0 + w * u, wave = Math.sin(t * 5.2 + .4) * box.h * .085 * (1 - t * .8), y0 = mid + (v - .5) * T * mix(.82, 1.04, Math.sin(t * 2.6) ** 2) + wave; return [mix(-20, x1, t), split ? bend(y0, box.y + at[i] + (u - .5) * thick[i], t, .52, .985) : y0, Math.sin(Math.PI * t) * 3.2, t * 6 + v * 2.4]; } }; }));
}

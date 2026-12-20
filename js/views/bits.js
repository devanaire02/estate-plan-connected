/* Small pieces of markup the screens share */
import { FIG } from '../data/federal.js';
export const foot = (t = '') => `<footer class="foot">${t ? `<p>${t}</p>` : ''}<p>Educational illustration · Not tax or investment advice · ${FIG.year}</p></footer>`;
export const num = (v, c = '') => `<div class="big${c}${String(v).length > 5 ? ' long' : ''}">${v}</div>`;
export const seg = (key, on, list, label) => `<div class="seg" role="group" aria-label="${label}">${list.map(q => `<button data-${key}="${q[0]}" aria-pressed="${String(on) === String(q[0])}">${q[1]}</button>`).join('')}</div>`;
/* a headline is 'Kicker|Statement': the kicker carries the setup in gold capitals, the statement stays plain */
export const kick = h => { const i = h.indexOf('|'); return i < 0 ? `<h2>${h}</h2>` : `<p class="kicker">${h.slice(0, i)}</p><h2>${h.slice(i + 1)}</h2>`; };
export const head = (h, lead = '', side = '') => `<header class="vh"><div>${kick(h)}${lead ? `<p class="lead">${lead}</p>` : ''}</div>${side}</header>`;

/* The worksheet behind the total over the years. Every line has a field: an average stands in until someone types their own number, and a blank line isn't counted. */
import { S, name, next } from '../household.js'; import { MOVING } from '../data/moving.js'; import { costs, going, own, key, span, homes, OWN } from './trail.js'; import { money, full, pct } from '../format.js';
const neg = v => (v < -500 ? '−' : '') + money(Math.abs(v)), sum = o => Object.values(o).reduce((a, b) => a + b, 0);
function lines(m) {
  const a = costs({}), o = own(), A = name(S.state), B = name(going()), f = (id, n, d, avg) => ({ id, n, d: avg && o[id] !== undefined ? `${d} is ${full(avg)}` : d, avg, v: o[id] ?? avg ?? 0 });
  return [['Up front', 1, [...(S.keepHome ? [] : [{ n: 'Selling your home', d: `${pct(MOVING.commission.pct)} of the price`, v: m.sell }, ...(m.gainTax > 500 ? [{ n: 'Tax on the home’s gain', v: m.gainTax }] : [])]), f('closing', 'Closing on the new one', `${MOVING.closing.pct}% of the price`, a.buy), f('movers', 'Movers, repairs, furniture'), f('pros', 'Attorney and CPA'), f('once', 'Anything else, once')]],
    ['Every year', S.span, [f('upkeep', 'Upkeep', `${MOVING.upkeep.pct}% of the new home’s value`, a.there.upkeep), f('insurance', 'Homeowners insurance', `The average in ${B}${next() >= MOVING.insuranceNote.cover ? ` for ${money(MOVING.insuranceNote.cover)} of coverage` : ''}`, a.there.insurance), f('property', 'Property tax', `The average in ${B}`, a.there.property), f('visits', 'Trips back to see family'), f('clubs', 'Clubs and community'), f('yearly', 'Anything else, each year'), ...(S.keepHome ? [] : [{ n: `Less what your ${A} home costs now`, v: -sum(m.here) }])]],
    ['Later on', 1, [f('care', 'Help as you get older', 'In all, not each year')]]];
}
const title = () => `What it could cost over ${span()}`;
/* every figure on the sheet that moves, by name */
function cells(m = costs()) { const c = { h: title(), yrs: span(), spent: neg(m.spent), tax: (m.taxes > 0 ? '+' : '') + neg(m.taxes), word: m.total < -500 ? 'Less than staying' : 'More than staying', total: money(Math.abs(m.total)) }; lines(m).forEach(([, n, list], i) => list.forEach((q, j) => { c[`${i}.${j}`] = q.v ? neg(q.v * n) : '–'; })); return c; }
export function worksheet() {
  const m = costs(), c = cells(m), A = name(S.state), B = name(going()), o = own();
  return `<div class="costs"><h2 data-co="h">${c.h}</h2><p>${S.keepHome ? `Keeping the ${A} home and buying one in ${B}` : `Selling the ${A} home and buying one in ${B}`}, compared with staying. Type your own number on any line. A blank line isn’t counted.</p>
    <label class="sld"><span>Years there <b data-co="yrs">${c.yrs}</b></span><input type="range" data-sl="span" min="1" max="40" value="${S.span}" aria-label="Years there"></label><div class="mis">${homes()}</div>
    ${lines(m).map(([t, , list], i) => `<h3>${t}</h3><dl class="cs">${list.map((q, j) => `<div><dt>${q.n}${q.d ? `<small>${q.d}</small>` : ''}</dt><dd>${q.id ? `<input data-cost="${q.id}" inputmode="decimal" autocomplete="off" aria-label="${q.n}" placeholder="${q.avg ? full(q.avg) : 'Add'}" value="${o[q.id] === undefined ? '' : full(o[q.id])}">` : `<span>${(q.v < 0 ? '−' : '') + full(Math.abs(q.v))}</span>`}</dd><dd class="t" data-co="${i}.${j}">${c[`${i}.${j}`]}</dd></div>`).join('')}</dl>`).join('')}
    <dl class="cs all"><div><dt>Costs in all</dt><dd class="t" data-co="spent">${c.spent}</dd></div>${Math.abs(m.yearly.income) > 25 ? `<div><dt>${m.yearly.income < 0 ? `${A} tax on investments you’d no longer pay` : 'More state tax on investments'}</dt><dd class="t" data-co="tax">${c.tax}</dd></div>` : ''}<div class="end"><dt data-co="word">${c.word}</dt><dd class="t" data-co="total">${c.total}</dd></div></dl>
    <button class="line" data-clearcosts>Clear my numbers</button>
    <p class="fine">In today’s dollars, with nothing rising over the years. The price of the new home isn’t counted, because you’d still own it.${S.keepHome ? ` What the ${A} home costs you now isn’t counted either, because staying costs the same.` : ''}${S.keepHome && m.kept > 500 ? ` The ${money(m.kept)} of ${A} estate tax on the home you keep is already taken out of the ${money(m.saved)} saving.` : ''} State averages, not quotes.</p></div>`;
}
/* a slider only moves the figures; a typed number redraws the sheet, and the keyboard stays where it was */
export function refresh(typed) { const D = document.querySelector('#drawer .costs'); document.querySelectorAll('[data-sl=span]').forEach(e => { if (+e.value !== S.span) e.value = S.span; }); if (!D) return;
  if (typed) { const a = document.activeElement, k = D.contains(a) ? ['cost', 'money'].find(q => a.dataset[q]) : null, at = k && `[data-${k}="${a.dataset[k]}"]`; D.outerHTML = worksheet(); if (at) { const e = document.querySelector('#drawer ' + at); e?.focus({ preventScroll: true }); e?.select(); } return; }
  const c = cells(); D.querySelectorAll('[data-co]').forEach(e => { e.textContent = c[e.dataset.co]; });
}
/* a plain number is dollars here, and k or m work too */
export function setCost(id, text) { if (!OWN.includes(id)) return; const t = String(text).replace(/[$,\s]/g, '').toLowerCase(), q = t.match(/^(\d*\.?\d+)(k|m)?$/); if (!t) delete S.own[key(id)]; else if (q) S.own[key(id)] = Math.min(1e8, q[1] * ({ k: 1e3, m: 1e6 }[q[2]] || 1)); }

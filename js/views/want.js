import { S, name, goalText, goalOff, taxed } from '../household.js'; import { GOALS } from '../content/goals.js'; import { STATES } from '../data/states.js';
import { nothing, withBypass, stayAndPlan, federalStarts } from '../tax/couple.js'; import { hasEstate } from '../tax/state.js'; import { money, words } from '../format.js'; import { going } from './trail.js';
export const sentence = () => `${S.who === 'couple' ? 'We’re' : 'I’m'} <button class="pick" data-pick="who">${S.who === 'couple' ? 'a married couple' : 'one person'}</button> with about <button class="pick" data-pick="estate">${words(S.estate)}</button> and a home in <button class="pick" data-pick="state">${name(S.state)}</button>.`;
const bars = (a, b, h) => { const M = h.estate, one = (x, lab) => { const tax = x.total / M * 100, parts = [[x.s, 'st', name(h.state)], [x.f, 'fd', 'federal']].filter(q => q[0] > 0);
  return `<div class="col"><div class="stack"><div class="fam" style="flex:${100 - tax}"><b>${money(M - x.total)}</b><span>to your family</span></div>${parts.map(q => `<div class="tx ${q[1]}" style="flex:${q[0] / M * 100}">${q[0] / M > .045 ? `<b>${money(q[0])}</b>` : ''}</div>`).join('')}</div><div class="cl">${lab}</div></div>`; };
  return `<div class="bars">${one(a, 'Nothing changes')}${b ? one(b, b.lab) : ''}</div>`; };
export default {
  render(left, panel) {
    const n = nothing(S), b = withBypass(S), plan = stayAndPlan(S), est = hasEstate(S.state), st = name(S.state);
    left.innerHTML = `<h1>Your estate plan, <i>and everything it touches.</i></h1><p class="sent">${sentence()}</p>
      <h2 class="h-sm">What do you want the plan to do?</h2><p class="lead">Pick one or several. The next screen builds the plan around them.</p>
      <div class="goals">${GOALS.map(g => { const off = goalOff(g); return `<button class="goal" data-goal="${g.id}" aria-pressed="${S.goals.has(g.id) && !off}" ${off ? 'disabled' : ''}><i></i><span><b>${goalText(g)}</b><em>${off ? (g.id === 'state' ? `${st} has no estate or inheritance tax` : 'For couples') : '“' + g.q + '”'}</em></span></button>`; }).join('')}</div>`;
    const lines = []; if (b.b) lines.push([`A ${money(b.b)} bypass saves`, n.total - b.total]);
    if (plan.gifts) lines.push([b.b ? `That plus ${money(plan.gifts)} of gifts saves` : `Giving ${money(plan.gifts)} saves`, n.total - plan.total]); if (n.s) lines.push([`Moving saves, <button class="link sky in" data-go="move/trail">before what it costs</button>`, n.total - nothing({ ...S, state: going() }).total]);
    const where = !n.total ? (taxed() ? `No federal or ${st} tax at this size.` : `No federal tax at this size, and ${st} has no estate tax.`) : !n.f ? `All of it to ${st}. No federal tax until about ${money(Math.round(federalStarts(S) / 1e5) * 1e5)}.` : n.s ? `${money(n.s)} to ${st} and ${money(n.f)} to the IRS.` : `All of it federal. ${st} has no estate tax.`;
    panel.innerHTML = `<div class="k">${est || !taxed() ? 'Estate tax' : 'Tax'}, if nothing changes</div><div class="big">${money(n.total)}</div><p class="say">${where}</p>${bars(n, b.b ? { ...b, lab: `With a ${money(b.b)} bypass` } : null, S)}
      <dl class="ln">${lines.filter(l => l[1] > 500).map(l => `<div><dt>${l[0]}</dt><dd>${money(l[1])}</dd></div>`).join('')}</dl><p class="note">Today’s values, ${S.who === 'couple' ? 'at the second death' : 'at death'}. Each saving is measured from nothing planned.</p>`;
  },
  click(e) { const g = e.target.closest('[data-goal]'); if (!g) return false; const id = g.dataset.goal; S.goals.has(id) ? S.goals.delete(id) : S.goals.add(id); g.setAttribute('aria-pressed', S.goals.has(id)); S.focus = S.piece = null; return true; }
};

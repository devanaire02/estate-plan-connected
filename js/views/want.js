/* What you want: the household in one sentence, where its money goes if nothing changes, and the goals */
import { S, name, goalText, goalOff, taxed } from '../household.js'; import { GOALS } from '../content/goals.js';
import { nothing, withBypass, stayAndPlan, federalStarts } from '../tax/couple.js'; import { hasEstate } from '../tax/state.js'; import { money, words } from '../format.js'; import { going } from './trail.js'; import { streamHtml, streamLines } from './stream.js'; import { foot, num } from './bits.js';
export const sentence = () => `${S.who === 'couple' ? 'We’re' : 'I’m'} <button class="pick" data-pick="who">${S.who === 'couple' ? 'a married couple' : 'one person'}</button> with about <button class="pick" data-pick="estate">${words(S.estate)}</button> and a home in <button class="pick" data-pick="state">${name(S.state)}</button>.`;
export const goalRow = g => { const off = goalOff(g); return `<button class="goal" data-goal="${g.id}" aria-pressed="${S.goals.has(g.id) && !off}" ${off ? 'disabled' : ''}><i aria-hidden="true"></i><b>${goalText(g)}</b><em>${off ? (g.id === 'state' ? `${name(S.state)} has no estate or inheritance tax` : 'For couples') : '“' + g.q + '”'}</em></button>`; };
export const pickGoal = e => { const g = e.target.closest('[data-goal]'); if (!g) return false; const id = g.dataset.goal; S.goals.has(id) ? S.goals.delete(id) : S.goals.add(id); g.setAttribute('aria-pressed', S.goals.has(id)); S.focus = S.piece = null; return true; };
function panel() {
  const n = nothing(S), b = withBypass(S), plan = stayAndPlan(S), est = hasEstate(S.state), st = name(S.state), lines = []; if (b.b) lines.push([`A ${money(b.b)} bypass saves`, n.total - b.total]);
  if (plan.gifts) lines.push([b.b ? `That plus ${money(plan.gifts)} of gifts saves` : `Giving ${money(plan.gifts)} saves`, n.total - plan.total]); if (n.s) lines.push([`Moving saves, <button class="link" data-go="move/trail">before what it costs</button>`, n.total - nothing({ ...S, state: going() }).total]);
  const where = !n.total ? (taxed() ? `No federal or ${st} tax at this size.` : `No federal tax at this size, and ${st} has no estate tax.`) : !n.f ? `All of it to ${st}. No federal tax until about ${money(Math.round(federalStarts(S) / 1e5) * 1e5)}.` : n.s ? `${money(n.s)} to ${st} and ${money(n.f)} to the IRS.` : `All of it federal. ${st} has no estate tax.`;
  const bar = (lab, x) => `<div><span>${lab}</span><b>${money(x)}</b><i class="cut" style="--a:${x / n.total * 100}%"></i></div>`, rows = lines.filter(l => l[1] > 500);
  return `<p class="k">${est || !taxed() ? 'Estate tax' : 'Tax'}, if nothing changes</p>${num(money(n.total), ' tax')}<p class="say">${where}</p>${b.b ? `<div class="ba">${bar('Nothing changes', n.total)}${bar(`With a ${money(b.b)} bypass`, b.total)}</div>` : ''}
    ${rows.length ? `<dl class="ln">${rows.map(l => `<div><dt>${l[0]}</dt><dd>${money(l[1])}</dd></div>`).join('')}</dl>` : ''}<p class="note">Today’s values, ${S.who === 'couple' ? 'at the second death' : 'at death'}. Each saving is measured from nothing planned.</p>`;
}
let el;
export default {
  cls: () => 'split p-want', how: 'move',
  render(page) { el = page; page.innerHTML = `<div class="left"><p class="sent">${sentence()}</p>${streamHtml('')}<div class="ask"><p class="kicker">Your goals</p><h2>What do you want the plan to do?</h2><p class="lead">Pick one or several. The next screen builds the plan around them.</p></div><div class="goals">${GOALS.map(goalRow).join('')}</div>${foot()}</div><aside class="panel" aria-live="polite">${panel()}</aside>`; },
  lines: () => streamLines(el),
  click(e, ctx) { if (pickGoal(e)) ctx.save(); }
};

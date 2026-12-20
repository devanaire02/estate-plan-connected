/* The presentation: its own sequence, with its own rail, notes and keys. The screens are the live ones, so every number follows the situation. */
import { S, name, chosen, taxed } from '../household.js'; import { GOALS } from '../content/goals.js'; import { FIG } from '../data/federal.js'; import { nothing } from '../tax/couple.js'; import { lens } from '../content/lens.js'; import { EXPLAIN } from '../content/explain.js'; import { money } from '../format.js';
import { weave, comb, strands, place, rem } from '../silk.js'; import { mix, rnd } from '../lines.js'; import { foot, head } from './bits.js'; import { sentence, goalRow, pickGoal } from './want.js'; import { streamHtml, streamLines } from './stream.js';
import cover from './cover.js'; import built from './built.js'; import taxes from './taxes.js'; import death from './death.js'; import stay from './stay.js'; import trail, { LEGS, going, stops } from './trail.js'; import give from './give.js'; import { NEXT, dates } from './roles.js';
export const RAIL = ['Opening', 'Today', 'Goals', 'What gets built', 'Two taxes', 'First death', 'Stay or move', 'Giving', 'Next steps'];
const two = () => S.who === 'couple'; let el;
const show = (sel = '[data-i]') => el.querySelectorAll(sel).forEach(e => { e.classList.toggle('wait', +e.dataset.i > S.beat); e.classList.toggle('now', +e.dataset.i === S.beat); });
/* a screen that reveals itself a beat at a time */
const told = (cls, n, html, lines, o = {}) => ({ cls: () => `show ${cls}`, pace: 900, enter(last) { S.beat = last ? n() - 1 : 0; }, render(page) { el = page; S.beat = Math.min(S.beat, n() - 1); page.innerHTML = `<div class="left">${html()}${foot()}</div>`; show(); }, lines, beats: n, beat: () => S.beat, to(b, ctx) { S.beat = b; show(); ctx.lines('move', 950); }, ...o });

const today = told('p-today', () => 2, () => { const n = nothing(S), st = name(S.state), t = !n.total ? 'At this size, there’s no estate tax to plan around.' : !n.f ? `If nothing changes, about <b>${money(n.total)}</b> goes to ${st}.` : !n.s ? `If nothing changes, about <b>${money(n.total)}</b> goes to the IRS.` : `If nothing changes, about <b>${money(n.total)}</b> goes to tax.`;
  return `<p class="sent">${sentence()}</p>${streamHtml('tall')}<div data-i="1"><h2>${t}</h2><p class="lead">${n.total ? `Estate tax at ${two() ? 'the second death' : 'death'}, in today’s values, under ${FIG.year} rules.` : 'Cost basis and income tax matter more.'}</p></div>`; }, () => streamLines(el, S.beat > 0));

const goals = { ...told('p-goals', () => 1, () => `${head('Your goals|What do you want the plan to do?', 'Pick as many as fit.')}<div class="goals">${GOALS.map(goalRow).join('')}</div>`, () => { const box = place(el.querySelector('.goals'), el), u = rem(), w = 5 * u, rows = [...el.querySelectorAll('.goal')].map((e, i) => { const b = place(e, el), left = i % 2 === 0, on = e.getAttribute('aria-pressed') === 'true'; return { y: b.cy, ends: [left ? b.r : b.x], left, on, n: on ? strands(b.h * .5, 3) : 1, thick: b.h * .5 }; }); return weave(comb({ x: box.cx - w / 2, w, y: innerHeight, rows, R: 2.2 * u })); }),
  click(e, ctx) { if (pickGoal(e)) { ctx.lines('move', 800); ctx.save(); } } };

const rules = told('p-rules', () => lens().length, () => `${head(`Your state|What changes in ${name(S.state)}.`)}<ol class="rules">${lens().map((q, i) => `<li data-i="${i}"><span>${q[0]}</span><button class="link" data-x="${q[1]}">Explain</button></li>`).join('')}</ol>`, () => { const u = rem(), box = place(el.querySelector('.rules'), el), rows = [...el.querySelectorAll('.rules li')].map((e, i) => { const b = place(e, el); return { y: b.y + .5 * u, ends: [b.r], on: i <= S.beat, alpha: i === S.beat ? 1 : .6 }; }); return weave(comb({ x: box.x, w: 3 * u, y: box.y - 1.5 * u, rows, R: 1.6 * u, thick: .75 * u })); });

/* the silk comes back, and passes from one step to the next */
const next = told('p-next', () => NEXT.length, () => `${head('After today|One plan, carried out by one team.', 'What happens after today, and who does each part.')}<div class="nexts">${NEXT.map((q, i) => `<section data-i="${i}"><h3>${q[0]}</h3><p>${q[2]}</p><b>${q[1]}</b></section>`).join('')}</div><div class="sheetbox"></div>`, () => { const b = place(el.querySelector('.sheetbox'), el), c = place(el.querySelectorAll('.nexts section')[S.beat], el), all = S.beat === NEXT.length - 1, end = all ? innerWidth + 40 : c.r, u0 = rem();
  return weave([{ n: 304, tone: 0, alpha: .5, light: 9, spread: .5, at: (u, t) => { const x = mix(-40, all ? end : end - rnd(Math.round(u * 304)) * 7 * u0, t), s = x / innerWidth, open = .42 + .58 * Math.sin(s * 5.6 + .4) ** 2; return [x, b.cy + Math.sin(s * 7 + .4) * b.h * .13 + (u - .5) * b.h * .62 * open + Math.sin(s * 15 + u * 5) * .35 * u0, 3.4, t * 6 + u * 3]; } }]); });

const V = s => typeof s === 'function' ? s() : s;
export function screens() {
  return [
    { r: 0, tab: 'cover', view: cover, note: 'Most plans stop at the documents. Today is about what happens after they’re signed, and who makes each piece work.', x: ['stepup', 'fedExemption', 'stateTaxes'] },
    { r: 1, tab: 'want', view: today, note: 'Is this roughly right? Fix anything that’s off now. Every screen after this uses these numbers.', x: ['fedExemption', 'stateTaxes', 'deduction'] },
    { r: 2, tab: 'want', view: goals, note: 'Which of these matter most to you? The rest of the conversation follows from this.', x: ['bypass', 'grantor', 'swap'] },
    { r: 3, tab: 'built', view: built, set: () => { S.view = 'connect'; }, note: 'Each goal points to a structure. Select any piece to see who does what, and what it asks of the portfolio.', x: ['bypass', 'qtip', 'grantor', 'carryover'] },
    { r: 4, tab: 'taxes', view: taxes, set: () => { S.chart = 'bill'; }, note: 'The state tax often matters even when the federal one doesn’t.', x: ['deduction', 'fedExemption', 'stateTaxes', 'portability'] },
    { r: 4, tab: 'taxes', view: rules, note: 'Take these one at a time. Which of these surprises you?', x: [...new Set(lens().map(q => q[1]))] },
    ...(two() ? [{ r: 5, tab: 'death', view: death, note: 'Let’s walk through what actually happens at the first death, one step at a time.', x: ['bypass', 'qtip', 'stepup', ...(S.state === 'IL' ? ['survivorEx', 'steepZone', 'qtipIL'] : [])] }] : []),
    { r: 6, tab: 'move', view: stay, set: () => { S.mv = 'stay'; S.dest = going(); }, note: 'Moving is one option. Here’s what staying and planning can do first.', x: ['domicile', 'nonresident', 'stateGifts'] },
    ...(taxed() ? [{ r: 6, tab: 'move', view: trail, set: () => { S.mv = 'trail'; S.dest = going(); }, note: () => S.leg && S.leg < LEGS - 1 ? stops()[S.leg - 1].ask : S.leg ? 'Now that it’s all on the table, what would make it worth it to you?' : 'On paper it’s one number. What else would come with it?', x: ['domicile', 'nonresident', 'homeSale'] }] : []),
    { r: 7, tab: 'give', view: give, note: () => S.giveTo === 'charity' ? 'If you give, which dollars go to charity matters as much as how many.' : 'How much control are you comfortable giving up, and what would you want to be able to get back?', x: ['carryover', 'grantor', 'swap', 'hurdle', 'discount', 'qcd'] },
    { r: 8, tab: 'roles', view: next, note: 'Here’s who does what next. You’ll leave with a summary of today.', x: ['domicile', 'portability', 'swap'], more: () => `<h3>Dates that can’t slip</h3><dl class="fg">${dates().map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl>` }];
}
export const here = () => { const a = screens(); S.scr = Math.max(0, Math.min(a.length - 1, S.scr)); return a[S.scr]; };
const start = last => { const s = here(); S.focus = S.piece = null; s.set?.(); s.view.enter?.(last); };
export function turn(d) { const i = S.scr + d; if (i < 0 || i >= screens().length) return false; S.scr = i; start(d < 0); return true; }
/* Present opens on the screen that matches the page you were on, where you left it */
export function openAt(tab) { const a = screens(), i = a.findIndex(s => s.tab === tab && (tab !== 'move' || S.mv !== 'trail' || s.view === trail)); S.scr = Math.max(0, i < 0 ? a.findIndex(s => s.tab === tab) : i); start(); }
export const toRail = r => { const i = screens().findIndex(s => s.r === r); if (i >= 0) { S.scr = i; start(false); } };
/* how far along the current part is, when it takes more than one screen */
export const railNow = f => { const a = screens(), mine = a.filter(s => s.r === a[S.scr].r); return (mine.indexOf(a[S.scr]) + f) / mine.length; };
export const note = () => V(here().note);
export const more = () => { const s = here(); return `<h2>More on this screen</h2>${s.more ? s.more() : ''}<p>${V(s.note)}</p><h3>Ideas behind it</h3><div class="rel">${s.x.map(k => `<button data-x="${k}">${EXPLAIN[k].t}</button>`).join('')}</div><p><button class="link" data-leave>Open the full page</button></p>`; };

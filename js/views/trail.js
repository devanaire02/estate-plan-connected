/* The move looks like one number. One band of silk leaves with you, and its strands come loose at five stops, opened one at a time. */
import { S, name, home, paid, next } from '../household.js'; import { STATES } from '../data/states.js'; import { MOVING } from '../data/moving.js'; import { movingCosts } from '../tax/move.js'; import { nothing } from '../tax/couple.js'; import { hasEstate } from '../tax/state.js'; import { money, full, pct, longDate } from '../format.js';
import { calm, mix } from '../lines.js'; import { weave, comb, strands, place, rem } from '../silk.js'; import { foot, num, head, seg } from './bits.js';
export const LEGS = 7;
export const going = () => S.dest !== S.state ? S.dest : S.compare.find(c => c !== S.state) || (S.state === 'FL' ? 'AZ' : 'FL');
/* costs someone typed: the first four belong to the place they were typed for */
export const OWN = ['closing', 'upkeep', 'insurance', 'property', 'movers', 'pros', 'once', 'visits', 'clubs', 'yearly', 'care'];
export const key = id => OWN.indexOf(id) < 4 ? `${going()}.${id}` : id;
export const own = () => Object.fromEntries(OWN.map(id => [id, S.own[key(id)]]).filter(q => q[1] !== undefined));
export const costs = (o = own()) => movingCosts(S, going(), { home: home(), paid: paid(), next: next(), keep: S.keepHome, years: S.span, own: o });
export const span = () => `${S.span} year${S.span === 1 ? '' : 's'}`;
const two = () => S.who === 'couple', even = v => Math.abs(v) < 500, sign = v => even(v) ? 'About the same' : (v > 0 ? '+' : '−') + money(Math.abs(v));
/* n: name, d: one line, v: dollars (left out when no one can price it), year: every year, x: explainer, q: what to ask */
export function stops(m = costs()) {
  const o = own(), mine = v => `Your own estimate for ${B}${S.keepHome ? '' : `, ${money(v)} in ${A}`}`, c = going(), h = S.state, A = name(h), B = name(c), dest = STATES[c], ex = two() ? MOVING.exclusion.joint : MOVING.exclusion.single, inc = k => STATES[k].income, cap = v => v >= MOVING.insuranceNote.cover ? `, for ${money(MOVING.insuranceNote.cover)} of coverage` : '';
  return [
    { id: 'house', n: S.keepHome ? 'A second home to buy' : 'A home to sell, and one to buy', when: 'Paid once', ask: 'If you walked through the house tomorrow, what would be hardest to leave?', items: [
      ...(S.keepHome ? [{ n: `Keeping the ${A} home`, d: STATES[h].tax.length ? `${A} still taxes the share of your estate that stays there` : 'Two homes to look after', v: m.kept || undefined, late: true, x: 'nonresident' }] : [{ n: 'Selling your home', d: `Commissions average ${pct(MOVING.commission.pct)} of the price`, v: m.sell },
        m.gainTax > 500 ? { n: 'Tax on the home’s gain', d: `The first ${full(ex)} of gain is left out. The rest is taxed`, v: m.gainTax, x: 'homeSale' } : { n: 'Tax on the home’s gain', d: `None at these numbers. The first ${full(ex)} of gain is left out`, x: 'homeSale' }]),
      { n: 'Closing on the new one', d: o.closing !== undefined ? 'Your own estimate' : `Often ${MOVING.closing.range[0]}% to ${MOVING.closing.range[1]}% of the price. This uses ${MOVING.closing.pct}%`, v: m.buy },
      { n: 'Movers, repairs, furniture', d: 'And whatever it takes to feel like home', v: o.movers }] },
    { id: 'run', n: S.keepHome ? 'Two homes to run' : 'A new home to run', when: 'Every year', ask: 'Would the new home be bigger, smaller, or one more?', items: [
      { n: 'Upkeep', d: o.upkeep !== undefined ? mine(m.here.upkeep) : `Often ${MOVING.upkeep.range[0]}% to ${MOVING.upkeep.range[1]}% of the home’s value a year`, v: m.yearly.upkeep, year: true },
      { n: 'Homeowners insurance', d: o.insurance !== undefined ? mine(m.here.insurance) : `${money(m.there.insurance)} in ${B}, ${money(m.here.insurance)} in ${A}${cap(next())}`, v: m.yearly.insurance, year: true },
      { n: 'Property tax', d: o.property !== undefined ? mine(m.here.property) : `${pct(MOVING.property[c])} of value in ${B}, ${pct(MOVING.property[h])} in ${A}`, v: m.yearly.property, year: true },
      { n: 'Tax on investments', d: m.known ? (inc(c).gains || inc(h).gains ? `${B} takes ${inc(c).gains ? pct(inc(c).gains) + ' of gains' : 'nothing'}, ${A} ${inc(h).gains ? pct(inc(h).gains) : 'nothing'}` : 'Neither state taxes gains') : 'Not yet checked for both states', v: m.known ? m.yearly.income : undefined, year: true }] },
    { id: 'proof', n: STATES[h].tax.length || inc(h).top ? 'A move your old state accepts' : 'A move that counts', when: 'Before and after', ask: 'Where would you really spend most of the year?', items: [
      { n: 'Where you spend your days', d: h === 'IL' ? 'Most of your days in Illinois, and it presumes you still live there' : STATES[h].tax.length || inc(h).top ? `${A} can look at where you really spend the year` : `${B} looks at where you really spend the year`, x: 'domicile' },
      { n: 'License, voting, doctors, clubs', d: 'The everyday facts that show where home is', x: 'domicile' },
      { n: 'Documents, reviewed again', d: c === 'FL' ? 'Wills, trusts and powers of attorney, plus Florida’s homestead rules' : dest.community && two() ? `Wills, trusts and titles, plus ${B}’s community property rules` : `Wills, trusts and powers of attorney, under ${B} law`, x: c === 'FL' ? 'homestead' : dest.community && two() ? 'community' : undefined },
      { n: 'Attorney and CPA', d: 'Attorneys are licensed by state, and year one often means two state returns', v: o.pros }] },
    { id: 'life', n: 'The life you built here', when: 'From the first week', ask: 'Whose birthday would you miss first?', items: [
      { n: 'The home you raised your family in', d: 'The holidays, the kitchen table, the marks on the door frame' },
      { n: 'Family close by', d: 'Sunday dinners become flights, and visits get planned', v: o.visits, year: true },
      { n: 'Friends and community', d: 'Neighbors, clubs, your place of worship, the people who know you', v: o.clubs, year: true },
      { n: 'Doctors who know you', d: 'Medicare Advantage and drug plans depend on where you live' }] },
    { id: 'later', n: 'The years after', when: 'Later on', ask: 'If one of you were there alone, would you stay?', items: [
      { n: 'Help as you get older', d: 'Who is close enough to drive you home from the hospital', v: o.care, all: true },
      two() ? { n: 'Whoever is left', d: 'One of you could be there alone, in the newer place' } : { n: 'Being on your own there', d: 'Starting over is harder later than sooner' },
      { n: 'Moving back', d: STATES[h].tax.length ? `Come home to be near family and ${A}’s tax comes back too` : 'Coming home means paying for a move twice', back: STATES[h].tax.length ? nothing(S).total : 0 },
      { n: 'Laws that change', d: 'Either state can rewrite its rules before then' }] }];
}
const amount = i => i.v === undefined ? (i.back ? `<b class="tv">${money(i.back)}<small>again</small></b>` : '') : i.late ? `<b class="tv">${money(i.v)}<small>at death</small></b>` : `<b class="tv${even(i.v) ? ' even' : ''}">${sign(i.v)}${i.year && !even(i.v) ? '<small>a year</small>' : i.all ? '<small>in all</small>' : ''}</b>`;
const less = m => Math.abs(m.saved) < 500 ? 'No change in estate tax' : `${money(Math.abs(m.saved))} ${m.saved > 0 ? 'less' : 'more'} estate tax`, toggle = () => S.present ? '' : seg('mv', S.mv, [['map', 'Every state'], ['stay', 'Stay or move'], ['trail', 'What else moves with you']], 'View');
let el, L, P;
function body() {
  const m = costs(), A = name(S.state), B = name(going()), a = nothing(S).total, one = S.leg === 0;
  if (one) return head('On paper|It’s a simple move.', `From ${A} to ${B}, with a ${money(S.estate)} estate and nothing else planned.`, toggle()) + `<div class="hop"><div><b>${money(a)}</b><span>of estate tax in ${A}</span></div><div class="way"><strong>${less(m)}</strong><i></i></div><div><b>${money(a - m.saved)}</b><span>in ${B}</span></div></div><div class="hq"><p>One number, one signature on a new driver’s license. That’s the version people usually hear.</p>${S.present ? '' : '<button class="solid" data-leg="1">See what else moves with you</button>'}</div>`;
  return head('What moves with you|Some of this has a price. Some of it doesn’t.', '', toggle()) + `<div class="trail"><button class="from" data-leg="0"><b>${A} to ${B}</b><span>${less(m)}</span></button>${stops(m).map((s, i) => `<section class="stop" data-i="${i + 1}"><button class="sh" data-leg="${i + 1}"><b>${s.n}</b><small>${s.when}</small></button><ul>${s.items.map(q => `<li>${q.x ? `<button class="tn" data-x="${q.x}">${q.n}</button>` : `<b class="tn">${q.n}</b>`}${amount(q)}<small>${q.d}</small></li>`).join('')}</ul></section>`).join('')}
    <div class="arrive" data-i="6"><b>${B}, with everything counted</b><span>About ${money(m.upfront)} to make the move, about ${even(m.perYear) ? 'the same' : money(Math.abs(m.perYear)) + (m.perYear > 0 ? ' more' : ' less')} each year, and the parts with no price.</span></div></div>`;
}
export const field = (k, t, v) => `<label class="mi"><span>${t}</span><input data-money="${k}" inputmode="decimal" autocomplete="off" value="${full(v)}"></label>`;
/* the years someone chooses, added up: what it costs, then the state tax it spares */
const sumup = m => { const w = even(m.total) ? 'About the same as staying' : m.total > 0 ? 'More than staying' : 'Less than staying'; return `${w}, in today’s dollars${m.taxes < -500 && m.spent > 500 ? `: ${money(m.spent)} of costs, less ${money(-m.taxes)} of state tax on investments` : ''}.`; };
const over = m => `<div class="ov"><label class="sld"><span>Over ${span()} <b>${worth(m)}</b></span><input type="range" data-sl="span" min="1" max="40" value="${S.span}" aria-label="Years there"></label><p>${sumup(m)}</p><button class="link" data-costs>See each cost, or add your own</button></div>`;
export const homes = () => `${field('home', 'Your home today', home())}${S.keepHome ? '' : field('paid', 'What it cost you', paid())}${field('next', `The one in ${name(going())}`, next())}`;
const worth = m => (m.total < -500 ? '−' : '') + money(Math.abs(m.total)), keepers = () => seg('keep', S.keepHome ? 1 : 0, [[0, 'Sell it'], [1, 'Keep it too']], 'Your home today');
function side() {
  const m = costs(), B = name(going()), A = name(S.state), pl = m.planned > 500, gain = m.saved > 500, last = S.leg >= LEGS - 1, one = S.leg >= 1, yr = S.leg >= 2;
  return `<p class="k">If you moved from ${A} to</p><button class="pick to" data-pick="dest">${B}</button><p class="k gap">${gain ? 'Less estate tax' : m.saved < -500 ? 'More estate tax' : 'Change in estate tax'}</p>${num(money(Math.abs(m.saved)), (m.saved < -500 ? ' tax' : '') + (one ? ' mid' : ''))}${last && gain ? '' : `<p class="say${one ? ' sm' : ''}">${gain ? `It goes to your heirs, once, at ${two() ? 'the second death' : 'your death'}.` : `${B} wouldn’t lower the bill on this estate.`}</p>`}
    ${one ? `<dl class="ln"><div><dt>To make the move<small>yours to pay, up front</small></dt><dd>${money(m.upfront)}</dd></div>${yr ? `<div><dt>Each year after<small>${even(m.perYear) ? 'compared with staying' : m.perYear > 0 ? 'more than staying' : 'less than staying'}</small></dt><dd>${even(m.perYear) ? 'No change' : money(Math.abs(m.perYear))}</dd></div>` : ''}${S.leg >= 4 ? `<div><dt>Home, family, friends</dt><dd class="txt">No price</dd></div>` : ''}</dl>${yr ? over(m) : ''}` : ''}
    ${pl && gain && (!one || last) ? `<h3>${last ? 'Set against staying and planning' : 'Or stay, and plan'}</h3><dl class="ln"><div><dt>Staying and planning saves</dt><dd>${money(m.planned)}</dd></div><div><dt>Moving adds to that</dt><dd>${money(Math.max(0, m.beyond))}</dd></div></dl>` : ''}
    ${last && gain ? `<div class="sum"><div class="pt">The saving goes to your heirs. The move is yours to live.</div></div>` : ''}
    ${one ? S.present && S.leg > 2 ? '' : last ? `<div class="hm"><span>Your home</span>${keepers()}</div>` : `<h3 class="end">The homes in this example</h3><div class="mis">${homes()}</div>${keepers()}` : `<p class="note">Estate tax only, in today’s values. Federal tax is the same in every state.</p>`}`;
}
function paint() { L.querySelectorAll('[data-i]').forEach(e => { e.classList.toggle('on', +e.dataset.i <= S.leg); e.classList.toggle('now', +e.dataset.i === S.leg); }); L.querySelector('.trail')?.classList.toggle('all', S.leg >= LEGS - 1); }
const src = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const note = () => S.leg === 0 ? 'Compares the estate tax bill in each state with nothing else planned. The federal tax doesn’t change with a move.' : `State averages, not quotes. Sources: ${src('commissions', MOVING.commission.u)}, ${src('closing costs', MOVING.closing.u)}, ${src('upkeep, a rule of thumb', MOVING.upkeep.u)}, ${src('insurance', MOVING.insuranceNote.u)}, ${src('property tax', MOVING.propertyNote.u)}, ${src('the home-sale exclusion', MOVING.exclusion.u)}${S.state === 'IL' ? `, ${src('Illinois residency', MOVING.residency.IL.u)}` : ''} and ${src('Medicare', MOVING.medicare.u)}. Upkeep uses ${MOVING.upkeep.pct}%. Income tax assumes ${pct(MOVING.investIncome)} of the estate is taxable investment income each year. Checked ${longDate(MOVING.checked)}.`;
export default {
  cls: () => `split p-trail${S.leg ? '' : ' simple'}${S.present ? ' show' : ''}`, how: 'move', pace: 1000, enter(last) { if (last !== undefined) S.leg = last ? LEGS - 1 : 0; },
  render(page) { el = page; page.innerHTML = `<div class="left">${body()}${foot(S.present && S.leg ? '' : note())}</div><aside class="panel" aria-live="polite">${side()}</aside>`; L = page.querySelector('.left'); P = page.querySelector('.panel'); paint(); },
  lines() {
    const u0 = rem(); if (S.leg === 0) { const w = place(L.querySelector('.way i'), el), T = Math.min(w.h * .74, 5.4 * u0); return weave([{ n: strands(T, 2.5), tone: 0, alpha: .85, light: 8, spread: .5, at: (u, t) => [mix(w.x, w.r, t), w.cy + (u - .5) * T * mix(1, .72, Math.sin(Math.PI * t)) + Math.sin(t * 6.28) * w.h * .07, Math.sin(Math.PI * t) * 3, t * 6 + u * 2.4] }]); }
    const t = place(L.querySelector('.trail'), el), f = place(L.querySelector('.from'), el), rows = [...L.querySelectorAll('.stop')].map((e, i) => ({ y: place(e, el).y + .5 * u0, ends: [...e.querySelectorAll('li')].map(q => place(q, el).r), on: S.leg > i })), a = place(L.querySelector('.arrive'), el); rows.push({ y: a.y + .5 * u0, ends: [a.r], on: S.leg >= LEGS - 1 }); return weave(comb({ x: t.x + .3 * u0, w: 3.5 * u0, y: f.cy, rows, R: 1.5 * u0, thick: .85 * u0 }));
  },
  beats: () => LEGS, beat: () => S.leg,
  to(b, ctx) { const was = S.leg; S.leg = Math.max(0, Math.min(LEGS - 1, b)); if (!was !== !S.leg) return 'turn'; paint(); P.classList.add('out'); setTimeout(() => { P.innerHTML = side(); P.classList.remove('out'); ctx.link(); }, calm ? 0 : 200); ctx.lines('move', 950); const e = L.querySelector('.arrive.now,.stop.now'), q = e?.getBoundingClientRect(), box = el.getBoundingClientRect(); if (q && (q.bottom > box.bottom - 8 || q.top < box.top)) e.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); },
  full(ctx) { return this.to(LEGS - 1, ctx); },
  live() { const m = costs(), e = P.querySelector('.ov'); if (!e) return; e.querySelector('span').innerHTML = `Over ${span()} <b>${worth(m)}</b>`; e.querySelector('p').textContent = sumup(m); },
  click(e, ctx) { const q = s => e.target.closest(s), g = q('button[data-leg]'), k = q('[data-keep]'); if (g) return this.to(+g.dataset.leg, ctx); if (k) { S.keepHome = k.dataset.keep === '1'; return 'move'; } }
};

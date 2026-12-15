/* The move looks like one number. The trail shows what it connects to: five stops, opened one at a time. */
import { S, name, home, paid, next } from '../household.js'; import { STATES } from '../data/states.js'; import { MOVING } from '../data/moving.js'; import { movingCosts } from '../tax/move.js'; import { nothing } from '../tax/couple.js'; import { hasEstate } from '../tax/state.js'; import { money, full, pct, longDate } from '../format.js';
export const LEGS = 7;
export const going = () => S.dest !== S.state ? S.dest : S.compare.find(c => c !== S.state) || (S.state === 'FL' ? 'AZ' : 'FL');
export const costs = () => movingCosts(S, going(), { home: home(), paid: paid(), next: next(), keep: S.keepHome });
const two = () => S.who === 'couple', even = v => Math.abs(v) < 500, sign = v => even(v) ? 'About the same' : (v > 0 ? '+' : '−') + money(Math.abs(v));
/* n: name, d: one line, v: dollars (left out when no one can price it), year: every year, x: explainer, q: what to ask */
export function stops(m = costs()) {
  const c = going(), h = S.state, A = name(h), B = name(c), dest = STATES[c], ex = two() ? MOVING.exclusion.joint : MOVING.exclusion.single, inc = k => STATES[k].income, cap = v => v >= MOVING.insuranceNote.cover ? `, for ${money(MOVING.insuranceNote.cover)} of coverage` : '';
  return [
    { id: 'house', n: S.keepHome ? 'A second home to buy' : 'A home to sell, and one to buy', when: 'Paid once', ask: 'If you walked through the house tomorrow, what would be hardest to leave?', items: [
      ...(S.keepHome ? [{ n: `Keeping the ${A} home`, d: STATES[h].tax.length ? `${A} still taxes the share of your estate that stays there` : 'Two homes to look after', v: m.kept || undefined, late: true, x: 'nonresident' }] : [{ n: 'Selling your home', d: `Commissions average ${pct(MOVING.commission.pct)} of the price`, v: m.sell },
        m.gainTax > 500 ? { n: 'Tax on the home’s gain', d: `The first ${full(ex)} of gain is left out. The rest is taxed`, v: m.gainTax, x: 'homeSale' } : { n: 'Tax on the home’s gain', d: `None at these numbers. The first ${full(ex)} of gain is left out`, x: 'homeSale' }]),
      { n: 'Closing on the new one', d: `Often ${MOVING.closing.range[0]}% to ${MOVING.closing.range[1]}% of the price. This uses ${MOVING.closing.pct}%`, v: m.buy },
      { n: 'Movers, repairs, furniture', d: 'And whatever it takes to feel like home' }] },
    { id: 'run', n: S.keepHome ? 'Two homes to run' : 'A new home to run', when: 'Every year', ask: 'Would the new home be bigger, smaller, or one more?', items: [
      { n: 'Upkeep', d: `Often ${MOVING.upkeep.range[0]}% to ${MOVING.upkeep.range[1]}% of the home’s value a year`, v: m.yearly.upkeep, year: true },
      { n: 'Homeowners insurance', d: `${money(m.there.insurance)} in ${B}, ${money(m.here.insurance)} in ${A}${cap(next())}`, v: m.yearly.insurance, year: true },
      { n: 'Property tax', d: `${pct(MOVING.property[c])} of value in ${B}, ${pct(MOVING.property[h])} in ${A}`, v: m.yearly.property, year: true },
      { n: 'Tax on investments', d: m.known ? (inc(c).gains || inc(h).gains ? `${B} takes ${inc(c).gains ? pct(inc(c).gains) + ' of gains' : 'nothing'}, ${A} ${inc(h).gains ? pct(inc(h).gains) : 'nothing'}` : 'Neither state taxes gains') : 'Not yet checked for both states', v: m.known ? m.yearly.income : undefined, year: true }] },
    { id: 'proof', n: STATES[h].tax.length || inc(h).top ? 'A move your old state accepts' : 'A move that counts', when: 'Before and after', ask: 'Where would you really spend most of the year?', items: [
      { n: 'Where you spend your days', d: h === 'IL' ? 'Most of your days in Illinois, and it presumes you still live there' : STATES[h].tax.length || inc(h).top ? `${A} can look at where you really spend the year` : `${B} looks at where you really spend the year`, x: 'domicile' },
      { n: 'License, voting, doctors, clubs', d: 'The everyday facts that show where home is', x: 'domicile' },
      { n: 'Documents, reviewed again', d: c === 'FL' ? 'Wills, trusts and powers of attorney, plus Florida’s homestead rules' : dest.community && two() ? `Wills, trusts and titles, plus ${B}’s community property rules` : `Wills, trusts and powers of attorney, under ${B} law`, x: c === 'FL' ? 'homestead' : dest.community && two() ? 'community' : undefined },
      { n: 'Attorney and CPA', d: 'Attorneys are licensed by state, and year one often means two state returns' }] },
    { id: 'life', n: 'The life you built here', when: 'From the first week', ask: 'Whose birthday would you miss first?', items: [
      { n: 'The home you raised your family in', d: 'The holidays, the kitchen table, the marks on the door frame' },
      { n: 'Family close by', d: 'Sunday dinners become flights, and visits get planned' },
      { n: 'Friends and community', d: 'Neighbors, clubs, your place of worship, the people who know you' },
      { n: 'Doctors who know you', d: 'Medicare Advantage and drug plans depend on where you live' }] },
    { id: 'later', n: 'The years after', when: 'Later on', ask: 'If one of you were there alone, would you stay?', items: [
      { n: 'Help as you get older', d: 'Who is close enough to drive you home from the hospital' },
      two() ? { n: 'Whoever is left', d: 'One of you could be there alone, in the newer place' } : { n: 'Being on your own there', d: 'Starting over is harder later than sooner' },
      { n: 'Moving back', d: STATES[h].tax.length ? `Come home to be near family and ${A}’s tax comes back too` : 'Coming home means paying for a move twice', back: STATES[h].tax.length ? nothing(S).total : 0 },
      { n: 'Laws that change', d: 'Either state can rewrite its rules before then' }] }];
}
const amount = i => i.v === undefined ? (i.back ? `<b class="tv">${money(i.back)}<small>again</small></b>` : '') : i.late ? `<b class="tv">${money(i.v)}<small>at death</small></b>` : `<b class="tv${i.v < -500 ? ' less' : ''}${even(i.v) ? ' even' : ''}">${sign(i.v)}${i.year && !even(i.v) ? '<small>a year</small>' : ''}</b>`;
const less = m => Math.abs(m.saved) < 500 ? 'No change in estate tax' : `${money(Math.abs(m.saved))} ${m.saved > 0 ? 'less' : 'more'} estate tax`;
const tag = (c, big, vt) => `<span class="plate${big ? ' to' : ''}"${vt ? ` style="view-transition-name:${vt}"` : ''}>${c}</span>`;
let L, P;
function hop(m) {
  const a = nothing(S).total, b = a - m.saved, A = name(S.state), B = name(going());
  return `<div class="hop" aria-label="${A} to ${B}: ${less(m)}"><div class="hs">${tag(S.state, 0, 'plA')}<b>${money(a)}</b><span>of estate tax in ${A}</span></div><div class="ha"><strong style="view-transition-name:plN">${less(m)}</strong><svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 20H388" pathLength="1"/></svg><svg class="hd" viewBox="0 0 20 40" aria-hidden="true"><path d="M3 5 17 20 3 35"/></svg></div><div class="hs">${tag(going(), 1, 'plB')}<b>${money(b)}</b><span>in ${B}</span></div></div>`;
}
function page(anim) {
  const m = costs(), st = stops(m), A = name(S.state), B = name(going()), simple = S.leg === 0, up = m.upfront;
  L.innerHTML = `<div class="vh"><div><h2>${simple ? 'On paper, it’s <i>a simple move.</i>' : 'Some of this has a price. <i>Some of it doesn’t.</i>'}</h2>${simple ? `<p class="lead">From ${A} to ${B}, with a ${money(S.estate)} estate and nothing else planned.</p>` : ''}</div>${toggle()}</div>
    <div class="trail${simple ? ' simple' : ''}" id="trail" data-leg="${S.leg}">${hop(m)}${simple ? `<div class="hq"><p>One number, one signature on a new driver’s license. That’s the version people usually hear.</p><button class="solid-b" data-leg="1">See what else moves with you</button></div>` : `<svg class="road" id="road" aria-hidden="true"></svg>
      ${st.map((s, i) => `<section class="stop" data-i="${i + 1}"><button class="sh" data-leg="${i + 1}"><i class="nd"></i><span><b>${s.n}</b><small>${s.when}</small></span></button><ul>${s.items.map(q => `<li><i class="sk"></i><span>${q.x ? `<button class="tn" data-x="${q.x}">${q.n}</button>` : `<b class="tn">${q.n}</b>`}<small>${q.d}</small></span>${amount(q)}</li>`).join('')}</ul></section>`).join('')}
      <div class="arrive"><i class="nd"></i>${tag(going(), 1)}<p><b>${B}, with everything counted</b><span>About ${money(up)} to make the move, about ${even(m.perYear) ? 'the same' : money(Math.abs(m.perYear)) + (m.perYear > 0 ? ' more' : ' less')} each year, and the parts with no price.</span></p></div>`}</div>`;
  road(anim); paint();
}
export const toggle = () => `<div class="seg" role="group" aria-label="View"><button data-mv="map" aria-pressed="${S.mv === 'map'}">Every state</button><button data-mv="stay" aria-pressed="${S.mv === 'stay'}">Stay or move</button><button data-mv="trail" aria-pressed="${S.mv === 'trail'}">What else moves with you</button></div>`;
function road(anim) {
  const box = L.querySelector('#trail'), svg = L.querySelector('#road'); if (!svg) return; const B = box.getBoundingClientRect(), at = e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2 - B.left, q.top + q.height / 2 - B.top]; }; svg.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`);
  const u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 10, pl = box.querySelector('.hop .plate').getBoundingClientRect(), pts = [[at(box.querySelector('.stop .nd'))[0], pl.bottom - B.top + 6 * u], ...[...box.querySelectorAll('.stop .nd, .arrive .nd')].map(at)]; let out = '';
  pts.slice(1).forEach((q, i) => { const a = pts[i], h = q[1] - a[1], w = (i % 2 ? -1 : 1) * Math.min(26 * u, h * .22), d = `M${a[0]} ${a[1]}C${a[0] + w} ${a[1] + h * .36} ${q[0] + w} ${a[1] + h * .64} ${q[0]} ${q[1]}`; out += `<path class="bed" d="${d}"/><path class="way" data-i="${i + 1}" pathLength="1" d="${d}"/>`; });
  box.querySelectorAll('.stop').forEach(s => { const a = at(s.querySelector('.nd')), hd = s.querySelector('.sh').getBoundingClientRect().right - B.left + 4 * u; s.querySelectorAll('.sk').forEach(k => { const q = at(k), y0 = a[1], far = q[0] > hd + 120 * u; if (far) return; const mx = (q[0] - hd) * .5; out += `<path class="tw" data-i="${s.dataset.i}" pathLength="1" d="M${hd} ${y0}C${hd + mx} ${y0} ${q[0] - mx} ${q[1]} ${q[0]} ${q[1]}"/>`; }); });
  svg.innerHTML = out; if (!anim) svg.querySelectorAll('[data-i]').forEach(e => e.classList.toggle('on', +e.dataset.i <= S.leg));
}
function paint() {
  const box = L.querySelector('#trail'); if (!box) return; box.dataset.leg = S.leg; requestAnimationFrame(() => box.querySelectorAll('[data-i]').forEach(e => e.classList.toggle('on', +e.dataset.i <= S.leg))); box.querySelector('.arrive')?.classList.toggle('on', S.leg >= LEGS - 1); box.querySelectorAll('.stop').forEach(e => e.classList.toggle('now', +e.dataset.i === S.leg)); side();
}
const field = (k, t, v) => `<label class="mi"><span>${t}</span><input data-money="${k}" inputmode="decimal" autocomplete="off" value="${full(v)}"></label>`;
function side() {
  const m = costs(), B = name(going()), A = name(S.state), pl = m.planned > 500, gain = m.saved > 500, last = S.leg >= LEGS - 1, one = S.leg >= 1, yr = S.leg >= 2;
  P.innerHTML = `<div class="k">If you moved from ${A} to</div><button class="pick light" data-pick="dest">${B}</button><div class="k gap">${gain ? 'Less estate tax' : m.saved < -500 ? 'More estate tax' : 'Change in estate tax'}</div><div class="big ${m.saved < -500 ? 'org' : 'sky'}${one ? ' mid' : ''}">${money(Math.abs(m.saved))}</div><p class="say${one ? ' sm' : ''}">${gain ? `It goes to your heirs, once, at ${two() ? 'the second death' : 'your death'}.` : `${B} wouldn’t lower the bill on this estate.`}</p>
    ${one ? `<dl class="ln"><div><dt>To make the move<small>yours to pay, up front</small></dt><dd>${money(m.upfront)}</dd></div>${yr ? `<div><dt>Each year after<small>${even(m.perYear) ? 'compared with staying' : m.perYear > 0 ? 'more than staying' : 'less than staying'}</small></dt><dd${m.perYear < -500 ? ' class="sky"' : ''}>${even(m.perYear) ? 'No change' : money(Math.abs(m.perYear))}</dd></div>` : ''}${S.leg >= 4 ? `<div><dt>Home, family, community, care</dt><dd class="txt">No price</dd></div>` : ''}</dl>` : ''}
    ${pl && gain && (!one || last) ? `<h3>${last ? 'Set against staying and planning' : 'Or stay, and plan'}</h3><dl class="ln"><div><dt>Staying and planning saves</dt><dd>${money(m.planned)}</dd></div><div><dt>Moving adds to that</dt><dd>${money(Math.max(0, m.beyond))}</dd></div></dl>` : ''}
    ${last && gain ? `<div class="sum"><div class="pt">The saving goes to your heirs. The move is yours to live.</div></div>` : ''}
    ${one ? `<h3 class="${last ? '' : 'end'}">The homes in this example</h3><div class="mis">${field('home', 'Your home today', home())}${S.keepHome ? '' : field('paid', 'What it cost you', paid())}${field('next', `The one in ${B}`, next())}</div><div class="seg dark" role="group" aria-label="Your home today"><button data-keep="0" aria-pressed="${!S.keepHome}">Sell it</button><button data-keep="1" aria-pressed="${S.keepHome}">Keep it too</button></div>` : `<p class="note">Estate tax only, in today’s values. Federal tax is the same in every state.</p>`}`;
}
const hopTo = n => { const was = S.leg; S.leg = Math.max(0, Math.min(LEGS - 1, n)); if ((was === 0) !== (S.leg === 0)) { const go = () => page(true); if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(go); else go(); } else { paint(); seen(); } };
const seen = () => { const e = L.querySelector(S.leg >= LEGS - 1 ? '.arrive' : '.stop.now'); if (!e) return; const q = e.getBoundingClientRect(), lim = Math.min(innerHeight, (L.closest('.p-sheet')?.getBoundingClientRect().bottom) || innerHeight); if (q.bottom > lim - 12 || q.top < 60) e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
const src = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
export default {
  render(l, p) { L = l; P = p; page(S.leg === 1); }, resize() { road(); paint(); },
  foot: () => S.leg === 0 ? 'Compares the estate tax bill in each state with nothing else planned. The federal tax doesn’t change with a move.' : `State averages, not quotes. Sources: ${src('commissions', MOVING.commission.u)}, ${src('closing costs', MOVING.closing.u)}, ${src('upkeep, a rule of thumb', MOVING.upkeep.u)}, ${src('insurance', MOVING.insuranceNote.u)}, ${src('property tax', MOVING.propertyNote.u)}, ${src('the home-sale exclusion', MOVING.exclusion.u)}${S.state === 'IL' ? `, ${src('Illinois residency', MOVING.residency.IL.u)}` : ''} and ${src('Medicare', MOVING.medicare.u)}. Upkeep uses ${MOVING.upkeep.pct}%. Income tax assumes ${pct(MOVING.investIncome)} of the estate is taxable investment income each year. Checked ${longDate(MOVING.checked)}.`,
  click(e) { const q = s => e.target.closest(s), g = q('[data-leg]'), k = q('[data-keep]'); if (g && g.tagName === 'BUTTON') { hopTo(+g.dataset.leg); return false; } if (k) { S.keepHome = k.dataset.keep === '1'; return true; } return false; },
  step(d) { const n = S.leg + d; if (n < 0 || n >= LEGS) return false; hopTo(n); return true; }, full() { hopTo(LEGS - 1); }
};

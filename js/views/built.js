/* What gets built: goals on the left, the pieces they call for, and the lines between them. Then the same pieces by where they sit, which decides how they're taxed. */
import { S, name, chosen, goalText, goalOff, pieces, pieceName, taxed } from '../household.js'; import { GOALS } from '../content/goals.js'; import { ROLES, PAYS } from '../content/pieces.js'; import { STATES } from '../data/states.js';
import { hasEstate, hasInherit } from '../tax/state.js'; import { nothing, withBypass, stayAndPlan, perFiveGiven } from '../tax/couple.js'; import { money } from '../format.js'; import { basisBar } from '../svg.js'; import { N, M, mix, ez, clamp, rnd, pass, calm } from '../lines.js'; import { weave, place, rem, strands } from '../silk.js'; import { foot, num, head, seg } from './bits.js';
const role = k => ROLES[k].replace('Your advisor team', 'Advisor team'), low = s => s.startsWith('CPA') ? s : s[0].toLowerCase() + s.slice(1);
const saving = p => { if (!hasEstate(S.state)) return null; if (p.id === 'ab') { const v = nothing(S).total - withBypass(S).total; return v > 500 ? [money(v), `less ${name(S.state)} tax`] : null; }
  if (p.five) { const v = perFiveGiven(S); return v > 500 ? [money(v), 'less, per $5M'] : null; } return null; };
let el, L, P, hot = null, wait = 0;
const toggle = () => S.present ? '' : seg('view', S.view, [['connect', 'What each goal builds'], ['rooms', 'Where each piece sits']], 'View'), roomy = () => S.view === 'rooms' && !S.present;

function body() {
  const list = pieces(), on = chosen(), dense = list.length > 9;
  L.classList.toggle('dense', dense); L.classList.toggle('packed', S.present && list.length > 13); L.innerHTML = `${head('What gets built|Each goal, and what connects to what.', S.present ? '' : 'Select a goal to follow its lines. Select a piece to see what it does.', toggle())}
    <div class="conn"><div class="cg"><div class="chd">Your goals</div>${GOALS.map(g => { const sel = on.includes(g); return `<div class="cgoal${sel ? ' on' : ''}" data-g="${g.id}"><button data-cgoal="${g.id}" ${goalOff(g) ? 'disabled' : ''} aria-pressed="${sel && S.focus === g.id}">${sel ? '' : '<span class="plus" aria-hidden="true">+</span>'}<span>${goalText(g)}</span></button>${sel ? `<button class="rm" data-drop="${g.id}" aria-label="Remove ${goalText(g)}">×</button>` : ''}</div>`; }).join('')}</div>
    <div class="cp"><div class="crow chd"><span>What gets built</span><span>Its tax bill</span><span>Cost basis</span><span>Who leads</span></div>${list.length ? list.map(({ p, hits }) => `<button class="crow piece" data-p="${p.id}" data-hits="${hits.join(' ')}"><span><b class="pn">${pieceName(p)}</b><small>${p.when}</small></span><span><b>${p.who}</b><small>${p.form || ''}</small></span><span>${basisBar(p.basis)}<small>${p.bl}</small></span><span><b>${role(p.lead)}</b><small>with ${p.sup.slice(0, 2).map(k => low(role(k))).join(', ')}</small></span></button>`).join('') : '<p class="empty">Pick a goal on the left to see what gets built.</p>'}</div></div>
    ${foot()}`;
}
/* ---- by where it sits: inside the estate, taxed by the state only, or outside ---- */
function rooms() {
  const list = pieces(), st = name(S.state), est = hasEstate(S.state), inh = hasInherit(S.state) && !est, by = k => list.filter(x => x.p.room === k), ab = list.find(x => x.p.id === 'ab'), rlt = list.find(x => x.p.id === 'rlt'), mid = by('state'), out = by('out'), dth = out.filter(x => x.p.door === 'death'), now = out.filter(x => x.p.door === 'now'), inside = by('in').filter(x => x.p.id !== 'rlt'), ch = by('charity'), paper = by('paper');
  const card = ({ p, hits }, o = {}) => { const v = o.plain ? null : saving(p); return `<button class="rc piece" data-p="${p.id}" data-hits="${hits.join(' ')}"${o.door ? ` data-door="${o.door}"` : ''}><span><b class="pn">${o.n || pieceName(p)}</b><small>${o.line || p.line}</small><small>${PAYS[p.id]}, ${low(role(p.lead))} leads</small></span>${v ? `<em><b>${v[0]}</b>${v[1]}</em>` : ''}</button>`; };
  const facts = (a, b, c) => `<dl class="facts"><div><dt>Federal tax</dt><dd>${a}</dd></div>${taxed() ? `<div><dt>${st} tax</dt><dd>${b}</dd></div>` : ''}<div><dt>New basis</dt><dd>${c}</dd></div></dl>`, top = (c, t, f) => `<div class="rh ${c}"><h3>${t}</h3>${f}</div>`, base = rlt ? rlt.p.n : 'What you own today';
  L.classList.toggle('many', now.length > 4); L.innerHTML = `${head('Through the doors|Where something sits decides <b>how it’s taxed</b>.', 'Moving a piece through a door changes which taxes reach it.', toggle())}
    <div class="chips"><span>Showing</span>${chosen().map(g => `<button class="chip" data-cgoal="${g.id}">${goalText(g)}</button>`).join('')}</div>
    <div class="rooms${mid.length ? '' : ' two'}">${top('a', 'Inside your estate', facts('Yes', inh ? 'When heirs inherit' : 'Yes', 'Yes, at each death'))}${mid.length ? top('b', `${st} only`, facts('No', 'Yes', 'First death only')) : ''}${top('c', taxed() && !inh ? 'Outside both' : 'Outside your estate', facts('No', inh ? 'Depends on the piece' : 'No', 'Keeps its old basis'))}
      <${rlt ? `button data-p="rlt" data-hits="${rlt.hits.join(' ')}"` : 'div'} class="base${rlt ? ' piece' : ''}"><b class="pn">${base}</b><small>${rlt ? rlt.p.line : 'In your names, or a living trust'}</small><strong>${money(S.estate)}</strong><small>Everything starts here</small></${rlt ? 'button' : 'div'}>
      <div class="stack in">${ab ? card(ab, { n: 'Marital trust', line: 'Filled last, spent first', plain: true }) : ''}${inside.map(x => card(x)).join('')}</div>
      ${mid.length ? `<div class="stack mid">${mid.map(x => card(x, { door: 'mid' })).join('')}</div>` : ''}
      <div class="stack death">${dth.map(x => card(x, { n: 'Bypass trust', door: 'death', line: est ? `Filled with ${money(STATES[S.state].estate.ex)} at the first death` : 'Filled at the first death' })).join('')}</div><div class="stack now">${now.map(x => card(x, { door: 'now' })).join('')}${!out.length ? '<p class="empty">Nothing here yet. Add a goal that moves something out.</p>' : ''}</div><div class="walls" aria-hidden="true"></div></div>
    ${ch.length ? `<div class="below"><p><b>To charity</b>No estate tax, and no one owes tax on the gain</p><div>${ch.map(x => card(x)).join('')}</div></div>` : ''}
    ${paper.length ? `<div class="below paper"><p><b>Paperwork that makes it work</b></p><div>${paper.map(({ p, hits }) => `<button class="piece pw" data-p="${p.id}" data-hits="${hits.join(' ')}"><b class="pn">${p.n}</b><small>${p.when}</small></button>`).join('')}</div></div>` : ''}${foot()}`;
  walls();
}
/* the walls between the rooms, with an opening wherever something passes through */
function doors() {
  const box = place(L.querySelector('.rooms'), el), u = rem(), c = s => { const e = L.querySelector(s); return e && place(e, el); }, three = !!L.querySelector('.stack.mid'), a = c('.rh.a'), b = c('.rh.b'), o = c('.rh.c'), base = c('.base'), w = three ? [(a.r + b.x) / 2, (b.r + o.x) / 2 - 1.6 * u] : [(a.r + o.x) / 2], d = c('.stack.death .piece'), n = c('.stack.now .piece'), m = c('.stack.mid .piece');
  return { box, u, w, base, ways: [d && { id: 'death', y: d.cy, w, tag: 'At the first death' }, m && { id: 'mid', y: m.cy, w: [w[0]] }, n && { id: 'now', y: n.cy, w, tag: 'Gifts, now' }].filter(Boolean) }; }
function walls() { const { box, u, w, ways } = doors(), h = 1.7 * u; let s = ''; w.forEach(x => { let y = box.y; const seg = (a, b) => { if (b - a > 2) s += `<i style="left:${x - box.x}px;top:${a - box.y}px;height:${b - a}px"></i>`; }; ways.filter(q => q.w.includes(x)).sort((p, q) => p.y - q.y).forEach(q => { seg(y, q.y - h); y = q.y + h; }); seg(y, box.b); });
  ways.filter(q => q.tag).forEach(q => { s += `<span style="left:${w[0] - box.x + 1.1 * u}px;top:${q.y - Math.min(1.3 * u, L.querySelectorAll(`.piece[data-door="${q.id}"]`).length * .75 * u) - .3 * u - box.y}px">${q.tag}</span>`; }); L.querySelector('.walls').innerHTML = s; }
function roomLines() {
  const { u, w, base, ways } = doors(), g = []; const pc = S.piece, f = S.focus, cards = ways.flatMap(q => [...L.querySelectorAll(`.piece[data-door="${q.id}"]`)].map(e => ({ q, b: place(e, el), on: !(f || pc) || (pc ? e.dataset.p === pc : e.dataset.hits.split(' ').includes(f)) }))); if (!cards.length) return weave([]); const n = cards.map(k => strands(Math.min(k.b.h * .6, 2.4 * u), 3));
  cards.forEach((k, i) => { const mine = cards.filter(x => x.q === k.q), m = mine.indexOf(k), lane = Math.min(2.6 * u, mine.length * 1.5 * u), land = Math.min(k.b.h * .6, 2.4 * u), x1 = w[0] - .6 * u, x2 = k.q.w.at(-1) + .4 * u, inn = (v) => base.y + base.h * (.2 + .6 * (i + v) / cards.length); g.push({ n: n[i], tone: k.on ? 0 : 2, alpha: k.on ? .9 : .45, light: k.on ? 5 : 0, delay: i / cards.length * .5, spread: .2, at: (v, t) => { const x = mix(base.r, k.b.x, t), ly = k.q.y + ((m + v) / mine.length - .5) * lane, y = x < x1 ? mix(inn(v), ly, ez(clamp((x - base.r) / (x1 - base.r)))) : x > x2 ? mix(ly, k.b.cy + (v - .5) * land, ez(clamp((x - x2) / (k.b.x - x2)))) : ly; return [x, y, Math.sin(Math.PI * t) * 1.6, t * 6 + v * 2]; } }); }); return weave(g);
}
/* one bundle of lines for every goal-and-piece pair */
function lines() {
  const D = el.scrollTop, box = e => { const r = e.getBoundingClientRect(); return { x: r.left, r: r.right, h: r.height, c: r.top + D + r.height / 2 }; }, list = pieces(), links = chosen().flatMap(g => { const mine = list.filter(x => x.hits.includes(g.id)); return mine.map((x, k) => ({ g: g.id, p: x.p.id, out: (k + .5) / mine.length - .5, at: x.hits.indexOf(g.id), of: x.hits.length })); });
  if (!links.length) return (i, set) => { for (let j = 0; j < M; j++) set(j, 0, -50); return { alpha: 0 }; };
  const u = parseFloat(getComputedStyle(document.documentElement).fontSize), per = N / links.length, pos = links.map(k => [box(L.querySelector(`.cgoal[data-g="${k.g}"]`)), box(L.querySelector(`.piece[data-p="${k.p}"]`))]), pc = S.piece || (hot && hot.p), g = !S.piece && (S.focus || (hot && hot.g)), lit = k => !pc && !g || (pc ? k.p === pc : k.g === g);
  return (i, set) => { const k = Math.min(links.length - 1, Math.floor(i / per)), q = links[k], [a, b] = pos[k], v = (i - k * per) / per - .5, on = lit(q), y0 = a.c + q.out * a.h * .64 + v * Math.min(5, a.h * .6 / links.length * 2), land = Math.min(b.h * .74, 3.6 * u), y1 = b.c + ((q.at + .5) / q.of - .5) * land + v * land / q.of * .86;
    for (let j = 0; j < M; j++) { const t = j / (M - 1), e = ez(clamp(t * 1.06 - .03)), bow = Math.sin(Math.PI * t); set(j, mix(a.r, b.x, t), mix(y0, y1, e) + v * bow * 20 * Math.cos(t * 5 + k)); }
    return { tone: on ? 0 : 2, alpha: on ? Math.min(.95, .62 * Math.max(1, Math.sqrt(links.length / 9))) : .16, width: 1, light: on && Math.floor(i % per) % 9 === 4 ? pass(.16 + rnd(i) * .07) : 0, phase: rnd(i), delay: k / links.length }; };
}
function paint() {
  const f = S.focus, pc = S.piece; el.classList.toggle('focusing', !!(f || pc)); const hitP = e => pc ? e.dataset.p === pc : e.dataset.hits.split(' ').includes(f), served = pc ? pieces().find(x => x.p.id === pc).hits : [f];
  L.querySelectorAll('.piece').forEach(e => { e.classList.toggle('lit', !!(f || pc) && hitP(e)); e.setAttribute('aria-pressed', pc === e.dataset.p); });
  L.querySelectorAll('.cgoal').forEach(e => { e.classList.toggle('lit', served.includes(e.dataset.g)); e.querySelector('button').setAttribute('aria-pressed', f === e.dataset.g); });
  L.querySelectorAll('.chip').forEach(e => { e.classList.toggle('lit', served.includes(e.dataset.cgoal)); e.setAttribute('aria-pressed', f === e.dataset.cgoal); });
}

/* ---- the panel follows the focus ---- */
function panel() {
  const list = pieces(), g = GOALS.find(x => x.id === S.focus), pc = list.find(x => x.p.id === S.piece), st = name(S.state);
  if (pc) { const p = pc.p, v = saving(p); return `<div class="pt">${pieceName(p)}</div><p class="k">${p.when}</p><p class="say">${p.what}</p>${v ? `${num(v[0], ' mid')}<p class="k">${p.five ? `less ${st} tax for each $5M you give` : v[1]}</p>` : ''}
    <dl class="ln tx"><div><dt>Who pays its tax</dt><dd>${p.who}${p.form ? `<small>${p.form}</small>` : ''}</dd></div><div><dt>Cost basis</dt><dd>${p.bl}</dd></div><div><dt>Who leads</dt><dd>${ROLES[p.lead]}<small>with ${p.sup.map(k => low(ROLES[k])).join(', ')}</small></dd></div></dl>
    <h3>What you give up</h3><p class="say sm">${p.cost}</p><h3>Goals it serves</h3><ul class="plain">${pc.hits.map(h => `<li>${goalText(GOALS.find(x => x.id === h))}</li>`).join('')}</ul><div class="acts"><button class="line" data-detail="${p.id}">Who does what</button><button class="line" data-all>Show everything</button></div>`; }
  if (g) { const hit = list.filter(x => x.hits.includes(g.id)); let big = ''; const rows = hit.map(({ p }) => { const v = g.id === 'state' ? saving(p) : null; return `<div><dt>${pieceName(p)}${p.five && v ? ', per $5M' : ''}</dt><dd${v ? '' : ' class="txt"'}>${v ? v[0] : g.id === 'state' && p.id === 'qtip' ? 'saves federal tax later' : p.when.replace('Within 15 months of', 'After').toLowerCase().replace('ira', 'IRA')}</dd></div>`; }).join('');
    if (g.id === 'state' && hasEstate(S.state)) { const a = nothing(S), b = stayAndPlan(S), v = a.total - b.total; if (v > 500) big = `${num(money(v))}<p class="say">less tax with ${[b.b ? `a ${money(b.b)} bypass` : '', b.gifts ? `${money(b.gifts)} of lifetime gifts` : ''].filter(Boolean).join(' and ')}</p><div class="ba">${[['Nothing planned', a.total], ['With both in place', b.total]].map(q => `<div><span>${b.b && b.gifts ? q[0] : q[0].replace('both', 'this')}</span><b>${money(q[1])}</b><i style="width:${q[1] / a.total * 100}%"></i></div>`).join('')}</div>`; }
    if (!big) big = `${num(hit.length)}<p class="say">${hit.length === 1 ? 'piece does' : 'pieces do'} this, of the ${list.length} in your plan</p>`;
    return `<div class="pt">${goalText(g)}</div><p class="quote">“${g.q}”</p>${big}<dl class="ln">${rows}</dl>${g.id === 'state' ? `<h3>What it costs</h3><p class="say sm">Gifts keep your original basis, so heirs carry the gain. The bypass gets a new basis once, not twice.</p>` : ''}<div class="acts">${g.id === 'state' && !S.present ? '<button class="line" data-go="move">Compare staying with moving</button>' : ''}<button class="line" data-all>Show all goals</button></div>`; }
  if (roomy()) { const out = list.filter(x => x.p.room === 'out'), mid = list.filter(x => x.p.room === 'state'), tot = list.filter(x => ['in', 'state', 'out'].includes(x.p.room)).length + (list.some(x => x.p.id === 'ab') ? 1 : 0);
    return `<p class="k">Outside your estate</p>${num(out.length)}<p class="say">of the ${tot} places your wealth could sit</p><h3>The trade at every door</h3><dl class="ln tx wide"><div><dt>Stays inside</dt><dd>Taxed at death, and the gain is wiped out</dd></div>${mid.length ? `<div><dt>${st} only</dt><dd>Taxed by the state, and the gain is wiped out once</dd></div>` : ''}<div><dt>Goes outside</dt><dd>Not taxed at death, and heirs carry the gain</dd></div></dl><p class="say sm">Estate tax and cost basis pull in opposite directions. What moves out matters as much as how much.</p><div class="acts"><button class="line" data-go="death">See what that’s worth over two deaths</button></div>`; }
  const shared = list.filter(x => x.hits.length > 1), lead = {}; list.forEach(({ p }) => lead[p.lead] = (lead[p.lead] || 0) + 1); const n = chosen().length;
  return `<p class="k">Your plan so far</p>${num(list.length)}<p class="say">${list.length === 1 ? 'piece' : 'pieces'} from ${n} goal${n === 1 ? '' : 's'}</p>
    ${shared.length ? `<h3>Pieces doing more than one job</h3><dl class="ln">${shared.slice(0, 6).map(({ p, hits }) => `<div><dt>${pieceName(p)}</dt><dd>${hits.length} goals</dd></div>`).join('')}</dl>` : ''}
    ${list.length ? `<h3>Who leads them</h3><div class="leads">${Object.entries(lead).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><span>${ROLES[k]}</span><i><u style="width:${v / list.length * 100}%"></u></i><b>${v}</b></div>`).join('')}</div>` : ''}
    <h3 class="end">Reading the cost basis bars</h3><ul class="keyl">${[['up', 'The gain is wiped out at death'], ['once', 'Wiped out at the first death only'], ['carry', 'Heirs keep your original basis']].map(q => `<li>${basisBar(q[0])}<span>${q[1]}</span></li>`).join('')}</ul>`;
}
/* the words fade out and back in; nothing counts up */
function side(ctx) { clearTimeout(wait); P.classList.add('out'); wait = setTimeout(() => { P.innerHTML = panel(); P.scrollTop = 0; ctx.link(); P.classList.remove('out'); }, calm ? 0 : 200); }
const refocus = ctx => { hot = null; paint(); side(ctx); ctx.lines('move', 520); };
const last = () => S.present ? chosen().length : 1;
export default {
  cls: () => 'split p-built' + (S.present ? ' show' : ''),
  enter(end, to) { if (S.present) S.focus = end ? chosen().at(-1)?.id || null : null; else if (to) S.view = to; else if (end !== undefined) S.view = end ? 'rooms' : 'connect'; },
  render(page) { el = page; page.innerHTML = '<div class="left"></div><aside class="panel" aria-live="polite"></aside>'; L = page.querySelector('.left'); P = page.querySelector('.panel'); hot = null; const list = pieces().map(x => x.p.id); if (S.piece && !list.includes(S.piece)) S.piece = null; if (S.focus && !chosen().some(g => g.id === S.focus)) S.focus = null; roomy() ? rooms() : body(); P.innerHTML = panel(); paint(); },
  lines: () => roomy() ? roomLines() : lines(), resize() { if (roomy()) walls(); },
  /* presenting: everything first, then one goal at a time. On its own page: the goals, then the rooms */
  beats: () => last() + 1, beat: () => S.present ? (S.focus ? chosen().findIndex(g => g.id === S.focus) + 1 : 0) : S.view === 'rooms' ? 1 : 0,
  to(b, ctx) { S.piece = null; if (!S.present) { S.view = b ? 'rooms' : 'connect'; S.focus = null; return 'turn'; } S.focus = b ? chosen()[b - 1].id : null; refocus(ctx); },
  full(ctx) { this.clear(ctx); },
  click(e, ctx) {
    const q = s => e.target.closest(s), v = q('[data-view]'), drop = q('[data-drop]'), g = q('[data-cgoal]'), p = q('.piece[data-p]');
    if (v) { if (S.view === v.dataset.view) return; S.view = v.dataset.view; return 'turn'; }
    if (drop) { S.goals.delete(drop.dataset.drop); if (S.focus === drop.dataset.drop) S.focus = null; S.piece = null; return 'draw'; }
    if (g) { const id = g.dataset.cgoal; if (!S.goals.has(id)) { S.goals.add(id); S.piece = S.focus = null; return 'draw'; } S.focus = S.focus === id ? null : id; S.piece = null; refocus(ctx); return; }
    if (p) { S.piece = S.piece === p.dataset.p ? null : p.dataset.p; S.focus = null; refocus(ctx); return; } if (q('[data-all]')) this.clear(ctx); },
  clear(ctx) { const had = S.focus || S.piece; S.focus = S.piece = null; if (had) refocus(ctx); return !!had; },
  over(e, ctx) { if (S.focus || S.piece || roomy()) return; const p = e.target.closest?.('.piece[data-p]'), g = e.target.closest?.('.cgoal.on'), now = p ? { p: p.dataset.p } : g ? { g: g.dataset.g } : null; if ((now && (now.p || now.g)) === (hot && (hot.p || hot.g))) return; hot = now; ctx.lines('move', 380); },
  link: () => S.view === 'rooms' ? 'rooms' : ''
};

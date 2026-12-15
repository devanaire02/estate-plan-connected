import { S, name, chosen, goalText, goalOff, pieces, pieceName, taxed } from '../household.js'; import { GOALS } from '../content/goals.js'; import { ROLES, PAYS } from '../content/pieces.js'; import { STATES } from '../data/states.js';
import { hasEstate, hasInherit } from '../tax/state.js'; import { nothing, withBypass, stayAndPlan, perFiveGiven } from '../tax/couple.js'; import { money } from '../format.js'; import { basisBar, C } from '../svg.js';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const role = k => ROLES[k].replace('Your advisor team', 'Advisor team'), low = s => s.startsWith('CPA') ? s : s[0].toLowerCase() + s.slice(1);
const saving = p => { if (!hasEstate(S.state)) return null; if (p.id === 'ab') { const v = nothing(S).total - withBypass(S).total; return v > 500 ? [money(v), `less ${name(S.state)} tax`] : null; }
  if (p.five) { const v = perFiveGiven(S); return v > 500 ? [money(v), 'less, per $5M'] : null; } return null; };
let L, P;
const toggle = () => `<div class="seg" role="group" aria-label="View"><button data-view="connect" aria-pressed="${S.view === 'connect'}">What each goal builds</button><button data-view="rooms" aria-pressed="${S.view === 'rooms'}">Where each piece sits</button></div>`;
const head = (h, lead) => `<div class="vh"><div><h2>${h}</h2><p class="lead">${lead}</p></div>${toggle()}</div>`;

/* ---- goals on the left, threads to the pieces they call for ---- */
function connect() {
  const list = pieces(), on = chosen(), dense = list.length > 9;
  L.innerHTML = head('What your goals build, <i>and what connects to what.</i>', 'Select a goal to follow its threads. Select a piece to see what it does.') +
    `<div class="conn${dense ? ' dense' : ''}" id="conn"><svg class="threads" id="threads" aria-hidden="true"></svg><div class="cg"><div class="chd">Your goals</div>${GOALS.map(g => { const sel = on.includes(g); return `<div class="cgoal${sel ? ' on' : ''}" data-g="${g.id}"><button data-cgoal="${g.id}" ${goalOff(g) ? 'disabled' : ''} aria-pressed="${sel && S.focus === g.id}">${sel ? '' : '<span class="plus">+</span>'}${goalText(g)}</button>${sel ? `<button class="rm" data-drop="${g.id}" aria-label="Remove ${goalText(g)}">×</button>` : ''}</div>`; }).join('')}</div>
    <div class="cp"><div class="crow chd"><span>What gets built</span><span>Its tax bill</span><span>Cost basis</span><span>Who leads</span></div>${list.length ? list.map(({ p, hits }) => `<button class="crow piece" data-p="${p.id}" data-hits="${hits.join(' ')}" style="view-transition-name:pc-${p.id}"><span class="sock">${hits.map(h => `<i data-s="${h}"></i>`).join('')}</span><span><b class="pn">${pieceName(p)}</b><small>${p.when}</small></span><span><b>${p.who}</b>${dense ? '' : `<small>${p.form || ''}</small>`}</span><span>${basisBar(p.basis)}<small>${p.bl}</small></span><span><b>${role(p.lead)}</b>${dense ? '' : `<small>with ${p.sup.slice(0, 2).map(k => low(role(k))).join(', ')}</small>`}</span></button>`).join('') : '<p class="empty">Pick a goal on the left to see what gets built.</p>'}</div></div>`;
  draw(true);
}
function draw(anim) {
  const box = L.querySelector('#conn'), svg = L.querySelector('#threads'); if (!box) return; const B = box.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`);
  const em = parseFloat(getComputedStyle(document.documentElement).fontSize) / 10; let out = '';
  chosen().forEach(g => { const el = box.querySelector(`.cgoal[data-g="${g.id}"]`).getBoundingClientRect(), x1 = el.right - B.left, rows = [...box.querySelectorAll(`.sock i[data-s="${g.id}"]`)], n = rows.length;
    rows.forEach((s, i) => { const q = s.getBoundingClientRect(), x2 = q.left + q.width / 2 - B.left, y2 = q.top + q.height / 2 - B.top, y1 = el.top + el.height / 2 - B.top + (i - (n - 1) / 2) * Math.min(6 * em, el.height * .6 / n), m = (x2 - x1) * .52;
      out += `<path data-g="${g.id}" data-p="${s.closest('.piece').dataset.p}" pathLength="1" d="M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}"/>`; }); });
  svg.innerHTML = out; paint(); const rowsAll = svg.children.length || 1; if (anim && !still()) svg.querySelectorAll('path').forEach((e, i) => e.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 750, delay: i * Math.min(45, 600 / rowsAll), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }));
}
function paint() {
  const f = S.focus, pc = S.piece, box = L.querySelector('#conn, #rooms'); if (!box) return; L.classList.toggle('focusing', !!(f || pc));
  const hitP = e => pc ? e.dataset.p === pc : e.dataset.hits.split(' ').includes(f);
  L.querySelectorAll('.piece').forEach(e => { e.classList.toggle('lit', !!(f || pc) && hitP(e)); e.setAttribute('aria-pressed', pc === e.dataset.p); });
  const served = pc ? (pieces().find(x => x.p.id === pc) || { hits: [] }).hits : [f];
  L.querySelectorAll('.cgoal').forEach(e => { e.classList.toggle('lit', served.includes(e.dataset.g)); e.querySelector('button').setAttribute('aria-pressed', f === e.dataset.g); });
  L.querySelectorAll('.chip[data-cgoal]').forEach(e => { e.classList.toggle('lit', served.includes(e.dataset.cgoal)); e.setAttribute('aria-pressed', f === e.dataset.cgoal); });
  box.querySelectorAll('.threads path, .sock i').forEach(e => { const g = e.dataset.g || e.dataset.s, pp = e.dataset.p || e.closest('.piece').dataset.p; e.classList.toggle('lit', pc ? pp === pc : g === f); });
  box.querySelectorAll('.door').forEach(e => e.classList.toggle('lit', !(f || pc) || [...box.querySelectorAll(`.piece[data-door="${e.dataset.door}"]`)].some(q => q.classList.contains('lit'))));
}

/* ---- the floor plan: inside, state only, outside ---- */
function rooms() {
  const list = pieces(), st = name(S.state), est = hasEstate(S.state), inh = hasInherit(S.state) && !est, by = k => list.filter(x => x.p.room === k), yes = est || inh, ab = list.find(x => x.p.id === 'ab');
  const card = ({ p, hits }, o = {}) => { const v = o.nosave ? null : saving(p); return `<button class="rc piece" data-p="${p.id}" data-hits="${hits.join(' ')}"${o.door ? ` data-door="${o.door}"` : ''}${o.vt === false ? '' : ` style="view-transition-name:pc-${p.id}"`}><b class="pn">${o.n || pieceName(p)}</b>${v ? `<span class="sv"><b>${v[0]}</b>${v[1]}</span>` : ''}<small>${o.line || p.line}</small><small>${PAYS[p.id]}, ${low(role(p.lead))} leads</small></button>`; };
  const mid = by('state'), out = by('out'), atDeath = out.filter(x => x.p.door === 'death'), now = out.filter(x => x.p.door === 'now'), inside = by('in').filter(x => x.p.id !== 'rlt'), rlt = list.find(x => x.p.id === 'rlt'), ch = by('charity'), paper = by('paper');
  const facts = (a, b, c) => `<dl class="facts"><div><dt>Federal tax</dt><dd>${a}</dd></div>${yes ? `<div><dt>${st} tax</dt><dd>${b}</dd></div>` : ''}<div><dt>New basis</dt><dd>${c}</dd></div></dl>`;
  L.innerHTML = head('Where something sits <i>decides how it’s taxed.</i>', 'Moving a piece through a door changes which taxes reach it.') +
    `<div class="show"><span>Showing</span>${chosen().map(g => `<button class="chip" data-cgoal="${g.id}">${goalText(g)}</button>`).join('')}${chosen().length ? '<button class="link" data-all>Show all goals</button>' : ''}</div>
    <div class="rooms${mid.length ? '' : ' two'}${now.length > 4 ? ' many' : ''}" id="rooms"><div class="rh">Inside your estate</div>${mid.length ? `<div class="rh">${st} only</div>` : ''}<div class="rh">${yes && !inh ? 'Outside both' : 'Outside your estate'}</div>
    <div class="room in">${facts('Yes', inh ? 'When heirs inherit' : 'Yes', 'Yes, at each death')}<div class="base">${rlt ? `<button class="rc piece tall" data-p="rlt" data-hits="${rlt.hits.join(' ')}" style="view-transition-name:pc-rlt"><b class="pn">${rlt.p.n}</b><small>${rlt.p.line}</small><small>You pay its tax, estate attorney leads</small><span class="amt"><b>${money(S.estate)}</b>Everything starts here</span></button>` : `<div class="rc tall ghost"><b class="pn">What you own today</b><small>In your names, or a living trust</small><span class="amt"><b>${money(S.estate)}</b>Everything starts here</span></div>`}</div>${ab ? card(ab, { n: 'Marital trust', line: 'Filled last, spent first', nosave: true, vt: false }) : ''}${inside.map(x => card(x)).join('')}</div>
    ${mid.length ? `<div class="room st">${facts('No', 'Yes', 'First death only')}<div class="grp mid">${mid.map(x => card(x, { door: 'mid' })).join('')}</div></div>` : ''}
    <div class="room out">${facts('No', inh ? 'Depends on the piece' : 'No', 'Keeps its old basis')}${atDeath.length ? `<div class="grp death">${atDeath.map(x => card(x, { n: 'Bypass trust', door: 'death', line: est ? `Filled with ${money(STATES[S.state].estate.ex)} at the first death` : 'Filled at the first death' })).join('')}</div>` : ''}${now.length ? `<div class="grp now">${now.map(x => card(x, { door: 'now' })).join('')}</div>` : ''}${!out.length ? '<p class="none">Nothing here yet. Add a goal that moves something out.</p>' : ''}</div>
    <svg class="walls" id="walls" aria-hidden="true"></svg><div class="tags" id="tags"></div></div>
    ${ch.length ? `<div class="char"><div class="rh">To charity <span>No estate tax, and no one owes tax on the gain</span></div><div class="cgr">${ch.map(x => card(x)).join('')}</div></div>` : ''}
    ${paper.length ? `<div class="paper piece-row"><b>Paperwork that makes it work</b>${paper.map(({ p, hits }) => `<button class="piece pw" data-p="${p.id}" data-hits="${hits.join(' ')}" style="view-transition-name:pc-${p.id}"><b>${p.n}</b><small>${p.when}</small></button>`).join('')}</div>` : ''}`;
  walls(); paint();
}
function walls() {
  const box = L.querySelector('#rooms'); if (!box) return; const u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 10, grp = box.querySelector('.grp.mid'), gn = box.querySelector('.grp.now'), gd = box.querySelector('.grp.death');
  /* keep enough room between the two arrows for the card in the middle */
  if (grp) grp.style.paddingTop = 0; if (gn) gn.style.paddingTop = 0;
  if (grp && gn && gd) { const line = g => { const q = g.querySelector('.rc').getBoundingClientRect(); return q.top + Math.min(q.height / 2, 62 * u); }, short = grp.querySelector('.rc').offsetHeight + 60 * u - (line(gn) - line(gd)); if (short > 0) gn.style.paddingTop = short + 'px'; }
  const B = box.getBoundingClientRect(), svg = box.querySelector('#walls'), R = [...box.querySelectorAll('.room')].map(e => { const q = e.getBoundingClientRect(); return { x: q.left - B.left, r: q.right - B.left, y: q.top - B.top, b: q.bottom - B.top }; });
  svg.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`); const W = 8 * u, hole = 30 * u;
  const yOf = s => { const e = box.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { y: q.top - B.top + Math.min(q.height / 2, 62 * u), x: q.left - B.left, kind: s }; };
  const dth = yOf('.grp.death .rc'), now = yOf('.grp.now .rc');
  if (grp) { const g = grp.getBoundingClientRect(), h = grp.querySelector('.rc').offsetHeight, a = dth ? dth.y + 34 * u : g.top - B.top, b = now ? now.y - 34 * u : R[0].b - 24 * u; grp.style.paddingTop = Math.max(0, (a + b - h) / 2 - (g.top - B.top)) + 'px'; }
  const mid = yOf('.grp.mid .rc'), src = box.querySelector('.base .rc').getBoundingClientRect(), x0 = src.right - B.left, top = R[0].y, bot = R[0].b, walls = R.slice(1).map(r => r.x);
  const ways = [dth && { ...dth, d: 'death', w: walls, tag: 'At the first death' }, mid && { ...mid, d: 'mid', w: [walls[0]] }, now && { ...now, d: 'now', w: walls, tag: 'Gifts, now' }].filter(Boolean);
  let s = `<path class="wall" style="stroke-width:${W}" d="M${R[0].x + W / 2} ${top + W / 2}H${R.at(-1).r - W / 2}V${bot - W / 2}H${R[0].x + W / 2}Z"/>`;
  walls.forEach(x => { let y = top, d = ''; ways.filter(w => w.w.includes(x)).sort((a, b) => a.y - b.y).forEach(w => { d += `M${x} ${y}V${w.y - hole}`; y = w.y + hole; }); s += `<path class="wall" style="stroke-width:${W}" d="${d}M${x} ${y}V${bot - W / 2}"/>`; });
  ways.forEach(w => { const y = w.y, e = w.x - 5 * u, a = 13 * u; s += `<g class="door" data-door="${w.d}"><path style="stroke-width:${5 * u}" d="M${x0 + 4 * u} ${y}H${e}M${e - a} ${y - a * .7}L${e} ${y}L${e - a} ${y + a * .7}"/></g>`; });
  svg.innerHTML = s; const cx = walls.length > 1 ? (walls[0] + walls[1]) / 2 : walls[0];
  box.querySelector('#tags').innerHTML = ways.filter(w => w.tag).map(w => `<span class="door tag" data-door="${w.d}" style="left:${cx}px;top:${w.y}px">${w.tag}</span>`).join('');
}

/* ---- the panel follows the focus ---- */
function side() {
  const list = pieces(), g = GOALS.find(x => x.id === S.focus), pc = list.find(x => x.p.id === S.piece), st = name(S.state);
  if (pc) { const p = pc.p, v = saving(p); P.innerHTML = `<div class="k">${p.when}</div><div class="pt">${pieceName(p)}</div><p class="say sm">${p.what}</p>${v ? `<div class="big mid sky">${v[0]}</div><p class="k">${p.five ? `less ${st} tax for each $5M you give` : v[1]}</p>` : ''}
    <dl class="ln tx"><div><dt>Who pays its tax</dt><dd>${p.who}${p.form ? `<small>${p.form}</small>` : ''}</dd></div><div><dt>Cost basis</dt><dd>${p.bl}</dd></div><div><dt>Who leads</dt><dd>${ROLES[p.lead]}<small>with ${p.sup.map(k => low(ROLES[k])).join(', ')}</small></dd></div></dl>
    <h3>What you give up</h3><p class="say sm">${p.cost}</p><h3>Goals it serves</h3><ul class="serves">${pc.hits.map(h => `<li>${goalText(GOALS.find(x => x.id === h))}</li>`).join('')}</ul><button class="link sky" data-detail="${p.id}">Who does what, and what to settle first</button><button class="ghost-b" data-all>Show everything</button>`; return; }
  if (g) { const hit = list.filter(x => x.hits.includes(g.id)); let big = '', rows = hit.map(({ p }) => { const v = g.id === 'state' ? saving(p) : null; return `<div><dt>${pieceName(p)}${p.five && v ? ', per $5M' : ''}</dt><dd${v ? '' : ' class="txt"'}>${v ? v[0] : g.id === 'state' && p.id === 'qtip' ? 'saves federal tax later' : p.when.replace('Within 15 months of', 'After').toLowerCase().replace('ira', 'IRA')}</dd></div>`; }).join('');
    if (g.id === 'state' && hasEstate(S.state)) { const a = nothing(S), b = stayAndPlan(S), v = a.total - b.total; if (v > 500) big = `<div class="big sky">${money(v)}</div><p class="say">less tax with ${[b.b ? `a ${money(b.b)} bypass` : '', b.gifts ? `${money(b.gifts)} of lifetime gifts` : ''].filter(Boolean).join(' and ')}</p>`; }
    if (!big) big = `<div class="big">${hit.length}</div><p class="say">${hit.length === 1 ? 'piece does' : 'pieces do'} this, of the ${list.length} in your plan</p>`;
    P.innerHTML = `<div class="k">In focus</div><div class="pt">${goalText(g)}</div><p class="quote">“${g.q}”</p>${big}<dl class="ln">${rows}</dl>${g.id === 'state' ? '<p class="say sm">What it costs: gifts keep your original basis, so heirs carry the gain. The bypass gets a new basis once, not twice.</p><button class="link sky" data-go="move">Compare staying with moving</button>' : ''}<button class="ghost-b" data-all>Show all goals</button>`; return; }
  if (S.view === 'rooms') { const out = list.filter(x => x.p.room === 'out'), mid = list.filter(x => x.p.room === 'state'), tot = list.filter(x => ['in', 'state', 'out'].includes(x.p.room)).length + (list.some(x => x.p.id === 'ab') ? 1 : 0);
    P.innerHTML = `<div class="k">Outside your estate</div><div class="big">${out.length}</div><p class="say">of the ${tot} places your wealth could sit</p><h3>The trade at every door</h3><dl class="ln tx wide"><div><dt>Stays inside</dt><dd>Taxed at death, and the gain is wiped out</dd></div>${mid.length ? `<div><dt>${st} only</dt><dd>Taxed by the state, and the gain is wiped out once</dd></div>` : ''}<div><dt>Goes outside</dt><dd>Not taxed at death, and heirs carry the gain</dd></div></dl><p class="say sm">Estate tax and cost basis pull in opposite directions. What moves out matters as much as how much.</p><button class="link sky" data-go="death">See what that’s worth over two deaths</button>`; return; }
  const shared = list.filter(x => x.hits.length > 1), lead = {}; list.forEach(({ p }) => lead[p.lead] = (lead[p.lead] || 0) + 1); const n = chosen().length;
  P.innerHTML = `<div class="k">Your plan so far</div><div class="big">${list.length}</div><p class="say">${list.length === 1 ? 'piece' : 'pieces'} from ${n} goal${n === 1 ? '' : 's'}</p>
    ${shared.length ? `<h3>Pieces doing more than one job</h3><dl class="ln">${shared.slice(0, 6).map(({ p, hits }) => `<div><dt>${pieceName(p)}</dt><dd>${hits.length} goals</dd></div>`).join('')}</dl>` : ''}
    <h3>Who leads them</h3><div class="leads">${Object.entries(lead).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><span>${ROLES[k]}</span><i style="width:${v / list.length * 100}%"></i><b>${v}</b></div>`).join('')}</div>
    <h3 class="end">Reading the cost basis bars</h3><ul class="keyl">${[['up', 'The gain is wiped out at death'], ['once', 'Wiped out at the first death only'], ['carry', 'Heirs keep your original basis']].map(q => `<li>${basisBar(q[0])}<span>${q[1]}</span></li>`).join('')}</ul>`;
}
const body = anim => S.view === 'rooms' ? rooms() : connect(anim);
export function setView(v) { if (S.view === v) return; const go = () => { S.view = v; body(); side(); }; if (document.startViewTransition && !still()) return document.startViewTransition(go).finished; go(); }
export default {
  render(left, panel) { L = left; P = panel; const list = pieces().map(x => x.p.id); if (S.piece && !list.includes(S.piece)) S.piece = null; if (S.focus && !chosen().some(g => g.id === S.focus)) S.focus = null; body(true); side(); },
  click(e) {
    const q = s => e.target.closest(s), v = q('[data-view]'), drop = q('[data-drop]'), g = q('[data-cgoal]'), p = q('.piece[data-p]');
    if (v) { setView(v.dataset.view); return false; } if (drop) { S.goals.delete(drop.dataset.drop); if (S.focus === drop.dataset.drop) S.focus = null; return true; }
    if (g) { const id = g.dataset.cgoal; if (!S.goals.has(id)) { S.goals.add(id); S.piece = null; S.focus = null; return true; } S.focus = S.focus === id ? null : id; S.piece = null; paint(); side(); trace(); return false; }
    if (p) { S.piece = S.piece === p.dataset.p ? null : p.dataset.p; S.focus = null; paint(); side(); trace(); return false; } if (q('[data-all]') || (S.focus || S.piece) && q('.view')) { this.clear(); } return false; },
  clear() { const had = S.focus || S.piece; S.focus = S.piece = null; paint(); side(); return !!had; },
  step(d) { if (d > 0 && S.view === 'connect') { setView('rooms'); return true; } if (d < 0 && S.view === 'rooms') { setView('connect'); return true; } return false; },
  resize() { S.view === 'rooms' ? (walls(), paint()) : draw(false); }
};
function trace() { if (still()) return; L.querySelectorAll('.threads path.lit').forEach((e, i) => e.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 650, delay: i * 60, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' })); }

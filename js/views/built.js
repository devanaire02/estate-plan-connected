/* What gets built: goals on the left, the pieces they call for, and the lines between them. "Where each piece sits" joins this screen next. */
import { S, name, chosen, goalText, goalOff, pieces, pieceName, READY } from '../household.js'; import { GOALS } from '../content/goals.js'; import { ROLES } from '../content/pieces.js'; import { FIG } from '../data/federal.js';
import { hasEstate } from '../tax/state.js'; import { nothing, withBypass, stayAndPlan, perFiveGiven } from '../tax/couple.js'; import { money } from '../format.js'; import { basisBar } from '../svg.js'; import { N, M, mix, ez, clamp, rnd, pass, calm } from '../lines.js';
const role = k => ROLES[k].replace('Your advisor team', 'Advisor team'), low = s => s.startsWith('CPA') ? s : s[0].toLowerCase() + s.slice(1);
const saving = p => { if (!hasEstate(S.state)) return null; if (p.id === 'ab') { const v = nothing(S).total - withBypass(S).total; return v > 500 ? [money(v), `less ${name(S.state)} tax`] : null; }
  if (p.five) { const v = perFiveGiven(S); return v > 500 ? [money(v), 'less, per $5M'] : null; } return null; };
const num = (v, c = '') => `<div class="big${c}${String(v).length > 6 ? ' long' : ''}">${v}</div>`;
let el, L, P, hot = null, wait = 0;

function body() {
  const list = pieces(), on = chosen(), dense = list.length > 9;
  L.classList.toggle('dense', dense); L.innerHTML = `<header><h2>What your goals build, <i>and what connects to what.</i></h2><p class="sub">Select a goal to follow its lines. Select a piece to see what it does.</p></header>
    <div class="conn"><div class="cg"><div class="chd">Your goals</div>${GOALS.map(g => { const sel = on.includes(g); return `<div class="cgoal${sel ? ' on' : ''}" data-g="${g.id}"><button data-cgoal="${g.id}" ${goalOff(g) ? 'disabled' : ''} aria-pressed="${sel && S.focus === g.id}">${sel ? '' : '<span class="plus" aria-hidden="true">+</span>'}<span>${goalText(g)}</span></button>${sel ? `<button class="rm" data-drop="${g.id}" aria-label="Remove ${goalText(g)}">×</button>` : ''}</div>`; }).join('')}</div>
    <div class="cp"><div class="crow chd"><span>What gets built</span><span>Its tax bill</span><span>Cost basis</span><span>Who leads</span></div>${list.length ? list.map(({ p, hits }) => `<button class="crow piece" data-p="${p.id}" data-hits="${hits.join(' ')}"><span><b class="pn">${pieceName(p)}</b><small>${p.when}</small></span><span><b>${p.who}</b><small>${p.form || ''}</small></span><span>${basisBar(p.basis)}<small>${p.bl}</small></span><span><b>${role(p.lead)}</b><small>with ${p.sup.slice(0, 2).map(k => low(role(k))).join(', ')}</small></span></button>`).join('') : '<p class="empty">Pick a goal on the left to see what gets built.</p>'}</div></div>
    <p class="foot">Educational illustration · Not tax or investment advice · ${FIG.year}</p>`;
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
    return `<div class="pt">${goalText(g)}</div><p class="quote">“${g.q}”</p>${big}<dl class="ln">${rows}</dl>${g.id === 'state' ? `<h3>What it costs</h3><p class="say sm">Gifts keep your original basis, so heirs carry the gain. The bypass gets a new basis once, not twice.</p>` : ''}<div class="acts">${g.id === 'state' && READY.has('move') ? '<button class="line" data-go="move">Compare staying with moving</button>' : ''}<button class="line" data-all>Show all goals</button></div>`; }
  const shared = list.filter(x => x.hits.length > 1), lead = {}; list.forEach(({ p }) => lead[p.lead] = (lead[p.lead] || 0) + 1); const n = chosen().length;
  return `<p class="k">Your plan so far</p>${num(list.length)}<p class="say">${list.length === 1 ? 'piece' : 'pieces'} from ${n} goal${n === 1 ? '' : 's'}</p>
    ${shared.length ? `<h3>Pieces doing more than one job</h3><dl class="ln">${shared.slice(0, 6).map(({ p, hits }) => `<div><dt>${pieceName(p)}</dt><dd>${hits.length} goals</dd></div>`).join('')}</dl>` : ''}
    ${list.length ? `<h3>Who leads them</h3><div class="leads">${Object.entries(lead).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><span>${ROLES[k]}</span><i><u style="width:${v / list.length * 100}%"></u></i><b>${v}</b></div>`).join('')}</div>` : ''}
    <h3 class="end">Reading the cost basis bars</h3><ul class="keyl">${[['up', 'The gain is wiped out at death'], ['once', 'Wiped out at the first death only'], ['carry', 'Heirs keep your original basis']].map(q => `<li>${basisBar(q[0])}<span>${q[1]}</span></li>`).join('')}</ul>`;
}
/* the words fade out and back in; nothing counts up */
function side(ctx) { clearTimeout(wait); P.classList.add('out'); wait = setTimeout(() => { P.innerHTML = panel(); P.scrollTop = 0; ctx.link(); P.classList.remove('out'); }, calm ? 0 : 200); }
const refocus = ctx => { hot = null; paint(); side(ctx); ctx.lines('move', 520); };
export default {
  render(page) { el = page; page.innerHTML = '<div class="left"></div><aside class="panel" aria-live="polite"></aside>'; L = page.querySelector('.left'); P = page.querySelector('.panel'); hot = null; const list = pieces().map(x => x.p.id); if (S.piece && !list.includes(S.piece)) S.piece = null; if (S.focus && !chosen().some(g => g.id === S.focus)) S.focus = null; body(); P.innerHTML = panel(); paint(); },
  lines,
  /* a clicker walks through it: everything first, then one goal at a time */
  beats: () => chosen().length + 1,
  beat: () => S.focus ? chosen().findIndex(g => g.id === S.focus) + 1 : 0,
  to(b, ctx) { S.piece = null; S.focus = b ? chosen()[b - 1].id : null; refocus(ctx); },
  click(e, ctx) {
    const q = s => e.target.closest(s), drop = q('[data-drop]'), g = q('[data-cgoal]'), p = q('.piece[data-p]');
    if (drop) { S.goals.delete(drop.dataset.drop); if (S.focus === drop.dataset.drop) S.focus = null; S.piece = null; return ctx.redraw(); }
    if (g) { const id = g.dataset.cgoal; if (!S.goals.has(id)) { S.goals.add(id); S.piece = S.focus = null; return ctx.redraw(); } S.focus = S.focus === id ? null : id; S.piece = null; return refocus(ctx); }
    if (p) { S.piece = S.piece === p.dataset.p ? null : p.dataset.p; S.focus = null; return refocus(ctx); } if (q('[data-all]')) this.clear(ctx); },
  clear(ctx) { const had = S.focus || S.piece; S.focus = S.piece = null; if (had) refocus(ctx); return !!had; },
  over(e, ctx) { if (S.focus || S.piece) return; const p = e.target.closest?.('.piece[data-p]'), g = e.target.closest?.('.cgoal.on'), now = p ? { p: p.dataset.p } : g ? { g: g.dataset.g } : null; if ((now && (now.p || now.g)) === (hot && (hot.p || hot.g))) return; hot = now; ctx.lines('move', 380); }
};

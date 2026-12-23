import { S, name } from './household.js'; import { STATES, applyYear } from './data/states.js'; import { FIG, ASSUME, years, defaultYear } from './data/federal.js'; import { pull } from './data/pull.js'; import { money } from './format.js'; import { GOALS } from './content/goals.js'; import { EXPLAIN, page } from './content/explain.js';
import cover from './views/cover.js'; import want from './views/want.js'; import built from './views/built.js'; import taxes from './views/taxes.js'; import death from './views/death.js'; import move, { choose } from './views/move.js'; import give from './views/give.js'; import roles from './views/roles.js'; import { here, turn, openAt, toRail, railNow, more, note, RAIL, screens } from './views/present.js';
import { figures, brackets, detail, linkTerms } from './drawers.js'; import { sheet } from './print.js'; import { worksheet, refresh, setCost } from './views/costs.js'; import { init, go as run, setAlive, setScroll, resize, lean, calm } from './lines.js';
const $ = s => document.querySelector(s), TABS = [['want', 'What you want', want], ['built', 'What gets built', built], ['taxes', 'Two taxes', taxes], ['death', 'When one of you dies', death], ['move', 'If you moved', move], ['give', 'If you gave some away', give], ['roles', 'Who does what', roles]];
const shown = () => TABS.filter(t => t[0] !== 'death' || S.who === 'couple' || S.tab === 'death'), V = () => S.present ? here().view : S.tab === 'cover' ? cover : TABS.find(t => t[0] === S.tab)[2]; let sec = $('#pageA'), busy = 0; const hold = ms => { busy = Date.now() + (calm ? 0 : ms); };
/* ---- the link: the screen, then anything that isn't the default ---- */
const BASE = { who: 'couple', estate: 30e6, state: 'IL', goals: 'spouse.state' };
function write() { const q = [], g = [...S.goals].join('.'), v = TABS.find(t => t[0] === S.tab)?.[2], sub = v?.link?.() || ''; if (S.who !== BASE.who) q.push('w=' + S.who); if (S.estate !== BASE.estate) q.push('e=' + +(S.estate / 1e6).toFixed(3)); if (S.state !== BASE.state) q.push('s=' + S.state); if (g !== BASE.goals) q.push('g=' + g); if (FIG.year !== defaultYear()) q.push('y=' + FIG.year);
  try { history.replaceState(null, '', '#' + (S.present ? 'present/' : '') + S.tab + (sub ? '/' + sub : '') + (q.length ? '?' + q.join('&') : '')); } catch {} }
function read() {
  const [path, query] = decodeURIComponent(location.hash.slice(1)).split('?'), bits = path.split('/'), on = bits[0] === 'present'; if (on) bits.shift(); const v = Object.fromEntries((query || '').split('&').map(p => p.split('='))), ok = c => c && STATES[c.toUpperCase()] ? c.toUpperCase() : null;
  if (v.w === 'one' || v.w === 'couple') S.who = v.w; if (+v.e >= .5 && +v.e <= 1000) S.estate = +v.e * 1e6; if (ok(v.s)) S.state = ok(v.s); if (v.g !== undefined) S.goals = new Set(v.g.split('.').filter(g => GOALS.some(q => q.id === g))); if (years().includes(+v.y)) FIG.year = +v.y; S.focus = S.piece = null;
  let [tab, sub] = bits; if (tab === 'states') { tab = 'move'; S.mv = 'map'; if (ok(sub)) choose(ok(sub)); } else if (tab === 'move' && ['trail', 'stay'].includes(sub)) { S.mv = sub; S.leg = 0; } else if (tab === 'move' && sub) { const c = sub.split('-').map(ok).filter(Boolean); if (c.length > 1) { S.mv = 'map'; S.state = c[0]; S.dest = c[1]; S.compare = c.slice(1, 4); } }
  if (tab === 'built') S.view = sub === 'rooms' ? 'rooms' : 'connect'; if (tab === 'give') S.giveTo = sub === 'charity' ? 'charity' : 'family'; if (tab === 'roles') S.who3 = sub === 'portfolio' ? 'money' : 'team'; if (tab === 'taxes') S.chart = sub === 'rules' ? 'rules' : 'bill'; if (tab === 'move' && !sub) S.mv = 'map'; S.tab = TABS.some(t => t[0] === tab) ? tab : 'cover'; if (S.dest === S.state && bits[0] !== 'states') S.dest = S.compare.find(c => c !== S.state) || S.dest; return on;
}
/* ---- drawing a screen ---- */
const link = () => linkTerms([...sec.querySelectorAll('.lead, .panel .say, .panel .plain li, .panel .ln.wide dd, .panel .note, .answers li, .four p')], new Set([...sec.querySelectorAll('.term')].map(e => e.dataset.x)));
const ctx = { link, save: () => write(), lines: (how, ms) => run(V().lines(), how, ms), redraw: how => show(false, how), turn: () => show(true) };
/* after a redraw, the keyboard stays on the button it was on */
const held = () => { const e = document.activeElement; if (!e || !sec.contains(e)) return ''; const a = [...e.attributes].find(q => q.name.startsWith('data-') && q.name !== 'data-hits'); return a ? `[${a.name}="${CSS.escape(a.value)}"]` : ''; };
function show(fresh, how) {
  applyYear(FIG.year); if (S.present) S.tab = here().tab; const v = V(), was = sec, keep = fresh ? '' : held(); document.body.classList.toggle('presenting', S.present); document.body.classList.toggle('at-cover', v === cover); const cls = v.cls ? v.cls() : 'p-' + S.tab, wide = !cls.includes('split'), slid = fresh && wide !== document.body.classList.contains('wide'); document.body.classList.toggle('wide', wide);
  $('#situation').textContent = `${S.who === 'couple' ? 'Couple' : 'One person'}, ${money(S.estate)}, ${name(S.state)}${S.present ? `, ${FIG.year}` : ''}`; $('#figuresBtn').textContent = `${FIG.year} figures`; bars(); notes();
  if (fresh) { sec = sec.id === 'pageA' ? $('#pageB') : $('#pageA'); was.classList.remove('on'); was.inert = true; setTimeout(() => { if (was !== sec) was.innerHTML = ''; }, 400); sec.inert = false; sec.scrollTop = 0; hold(1300); }
  const at = fresh ? 0 : sec.scrollTop, side = fresh ? 0 : sec.querySelector('.panel')?.scrollTop; sec.className = `page ${cls}${slid ? ' slid' : ''}${fresh ? '' : ' on'}`; v.render(sec); sec.scrollTop = at; if (side) sec.querySelector('.panel').scrollTop = side; setScroll(at); link(); setAlive(true);
  how ||= fresh ? 'draw' : v.how || 'draw'; run(v.lines(), how, how === 'move' ? 620 : fresh ? 1250 : 900); if (fresh) { sec.offsetWidth; sec.classList.add('on'); } else if (keep) sec.querySelector(keep)?.focus({ preventScroll: true }); write(); }
const counts = () => { const v = V(); return [v.beats?.() || 1, v.beat?.() || 0]; };
function bars() { $('#tabs').innerHTML = shown().map(t => `<button data-tab="${t[0]}" ${t[0] === S.tab ? 'aria-current="page"' : ''}>${t[1]}</button>`).join(''); if (!S.present) return;
  const [n, b] = counts(), all = screens(), at = here().r; $('#rail').innerHTML = RAIL.map((q, i) => { const mine = all.filter(s => s.r === i); if (!mine.length) return ''; return `<li style="--p:${i < at ? 100 : i > at ? 0 : railNow((b + 1) / n) * 100}%"><button data-rail="${i}" ${i === at ? 'aria-current="step"' : ''}>${q}</button></li>`; }).join(''); $('#back').disabled = !S.scr && !b; $('#next').textContent = S.scr === all.length - 1 && b === n - 1 ? 'Finish' : 'Next'; }
const notes = () => { const n = $('#notes'), on = S.present && S.notes, was = !n.hidden; n.hidden = !on; if (on) n.textContent = note(); $('[data-notes]').setAttribute('aria-pressed', S.notes); return was !== on; };
const go = (to, last) => { const [tab, sub] = to.split('/'); if (tab !== 'cover' && !TABS.some(t => t[0] === tab)) return; S.tab = tab; S.focus = S.piece = null; V().enter?.(last, sub); show(true); };
const moved = () => { bars(); if (notes()) { resize(); ctx.lines('move', 300); } write(); };
function step(d) {
  if (Date.now() < busy) return; const v = V(), [n, b] = counts(), k = b + d;
  if (k >= 0 && k < n) { hold(v.pace || 640); if (v.to(k, ctx) === 'turn') show(true); else moved(); return; }
  if (S.present) { if (turn(d)) show(true); else if (d > 0) present(false); return; } const T = ['cover', ...shown().map(t => t[0])], t = T[T.indexOf(S.tab) + d]; if (t) go(t, d < 0); }
const full = () => { const v = V(), [n, b] = counts(); if (v.full) { if (v.full(ctx) === 'turn') return show(true); } else if (b < n - 1 && v.to(n - 1, ctx) === 'turn') return show(true); moved(); };
const present = on => { if (on === S.present) return; S.present = on; if (on) openAt(S.tab); else { S.focus = S.piece = null; } closePop(); show(true); };
/* ---- picking the household ---- */
const pop = $('#pop'); let anchor = null;
const SEC = { who: () => `<div class="row">${[['couple', 'A married couple'], ['one', 'One person']].map(q => `<button data-set-who="${q[0]}" aria-pressed="${S.who === q[0]}">${q[1]}</button>`).join('')}</div>`,
  estate: () => `<div class="row wrap">${[5, 10, 15, 20, 30, 40, 60, 100].map(v => `<button data-set-estate="${v * 1e6}" aria-pressed="${S.estate === v * 1e6}">$${v}M</button>`).join('')}</div><label class="type">Or type an amount <input id="estIn" inputmode="decimal" value="${+(S.estate / 1e6).toFixed(3)}" aria-label="Estate in millions"> million</label>`,
  year: () => `<div class="row">${years().map(y => `<button data-set-year="${y}" aria-pressed="${y === FIG.year}">${y} rules</button>`).join('')}</div>`,
  state: k => `<div class="states">${Object.keys(STATES).map(c => `<button data-set-${k === 'dest' ? 'dest' : 'state'}="${c}" aria-pressed="${(k === 'dest' ? S.dest : S.state) === c}">${STATES[c].name}</button>`).join('')}</div>` };
const fillPop = k => { pop.innerHTML = k === 'all' ? SEC.who() + SEC.estate() + SEC.year() + SEC.state() : k === 'dest' ? SEC.state('dest') : SEC[k](); };
function openPop(btn, k) { anchor = btn; fillPop(k); pop.hidden = false; pop.dataset.k = k; const b = btn.getBoundingClientRect(); pop.style.left = Math.max(12, Math.min(b.left, innerWidth - pop.offsetWidth - 12)) + 'px'; pop.style.top = Math.max(12, Math.min(b.bottom + 8, innerHeight - pop.offsetHeight - 12)) + 'px'; $('#situation').setAttribute('aria-expanded', btn.id === 'situation'); if (k === 'estate') { $('#estIn').focus(); $('#estIn').select(); } }
const closePop = () => { pop.hidden = true; anchor = null; $('#situation').setAttribute('aria-expanded', false); };
const changed = () => show(false, 'move');
pop.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, all = pop.dataset.k === 'all'; if (d.setWho) S.who = d.setWho; if (d.setEstate) S.estate = +d.setEstate; if (d.setYear) FIG.year = +d.setYear; if (d.setState) { S.state = d.setState; S.fund = null; if (S.dest === S.state) S.dest = S.compare.find(c => c !== S.state) || 'IL'; } if (d.setDest) { if (S.mv !== 'map' && d.setDest === S.state) return; choose(d.setDest); } if (!all) closePop(); changed(); if (all) fillPop('all'); });
pop.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'estIn') { const v = parseFloat(e.target.value.replace(/[^0-9.]/g, '')); if (v >= .5 && v <= 1000) { S.estate = v * 1e6; closePop(); changed(); } } });
/* ---- typed amounts and sliders ---- */
const amount = s => { const m = String(s).replace(/[$,\s]/g, '').toLowerCase().match(/^(\d*\.?\d+)(k|m|b)?/); if (!m) return null; const n = +m[1]; return n * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2]] || (n < 1000 ? 1e6 : 1)); };
const LIMIT = { home: [5e4, 1e8], paid: [0, 1e8], next: [5e4, 1e8], amount: [1e5, 1e9], charity: [1e5, 1e9] };
document.addEventListener('change', e => { const k = e.target.dataset?.money, r = e.target.dataset?.rate, c = e.target.dataset?.cost; if (c) { setCost(c, e.target.value); changed(); setTimeout(refresh, 0, true); return; } if (e.target.id === 'heirs') { S.heirs = e.target.value; return changed(); } if (k) { const v = amount(e.target.value); if (v !== null) { const top = k === 'amount' ? S.estate * .9 : k === 'charity' ? S.estate / 2 : LIMIT[k][1]; S[k] = Math.max(LIMIT[k][0], Math.min(top, v)); } changed(); setTimeout(refresh, 0, true); } if (r) { const v = parseFloat(e.target.value); if (v >= 0 && v <= 60) S[r] = v / 100; changed(); } });
document.addEventListener('input', e => { const d = e.target.dataset || {}; if (d.sl) S[d.sl] = +e.target.value; else if (d.assume) ASSUME[d.assume] = +e.target.value; else return; V().live?.(ctx); if (d.sl === 'span') refresh(); link(); });
/* ---- the drawer ---- */
let trail = [], from = null; const D = $('#drawer'), shade = $('#shade'), isOpen = () => D.classList.contains('on');
const drawer = (html, fresh = true) => { if (fresh) trail = []; if (!isOpen()) from = document.activeElement; trail.push(html); D.innerHTML = `<button class="x" data-close aria-label="Close">×</button>${trail.length > 1 ? '<button class="link back" data-back>Back</button>' : ''}` + html; const id = D.querySelector('h2')?.textContent; linkTerms([...D.querySelectorAll('p:not(.fine), .xp')], new Set(Object.keys(EXPLAIN).filter(k => EXPLAIN[k].t === id))); D.inert = false; D.classList.add('on'); shade.classList.add('on'); D.scrollTop = 0; D.querySelector('.x').focus({ preventScroll: true }); };
const closeDrawer = () => { if (!isOpen()) return; D.classList.remove('on'); shade.classList.remove('on'); D.inert = true; from?.focus?.({ preventScroll: true }); };
const toggleNotes = () => { S.notes = !S.notes; notes(); resize(); ctx.lines('move', 300); };
/* ---- keys and clicks ---- */
addEventListener('beforeprint', () => { $('#sheet').innerHTML = sheet(); });
addEventListener('keydown', e => { const k = e.key; if (e.target.matches('input:not([type=range]),select') || e.metaKey || e.ctrlKey || e.altKey) { if (k === 'Escape') { closePop(); closeDrawer(); } if (k === 'Enter' && e.target.matches('[data-money],[data-rate],[data-cost]')) e.target.blur(); return; } if (e.target.matches('[type=range]') && k !== 'Escape' && !k.startsWith('Page')) return;
  if (k === 'Escape') { if (!pop.hidden) closePop(); else if (isOpen()) closeDrawer(); else if (S.present) present(false); else if (V().clear?.(ctx)) moved(); return; } if ((k === ' ' || k === 'Enter') && e.target.closest('button,a')) return; if (isOpen()) return; const is = (...q) => q.includes(k.toLowerCase());
  if (['ArrowRight', 'PageDown', ' '].includes(k)) { e.preventDefault(); closePop(); step(1); } else if (['ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); closePop(); step(-1); } else if (is('p')) present(!S.present); else if (is('f')) full(); else if (is('n') && S.present) toggleNotes(); else if (is('d')) { if (S.piece) drawer(detail(S.piece)); else if (S.present) drawer(more()); } });
document.addEventListener('click', e => { const q = s => e.target.closest(s), t = q('button'); if (q('#pop') || !e.target.isConnected) return; if (t && e.detail && !sec.contains(t)) t.blur(); const pk = q('[data-pick]'); if (pk) { anchor === pk ? closePop() : openPop(pk, pk.dataset.pick); return; } if (q('#situation')) { pop.hidden ? openPop(q('#situation'), 'all') : closePop(); return; } if (!pop.hidden) closePop();
  if (q('[data-x]')) return drawer(page(q('[data-x]').dataset.x), !isOpen()); if (q('[data-back]')) { trail.pop(); return drawer(trail.pop(), false); } if (q('[data-detail]')) return drawer(detail(q('[data-detail]').dataset.detail)); if (q('[data-more]')) return drawer(more()); if (q('[data-costs]')) return drawer(worksheet()); if (q('[data-clearcosts]')) { S.own = {}; changed(); return refresh(true); } if (q('[data-year]')) { FIG.year = +q('[data-year]').dataset.year; changed(); return drawer(figures()); }
  if (q('[data-leave]')) { closeDrawer(); return present(false); } if (q('#figuresBtn')) return drawer(figures()); if (q('[data-figures]')) { drawer(figures()); return $('#' + q('[data-figures]').dataset.figures)?.scrollIntoView(); } if (q('[data-brackets]')) return drawer(brackets(q('[data-brackets]').dataset.brackets)); if (q('[data-close]') || q('#shade')) return closeDrawer(); if (q('#printBtn')) return print();
  if (q('#presentBtn')) return present(true); if (q('[data-notes]')) return toggleNotes(); if (q('#home')) { if (S.present) present(false); go('cover'); window.scrollTo(0, 0); return; } if (q('[data-tab]')) return go(q('[data-tab]').dataset.tab); if (q('[data-go]')) { if (S.present) { S.present = false; } return go(q('[data-go]').dataset.go); } if (q('[data-rail]')) { toRail(+q('[data-rail]').dataset.rail); return show(true); } if (q('#next')) return step(1); if (q('#back')) return step(-1);
  if (q('.page')) { const r = V().click?.(e, ctx); if (r === 'turn') show(true); else if (r === 'draw' || r === 'move') show(false, r); else { bars(); if (S.present) notes(); link(); } } });
const tip = $('#tip'); document.addEventListener('pointermove', e => { const h = pop.hidden && !isOpen() && V().tip?.(e); tip.hidden = !h; if (h) { tip.innerHTML = h; tip.style.left = Math.min(e.clientX + 16, innerWidth - tip.offsetWidth - 10) + 'px'; tip.style.top = (e.clientY + 22 + tip.offsetHeight > innerHeight ? e.clientY - tip.offsetHeight - 14 : e.clientY + 20) + 'px'; } if (V() === cover) lean(.42 + (e.clientX / innerWidth - .5) * .7); }, { passive: true });
document.addEventListener('mouseover', e => { if (Date.now() >= busy && sec.contains(e.target)) V().over?.(e, ctx); });
document.addEventListener('scroll', e => { if (e.target === sec) setScroll(sec.scrollTop); }, true);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { resize(); V().resize?.(); run(V().lines(), 'move', 0); }, 120); });
addEventListener('hashchange', () => { closeDrawer(); const p = read(); S.present = p; if (p) openAt(S.tab); show(true); });
/* the mark: three rings of fine line */
$('#seal').innerHTML = [[46, 12], [36, 12], [26, 12]].map(([r, n], q) => { let d = ''; for (let k = 0; k <= 720; k++) { const a = k / 720 * Math.PI * 2, z = r + 5 * Math.cos(n * a + q * Math.PI); d += (k ? 'L' : 'M') + (z * Math.cos(a)).toFixed(1) + ' ' + (z * Math.sin(a)).toFixed(1); } return `<path d="${d}"/>`; }).join('');
const start = () => { FIG.year = defaultYear(); applyYear(FIG.year); S.present = read(); if (S.present) openAt(S.tab); init($('#gl')); show(true); pull().then(hit => { if (hit && !isOpen() && pop.hidden && !document.activeElement?.matches('input')) show(false, 'move'); }); };
Promise.race([Promise.all(['300 40px Newsreader', 'italic 300 40px Newsreader', '400 16px Archivo'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1800))]).then(start, start);

/* ── Big numbers fit their panel ──
   A big figure that would run past its panel (or the window) is set just small enough to fit; figures that fit keep
   their full size. Rechecked whenever the page changes, the window is resized, the fonts load or a move settles. */
const FIT_SEL = '.big';
function fitBigNumbers() {
  for (const el of document.querySelectorAll(FIT_SEL)) {
    el.style.fontSize = '';
    const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect();
    if (!b.width || !el.getClientRects().length) continue;
    let room = innerWidth - b.left - 2;
    for (let a = el, i = 0; a && a !== document.body && i < 5; a = a.parentElement, i++) {
      const cs = getComputedStyle(a); if (cs.display.startsWith('inline') || cs.display === 'contents') continue;
      const ab = a.getBoundingClientRect(); room = Math.min(room, ab.right - parseFloat(cs.paddingRight) - b.left);
    }
    if (room > 0 && b.width > room + 0.5) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room / b.width * 0.98).toFixed(2) + 'px';
  }
}
(() => {
  let raf = 0; const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fitBigNumbers); };
  const start = () => {
    new MutationObserver(soon).observe(document.body, { childList: true, characterData: true, subtree: true });
    addEventListener('resize', soon); addEventListener('transitionend', soon, true); addEventListener('animationend', soon, true);
    if (document.fonts) document.fonts.ready.then(soon); soon();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

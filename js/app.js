import { S, name, READY } from './household.js'; import { STATES, applyYear } from './data/states.js'; import { FIG, years, defaultYear } from './data/federal.js'; import { pull } from './data/pull.js'; import { money } from './format.js'; import { GOALS } from './content/goals.js'; import { EXPLAIN, page } from './content/explain.js';
import cover from './views/cover.js'; import built from './views/built.js'; import { figures, brackets, detail, linkTerms } from './drawers.js'; import { sheet } from './print.js'; import { init, go as run, setAlive, setScroll, resize, lean, calm } from './lines.js';
const $ = s => document.querySelector(s), TABS = [['cover', 'Opening', cover], ['want', 'What you want'], ['built', 'What gets built', built], ['taxes', 'Two taxes'], ['death', 'When one of you dies'], ['move', 'If you moved'], ['give', 'If you gave some away'], ['roles', 'Who does what']];
const open = () => TABS.filter(t => READY.has(t[0])), V = () => TABS.find(t => t[0] === S.tab)[2]; let sec = $('#pageA'), busy = 0;
/* ---- the link: the screen, then anything that isn't the default ---- */
const BASE = { who: 'couple', estate: 30e6, state: 'IL', goals: 'spouse.state' };
function write() { const q = [], g = [...S.goals].join('.'); if (S.who !== BASE.who) q.push('w=' + S.who); if (S.estate !== BASE.estate) q.push('e=' + +(S.estate / 1e6).toFixed(3)); if (S.state !== BASE.state) q.push('s=' + S.state); if (g !== BASE.goals) q.push('g=' + g); if (FIG.year !== defaultYear()) q.push('y=' + FIG.year); try { history.replaceState(null, '', '#' + S.tab + (q.length ? '?' + q.join('&') : '')); } catch {} }
function read() { const [path, query] = decodeURIComponent(location.hash.slice(1)).split('?'), v = Object.fromEntries((query || '').split('&').map(p => p.split('='))), st = (v.s || '').toUpperCase(), tab = path.split('/')[0];
  if (v.w === 'one' || v.w === 'couple') S.who = v.w; if (+v.e >= .5 && +v.e <= 1000) S.estate = +v.e * 1e6; if (STATES[st]) S.state = st; if (v.g !== undefined) S.goals = new Set(v.g.split('.').filter(g => GOALS.some(q => q.id === g))); if (years().includes(+v.y)) FIG.year = +v.y; S.tab = READY.has(tab) ? tab : 'cover'; S.focus = S.piece = null; }
/* ---- drawing a screen ---- */
const link = () => linkTerms([...sec.querySelectorAll('.panel .say')], new Set([...sec.querySelectorAll('.term')].map(e => e.dataset.x)));
const ctx = { link, lines: (how, ms) => run(V().lines(), how, ms), redraw: () => show(false) };
function show(fresh, how = 'draw') {
  applyYear(FIG.year); $('#situation').textContent = `${S.who === 'couple' ? 'Couple' : 'One person'}, ${money(S.estate)}, ${name(S.state)}`; $('#figuresBtn').textContent = `${FIG.year} figures`;
  if (fresh) { const was = sec; sec = sec.id === 'pageA' ? $('#pageB') : $('#pageA'); was.classList.remove('on'); was.inert = true; setTimeout(() => { if (was !== sec) was.innerHTML = ''; }, 400); sec.inert = false; } const at = fresh ? 0 : sec.scrollTop;
  sec.className = `page p-${S.tab}${fresh ? '' : ' on'}`; V().render(sec); sec.scrollTop = at; setScroll(at); link(); setAlive(true); run(V().lines(), how, how === 'move' ? 0 : fresh ? 1250 : 1000); if (fresh) { sec.offsetWidth; sec.classList.add('on'); } rail(); write(); }
function rail() { const i = TABS.findIndex(t => t[0] === S.tab), n = V().beats?.() || 1, b = V().beat?.() || 0, T = open(), k = T.findIndex(t => t[0] === S.tab);
  $('#rail').innerHTML = TABS.filter(t => t[0] !== 'death' || S.who === 'couple').map(t => { const j = TABS.indexOf(t), ok = READY.has(t[0]); return `<button data-tab="${t[0]}" style="--p:${j < i && ok ? 100 : j === i ? (b + 1) / n * 100 : 0}%" ${ok ? '' : 'disabled'} ${j === i ? 'aria-current="page"' : ''}>${t[1]}</button>`; }).join(''); $('#back').disabled = !k && !b; $('#next').disabled = k === T.length - 1 && b === n - 1; }
const go = tab => { if (!READY.has(tab)) return; S.focus = S.piece = null; if (tab === S.tab) { if (V().clear?.(ctx)) rail(); return; } S.tab = tab; busy = Date.now() + (calm ? 0 : 1300); show(true); };
function step(d) { if (Date.now() < busy) return; const n = V().beats?.() || 1, b = (V().beat?.() || 0) + d; if (b >= 0 && b < n) { busy = Date.now() + (calm ? 0 : 620); V().to(b, ctx); rail(); return; } const T = open(), t = T[T.findIndex(x => x[0] === S.tab) + d]; if (t) go(t[0]); }
/* ---- picking the household ---- */
const pop = $('#pop');
const SEC = { who: () => `<div class="row">${[['couple', 'A married couple'], ['one', 'One person']].map(q => `<button data-set-who="${q[0]}" aria-pressed="${S.who === q[0]}">${q[1]}</button>`).join('')}</div>`,
  estate: () => `<div class="row wrap">${[5, 10, 15, 20, 30, 40, 60, 100].map(v => `<button data-set-estate="${v * 1e6}" aria-pressed="${S.estate === v * 1e6}">$${v}M</button>`).join('')}</div><label class="type">Or type an amount <input id="estIn" inputmode="decimal" value="${+(S.estate / 1e6).toFixed(3)}" aria-label="Estate in millions"> million</label>`,
  year: () => `<div class="row">${years().map(y => `<button data-set-year="${y}" aria-pressed="${y === FIG.year}">${y} rules</button>`).join('')}</div>`,
  state: () => `<div class="states">${Object.keys(STATES).map(c => `<button data-set-state="${c}" aria-pressed="${S.state === c}">${STATES[c].name}</button>`).join('')}</div>` };
const fillPop = () => { pop.innerHTML = SEC.who() + SEC.estate() + SEC.year() + SEC.state(); };
function openPop() { fillPop(); pop.hidden = false; const b = $('#situation').getBoundingClientRect(), w = pop.offsetWidth; pop.style.left = Math.max(12, Math.min(b.left, innerWidth - w - 12)) + 'px'; pop.style.top = b.bottom + 8 + 'px'; $('#situation').setAttribute('aria-expanded', true); }
const closePop = () => { pop.hidden = true; $('#situation').setAttribute('aria-expanded', false); };
pop.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.setWho) S.who = d.setWho; if (d.setEstate) S.estate = +d.setEstate; if (d.setYear) FIG.year = +d.setYear; if (d.setState) S.state = d.setState; show(false); fillPop(); });
pop.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'estIn') { const v = parseFloat(e.target.value.replace(/[^0-9.]/g, '')); if (v >= .5 && v <= 1000) { S.estate = v * 1e6; closePop(); show(false); } } });
/* ---- the drawer ---- */
let trail = [], from = null; const D = $('#drawer'), shade = $('#shade'), isOpen = () => D.classList.contains('on');
const drawer = (html, fresh = true) => { if (fresh) trail = []; if (!isOpen()) from = document.activeElement; trail.push(html); D.innerHTML = `<button class="x" data-close aria-label="Close">×</button>${trail.length > 1 ? '<button class="link back" data-back>Back</button>' : ''}` + html; const id = D.querySelector('h2')?.textContent; linkTerms([...D.querySelectorAll('p:not(.fine), .xp')], new Set(Object.keys(EXPLAIN).filter(k => EXPLAIN[k].t === id))); D.inert = false; D.classList.add('on'); shade.classList.add('on'); D.scrollTop = 0; D.querySelector('.x').focus({ preventScroll: true }); };
const closeDrawer = () => { if (!isOpen()) return; D.classList.remove('on'); shade.classList.remove('on'); D.inert = true; from?.focus?.({ preventScroll: true }); };
/* ---- keys and clicks ---- */
addEventListener('beforeprint', () => { $('#sheet').innerHTML = sheet(); });
addEventListener('keydown', e => { const k = e.key; if (e.target.matches('input,select') || e.metaKey || e.ctrlKey || e.altKey) { if (k === 'Escape') closePop(); return; }
  if (k === 'Escape') { if (!pop.hidden) closePop(); else if (isOpen()) closeDrawer(); else if (V().clear?.(ctx)) rail(); return; } if ((k === ' ' || k === 'Enter') && e.target.closest('button,a')) return; if (isOpen()) return;
  if (['ArrowRight', 'PageDown', ' '].includes(k)) { e.preventDefault(); closePop(); step(1); } else if (['ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); closePop(); step(-1); } else if ((k === 'f' || k === 'F') && V().clear?.(ctx)) rail(); else if ((k === 'd' || k === 'D') && S.piece) drawer(detail(S.piece)); });
document.addEventListener('click', e => { const q = s => e.target.closest(s), t = q('button'); if (q('#pop') || !e.target.isConnected) return; if (t && e.detail) t.blur(); if (q('#situation')) { pop.hidden ? openPop() : closePop(); return; } if (!pop.hidden) closePop();
  if (q('[data-x]')) return drawer(page(q('[data-x]').dataset.x), !isOpen()); if (q('[data-back]')) { trail.pop(); return drawer(trail.pop(), false); } if (q('[data-detail]')) return drawer(detail(q('[data-detail]').dataset.detail)); if (q('[data-year]')) { FIG.year = +q('[data-year]').dataset.year; show(false); return drawer(figures()); }
  if (q('#figuresBtn')) return drawer(figures()); if (q('[data-figures]')) { drawer(figures()); return $('#' + q('[data-figures]').dataset.figures)?.scrollIntoView(); } if (q('[data-brackets]')) return drawer(brackets(q('[data-brackets]').dataset.brackets)); if (q('[data-close]') || q('#shade')) return closeDrawer(); if (q('#printBtn')) return print();
  if (q('[data-tab]')) return go(q('[data-tab]').dataset.tab); if (q('#next')) return step(1); if (q('#back')) return step(-1); if (q('.page')) { V().click?.(e, ctx); rail(); } });
document.addEventListener('mouseover', e => { if (Date.now() >= busy && sec.contains(e.target)) V().over?.(e, ctx); });
document.addEventListener('scroll', e => { if (e.target === sec) setScroll(sec.scrollTop); }, true);
addEventListener('mousemove', e => { if (S.tab === 'cover') lean(.42 + (e.clientX / innerWidth - .5) * .7); }, { passive: true });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { resize(); run(V().lines(), 'move', 0); }, 120); });
addEventListener('hashchange', () => { closeDrawer(); read(); show(true); });
/* the mark: three rings of fine line */
$('#seal').innerHTML = [[46, 12], [36, 12], [26, 12]].map(([r, n], q) => { let d = ''; for (let k = 0; k <= 720; k++) { const a = k / 720 * Math.PI * 2, z = r + 5 * Math.cos(n * a + q * Math.PI); d += (k ? 'L' : 'M') + (z * Math.cos(a)).toFixed(1) + ' ' + (z * Math.sin(a)).toFixed(1); } return `<path d="${d}"/>`; }).join('');
const start = () => { FIG.year = defaultYear(); applyYear(FIG.year); read(); init($('#gl')); show(true); pull().then(hit => { if (hit && !isOpen() && pop.hidden) show(false, 'move'); }); };
Promise.race([Promise.all(['300 40px Newsreader', 'italic 300 40px Newsreader', '400 16px Archivo'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1800))]).then(start, start);

/* Reads newer published figures when it can. The copy in federal.js and states.js always works, every number is range-checked
   before it's used, and the last good copy is kept for next time. */
import { FEDERAL, GIVING, RATE_MONTHS } from './federal.js'; import { STATES } from './states.js'; import { checkedOn } from '../format.js';
const FIGS = 'https://devanaire02.github.io/figures/', RAW = 'https://raw.githubusercontent.com/devanaire02/figures/main/';
const FILES = [ /* the last one isn't published yet */
  { on: true, use: mergeYears, urls: [FIGS + 'figures.json', RAW + 'figures.json'] },
  { on: true, use: mergeRates, urls: ['https://devanaire02.github.io/estate-tax-strategies/data/rates.json'] },
  { on: true, use: mergeStates, urls: [FIGS + 'states.json', RAW + 'states.json'] },
  { on: false, use: mergeGiving, urls: [FIGS + 'trust-and-giving.json', RAW + 'trust-and-giving.json'] }];
const KEEP = 'aai_estate_connected_v1', num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi, year = k => /^20\d\d$/.test(k), day = v => /^\d{4}-\d{2}-\d{2}$/.test(v || ''), words = v => typeof v === 'string' && v.length < 400 && !/[<>]/.test(v);
const rows = t => Array.isArray(t) && t.length > 1 && t.length < 40 && t.every((r, i) => Array.isArray(r) && r.length === 3 && r.every(v => num(v, 0, 1e10)) && r[2] <= 40 && (!i || r[0] > t[i - 1][0]));
export function mergeYears(f) { let hit = false; for (const [k, y] of Object.entries(f?.years || {})) { if (!year(k) || !y || !num(y.fedExemption, 1e6, 1e8) || !num(y.gstExemption, 1e6, 1e8) || !num(y.annualExclusion, 1e4, 1e5) || !words(y.source) || !day(y.lastVerified)) continue;
  if (FEDERAL[k] && y.lastVerified <= FEDERAL[k].lastVerified) continue; FEDERAL[k] = { exemption: y.fedExemption, gst: y.gstExemption, annual: y.annualExclusion, rate: FEDERAL[k]?.rate ?? .40, source: y.source.split(';')[0], lastVerified: y.lastVerified };
  if (num(y.ilExemption, 1e6, 1e8)) STATES.IL.estate.byYear[k] = y.ilExemption; hit = true; } return hit; }
export function mergeRates(f) { let hit = false; for (const [k, r] of Object.entries(f?.months || {})) { if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(k) || !r || !['r7520', 'mid', 'long'].every(q => num(r[q], .1, 15)) || !/^Rev\. Rul\. 20\d\d-\d+$/.test(r.ruling || '')) continue; if (RATE_MONTHS[k]?.r7520 === r.r7520 && RATE_MONTHS[k].long === r.long) continue; RATE_MONTHS[k] = { r7520: r.r7520, mid: r.mid, long: r.long, ruling: r.ruling }; hit = true; } return hit; }
export function mergeGiving(f) { let hit = false; for (const [k, g] of Object.entries(f?.years || {})) { if (!year(k) || !g || !rows(g.trust) || !num(g.gains15, 500, 2e4) || !num(g.gains20, 5e3, 1e5) || !num(g.joint37, 3e5, 5e6) || !num(g.qcd, 5e4, 5e5) || !num(g.qcdSplit, 2e4, 3e5) || !words(g.source) || !day(g.lastVerified)) continue; if (GIVING[k] && g.lastVerified <= GIVING[k].lastVerified) continue; GIVING[k] = { trust: g.trust, gains15: g.gains15, gains20: g.gains20, joint37: g.joint37, qcd: g.qcd, qcdSplit: g.qcdSplit, source: g.source, lastVerified: g.lastVerified }; hit = true; } return hit; }
/* Amounts, brackets, rates and dates come in this way. A change in how a state figures its tax, or a state adding or dropping one, is a change to the page.
   checked is when the whole entry was reviewed. estate.checked is when the monthly check last confirmed the exemption. */
const HEIRS = ['spouse', 'children', 'grandchildren', 'sibling', 'friend'], brackets = t => Array.isArray(t) && t.length < 40 && t.every((r, i) => Array.isArray(r) && r.length === 3 && r.every(v => num(v, 0, 1e10)) && r[2] <= 40 && (!i || r[0] > t[i - 1][0]));
const link = v => typeof v === 'string' && /^https:\/\/[^\s"'<>]+$/.test(v), src = v => v && words(v.t) && link(v.u);
/* a state's entry is used whole or not at all, so a date never moves without its figures */
const each = (o, test) => Object.entries(o || {}).every(([k, v]) => year(k) && (v === null || test(v)));
const sound = (s, have) => day(s.checked) && !!s.estate === !!have.estate && !!s.inherit === !!have.inherit
  && (!s.estate || s.estate.method === have.estate.method && each(s.estate.byYear, v => num(v, 5e5, 1e8)) && each(s.estate.creditByYear, v => num(v, 1e4, 1e6)) && s.estate.table?.length && brackets(s.estate.table) && day(s.estate.lawChanged) && src(s.estate.source) && (!s.estate.checked || day(s.estate.checked)))
  && (!s.inherit || HEIRS.every(h => brackets(s.inherit[h])) && src(s.inheritSource))
  && s.income && num(s.income.top, 0, 15) && num(s.income.gains, 0, 15) && ['Not taxed', 'Partly taxed', 'Mostly taxed'].includes(s.income.retirement) && words(s.income.detail) && link(s.income.source);
const given = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null));
export function mergeStates(f) { let hit = false; for (const [c, s] of Object.entries(f?.states || {})) { const have = STATES[c]; if (!have || !s || !sound(s, have) || s.checked < have.checked || !(checkedOn(s) > checkedOn(have))) continue;
  if (s.estate) { const e = have.estate, n = s.estate; Object.assign(e.byYear, given(n.byYear)); if (n.creditByYear) e.creditByYear = { ...e.creditByYear, ...given(n.creditByYear) }; e.table = n.table; e.lawChanged = n.lawChanged; e.source = { t: n.source.t, u: n.source.u }; if (n.checked) e.checked = n.checked; }
  if (s.inherit) { for (const h of HEIRS) have.inherit[h] = s.inherit[h]; have.inheritSource = { t: s.inheritSource.t, u: s.inheritSource.u }; }
  const { top, gains, retirement, detail, source } = s.income; have.income = { top, gains, retirement, detail, source }; have.checked = s.checked; hit = true; } return hit; }
const take = (use, f) => { try { return use(f); } catch { return false; } };
try { const c = JSON.parse(localStorage.getItem(KEEP) || 'null'); if (c) FILES.forEach((f, i) => f.on && c[i] && take(f.use, c[i])); } catch {}
async function read(urls) { for (const u of urls) { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000); try { const r = await fetch(u, { signal: stop.signal, cache: 'no-cache' }); if (r.ok) return await r.json(); } catch {} finally { clearTimeout(t); } } return null; }
export const pull = () => Promise.all(FILES.map(f => f.on ? read(f.urls) : null)).then(got => { const hit = got.map((g, i) => g ? take(FILES[i].use, g) : false).some(Boolean); try { const was = JSON.parse(localStorage.getItem(KEEP) || '[]'); localStorage.setItem(KEEP, JSON.stringify(got.map((g, i) => g || was[i] || null))); } catch {} return hit; });

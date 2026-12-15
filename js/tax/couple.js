import { STATES } from '../data/states.js';
import { fed, INFLATION, ASSUME, GAINS } from '../data/federal.js';
import { estateTax, inheritanceTax, stateBill, hasEstate, hasInherit } from './state.js';
const pos = x => Math.max(0, x);
const two = h => h.who === 'couple' ? 2 : 1;
export const fedTax = (E, deductible, ex) => fed().rate * pos(E - deductible - ex);
export const exemptionIn = n => Math.round(fed().exemption * (1 + INFLATION.rate) ** n / 1e4) * 1e4;
const ported = h => h.who === 'couple' ? (STATES[h.state].estate || {}).ex || 0 : 0;
/* Lifetime gifts that count when a state figures its tax. Illinois and Connecticut count the survivor's own half. Hawaii lets a couple
   combine exemptions, so it counts both halves. The other states only look back one to three years, and gifts are assumed older than that. */
export const giftsCounted = (h, G) => h.state === 'HI' ? G : h.state === 'IL' || h.state === 'CT' ? G / two(h) : 0;

/* If nothing changes: everything passes to the survivor, then to the heirs. Assumes the federal election that carries over the first spouse's exemption. */
export function nothing(h) {
  const s = stateBill(h.state, h.estate, { ported: ported(h) }).total;
  const f = fedTax(h.estate, s, two(h) * fed().exemption); return { s, f, total: s + f };
}
const canPort = h => !!(STATES[h.state].estate || {}).portable;
export const bypassSize = h => h.who === 'couple' && hasEstate(h.state) && !canPort(h) ? Math.min(h.estate / 2, STATES[h.state].estate.ex) : 0;
/* A bypass trust filled with the first spouse's state exemption, today's values */
export function withBypass(h) {
  const b = bypassSize(h), s = estateTax(h.state, h.estate - b, {}), f = fedTax(h.estate, s, 2 * fed().exemption);
  const n = nothing(h); return b && s + f < n.total ? { b, s, f, total: s + f } : { b: 0, ...n };
}
/* Stay and plan: lifetime gifts, split between the spouses, plus the bypass. Tax at the first death is paid from outside the marital trust. */
export const planGifts = h => Math.min(fed().exemption, Math.round(h.estate * .2 / 5e5) * 5e5);
export function stayAndPlan(h, { gifts = planGifts(h), bypass = true } = {}) {
  if (!STATES[h.state].tax.length) return { gifts: 0, b: 0, first: 0, ...nothing(h) };
  const E = h.estate, G = Math.min(gifts, E * .9), m = h.who === 'couple', g = giftsCounted(h, G);
  let s, b = 0, first = 0;
  if (hasEstate(h.state)) {
    if (m && bypass && !canPort(h)) b = pos(Math.min(E / 2 - G / 2, STATES[h.state].estate.ex));
    first = b ? estateTax(h.state, b, { gifts: g }) : 0;
    s = first + stateBill(h.state, pos(E - G - b - first), { gifts: g, ported: ported(h) }).total;
  } else s = inheritanceTax(h.state, E - G);
  const f = fedTax(E, s, two(h) * fed().exemption); return { gifts: G, b, first, s, f, total: s + f };
}
/* Moving away: the new state's tax, the old state's tax on real estate kept there, and the federal tax after both */
export function keptTax(h, R) {
  if (!R) return 0; const k = STATES[h.state].keep; if (!k) return 0; const R1 = Math.min(R, h.estate);
  return k === 'share' ? stateBill(h.state, h.estate, { ported: ported(h) }).total * R1 / h.estate : k === 'alone' ? estateTax(h.state, R1, {}) : inheritanceTax(h.state, R1);
}
export function moved(h, to, R = 0) {
  const there = stateBill(to, h.estate, { ported: h.who === 'couple' ? (STATES[to].estate || {}).ex || 0 : 0 }).total * (h.estate - R) / h.estate, kept = keptTax(h, R), s = there + kept;
  const f = fedTax(h.estate, s, two(h) * fed().exemption); return { there, kept, s, f, total: s + f };
}
/* State tax saved by each $5M given away, today's values, before growth */
export function perFiveGiven(h) {
  if (h.estate < 8e6) return null; const G = 5e6;
  return pos(stateBill(h.state, h.estate, { ported: ported(h) }).total - stateBill(h.state, h.estate - G, { gifts: giftsCounted(h, G), ported: ported(h) }).total);
}
export function federalStarts(h) { let lo = 0, hi = 4e9; for (let i = 0; i < 70; i++) { const E = (lo + hi) / 2; if (nothing({ ...h, estate: E }).f > 0) hi = E; else lo = E; } return hi; }

/* ---- The first death, the survivor's years and the second death ----
   fund: 'state'   = bypass filled with the state exemption, the rest to a marital trust
         'federal' = also fill the federal exemption (through a state-only QTIP where the state taxes estates)
   kids: Pennsylvania only. true = children can also benefit from the bypass, so it is taxed going in */
export function fundChoices(h) {
  if (hasEstate(h.state)) return STATES[h.state].estate.stateQtip && fed().exemption > STATES[h.state].estate.ex && h.estate / 2 > STATES[h.state].estate.ex ? ['state', 'federal'] : ['state'];
  return h.state === 'PA' ? ['kids', 'spouse'] : ['federal', 'none'];
}
export function twoDeaths(h, fund) {
  const A = ASSUME, half = h.estate / 2, st = STATES[h.state], g = 1 + A.growth, ex0 = fed().exemption;
  let bypass = 0, gap = 0, first = 0;
  if (hasEstate(h.state)) { bypass = Math.min(half, st.estate.ex, ex0); if (fund === 'federal') gap = pos(Math.min(half, ex0) - bypass); }
  else if (fund !== 'none') bypass = Math.min(half, ex0);
  const marital = half - bypass - gap, gross = bypass;
  if (hasInherit(h.state) && !hasEstate(h.state) && fund !== 'spouse') { first = inheritanceTax(h.state, bypass); bypass -= first; }
  const p = { own: half, marital, gap, bypass }, spend = A.spend * half;
  for (let y = 0; y < A.years; y++) { for (const k in p) p[k] *= g; let due = spend; for (const k of ['own', 'marital', 'gap', 'bypass']) { const t = Math.min(p[k], due); p[k] -= t; due -= t; } }
  const start = { own: half, marital, gap, bypass };
  const unused = pos(ex0 - gross - gap), ex = exemptionIn(A.years) + unused, carried = canPort(h) ? pos(st.estate.ex - bypass) : 0;
  const taxes = (extraBy = 0, extraGap = 0) => {
    const fedE = p.own + p.marital + extraBy + extraGap, stE = p.own + p.marital + p.gap + extraBy + (fund === 'spouse' ? p.bypass : 0);
    const s = hasEstate(h.state) ? estateTax(h.state, stE, { ported: carried }) : inheritanceTax(h.state, stE);
    const f = fedTax(fedE, stE ? s * Math.min(1, fedE / stE) : 0, ex); return { s, f, fedE, stE, total: s + f };
  };
  const t = taxes(), up = pos(p.bypass - bypass), upGap = pos(p.gap - gap), w = taxes(up, upGap);
  const rate = gainsRate(h.state);
  /* where property belongs half to each spouse by law, both halves get a new basis at the first death */
  const community = !!st.community, erased = (community ? 2 : 1) * half * (1 - A.basis);
  return { half, start, end: p, first, spend, ex, unused, ownEx: exemptionIn(A.years), ...t, total: t.total + first, growth: up + upGap, avoided: w.total - t.total, rate, gainsTax: (up + upGap) * rate, community,
    family: p.own + p.marital + p.gap + p.bypass - t.total, b0: A.basis, erased };
}
export const gainsRate = c => GAINS.federal + GAINS.niit + (STATES[c].income?.gains ? STATES[c].income.gains / 100 : 0);

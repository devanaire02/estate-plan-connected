/* Give without letting go: what moving an amount out does over the years ahead.
   The estate with the gift and the estate without it both grow to the same date, so the two tax bills are comparable. */
import { STATES } from '../data/states.js';
import { fed, rates, giving, GAINS, ASSUME } from '../data/federal.js';
import { stateBill, estateTax } from './state.js';
import { fedTax, exemptionIn, giftsCounted, gainsRate } from './couple.js';
const pos = x => Math.max(0, x), couple = h => h.who === 'couple';
/* both taxes on an estate of E, some years out, after gifts that used some of the exemption */
export function billLater(h, E, used, n = ASSUME.years) {
  const c = giftsCounted(h, used), p = couple(h) ? (STATES[h.state].estate || {}).ex || 0 : 0;
  let s = stateBill(h.state, pos(E), { gifts: c, ported: p }).total; if (h.state === 'CT' && couple(h)) s += 0.12 * pos(used / 2 - STATES.CT.estate.ex);
  const f = fedTax(E + used, s, (couple(h) ? 2 : 1) * exemptionIn(n)); return { s, f, total: s + f };
}
/* id, what leaves by the end, exemption used, what comes back */
export const WAYS = ['rlt', 'sale', 'grat', 'flp', 'slat', 'dyn', 'gift'];
export function way(h, id, { amount = 5e6, basis = 1 } = {}) {
  const A = Math.min(amount, h.estate), g = ASSUME.growth, n = ASSUME.years, f = (1 + g) ** n, r = rates(); let out = 0, used = 0, back = null, alt = null;
  if (id === 'rlt') back = A * f;
  else if (id === 'sale') { let t = A; const i = r.loanLong / 100; for (let y = 0; y < n; y++) t = t * (1 + g) - A * i; out = pos(t - A); back = A + A * i * n; }
  else if (id === 'grat') { const i = r.hurdle / 100, pay = A * i / (1 - (1 + i) ** -n), run = q => { let v = A; for (let y = 0; y < n; y++) v = v * (1 + q) - pay; return pos(v); }; out = run(g); alt = run(g + .03); back = pay * n; }
  else { out = A * f; used = id === 'flp' ? A * (1 - ASSUME.discount) : A; }
  if (out < 1000) out = 0;
  const without = billLater(h, h.estate * f, 0), w = billLater(h, h.estate * f - out, used), avoided = pos(without.total - w.total);
  const gain = out * pos(1 - basis / f), rate = gainsRate(h.state);
  return { A, f, whole: A * f, out, used, back, alt, avoided, s: without.s - w.s, f2: without.f - w.f, gain, rate, gainsTax: gain * rate, net: avoided - gain * rate };
}
/* Which dollars go to charity at death. Heirs pay income tax on an inherited IRA, less a deduction for federal estate tax paid on it (IRC 691(c)). */
export function charitySwap(h, amount, rate) {
  const ex = (couple(h) ? 2 : 1) * fed().exemption, p = couple(h) ? (STATES[h.state].estate || {}).ex || 0 : 0, s = e => stateBill(h.state, e, { ported: p }).total;
  const E = pos(h.estate - amount), deduct = pos(fedTax(E, s(E), ex) - fedTax(pos(E - amount), s(pos(E - amount)), ex));
  const tax = rate * pos(amount - deduct); return { amount, tax, keep: amount - tax, deduct };
}
/* Tax on a gain kept inside a trust that pays its own tax: short-term or held over a year */
export function trustGain(code, G, long) {
  const t = giving(), b = t.trust.filter(x => G >= x[0]).at(-1), top = t.trust.at(-1)[0], niit = GAINS.niit * pos(G - top), st = code === 'IL' ? .0645 : (STATES[code].income?.gains || 0) / 100;
  const federal = long ? pos(Math.min(G, t.gains20) - t.gains15) * .15 + pos(G - t.gains20) * .20 : b[1] + (G - b[0]) * b[2] / 100;
  return federal + niit + st * G;
}


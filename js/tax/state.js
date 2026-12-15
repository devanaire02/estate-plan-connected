import { STATES } from '../data/states.js';
const pos = x => Math.max(0, x);
/* a bracket table: [over, base tax, rate %] */
export const table = (t, x) => { if (x <= 0) return 0; let r = [0, 0, 0]; for (const b of t) if (x >= b[0]) r = b; return r[1] + (x - r[0]) * r[2] / 100; };
/* finds T where f(T) = T, for a tax that is figured on an estate already reduced by that tax */
const settle = (f, hi) => { let lo = 0; for (let i = 0; i < 80; i++) { const T = (lo + hi) / 2; if (f(T) > T) lo = T; else hi = T; } return (lo + hi) / 2; };
export const hasEstate = c => STATES[c].tax.includes('estate');
export const hasInherit = c => STATES[c].tax.includes('inheritance');
/* A state's own estate tax. gifts: lifetime taxable gifts. ported: exemption carried over from a spouse. */
export function estateTax(code, E, { gifts = 0, ported = 0 } = {}) {
  const e = STATES[code].estate; if (!e || E <= 0) return 0;
  const ex = e.ex + (e.portable ? ported : 0), t = e.table;
  switch (e.method) {
    case 'interrelated': return E + gifts <= ex ? 0 : settle(T => Math.min(table(t, E - T - 60000), .4 * pos(E - T + gifts - ex)), E);
    case 'whole': { const base = code === 'CT' ? E + gifts : E; return base > ex ? Math.min(table(t, base), e.cap || Infinity) : 0; }
    case 'excess': return table(t, E - pos(code === 'HI' ? ex - gifts : ex));
    case 'credit': return pos(table(t, E - 60000) - e.credit);
    case 'capped': return pos(Math.min(table(t, E - 60000), .16 * (E - ex)));
    case 'cliff': { if (E <= ex) return 0; const full = table(t, E); return E > 1.05 * ex ? full : full - table(t, ex * (1 - (E - ex) / (.05 * ex))); }
  }
  return 0;
}
/* who: children (two adult children sharing equally), sibling or friend */
export function inheritanceTax(code, E, who = 'children') { const i = STATES[code].inherit; if (!i) return 0; const n = who === 'children' ? 2 : 1; return n * table(i[who], E / n); }
/* what the state collects when one estate passes to the heirs; an inheritance tax is credited against the same state's estate tax */
export function stateBill(code, E, o = {}) { const e = estateTax(code, E, o), i = inheritanceTax(code, E, o.who); return { estate: pos(e - i), inherit: i, total: Math.max(e, i) }; }

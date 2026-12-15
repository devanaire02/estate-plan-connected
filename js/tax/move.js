/* Everything else that moves with you. A plus number costs you more, a minus number costs you less. */
import { STATES } from '../data/states.js';
import { MOVING } from '../data/moving.js';
import { GAINS } from '../data/federal.js';
import { nothing, moved, stayAndPlan, keptTax } from './couple.js';
const pos = x => Math.max(0, x);
/* insurance on a home: the survey goes to $1 million of coverage, so a bigger home uses that figure */
export function premium(code, value) { const q = MOVING.insurance[code], pts = [[3e5, q[0]], [6e5, q[1]], [1e6, q[2]]]; if (value <= 3e5) return q[0] * value / 3e5; if (value >= 1e6) return q[2]; const i = value < 6e5 ? 0 : 1, [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * (value - a[0]) / (b[0] - a[0]); }
export function movingCosts(h, to, { home, paid, next, keep }) {
  const from = STATES[h.state], dest = STATES[to], gFrom = (from.income?.gains || 0) / 100, gTo = (dest.income?.gains || 0) / 100, known = !!(from.income && dest.income);
  const sell = keep ? 0 : home * MOVING.commission.pct / 100, gain = keep ? 0 : pos(home - sell - paid), over = pos(gain - (h.who === 'couple' ? MOVING.exclusion.joint : MOVING.exclusion.single));
  const gainTax = over * (GAINS.federal + GAINS.niit + gFrom), buy = next * MOVING.closing.pct / 100;
  const each = (v, c) => ({ upkeep: v * MOVING.upkeep.pct / 100, insurance: premium(c, v), property: v * MOVING.property[c] / 100 }), there = each(next, to), here = each(home, h.state), old = keep ? { upkeep: 0, insurance: 0, property: 0 } : here;
  const invest = h.estate * MOVING.investIncome / 100, income = known ? invest * (gTo - gFrom) : 0;
  const yearly = { upkeep: there.upkeep - old.upkeep, insurance: there.insurance - old.insurance, property: there.property - old.property, income };
  const keptBill = keep ? keptTax(h, Math.min(home, h.estate)) : 0, a = nothing(h), m = moved(h, to, keep ? Math.min(home, h.estate) : 0), p = stayAndPlan(h);
  return { sell, gain, over, gainTax, buy, there, here, invest, known, gFrom, gTo, yearly, kept: keptBill, upfront: sell + gainTax + buy, perYear: Object.values(yearly).reduce((x, y) => x + y, 0), saved: a.total - m.total, beyond: a.total - m.total - Math.max(0, a.total - p.total), planned: a.total - p.total };
}

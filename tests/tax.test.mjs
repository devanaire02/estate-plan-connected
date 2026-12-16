import { STATES } from '../js/data/states.js'; import { estateTax, inheritanceTax, stateBill } from '../js/tax/state.js'; import * as C from '../js/tax/couple.js'; import { way, charitySwap, trustGain } from '../js/tax/gifts.js'; import { movingCosts } from '../js/tax/move.js'; import { INFLATION, ASSUME, FIG } from '../js/data/federal.js';
FIG.year = 2026;
let bad = 0, n = 0; const near = (name, got, want, tol = 2) => { n++; if (!(Math.abs(got - want) <= tol)) { bad++; console.log('FAIL', name, Math.round(got), 'expected', want); } };
for (const [k, s] of Object.entries(STATES)) { if (s.estate?.check) { near(k + ' $10M', estateTax(k, 1e7), s.estate.check[0]); near(k + ' $20M', estateTax(k, 2e7), s.estate.check[1]); }
  if (s.inheritCheck) { near(k + ' children', inheritanceTax(k, 1e7, 'children'), s.inheritCheck[0]); near(k + ' sibling', inheritanceTax(k, 1e6, 'sibling'), s.inheritCheck[1]); near(k + ' friend', inheritanceTax(k, 1e6, 'friend'), s.inheritCheck[2]); } }
// Illinois Attorney General calculator
for (const [E, T] of [[4.5e6, 142857], [4.8e6, 228571], [5e6, 285714], [6e6, 456071], [1e7, 926923], [2e7, 2298966], [3e7, 3678276]]) near('IL ' + E, estateTax('IL', E), T);
near('IL $2M estate, $2.8M gifts', estateTax('IL', 2e6, { gifts: 2.8e6 }), 92910);
// New York's cliff
near('NY at the exemption', estateTax('NY', 7.35e6), 0); near('NY 7.5M', estateTax('NY', 7.5e6), 386400, 400); near('NY 7.72M', estateTax('NY', 7.72e6), 734780, 400);
const h = { who: 'couple', estate: 3e7, state: 'IL' };
near('nothing planned', C.nothing(h).total, 3678276); near('bypass saves', C.nothing(h).total - C.withBypass(h).total, 552e3, 600); near('stay and plan', C.stayAndPlan(h).total, 2.52e6, 5e3);
near('per $5M', C.perFiveGiven(h), 690e3, 600); near('federal starts', C.federalStarts(h), 34.27e6, 1e4);
// two deaths, 12 years apart, worked by hand: 6% growth, 4% spending from the survivor's own assets, exemption up 2.5% a year
near('exemption growth', INFLATION.rate, .025, 1e-9); near('years', ASSUME.years, 12, 0); near('exemption in 12 years', C.exemptionIn(12), 15e6 * 1.025 ** 12, 5e3);
{ const g = 1.06 ** 12, net = 1.06 - .04, ex = C.exemptionIn(12), il = C.twoDeaths(h, 'state'), taxable = il.end.own + il.end.marital, state = estateTax('IL', taxable), dsue = 15e6 - 4e6;
  near('IL bypass grows untouched', il.end.bypass, 4e6 * g, 1e3); near('IL state, second death', il.s, state, 3); near('IL federal, second death', il.f, .4 * Math.max(0, taxable - state - ex - dsue), 3); near('IL total', il.total, 7626e3, 1e3);
  near('IL avoided', il.avoided, 1955e3, 1e3); near('IL gains', il.gainsTax, 4e6 * (g - 1) * .2875, 1e3); near('IL family', il.family, 42618e3, 3e3); }
near('IL federal fill', C.twoDeaths(h, 'federal').total, 5360e3, 1e3); near('PA children', C.twoDeaths({ ...h, state: 'PA' }, 'kids').total, 1578e3, 1e3); near('PA spouse only', C.twoDeaths({ ...h, state: 'PA' }, 'spouse').total, 2261e3, 1e3); near('FL none', C.twoDeaths({ ...h, state: 'FL' }, 'none').total, 6030e3, 1e3); near('FL bypass', C.twoDeaths({ ...h, state: 'FL' }, 'federal').total, 0);
// moving, Illinois to Florida: a $2M home bought for $900K, sold, and a $2M home bought
{ const m = movingCosts(h, 'FL', { home: 2e6, paid: 9e5, next: 2e6, keep: false }), sell = 2e6 * .0546, gain = (2e6 - 9e5 - sell - 5e5) * .2875, close = 2e6 * .02;
  near('paid once', m.upfront, sell + gain + close, 2); near('insurance', m.yearly.insurance, 25695 - 6602, 2); near('property tax', m.yearly.property, 2e6 * (.0078 - .0177), 2); near('tax on investments', m.yearly.income, -3e7 * .02 * .0495, 2); near('each year', m.perYear, 25695 - 6602 - 19800 - 29700, 4);
  near('moving saves', C.nothing(h).total - C.moved(h, 'FL', 0).total, 3678276, 3); near('Illinois home kept', C.moved(h, 'FL', 2e6).total, 245e3, 1e3); }
// the same move with the Illinois home kept, over 20 years, then with numbers someone typed
{ const q = { home: 2e6, paid: 9e5, next: 2e6, keep: true, years: 20 }, m = movingCosts(h, 'FL', q), run = 2e4 + 25695 + 15600, o = movingCosts(h, 'FL', { ...q, own: { movers: 6e4, insurance: 4e4, visits: 15e3, care: 2e5 } }), z = movingCosts(h, 'FL', { ...q, keep: false, years: 0 });
  near('kept, up front', m.upfront, 4e4, 1); near('kept, costs over 20 years', m.spent, 4e4 + run * 20, 2); near('kept, tax on investments over 20 years', m.taxes, -594e3, 2); near('kept, in all', m.total, m.upfront + m.perYear * 20, 1);
  near('typed, up front', o.upfront, 1e5, 1); near('typed, each year', o.perYear, 2e4 + 4e4 + 15600 + 15e3 - 29700, 1); near('typed, in all', o.spent, 1e5 + (2e4 + 4e4 + 15600 + 15e3) * 20 + 2e5, 2); near('typed costs leave the estate tax alone', o.saved, m.saved, 0); near('no years, only the move', z.total, z.upfront, 0); }
// ways to give $5M, and charity
near('sale to a trust', way(h, 'sale').avoided, 261e3, 1e3); near('annuity trust at the hurdle', way(h, 'grat').avoided, 0); near('partnership', way(h, 'flp').avoided, 3457e3, 1e3); near('spousal trust', way(h, 'slat').avoided, 2857e3, 1e3); near('spousal trust, low basis', way(h, 'slat', { basis: ASSUME.basis }).net, 468e3, 1e3);
near('trust gain short', trustGain('IL', 1e5, false), 44573, 3); near('trust gain long', trustGain('IL', 1e5, true), 28335, 3);
console.log(n - bad, 'of', n, 'pass'); if (process.argv[2]) { const M = v => '$' + (v / 1e6).toFixed(3) + 'M'; const show = (l, r) => console.log(l, '| own', M(r.end.own), 'marital', M(r.end.marital), 'gap', M(r.end.gap), 'bypass', M(r.end.bypass), '| first', M(r.first), 'state', M(r.s), 'fed', M(r.f), 'total', M(r.total), '| ex', M(r.ex), '| avoided', M(r.avoided), 'gains', M(r.gainsTax), 'ahead', M(r.avoided - r.gainsTax), 'family', M(r.family));
  show('IL state  ', C.twoDeaths(h, 'state')); show('IL federal', C.twoDeaths(h, 'federal')); const p = { ...h, state: 'PA' }; show('PA kids   ', C.twoDeaths(p, 'kids')); show('PA spouse ', C.twoDeaths(p, 'spouse')); show('FL federal', C.twoDeaths({ ...h, state: 'FL' }, 'federal')); show('FL none', C.twoDeaths({ ...h, state: 'FL' }, 'none')); }
process.exit(bad ? 1 : 0);

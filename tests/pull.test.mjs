/* What the pulled state and giving files may and may not change. Run: node tests/pull.test.mjs */
import { mergeStates, mergeGiving } from '../js/data/pull.js'; import { STATES, applyYear } from '../js/data/states.js'; import { GIVING, FIG, giving } from '../js/data/federal.js'; import { checkedOn } from '../js/format.js'; import { estateTax } from '../js/tax/state.js';
let bad = 0, n = 0; const ok = (name, v) => { n++; if (!v) { bad++; console.log('FAIL', name); } };
const start = JSON.stringify(STATES), reset = () => { for (const [c, s] of Object.entries(JSON.parse(start))) STATES[c] = s; applyYear(2026); };
const sent = (c, change = () => {}) => { const s = JSON.parse(JSON.stringify(STATES[c])); s.checked = '2027-04-06'; change(s); return { states: { [c]: s } }; };
reset(); const before = Object.keys(STATES).map(c => JSON.stringify(STATES[c])); ok('the same file changes nothing', !mergeStates({ states: JSON.parse(JSON.stringify(STATES)) }) && Object.keys(STATES).every((c, i) => JSON.stringify(STATES[c]) === before[i]));
// the monthly check: a new year, with the date beside the exemption only
{ const s = JSON.parse(JSON.stringify(STATES.NY)); s.estate.checked = '2027-11-05'; s.estate.byYear[2028] = 7800000; ok('monthly New York', mergeStates({ states: { NY: s } }) && STATES.NY.estate.byYear[2028] === 7800000 && checkedOn(STATES.NY) === '2027-11-05' && STATES.NY.checked === '2026-12-15'); applyYear(2028); ok('the new year is used', estateTax('NY', 7.8e6) === 0 && estateTax('NY', 8.5e6) > 0); }
// the quarterly review
reset(); ok('Maine posts 2027', mergeStates(sent('ME', s => { s.estate.byYear[2027] = 7400000; }))); applyYear(2027); ok('Maine table moves with it', STATES.ME.estate.ex === 7400000 && STATES.ME.estate.table[1][0] === 7400000 && !STATES.ME.estate.lag);
reset(); ok('Rhode Island amount and credit', mergeStates(sent('RI', s => { s.estate.byYear[2027] = 1890000; s.estate.creditByYear = { ...s.estate.creditByYear, 2027: 91000 }; }))); applyYear(2027); ok('Rhode Island credit used', STATES.RI.estate.credit === 91000);
reset(); ok('income tax rate', mergeStates(sent('GA', s => { s.income.top = 4.99; s.income.gains = 4.99; })) && STATES.GA.income.top === 4.99);
reset(); ok('inheritance rate', mergeStates(sent('PA', s => { s.inherit.sibling = [[0, 0, 10]]; })) && STATES.PA.inherit.sibling[0][2] === 10);
reset(); ok('one-row table', mergeStates(sent('VT', s => { s.estate.table = [[5000000, 0, 15]]; })) && STATES.VT.estate.table[0][2] === 15);
// what it must refuse
for (const [name, c, hurt] of [['older file', 'NY', s => { s.checked = '2025-01-01'; s.estate.byYear[2027] = 1e6; }], ['another method', 'NY', s => { s.estate.method = 'whole'; s.estate.byYear[2027] = 1e6; }], ['tax dropped', 'OR', s => { delete s.estate; }], ['tax added', 'FL', s => { s.estate = { method: 'whole', byYear: { 2027: 1e6 } }; }], ['not a date', 'IL', s => { s.checked = 'soon'; }]]) { reset(); const was = JSON.stringify(STATES[c]); ok(name, !mergeStates(sent(c, hurt)) && JSON.stringify(STATES[c]) === was); }
for (const [name, hurt] of [['amount', s => { s.estate.byYear[2027] = 4; }], ['table', s => { s.estate.table = [[0, 0, 900]]; }], ['link', s => { s.estate.source = { t: 'x', u: 'javascript:alert(1)' }; }], ['markup', s => { s.income.detail = '<b>x</b>'; }], ['income rate', s => { s.income.top = 99; }], ['no income', s => { delete s.income; }]]) { reset(); const was = JSON.stringify(STATES.IL); ok('one bad part, whole entry refused: ' + name, !mergeStates(sent('IL', hurt)) && JSON.stringify(STATES.IL) === was); }
for (const junk of [null, {}, [], { states: null }, { states: { NY: null } }, { states: { ZZ: { checked: '2030-01-01' } } }]) { reset(); ok('junk ' + JSON.stringify(junk), !mergeStates(junk)); }
// trust brackets and charity limits
{ const was = JSON.stringify(GIVING), g = (y, change = () => {}) => { const o = JSON.parse(was)[2027]; o.lastVerified = '2027-12-15'; change(o); return { years: { [y]: o } }; };
  ok('the same giving file changes nothing', !mergeGiving({ years: JSON.parse(was) }) && JSON.stringify(GIVING) === was);
  for (const [name, hurt] of [['limit', o => { o.qcd = 5; }], ['bracket', o => { o.trust = [[0, 0, 10]]; }], ['rate', o => { o.trust[3][2] = 370; }], ['missing', o => { delete o.joint37; }], ['markup', o => { o.source = '<i>x</i>'; }], ['date', o => { o.lastVerified = 'soon'; }]]) ok('bad giving year refused: ' + name, !mergeGiving(g(2028, hurt)) && JSON.stringify(GIVING) === was);
  FIG.year = 2028; ok('a year not on file uses the latest', giving() === GIVING[2027]); ok('new giving year', mergeGiving(g(2028, o => { o.qcd = 117000; })) && giving().qcd === 117000 && GIVING[2027].qcd === 114000); }
console.log(n - bad, 'of', n, 'pass'); process.exit(bad ? 1 : 0);

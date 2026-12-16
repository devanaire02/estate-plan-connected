import { STATES } from './data/states.js'; import { GOALS } from './content/goals.js'; import { PIECES } from './content/pieces.js'; import { hasEstate, hasInherit } from './tax/state.js'; import { planGifts } from './tax/couple.js';
export const S = { who: 'couple', estate: 30e6, state: 'IL', goals: new Set(['spouse', 'state']), tab: 'cover', view: 'connect', focus: null, piece: null, step: 0, fund: null, dest: 'FL', compare: ['FL', 'WI', 'AZ'], heirs: 'children', present: false,
  mv: 'map', leg: 0, gifts: null, bypass: true, kept: 0, home: null, paid: null, next: null, keepHome: false,
  chart: 'bill', rule: 'table', giveTo: 'family', amount: 5e6, basis: 1, way: 'slat', charity: 2e6, hrate: .37, who3: 'team', job: null };
export const name = c => STATES[c].name;
export const taxed = () => STATES[S.state].tax.length > 0;
export const goalText = g => g.inherit && hasInherit(S.state) && !hasEstate(S.state) ? g.inherit : g.t;
export const goalOff = g => (g.id === 'state' && !taxed()) || (g.id === 'spouse' && S.who !== 'couple');
export const chosen = () => GOALS.filter(g => S.goals.has(g.id) && !goalOff(g));
export const pieceName = p => p.id === 'qtip' ? `${name(S.state)}-only QTIP` : p.n;
/* the homes in a move: a starting point sized to the estate, until someone types their own */
const near = (v, to) => Math.round(v / to) * to;
export const home = () => S.home ?? Math.min(2e6, Math.max(5e5, near(S.estate * .1, 1e5)));
export const paid = () => Math.min(home(), S.paid ?? near(home() * .45, 5e4));
export const next = () => S.next ?? home();
export const giftsNow = () => Math.min(S.gifts ?? planGifts(S), S.estate * .9);
export function pieces() {
  const on = new Set(chosen().map(g => g.id)), only = hasInherit(S.state) && !hasEstate(S.state);
  return PIECES.filter(p => (!p.need || (STATES[S.state].estate || {})[p.need]) && !(S.who !== 'couple' && (p.couple || ['ab', 'qtip', 'port'].includes(p.id))))
    .map(p => ({ p, hits: ((only && p.inheritGoals) || p.goals).filter(g => on.has(g)) })).filter(x => x.hits.length);
}
/* the screens finished in the new look; links to the others stay hidden until they are */
export const READY = new Set(['cover', 'built']);

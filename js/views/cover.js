/* The opening: one sheet of gold silk that rolls over as it flows. */
import { FIG } from '../data/federal.js'; import { N, M, mix, ez, clamp, rnd, pass } from '../lines.js';
let el;
export default {
  full: true,
  render(page) { el = page; page.innerHTML = `<h1>Your estate plan,<br><i>and everything it touches.</i></h1><p class="sub">Every goal sets off a chain. Today is about the whole chain, not only the documents.</p><p class="foot">Educational illustration · Not tax or investment advice · ${FIG.year}</p>`; },
  lines() {
    const b = el.getBoundingClientRect(), T = b.top, W = innerWidth, H = b.height, q = s => { const r = el.querySelector(s).getBoundingClientRect(), d = el.scrollTop - T; return { r: r.right, b: r.bottom + d }; }, sub = q('.sub'), head = q('h1'), low = Math.min(q('.foot').b, H) - 46;
    /* the room it has at each point: never behind the words */
    const room = (x, mid, half) => { const clear = mix(sub.b + 22, head.b + 22, ez(clamp((x - sub.r - 10) / (W * .3)))), roll = half * .2, hi = mid - half - roll, top = (hi + clear + Math.hypot(hi - clear, 24)) / 2 + roll, bot = Math.min(mid + half, low); return [(top + bot) / 2, Math.max(8, (bot - top) / 2)]; };
    return (i, set) => { const u = i / (N - 1), f = i % 2 ? 1 : -1, r = (u - .5) * 2;
      for (let j = 0; j < M; j++) { const t = j / (M - 1), x = mix(-.06, 1.1, t) * W, [c, h] = room(x, (.80 - .25 * t + .06 * Math.sin(t * 5.4 + .6)) * H, (.085 + .20 * Math.pow(t, 1.5)) * H), lace = .020 * Math.sin(t * 25 + f * u * 9.4) * (1 - .35 * t) * H; set(j, x, T + c + f * lace * .8, Math.abs(r) * h / 1.1, .55 - t * 4.7 + u * .9 + (r < 0 ? Math.PI : 0)); }
      return { alpha: .46 * clamp(H / 1100, .64, 1), /* lighter when the sheet is squeezed */ width: 1, light: i % 7 ? 0 : pass(.035 + rnd(i) * .03), phase: rnd(i + 9), spin: .22, depth: Math.abs(r), coil: .001, delay: u }; };
  }
};

/* Weaving the 304 lines into bands, columns and fans. One rule holds on every screen: gold is yours, white is what a tax can reach or the state takes, copper is what the IRS takes. */
import { N, M, mix, ez, clamp, rnd, pass } from './lines.js';
export const TONE = { mine: 0, state: 1, quiet: 2, fed: 3 };
export const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
/* where something sits on the page, before any scrolling */
export const place = (e, page) => { const r = e.getBoundingClientRect(), d = page.scrollTop; return { x: r.left, r: r.right, y: r.top + d, b: r.bottom + d, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + d + r.height / 2 }; };
/* n lines shared out by weight; anything above zero gets at least `least` */
export function share(n, weights, least = 1) { const sum = weights.reduce((a, b) => a + b, 0); if (!sum) return weights.map(() => 0); const out = weights.map(w => w > 0 ? Math.max(least, Math.floor(n * w / sum)) : 0); let left = n - out.reduce((a, b) => a + b, 0), order = weights.map((w, i) => i).filter(i => weights[i] > 0).sort((a, b) => weights[b] - weights[a]); for (let k = 0; left && order.length; k++) { const i = order[k % order.length]; if (left > 0) { out[i]++; left--; } else { if (out[i] > least) { out[i]--; left++; } else if (order.every(q => out[q] <= least)) break; } } return out; }
/* groups: { n, at(u, t, k) gives [x, y, sway, phase], tone, alpha, light, delay, spread, width }. Lines left over wait, unseen, beside the last one. */
export function weave(groups) {
  const who = []; groups.forEach(g => { for (let k = 0; k < g.n && who.length < N; k++) who.push([g, k]); }); const last = who.length;
  return (i, set) => {
    if (!last) { for (let j = 0; j < M; j++) set(j, 0, -60); return { alpha: 0 }; }
    const [g, k] = who[Math.min(i, last - 1)], u = (k + .5) / g.n;
    for (let j = 0; j < M; j++) { const p = g.at(u, j / (M - 1), k); set(j, p[0], p[1], p[2] || 0, p[3] || 0); }
    return { tone: g.tone || 0, alpha: i >= last ? 0 : g.alpha ?? .7, width: g.width || 1, spin: .35, light: g.light && k % g.light === Math.floor(g.light / 2) ? pass(.1 + rnd(i) * .06) : 0, phase: rnd(i + 3), delay: clamp((g.delay || 0) + u * (g.spread ?? .25)) };
  };
}
/* how strongly to draw lines that sit `gap` pixels apart, so dense and open cloth look alike */
export const weight = (gap, top = .85) => clamp(.22 + gap * .17, .26, top);
/* a soft sideways S from one height to another */
export const bend = (a, b, t, from = 0, to = 1) => mix(a, b, ez(clamp((t - from) / (to - from))));
/* lines from one place fanning out to several */
export function fan(from, list, o = {}) {
  const n = share(o.n || N, list.map(() => 1)); let at = 0; const all = list.length;
  return list.map((q, i) => { const a = at / all; at++; const thick = Math.min(q.h * (o.fill || .6), o.land || 60); return { n: n[i], tone: q.tone ?? 0, alpha: q.alpha ?? .7, light: q.tone === 2 ? 0 : 9, delay: i / all * .6, spread: .2,
    at: (u, t) => { const w = a + u / all, y0 = from.y + w * from.h, y1 = q.cy + (u - .5) * thick, e = bend(y0, y1, t, o.from ?? .04, o.to ?? .96); return [mix(from.x, q.x, t), e, Math.sin(Math.PI * t) * 2.2, t * 5 + w * 3]; } }; });
}
/* down (or up), round a corner, and along: how a strand leaves a band. The corner gets its own share of the points, so it stays round */
export const elbow = (x0, y0, x1, y1, R, t) => {
  const s = Math.sign(x1 - x0) || 1, f = y1 < y0 ? -1 : 1, r = Math.min(R, Math.abs(y1 - y0), Math.abs(x1 - x0)), v = Math.max(0, Math.abs(y1 - y0) - r), h = Math.max(0, Math.abs(x1 - x0) - r), C = .09, a = (1 - C) * v / (v + h || 1);
  if (t < a) return [x0, y0 + f * v * t / a]; if (t < a + C) { const q = (t - a) / C * Math.PI / 2; return [x0 + s * r * (1 - Math.cos(q)), y0 + f * (v + r * Math.sin(q))]; }
  return [x0 + s * (r + h * Math.min(1, (t - a - C) / (1 - a - C || 1))), y1]; };
/* enough strands to fill a height, with room to see each one */
export const strands = (h, gap = 2.7, least = 4, most = N) => Math.round(clamp(h / gap, least, most));
/* one band that comes down at x and gives some of its strands to each row it passes. rows: { y, ends, on, left, n, tone, alpha } */
export function comb({ x, w, y, rows, R = 24, thick = 12, light = 5 }) {
  const n = rows.map(q => q.n || strands(q.thick || thick)), all = n.reduce((a, b) => a + b, 0), slot = []; let a = 0, b = 0; rows.map((q, i) => i).sort((i, j) => Math.abs(rows[i].y - y) - Math.abs(rows[j].y - y)).forEach(i => { const k = n[i] / all; if (rows[i].left) { slot[i] = [a, 1, k]; a += k; } else { slot[i] = [1 - b, -1, k]; b += k; } });
  return rows.map((q, i) => ({ n: n[i], tone: q.tone || 0, alpha: q.on === false ? 0 : q.alpha ?? .85, light: q.on === false || q.tone === 2 ? 0 : light, delay: i / rows.length * .5, spread: .25,
    at: (u, t) => { const [s, d, f] = slot[i], x0 = x + w * (s + d * f * u), e = q.ends[Math.min(q.ends.length - 1, Math.floor((1 - u) * q.ends.length))], p = elbow(x0, y, e, q.y + (u - .5) * (q.y < y ? -1 : 1) * (q.thick || thick), R + u * 6, q.on === false ? 0 : t); return [p[0], p[1], 1.2 * Math.sin(Math.PI * t), t * 6 + u * 3]; } }));
}

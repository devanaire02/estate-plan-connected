export const C = { navy: '#101a42', navy2: '#20338a', blue: '#2f5fe0', sky: '#7fcbff', ink: '#111a3a', ink2: '#47506e', ink3: '#6a7390', line: '#dde2ec', line2: '#c5ccdb', gold: '#d4a83a', green: '#1a7a35', mix: '#a9793f', fed: '#c4561c', state: '#6b2f12', tan: '#c9a893', grey: '#b4bccb' };
const hatch = (id, bg, fg) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${bg}"/><rect width="4" height="10" fill="${fg}"/></pattern>`;
export const DEFS = `<defs>${hatch('hGreen', '#cfe5d5', C.green)}${hatch('hGold', '#f8edcd', C.gold)}${hatch('hMix', '#eee0cf', C.mix)}${hatch('hFed', '#e08b54', C.fed)}</defs>`;
export const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.z || 18}" font-weight="${o.w || 400}" fill="${o.c || C.ink}" text-anchor="${o.a || 'start'}"${o.s ? ' class="s"' : ''}>${s}</text>`;
export const r = (x, y, w, h, f, o = {}) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${f}"${o.k ? ` class="${o.k}"` : ''}${o.st ? ` stroke="${o.st}" stroke-width="${o.sw || 2}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.r ? ` rx="${o.r}"` : ''}/>`;
export const p = (d, c, w, k = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${k ? ` class="${k}"` : ''}/>`;
/* a solid bar is gain wiped out at death, a hatched one is gain that carries over */
export const basisBar = k => `<i class="basis ${k}" aria-hidden="true"></i>`;

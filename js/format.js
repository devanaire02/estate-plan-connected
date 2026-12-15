const trim = x => x.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
export const money = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 999.5e6) return s + '$' + trim((a / 1e9).toFixed(2)) + 'B'; if (a >= 999500) return s + '$' + trim((a / 1e6).toFixed(a >= 1e8 ? 1 : 2)) + 'M'; if (a >= 500) return s + '$' + Math.round(a / 1e3) + 'K'; return '$' + Math.round(a); };
export const words = v => v >= 1e9 ? `$${trim((v / 1e9).toFixed(2))} billion` : v >= 1e6 ? `$${trim((v / 1e6).toFixed(2))} million` : '$' + Math.round(v).toLocaleString('en-US');
export const full = v => '$' + Math.round(v).toLocaleString('en-US');
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const monthYear = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
export const longDate = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
export const pct = v => trim(Number(v).toFixed(2)) + '%';
export const list = a => a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
/* when a state's figures were last checked: the whole entry, or its exemption by the monthly check, whichever is later */
export const checkedOn = s => [s.checked, s.estate?.checked].filter(Boolean).sort().at(-1);

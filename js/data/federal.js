/* ============ FIGURES THAT CHANGE BY YEAR ============
   Everything here is the built-in copy. js/data/pull.js swaps in newer published figures when it can reach them.
   A new year needs no code change: add it to the published file and it shows up in the year switch. */
export const FEDERAL = {
  2026: { exemption: 15000000, gst: 15000000, annual: 19000, rate: .40, source: 'IRS Rev. Proc. 2025-32', lastVerified: '2026-12-15' },
  2027: { exemption: 15480000, gst: 15480000, annual: 20000, rate: .40, source: 'IRS Rev. Proc. 2026-35', lastVerified: '2026-12-15' }
};
/* Trusts and giving. trust: [over, tax so far, rate %]. gains15 and gains20: where those rates start for a trust. */
export const GIVING = {
  2026: { trust: [[0, 0, 10], [3300, 330, 24], [11700, 2346, 35], [16000, 3851, 37]], gains15: 3300, gains20: 16250, joint37: 768700, qcd: 111000, qcdSplit: 55000, source: 'IRS Rev. Proc. 2025-32 and Notice 2025-67', lastVerified: '2026-12-15' },
  2027: { trust: [[0, 0, 10], [3400, 340, 24], [12100, 2428, 35], [16500, 3968, 37]], gains15: 3400, gains20: 16750, joint37: 793650, qcd: 114000, qcdSplit: 57000, source: 'IRS Rev. Proc. 2026-35 and Notice 2026-66', lastVerified: '2026-12-15' }
};
export const CHARITY = { floor: .5, cap: 35, from: 2026, source: 'IRC 170(b)(1)(I) and 68, as amended by Pub. L. 119-21', url: 'https://www.law.cornell.edu/uscode/text/26/170', lastVerified: '2026-12-15' };
/* IRS rates by month: the hurdle for an annuity trust (section 7520) and the loan rates for a note */
export const RATE_MONTHS = { '2026-12': { r7520: 6.0, mid: 4.92, long: 5.36, ruling: 'Rev. Rul. 2026-24' } };
/* ============ END OF YEARLY FIGURES ============ */

export const FIG = { year: 2026, pulled: null };
export const fed = () => FEDERAL[FIG.year];
export const giving = () => GIVING[FIG.year] || GIVING[Math.max(...Object.keys(GIVING).map(Number))];
export const years = () => Object.keys(FEDERAL).map(Number).sort();
export const defaultYear = (now = new Date()) => { const y = years(), t = now.getFullYear(); return y.includes(t) ? t : t < y[0] ? y[0] : y.at(-1); };
export const rateMonth = (now = new Date()) => { const t = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 7), m = Object.keys(RATE_MONTHS).sort(), past = m.filter(k => k <= t); return past.at(-1) || m[0]; };
export const rates = () => { const month = rateMonth(), r = RATE_MONTHS[month]; return { month, hurdle: r.r7520, loanMid: r.mid, loanLong: r.long, source: 'IRS ' + r.ruling }; };
export const GAINS = { federal: .20, niit: .038 };
/* How fast the federal exemption is assumed to rise: 2.5% a year, the same as Estate Tax Strategies. The tax code ties it to the
   Chained CPI, averaged over the 12 months ending August 31 (IRC 2010(c)(3) and 1(f)). byYear is that average's yearly change,
   and averageRise() works out the history from it, so the page can show both. */
export const INFLATION = {
  rate: .025, years: 25, checked: '2026-12-15',
  byYear: { 2002: 1.25, 2003: 2.00, 2004: 2.13, 2005: 2.77, 2006: 3.45, 2007: 2.03, 2008: 3.99, 2009: .21, 2010: 1.23, 2011: 2.26, 2012: 2.52, 2013: 1.45, 2014: 1.40, 2015: .24, 2016: .49, 2017: 1.65, 2018: 1.99, 2019: 1.55, 2020: 1.14, 2021: 2.93, 2022: 7.26, 2023: 5.28, 2024: 2.79, 2025: 2.42, 2026: 3.21 },
  source: 'Bureau of Labor Statistics, Chained CPI (SUUR0000SA0), through FRED', url: 'https://fred.stlouisfed.org/series/SUUR0000SA0'
};
export const averageRise = n => { const v = Object.values(INFLATION.byYear).slice(-n); return v.reduce((a, q) => a * (1 + q / 100), 1) ** (1 / v.length) - 1; };
/* Illustration assumptions, not yearly figures. The page lets you change the first three. */
export const ASSUME = { growth: .06, years: 12, spend: .04, basis: .35, discount: .30 };

import { giving, rates } from '../data/federal.js'; import { trustGain } from '../tax/gifts.js'; import { S, name } from '../household.js'; import { full, pct } from '../format.js';
const k = v => full(Math.round(v / 50) * 50);
/* Who does what on each piece: the lead's job first, then everyone who supports it. ask: a question for the conversation. know: the point that's easy to miss. jobs: what it asks of the portfolio. */
export const DUTIES = {
  found: { by: { ATT: 'Drafts the will, powers of attorney and healthcare documents, with authority to act on trusts and swap powers', ADV: 'Matches every beneficiary form to the plan', CPA: 'Confirms who can sign returns if you can’t' }, jobs: ['fund', 'location'],
    ask: 'If you couldn’t sign anything for six months, who would make the investment decisions?', know: 'A power of attorney that can’t use a swap power or fund a trust is an easy gap to miss. It’s worth checking against the accounts.' },
  rlt: { by: { ATT: 'Drafts the trust, the pour-over will and the funding instructions', ADV: 'Retitles accounts and aligns beneficiary designations', CPA: 'No new return while you’re living. Plans the filings after the first death' }, jobs: ['fund', 'tlh', 'location'],
    ask: 'If something happened tomorrow, which of your accounts would actually pass through the trust?', know: 'Funding sits between the signature and the account titles. Until the titles change, the trust holds nothing.' },
  ab: { by: { ATT: 'Writes the formula that divides the trust, with room to adjust after the first death', CPA: 'Files the federal and state estate returns with the right elections', ADV: 'Divides and funds the accounts, sets the spending order and invests each trust for how it’s taxed', TRU: 'Decides distributions for health, education and support' }, jobs: ['spend', 'lowturn', 'noST', 'location'],
    ask: 'If you’re the survivor, which money would you want to live on first, and who decides?', know: 'These are two trusts with two tax profiles. The same investments in both ignores that.' },
  qtip: { by: { CPA: 'Makes the state-only election on a timely state return', ATT: 'Drafts the trust so it qualifies', ADV: 'Compares the results with and without the election, then funds the trust' }, jobs: ['lowturn', 'spend'],
    ask: 'Would you rather pay the state tax at the first death, or wait until the second?', know: 'A missed election can’t be fixed later. The date goes on the calendar on day one.' },
  port: { by: { CPA: 'Files Form 706 within 9 months of the first death, or 15 with an extension', ATT: 'Coordinates it with how the trusts are funded', ADV: 'Tracks the deadline and the values on the date of death' }, jobs: ['location'],
    ask: 'Who’s responsible for filing the return that saves your spouse’s exemption?', know: 'The IRS allows a late election for up to five years in some cases, because missed ones are common.' },
  gift: { by: { ADV: 'Chooses which lots to give, and sizes gifts against what you keep', CPA: 'Files Form 709 and tracks the exemption used', ATT: 'Routes gifts into trusts instead of outright' }, jobs: ['giftlots', 'growth'],
    ask: 'Which holdings would you hand over first, and why those?', know: 'High-basis lots make the better gifts. Low-basis lots can wait for a new basis at death.' },
  slat: { by: { ATT: 'Drafts the trust, and keeps two spouses’ trusts from mirroring each other', ADV: 'Funds it with growth assets, harvests losses onto your 1040 and keeps the basis map', CPA: 'Files Form 709 and reports the trust on your return', TRU: 'Makes independent decisions about distributions' }, jobs: ['growth', 'tlh', 'basis', 'di'],
    ask: 'If your marriage or your spouse’s health changed, how would you reach that money?', know: 'Losses harvested inside the trust land on your own return, where a business sale’s gain would be.' },
  grat: { by: { ATT: 'Drafts the trust and the annuity terms', ADV: 'Picks the asset and manages the annuity payments', APR: 'Values anything that isn’t publicly traded', CPA: 'Files Form 709 and reports the trust' }, jobs: ['growth', 'liquidity', 'diversify'],
    ask: () => `Which asset do you expect to grow faster than ${pct(rates().hurdle)} a year, and how sure are you?`, know: 'It works best with one volatile asset. A diversified fund rarely beats the hurdle by much.' },
  sale: { by: { ATT: 'Structures the sale, the note and the swap power', APR: 'Values the asset being sold', CPA: 'Reports the seed gift and the trust', ADV: 'Keeps the trust able to pay the note through a downturn' }, jobs: ['liquidity', 'growth', 'basis', 'tlh'],
    ask: 'If markets fell 30% in year two, how would the trust keep paying you?', know: 'The note is owed in good years and bad ones, so the cash to pay it is planned ahead.' },
  flp: { by: { ATT: 'Forms the entity and keeps it run like a real business', APR: 'Supports the discount', CPA: 'Files the 1065 and the K-1s', ADV: 'Manages the partnership’s portfolio' }, jobs: ['diversify', 'location', 'dist'],
    ask: 'Who would run the family entity after you?', know: 'Discounts hold up on good records, year after year. Personal use of partnership money can erase them.' },
  dyn: { by: { ATT: 'Chooses the state whose law governs, and who directs the investments', CPA: 'Allocates the generation-skipping exemption on Form 709 or 706', TRU: 'Administers it across generations', ADV: 'Runs a long-term portfolio with little turnover' }, jobs: ['lowturn', 'di', 'noST', 'dist'],
    ask: 'What should this money do for a grandchild you haven’t met yet?', know: 'Every gain inside compounds for generations with no new basis.' },
  terms: { by: { ATT: 'Drafts the standards, ages and incentives', TRU: 'Makes the judgment calls', ADV: 'Runs family meetings and financial education' }, jobs: ['dist'],
    ask: 'What would you want a trustee to say no to?', know: 'A letter of wishes isn’t binding, but trustees read it when the document leaves room.' },
  ilit: { by: { ATT: 'Drafts the trust and the notices that go with each gift', INS: 'Designs and places the policy', CPA: 'Tracks the premium gifts on Form 709', ADV: 'Funds premiums from the right account' }, jobs: ['nosale'],
    ask: 'If the estate tax came due in nine months, what would your family sell?', know: 'Cash on hand keeps heirs from selling low-basis stock at a bad time.' },
  crt: { by: { ATT: 'Drafts the trust and the payout terms', CPA: 'Files Form 5227 and takes the deduction', ADV: 'Diversifies inside and helps set the payout' }, jobs: ['diversify', 'gainlots'],
    ask: 'Would you trade what’s left going to charity for diversifying today without the tax?', know: 'Life insurance can replace what heirs would have received.' },
  clt: { by: { ATT: 'Designs the term and the payout', CPA: 'Reports it, on your return or the trust’s', ADV: 'Invests to beat the hurdle' }, jobs: ['growth', 'lowturn'],
    ask: 'Would you bring forward giving you’d do anyway, to shrink what heirs pay tax on?', know: () => `At a ${pct(rates().hurdle)} hurdle it’s harder to come out ahead than when rates were low.` },
  ira: { by: { ADV: 'Updates beneficiary designations and compares the splits', ATT: 'Drafts a charitable trust to receive the IRA, if one is used', CPA: 'Confirms the income tax effect for heirs' }, jobs: ['location'],
    ask: 'Which dollars should go to family, and which to causes you care about?', know: 'Heirs usually have 10 years to empty an inherited IRA, at their own tax rates.' },
  daf: { by: { ADV: 'Picks the lots and times the gifts', CPA: 'Applies the deduction limits' }, jobs: ['gainlots', 'tlh'],
    ask: 'Which holdings have the biggest gains, and could those be your gifts?', know: 'IRA gifts start at age 70½ and can’t go to a donor-advised fund.' },
  reserve: { by: { ADV: 'Stress-tests what you keep', CPA: 'Projects the tax on the income it produces', ATT: 'Sets gift sizes against it' }, jobs: ['stress', 'location'],
    ask: 'How much would you keep to sleep well through a bad decade?', know: 'The amount you keep is what sets the size of every gift, so it comes first.' }
};
export const say = v => typeof v === 'function' ? v() : v;
/* what the pieces ask of the portfolio: title, in short, in full */
export const JOBS = {
  fund: ['Retitle and fund every account', 'A trust only controls what’s titled to it.', 'Trust documents don’t move accounts. Each one has to be retitled to the trust or carry a matching beneficiary form. Anything missed goes through probate, outside the plan.'],
  spend: ['Spend marital and personal assets first', 'Let the bypass grow outside the survivor’s estate.', 'After the first death, each dollar the survivor spends from their own assets or the marital trust is a dollar that isn’t taxed in their estate. Spending the bypass draws down the one place that’s sheltered.'],
  lowturn: ['A low-turnover core in trusts', () => `Trusts reach the 37% bracket at ${full(giving().trust.at(-1)[0])} of income.`, () => `A trust that pays its own tax reaches the top 37% bracket at ${full(giving().trust.at(-1)[0])} of income. Low turnover, and municipal bonds for income the trust keeps, limit what goes to tax each year.`],
  tlh: ['Harvest losses onto your 1040', 'In a trust whose tax you pay, losses offset your other gains.', 'When you pay a trust’s income tax, losses harvested inside it offset gains on your own return, such as a business sale. Paying that tax also moves more wealth out, with no gift tax.'],
  di: ['Own the shares, not only the fund', 'Each lot can be harvested, given or swapped on its own.', 'Owning individual stocks lets each lot be harvested, gifted, swapped or held by itself. A fund can only be held or sold as one position.'],
  basis: ['Keep a basis map and a swap calendar', 'Know which lots to swap back, and when.', 'Assets in a trust you pay tax on don’t get a new basis at your death. A swap power lets you trade cash in and low-basis assets out beforehand, but only if someone tracks which lots and you’re still able to act.'],
  noST: ['No short-term gains inside trusts', 'They’re taxed at the top rate almost at once.', () => `In ${S.state === 'IL' ? 'an Illinois' : 'a ' + name(S.state)} trust that pays its own tax, a $100,000 short-term gain costs about ${k(trustGain(S.state, 1e5, false))}. Held over a year, it’s about ${k(trustGain(S.state, 1e5, true))}. Distributions usually can’t carry gains out to beneficiaries, so waiting is the fix.`],
  location: ['Put the right asset in the right account', 'Trust, IRA, Roth or personal: each is taxed differently.', 'Taxable bonds in IRAs, growth in trusts outside the estate, and municipal bonds in trusts that keep their income can lower the family’s total tax without changing the overall mix.'],
  liquidity: ['Cash for annuity and note payments', 'Payments come due in down markets too.', 'Annuity trust payments and note payments are owed on schedule. If a trust holds only stock and markets fall, it may have to sell low or hand assets back. Planned cash and laddered bonds cover them.'],
  diversify: ['Step down one big position', 'Less single-stock risk, without one large tax bill.', 'A large single position is often the biggest risk and the biggest tax bill at once. Spreading sales over years, pairing them with harvested losses or moving shares into a charitable trust reduces the risk without one large gain.'],
  growth: ['Highest growth where estate tax bites', 'Expected growth belongs outside a taxable estate.', 'Where estate tax is the larger cost, expected growth belongs in trusts already outside the estate. Under the exemption, a new basis can matter more, so growth may belong where basis resets at death.'],
  gainlots: ['Give away the highest-gain lots', 'Charity pays no tax on the gain, and neither do you.', 'Giving appreciated shares instead of cash removes the gain: the charity sells tax-free and you take the deduction. The lowest-basis lots make the best gifts.'],
  giftlots: ['Give family cash and high-basis lots', 'Keep low-basis lots for a new basis at death.', 'A gift carries your cost basis with it. Giving cash or high-basis lots, and keeping low-basis lots in your estate, lets those reset at death.'],
  dist: ['A distribution policy that teaches', 'Support and incentives instead of a lump sum.', 'How and when money arrives shapes behavior as much as how much. Standards, matching and family meetings support heirs without handing over a lump sum.'],
  stress: ['Stress-test what you keep', 'Sized before anything moves.', 'Before anything is given away, what you keep is tested against bad markets, a long life and health costs. Only what sits above that line can move.'],
  nosale: ['No forced sales to pay the tax', 'The cash comes from outside the portfolio.', 'Estate tax is due nine months after death. Without cash or insurance, heirs may have to sell low-basis or concentrated assets at a bad time.']
};
/* dates that can't slip */
export const DATES = [
  ['April 15', 'Gift tax return, Form 709, for last year’s gifts', 'CPA', ['gift', 'slat', 'grat', 'sale', 'flp', 'dyn', 'ilit']],
  ['9 months after a death', 'Federal and state estate tax, filed and paid', 'CPA', ['ab', 'qtip', 'ilit', 'rlt']],
  ['15 months, with an extension', 'Last regular date to claim a spouse’s unused exemption', 'CPA', ['port', 'ab']],
  ['December 31', 'IRA gifts to charity, to count for the year', 'ADV', ['daf', 'ira']],
  ['Every year', 'Titles, beneficiary forms and the basis map, checked', 'ADV', ['found', 'rlt', 'reserve', 'terms', 'slat', 'crt', 'clt']]
];

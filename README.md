# Estate Plan, Connected

What a family wants from its estate plan, what gets built, and how each piece changes the estate tax, the income tax, the cost basis and the portfolio. It covers every state and Washington, D.C. Part of A.A.I. Research Intelligence.

## Open it

**Live page:** https://devanaire02.github.io/estate-plan-connected/

To use it with the network off, run `npm run build`. It joins everything into one file, `Estate Plan Connected.html`, that opens with a double-click.

## Keys

| Key | What it does |
|---|---|
| → or Space or Page Down | Next step, then next screen |
| ← or Page Up | Back |
| F | Show everything on this screen |
| P | Start or stop presenting |
| N | Show the line to say (while presenting) |
| D | Open the detail (while presenting) |
| Esc | Close what's open |

## Links that open a certain screen

- `#states/NY` opens New York
- `#move/IL-FL-AZ` compares Illinois with Florida and Arizona
- `#move/stay` is Stay or move, and `#move/trail` is what else moves with you
- The years total on `#move/trail` adds the one-time costs to the yearly ones over 1 to 40 years (20 to start), in today's dollars with nothing rising. Its worksheet is `js/views/costs.js`: averages stand in until someone types a number, blank lines aren't counted, and nothing typed is saved or put in the link. Closing, upkeep, insurance and property tax are remembered for each state they were typed for
- `#built/rooms`, `#taxes/rules`, `#give/charity`, `#roles/portfolio`
- `#present` starts the presentation, and `#present/death` starts it at that screen
- Add `?w=one&e=12&s=NY&y=2027` for one person, $12 million, New York, 2027 rules

## Where the figures come from

| Figures | Built-in copy | Newer copy |
|---|---|---|
| Federal exemption, yearly gift exclusion, Illinois exemption | `js/data/federal.js`, `js/data/states.js` | `figures.json` in the `figures` repo |
| IRS hurdle and loan rates | `js/data/federal.js` | `rates.json` from Estate Tax Strategies |
| State estate, inheritance and income tax | `js/data/states.js` | `states.json` in the `figures` repo |
| Trust brackets and charity limits | `js/data/federal.js` | `trust-and-giving.json` in the `figures` repo |
| Costs of moving | `js/data/moving.js` | None. Check these once a year |

Every figure has a source and the date it was checked. A newer file is used only if its numbers fall in a sensible range. If it can't be reached, the page uses the last good copy, then the built-in one.

The `figures` repo checks New York, Connecticut, Washington and D.C. each month and opens a review of the other states each quarter; its README says how. A state's entry there is used whole or not at all. A state that changes how it figures its tax, or adds or drops one, also needs a change here.

To add a year, add it to the data. The year buttons appear on their own. If a state hasn't published that year, the page says so and uses its latest figure.

## Assumptions

They are in `ASSUME` and `INFLATION` in `js/data/federal.js`: 6% growth, 12 years between deaths, 4% spending, low-basis stock at 35% of value, and a federal exemption that rises 2.5% a year. Moving assumes 1% of home value for upkeep, 2% of the price for closing costs, and 2% of the estate as taxable investment income.

## Change it, then check it

1. Edit the files in `js/` or `css/`. Don't edit `Estate Plan Connected.html`; it's built from them.
2. `npm run build`
3. `npm test` checks the tax math, what a pulled file may change, then the wording. Words to keep off the page go in `tests/names.local.txt`, one to a line.

`data/` holds the first copies of the two shared files. Both are now kept in the `figures` repo, so change them there.

`js/tax/` holds all the math and never touches the page. `js/views/` has one file per screen.

## Colors

The page is off-white. The bars, the figures on the right and anything picked are onyx. Both use the same color names in `css/site.css`: the light set is on `.page`, the onyx set on `:root` and `.panel`.

Gold is yours. Black is the state's tax, and what a tax can reach; on onyx it turns ivory. Copper is the federal tax, everywhere the two appear together (`TONE` in `js/silk.js`, `INK` in `js/lines.js`, `--mi`, `--st`, `--fe` and `--irs` in `css/site.css`). Grey steps back. The lines are drawn inside `.ground`, which clips them, so none run onto the onyx. A screen with no figures on the right takes the whole width.

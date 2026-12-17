# What changed

## December 16, 2026: new look

- Off-white pages in an onyx frame, with gold, black and copper line drawings on every screen. Present is its own mode.
- Copper is federal tax everywhere, and black (ivory on onyx) is the state's.
- What a move costs now adds up over the years, with a worksheet for typing your own numbers.
- The printed summary uses the local date. In the evening it used to print tomorrow's.

No tax figure changed.

## December 15, 2026: state figures update from the shared file

- State exemptions, brackets, inheritance rates and income tax rates now come from `states.json` in the `figures` repo when it has something newer. No figure changed.
- Trust brackets and charity limits come from `trust-and-giving.json` there in the same way.
- "Checked" beside a state's figures shows the latest check, including the monthly one.

## December 15, 2026: rebuilt

The original `Estate-Plan-Connected.html` is untouched. Unless a line says otherwise, examples are a married couple in Illinois with $30M, 2026 rules, 6% growth, 12 years between deaths and 4% spending.

### Numbers that changed

| Where | Old | New | Why |
|---|---|---|---|
| If you moved $5M | $1.39M avoided | $2.86M ($1.39M Illinois, $1.47M federal) | The gift's future value was compared with today's estate. Both now grow 12 years. |
| If you moved $15M | $3.68M | $8.57M | Same |
| Second death, $4M bypass | $9.69M | $7.63M | The survivor's federal exemption now rises 2.5% a year. It was flat. |
| Second death, federal exemption filled | $6.37M | $5.36M | Same |
| Saving between those two | $3.33M | $2.27M | Same. Heirs would owe $3.2M more in gains tax if they sold it all, and the page shows both. |
| Pennsylvania, federal exemption filled | $2.57M | $1.58M if children can benefit, $2.26M if only the spouse can | Pennsylvania's tax on the bypass was left out |
| Wisconsin, first death | $20.25M of new basis | $30M | In a marital property state both halves get a new basis |
| Sale of $5M to a grantor trust | 4.92%, moves $911K, avoids $126K | 5.36%, moves $540K, avoids $261K ($74K Illinois, $186K federal) | A note over nine years uses the long-term rate, and both sides now grow to the same date |
| Illinois steep zone | 11 to 14 cents above it | 10 to 14 cents | It is 10.07 cents just past $5.36M |
| $100,000 gain in an Illinois trust | $47,250 short, $30,250 long | $44,573 and $28,335 | Uses the actual 2026 trust brackets |
| $2M IRA to charity, $40M estate | Heirs keep $740K more | $485K more | Heirs can deduct federal estate tax paid on an inherited IRA |
| $4M bypass on estates under $8M | Not shown | Shown | It removes the whole Illinois bill there |

### What moving costs

Moving to Florida still shows $3.68M less estate tax. It no longer stands alone. "What else moves with you" follows it with 20 items in five stops: the homes, running the new one, proving the move, the life left behind, and the years after. For a $2M home bought for $900K and a $2M home in Florida:

| Item | Amount | Basis |
|---|---|---|
| Selling the home | $109K | 5.46% average commission |
| Tax on its gain | $141K | After the $500,000 exclusion, at 28.75% |
| Closing on the new one | $40K | 2% of the price |
| Homeowners insurance | $19K a year more | State averages for $1M of coverage |
| Property tax | $20K a year less | State averages |
| Tax on investments | $30K a year less | Illinois 4.95% on 2% of the estate |

The home, family, friends, doctors and care carry no price, and the page says so.

### Also new

- Every state and D.C., with its own exemption, brackets, source and date checked
- A 2026 and 2027 switch
- The plan for staying, beside the plan for moving
- The Pennsylvania bypass starts as one the children can also benefit from
- "Change of domicile" moved out of the goal about not moving
- Planning software is no longer named
- One printed summary to take along

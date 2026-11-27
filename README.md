# Price Board — Real Black Friday Deals, Checked Nov 27, 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sw897636-web/black-friday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sw897636-web/black-friday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)


[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Black Friday 2026](https://img.shields.io/badge/Black%20Friday-2026-orange)](https://make.fun/bounty/black-friday-deal-finder-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A static deal-finder site for the make.fun bounty
[black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01):
**32 Black Friday / Cyber Monday deals**, each with its product, store, store
link, sale price, usual price, discount, and the exact time its price was checked
(Nov 27, 2026), plus an honest verdict on whether it is really a deal —
**NEW LOW** (6), **STRONG PRICE** (21), or **ROUTINE DEAL** (5) — with the
evidence written on the card.

## How the deals were checked

Every deal was re-checked by the builder on 2026-11-27 in its own session.
Prices were read at the named store or in a deals source that names the store
(9to5Mac, MacRumors, The Verge, PopSci, Koupon, Hunt4Freebies, Slickdeals,
DealForecast, or the store's own product page / Black Friday announcement).
Five listings from the research brief were dropped rather than published
unverified: an iPhone 17 Pro Max price that only showed up on renewed stock,
a Macy's sofa price that floated between checks, and three vacuum prices
whose sources disagreed. The site's "How every price was checked" section
says this plainly, including the price-raising traps the board avoids.

A revision round re-checked all 35 prices on 2026-11-27 and replaced every
search-page link with the store's own canonical product page. Three more
listings were dropped because they were sold out when re-checked (a Hisense
75-inch TV, a TCL 98-inch TV, and a Shark Matrix robot vacuum), and four
prices were corrected (Apple Watch Series 12 list $399.00 not $399.99; Dell
laptop $449 not $429; Shark RV2820ZE moved to Best Buy at $499.99 since
Walmart is $530.10; Shark PowerPro IZ372HD $179.99 not $179.00). Each card
now shows its exact check time and, where verified, the day the sale ends.

## The site

- `app/index.html` + `app/style.css` + `app/main.js` + `app/data.js` — plain
  static files, no build step, no network requests. The deals live in
  `app/data.js`.
- Search, category chips, store and minimum-discount filters, and sorting
  (best verdict, biggest discount, biggest dollar saving, price) all work
  live in the browser. Each deal has a detail view (`#/deal/<id>`) with the
  full evidence, the check date, the source, and any stackable code.
- First screen: the 6 new-lowest-price deals as large cards; below, all 32
  deals grouped by category (Electronics 9, TV 2, Vacuums 6, Kitchen 3,
  Toys 5, Fashion 4, Home 3). Sorting by biggest discount, biggest dollar
  saving, or price renders a flat grid in that order instead of the
  category groups.
- Works on desktop and on a phone (responsive down to a single column).

## Run it

```sh
node --version   # 22.18 or later
npx serve app    # or: node serve.ts from the kit starter
```

Then open http://localhost:3000 (or the port your server prints).

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with
`vendor/makefun-frontend.ts` (the kit's copy, unchanged):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this site: cover (desktop,
hero + filters), filtered grid, a deal detail view, and a phone view.

## License

MIT — see [LICENSE](LICENSE).

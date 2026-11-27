# Price Board — Real Black Friday Deals, Checked Nov 27, 2026

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Black Friday 2026](https://img.shields.io/badge/Black%20Friday-2026-orange)](https://make.fun/bounty/black-friday-deal-finder-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A static deal-finder site for the make.fun bounty
[black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01):
**35 Black Friday / Cyber Monday deals**, each with its product, store, store
link, sale price, usual price, discount, and the day its price was checked
(Nov 27, 2026), plus an honest verdict on whether it is really a deal —
**NEW LOW** (6), **STRONG PRICE** (24), or **ROUTINE DEAL** (5) — with the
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

## The site

- `app/index.html` + `app/style.css` + `app/main.js` + `app/data.js` — plain
  static files, no build step, no network requests. The deals live in
  `app/data.js`.
- Search, category chips, store and minimum-discount filters, and sorting
  (best verdict, biggest discount, biggest dollar saving, price) all work
  live in the browser. Each deal has a detail view (`#/deal/<id>`) with the
  full evidence, the check date, the source, and any stackable code.
- First screen: the 6 new-lowest-price deals as large cards; below, all 35
  deals grouped by category (Electronics 9, TV 4, Vacuums 7, Kitchen 3,
  Toys 5, Fashion 4, Home 3).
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

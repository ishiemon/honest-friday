# honest-friday

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/ishiemon/honest-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/ishiemon/honest-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Honest Friday is a Black Friday and Cyber Monday deal finder that runs in
a web browser, on a desktop and on a phone, from its own static files.
Every deal on the board was found and price-checked on Friday Nov 27,
2026, at the store or in the named deals source shown on the deal.

What each of the 30 deals shows:

- the product, the store and a link to the product at that store;
- the sale price, the usual price, the percentage off and the cash saved
  (the site does the math from the two prices, so they always agree);
- when the price was checked and where it was read;
- an honest grade — Real deal (lowest price seen), Strong price, Fair
  discount, Routine sale, or Inflated "was" price — with the evidence for
  that grade, so a big percentage off a padded list price cannot dress
  itself up as a bargain.

Working parts:

- **Search** across product, store and category;
- **Filters** by category, by store, by minimum discount, and a
  "real deals only" view that keeps just the two genuine grades;
- **Sorting** by grade, by percentage off, by cash saved, or by price;
- **A page for every deal** with the full price math, and, where the same
  product is on sale at more than one store (AirPods Pro 3, the Breville
  Sous Chef), a side-by-side store comparison with the cheaper store
  first.

The board's filter state lives in the address (`#/?cat=Audio&min=40`),
so a filtered view can be linked or screenshotted as it stands.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

The site is plain files under `app/` with no build step and no network
requests: `data.js` holds the deals, `verdict.js` grades them,
`views.js` renders the board and the deal pages, `format.js` formats
money, percentages and check times, and `main.js` wires the routes and
controls.

To hand the site in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output folder and
writes `dossier.json` with the vendored make.fun library in `vendor/`.

## About this repository

This repository is an entry for a [make.fun](https://make.fun) competition. make.fun is a contest platform where participants build software with AI assistance and compete on the quality of the result. The code here was produced as a contest submission, with AI tools used as part of the process.

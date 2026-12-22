# nlhacks

An English-language directory for living in the Netherlands. A guide without text shows its Dutch terminology and related guides. Run `python3 -m http.server 4173` and open [the homepage](http://127.0.0.1:4173/). Static hosting needs no build or third-party services. Agents and contributors start with [AGENTS.md](AGENTS.md).

## Structure

- `index.html` contains the shared navigation and view shells.
- `assets/css/styles.css` holds the design variables and shared styles. `assets/css/buying.css` styles both lists. [DESIGN.md](DESIGN.md) sets the rules for both.
- `assets/js/dutch.js` lists the Dutch words used inside English copy and marks them for italics.
- `assets/js/list.js` runs and renders the sentence and the dated list, for moving here and for buying a home. `moving.js` and `buying.js` describe the two for it, with their routes. `answers.js` checks saved answers and `dates.js` calculates deadlines.
- `assets/js/buying-steps.js` holds the questions, stages, tasks and date rules for buying. `buying-reader.js` renders the guide list and the guide panel. `buying-guides.js` holds the guides.
- `assets/js/motion.js` holds the movement between pages and in lists. A module that `app.js` needs at the start also needs a `modulepreload` line in `index.html`; a test checks this.
- `assets/js/moving-tasks.js` holds the same for moving, and `moving-guides.js` its guides. `life-guides.js` holds the guides for later: work, family, getting around, money, help, and staying or leaving. A new guide needs an entry in `content.js` as well. `passports.js` turns a country into the permit rules that apply and `letters.js` explains letters by sender.
- `assets/js/official.js` holds every official link, every time limit and every yearly figure, for moving and for buying, and the pages of the companies we name. Tasks and guides refer to them by key.
- `assets/js/hacks.js` holds the hacks: what official pages state but few people know, each with its guide, its kind, its source in `official.js` and the words on that page in `proofs`. `hacks-view.js` renders the cards, the Hacks page, the hack of the day and saved hacks; `assets/css/hacks.css` styles them.
- `assets/js/tools.js` lists the tools and the letters people can send, with the guide and the hacks each letter belongs to. `tools-view.js` opens a tool from `assets/js/tools/` when someone heads for it; `assets/css/tools.css` styles them all. In `assets/js/tools/`, the knowledge and the sums stand apart from the pages (`*-view.js`), so the tests and the static pages use them too:
  - `reader.js` finds the sender, the kind, the last days and the amounts in a pasted letter, with the words in `words.js` and the sample letters in `examples.js`.
  - `templates.js` holds the letters in Dutch and English; `letter.js` fills them in.
  - `year.js` holds the days of the year, each with its official page, and works out the days off that count double. `calendar.js` makes calendar files.
  - `pay.js` works out take-home pay from `taxYear` in `official.js`.
  - `phrases.js` holds the sentences by situation.
  - `quick.js` gives the straight answers above the search results, from the four files above and `words.js`. It loads with the first search.
- `assets/js/flow-ui.js` holds the task rows and the list of next tasks.
- `assets/js/content.js` links topics and guides by stable IDs.
- `assets/js/glossary.js` builds the A–Z index and cross-links from existing guide data. `search.js` finds guides, tasks, topics and terms, with everyday words in `alike`, and corrects spelling.
- `guide/`, `hacks/`, `tools/`, `404.html`, `robots.txt` and `sitemap.xml` are written by `node scripts/pages.mjs`. Search engines and link previews cannot see what follows a # in an address, so each guide and tool also has its own page. Never edit these files by hand. Run the script after changing a guide, a term or the shared header; a test fails if you forget. `assets/js/pages.js` holds the address of each guide: do not change one that is live.
- `scripts/share-image.mjs` draws the picture for shared links.
- `assets/js/i18n.js` holds shared English interface strings. For future localization, translate the English fields and preserve Dutch names, acronyms, IDs and interpolation tokens. No translation engine is connected.
- `assets/js/app.js` handles search, rendering, browser history and local storage. Saved guides, progress, answers and the Dutch display preference stay on the device. `assets/theme.js` keeps the choice of light or dark, also on the device; it is a plain script in the head of every page, so the colours are right before anything is drawn.
- Typography pairs [Source Serif 4](https://github.com/adobe-fonts/source-serif) headings with [Source Sans 3](https://github.com/adobe-fonts/source-sans) text, both self-hosted. The files are the Latin variable fonts served by Google Fonts. `assets/js/houses.js` draws the canal houses and the barge.

## Routes

`#home`, `#hacks`, `#hacks/<topic>`, `#hacks/<topic|all>/<money|right|trap|time>`, `#hack/<id>`, `#tools`, `#tools/<read|write|year|pay|say>`, `#tools/write/<letter>`, `#tools/year/<kind>`, `#tools/say/<situation>`, `#guides`, `#about`, `#topic/<id>`, `#guide/<id>`, `#search/<encoded-query>`, `#saved` and `#first-steps` work without server rewrites. `#first-steps` opens the moving list, `#first-steps/<before|arrival|settling>` scrolls to one stage and `#first-steps/<stage>/<task>` opens one task. The earlier `#first-steps/check/<1-5>` links open the list. `#topic/mortgage` opens the home-buying list. `#buying/step/<1-7>` scrolls to the stage that step now belongs to, `#buying/step/<1-7>/<task>` opens one task and `#buying/guides/<1-7>` the guide list. Home-buying guides open in a panel over the current page; a direct visit opens the guide list. Earlier `#buying/check/<1-5>`, `#buying/checklist`, `#buying/terms` and `#buying/tools` links still work. Saved guides sit beside All guides. Print list prints every stage. Task IDs are stored as progress in the browser, so do not rename them.

Use `#glossary`, `#glossary/<letter>` or `#term/<slug>` for Dutch lookup. Press / for search and Escape to exit. Search checks both languages, then offers one correction on a miss. An unknown address shows that the page does not exist. Run `node --test tests/*.mjs` to check lookup, data integrity and the design rules.

## Browser checks

`npm install` and `npx playwright install chromium webkit` set up the browser tests once. `npm test` then runs everything. GitHub runs the same on every push (`.github/workflows/tests.yml`). The tools are for development only: the site itself still has no dependencies.

- `tests/browser/pages.spec.mjs` opens every kind of page at 1280px, 375px in Safari's engine and 320px in dark mode. It checks accessibility with axe, sideways scrolling, script errors, third-party requests and layout jumps. Add new page types to its list.
- `tests/browser/moving.spec.mjs` uses the moving list, including dates, old progress, the keyboard and print.
- `tests/browser/buying.spec.mjs` does the same for buying a home, with the guide panel and the payment comparison.
- `tests/browser/hacks.spec.mjs` uses the Hacks page, links to one hack, saving, search and the hack of the day.
- `tests/browser/quick.spec.mjs` uses the straight answers, the next day, the calendar file of a list and sharing a hack. `tests/quick.mjs` checks what they answer.
- `tests/browser/tools.spec.mjs` uses the five tools. `tests/tools.mjs` checks what they know and work out.

## Publication

A guide has an `intro`, `groups` of official links, up to four warnings in `watch` and, rarely, one or more tables of at most six rows. A table of figures names its `source` links, which show under it. The tests reject amounts, percentages and years written into a guide, and any time limit or figure that does not come from `official.js`.

**Yearly figures.** `figures` in `official.js` holds each figure as `[text, link, words on that page, year]`. Every 1 December, open each page, write the new figure and year, and run the checks. Do the same for `taxYear`, for the days in `assets/js/tools/year.js` and for the links with a year in their address. From 1 December the checker lists every figure still for an earlier year. A figure from a PDF, or from a page that a script fills in, has `null` instead of words: read it yourself. The page of a yearly figure may carry the year in its address; replace it with next year's.

`node scripts/check-official.mjs` opens every official page. It fails when a page is gone or no longer contains the words behind one of our limits, figures or hacks. Hack IDs are stored as saved hacks in the browser and used in links, so do not rename them. GitHub runs it every Monday (`.github/workflows/official-pages.yml`). When it fails, read the official page, then update `official.js`. Change `checkedOn` only after checking every limit. It also warns, without failing, when a page is in another language than its link says: links to Dutch pages end with `'nl'`.

Some sites refuse scripts. Their keys are in `unopened` in `official.js`, and guides that link to them show no check date. To bring a date back, open those pages in a browser, check that they still answer the question in the label, then take the keys out.

## Dutch terminology

Guide records pair an English title with a Dutch equivalent. Optional terms pair official Dutch names with English meanings. Dutch terms start visible. Hiding them in lists leaves search and article glossaries available.

Reference wording comes from the [Dutch Tax Administration](https://www.belastingdienst.nl/wps/wcm/connect/en/new-bank/new-bank-dutch-tax-administration), [IND](https://ind.nl/en/provisional-residence-permit-mvv), [Rijksoverheid](https://www.rijksoverheid.nl/themas/migratie-en-reizen/buitenlandse-werknemers/vergunningen-buitenlandse-werknemers) and [Government.nl](https://www.government.nl/documents/question-and-answer/foreign-citizens-working-in-the-netherlands/what-permits-do-foreign-workers-need).

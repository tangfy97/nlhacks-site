# nlhacks

An English-language directory for living in the Netherlands. Unpublished guides show their Dutch terminology and related guides. Run `python3 -m http.server 4173` and open [the homepage](http://127.0.0.1:4173/). Static hosting needs no build or third-party services. Agents and contributors start with [AGENTS.md](AGENTS.md).

## Structure

- `index.html` contains the shared navigation and view shells.
- `assets/css/styles.css` holds the design variables and shared styles. `assets/css/buying.css` styles the home-buying flow. [DESIGN.md](DESIGN.md) sets the rules for both.
- `assets/js/dutch.js` lists the Dutch words used inside English copy and marks them for italics.
- `assets/js/buying.js` runs the home-buying flow and `buying-reader.js` renders it. Questions live in `buyer-model.js`, steps and key tasks in `buying-steps.js`, guide text in `buying-articles.js` and `buying-flow.js`.
- `assets/js/content.js` links topics, guides and checklist tasks by stable IDs.
- `assets/js/glossary.js` builds the A–Z index, cross-links, search and spelling suggestions from existing guide data.
- `assets/js/i18n.js` holds shared English interface strings. For future localization, translate the English fields and preserve Dutch names, acronyms, IDs and interpolation tokens. No translation engine is connected.
- `assets/js/app.js` handles search, rendering, browser history and local storage. Saved guides, checklist progress, home-buying answers and the Dutch display preference stay on the device.
- Typography pairs [Source Serif 4](https://github.com/adobe-fonts/source-serif) headings with [Source Sans 3](https://github.com/adobe-fonts/source-sans) text, both self-hosted. The files are the Latin variable fonts served by Google Fonts. The canal photograph is served locally from [Unsplash](https://images.unsplash.com/photo-1534351590666-13e3e96b5017).

## Routes

`#home`, `#guides`, `#topic/<id>`, `#guide/<id>`, `#search/<encoded-query>`, `#saved` and `#first-steps` work without server rewrites. Use `#first-steps/<stage-id>` to open a specific checklist stage. `#topic/mortgage` opens the home-buying self-check, or its result once finished. `#buying/check/<1-5>` opens one screen of the check, `#buying/step/<1-7>` one step, `#buying/step/<1-7>/<task>` one task and `#buying/guides/<1-7>` the guide list. Home-buying guides open in a panel over the current page; a direct visit opens the step they belong to. Earlier `#buying/checklist`, `#buying/terms` and `#buying/tools` links still work. My move combines the checklist and saved guides. Print includes all stages, then restores the open ones.

Use `#glossary`, `#glossary/<letter>` or `#term/<slug>` for Dutch lookup. Press / for search and Escape to exit. Search checks both languages, then offers similar spellings on a miss. Run `node --test tests/*.mjs` to check lookup, data integrity and the design rules.

## Browser checks

`npm install` and `npx playwright install chromium webkit` set up the browser tests once. `npm test` then runs everything. The tools are for development only: the site itself still has no dependencies.

- `tests/browser/pages.spec.mjs` opens every kind of page at 1280px, 375px in Safari's engine and 320px in dark mode. It checks accessibility with axe, sideways scrolling, script errors, third-party requests and layout jumps. Add new page types to its list.
- `tests/browser/buying.spec.mjs` walks through the home-buying check, result, steps and guide panel, including focus and the keyboard.

## Publication

A guide can link to official pages before its body is ready. Set `sources` to a list of records with `name` and an HTTPS `url`. The body appears only when `sections` (plain text `title` and `body`), at least one source and an actual `reviewedOn` date are present. No sources or dates are inferred.

## Dutch terminology

Guide records pair an English title with a Dutch equivalent. Optional terms pair official Dutch names with English meanings. Dutch terms start visible. Hiding them in lists leaves search and article glossaries available.

Reference wording comes from the [Dutch Tax Administration](https://www.belastingdienst.nl/wps/wcm/connect/en/new-bank/new-bank-dutch-tax-administration), [IND](https://ind.nl/en/provisional-residence-permit-mvv), [Rijksoverheid](https://www.rijksoverheid.nl/themas/migratie-en-reizen/buitenlandse-werknemers/vergunningen-buitenlandse-werknemers) and [Government.nl](https://www.government.nl/documents/question-and-answer/foreign-citizens-working-in-the-netherlands/what-permits-do-foreign-workers-need).

# Working on nlhacks

A static English-language site about living in the Netherlands. Plain HTML, CSS and JavaScript modules, with no build step and no runtime dependencies. Do not add a framework, component library or animation library.

Read before you change anything:

- [DESIGN.md](DESIGN.md) for any visual or interaction change. Its rules win over general design advice and over the defaults of any design skill.
- [README.md](README.md) for the file structure, routes and publishing rules.
- [HOME_BUYING_REVIEW.md](HOME_BUYING_REVIEW.md) before changing home-buying facts, tasks or figures.

## What this site is

A signpost, not an encyclopedia. It tells people what they need, when and where to arrange it, then sends them to the official page. The official page explains the rules.

- Write only what official sites do not: the order of things, which organisation to go to, the Dutch words and the mistakes that cost money or a right.
- Give the figures people ask for most: salary limits for permits, tax rates, the minimum wage and tax-free allowances. Each lives in `figures` in `assets/js/official.js` with its year and the official page that states it, and shows in a table with that page under it. Do not copy anything else: fees, benefit amounts and lists of exceptions stay on the official page.
- Update the figures every 1 December, or as soon as the new year's figure is published. `taxYear` in `official.js` and the days in `assets/js/tools/year.js` change on the same day. `node scripts/check-official.mjs` lists the ones that are due. Never guess a figure that is not published yet: keep the old one with its year.
- Name companies (banks, rental sites) only with a link to their own page, which must state what the link says. List them alphabetically, never rank them, and write no prices for them. Comparison sites count as companies.
- A hack (`assets/js/hacks.js`) is only what an official page, or a company's own page, states. Give the words on that page in `proofs`, in lower case, so the checker keeps testing them. Tips from forums are where to look, never the source. One hack says one thing in at most 45 words, and its numbers come from `official.js`.
- A letter in `assets/js/tools/templates.js` claims only what the official pages under its `keys` say, the same in both languages. A day in `tools/year.js` has the official page that names it. Both tell nobody what they are entitled to beyond that page.
- What someone pastes, types or works out in a tool is never sent or kept, except their own name and address and the answers of the pay page, which stay in their browser. The rest lives in memory until the page closes: never write it to storage.
- Our own app MaskCopy (`maskcopy` in `official.js`) may appear where people send copies of their ID. Its label always says it is ours.
- A time limit stays only if missing it costs someone something. Links and limits for moving live in `assets/js/official.js`, nowhere else. Show a date only when we know the day its limit starts.

## Rules that are easy to miss

- Every Dutch word is in italics. New Dutch words inside English copy go in `assets/js/dutch.js`.
- One orange primary button per screen. Dark text on orange.
- Colours come from the variables in `assets/css/styles.css`, with a light and a dark value.
- Do not add subtitles or helper text that the layout already makes clear.
- Do not put a questionnaire or a long document in front of the visitor. Show the list, let answers change it, open one task.
- Do not add legal, tax or financial claims without an official source. Never invent a source or a review date: a page nobody has opened stays in `unopened` in `official.js`.
- A link to a page in Dutch ends with `'nl'`, so the site can say so.
- Answers and progress stay in the browser. No analytics, remote fonts or other third-party requests.
- Keep old links working when routes change.

## Check your work

```bash
python3 -m http.server 4173   # preview
node --test tests/*.mjs       # quick: data and design rules
npm test                      # everything, in real browsers
node scripts/pages.mjs        # rewrite guide/, 404.html and sitemap.xml after changing a guide, term or header
node scripts/check-official.mjs   # official pages still exist and still state our limits
```

See README.md for the one-time browser setup. Run `npm test` before you push, and add a test for a bug you fix.

Automatic checks do not judge looks. Look at the changed pages at 1280px, 375px and 320px, in light and dark, and with the keyboard. The browser caches modules, so force a reload after editing.

## Publishing

GitHub Pages serves the `main` branch at nlhacks.loc.cc. Pushing to `main` publishes the site, so work on a branch and merge when the owner agrees.

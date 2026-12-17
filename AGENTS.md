# Working on nlhacks

A static English-language site about living in the Netherlands. Plain HTML, CSS and JavaScript modules, with no build step and no runtime dependencies. Do not add a framework, component library or animation library.

Read before you change anything:

- [DESIGN.md](DESIGN.md) for any visual or interaction change. Its rules win over general design advice and over the defaults of any design skill.
- [README.md](README.md) for the file structure, routes and publishing rules.
- [HOME_BUYING_REVIEW.md](HOME_BUYING_REVIEW.md) before changing home-buying facts, tasks or figures.

## What this site is

A signpost, not an encyclopedia. It tells people what they need, when and where to arrange it, then sends them to the official page. The official page explains the rules.

- Write only what official sites do not: the order of things, which organisation to go to, the Dutch words and the mistakes that cost money or a right.
- Do not copy amounts, rates, income limits or lists of exceptions. Link to the page that keeps them up to date, and avoid links to one year's news or form.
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

# Working on nlhacks

A static English-language site about living in the Netherlands. Plain HTML, CSS and JavaScript modules, with no build step and no runtime dependencies. Do not add a framework, component library or animation library.

Read before you change anything:

- [DESIGN.md](DESIGN.md) for any visual or interaction change. Its rules win over general design advice and over the defaults of any design skill.
- [README.md](README.md) for the file structure, routes and publishing rules.
- [HOME_BUYING_REVIEW.md](HOME_BUYING_REVIEW.md) before changing home-buying facts, tasks or figures.

## Rules that are easy to miss

- Every Dutch word is in italics. New Dutch words inside English copy go in `assets/js/dutch.js`.
- One orange primary button per screen. Dark text on orange.
- Colours come from the variables in `assets/css/styles.css`, with a light and a dark value.
- Do not add subtitles or helper text that the layout already makes clear.
- Do not put long documents in front of the visitor. Ask, show what is missing, open one step.
- Do not add legal, tax or financial claims without an official source. Never invent a source or a review date.
- Answers and progress stay in the browser. No analytics, remote fonts or other third-party requests.
- Keep old links working when routes change.

## Check your work

```bash
python3 -m http.server 4173   # preview
node --test tests/*.mjs       # quick: data and design rules
npm test                      # everything, in real browsers
```

See README.md for the one-time browser setup. Run `npm test` before you push, and add a test for a bug you fix.

Automatic checks do not judge looks. Look at the changed pages at 1280px, 375px and 320px, in light and dark, and with the keyboard. The browser caches modules, so force a reload after editing.

## Publishing

GitHub Pages serves the `main` branch at nlhacks.cmd.page. Pushing to `main` publishes the site, so work on a branch and merge when the owner agrees.

# Design rules

These rules are decided. Follow them for any change to the interface, and update this file in the same change if a rule moves. `tests/design.mjs` checks the ones a script can check.

## Principles

1. **One next step.** Each screen has one thing to do, and it is the most visible thing on the screen.
2. **Detail last.** Nobody should meet a wall of documents. Ask a little, show what is missing, then open one step at a time. Full guides sit one link away from the task they explain.
3. **The layout explains itself.** Use grouping, order, spacing and familiar controls before words. Leave out subtitles, helper text, captions and secondary labels unless they say something the layout cannot.
4. **Easy to read for a long time.** Clear contrast without harshness: no pure black on pure white, no beige on beige, no small grey text.
5. **Dutch is visibly Dutch.** See “Dutch words” below.

## Colour

All colours are variables at the top of `assets/css/styles.css`. Never write a colour value anywhere else in the CSS, apart from the dialog backdrop.

| Variable | Light | Dark | Use |
|---|---|---|---|
| `--page` | `#fbfcfd` | `#151d29` | Page background |
| `--hover` | `#edf1f6` | `#212c3b` | Rail, quiet panels, hover |
| `--ink` | `#22324a` | `#dfe6ef` | Body text and headings |
| `--muted` | `#3e4e64` | `#b0bccb` | Secondary text |
| `--line` | `#d0d9e3` | `#374559` | Decorative dividers |
| `--control` | `#74849a` | `#8494aa` | Borders of inputs, options and switches |
| `--link` | `#1f4577` | `#a9c8f2` | Links, guide group headings, icons in options |
| `--fill` | `#ff9138` | `#f79a52` | Primary button, current step, count badge, group rule |
| `--on-fill` | `#241a12` | `#241a12` | Text on `--fill` |
| `--lead` | `#ffedde` | `#33291f` | First homepage panel, selected option |
| `--accent` | `#b34700` | `#ffb27a` | Focus ring, arrows, selected border, progress |
| `--number` | `#d45500` | `#f79a52` | The large count on the result page only |

- Orange is the Dutch national colour and the only accent. It means “act here” or “you are here”. Deep blue carries everything else, so orange stays noticeable.
- Text on orange is always dark. White on orange is too faint.
- Small text is never orange. Use `--link` or `--ink`.
- Text links are blue, not orange.
- Text needs 7:1 against its background. The one exception is `--number`, which needs 3:1 because it is very large. Control borders need 3:1.
- Never show state by colour alone. Pair it with a tick, a radio mark, weight or text.
- Dark mode follows the system setting. Every new colour needs both values.

## Type

- Headings: **Source Serif 4**, weight 600, tracking -0.012em (`--book`, `--title-weight`, `--title-track`).
- Everything else: **Source Sans 3**, 400 for text and 600 for labels and buttons (`--font`).
- The wordmark alone uses `--brand` in bold italic, with an orange full stop.
- The base size is 17px (`html { font-size: 106.25% }`) because Source Sans runs small. Use `rem`. Nothing renders below 15px.
- Body line height is 1.65. Headings are between 1.04 and 1.35. Never tighten tracking further to look bolder.
- Use tabular figures for counts, amounts and step numbers.
- Use sentence case. No uppercase tracked labels.
- Fonts are self-hosted in `assets/fonts` with their licences. Do not load fonts, scripts or images from other servers. A replacement family must ship a real italic.

## Dutch words

- Every Dutch word is in italics: terms, names of organisations and abbreviations, such as *hypotheek*, *Belastingdienst* and *VvE*.
- Nothing else is in italics, except the wordmark.
- Mark Dutch with `lang="nl"` and `translate="no"`. The stylesheet makes `[lang=nl]` italic; never style italics by hand.
- For Dutch inside English copy, add the word to `assets/js/dutch.js`. Render visible copy through `text()` in `flow-ui.js` or `copy()` in `app.js`, which mark it. Use plain `escapeHTML()` only for attributes.
- Give the English meaning the first time: “*taxatie* (valuation)”.
- Navigation, search, empty states and accessible names are in English.

## Layout

- Content is at most 1160px wide, with side margins of 56px, 36px up to 1100px and 20px up to 650px. Step content is at most 680px wide.
- Corners use `--radius` (8px). Full rounding is for step marks, the count badge and the switch; the small keyboard hint uses 4px.
- Group with space first, then a 1px `--line` rule. Guide groups have a 2px orange rule on top. No shadows, gradients or nested cards.
- Interactive targets are at least 44px high. Main options and rows are 58 to 68px.
- Every page works at 320px wide without sideways scrolling, including long Dutch compounds.

## Components

- **Primary button** (`.button`): orange fill, dark label, at least 54px high. One per screen. Other actions are text links beside it. Full width on phones inside the guided flows. The second homepage panel uses `.is-quiet`, with a border instead of a fill.
- **Option card** (`.choice`): a real radio or checkbox inside a bordered row. Selected means an orange border, `--lead` background, heavier text and the native mark. Two columns, three for three short options, one for lists.
- **Numbered rail** (`.rail`): the same on the check and on the steps. The current step has an orange circle, done steps have a tick. On screens up to 900px a progress line replaces it.
- **Task row** (`.task`): a checkbox and an expandable title. One task is open at a time. The body holds what to do, what to prepare, official links, then one guide.
- **Missing list** (`.gap-list`): the task and, at the end of the row, its step or deadline. On phones that moves under the task.
- **Signpost guide** (living here): two or three sentences on what it is and whether it applies, rows of official links, then at most four warnings under “Watch out”. The first official link shows on the first screen of a phone. At most 130 words besides the links.
- **Official link row** (`.official-links`): a label that names the visitor’s question, then the organisation and ↗. Group the rows once there are more than five.
- **Guide panel** (`#buy-topic`): slides in from the right over the current page. Closing returns to the same place and focus.
- **Icons**: inline SVG, line style, `currentColor`. No emoji and no icon library.

## Page rules

**Home** is a practical index. Order: headline with search and the canal photograph, panels for moving here and buying a home, six guide groups. Each panel shows the result once its check is finished. The photograph is hidden on phones. Groups become two columns at 860px and one at 650px.

**Moving here** and **Buying a home** are guided flows. They share `flow-ui.js`, the same styles and three layers:

1. *Check*: five screens with up to three questions each, then what is already done. Every question can be skipped. Answers save as they are chosen.
2. *Result*: leads with the number of things missing and one button to the first. It counts tasks up to the visitor's stage. Never present it as advice on eligibility, affordability or readiness.
3. *Steps*: one page each, three for moving and seven for buying.

In the moving flow, answers decide which tasks appear. A task that only fits some people stays hidden for everyone else. Each task leads with its deadline.

Guides never appear in full inside a flow. Link to them from a task or from All guides.

**Guides without text** show only their preparation status, terms and related links.

**Glossary**: show every term of a guide even when Dutch labels are switched off in lists. Keep partial spelling matches separate from translations.

## Motion

- Use motion only to show where something came from. Curve: `--ease`.
- Moving between screens: 8px and a fade, 220ms. Guide panel: 26px, 350ms. Controls: 150 to 300ms.
- No motion runs when the visitor asks for reduced motion.

## Accessibility

- Use native elements first: links, buttons, `fieldset`, `details`, `dialog`.
- Keep the 3px orange focus ring visible on every control.
- After moving to a new screen, focus its heading. After going back, focus the link that was used, or the heading if it is gone.
- Support increased contrast, reduced transparency and forced colours.

## Tried and rejected

- Beige paper with terracotta. Everything shared one hue, so nothing stood out and it tired the eyes.
- Black on white with thick rules and solid orange banners. Too harsh.
- Heavy, tightly tracked sans-serif headings. They look like a generated template.
- Long pages that show every step, guide and link at once.
- Guides that explain the rules, with tables of amounts and the official links at the bottom. They read like an encyclopedia and went out of date twice a year.

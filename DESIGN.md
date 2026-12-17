# Design rules

These rules are decided. Follow them for any change to the interface, and update this file in the same change if a rule moves. `tests/design.mjs` checks the ones a script can check.

## Principles

1. **One next step.** Each screen has one thing to do, and it is the most visible thing on the screen.
2. **Answer first.** Show something useful before asking anything, and let each answer change it on the spot. Never put a questionnaire in front of the content. Open one task at a time. Full guides sit one link away from the task they explain.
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
- **Sentence** (`.sentence`): what we ask, written as one sentence people complete. Each answer is a real `<select>` laid over the words it changes, or a date field. An open answer has a dashed line and says what to choose; never fill in a guess. A part that depends on another answer appears right after it. On phones, and beside the list, each part has its own line.
- **Chip** (`.chip`): a small option with its native checkbox or radio, for choosing from a short set. Selected looks like an option card.
- **Option card** (`.choice`): a real radio or checkbox inside a bordered row. Selected means an orange border, `--lead` background, heavier text and the native mark. Two columns, three for three short options, one for lists.
- **Numbered rail** (`.rail`): the same on the check and on the steps. The current step has an orange circle, done steps have a tick. On screens up to 900px a progress line replaces it.
- **Task row** (`.task`): a checkbox and an expandable title. One task is open at a time. The body holds what to do, what to prepare, official links, then one guide. In the moving list the title has its date beside it, or below it on phones, and the first official link is the orange button of the open task.
- **Missing list** (`.gap-list`): the task and, at the end of the row, its step or deadline. On phones that moves under the task.
- **Signpost guide** (living here): two or three sentences on what it is and whether it applies, rows of official links, then at most four warnings under “Watch out”. The first official link shows on the first screen of a phone. At most 130 words besides the links.
- **Official link row** (`.official-links`): a label that names the visitor’s question, then the organisation and ↗. Group the rows once there are more than five.
- **Guide panel** (`#buy-topic`): slides in from the right over the current page. Closing returns to the same place and focus.
- **Icons**: inline SVG, line style, `currentColor`. No emoji and no icon library.

## Page rules

**Home** is a practical index. Order: headline with search and the canal photograph, the moving sentence with the next three tasks, letters by sender beside the panel for buying a home, six guide groups. The photograph is hidden on phones. Groups become two columns at 860px and one at 650px.

**Moving here** is one page: the sentence beside the list it changes. No screens to go through and nothing to finish.

- *Ask only what changes the list.* A test checks that every option does. Ask for facts people know, such as their country, and derive the category, such as the permit rules.
- *Options do not overlap and cover everyone.* The last one is “Something else” where a list cannot be complete.
- *Dates.* Show a real date only when its limit and the day it starts are both known. Most limits start on arrival. A limit that starts on another day asks for that day inside its task. Otherwise show the rule in words. When a rule can be read two ways, show the earlier day. Say in words that a date has passed.
- *After arrival*, tasks from before the move fold away under “Before you moved”.
- A task that only fits some people stays hidden for everyone else. Never present the list as advice on eligibility.

**Letters.** People know who sent a letter before they know what it says, so they start with the sender. Say what it usually is, what to do, then link to the official page.

**Buying a home** still has an earlier form, and will move to the same interaction. It opens on the result, without a check first:

1. *Result*: the number of things missing and one button to the first. Never present it as advice on affordability or readiness.
2. *Steps*: seven pages, one each.
3. *Check*: optional, five screens with up to three questions each. Every question can be skipped.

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
- A self-check of five screens before anything useful appears. Every entrance felt like a test, and changing one answer meant walking through it again.

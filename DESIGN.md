# Design rules

These rules are decided. Follow them for any change to the interface, and update this file in the same change if a rule moves. `tests/design.mjs` checks the ones a script can check.

## Principles

1. **One next step.** Each screen has one thing to do, and it is the most visible thing on the screen.
2. **Answer first.** Show something useful before asking anything, and let each answer change it on the spot. Never put a questionnaire in front of the content. Open one task at a time. Full guides sit one link away from the task they explain.
3. **The layout explains itself.** Use grouping, order, spacing and familiar controls before words. Leave out subtitles, helper text, captions and secondary labels unless they say something the layout cannot.
4. **Easy to read for a long time.** Clear contrast without harshness: no pure black on pure white, no beige on beige, no small grey text.
5. **Dutch is visibly Dutch.** See “Dutch words” below.

## Colour

All colours are variables at the top of `assets/css/styles.css`, each written once as `light-dark(light, dark)`. Never write a colour value anywhere else in the CSS, apart from the dialog backdrop. The paint of the houses and the barge lives with the drawing in `assets/js/houses.js`.

| Variable | Light | Dark | Use |
|---|---|---|---|
| `--page` | `#f6f7f8` | `#14191f` | Page background |
| `--hover` | `#eceff2` | `#1d232a` | Quiet panels, hover |
| `--ink` | `#1d2732` | `#e6eaee` | Body text and headings |
| `--muted` | `#414c59` | `#aeb7c1` | Secondary text |
| `--line` | `#dde2e7` | `#2b333c` | Decorative dividers |
| `--control` | `#74849a` | `#7f8b98` | Borders of inputs, options and switches |
| `--link` | `#224872` | `#a9c6e8` | Links |
| `--fill` | `#ff9138` | `#f79a52` | Primary button, name board of the open house |
| `--on-fill` | `#241a12` | `#241a12` | Text on `--fill` |
| `--lead` | `#ffedde` | `#33291f` | Selected option, new task |
| `--paper` | `#ffffff` | `#1b2128` | A letter that is being written |
| `--accent` | `#b34700` | `#ffb27a` | Focus ring, arrows, selected border, progress |
| `--sky` | `#e8edf1` | `#1a2128` | Sky behind the houses |
| `--street` | `#b9c3cd` | `#3a4550` | Kerb under the houses |
| `--window` | `#43597a` | `#33465f` | Dark window |
| `--lit` | `#ffcf7d` | `#ffcf7d` | Lit window: open or under the pointer |
| `--sign` | `#f7f9fb` | `#f7f9fb` | Shop window behind a sign |
| `--water` | `#22394f` | `#111c27` | Canal, behind the open guides |
| `--water-hover` | `#2f4a63` | `#1c2b3a` | Hover on the water |
| `--water-ink` | `#f3f7fb` | `#f3f7fb` | Text on the water |
| `--water-muted` | `#cbd8e6` | `#cbd8e6` | Secondary text on the water |
| `--water-line` | `#48637f` | `#48637f` | Dividers on the water |
| `--water-accent` | `#ffb27a` | `#ffb27a` | Arrows and focus on the water |

- Orange is the Dutch national colour and the only accent. It means “act here” or “you are here”. Deep blue carries everything else, so orange stays noticeable.
- Text on orange is always dark. White on orange is too faint.
- Small text is never orange. Use `--link` or `--ink`.
- Text links are blue, not orange.
- Text needs 7:1 against its background. Control borders need 3:1.
- Never show state by colour alone. Pair it with a tick, a radio mark, weight or text.
- Light and dark follow the system until someone picks one with the half-filled circle in the header. The choice stays in the browser; picking what the system shows clears it. `assets/theme.js` runs in the head, so the page never flashes the other colours, and the button only appears where it runs. Every new colour needs both values.

## Type

- Headings: **Source Serif 4**, weight 500, tracking -0.02em (`--book`, `--title-weight`, `--title-track`).
- Everything else: **Source Sans 3**, 400 for text, 500 for rows of links and the names on the houses, 600 for labels and buttons (`--font`).
- The wordmark uses `--brand` in bold italic, with an orange full stop and a small ™ after it. The ™ stands only there.
- Our name, *nlhacks*, is always set like the logo: `--brand`, bold italic, tight, never translated (`.brand`, `translate="no"`). `text()` and `copy()` do this for copy; write it by hand in static HTML. In running text it has no full stop, so it never looks like the end of a sentence; the footer link keeps the orange one. Browser tab titles and link previews cannot be styled and stay plain.
- The base size is 17px (`html { font-size: 106.25% }`) because Source Sans runs small. Use `rem`. Nothing renders below 15px.
- Body line height is 1.65. Headings are between 1.04 and 1.35. Never tighten tracking further to look bolder.
- Use tabular figures for counts, amounts and dates.
- Use sentence case. No uppercase tracked labels.
- Fonts are self-hosted in `assets/fonts` with their licences. Do not load fonts, scripts or images from other servers. A replacement family must ship a real italic, and new `size-adjust` values for its stand-in, so that nothing jumps when it loads.

## Dutch words

- Every Dutch word is in italics: terms, names of organisations and abbreviations, such as *hypotheek*, *Belastingdienst* and *VvE*.
- Nothing else is in italics, except the wordmark and our name.
- Mark Dutch with `lang="nl"` and `translate="no"`. The stylesheet makes `[lang=nl]` italic; never style italics by hand.
- For Dutch inside English copy, add the word to `assets/js/dutch.js`. Render visible copy through `text()` in `flow-ui.js` or `copy()` in `app.js`, which mark it. Use plain `escapeHTML()` only for attributes.
- Give the English meaning the first time: “*taxatie* (valuation)”.
- Navigation, search, empty states and accessible names are in English.

## Look: Fog

Calm and Nordic: cool fog greys instead of a blue sky, a neutral charcoal in dark, hairline rules, lighter headings, and houses in muted colours with thin outlines, so the one orange board and the lit windows carry the attention. The kerb under the sky is 2px on inner pages and 3px under the houses. “Watch out” is a fine outline, not a filled panel.

## Layout

- Content is at most 1160px wide, with side margins of 56px, 36px up to 1100px and 20px up to 650px. A list is at most 720px wide.
- Corners use `--radius` (8px). Full rounding is for the switch; the small keyboard hint uses 4px.
- Group with space first, then a 1px `--line` rule. No gradients or nested cards. Only something that floats over the page, such as the open list of choices, has a shadow (`--float`).
- Rows that lead somewhere answer the pointer with `--wash` across their whole width, and their arrow moves 3px. The ↗ of a link to another website leans 2px the way it points and is hidden from screen readers, because the words beside it say where it goes. Underlined links firm up to 2px under the pointer.
- Beside a list, the sentence stays in view on large screens. On phones the count and progress stay at the top instead.
- Interactive targets are at least 44px high. Rows are 64 to 68px.
- The navigation lists the six main entrances: Hacks, Tools, Guides, Dutch A–Z, Moving here and Buying a home. Below 52em they no longer fit on one line and open from Menu in two columns. A page outside the app has no menu, so there it keeps the first three, and on phones the first.
- Every page works at 320px wide without sideways scrolling, including long Dutch compounds, and with text at twice its size. Write breakpoints in `em` (1000px is 62.5em), so that large text gets the layout of a narrower screen.

## Components

- **Primary button** (`.button`): orange fill, dark label, at least 54px high. One per screen. Other actions are text links beside it. The homepage panel for buying a home uses `.is-quiet`, with a border instead of a fill.
- **House** (`.house`): one canal house per topic, and the button that opens its guides. The topic's name is real text on a large board across the front, never small lettering in the drawing. The shop window shows one plain sign. Windows stay few and dark, so the board and the sign are what you read; light in the windows and an orange board mean “open”. Each topic keeps its colour, gable and sign everywhere. A new topic needs all three in `houses.js`.
- **Canal** (`.canal`): the water in front of the houses, with their reflections and one barge. The barge lies at the open house and its guides are listed on the water below, so the barge means “you are here”. It means the same on the year, where it lies at a day. Clicking a house or the water sends it there, and it can be pulled along; the houses themselves are the keyboard route, so the canal is hidden from screen readers. Reflections stay faint and fade before the first line of text. On phones the water and the barge come to the house that is open. There is one barge and one stretch of water on a page. What it carries follows the day it stands for: tulips in April, a flag and bunting for King’s Day, a tree in December (`loads` in `houses.js`). On the year the load changes while you pull it. It is a surprise, never the only sign of anything.
- **Sentence** (`.sentence`): what we ask, written as one sentence people complete. Each answer is a real `<select>` laid over the words it changes, or a date field. With a mouse, the choices open in a styled list where the browser supports it; phones keep their own picker. An open answer has a dashed line and says what to choose; never fill in a guess. A part that depends on another answer appears right after it. On phones, and beside the list, each part has its own line. Up to 900px a finished sentence folds to its first three answers when the page opens, so the list comes first. With more than three extras chosen, it names two and counts the rest.
- **Chip** (`.chip`): a small option with its checkbox, for choosing from a short set. Selected means an orange border, `--lead` background, heavier text and a tick. Senders of letters allow one choice and need no mark; their heavier text and the answer below show which one is open.
- **Task row** (`.task`): a checkbox and an expandable title. One task is open at a time. The body holds what to do, what to prepare, official links, then one guide. The title has its date beside it, or below it on phones. The first official link is the orange button of the open task.
- **Next tasks** (`.gap-list`): on the homepage, the task and, at the end of the row, its deadline. On phones that moves under the task.
- **Signpost guide** (every guide): two or three sentences on what it is and whether it applies, set a little larger as the way in on wider screens, rows of official links, then at most four warnings under “Watch out”. The first official link shows on the first screen of a phone. At most 130 words besides the links and tables.
- **Table of figures**: after the warnings, a heading that names the year, at most six rows, then one muted line “Source:” with the official page of every figure or limit in it. Tabular figures. Short amounts line up at the end of the row; answers in words start at the left. Never a figure without its year and source.
- **Company links** look like official links, with the company as the source. They sit in their own group, alphabetically, and say only what the company's own page states. Our own app, MaskCopy, uses the same row and says it is ours.
- **Official link row** (`.official-links`): a label that names the visitor’s question, then the organisation and ↗, with “in Dutch” if the page is. Group the rows once there are more than five.
- **Guide panel** (`#buy-topic`): shows a signpost guide about buying a home, then its Dutch words and the other guides of that stage. It slides in from the right over the current page. Closing returns to the same place and focus.
- **Hack card** (`.hack`): one thing an official page says, put as something to do. In this order: the kind with its line icon (euro sign for save money, shield for your right, warning triangle for a trap, clock for save time) in muted text, a serif title that says the hack on its own, at most 45 words, the official link rows (companies after it, alphabetically), then the guide it belongs to with its small house. A guide's own cards leave the guide out. Share and save sit in the top corner. Sharing opens the phone's own sheet; with a mouse it copies the link. 1px `--line` border, `--radius`, no shadow. Cards stand in a grid of at least 20rem columns; on a phone, one column.
- **Hack of the day** (`#hack-lead`): one card on the homepage, the same all day. Previous and next buttons beside the heading turn it; so do the arrow keys and a sideways swipe on the card. Only the card changes, and the heading says “Another hack” until you come back to the day's one. Never turn it by itself.
- **Tool tile** (`.tool-tile`) on the homepage: a line icon and the name. On phones the tiles become rows.
- **Tool card** (`.tool-card`) on the Tools page: the name, and below it a sample of what comes out. Never a description.
- **Link to a letter** (`.letter-link`): a line icon, the name of the letter and an arrow. It stands under a hack the letter carries out, in the guide it belongs to and in search.
- **Hack row** (`.hack-row`): in search results, the kind icon, the title and an arrow, leading to the hack on the Hacks page.
- **Straight answer** (`.quick`): above the search results, on one quiet panel: what was asked in muted text, then the answer in the serif. At most three. It opens the tool it comes from; a Dutch word has none, so it is no link.
- **Next day** (`#next-day`): the one day to know about now, beside the title of the homepage. A deadline within three weeks goes before a holiday. Date, name and how far away, never more than one.
- **Icons**: inline SVG, line style, `currentColor`. No emoji and no icon library.

## Page rules

**Home** is a practical index. Order: headline with the next day and search, the street of topics, the canal, the moving sentence with the next three tasks, the tools, the hack of the day, letters by sender beside the panel for buying a home. Above 1000px the ten houses stand side by side and one is always open, with its guides on the water. Below that the street becomes a list of small houses and each one opens in place, all closed at first. Never make the street scroll sideways: people miss what is off the screen.

**Titles of inner pages** stand in the same sky as the homepage, above the same kerb. Text there is `--ink`. Pages of a topic show its house, lit, at the end of the title. It is decoration and has no link. Moving here, Buying a home and search have no title there, because the sentence, the list or the results are what people came for. They keep the sky in the header with the kerb right below it.

**Own page of a guide** (`/guide/<name>/`) looks the same as the guide in the app and works without JavaScript. Only Save and the light or dark switch need a script (`assets/save.js`, `assets/theme.js`), so their buttons appear once that runs. On phones its header keeps only Hacks, search and the switch.

**Hacks** shows every hack as cards, filtered by a sentence: “Show [every hack, ways to save money, rights you have, traps to avoid, ways to save time] in [every topic, or one]”. A change rearranges the cards in place, updates the count and replaces the address (`#hacks/<topic>/<kind>`) without a new history entry. A link to one hack (`#hack/<id>`) opens its topic, brings the card into view, gives its title focus and lights it once. A topic page shows its first three hacks after its guides, a guide shows all of its own after the warnings, the open house on the homepage ends with its number of hacks, and search lists matching hacks after guides. Saved hacks sit on the Saved page under the guides. A hack is only what an official page or a company's own page states, with the words on that page in `proofs`, so the checker notices when it changes; never a tip from a forum that no page confirms. The page `/hacks/` lists them all by topic without JavaScript.

**Tools** do something with what the visitor brings. The answer stands beside the question on large screens and below it on phones, changes while they type, and nothing they type leaves the browser. What they typed is still there when they come back from a guide, and gone when they close or reload the page. A mistake shows right under its own field once they have finished typing (`fault` in `tools/ui.js`), and an answer that cannot be worked out shows a dash, never the old number. Each tool is its own module, fetched when someone heads for it, and has a page without JavaScript that holds what the tool knows.

- *Read a Dutch letter* (`#tools/read`): paste it, and see in this order what it is, what to do by when, how much, the numbers to copy, the letters and guides that help, then the letter itself with its dates marked and its words to tap. Serious letters stand on `--lead`. When a date can be read two ways, show the earlier day. Without a date on the letter, ask for it. Say that the tool can miss something. A short message that wants money by link is a warning only: no amount, day or number to act on. After pasting on a phone, the page moves to the answer.
- *Write it in Dutch* (`#tools/write`): the letters by subject, each with a short form beside the letter on paper. A blank stands in the letter as a dashed box with the name of its question, and leads to it. People answer in English: choices, months and weekdays come out in Dutch. A question whose answer goes in as typed ends with “in Dutch”. The letter can be read in English before it is sent. On paper it is the Dutch letter alone, upright, with a line to write on for every blank.
- *The Dutch year* (`#tools/year`): the barge lies at a day. Pull it, or use the arrow keys: under it lies a real range input. The list starts at that day. Orange days are the ones you take off. A day only some contracts give, such as Good Friday, is off until someone ticks it. With everything in sight, the calendar file holds only the holidays and deadlines. On one column a link under the water leads to the days off that count double.
- *Take-home pay* (`#tools/pay`): the salary set large with a slider, a month or a year, the rest as a sentence. A yearly salary someone typed stays as typed when they say it is one. The amount a month is the largest thing on the page. The small squares in the table are the colours of the bar. Always name the year, the source and that it is an estimate.
- *Say it in Dutch* (`#tools/say`): sentences by situation. What the other person says stands on a quiet panel to the right, as in a chat. A sentence can be heard, only with a Dutch voice on the device itself, shown large to someone else, or practised with the English hidden.

**All guides** stands by topic: the small house with its name, then plain links in two columns, one on phones.

**Search** answers first when it can: a salary (“4000”, “€60k a year”), a day (“King’s Day”), a sentence to say (“thank you”) or a Dutch word from a letter. It only looks things up in what the tools know, names the year of an estimate and stays silent when it is not sure. The examples under the search field show this. Then come the Dutch word someone typed in full, or the topic they named, then guides, tasks and other Dutch words. Match whole words before parts of words: “car” is not “childcare”. Ignore words that only hold a question together, and never match two words from different corners of a guide. A mistake gets one suggestion.

**Unknown addresses** say so and offer search. Never show the homepage instead.

**Check dates.** Show a date only when every official page of the guide has been opened. No date needs no explanation on the guide; About explains it.

**Moving here** and **Buying a home** work the same way and share one module, `list.js`. Each is one page: the sentence beside the list it changes. No screens to go through and nothing to finish. Once a last day is known, the open ones can go into the visitor's calendar.

- *Ask only what changes the list.* A test checks that every option does. Ask for facts people know, such as their country, and derive the category, such as the permit rules.
- *Options do not overlap and cover everyone.* The last one is “Something else” where a list cannot be complete. Ask one thing per question: kind of home, use and ownership are separate.
- *Dates.* Show a real date only when its limit and the day it starts are both known. A limit that starts on a day only one task needs, or a date from a contract, is asked for inside that task. Otherwise show the rule in words. When a rule can be read two ways, show the earlier day. Say in words that a date has passed.
- *Order.* What is late or due within two weeks stands at the top under “Do first”, earliest first, and comes first on the homepage. The rest follows the order in which things happen.
- *Dates people type.* A year that cannot be right gets a short note under the field once they leave it. The list ignores that date.
- *Two tabs.* Read what the browser holds before saving, so that a tick in one tab never undoes one in another.
- *What is behind someone folds away*: after arrival, tasks from before the move; after signing and after the transfer, the earlier stages of buying.
- A task that only fits some people stays hidden for everyone else. Never present the list as advice on eligibility, affordability or readiness to buy.

**Letters.** People know who sent a letter before they know what it says, so they start with the sender. Say what it usually is, what to do, then link to the official page.

**All guides for buying a home** is a plain list by subject. A guide opens in the panel over the page it was opened from. The payment comparison stays closed below the first stage, for people who pay with a mortgage.

Guides never appear in full inside a list. Link to them from a task or from All guides.

**Guides without text** show only their preparation status, terms and related links.

**Glossary**: the page of a term shows what each related guide is about. Show every term of a guide even when Dutch labels are switched off in lists. Keep partial spelling matches separate from translations.

## Motion

Motion answers two questions: where did this come from, and what did my answer change? If it answers neither, leave it out. The curve is `--ease`. Movement in JavaScript goes through `assets/js/motion.js`, so there is one place to change it.

- **Between pages** (`turn`): the words you clicked travel to become the title of the next page, and Back sends them home. The header stays still, the orange line slides to the current item, and the rest fades with 8px of movement. The title takes 380ms, the rest 260ms.
- **An answer changes a list** (`reflow`): tasks that stay slide to their new place in 320ms. New ones light up in `--lead` and fade back. The digits that change in a number roll up or down with it in 420ms (`count`). While someone drags a slider the number changes at once. It ends as plain text, so a screen reader says one number.
- **Houses**: under the pointer a house lifts 6px and its windows light up. Opening one lights it and its reflection, its guides move in by 6px and the barge sails there in 800ms. The guides change at once and never wait for the barge.
- **Folding parts**: open in 320ms and close in 200ms, to their own height.
- **Guide panel**: slides in from the right, fully opaque, in 400ms and out in 250ms. A see-through panel mixed two texts.
- **A sentence shown large** (`grow`): the window grows out of the sentence in 400ms, opaque all the way, and goes back into it in 250ms.
- **A choice of two** (`.paper-tools`): one panel slides to the choice in 250ms. Both words have the same weight, so nothing around them shifts.
- **Copied** (`flash`, `swap`): the tick takes the place of the icon, small and blurred at first. A button with words keeps its width.
- **Ticking**: the mark draws itself, the line fades through the title and the bar grows.
- **Controls**: 150ms. Pressing a button scales it to 0.96.
- **First visit to the homepage**: the houses rise from behind the street one after another, 30ms apart, and the barge sails in. Only once per visit, and never on other pages.
- Typing never waits for motion. Search results change at once.
- A new action takes over from one that is still moving.
- Everything works the same without support for a feature, and nothing moves when the visitor asks for reduced motion. Put CSS motion inside `prefers-reduced-motion:no-preference`.

## Accessibility

- Use native elements first: links, buttons, `fieldset`, `details`, `dialog`.
- Keep the 3px orange focus ring visible on every control.
- After moving to a new screen, focus its heading. After going back, focus the link that was used, or the heading if it is gone.
- Support increased contrast, reduced transparency and forced colours. Never hide a line or border by making it transparent: forced colours show it.

## Tried and rejected

- Beige paper with terracotta. Everything shared one hue, so nothing stood out and it tired the eyes.
- Black on white with thick rules and solid orange banners. Too harsh.
- Heavy, tightly tracked sans-serif headings. They look like a generated template.
- Long pages that show every step, guide and link at once.
- Guides that explain the rules, with long tables of amounts and the official links at the bottom. They read like an encyclopedia and went out of date twice a year. Now a guide has only the figures people ask for most, with their year and source, updated every 1 December.
- A self-check of five screens before anything useful appears. Every entrance felt like a test, and changing one answer meant walking through it again.

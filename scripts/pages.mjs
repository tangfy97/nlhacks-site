// Writes one page per guide and per tool, plus the guide list, 404.html, robots.txt and
// sitemap.xml. Search engines and shared links cannot see what follows a # in an
// address, so these pages hold the same text without any JavaScript.
// Run it after changing a guide, a term or the header: node scripts/pages.mjs
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guides, topics } from '../assets/js/content.js';
import { relatedGuides } from '../assets/js/buyer-model.js';
import { chevron, officialLink, signpostHtml, svg, termRows, text } from '../assets/js/flow-ui.js';
import { guideTerms } from '../assets/js/glossary.js';
import { hackCard } from '../assets/js/hacks-view.js';
import { hacks, hacksFor } from '../assets/js/hacks.js';
import { house, smallHouse } from '../assets/js/houses.js';
import { escapeHTML } from '../assets/js/html.js';
import { pageOf } from '../assets/js/pages.js';
import { lettersOf } from '../assets/js/tools-view.js';
import { letterGroups, toolPath, tools } from '../assets/js/tools.js';
import { official, taxYear } from '../assets/js/official.js';
import { compose, frame } from '../assets/js/tools/letter.js';
import { payTable } from '../assets/js/tools/pay-view.js';
import { situations } from '../assets/js/tools/phrases.js';
import { linesHtml } from '../assets/js/tools/say-view.js';
import { templates } from '../assets/js/tools/templates.js';
import { wordGroups } from '../assets/js/tools/words.js';
import { events } from '../assets/js/tools/year.js';
import { monthsHtml } from '../assets/js/tools/year-view.js';

const site = 'https://nlhacks.loc.cc';
const root = new URL('../', import.meta.url);

const head = ({title, description, path}) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>${escapeHTML(title)} · nlhacks</title>
  <meta name="description" content="${escapeHTML(description)}">${path ? `
  <link rel="canonical" href="${site}${path}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="nlhacks">
  <meta property="og:title" content="${escapeHTML(title)}">
  <meta property="og:description" content="${escapeHTML(description)}">
  <meta property="og:url" content="${site}${path}">
  <meta property="og:image" content="${site}/assets/images/share.png">
  <meta name="twitter:card" content="summary_large_image">` : `
  <meta name="robots" content="noindex">`}
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="preload" href="/assets/fonts/SourceSans3.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/SourceSerif4.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/styles.css">
  <link rel="stylesheet" href="/assets/css/buying.css">
  <link rel="stylesheet" href="/assets/css/hacks.css">
  <link rel="stylesheet" href="/assets/css/tools.css">
  <script src="/assets/theme.js"></script>
</head>`;

const nav = [['/hacks/', 'Hacks'], ['/tools/', 'Tools'], ['/guide/', 'Guides'], ['/#glossary', 'Dutch A–Z'], ['/#first-steps', 'Moving here'], ['/#topic/mortgage', 'Buying a home']];
const page = ({title, crumbs = '', topic, body, current, script = '', kind = 'article', ...rest}) => `${head({title, ...rest})}
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="masthead container">
      <a class="wordmark" href="/" translate="no">nlhacks<span aria-hidden="true">.</span><sup aria-hidden="true">™</sup><span class="sr-only"> home</span></a>
      <nav class="utility-nav" id="main-nav" aria-label="Main navigation">
        ${nav.map(([href, label]) => `<a href="${href}"${label === current ? ' aria-current="page"' : ''}>${label}${label === current ? '<span class="mark"></span>' : ''}</a>`).join('\n        ')}
      </nav>
      <a class="search-link" href="/#search" aria-label="Search guides, hacks and terms"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg></a>
      <button class="theme-toggle" type="button" aria-label="Dark mode" aria-pressed="false"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.25"/><path d="M12 3.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor"/></svg></button>
    </div>
  </header>
  <main class="site-main" id="main" tabindex="-1" data-page-kind="${kind}">
    <div class="page-intro"><div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a>${crumbs}</nav>
      <div class="page-heading"><h1 id="page-title">${text(title)}</h1></div>${topic ? `
      <div id="title-house">${house(topic)}</div>` : ''}
    </div></div>
    <div class="page-content container">
${body}
    </div>
  </main>
  <footer class="site-footer"><div class="footer-inner container"><a class="brand" href="/" translate="no">nlhacks<span aria-hidden="true">.</span></a><a href="/hacks/">Hacks</a><a href="/tools/">Tools</a><a href="/#glossary">Dutch A–Z</a><a href="/guide/">Guides</a><a href="/#about">About</a><span class="copyright">© <span class="brand" translate="no">nlhacks</span></span></div></footer>${script}
</body>
</html>
`;

const topicOf = new Map(topics.map(topic => [topic.id, topic]));
const link = guide => `<li><a href="${pageOf(guide)}">${text(guide.title.en)}</a></li>`;

function guidePage(guide) {
  const topic = topicOf.get(guide.topic);
  const others = guide.ref ? relatedGuides(guide) : guides.filter(item => item.topic === guide.topic && item !== guide);
  return page({
    title: guide.title.en, description: guide.intro, path: pageOf(guide), topic: topic.id, current: 'Guides', script: '\n  <script src="/assets/save.js"></script>',
    crumbs: `<span id="breadcrumb-topic"><a href="/#topic/${topic.id}">${escapeHTML(topic.title.en)}</a></span>`,
    body: `    <article class="article-view">
      <div class="article-tools">${guide.reviewedOn ? `<p>Checked ${guide.reviewedOn}</p>` : '<span></span>'}<button class="text-button" type="button" data-guide="${guide.id}" hidden>Save</button></div>
      <div id="guide-body">${signpostHtml(guide)}</div>${lettersOf(guide.id) ? `
      <section class="guide-letters" aria-labelledby="guide-letters-title"><h2 id="guide-letters-title">Letters to send</h2>${lettersOf(guide.id, '/')}</section>` : ''}${hacksFor(guide.id).length ? `
      <section class="guide-hacks" aria-labelledby="guide-hacks-title"><h2 id="guide-hacks-title">Hacks</h2><ul class="hack-grid">${hacksFor(guide.id).map(hack => hackCard(hack, {guide: false})).join('')}</ul></section>` : ''}
      <div class="article-layout">
        <section class="article-terms"><h2>Dutch terms</h2><div id="guide-terms">${termRows(guideTerms.get(guide.id), '/')}</div></section>
        <aside class="related-guides"><h2>Related guides</h2><ul id="related-list">${others.map(link).join('')}</ul></aside>
      </div>
    </article>`,
  });
}

const index = page({
  title: 'All guides', description: 'What to arrange in the Netherlands, when and where, with links to the official pages.', path: '/guide/', current: 'Guides',
  body: `    <div id="guide-index">${topics.map(({id, title}) => `<section><h2><a href="/#topic/${id}">${smallHouse(id)}<span>${text(title.en)}</span></a></h2>
      <ul>${guides.filter(guide => guide.topic === id).map(link).join('')}</ul></section>`).join('\n')}</div>`,
});

// Every hack, by topic, with the guide it belongs to.
const hackPage = page({
  title: 'Hacks', description: `${hacks.length} things official pages say that save money, time or trouble in the Netherlands, each with its source.`, path: '/hacks/', current: 'Hacks',
  body: `    <div class="hacks-view">${topics.filter(({id}) => hacks.some(hack => hack.topic === id)).map(({id, title}) => `<section class="hack-topic"><h2><a href="/#hacks/${id}">${smallHouse(id)}<span>${text(title.en)}</span></a></h2>
      <ul class="hack-grid">${hacks.filter(hack => hack.topic === id).map(hack => hackCard(hack, {guideHref: pageOf})).join('')}</ul></section>`).join('\n')}</div>`,
});

// The tools need JavaScript. These pages hold what they know: the words, the letters, the days, the pay and the sentences.
const open = (tool, label) => `<p class="open-tool"><a class="button" href="/#tools/${tool}">${label}</a></p>`;
const letterPieces = pieces => pieces.map(({text: words, blank}) => blank ? `<span class="blank" lang="en">${text(blank)}</span>` : escapeHTML(words)).join('');
const letterText = (template, lang) => {
  const {subject, body} = compose(template, {}, lang), {hello, bye, about} = frame(template, lang);
  return `<blockquote${lang === 'nl' ? ' lang="nl" translate="no"' : ''}>${template.plain ? '' : `<p><b>${about}: ${letterPieces(subject)}</b></p>`}<p>${hello}</p>${body.map(line => `<p>${letterPieces(line)}</p>`).join('')}<p>${bye}</p></blockquote>`;
};
const toolPages = {
  read: {
    description: 'Paste a Dutch letter to see who wants what, and by when. With the words that official letters use.',
    body: () => open('read', 'Paste a letter') + wordGroups.map(({title, words}) => `<h2>${text(title)}</h2><dl class="word-list">${words.map(({nl, en}) => `<div><dt lang="nl" translate="no">${escapeHTML(nl)}</dt><dd>${text(en)}</dd></div>`).join('')}</dl>`).join('\n'),
  },
  write: {
    description: `${letterGroups.flatMap(group => group.letters).length} letters in Dutch, with the same letter in English, for landlords, employers, shops and the government.`,
    body: () => letterGroups.map(({title, letters}) => `<section><h2>${text(title)}</h2>${letters.map(letter => {
      const template = templates[letter.id];
      return `<section class="letter-plain" id="${letter.id}"><h3>${text(letter.title)}</h3>${letterText(template, 'nl')}${letterText(template, 'en')}<p>${text(template.send)}</p><a class="letter-link" href="/#tools/write/${letter.id}"><span>Fill it in</span>${chevron}</a></section>`;
    }).join('\n')}</section>`).join('\n'),
  },
  year: {
    description: 'Public holidays, school holidays, days that allowances are paid and last days for tax and insurance in the Netherlands.',
    body: () => open('year', 'Find days off') + monthsHtml(events, {href: id => pageOf(guides.find(guide => guide.id === id))}),
  },
  pay: {
    description: `What is left of a Dutch salary after tax in ${taxYear.year}, a month and for a whole year.`,
    body: () => `${open('pay', 'Work out my pay')}<h2>${taxYear.year}</h2>${payTable()}<ul class="official-links">${officialLink(official(taxYear.link))}</ul><p class="pay-limits">An estimate, for one job with holiday pay on top, if you live here all year and do not get a state pension yet.</p>`,
  },
  say: {
    description: `${situations.flatMap(situation => situation.lines).length} Dutch sentences for the doctor, the shop, the train and the neighbours, with what you may hear back.`,
    body: () => open('say', 'Hear and practise them') + situations.map(situation => `<section><h2 id="${situation.id}">${text(situation.title)}</h2>${linesHtml(situation)}</section>`).join('\n'),
  },
};
const toolPage = ({id, title}) => page({
  title, description: toolPages[id].description, path: toolPath(id), current: 'Tools', kind: 'tools',
  crumbs: '<span id="breadcrumb-topic"><a href="/tools/">Tools</a></span>', body: `    <div class="tool">${toolPages[id].body()}</div>`,
});
const toolIndex = page({
  title: 'Tools', description: 'Read a Dutch letter, write one, see the Dutch year, work out your take-home pay and say it in Dutch.', path: '/tools/', current: 'Tools', kind: 'tools',
  body: `    <ul class="tool-list">${tools.map(({id, title, icon}) => `<li><a class="letter-link" href="${toolPath(id)}">${svg(icon)}<span>${title}</span>${chevron}</a></li>`).join('')}</ul>`,
});

const missing = page({
  title: 'This page does not exist', description: 'The address may be mistyped, or the page has moved.',
  body: '    <div class="prose"><p>The address may be mistyped, or the page has moved. <a href="/#search">Search</a>, or look in <a href="/guide/">all guides</a>.</p></div>',
});

const addresses = ['/', '/hacks/', '/guide/', ...guides.map(pageOf), toolPath(), ...tools.map(({id}) => toolPath(id))];

/** Every generated file, by its path from the root of the site. */
export const files = new Map([
  ...guides.map(guide => [pageOf(guide).slice(1) + 'index.html', guidePage(guide)]),
  ['guide/index.html', index],
  ['hacks/index.html', hackPage],
  ['tools/index.html', toolIndex],
  ...tools.map(tool => [toolPath(tool.id).slice(1) + 'index.html', toolPage(tool)]),
  ['404.html', missing],
  ['robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`],
  ['sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.map(path => `  <url><loc>${site}${path}</loc></url>`).join('\n')}\n</urlset>\n`],
]);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [path, content] of files) {
    const file = new URL(path, root);
    mkdirSync(dirname(fileURLToPath(file)), {recursive: true});
    writeFileSync(file, content);
  }
  // A guide that was removed or got another address. Think before doing that: people may have saved the old one.
  for (const name of readdirSync(new URL('guide/', root), {withFileTypes: true})) {
    if (name.isDirectory() && !files.has(`guide/${name.name}/index.html`)) { rmSync(new URL(`guide/${name.name}`, root), {recursive: true}); console.log('Removed guide/' + name.name); }
  }
  console.log(`Wrote ${files.size} files.`);
}

// Opens every official page the site sends people to. Fails when a page is gone
// or no longer states a limit we repeat. Run it with: node scripts/check-official.mjs
import { readFileSync } from 'node:fs';
import { limits, links } from '../assets/js/official.js';

const proofs = new Map();
for (const [key, [text, link, proof]] of Object.entries(limits)) {
  const url = links[link][2];
  proofs.set(url, [...(proofs.get(url) ?? []), {key, text, proof}]);
}
const urls = new Set(Object.values(links).map(([, , url]) => url));
for (const file of ['buying-articles.js', 'buying-steps.js'])
  for (const [url] of readFileSync(new URL('../assets/js/' + file, import.meta.url), 'utf8').matchAll(/https:\/\/[^'"\s]+/g)) urls.add(url);

const plain = html => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;|&#xa0;/gi, ' ').replace(/\s+/g, ' ').toLowerCase();

async function open(url, tries = 3) {
  try {
    const response = await fetch(url, {headers: {'user-agent': 'Mozilla/5.0'}, signal: AbortSignal.timeout(30000)});
    if (response.status >= 500 && tries > 1) throw new Error('HTTP ' + response.status);
    return {status: response.status, body: proofs.has(url) ? plain(await response.text()) : (await response.body?.cancel(), '')};
  } catch (error) {
    if (tries > 1) { await new Promise(done => setTimeout(done, 3000)); return open(url, tries - 1); }
    return {status: 0, body: '', error: error.cause?.code ?? error.message};
  }
}

const broken = [], changed = [], unread = [];
const queue = [...urls];
await Promise.all(Array.from({length: 6}, async () => {
  for (let url; (url = queue.shift());) {
    const {status, body, error} = await open(url);
    if (status === 404 || status === 410) broken.push(`${status} ${url}`);
    // Some sites refuse scripts. That says nothing about the page itself.
    else if (status < 200 || status >= 300) unread.push(`${error ?? status} ${url}`);
    else for (const {key, text, proof} of proofs.get(url) ?? [])
      if (!body.includes(proof)) changed.push(`${key} (“${text}”): “${proof}” is not on ${url}`);
  }
}));

const list = (title, items) => items.length && console.log(`\n${title}\n${items.sort().map(item => '- ' + item).join('\n')}`);
console.log(`Opened ${urls.size - unread.length} of ${urls.size} official pages and looked for ${Object.keys(limits).length} limits.`);
list('Page is gone: find the new one', broken);
list('Rule may have changed: read the page, then update official.js', changed);
list('Could not be checked by a script: open these yourself', unread);
process.exitCode = broken.length || changed.length ? 1 : 0;

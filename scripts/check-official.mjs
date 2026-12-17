// Opens every official page the site sends people to. Fails when a page is gone
// or no longer states a limit we repeat, and says when a page changed language. Run it with: node scripts/check-official.mjs
import { limits, links, unopened } from '../assets/js/official.js';

const proofs = new Map();
for (const [key, [text, link, proof]] of Object.entries(limits)) {
  const url = links[link][2];
  proofs.set(url, [...(proofs.get(url) ?? []), {key, text, proof}]);
}
const urls = new Set(Object.values(links).map(([, , url]) => url));

const plain = html => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;|&#xa0;/gi, ' ').replace(/\s+/g, ' ').toLowerCase();

async function open(url, tries = 3) {
  try {
    const response = await fetch(url, {headers: {'user-agent': 'Mozilla/5.0'}, signal: AbortSignal.timeout(30000)});
    if (response.status >= 500 && tries > 1) throw new Error('HTTP ' + response.status);
    return {status: response.status, body: plain(await response.text())};
  } catch (error) {
    if (tries > 1) { await new Promise(done => setTimeout(done, 3000)); return open(url, tries - 1); }
    return {status: 0, body: '', error: error.cause?.code ?? error.message};
  }
}

// Counts small words. Pages that a script fills in later have too few to tell.
const words = {en: /\b(the|of|and|your|you|with|for|not|from)\b/g, nl: /\b(de|het|een|van|voor|met|niet|uw|naar)\b/g};
const language = body => {
  const [en, nl] = ['en', 'nl'].map(key => (body.match(words[key]) ?? []).length);
  return en + nl < 60 ? undefined : en > nl * 3 ? 'en' : nl > en * 3 ? 'nl' : undefined;
};
const byUrl = new Map(Object.entries(links).map(([key, [, , url, lang = 'en']]) => [url, {key, lang}]));

const broken = [], changed = [], unread = [], speaks = [], surprise = [];
const queue = [...urls];
await Promise.all(Array.from({length: 6}, async () => {
  for (let url; (url = queue.shift());) {
    const {status, body, error} = await open(url);
    if (status === 404 || status === 410) broken.push(`${status} ${url}`);
    // Some sites refuse scripts. That says nothing about the page itself.
    else if (status < 200 || status >= 300) {
      unread.push(`${error ?? status} ${url}`);
      if (status === 403 && !unopened.has(byUrl.get(url).key)) surprise.push(`${byUrl.get(url).key} ${url}`);
    } else {
      const found = language(body);
      if (found && found !== byUrl.get(url).lang) speaks.push(`${byUrl.get(url).key} is in ${found}: ${url}`);
      for (const {key, text, proof} of proofs.get(url) ?? [])
      if (!body.includes(proof)) changed.push(`${key} (“${text}”): “${proof}” is not on ${url}`);
    }
  }
}));

const list = (title, items) => items.length && console.log(`\n${title}\n${items.sort().map(item => '- ' + item).join('\n')}`);
console.log(`Opened ${urls.size - unread.length} of ${urls.size} official pages and looked for ${Object.keys(limits).length} limits.`);
list('Page is gone: find the new one', broken);
list('Rule may have changed: read the page, then update official.js', changed);
list('Another language than official.js says', speaks);
list('Refuses scripts but counts as opened by a person: add it to unopened if nobody has', surprise);
list('Could not be checked by a script: open these yourself', unread);
process.exitCode = broken.length || changed.length ? 1 : 0;

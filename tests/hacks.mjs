import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guides, topics } from '../assets/js/content.js';
import { hackById, hackOfTheDay, hacks, hacksFor, kinds } from '../assets/js/hacks.js';
import { hackCard, hacksRoute } from '../assets/js/hacks-view.js';
import { markDutch } from '../assets/js/dutch.js';
import { search } from '../assets/js/search.js';
import { files } from '../scripts/pages.mjs';

const guideIds = new Set(guides.map(guide => guide.id));

// A hack is one thing an official page says, put as something to do.
test('every hack belongs to a guide, says one thing and names the page that says it', () => {
  assert(hacks.length >= 60, `${hacks.length} hacks`);
  assert.equal(hackById.size, hacks.length, 'two hacks share an id');
  for (const hack of hacks) {
    assert(guideIds.has(hack.guide) && hack.topic, hack.id);
    assert(kinds.some(kind => kind.id === hack.kind), hack.id);
    assert(hack.link.url.startsWith('https://'), hack.id);
    assert(!hack.link.company || hack.others.length === 0 || hack.id === 'bank-before-bsn', `${hack.id}: a company as the source of a rule`);
    assert(hack.proofs.length && hack.proofs.every(proof => proof && proof === proof.toLowerCase()), `${hack.id}: words to look for, in lower case`);
    const words = hack.text.split(/\s+/).length;
    assert(words <= 45, `${hack.id} has ${words} words. Say one thing.`);
    assert(hack.title.split(/\s+/).length <= 10 && !/\.$/.test(hack.title), `${hack.id}: a short title without a full stop`);
  }
  assert.equal(new Set(hacks.map(hack => hack.title)).size, hacks.length, 'two hacks share a title');
});

test('companies next to a hack are listed alphabetically and never ranked', () => {
  for (const hack of hacks) {
    const names = hack.others.filter(item => item.company && item.provider !== 'MaskCopy').map(item => item.provider);
    assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', {sensitivity: 'base'})), hack.id);
  }
  assert(hacks.find(hack => hack.id === 'safe-copy').others.some(item => /ours|our /i.test(item.label)), 'MaskCopy says it is ours');
});

test('every topic with guides about life here has hacks, and every kind is used', () => {
  for (const topic of topics.filter(topic => topic.id !== 'mortgage')) assert(hacks.some(hack => hack.topic === topic.id), topic.id);
  for (const kind of kinds) assert(hacks.filter(hack => hack.kind === kind.id).length >= 5, kind.id);
  assert(hacksFor('public-transport').length >= 5);
});

test('Dutch words in hacks are set in italics', () => {
  for (const hack of hacks) for (const word of ['eigen risico', 'huisarts', 'statiegeld', 'vakantiegeld', 'zorgtoeslag', 'pinpas', 'OV-fiets'])
    if (hack.text.includes(word)) assert.match(markDutch(hack.text), new RegExp(`<i lang="nl" translate="no">${word}</i>`), `${hack.id}: ${word}`);
});

test('addresses of hacks open the right filter or the hack itself', () => {
  assert.deepEqual(hacksRoute('hacks'), {topic: 'all', kind: 'all'});
  assert.deepEqual(hacksRoute('hacks/transport'), {topic: 'transport', kind: 'all'});
  assert.deepEqual(hacksRoute('hacks/all/trap'), {topic: 'all', kind: 'trap'});
  assert.deepEqual(hacksRoute('hack/late-train'), {hack: 'late-train', topic: 'transport', kind: 'all'});
  for (const hash of ['hacks/nowhere', 'hacks/all/nothing', 'hack/unknown', 'hackers']) assert.equal(hacksRoute(hash), undefined, hash);
});

test('the hack of the day changes daily and stays put during the day', () => {
  const morning = hackOfTheDay(new Date(2026, 11, 18, 8));
  assert.equal(hackOfTheDay(new Date(2026, 11, 18, 23)), morning);
  assert.notEqual(hackOfTheDay(new Date(2026, 11, 19, 8)), morning);
  const days = new Set(Array.from({length: hacks.length}, (_, day) => hackOfTheDay(new Date(2026, 0, day + 1))));
  assert.equal(days.size, hacks.length, 'every hack comes round before one comes back');
});

test('a card shows its kind in words, its source and, outside its guide, the guide', () => {
  const html = hackCard(hackById.get('late-train'), {saved: false});
  assert.match(html, /<span>Save money<\/span>/);
  assert.match(html, /href="https:\/\/www\.ns\.nl\/en\/service-and-contact\/refund\/refunds-for-delays-on-a-domestic-route"/);
  assert.match(html, /href="#guide\/public-transport"/);
  assert.match(html, /aria-pressed="false" aria-label="Save hack: Claim your fare back for a late train"/);
  assert.doesNotMatch(hackCard(hackById.get('late-train'), {guide: false}), /hack-guide|data-save-hack/);
});

test('search finds hacks by what people type', () => {
  assert.equal(search('train delay').hacks[0].id, 'late-train');
  assert(search('credit card').hacks.some(hack => hack.id === 'instalment-card'));
  assert(search('phone contract').hacks.some(hack => hack.id === 'fixed-term'));
  assert.deepEqual(search('the').hacks, []);
});

test('every hack is on its own page without JavaScript, and on the page of its guide', () => {
  const page = files.get('hacks/index.html');
  for (const hack of hacks) assert(page.includes(`id="hack-${hack.id}"`), hack.id);
  assert.match(files.get('guide/public-transport/index.html'), /id="hack-late-train"/);
  assert.match(files.get('sitemap.xml'), /\/hacks\/<\/loc>/);
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /<a href="#hacks">Hacks<\/a>/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { guideTerms } from '../assets/js/glossary.js';
import { chapters, articles } from '../assets/js/buyer-model.js';
import { buyingRoute } from '../assets/js/buying.js';
import { passages, checkpoints } from '../assets/js/buying-flow.js';
import { renderLibrary, renderTopic } from '../assets/js/buying-reader.js';
import { markDutch } from '../assets/js/dutch.js';

test('the guide list reaches all 36 guides', () => {
  const library = renderLibrary();
  for (const guide of articles.values()) assert(library.includes(`#guide/${guide.id}"`), guide.title.en);
});

test('each of the 36 deep links opens its own text and leads back to its group', () => {
  for (const guide of articles.values()) {
    const chapter = chapters.findIndex(item => item.guides.includes(guide));
    const html = renderTopic(guide, {escapeHTML: String, guideTerms, saved: new Set([guide.id]), bookmark: '', termRows: () => ''});
    assert(html.includes(guide.title.en) && html.includes(guide.sources[0].url));
    assert(html.includes('aria-pressed="true"'));
    const [, back] = /<header><a href="#([^"]+)"/.exec(html);
    assert.deepEqual(buyingRoute(back), {library: true, chapter});
  }
  for (const key of [...Object.keys(passages), ...Object.keys(checkpoints)]) assert(articles.has(key));
});

test('Dutch words in English copy are marked so they show in italics', () => {
  const plain = html => html.replaceAll(' lang="nl" translate="no"', '');
  assert.equal(plain(markDutch('The hypotheekakte and the hypotheek')), 'The <i>hypotheekakte</i> and the <i>hypotheek</i>');
  assert.equal(plain(markDutch('Read the VvE paperwork')), 'Read the <i>VvE</i> paperwork');
  assert.equal(markDutch('Mortgage deed'), 'Mortgage deed');
  // Guides introduce a Dutch word with its English meaning in brackets.
  for (const guide of articles.values()) for (const {body} of guide.sections)
    for (const [, word] of body.matchAll(/([\p{Ll}%-]{9,}) \(/gu))
      if (/(akte|belasting|hypotheek|verklaring|verzekering|stelling|plan|garantie|keuring|overeenkomst|regeling|label|bescherming)$/.test(word))
        assert(markDutch(body).includes(`>${word}</i>`) || markDutch(body).includes(`${word}</i>`), word);
});

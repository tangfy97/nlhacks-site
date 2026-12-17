import test from 'node:test';
import assert from 'node:assert/strict';
import { allTasks } from '../assets/js/moving-tasks.js';
import { guides, topics } from '../assets/js/content.js';
import { terms, letters, guideTerms, termById, initial, findTerms, matchesGuide, suggestions } from '../assets/js/glossary.js';

test('every task, guide and term has a route back to its source', () => {
  for (const task of allTasks.filter(task => task.guide)) assert(guideTerms.has(task.guide));
  for (const guide of guides) {
    assert(topics.some(topic => topic.id === guide.topic));
    const entries = guideTerms.get(guide.id);
    assert.deepEqual(entries.map(term => term.nl), [guide.dutch, ...(guide.terms ?? []).map(term => term.nl)]);
    for (const entry of entries) {
      assert(entry.en && entry.nl);
      assert(termById.get(entry.id).guides.includes(guide));
      assert(letters.includes(initial(entry)));
      assert.equal(encodeURIComponent(entry.id), entry.id);
    }
  }
  assert.equal(terms.length, new Set(terms.map(term => term.nl)).size);
  assert(letters.includes('0-9'));
});

test('both languages, abbreviations and shared institutions resolve correctly', () => {
  assert.deepEqual(findTerms('Belastingdienst').map(t => t.guides.length), [2]);
  assert.equal(findTerms('Dutch Tax Administration')[0].nl, 'Belastingdienst');
  assert.equal(findTerms('gvva')[0].en, 'Combined residence and work permit');
  const results = guides.filter(g => matchesGuide(g, topics.find(t => t.id === g.topic), 'IND'));
  assert.deepEqual(results.map(g => g.id), ['residence-permit']);
});

test('a miss offers similar words without inventing an entry', () => {
  assert.deepEqual(findTerms('huurcontrakt'), []);
  assert(suggestions('huurcontrakt').some(t => t.nl === 'Huurcontract'));
  assert.deepEqual(suggestions('xyz'), []);
});

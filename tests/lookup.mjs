import test from 'node:test';
import assert from 'node:assert/strict';
import { allTasks } from '../assets/js/moving-tasks.js';
import { guides, topics } from '../assets/js/content.js';
import { terms, letters, guideTerms, termById, initial } from '../assets/js/glossary.js';
import { correction, search } from '../assets/js/search.js';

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

const ids = query => search(query).guides.map(guide => guide.id);

test('both languages, abbreviations and shared institutions resolve correctly', () => {
  assert.equal(search('Belastingdienst').term.nl, 'Belastingdienst');
  assert.equal(search('Dutch Tax Administration').terms[0].nl, 'Belastingdienst');
  assert.equal(search('gvva').term.en, 'Combined residence and work permit');
  assert.deepEqual(ids('IND'), ['residence-permit']);
});

test('search matches words, not letters inside them', () => {
  assert.deepEqual(ids('car'), ['car']);
  assert.equal(ids('tax')[0], 'tax-return');
  assert.equal(ids('childcare')[0], 'childcare');
  assert(!ids('pet').includes('work-contract'));
  assert(ids('belasting').includes('tax-return'), 'part of a long Dutch word');
});

test('search finds tasks, topics and everyday words', () => {
  const tasks = query => search(query).tasks.map(task => task.label).join();
  assert.match(tasks('dog'), /Register your dog/);
  assert.match(tasks('medicine'), /medicine/);
  assert.deepEqual(search('work').topics.map(topic => topic.id), ['work']);
  for (const [query, id] of [['mold', 'rent-repairs'], ['sim card', 'phone'], ['learn dutch', 'learning-dutch'], ['ukraine', 'refugees'], ['refugee', 'refugees'], ['fired', 'losing-your-job'], ['doctor', 'gp']]) assert(ids(query).includes(id), query);
});

test('a miss offers the right spelling without inventing an entry', () => {
  assert.equal(search('huurcontrakt').guides.length, 0);
  assert.equal(correction('huurcontrakt'), 'huurcontract');
  assert.equal(correction('insurence'), 'insurance');
  assert.equal(correction('xyz'), undefined);
});

test('search answers a question, not only a keyword', () => {
  for (const [query, id] of [['burglary', 'crime'], ['blue envelope', 'tax-return'], ['i got a fine', 'fines'], ['how do I register', 'bsn'], ['digid app', 'digid'], ['lost job', 'losing-your-job'], ['move out', 'ending-rental']]) assert.equal(ids(query)[0], id, query);
  assert(!ids('lost passport').includes('residence-permit'), 'two words far apart in a guide are not a match');
});

test('renting never brings up the interest on a mortgage', () => {
  for (const query of ['rent', 'rental', 'renting']) {
    assert.equal(ids(query)[0], 'renting', query);
    assert(!ids(query).includes('mortgage'), query);
    assert(!search(query).terms.some(term => /rente/i.test(term.nl)), query);
  }
  assert(search('rent too high').tasks.length);
  assert(ids('rente').length, 'the Dutch word itself still finds it');
});

test('names of sites, other words for a thing and the lists themselves are found', () => {
  assert.equal(ids('funda')[0], 'renting');
  assert.equal(ids('dismissal')[0], 'losing-your-job');
  assert.deepEqual(search('moving here').lists.map(list => list.hash), ['#first-steps']);
  assert.deepEqual(search('rent').lists, []);
});

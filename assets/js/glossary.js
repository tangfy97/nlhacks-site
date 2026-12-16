import { guides } from './content.js';

export const normalize = value => value.normalize('NFKC').toLowerCase().trim();
const slug = name => normalize(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// One entry per Dutch name, even if several guides refer to it.
export const termById = new Map();
export const guideTerms = new Map();
for (const guide of guides) {
  const entries = [{ nl: guide.dutch, ...guide.title }, ...(guide.terms ?? [])];
  guideTerms.set(guide.id, entries.map(entry => {
    const id = slug(entry.nl);
    if (!termById.has(id)) termById.set(id, { ...entry, id, guides: [] });
    const term = termById.get(id);
    term.guides.push(guide);
    return term;
  }));
}
export const terms = [...termById.values()].sort((a,b) => a.nl.localeCompare(b.nl, 'nl'));
export const initial = term => /^[0-9]/.test(term.nl) ? '0-9' : term.nl[0].toUpperCase();
export const letters = [...new Set(terms.map(initial))];

const acronyms = new Set(['ind','mvv','twv','gvva','bsn','brp','gp','iban']);
function contains(text, query) {
  const haystack = normalize(text);
  return normalize(query).split(/\s+/).every(word => acronyms.has(word)
    ? haystack.split(/[^a-z0-9]+/).includes(word)
    : haystack.includes(word));
}

export function findTerms(query) {
  const key = normalize(query);
  const rank = term => normalize(term.nl) === key ? 0 : normalize(term.nl).startsWith(key) ? 1 : 2;
  return terms.filter(term => contains(term.nl + ' ' + term.en, query)).sort((a,b) => rank(a)-rank(b));
}

export function matchesGuide(guide, topic, query) {
  return contains([topic.title.en, guide.keywords,
    ...guideTerms.get(guide.id).map(term => term.nl + ' ' + term.en)].join(' '), query);
}

// Only suggest existing entries. Shared word fragments are not translations.
export function suggestions(query) {
  const grams = value => {
    const text = normalize(value).slice(0,100);
    return new Set(Array.from({length: text.length-2}, (_, i) => text.slice(i,i+3)));
  };
  const lookup = grams(query);
  return terms.map(term => {
    const score = text => [...grams(text)].filter(x => lookup.has(x)).length;
    return {term, score: Math.max(score(term.nl),score(term.en))};
  }).filter(item => item.score >= 2).sort((a,b) => b.score-a.score).slice(0,3).map(item => item.term);
}

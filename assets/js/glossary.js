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

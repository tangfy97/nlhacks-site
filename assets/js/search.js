import { guides, topics } from './content.js';
import { guideTerms, normalize, terms } from './glossary.js';
import { buying } from './buying.js';
import { moving } from './moving.js';
import { hacks } from './hacks.js';
import { letterGroups, tools } from './tools.js';

// Search over guides, tasks and Dutch terms. Whole words come first: "car" finds
// a car, and not childcare. Parts of words only count while nothing else fits.
export const split = value => normalize(value).normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9%]+/).filter(Boolean);

// What people type, and the word this site uses for it.
const alike = {
  mold: 'mould', license: 'licence', garbage: 'waste', trash: 'waste', rubbish: 'waste', flat: 'apartment', mortgages: 'mortgage',
  doctor: 'gp', physician: 'gp', cops: 'police', fired: 'dismissed', bicycle: 'bike', cell: 'phone', gas: 'energy', electricity: 'energy',
  wifi: 'internet', kindergarten: 'childcare', daycare: 'childcare', pets: 'pet', drugs: 'medicine', medication: 'medicine', medicines: 'medicine', prescription: 'medicine',
  cat: 'pet', dogs: 'dog', cats: 'pet', advisor: 'adviser', advisors: 'adviser', translate: 'translation', burglary: 'burglar', burgled: 'burglar', robbed: 'robbery',
};
// Other forms of a word that mean the same here. Both sides of a match are read this way.
const kin = {rental: 'rent', rentals: 'rent', renting: 'rent', dismissal: 'dismissed', vacation: 'holiday', vacations: 'holiday', salaries: 'salary'};
// English words that open a Dutch word with another meaning: “rente” is interest.
const unlike = {rent: 'rente'};
// Words that only hold a question together: “how do I register”.
const filler = new Set('too very much i a an the my me we our it is are am was be do does did how what where when which who can should must need want have has had got get to of in on at for from and or with about please'.split(' '));
export const telling = words => { const left = words.filter(word => !filler.has(word)); return left.length ? left : words; };
const stem = word => kin[word] ?? (word.length > 4 ? word.replace(/(?:ies)$/, 'y').replace(/(?<=[^s])s$/, '') : word);
export const same = (word, other) => word === other || stem(word) === stem(other);

/** 3: the word itself. 1: the start of a word, or part of a long Dutch name. 0: neither. */
function fit(word, {words, names = []}) {
  if (words.some(other => same(word, other)) || alike[word] && words.includes(alike[word])) return 3;
  if (words.some(other => other.startsWith(word) && !(unlike[word] && other.startsWith(unlike[word])))) return 1;
  return word.length > 4 && names.some(name => name.includes(word)) ? 1 : 0;
}

// The fields of one result, most telling first.
const index = fields => fields.map(([weight, value, names]) => ({weight, words: split(value), names: names?.flatMap(split)}));
function score(fields, query) {
  let total = 0, exact = true, close = true;
  for (const word of query) {
    const best = Math.max(...fields.map(field => fit(word, field) * field.weight));
    if (!best) return;
    // Text inside a guide only counts for whole words.
    const whole = fields.some(field => fit(word, field) === 3);
    exact &&= whole;
    // "rent" also means renting and rental. Three letters say too little.
    close &&= whole || word.length > 3;
    total += best;
  }
  return {total, exact, close};
}

// Each passage by itself. Two words that sit in different corners of a guide say nothing about it.
const bodyOf = ({intro = '', groups = [], watch = []}) => [intro, ...groups.flatMap(({title, links}) => links.map(link => [title, link.label, link.company ? link.provider : ''].join(' '))), ...watch];
// Guides about buying a home are many. Others go first when they fit as well.
const guideIndex = [...guides].sort((a, b) => (a.topic === 'mortgage') - (b.topic === 'mortgage')).map(guide => {
  const names = guideTerms.get(guide.id);
  return {item: guide, fields: index([[8, guide.title.en + ' ' + guide.dutch], [5, guide.keywords ?? ''], [4, names.map(term => term.nl + ' ' + term.en).join(' '), names.map(term => term.nl)]]), body: bodyOf(guide).map(passage => index([[1, passage]]))};
});
const taskIndex = [moving, buying].flatMap(list => list.allTasks.map(task => ({
  item: {href: list.taskHash(task.stage, task.id), label: task.label, list: list.title}, fields: index([[8, task.label]]), body: [index([[1, task.how]])],
})));
const termIndex = terms.map(term => ({item: term, fields: index([[8, term.nl, [term.nl]], [5, term.en]])}));

// A hack: its title first, then what it says and the guide it belongs to.
const hackIndex = hacks.map(hack => ({item: hack, fields: index([[8, hack.title], [3, hack.text], [2, guides.find(guide => guide.id === hack.guide).title.en]])}));

// The tools, and the letters they write.
const toolIndex = tools.map(tool => ({item: tool, fields: index([[8, tool.title], [5, tool.keywords]])}));
const letterIndex = letterGroups.flatMap(({title, letters}) => letters.map(letter => ({item: letter, fields: index([[8, letter.title], [2, title + ' letter']])})));

// A topic, for people who type the name of one.
const topicIndex = topics.map(topic => ({item: topic, fields: index([[8, topic.title.en]])}));
const movingIndex = [{item: moving, fields: index([[8, moving.title]])}];

function find(entries, query, passagesOf = () => [[]]) {
  const hits = entries.map(entry => ({item: entry.item, ...passagesOf(entry).map(passage => score([...entry.fields, ...passage], query)).filter(Boolean).sort((a, b) => b.exact - a.exact || b.total - a.total)[0]})).filter(hit => hit.total);
  const exact = hits.filter(hit => hit.exact);
  return (exact.length ? hits.filter(hit => hit.close) : hits).sort((a, b) => b.exact - a.exact || b.total - a.total);
}

// The name of a term, with or without its abbreviation in brackets.
const named = ({nl}, query) => [nl, nl.replace(/\s*\(.*\)/, ''), /\((.*)\)/.exec(nl)?.[1] ?? ''].some(name => split(name).join(' ') === query);

/** `term` is the Dutch word someone typed in full. It answers the question by itself. */
export function search(text) {
  const typed = split(text);
  const query = telling(typed);
  if (!query.length) return {lists: [], topics: [], guides: [], tasks: [], terms: [], hacks: [], tools: [], letters: []};
  // What is inside a guide or task counts when no title, keyword or term fits.
  const look = entries => {
    const heads = find(entries, query);
    const inside = heads.some(hit => hit.exact) ? [] : find(entries, query, entry => entry.body).filter(hit => hit.exact);
    return inside.length ? inside : heads;
  };
  const found = look(guideIndex);
  const tasks = found.length ? find(taskIndex, query).filter(hit => hit.exact) : look(taskIndex);
  const words = find(termIndex, query).map(hit => hit.item);
  const term = words.find(item => named(item, typed.join(' ')) || named(item, query.join(' ')));
  return {
    term,
    // The list for moving here is not a topic, but people look for it by name.
    lists: typed.some(word => !filler.has(word)) ? find(movingIndex, query).filter(hit => hit.exact).map(({item: {title, hash}}) => ({title, hash})) : [],
    topics: find(topicIndex, query).filter(hit => hit.exact).map(hit => hit.item),
    guides: found.map(hit => hit.item),
    // A task that says the same as a guide above it is still the quicker answer.
    tasks: tasks.map(hit => hit.item).slice(0, 5),
    terms: words.filter(item => item !== term),
    tools: typed.some(word => !filler.has(word)) ? find(toolIndex, query).filter(hit => hit.exact).map(hit => hit.item) : [],
    letters: typed.some(word => !filler.has(word)) ? find(letterIndex, query).filter(hit => hit.close).map(hit => hit.item).slice(0, 4) : [],
    // Words that only hold a question together find no hack by themselves.
    hacks: typed.some(word => !filler.has(word)) ? find(hackIndex, query).filter(hit => hit.close).map(hit => hit.item).slice(0, 6) : [],
  };
}

// How many letters differ, counting two swapped letters as one.
function distance(a, b) {
  const rows = [Array.from({length: b.length + 1}, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    rows[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length];
}
const vocabulary = [...new Set([...topicIndex, ...guideIndex, ...taskIndex, ...termIndex, ...hackIndex, ...toolIndex, ...letterIndex].flatMap(entry => entry.fields.flatMap(field => field.words)).filter(word => word.length > 3))];

/** The query with its mistyped words replaced, if that finds something. */
export function correction(text) {
  const typed = telling(split(text));
  const fixed = typed.map(word => {
    if (word.length < 4 || vocabulary.includes(word) || alike[word]) return word;
    const reach = word.length < 8 ? 1 : 2;
    return vocabulary.map(other => [distance(word, other), other]).filter(([far]) => far <= reach).sort(([a], [b]) => a - b)[0]?.[1] ?? word;
  }).join(' ');
  if (fixed === typed.join(' ')) return;
  const found = search(fixed);
  return found.topics.length || found.guides.length || found.tasks.length || found.terms.length || found.hacks.length || found.tools.length || found.letters.length ? fixed : undefined;
}

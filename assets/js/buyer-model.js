import { buyingGuides, checklistGroups, vocabulary } from './buying-data.js';
import { terms } from './glossary.js';

const names = new Set(Object.values(vocabulary).map(term => term.nl));
export const buyingTerms = terms.filter(term => names.has(term.nl));
export const articles = new Map(buyingGuides.map(guide => [guide.ref, guide]));
export const article = number => articles.get('ART-' + String(number).padStart(3, '0'));

export const chapters = [
  ['Getting started', [1,3,6,34,5,17], 1],
  ['Setting a budget', [8,2,16,12,4,14,7,15], 1],
  ['Finding a home', [18,36,28,29,25,24,26,27,23], 2],
  ['Making an offer', [19,20,21], 4],
  ['Arranging finance', [22,9,10,32,33,11], 5],
  ['Getting the keys', [30,35], 7],
  ['After the purchase', [31,13], 8],
].map(([label, ids, group]) => ({label, guides: ids.map(article), group}));

export function relatedGuides(guide) {
  if (guide.related) return guide.related.map(article);
  const chapter = chapters.find(item => item.guides.includes(guide));
  const others = buyingGuides.filter(item => item.termIds.some(id => guide.termIds.includes(id)));
  return [...new Set([...chapter.guides, ...others])].filter(item => item !== guide).slice(0, 3);
}

// A choice points to reading material only. No eligibility or rate is inferred.
export const questions = [
  { id: 'stage', title: 'Where are you in the process?', options: chapters.map(({ label, guides }) => [label, guides[0]]) },
  { id: 'funding', title: 'How will you pay for the home?', options: [
    ['With a mortgage', article(8)], ['Without a mortgage', article(2)],
  ] },
  { id: 'property', title: 'What are you looking for?', options: [
    ['Existing house', article(18)], ['Existing apartment', article(24)], ['New build', article(23)],
  ] },
  { id: 'use', title: 'How will you use the property?', options: [
    ['Main home', article(13), 'How would living here change my tax return?'], ['Second home', article(14), 'Which costs would I pay on both homes?'], ['Rental', article(29), 'Can I let this property?'], ['For my child', article(14), 'What if I won’t live there myself?'],
  ] },
  { id: 'buyers', title: 'Who is buying?', options: [
    ['Just me', article(8), 'What can I afford on my income?'], ['Buying together', article(6), 'How will we record unequal contributions?'],
  ] },
  { id: 'history', title: 'Have you owned a home before?', options: [
    ['First home', article(1), 'Where should I start?'], ['I own one now', article(7), 'What if my current home sells after I get the keys?'], ['I owned one before', article(7), 'How could my previous sale affect interest relief?'],
  ] },
  { id: 'age', title: 'How old will you be at transfer?', options: [
    ['Under 18', article(17), 'What approvals should I ask the notary about?'], ['18–34', article(12), 'How does the intended use affect tax?'], ['35 or older', article(16), 'How much cash will I need on transfer day?'],
  ] },
  { id: 'international', title: 'What else should your guide cover?', options: [
    ['Residence permits', article(5)], ['Foreign income or documents', article(34)],
  ] },
];

export function plan(answers) {
  const picks = new Map();
  for (const { id, options } of questions) {
    const option = Number.isInteger(answers[id]) && options[answers[id]];
    if (!option) continue;
    if (id === 'age' && answers.age === 1 && answers.use === 0 && answers.property !== 2) {
      picks.set(article(4), ['Have I used the exemption before?']);
      continue;
    }
    if (id === 'history' && answers.history === 0 && answers.use === 0 && answers.funding !== 1) {
      picks.set(article(11), ['Is there a starter loan in my municipality?']);
      continue;
    }
    if (!picks.has(option[1])) picks.set(option[1], [option[2] ?? option[0]]);
  }
  const chapter = (Number.isInteger(answers.stage) && chapters[answers.stage]) || chapters[0];
  const first = checklistGroups[chapter.group - 1];
  return { picks, chapter, groups: [first, ...checklistGroups.filter(group => group !== first)] };
}

export const tools = [
  ['OVB', 'Property transfer tax', 'Property value, transfer date and ownership shares', 12],
  ['KOSTEN-KOPER', 'Purchase costs', 'Purchase price, notary and adviser fees', 16],
  ['AFFORDABILITY-EST', 'Mortgage affordability', 'Income, existing debts and savings', 8],
  ['MONTHLY-PAYMENT', 'Monthly payments', 'Loan amount, term and interest rate', 32],
  ['OWNERSHIP-COSTS', 'Cost of ownership', 'Insurance, service charges and maintenance', 16],
  ['BIJLEEN', 'Equity from a previous home', 'Sale proceeds, selling costs and outstanding mortgage', 7],
  ['BUY-VS-RENT', 'Buying or renting', 'Rent, purchase price and length of stay', 3],
  ['RENOVATION-BOUWDEPOT', 'Renovation budget', 'Estimates, savings and financing', 27],
  ['GIFT-FAMILY', 'Family contributions', 'Gift amount and family loan terms', 15],
].map(([id, name, inputs, number]) => ({id: 'CALC-' + id, name, inputs, guide: article(number)}));

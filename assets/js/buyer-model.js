import { buyingGuides, vocabulary } from './buying-data.js';
import { terms } from './glossary.js';
import { stages } from './buying-steps.js';

const names = new Set(Object.values(vocabulary).map(term => term.nl));
export const buyingTerms = terms.filter(term => names.has(term.nl));
export const articles = new Map(buyingGuides.map(guide => [guide.ref, guide]));
export const article = number => articles.get('ART-' + String(number).padStart(3, '0'));

export const chapters = [
  ['Prepare', [1,3,6,34,5,17]],
  ['Budget', [8,2,16,12,4,14,7,15]],
  ['Viewing', [18,36,28,29,25,24,26,27,23]],
  ['Offer', [19,20,21]],
  ['Mortgage', [22,9,10,32,33,11]],
  ['Transfer', [30,35]],
  ['Moving in', [31,13]],
].map(([label, ids]) => ({label, guides: ids.map(article)}));

export function relatedGuides(guide) {
  if (guide.related) return guide.related.map(article);
  const chapter = chapters.find(item => item.guides.includes(guide));
  const others = buyingGuides.filter(item => item.termIds.some(id => guide.termIds.includes(id)));
  return [...new Set([...chapter.guides, ...others])].filter(item => item !== guide).slice(0, 3);
}

// Answers pick tasks. No eligibility or rate is inferred.
export const questions = [
  { id: 'buyers', title: 'Are you buying alone or together?', options: ['Alone', 'Together'] },
  { id: 'international', title: 'Any international paperwork?', options: ['Residence permit', 'Foreign documents', 'Both', 'None'] },
  { id: 'property', title: 'What are you looking for?', options: ['House', 'Apartment', 'New build'] },
  { id: 'use', title: 'How will you use it?', options: ['Main home', 'Second home', 'Rental', 'For my child'] },
  { id: 'age', title: 'How old will you be at transfer?', options: ['Under 18', '18–34', '35 or older'],
    applies: answers => answers.use === 0 && answers.property !== 2 },
  { id: 'funding', title: 'How will you pay?', options: ['With a mortgage', 'No mortgage'] },
  { id: 'history', title: 'Have you owned a home?', options: ['First home', 'Own one now', 'Owned one before'] },
  { id: 'stage', title: 'Where are you now?', list: true, options: stages.map(stage => stage.label) },
];

// One short screen at a time. The last one lists tasks instead of questions.
export const screens = [
  { label: 'About you', questions: ['buyers', 'international'] },
  { label: 'The home', questions: ['property', 'use', 'age'] },
  { label: 'Your money', questions: ['funding', 'history'] },
  { label: 'Where you are', questions: ['stage'] },
  { label: 'What you’ve done', questions: [] },
];

// Saved answers may predate a change to the questions.
export function validAnswers(value) {
  return Object.fromEntries(questions.flatMap(({id, options}) =>
    Number.isInteger(value?.[id]) && options[value[id]] ? [[id, value[id]]] : []));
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

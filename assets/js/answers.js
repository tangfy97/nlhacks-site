import { likelyDate } from './dates.js';

// `say` is how an answer reads inside the sentence.
export const choice = (id, label, say = label[0].toLowerCase() + label.slice(1)) => ({id, label, say});

/** Keeps only answers that still exist. `chips` is the group with several answers. */
export function keepAnswers(given, {questions, otherDates, chips}) {
  if (!given || typeof given !== 'object') return {};
  const kept = questions.flatMap(({id, options, type}) =>
    (type === 'date' ? likelyDate(given[id]) : options.some(option => option.id === given[id])) ? [[id, given[id]]] : []);
  for (const id of Object.keys(otherDates)) if (likelyDate(given[id])) kept.push([id, given[id]]);
  const several = Array.isArray(given[chips.id]) ? chips.items.map(item => item.id).filter(id => given[chips.id].includes(id)) : [];
  return {...Object.fromEntries(kept), ...(several.length ? {[chips.id]: several} : {})};
}

// Fills in a letter from templates.js. Pure, so the static pages and the tests use it too.
const parts = value => value.split('-').map(Number);
const longDate = (value, lang) => { const [year, month, day] = parts(value); return new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric'}).format(new Date(year, month - 1, day)); };
const euro = (value, lang) => new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-IE', {style: 'currency', currency: 'EUR'}).format(value).replace(/\u00a0/g, ' ');
const list = (items, lang) => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + (lang === 'nl' ? ' en ' : ' and ') + items.at(-1);

/** An amount as people type it: 1250, 1.250, 1,250.00 or 1.250,00. */
export function amount(value) {
  const plain = value.replace(/[€\s]|euros?\b|\beur\b/gi, '').replace(/[.,](?:-|–|—)+$/, '');
  if (/^\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?$/.test(plain)) {
    const cents = /[.,](\d{1,2})$/.exec(plain)?.[1] ?? '0';
    return Number((/[.,]\d{1,2}$/.test(plain) ? plain.replace(/[.,]\d{1,2}$/, '') : plain).replace(/[.,]/g, '') + '.' + cents);
  }
  return /^\d+(?:[.,]\d{1,2})?$/.test(plain) ? Number(plain.replace(',', '.')) : NaN;
}

const names = [['januari', 'January'], ['februari', 'February'], ['maart', 'March'], ['mei', 'May'], ['juni', 'June'], ['juli', 'July'], ['augustus', 'August'], ['oktober', 'October'],
  ['april', 'April'], ['september', 'September'], ['november', 'November'], ['december', 'December'], ['en', 'and'], ['tot', 'until'], ['uur', ''],
  ['maandag', 'Monday'], ['dinsdag', 'Tuesday'], ['woensdag', 'Wednesday'], ['donderdag', 'Thursday'], ['vrijdag', 'Friday'], ['zaterdag', 'Saturday'], ['zondag', 'Sunday']];
/** Months, weekdays and the words between them, in the language of the letter. */
const moment = (value, lang) => names.reduce((line, [nl, en]) => {
  const [from, to] = lang === 'nl' ? [en, nl] : [nl, en];
  return from ? line.replace(new RegExp(`(?<![\\p{L}])${from}(?![\\p{L}])`, 'giu'), to) : line;
}, value).replace(/ +$/, '');

/** What a field says in the letter, or undefined while it is empty. */
export function say(field, value, lang) {
  if (field.type === 'pick') {
    const {chosen = [], own = ''} = value ?? {};
    return list([...field.options.filter(option => chosen.includes(option.nl)).map(option => option[lang]), own.trim()].filter(Boolean), lang) || undefined;
  }
  if (field.type === 'choice') return field.options.find(option => option.value === value)?.[lang].replace(/\.$/, '');
  if (!value?.trim?.()) return;
  if (field.type === 'date') return /^[12]\d{3}-\d\d-\d\d$/.test(value) ? longDate(value, lang) : undefined;
  if (field.type === 'money') { const sum = amount(value); return sum > 0 ? euro(sum, lang) : undefined; }
  if (field.type === 'when') return moment(value.trim(), lang);
  return value.trim();
}

/**
 * One line as pieces: plain text, what someone filled in, and blanks still to fill.
 * [{text}, {text, field}, {blank: label, field}]
 */
function pieces(line, template, values, lang) {
  const out = [];
  for (const part of line.split(/(\{\w+\})/)) {
    const id = /^\{(\w+)\}$/.exec(part)?.[1];
    if (!id) { if (part) out.push({text: part}); continue; }
    const field = template.fields.find(item => item.id === id);
    let text = say(field, values[id], lang);
    const opening = !out.length;
    // An answer starts with a small letter, unless it opens the sentence.
    if (text && field.type === 'choice' && !opening && !/^I\b/.test(text)) text = text[0].toLowerCase() + text.slice(1);
    if (text && opening) text = text[0].toUpperCase() + text.slice(1);
    out.push(text ? {text, field: id} : {blank: field.label, field: id});
  }
  return out;
}

const holds = (condition, template, values) => {
  const [, id, sign, wanted] = /^(\w+)([=!]?)(.*)$/.exec(condition);
  const value = say(template.fields.find(field => field.id === id), values[id], 'en');
  return sign === '=' ? values[id] === wanted : sign === '!' ? !value : Boolean(value);
};

/** {subject, body}, each a list of pieces. */
export function compose(template, values, lang) {
  const at = lang === 'nl' ? 0 : 1;
  return {
    subject: pieces(template.subject[at], template, values, lang),
    body: template.body.filter(line => line.length === 2 || holds(line[0], template, values)).map(line => pieces(line.at(at - 2), template, values, lang)),
  };
}

const opening = {nl: 'Geachte heer/mevrouw,', en: 'Dear Sir or Madam,'};
const closing = {nl: 'Met vriendelijke groet,', en: 'Kind regards,'};
const friendly = {nl: 'Beste buren,', en: 'Dear neighbours,'};
/** The first and last words of a letter. A note to a neighbour is less formal. */
export const frame = (template, lang) => ({hello: (template.plain ? friendly : opening)[lang], bye: closing[lang], about: lang === 'nl' ? 'Onderwerp' : 'Subject'});

const plain = items => items.map(item => item.text ?? `[${item.blank}]`).join('');
/** The letter as plain text, for copying and e-mail. */
export function asText(template, values, lang, {name = '', address = '', place = '', date} = {}) {
  const {subject, body} = compose(template, values, lang);
  const {hello, bye, about} = frame(template, lang);
  const top = template.plain ? [] : [[name, address].filter(Boolean).join('\n'), (template.address ?? []).join('\n'), [place, date && longDate(date, lang)].filter(Boolean).join(', '), `${about}: ${plain(subject)}`];
  return {subject: plain(subject), text: [...top, hello, ...body.map(plain), bye + '\n' + (name || (lang === 'nl' ? '[uw naam]' : '[your name]'))].filter(Boolean).join('\n\n')};
}
export const blanks = (template, values) => [...new Set(['nl'].flatMap(lang => { const {subject, body} = compose(template, values, lang); return [subject, ...body].flat().filter(item => item.blank).map(item => item.field); }))];

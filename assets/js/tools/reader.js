// Reads a Dutch letter: who sent it, what kind of letter it is, by when something
// has to happen, what it costs and which numbers it names. It only matches words
// and patterns, in the browser, and it says what it found, never what it guesses.
import { addDays, lastDay, validDate } from '../dates.js';
import { escapeHTML } from '../html.js';
import { limit } from '../official.js';
import { words } from './words.js';

const months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const short = {jan: 1, feb: 2, febr: 2, mrt: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, okt: 10, nov: 11, dec: 12};
const numbers = {een: 1, één: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, twaalf: 12, veertien: 14, dertig: 30};
const weekday = '(?:(?:maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)\\s+)?';
const datePattern = new RegExp(`(${weekday})(?<!\\d)(?:(\\d{1,2})\\s+(${[...months, ...Object.keys(short)].join('|')})\\b\\.?(?:\\s+(\\d{4}))?|(\\d{1,2})([-/.])(\\d{1,2})\\6(\\d{4}))(?!\\d)`, 'gi');
const two = value => String(value).padStart(2, '0');

// The sentence around a place in the text. A line break with white space ends one too.
function sentenceAt(text, start, end) {
  const before = text.slice(0, start);
  const from = Math.max(...[...before.matchAll(/[.!?:]\s|\n\s*\n|\n(?=[A-Z])/g)].map(match => match.index + 1), 0);
  const rest = text.slice(end);
  const stop = rest.search(/[.!?](\s|$)|\n\s*\n/);
  return {from, to: stop < 0 ? text.length : end + stop + 1};
}

// What the words nearest to a date ask for.
const acts = [
  ['object', 'Object', /bezwaar/gi], ['appeal', 'Appeal', /\bberoep\b/gi],
  ['pay', 'Pay', /betal(?:en|ing)|betaal(?!d|kenmerk)|overma(?:ken|akt)|maakt? .{0,40}\bover\b|voldoen|voldaan|bijschrij/gi],
  ['send', 'Send', /stuur|opsturen|toesturen|insturen|inleveren|lever .{0,40}\bin\b|aanleveren|terugsturen/gi],
  ['file', 'File your tax return', /aangifte (?:te )?do(?:en|et)|doe(?:t u)? .{0,30}aangifte|aangifte/gi],
  ['activate', 'Activate', /activeer|activeren|activeringscode/gi],
  ['cancel', 'Cancel', /opzeggen|zeg(?:t u)? .{0,40}\bop\b|annuleren|stopzetten|zet(?: u)? .{0,40}\bstop\b/gi],
  ['call', 'Call', /\bbel(?:t u)?\b|\bbellen\b/gi],
  ['come', 'Be there', /afspraak|verwachten (?:wij|we) u|verschijnen|zitting|oproep|uitnodig|spreekuur/gi],
  ['reply', 'Reply', /reageer|reageren|reactie|antwoord|neem .{0,30}contact|contact op|laat .{0,30}weten|meld/gi],
];
function actNear(sentence, at) {
  let best;
  for (const [id, label, pattern] of acts) for (const match of sentence.matchAll(pattern)) {
    const far = Math.abs(match.index + match[0].length / 2 - at);
    if (!best || far < best.far) best = {id, label, far};
  }
  return best && {id: best.id, label: best.label};
}
// “Wij reageren binnen 6 weken” is their time, not yours. So is “u krijgt binnen 2 weken bericht”.
const theirs = sentence => /\b(?:wij|we|u krijgt|krijgt u|u ontvangt|ontvangt u)\b/i.test(sentence) && !/\b(?:u moet|moet u|dient u|u dient|kunt u|u kunt|betaalt u|reageert u|stuurt u|verzoeken (?:wij|we) u|vragen (?:wij|we) u|als u)\b/i.test(sentence) && !/(?:^|[.\s])(?:betaal|reageer|stuur|maak|lever|meld|neem)\s/i.test(sentence);

function findDates(text, today) {
  const found = [];
  for (const match of text.matchAll(datePattern)) {
    const [all, , day, name, year, dayNumber, , monthNumber, fullYear] = match;
    const month = name ? (months.indexOf(name.toLowerCase()) + 1 || short[name.toLowerCase()]) : Number(monthNumber);
    const start = match.index, end = start + all.length;
    const on = [month, name ? day : dayNumber].map(two).join('-');
    let value = `${year ?? fullYear ?? today.slice(0, 4)}-${on}`;
    if (!validDate(value)) continue;
    // Without a year it is the next one, unless it has only just gone by.
    if (name && !year && value < addDays(today, -60)) value = `${Number(today.slice(0, 4)) + 1}-${on}`;
    found.push({value, start, end, exact: Boolean(year ?? fullYear)});
  }
  return found;
}

const before = (text, at, length = 45) => text.slice(Math.max(0, at - length), at).replace(/\s+/g, ' ').toLowerCase();
function roleOf(text, {start, end}, sentence) {
  const lead = before(text, start);
  if (/(?:geboren(?: op)?|geboortedatum|geb\.?)[\s:]*$/.test(lead)) return 'private';
  if (/(?:dagtekening|datum(?: van (?:deze|de) brief)?|verzenddatum|verzonden(?: op)?)[\s:]*$/.test(lead)) return 'letter';
  if (/geldig tot(?: en met)?\s*$/.test(lead)) return 'valid';
  if (/(?:uiterlijk(?: op)?|tot en met|t\/m|niet later dan|uiterste \w+datum[\s:]*(?:is )?|vervaldatum[\s:]*(?:is )?)\s*$/.test(lead)) return 'last';
  if (/vóór\s*$|v[oó]{2}r(?: of op)?\s*$/.test(lead)) {
    if (/vóór\s*$/.test(lead)) return 'before';
    return /afspraak|uitnodiging|oproep|reservering|zitting/i.test(sentence) ? 'on' : 'before';
  }
  if (/(?:met ingang van|ingangsdatum[\s:]*(?:is )?|ingaande(?: op)?|vanaf|\bper)\s*$/.test(lead)) return 'from';
  if (/\btot\s*$/.test(lead) && !/\bvan\b[^.]*$/.test(lead)) return 'before';
  // “Utrecht, 12 december 2026” on a line of its own.
  const line = text.slice(text.lastIndexOf('\n', start) + 1, (text + '\n').indexOf('\n', end)).trim();
  if (line.length < 48 && /^(?:[\p{Lu}][\p{L}' -]+,\s*)?\S+\s+\S+\s+\d{4}$/u.test(line) && start < text.length / 2) return 'letter';
  return 'on';
}

const periodPattern = new RegExp(`binnen\\s+(?:de\\s+)?(\\d{1,3}|${Object.keys(numbers).join('|')})\\s+(werkdag(?:en)?|dag(?:en)?|uur|we(?:ek|ken)|maand(?:en)?|ja(?:ar|ren))(?![\\p{L}])`, 'giu');
const unitOf = word => /^werkdag/.test(word) ? 'working day' : word === 'uur' ? 'hour' : /^dag/.test(word) ? 'day' : /^we/.test(word) ? 'week' : /^maand/.test(word) ? 'month' : 'year';
const fromLetter = /^[^.]{0,40}?\bna\s+(?:de\s+)?(?:dagtekening|datum|verzend|bekendmaking|ontvangst|vandaag|deze brief|dit besluit)/i;

const exact = said => !/working|hour/.test(said);

function findPeriods(text, letterDate, dates) {
  return [...text.matchAll(periodPattern)].map(match => {
    const start = match.index, end = start + match[0].length;
    const amount = Number(match[1]) || numbers[match[1].toLowerCase()];
    const unit = unitOf(match[2].toLowerCase());
    const {from, to} = sentenceAt(text, start, end);
    const sentence = text.slice(from, to);
    const rest = text.slice(end, to);
    const said = `${amount} ${unit}${amount === 1 ? '' : 's'}`;
    // After something else, such as a repair, nobody but the reader knows the first day.
    // “binnen 14 dagen na 10 december” says the first day itself.
    const named = /^\s*na\s+$/i.test(text.slice(end, dates.find(date => date.start > end)?.start ?? end)) ? dates.find(date => date.start > end).value : undefined;
    const first = named ?? letterDate;
    const other = !named && /^\s*na\s/i.test(rest) && !fromLetter.test(rest);
    const own = !theirs(sentence);
    const date = own && !other && exact(said) && first ? lastDay(first, said) : undefined;
    return {start, end, said, date, own, other, ...actNear(sentence, start - from)};
  });
}

// “Dan krijgt u een boete van € 75” is no money for you.
const cost = /\bboetes?\b|\been (?:factuur|rekening|nota|aanslag|naheffingsaanslag|aanmaning)\b/i;
const money = /€\s?(-?\d{1,3}(?:[. ]\d{3})+(?:,\d{2})?|-?\d+(?:,(?:\d{2}|-{1,2}))?)|(\d+(?:\.\d{3})*,\d{2})\s?(?:euro|eur)\b/gi;
function findAmounts(text) {
  const found = [];
  for (const match of text.matchAll(money)) {
    const start = match.index, end = start + match[0].length;
    const value = Number((match[1] ?? match[2]).replace(/[. ]/g, '').replace(/,-+$/, '').replace(',', '.'));
    const {from, to} = sentenceAt(text, start, end);
    const sentence = text.slice(from, to);
    const line = text.slice(text.lastIndexOf('\n', start) + 1, start);
    const near = /[\p{L}]/u.test(line) ? line : sentence;
    const get = (!cost.test(sentence) || /\bterug\b/i.test(sentence)) && /ontvangt u|u ontvangt|krijgt u|u krijgt|terugkrijg|krijgt .{0,40}terug|uitbetal|tegoed|te goed|maken (?:wij|we) .{0,60}over|storten/i.test(sentence) && !/betaalt u|u betaalt|te betalen|moet u .{0,40}betalen/i.test(sentence);
    const pay = /te betalen|openstaand|staat .{0,30}open|verschuldigd|betaal|betalen|voldoen|overmaken|over te maken/i.test(near + ' ' + sentence);
    const total = /totaal|totale|te betalen|openstaand bedrag|in totaal/i.test(near);
    found.push({start, end, value, role: get ? 'get' : total ? 'total' : pay ? 'pay' : 'other'});
  }
  return found;
}

const referenceNames = {
  betalingskenmerk: 'Payment reference', 'uw kenmerk': 'Your reference', 'ons kenmerk': 'Their reference', kenmerk: 'Reference', referentie: 'Reference', referentienummer: 'Reference',
  zaaknummer: 'Case number', dossiernummer: 'File number', klantnummer: 'Customer number', debiteurnummer: 'Customer number', relatienummer: 'Customer number', factuurnummer: 'Invoice number',
  'cjib-nummer': 'Fine number', beschikkingsnummer: 'Decision number', aanslagnummer: 'Tax bill number', polisnummer: 'Policy number', contractnummer: 'Contract number', 'v-nummer': 'Immigration number',
};
const referencePattern = new RegExp(`(?<![\\p{L}-])(${Object.keys(referenceNames).sort((a, b) => b.length - a.length).join('|')})[ \\t]*(?:is|:|\\.)?[ \\t]*((?:[A-Z]{1,6}[./-]?)?\\d[\\dA-Z./-]*(?:[ ][\\dA-Z./-]*\\d[\\dA-Z./-]*)*)`, 'giu');
const ibanPattern = /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?\b/g;

/** The check every account number carries. A mistyped or made-up one fails it. */
export function validIban(value) {
  const plain = value.replace(/\s/g, '');
  if (plain.startsWith('NL') && plain.length !== 18) return false;
  let rest = 0;
  for (const character of plain.slice(4) + plain.slice(0, 4)) for (const digit of String(parseInt(character, 36))) rest = (rest * 10 + Number(digit)) % 97;
  return rest === 1;
}
function findNumbers(text) {
  const found = [...text.matchAll(referencePattern)].map(match => ({label: referenceNames[match[1].toLowerCase()], value: match[2].replace(/[.\s-]+$/, ''), start: match.index}))
    .filter(item => item.value.length > 3);
  for (const match of text.matchAll(ibanPattern)) found.push({label: 'Account number', value: match[0], start: match.index, iban: true, valid: validIban(match[0]), dutch: match[0].startsWith('NL')});
  return found.filter((item, index) => found.findIndex(other => other.value === item.value) === index);
}

// [id in letters.js, pattern, how sure]. A name says more than a word such as “gemeente”.
const senders = [
  ['toeslagen', /Dienst Toeslagen|Belastingdienst\/Toeslagen/, 4], ['belastingdienst', /Belastingdienst/, 3], ['cak', /\bCAK\b/, 3], ['cjib', /\bCJIB\b|Centraal Justitieel Incassobureau/, 4],
  ['duo', /\bDUO\b|Dienst Uitvoering Onderwijs/, 3], ['ind', /\bIND\b|Immigratie- en Naturalisatiedienst/, 3], ['rdw', /\bRDW\b/, 3], ['svb', /\bSVB\b|Sociale Verzekeringsbank/, 3], ['uwv', /\bUWV\b/, 3],
  ['waterschap', /waterschap(?!sbelasting)|hoogheemraadschap/i, 3], ['deurwaarder', /deurwaarder/i, 3], ['digid', /activeringscode[^.]{0,60}DigiD|DigiD[^.]{0,60}activeringscode/i, 4],
  ['incassobureau', /incassobureau|incasso (?:b\.?v|nederland|diensten)/i, 2], ['zorgverzekeraar', /zorgverzekeraar|zorgverzekeringen|uw zorgverzekering/i, 2],
  ['energieleverancier', /energieleverancier|energiebedrijf|stroom en gas|elektriciteit en gas/i, 2], ['verhuurder', /uw verhuurder|als verhuurder|woningcorporatie|woningstichting|uw huurwoning/i, 2],
  ['werkgever', /uw werkgever|als werkgever|uw arbeidsovereenkomst/i, 2], ['gemeente', /\bgemeente\b/i, 1],
];
const findSender = text => senders.map(([id, pattern, sure]) => ({id, sure, at: text.search(pattern)})).filter(item => item.at >= 0).sort((a, b) => b.sure - a.sure || a.at - b.at)[0]?.id;

/**
 * Kinds of letters, the most serious first. `write` names a letter in templates.js
 * that answers it, `guide` the guide that explains it, `keys` official pages. `when`
 * looks at the whole letter: see signs().
 */
export const kinds = [
  {id: 'summons', find: /dagvaarding|gedagvaard/i, title: 'A summons to court', say: 'Someone is taking you to court. Look for the day of the hearing and get free legal advice today.', serious: true, guide: 'legal-help', keys: ['bailiffWords', 'lawHelp']},
  {id: 'order', find: /dwangbevel|in naam van de koning/i, title: 'An order to pay that a bailiff can carry out', say: 'With this paper a bailiff can take your money or your things. Get free help today, even if you think it is a mistake.', serious: true, guide: 'debts', keys: ['bailiffWords', 'debtHelp']},
  {id: 'seizure', find: /beslaglegging|loonbeslag|beslag (?:gelegd|op uw)/i, title: 'Seizure of your money or things', say: 'A bailiff has claimed something of yours. Get free help today.', serious: true, guide: 'debts', keys: ['bailiffWords', 'debtHelp']},
  {id: 'scam', when: ({link, size}) => link && size < 60, find: /betaal|betalen|\bklik/i, title: 'Maybe a scam: it wants you to pay by link', say: 'A message with a link to pay is often a scam. Do not use the link. Type in the address of the organisation yourself.', serious: true, guide: 'scams', keys: ['fakeMail']},
  {id: 'parking', find: /naheffingsaanslag/i, title: 'An extra tax bill, often for parking', say: 'Pay it, or object before the last day if you did pay for parking.', guide: 'fines', write: ['object-decision'], keys: ['objectHow']},
  {id: 'fine', when: ({traffic}) => traffic, find: /\bboete\b|verkeersovertreding/i, title: 'A traffic fine', say: 'Pay or appeal before the date in the letter.', guide: 'fines', write: ['fine-appeal'], keys: ['fineAppeal']},
  {id: 'other-fine', when: ({traffic}) => !traffic, find: /\bboete\b/i, title: 'A fine', say: 'Check who it is from. The letter has to say how to object, and by when.', guide: undefined, keys: []},
  {id: 'last', find: /aanmaning|sommatie/i, title: 'A last reminder to pay', say: 'You are late with a payment. Pay it, or write back at once if you do not agree or cannot pay it all.', serious: true, guide: 'debts', write: ['payment-plan', 'dispute-bill'], keys: ['collectionCosts']},
  {id: 'reminder', find: /betalingsherinnering|herinnering/i, title: 'A reminder', say: 'They have not had a payment or an answer yet. If you did pay, send them the proof.', guide: 'debts', write: ['payment-plan', 'dispute-bill'], keys: ['debtBill']},
  {id: 'contract-end', find: /(?:arbeidsovereenkomst|contract)[^.]{0,60}(?:niet (?:wordt )?verleng|eindigt|loopt[^.]{0,20}af)|niet verlengen[^.]{0,60}(?:arbeidsovereenkomst|contract)/i, title: 'The end of your contract', say: 'Check the last day, and whether you are owed a payment.', guide: 'losing-your-job', keys: ['endNotice', 'transitionSize']},
  {id: 'rent', find: /huurverhoging|verhoging van (?:de|uw) huur/i, title: 'A rent increase', say: 'Compare it with the highest increase allowed this year. You can object to your landlord.', guide: 'rental-contract', write: ['rent-objection'], keys: ['rentIncrease']},
  {id: 'changed', find: /wijziging[^.]{0,40}(?:voorwaarden|abonnement|tarie)|(?:voorwaarden|tarieven)[^.]{0,40}(?:wijzig|verander)/i, title: 'A change to your contract', say: 'For phone and internet you may usually leave free of charge when a change is not in your favour.', guide: 'phone', write: ['cancel-changed'], keys: ['termsChange']},
  {id: 'refund', find: /te veel[^.]{0,40}betaald|krijgt[^.]{0,40}terug|teruggaaf/i, title: 'Money back for you', say: 'Check that they have the right account number. Nobody needs your PIN or a code to pay you.', guide: undefined, keys: []},
  {id: 'invitation', find: /uitnodiging|nodigen (?:wij|we) u uit|uw afspraak|oproep (?:voor|om)|afspraak (?:voor|op|bij)/i, title: 'An invitation or appointment', say: 'Check the day and what to bring. Call if you cannot come.', guide: undefined, keys: []},
  {id: 'information', find: /aanvullende (?:gegevens|informatie)|(?:ontbreken|missen)[^.]{0,40}(?:gegevens|documenten)|stuur ons[^.]{0,60}(?:kopie|gegevens|documenten)/i, title: 'A request for information', say: 'Send what they ask before the date, and keep a copy of everything.', guide: undefined, keys: []},
  {id: 'code', find: /activeringscode/i, title: 'A code to activate something', say: 'Use the code yourself before it runs out. Never give it to anyone who calls or writes.', guide: 'digid', keys: ['digidCode']},
  {id: 'decision', find: /\b(?:besluit|besloten|beschikking)\b|toegekend|afgewezen/i, title: 'A decision', say: `Read whether it is a yes or a no. Against a decision by the government you can usually object within ${limit.objection}.`, guide: 'legal-help', write: ['object-decision'], keys: ['objectHow']},
  {id: 'tax', find: /\baanslag(?:biljet)?\b/i, title: 'A tax bill', say: 'Check whether the details are right, then pay by the date.', guide: 'local-taxes', write: ['waive-taxes', 'object-decision'], keys: ['municipalTax']},
  {id: 'year', find: /jaarafrekening|eindafrekening|jaarnota/i, title: 'A yearly or final bill', say: 'Compare the meter readings with your own before you pay.', guide: 'utilities', write: ['energy-advance'], keys: ['energyAdvance']},
  {id: 'premium', when: ({health}) => health, find: /(?:nieuwe|wijzig|verander|verhog|stijg)[^.]{0,60}premie|premie[^.]{0,60}(?:wijzig|verander|omhoog|stijg)|nieuwe polis/i, title: 'A new price for your health insurance', say: `Compare it with others. If you want to leave, cancel by ${limit.switchBy}.`, guide: 'health-insurance', keys: ['switchInsurer']},
  {id: 'bill', find: /\bfactuur\b|\brekening\b|\bnota\b/i, title: 'A bill', say: 'Check that you know the company and that the amount is right.', guide: 'payments', write: ['dispute-bill'], keys: []},
];
// “Anders volgt een dwangbevel” is a warning, not an order.
const warning = /\b(?:anders|als u niet|doet u (?:dit|dat) niet|niet,? dan|indien u niet|als (?:wij|we) (?:geen|niets)|volgt|kan|kunnen|mogelijk|zullen|zal|dreig|voorkom)/i;
// What a whole letter tells about the kind it can be.
const signs = text => ({
  link: /https?:\/\/|\bwww\.|\b[a-z0-9-]{3,}\.(?:nl|com|info|net|org|eu|me|co|app|link|site|online|top|xyz|ly)\b|\bop (?:de|deze) link\b/i.test(text), size: text.match(/\p{L}+/gu)?.length ?? 0,
  traffic: /verkeer|snelheid|kenteken|voertuig|gereden|\bkm\b|rood licht|parkeer/i.test(text), health: /zorgverzeker|basisverzekering|eigen risico/i.test(text),
});
function findKind(text) {
  const sign = signs(text);
  if (kinds.find(({id}) => id === 'scam').when(sign) && kinds.find(({id}) => id === 'scam').find.test(text)) return kinds.find(({id}) => id === 'scam');
  const scored = kinds.filter(({id, when}) => id !== 'scam' && (!when || when(sign))).map((kind, order) => {
    let score = 0;
    for (const match of text.matchAll(new RegExp(kind.find.source, 'gi'))) {
      const start = text.lastIndexOf('\n', match.index) + 1;
      const line = text.slice(start, (text + '\n').indexOf('\n', match.index)).trim();
      const {from, to} = sentenceAt(text, match.index, match.index + match[0].length);
      const title = line.length < 70 && !/[.!?]$/.test(line);
      score = Math.max(score, title ? 3 : warning.test(text.slice(from, to)) ? 0 : 2);
    }
    return {kind, score, order};
  }).filter(item => item.score).sort((a, b) => b.score - a.score || a.order - b.order);
  return scored[0]?.kind;
}

const escapeWord = word => word.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&').replace(/ /g, '\\s+');
const byForm = new Map(words.flatMap((word, index) => word.forms.map(form => [form.toLowerCase(), index])));
const wordPattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...byForm.keys()].sort((a, b) => b.length - a.length).map(escapeWord).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
const findWords = text => [...text.matchAll(wordPattern)].map(match => ({start: match.index, end: match.index + match[0].length, word: byForm.get(match[0].toLowerCase().replace(/\s+/g, ' '))}));

// The little words that fill every Dutch letter, and hardly any other.
const little = /(?<![\p{L}])(?:de|het|een|van|u|uw|niet|voor|met|dat|zijn|wij|deze|bij|naar|ook|wordt|heeft|geen|moet)(?![\p{L}])/giu;
// A text message leaves the little words out. The words of letters then tell.
// One little word again and again, such as “de”, can just as well be Spanish.
function inDutch(text, all, words) {
  const some = (text.match(little) ?? []).map(word => word.toLowerCase());
  const share = some.length / all.length;
  return share > .12 && (new Set(some).size > 1 || words.length > 1) || share > .04 && share + words.length / all.length > .2;
}

/** `dated` is the date on the letter when the visitor fills it in. */
export function read(text, {today, dated} = {}) {
  const all = text.match(/\p{L}+/gu) ?? [];
  const dates = findDates(text, today).map(date => {
    const {from, to} = sentenceAt(text, date.start, date.end);
    const sentence = text.slice(from, to);
    return {...date, role: roleOf(text, date, sentence), act: actNear(sentence, date.start - from)};
  });
  const onLetter = dates.find(date => date.role === 'letter' && date.value <= addDays(today, 7))?.value;
  const letterDate = dated || onLetter;
  const periods = findPeriods(text, letterDate, dates);
  const known = findWords(text);
  const label = act => act?.label ?? 'Last day';
  const deadlines = [
    ...dates.filter(date => date.role === 'before' || date.role === 'last').map(({value, role, start, end, act}) => ({date: role === 'before' ? addDays(value, -1) : value, act: act?.id, label: label(act), start, end})),
    ...periods.filter(period => period.own).map(({date, said, label: name, id, start, end, other}) => ({date, said, act: id, label: name ?? 'Last day', start, end, other})),
  ];
  const seen = new Set();
  const unique = deadlines.filter(({date, said, label: name}) => { const key = (date ?? said) + name; return !seen.has(key) && seen.add(key); })
    .sort((a, b) => (a.date ?? '9') < (b.date ?? '9') ? -1 : 1);
  const days = dates.filter(({role, value}) => (role === 'on' || role === 'from' || role === 'valid') && value >= (letterDate ?? today))
    .map(({value, role, act, start, end}) => ({date: value, label: role === 'from' ? 'Starts' : role === 'valid' ? 'Valid until' : act?.id === 'come' ? 'Be there' : 'Also named', time: /^[^.]{0,20}?\bom\s+(\d{1,2}[.:]\d{2})/.exec(text.slice(end, end + 40))?.[1].replace('.', ':'), start, end}))
    .filter(({date, label: name}) => { const key = date + name; return !seen.has(key) && seen.add(key); });
  const amounts = findAmounts(text);
  const main = amounts.find(amount => amount.role === 'get') ?? amounts.filter(amount => amount.role === 'total').at(-1) ?? amounts.find(amount => amount.role === 'pay');
  const first = findKind(text);
  // A tax bill or a yearly bill with money for you is a refund.
  const kind = main?.role === 'get' && ['tax', 'year', 'bill'].includes(first?.id) ? kinds.find(({id}) => id === 'refund') : first;
  // Nothing in a scam is a day or an amount to keep.
  const scam = kind?.id === 'scam';
  const calm = /hoeft (?:u )?(?:verder )?niets te doen/i.exec(text);
  const promise = calm && sentenceAt(text, calm.index, calm.index + calm[0].length);
  return {
    dutch: inDutch(text, all, known),
    enough: all.length >= 8,
    sender: findSender(text), kind, letterDate, onLetter,
    deadlines: scam ? [] : unique, days: scam ? [] : days, replies: periods.filter(period => !period.own).map(({said, start, end}) => ({said, start, end})),
    amount: scam ? undefined : main, otherAmounts: amounts.filter(amount => amount !== main && amount.value !== main?.value),
    numbers: scam ? [] : findNumbers(text), words: known,
    // “U hoeft niets te doen als u wilt blijven” leaves something to choose.
    nothing: Boolean(calm) && !/\b(?:als|indien|wanneer|tenzij|wilt u|bent u)\b/i.test(text.slice(promise.from, promise.to)),
  };
}

/** The letter again, with the places the answer comes from marked and the known words as buttons. */
export function annotate(text, found) {
  const marks = [...found.deadlines, ...found.days, ...found.replies, found.amount].filter(Boolean).map(({start, end}) => ({start, end, mark: true}));
  const free = found.words.filter(word => !marks.some(mark => word.start < mark.end && word.end > mark.start));
  let at = 0, html = '';
  for (const {start, end, word, mark} of [...marks, ...free].sort((a, b) => a.start - b.start)) {
    if (start < at) continue;
    const inside = escapeHTML(text.slice(start, end));
    html += escapeHTML(text.slice(at, start)) + (mark ? `<mark id="found-${start}">${inside}</mark>` : `<button class="word" type="button" data-word="${word}">${inside}</button>`);
    at = end;
  }
  return html + escapeHTML(text.slice(at));
}

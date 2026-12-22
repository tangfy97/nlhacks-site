// The days that matter in the Netherlands, from now until the end of 2027. Every
// date is stated by the official page under `key`, or follows from a rule on that
// page: “the first Monday of the month”, “the last Sunday of October”. Those are
// worked out in code, so that nobody has to count.
//
// Every 1 December: add the next year, from the same pages.
import { addDays } from '../dates.js';

export const firstDay = '2026-12-01';
export const finalDay = '2027-12-31';

const weekday = date => { const [year, month, day] = date.split('-').map(Number); return new Date(year, month - 1, day).getDay(); };
const iso = (year, month, day) => [year, month, day].map(part => String(part).padStart(2, '0')).join('-');
/** The nth (or, with -1, the last) weekday of a month. Sunday is 0. */
export function nth(year, month, day, count) {
  if (count < 0) { let date = iso(year, month, new Date(year, month, 0).getDate()); while (weekday(date) !== day) date = addDays(date, -1); return date; }
  let date = iso(year, month, 1);
  while (weekday(date) !== day) date = addDays(date, 1);
  return addDays(date, (count - 1) * 7);
}

/** What someone can choose to see. School holidays differ by region. */
export const kinds = [
  {id: 'all', say: 'everything'},
  {id: 'holiday', say: 'public holidays'},
  {id: 'deadline', say: 'deadlines'},
  {id: 'money', say: 'days money arrives'},
  {id: 'north', say: 'school holidays in the North'},
  {id: 'central', say: 'school holidays in the Centre'},
  {id: 'south', say: 'school holidays in the South'},
  {id: 'know', say: 'days to know about'},
];

const holiday = (date, title, dutch, extra = {}) => ({date, title, dutch, kind: 'holiday', key: 'holidays', ...extra});
const holidays = [
  holiday('2026-12-25', 'Christmas Day', 'Eerste Kerstdag'), holiday('2026-12-26', 'Second day of Christmas', 'Tweede Kerstdag'),
  holiday('2027-01-01', 'New Year’s Day', 'Nieuwjaarsdag'),
  holiday('2027-03-26', 'Good Friday', 'Goede Vrijdag', {note: 'Your contract says whether you have this day off.'}),
  holiday('2027-03-28', 'Easter Sunday', 'Eerste Paasdag'), holiday('2027-03-29', 'Easter Monday', 'Tweede Paasdag'),
  holiday('2027-04-27', 'King’s Day', 'Koningsdag'),
  holiday('2027-05-05', 'Liberation Day', 'Bevrijdingsdag', {note: 'Your contract says whether you have this day off.'}),
  holiday('2027-05-06', 'Ascension Day', 'Hemelvaartsdag'),
  holiday('2027-05-16', 'Whit Sunday', 'Eerste Pinksterdag'), holiday('2027-05-17', 'Whit Monday', 'Tweede Pinksterdag'),
  holiday('2027-12-25', 'Christmas Day', 'Eerste Kerstdag'), holiday('2027-12-26', 'Second day of Christmas', 'Tweede Kerstdag'),
];

const school = (title, dutch, key, north, central, south, note) => {
  const same = new Map();
  for (const [region, [date, end]] of Object.entries({north, central, south})) {
    const id = date + end;
    if (same.has(id)) same.get(id).regions.push(region); else same.set(id, {date, end, title, dutch, kind: 'school', key, note, regions: [region]});
  }
  return [...same.values()];
};
const advice = 'Schools may choose other dates for this one.';
const schools = [
  ...school('Christmas school holiday', 'Kerstvakantie', 'schoolYear', ...Array(3).fill(['2026-12-19', '2027-01-03'])),
  ...school('Spring school holiday', 'Voorjaarsvakantie', 'schoolYear', ['2027-02-20', '2027-02-28'], ['2027-02-20', '2027-02-28'], ['2027-02-13', '2027-02-21'], advice),
  ...school('May school holiday', 'Meivakantie', 'schoolYear', ...Array(3).fill(['2027-04-24', '2027-05-02'])),
  ...school('Summer school holiday', 'Zomervakantie', 'schoolYear', ['2027-07-10', '2027-08-22'], ['2027-07-17', '2027-08-29'], ['2027-07-24', '2027-09-05']),
  ...school('Autumn school holiday', 'Herfstvakantie', 'schoolNext', ['2027-10-16', '2027-10-24'], ['2027-10-16', '2027-10-24'], ['2027-10-23', '2027-10-31'], advice),
  ...school('Christmas school holiday', 'Kerstvakantie', 'schoolNext', ...Array(3).fill(['2027-12-25', '2028-01-09'])),
];

const allowances = ['2026-12-21', '2027-01-20', '2027-02-22', '2027-03-22', '2027-04-20', '2027-05-20', '2027-06-21', '2027-07-20', '2027-08-20', '2027-09-20', '2027-10-20', '2027-11-22', '2027-12-20']
  .map(date => ({date, title: 'Allowances are paid', dutch: 'Toeslagen', kind: 'money', key: 'allowanceDays', guide: 'allowances', note: 'For the month that comes next.'}));
const refunds = ['2027-01-15', '2027-02-15', '2027-03-15', '2027-04-15', '2027-05-17', '2027-06-15', '2027-07-15', '2027-08-16', '2027-09-15', '2027-10-15', '2027-11-15', '2027-12-15']
  .map(date => ({date, title: 'Monthly tax refund is paid', dutch: 'Voorlopige aanslag', kind: 'money', key: 'provisionalDays', guide: 'tax-return', hack: 'monthly-refund', note: 'If you asked for one.'}));

// `wide` marks a last day that counts for nearly everyone. It wins from another on the same day.
const deadline = (date, title, note, key, rest = {}) => ({date, title, note, key, kind: 'deadline', ...rest});
const deadlines = [
  deadline('2026-12-31', 'Last day to leave your health insurer', 'After that you are with the same one for another year.', 'switchInsurer', {wide: true, dutch: 'Zorgverzekering opzeggen', guide: 'health-insurance', hack: 'switch-insurer'}),
  deadline('2026-12-31', 'Last day to claim tax back for 2021', 'You can file a return up to five years later.', 'taxBack', {guide: 'tax-return', hack: 'tax-back'}),
  deadline('2027-01-31', 'Last day to choose a new health insurer', 'Only if you cancelled the old one in time. It then counts from 1 January.', 'switchInsurer', {guide: 'health-insurance', hack: 'switch-insurer'}),
  deadline('2027-03-01', 'The tax return opens', 'From today you can also ask for more time.', 'taxOnline', {dutch: 'Aangifte inkomstenbelasting', guide: 'tax-return'}),
  deadline('2027-04-30', 'Last day to ask for more time for your tax return', 'Your letter says when the return itself has to be in.', 'taxOnline', {dutch: 'Aangifte inkomstenbelasting', guide: 'tax-return'}),
  deadline('2027-06-30', 'Last day to use the legal holiday days of 2026', 'They expire on 1 July, unless your employer allows longer.', 'holidayDays', {dutch: 'Vakantiedagen', guide: 'pay', hack: 'holiday-days'}),
  deadline('2027-07-13', 'Last day to file if you owe tax and got no letter', 'If they have to ask you for it later, you can get a fine.', 'mustFile', {guide: 'tax-return'}),
  deadline('2027-11-01', 'Your health insurer sends the new policy', 'Compare it with others before you stay.', 'switchInsurer', {end: '2027-11-30', guide: 'health-insurance', hack: 'switch-insurer'}),
  deadline('2027-12-31', 'Last day to leave your health insurer', 'After that you are with the same one for another year.', 'switchInsurer', {wide: true, dutch: 'Zorgverzekering opzeggen', guide: 'health-insurance', hack: 'switch-insurer'}),
  deadline('2027-12-31', 'Last day to claim tax back for 2022', 'You can file a return up to five years later.', 'taxBack', {guide: 'tax-return', hack: 'tax-back'}),
];

const know = (date, title, note, key, rest = {}) => ({date, title, note, key, kind: 'know', ...rest});
const sirens = Array.from({length: 13}, (_, i) => i ? nth(2027, i, 1, 1) : '2026-12-07')
  .map(date => know(date, 'The sirens sound at 12.00', 'It is a test. You do not have to do anything.', 'sirenTest', {dutch: 'Sirenetest', guide: 'emergency'}));
const others = [
  know('2027-02-01', 'Be registered today to vote in March', 'You need to stand at an address here on this day.', 'whoVotes', {guide: 'voting'}),
  know('2027-03-03', 'Your voting pass is here by now', 'No pass? Ask your municipality for a new one.', 'whoVotes', {dutch: 'Stempas', guide: 'voting'}),
  know('2027-03-17', 'Elections for the provinces and water authorities', 'For the water authority you do not need Dutch nationality.', 'voteDays', {dutch: 'Verkiezingen', guide: 'voting', hack: 'vote-water'}),
  know(nth(2027, 3, 0, -1), 'The clock goes forward', 'One hour, at 2.00 in the night.', 'clocks', {dutch: 'Zomertijd'}),
  know('2027-05-04', 'Remembrance Day', 'Two minutes of silence from 20.00. Shops close at 19.00, unless the municipality lets them stay open.', 'remembrance', {dutch: 'Dodenherdenking'}),
  know('2027-06-07', 'A test message comes to every phone', 'Around 12.00. You do not have to do anything.', 'alertTest', {dutch: 'NL-Alert', guide: 'emergency'}),
  know(nth(2027, 9, 2, 3), 'Budget Day', 'The government says what changes next year.', 'budgetDay', {dutch: 'Prinsjesdag'}),
  know(nth(2027, 10, 0, -1), 'The clock goes back', 'One hour, in the night. You sleep longer.', 'clocks', {dutch: 'Wintertijd'}),
  ...['2026-12-31', '2027-12-31'].map(date => know(date, 'Only small fireworks are allowed', 'Sparklers are fine. You may not light, buy or even own rockets and firecrackers.', 'fireworks', {dutch: 'Oud en nieuw'})),
];

export const events = [...holidays, ...schools, ...allowances, ...refunds, ...deadlines, ...sirens, ...others]
  .map(event => ({end: event.date, ...event, id: [event.kind, event.key, event.date, ...(event.regions ?? [])].join('-').toLowerCase() + (event.title.includes('tax back') ? '-tax' : '')}))
  .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.title.localeCompare(b.title));

const regions = ['north', 'central', 'south'];
/** The events of one kind that have not ended before a day. */
export function eventsFrom(day, kind = 'all') {
  return events.filter(event => event.end >= day && (kind === 'all' || event.kind === kind || (regions.includes(kind) && event.regions?.includes(kind))));
}

/**
 * The one day to know about now, for the homepage: a deadline within three weeks,
 * or else the next day that is for everyone.
 */
export function nextUp(now) {
  const coming = events.filter(event => event.date >= now && ['holiday', 'deadline', 'know'].includes(event.kind));
  const soon = coming.filter(event => event.kind === 'deadline' && event.date <= addDays(now, 21));
  return soon.find(event => event.wide && event.date === soon[0].date) ?? soon[0] ?? coming[0];
}

// Days most contracts give off. The other two depend on the contract, so people choose.
const usual = ['2026-12-25', '2027-01-01', '2027-03-29', '2027-04-27', '2027-05-06', '2027-05-17'];
export const optional = [{id: 'friday', date: '2027-03-26', say: 'Good Friday'}, {id: 'liberation', date: '2027-05-05', say: 'Liberation Day'}];

/**
 * Where a few days off give a long time away. Each run starts and ends with a free
 * day, holds a public holiday, and is as long as it can be for its number of days.
 */
export function bridges(from, extra = [], most = 4) {
  const off = new Set([...usual, ...optional.filter(item => extra.includes(item.id)).map(item => item.date)]);
  const free = date => off.has(date) || weekday(date) % 6 === 0;
  const found = [];
  for (const middle of off) {
    if (weekday(middle) % 6 === 0) continue;
    for (let start = addDays(middle, -9); start <= middle; start = addDays(start, 1)) {
      if (free(addDays(start, -1)) || !free(start) && free(addDays(start, -1))) continue;
      for (let length = 3; length <= 16; length++) {
        const end = addDays(start, length - 1);
        if (end < middle || free(addDays(end, 1))) continue;
        const days = Array.from({length}, (_, i) => addDays(start, i));
        if (!free(days[0]) || !free(days.at(-1))) continue;
        const take = days.filter(date => !free(date));
        if (take.length && take.length <= most && start >= from) found.push({start, end, length, take});
      }
    }
  }
  const unique = [...new Map(found.map(item => [item.start + item.end, item])).values()];
  // Leave out a run that costs as much as another around the same days but gives less.
  return unique.filter(item => item.length / item.take.length >= 2.2 && !unique.some(other => other !== item && other.take.length <= item.take.length && other.length > item.length && other.start <= item.end && other.end >= item.start))
    .sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : a.length - b.length);
}
/** The stretches that give the most days away for each day off, in the order they come. */
export const best = (list, most = 6) => [...list].sort((a, b) => b.length / b.take.length - a.length / a.take.length || a.start.localeCompare(b.start))
  .slice(0, most).sort((a, b) => a.start.localeCompare(b.start));

// Dates are plain 'YYYY-MM-DD' text in the visitor's own calendar, without times.
const parse = value => {
  const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(value ?? '') ?? [];
  const date = new Date(Number(year), month - 1, Number(day));
  return year > 1999 && date.getMonth() === month - 1 && date.getDate() === Number(day) ? date : undefined;
};
const format = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-');

export const validDate = value => Boolean(parse(value));
export const today = () => format(new Date());
/** The years an answer may lie in. A home that is still being built can take a few. */
export const years = () => [2000, new Date().getFullYear() + 5];
export const likelyDate = value => validDate(value) && Number(value.slice(0, 4)) <= years()[1];

/**
 * The last day of a period such as '4 months' that starts on a given day.
 * The first day counts, as in the official example: childcare from 1 May, apply
 * by 31 July. Where a rule can be read either way, this is the earlier day.
 */
export function lastDay(start, period) {
  const date = parse(start);
  const [, amount, unit] = /^(\d+) (day|week|month|year)/.exec(period);
  if (unit === 'day' || unit === 'week') date.setDate(date.getDate() + amount * (unit === 'week' ? 7 : 1) - 1);
  else {
    const day = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() + amount * (unit === 'year' ? 12 : 1));
    const length = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    // From 31 October, four months end on 28 February, not in March.
    date.setDate(Math.min(day, length + 1) - 1);
  }
  return format(date);
}

export const showDate = value => new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', year: 'numeric'}).format(parse(value));

export function addDays(start, days) {
  const date = parse(start);
  date.setDate(date.getDate() + days);
  return format(date);
}

/** How many days from one day to another. */
export const daysTo = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
/** “in 11 days”, “tomorrow”, “today”, “3 days ago” */
export const away = (date, now = today()) => new Intl.RelativeTimeFormat('en', {numeric: 'auto'}).format(daysTo(now, date), 'day');

/**
 * The last day to cancel a purchase. The period starts the day after the signed
 * copy arrives and lasts until it holds three days, two of them outside the
 * weekend. A public holiday can only make it longer, so this day is always safe.
 */
export function coolingEnd(received) {
  let day = received;
  for (let days = 0, working = 0; days < 3 || working < 2; days++) {
    day = addDays(day, 1);
    if (parse(day).getDay() % 6) working++;
  }
  return day;
}

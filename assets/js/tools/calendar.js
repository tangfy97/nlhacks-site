// Calendar files, made in the browser. Every phone and computer can open one.
import { addDays } from '../dates.js';

const fold = line => line.match(/.{1,60}/gu).join('\r\n ');
const escape = value => value.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
const compact = date => date.replaceAll('-', '');

/**
 * `events` are whole days: {id, date, end, title, note, url, alarm}. `end` is the
 * last day itself. `alarm` is how many days before it, at nine in the
 * morning, the phone speaks up.
 */
export function ics(events, stamp = new Date()) {
  const made = stamp.toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//nlhacks//EN', 'CALSCALE:GREGORIAN', ...events.flatMap(({id, date, end = date, title, note, url, alarm}) => [
    'BEGIN:VEVENT', `UID:${id}-${compact(date)}@nlhacks.loc.cc`, `DTSTAMP:${made}`,
    `DTSTART;VALUE=DATE:${compact(date)}`, `DTEND;VALUE=DATE:${compact(addDays(end, 1))}`,
    `SUMMARY:${escape(title)}`, ...(note ? [`DESCRIPTION:${escape(note)}`] : []), ...(url ? [`URL:${url}`] : []), 'TRANSP:TRANSPARENT',
    ...(alarm === undefined ? [] : ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(title)}`, `TRIGGER:${alarm ? `-PT${alarm * 24 - 9}H` : 'PT9H'}`, 'END:VALARM']),
    'END:VEVENT']), 'END:VCALENDAR', ''].map(line => line && fold(line)).join('\r\n');
}

/** Hands a file to the visitor. Nothing leaves the browser. */
export function download(name, content, type = 'text/calendar') {
  const url = URL.createObjectURL(new Blob([content], {type: type + ';charset=utf-8'}));
  const link = Object.assign(document.createElement('a'), {href: url, download: name});
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

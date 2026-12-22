// The Dutch year: pull the barge along the months, and see what comes next.
import { addDays, showDate, today } from '../dates.js';
import { pick, text } from '../flow-ui.js';
import { guides } from '../content.js';
import { barge, loadHtml, loadOn } from '../houses.js';
import { enter, moves, reflow } from '../motion.js';
import { official } from '../official.js';
import { download, ics } from './calendar.js';
import { flash } from './ui.js';
import { best, bridges, events, eventsFrom, finalDay, kinds, optional } from './year.js';

const guideById = new Map(guides.map(guide => [guide.id, guide]));
const at = date => { const [year, month, day] = date.split('-').map(Number); return new Date(year, month - 1, day); };
const part = (date, options) => new Intl.DateTimeFormat('en-GB', options).format(at(date));
const regionNames = {north: 'North', central: 'Centre', south: 'South'};
const regionText = regions => regions.length === 3 ? '' : new Intl.ListFormat('en-GB', {type: 'conjunction'}).format(regions.map(region => regionNames[region]));
const short = date => part(date, {day: 'numeric', month: 'short'});

// The day stays while this page is open, so a look at a guide does not lose it.
const kept = {};

/** One day, or one stretch of days. The page without JavaScript uses this too. */
export function eventHtml(event, {base = '', href = id => `#guide/${id}`} = {}) {
  const {date, end, title, dutch, note, regions, guide, key, kind} = event;
  const link = official(key);
  const long = end !== date;
  return `<li class="day" data-key="${event.id}" data-kind="${kind}"><p class="day-date"><b>${part(date, {day: 'numeric'})}</b><span>${part(date, {weekday: 'short'})}${long ? `<span class="day-end"> to ${short(end)}</span>` : ''}</span></p>
    <div class="day-what"><h3>${text(title)}${regions && regionText(regions) ? `<span class="day-region"> ${regionText(regions)}</span>` : ''}</h3>${dutch ? `<p class="day-dutch" lang="nl" translate="no">${dutch}</p>` : ''}${note ? `<p>${text(note)}</p>` : ''}
      <p class="day-links">${guide ? `<a href="${href(guide)}">${text(guideById.get(guide).title.en)}</a>` : ''}<a href="${link.url}" hreflang="${link.lang}" target="_blank" rel="noopener noreferrer">${text(link.provider)}${link.lang === 'nl' ? ' <small>in Dutch</small>' : ''} <span class="out" aria-hidden="true">↗</span></a></p></div></li>`;
}
/** Events under the month they start in. */
export function monthsHtml(list, options) {
  const months = Map.groupBy ? Map.groupBy(list, ({date}) => date.slice(0, 7)) : list.reduce((map, event) => map.set(event.date.slice(0, 7), [...(map.get(event.date.slice(0, 7)) ?? []), event]), new Map());
  return [...months].map(([month, days]) => `<section class="month"><h2>${part(month + '-01', {month: 'long', year: 'numeric'})}</h2><ul>${days.map(event => eventHtml(event, options)).join('')}</ul></section>`).join('');
}

/** A stretch of days off, drawn day by day: free anyway, or a day you take. */
export function bridgeHtml({start, end, length, take}) {
  const days = Array.from({length}, (_, i) => addDays(start, i));
  return `<li class="bridge"><p class="bridge-sum"><b>${length} days away</b> for ${take.length} ${take.length === 1 ? 'day' : 'days'} off</p>
    <div class="bridge-days" aria-hidden="true">${days.map(day => `<span class="${take.includes(day) ? 'is-take' : ''}"><i>${part(day, {weekday: 'narrow'})}</i>${part(day, {day: 'numeric'})}</span>`).join('')}</div>
    <p>${part(start, {weekday: 'short', day: 'numeric', month: 'short'})} to ${part(end, {weekday: 'short', day: 'numeric', month: 'short'})}</p><p class="sr-only">Take ${new Intl.ListFormat('en-GB').format(take.map(day => part(day, {weekday: 'short', day: 'numeric', month: 'short'})))}</p></li>`;
}

export function mount(root, {announce, part: wanted}) {
  const now = today() < finalDay ? today() : events[0].date;
  const total = Math.round((at(finalDay) - at(now)) / 864e5);
  const starts = Array.from({length: 14}, (_, i) => { const date = at(now); return [date.getFullYear() + Math.floor((date.getMonth() + i) / 12), String((date.getMonth() + i) % 12 + 1).padStart(2, '0'), '01'].join('-'); }).filter(date => date <= finalDay);
  let kind = kinds.some(({id}) => id === wanted) ? wanted : 'all';
  let day = kept.day > now ? kept.day : now, whole = kept.whole ?? false, extra = kept.extra ?? [];
  root.innerHTML = `<form class="sentence year-ask"><span class="clause-start">Show</span> ${pick('kind', 'What to show', kinds, kind)} <span class="clause-start">from</span> <output class="year-day"></output></form>
    <div class="sail"><div class="sail-months" aria-hidden="true">${starts.map(date => `<span${date < now && now.slice(8) > '04' ? ' class="is-short"' : ''} style="--x:${Math.max(0, Math.round((at(date) - at(now)) / 864e5)) / total}">${part(date, {month: 'short'})}</span>`).join('')}</div>
      <div class="sail-water"><div class="sail-marks" aria-hidden="true"></div><div class="sail-boat" aria-hidden="true">${barge(day)}</div><input type="range" min="0" max="${total}" value="${Math.round((at(day) - at(now)) / 864e5)}" step="1" aria-label="From which day"></div></div>
    <button class="text-button to-bridges" type="button">Days off that count double</button>
    <div class="year-split"><div class="year-list"></div>
    <aside class="bridges"><h2 tabindex="-1">Days off that count double</h2><fieldset class="chips"><legend>I also have off</legend>${optional.map(({id, say}) => `<label class="chip"><input type="checkbox" name="extra" value="${id}"${extra.includes(id) ? ' checked' : ''}><span>${say}</span></label>`).join('')}</fieldset><ul class="bridge-list"></ul></aside></div>`;
  const $ = selector => root.querySelector(selector);
  const range = $('input[type=range]');

  // The load of the barge follows the season it lies in.
  let load = loadOn(day);
  function place() {
    if (load !== loadOn(day)) {
      load = loadOn(day);
      $('.load').outerHTML = loadHtml(day);
      enter($('.load'), 10);
    }
    $('.sail').style.setProperty('--at', range.value / total);
    $('.year-day').textContent = day === now ? 'today' : showDate(day);
    range.setAttribute('aria-valuetext', part(day, {day: 'numeric', month: 'long', year: 'numeric'}));
  }
  function list() {
    Object.assign(kept, {day, whole, extra});
    const found = eventsFrom(day, kind);
    const shown = whole ? found : found.slice(0, 12);
    $('.year-list').innerHTML = `${monthsHtml(shown)}<div class="year-actions">${found.length ? `<button class="button" type="button" data-calendar>${kind === 'all' ? 'Add holidays and deadlines' : `Add ${found.length}`} to my calendar</button>` : '<p>Nothing more this year.</p>'}${shown.length < found.length ? `<button class="button is-quiet" type="button" data-whole>Show all ${found.length}</button>` : ''}</div>`;
    return found.length;
  }
  function marks() {
    $('.sail-marks').innerHTML = eventsFrom(now, kind).filter(({date, kind: own}) => date >= now && (kind !== 'all' || own === 'holiday')).map(({date}) => `<i style="--x:${Math.round((at(date) - at(now)) / 864e5) / total}"></i>`).join('');
  }
  function bridge() { $('.bridge-list').innerHTML = best(bridges(now, extra)).map(bridgeHtml).join(''); }

  // With everything in sight, the file holds the days that are for everyone. Who wants
  // the school holidays of a region or the days money arrives, shows those first.
  const chosen = () => eventsFrom(day, kind).filter(event => kind !== 'all' || ['holiday', 'deadline'].includes(event.kind));

  let frame;
  range.addEventListener('input', () => {
    day = addDays(now, Number(range.value));
    place();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(list);
  });
  range.addEventListener('change', () => announce(`From ${showDate(day)}`));
  root.addEventListener('submit', event => event.preventDefault());
  root.addEventListener('change', ({target}) => {
    if (target.name === 'kind') {
      kind = target.value;
      root.querySelector('.pick-text').textContent = kinds.find(({id}) => id === kind).say;
      history.replaceState(history.state, '', '#tools/year' + (kind === 'all' ? '' : '/' + kind));
      let size;
      reflow($('.year-list'), '.day', () => { size = list(); });
      marks();
      announce(`${size} ${size === 1 ? 'day' : 'days'}`);
    }
    if (target.name === 'extra') {
      extra = [...root.querySelectorAll('[name=extra]:checked')].map(({value}) => value);
      kept.extra = extra;
      bridge();
      enter($('.bridge-list'), 4);
    }
  });
  root.addEventListener('click', ({target}) => {
    if (target.closest('.to-bridges')) {
      const title = $('.bridges h2');
      title.scrollIntoView({behavior: moves() ? 'smooth' : 'instant'});
      title.focus({preventScroll: true});
    }
    if (target.closest('[data-whole]')) {
      const next = root.querySelectorAll('.day').length;
      whole = true;
      list();
      const first = root.querySelectorAll('.day')[next]?.querySelector('a');
      first?.focus({preventScroll: true});
    }
    if (target.closest('[data-calendar]')) {
      const found = chosen();
      download('dutch-year.ics', ics(found.map(event => ({...event, title: event.title + (event.regions && regionText(event.regions) ? `, ${regionText(event.regions)}` : ''), note: [event.dutch, event.note].filter(Boolean).join('. '), url: official(event.key).url, alarm: event.kind === 'deadline' ? 7 : undefined}))));
      announce('Calendar file made');
      flash(target.closest('[data-calendar]'), 'Calendar file made');
    }
  });
  place(); marks(); list(); bridge();
}

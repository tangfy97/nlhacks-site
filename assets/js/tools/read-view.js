// The page where someone pastes a Dutch letter and sees what it wants from them.
import { showDate, today, validDate } from '../dates.js';
import { chevron, officialLink, svg, text } from '../flow-ui.js';
import { guides } from '../content.js';
import { escapeHTML } from '../html.js';
import { letters } from '../letters.js';
import { moves } from '../motion.js';
import { official } from '../official.js';
import { letterById } from '../tools.js';
import { download, ics } from './calendar.js';
import { examples } from './examples.js';
import { annotate, read } from './reader.js';
import { copyFrom, euro, flash } from './ui.js';
import { words } from './words.js';

const guideById = new Map(guides.map(guide => [guide.id, guide]));
const senderById = new Map(letters.map(letter => [letter.id, letter]));
const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
const copyIcon = svg('<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2"/><path d="M15.500 5.500v-1a1 1 0 0 0-1-1h-10a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>');
const bell = svg('<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8M12 13v4.500M9.750 15.250h4.500"/>');

// The letter stays while this page is open, so a look at a guide does not lose it.
const kept = {text: '', dated: undefined, sample: undefined};

/** “in 11 days”, “today”, “3 days ago” */
export function away(date, now) {
  const count = days(now, date);
  if (!count) return 'today';
  return new Intl.RelativeTimeFormat('en', {numeric: 'auto'}).format(count, 'day');
}

function deadlineRow(item, index, now) {
  const late = item.date && item.date < now;
  return `<li class="due${late ? ' is-late' : ''}"><p class="due-act">${item.label}${item.date ? ' by' : ''}</p>
    <p class="due-date">${item.date ? showDate(item.date) : `within ${item.said}`}</p>
    <p class="due-away">${item.date ? (late ? 'This day has passed' : away(item.date, now)) : item.other ? 'The letter says from when' : ''}</p>
    ${item.date && !late ? `<button class="icon-button" type="button" data-remind="${index}" aria-label="Add to my calendar: ${item.label}, ${showDate(item.date)}">${bell}</button>` : ''}</li>`;
}

export function resultHtml(source, found, now) {
  const {kind, deadlines, days: other, amount, numbers, nothing} = found;
  const sender = senderById.get(found.sender);
  const unknown = deadlines.some(item => !item.date && !item.other && !/working|hour/.test(item.said));
  const guide = guideById.get(kind?.guide ?? sender?.guide);
  const links = [...new Set(kind ? kind.keys : [])].map(official);
  const title = kind?.title ?? (nothing ? 'You do not have to do anything' : deadlines.every(({act}) => ['object', 'appeal'].includes(act)) && deadlines.length ? 'You can do something before a date' : deadlines.length ? 'They want something from you' : 'No clear request found');
  return `<header class="found-head${kind?.serious ? ' is-serious' : ''}"><h2 tabindex="-1">${text(title)}</h2>
      ${sender ? `<p class="found-from">${kind?.id === 'scam' ? 'It says it is from' : 'From'}: <i lang="nl" translate="no">${sender.sender}</i>, ${text(sender.meaning[0].toLowerCase() + sender.meaning.slice(1))}</p>` : ''}
      ${kind ? `<p>${text(kind.say)}</p>` : ''}${nothing && kind ? '<p><b>The letter says you do not have to do anything.</b></p>' : ''}</header>
    ${deadlines.length ? `<ul class="dues">${deadlines.map((item, index) => deadlineRow(item, index, now)).join('')}</ul>` : ''}
    ${unknown || found.dated ? `<label class="found-dated">Date on the letter <input type="date" name="dated" value="${found.letterDate ?? ''}" max="${now}"></label>` : ''}
    ${other.length ? `<ul class="found-days">${other.map(item => `<li>${item.label}: <b>${showDate(item.date)}${item.time ? `, ${item.time}` : ''}</b></li>`).join('')}</ul>` : ''}
    ${amount ? `<p class="found-money"><b>${euro(amount.value, 2)}</b> ${amount.role === 'get' ? 'for you' : 'to pay'}</p>` : ''}
    ${numbers.length ? `<dl class="found-numbers">${numbers.map(item => `<div><dt>${item.label}</dt><dd><span translate="no">${escapeHTML(item.value)}</span><button class="icon-button" type="button" data-copy="${escapeHTML(item.value)}" aria-label="Copy ${item.label.toLowerCase()}">${copyIcon}</button>
      ${item.iban && !item.valid ? '<p>This account number does not exist. Do not pay before you have checked it.</p>' : item.iban && !item.dutch ? '<p>This is a foreign account. Check the sender before you pay.</p>' : ''}</dd></div>`).join('')}</dl>` : ''}
    <div class="found-next">${(kind?.write ?? []).map(id => letterById.get(id)).map(letter => `<a class="letter-link" href="#tools/write/${letter.id}">${svg('<path d="M5 3.500h9l5 5V20.500H5z"/><path d="M14 3.500v5h5M8.500 12.500h7M8.500 16h4.500"/>')}<span>${text(letter.title)}</span>${chevron}</a>`).join('')}
      ${guide ? `<a class="letter-link" href="#guide/${guide.id}">${svg('<path d="M5 4h11.500a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11.500"/>')}<span>${text(guide.title.en)}</span>${chevron}</a>` : ''}
      ${guide?.id === 'scams' ? '' : `<a class="letter-link" href="#guide/scams">${svg('<path d="M12 3.500 19 6v5.200c0 4.300-2.900 7.600-7 9.300-4.100-1.700-7-5-7-9.300V6z"/><path d="M12 8.500v4.200M12 15.600v.1"/>')}<span>Is it real?</span>${chevron}</a>`}</div>
    ${links.length ? `<ul class="official-links">${links.map(officialLink).join('')}</ul>` : ''}
    <section class="marked" aria-labelledby="marked-title"><div class="marked-head"><h3 id="marked-title">Tap a word</h3>${found.words.length ? '<button class="text-button" type="button" data-meanings aria-pressed="false">Show every meaning</button>' : ''}</div>
      <div class="marked-text" lang="nl" translate="no">${annotate(source, found)}</div></section>
    <p class="found-limits">This looks for words and dates. It can miss something, so check the letter itself.</p>`;
}

export function mount(root, {announce}) {
  const now = today();
  root.innerHTML = `<div class="tool-split">
    <form class="paste"><label for="letter-text">Paste the letter</label><textarea id="letter-text" lang="nl" spellcheck="false" autocomplete="off" rows="12" aria-describedby="paste-note"></textarea>
      <p id="paste-note">The text stays on this page.</p>
      <div class="paste-tools"><button class="text-button" type="button" data-clear hidden>Clear</button></div>
      <fieldset class="chips samples"><legend>Or try a made-up letter</legend>${examples.map(({id, title}) => `<label class="chip"><input type="radio" name="sample" value="${id}"><span>${title}</span></label>`).join('')}</fieldset></form>
    <div class="found" aria-live="off"><p class="found-empty">Paste a letter to see what it is, what it costs and by when you have to act.</p></div></div>`;
  const $ = selector => root.querySelector(selector);
  const area = $('textarea'), place = $('.found');
  let found, dated = kept.dated, wait, all = false;

  function analyse({say = true} = {}) {
    const source = area.value.slice(0, 20000);
    $('[data-clear]').hidden = !source;
    Object.assign(kept, {text: area.value, dated, sample: $('[name=sample]:checked')?.value});
    if (!source.trim()) { place.innerHTML = '<p class="found-empty">Paste a letter to see what it is, what it costs and by when you have to act.</p>'; found = undefined; return; }
    found = read(source, {today: now, dated});
    found.dated = Boolean(dated);
    if (!found.enough) { place.innerHTML = '<p class="found-empty">Paste a little more of the letter.</p>'; return; }
    if (!found.dutch) { place.innerHTML = '<p class="found-empty">This does not look like Dutch. Paste the Dutch text of the letter.</p>'; if (say) announce('This does not look like Dutch'); return; }
    place.innerHTML = resultHtml(source, found, now);
    if (all) meanings(true);
    if (say) announce([$('.found h2').textContent, ...found.deadlines.map(item => `${item.label} ${item.date ? 'by ' + showDate(item.date) : 'within ' + item.said}`)].join('. '));
  }

  function gloss(button, open) {
    const next = button.nextElementSibling?.matches('.gloss') ? button.nextElementSibling : undefined;
    if (open === Boolean(next)) return;
    button.setAttribute('aria-expanded', String(open));
    if (!open) { next.remove(); return; }
    const note = Object.assign(document.createElement('span'), {className: 'gloss', lang: 'en', textContent: words[button.dataset.word].en});
    button.after(note);
  }
  function meanings(open) {
    all = open;
    for (const button of root.querySelectorAll('.word')) gloss(button, open);
    const toggle = $('[data-meanings]');
    toggle?.setAttribute('aria-pressed', String(open));
    if (toggle) toggle.textContent = open ? 'Hide every meaning' : 'Show every meaning';
  }

  // Below the letter on a phone, the answer would stay out of sight.
  const reveal = () => { if (place.getBoundingClientRect().top <= innerHeight * .7) return false; place.scrollIntoView({behavior: moves() ? 'smooth' : 'instant'}); return true; };

  area.addEventListener('input', ({inputType}) => {
    dated = undefined;
    for (const sample of root.querySelectorAll('[name=sample]')) sample.checked = false;
    clearTimeout(wait);
    // Someone who pastes is done. Someone who types is not.
    if (inputType === 'insertFromPaste') { analyse(); if (found && reveal()) { area.blur(); $('.found h2')?.focus({preventScroll: true}); } }
    else wait = setTimeout(analyse, 180);
  });
  root.addEventListener('submit', event => event.preventDefault());
  root.addEventListener('change', ({target}) => {
    if (target.name === 'sample') {
      dated = undefined;
      area.value = examples.find(({id}) => id === target.value).text(now);
      analyse();
      reveal();
    }
    if (target.name === 'dated') {
      if (!validDate(target.value)) return;
      dated = target.value;
      analyse();
      $('[name=dated]')?.focus();
    }
  });
  root.addEventListener('click', async ({target}) => {
    const word = target.closest('.word');
    if (word) gloss(word, !word.nextElementSibling?.matches('.gloss'));
    if (target.closest('[data-meanings]')) meanings(!all);
    if (target.closest('[data-clear]')) { area.value = ''; dated = undefined; for (const sample of root.querySelectorAll('[name=sample]')) sample.checked = false; analyse(); area.focus(); }
    const copy = target.closest('[data-copy]');
    if (copy) copyFrom(copy, copy.dataset.copy, {announce, done: 'Copied', failed: 'Unable to copy. Select the number and copy it yourself.', after: copy});
    const remind = target.closest('[data-remind]');
    if (remind) {
      const item = found.deadlines[remind.dataset.remind];
      const left = days(now, item.date);
      download('deadline.ics', ics([{id: 'letter-' + item.act, date: item.date, title: `${item.label}: ${$('.found h2').textContent}`, note: 'From a letter you read with nlhacks.', alarm: Math.min(3, Math.max(0, left - 1))}]));
      announce('Calendar file made');
      flash(remind);
    }
  });

  if (kept.text) {
    area.value = kept.text;
    const sample = root.querySelector(`[name=sample][value="${kept.sample}"]`);
    if (sample) sample.checked = true;
    analyse({say: false});
  }
}

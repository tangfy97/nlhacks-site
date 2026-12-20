// Sentences for everyday moments. Tap one to show it full screen to someone.
import { svg, text } from '../flow-ui.js';
import { escapeHTML } from '../html.js';
import { enter, grow as growFrom } from '../motion.js';
import { situationById, situations } from './phrases.js';

const speaker = svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>');
const grow = svg('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>');

/** The sentences of one moment, as a conversation. The page without JavaScript uses this too. */
export const linesHtml = ({lines}, buttons = false) => `<ul class="lines">${lines.map(({nl, en, they}, index) => `<li class="line${they ? ' is-they' : ''}"><div>${they ? '<span class="sr-only">They say: </span>' : ''}<p class="line-nl" lang="nl" translate="no">${escapeHTML(nl)}</p><p class="line-en"${buttons ? ' tabindex="-1"' : ''}>${text(en)}</p>${buttons ? `<button class="text-button line-peek" type="button" aria-label="Show the English: ${escapeHTML(nl)}">Show the English</button>` : ''}</div>${buttons ? `<span class="line-tools"><button class="icon-button" type="button" data-hear="${index}" aria-label="Hear: ${escapeHTML(en)}" hidden>${speaker}</button>${they ? '' : `<button class="icon-button" type="button" data-show="${index}" aria-label="Show large: ${escapeHTML(en)}">${grow}</button>`}</span>` : ''}</li>`).join('')}</ul>`;

export function mount(root, {part, announce}) {
  const situation = situationById.get(part) ?? situations[0];
  root.innerHTML = `<div class="say-split"><nav class="say-nav" aria-label="Situations">${situations.map(({id, title}) => `<a href="#tools/say/${id}"${id === situation.id ? ' aria-current="true"' : ''}>${text(title)}</a>`).join('')}</nav>
    <section aria-labelledby="say-title"><div class="say-head"><h2 id="say-title" tabindex="-1">${text(situation.title)}</h2><label class="say-hide"><input type="checkbox" role="switch">Hide the English</label></div>${linesHtml(situation, true)}</section></div>
    <dialog class="large" aria-label="Show this"><p class="large-nl" lang="nl" translate="no"></p><p class="large-en"></p><form method="dialog"><button class="button">Close</button></form></dialog>`;
  const $ = selector => root.querySelector(selector);
  const dialog = $('dialog');

  // Only a Dutch voice on the device itself: others send the sentence somewhere.
  const voice = () => globalThis.speechSynthesis?.getVoices().find(({lang, localService}) => localService && /^nl[-_]NL/i.test(lang));
  const offer = () => { if (voice()) for (const button of root.querySelectorAll('[data-hear]')) button.hidden = false; };
  offer();
  globalThis.speechSynthesis?.addEventListener?.('voiceschanged', offer);
  // The current situation stays in sight in the row on a phone.
  const row = $('.say-nav'), here = $('[aria-current]');
  row.scrollLeft = here.offsetLeft - row.offsetLeft - 20;

  root.addEventListener('change', ({target}) => {
    if (target.matches('.say-hide input')) root.classList.toggle('is-hiding', target.checked);
    for (const line of root.querySelectorAll('.is-open')) line.classList.remove('is-open');
  });
  // Another situation opens in place, so the row of situations does not move.
  row.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    const [next, hiding] = [link.hash.split('/')[2], root.classList.contains('is-hiding')];
    const from = row.scrollLeft;
    history.replaceState(history.state, '', link.hash);
    const fresh = root.cloneNode(false);
    root.replaceWith(fresh);
    mount(fresh, {part: next, announce});
    fresh.querySelector('.say-nav').scrollLeft = from;
    fresh.querySelector('[aria-current]').focus({preventScroll: true});
    fresh.querySelector('[aria-current]').scrollIntoView({block: 'nearest', inline: 'nearest'});
    fresh.querySelector('.say-hide input').checked = hiding;
    enter(fresh.querySelector('.lines'), 6);
    announce(situationById.get(next).title);
  });
  let opened;
  dialog.addEventListener('close', () => growFrom(dialog, $('.large-nl'), opened, false));
  root.addEventListener('click', ({target}) => {
    const show = target.closest('[data-show]');
    const hear = target.closest('[data-hear]');
    if (show) {
      const {nl, en} = situation.lines[show.dataset.show];
      $('.large-nl').textContent = nl;
      $('.large-en').textContent = en;
      opened = show.closest('.line').querySelector('.line-nl');
      dialog.showModal();
      growFrom(dialog, $('.large-nl'), opened, true);
    } else if (hear) {
      const words = new SpeechSynthesisUtterance(situation.lines[hear.dataset.hear].nl);
      Object.assign(words, {voice: voice(), lang: 'nl-NL', rate: .9});
      speechSynthesis.cancel();
      speechSynthesis.speak(words);
    } else if (target === dialog) dialog.close();
    else if (target.closest('.line-peek')) {
      const line = target.closest('.line');
      line.classList.add('is-open');
      // The button is gone, so the sentence it made way for takes the focus.
      line.querySelector('.line-en').focus({preventScroll: true});
    }
  });
}

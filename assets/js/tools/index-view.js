import { showDate, today } from '../dates.js';
import { chevron, svg, text } from '../flow-ui.js';
import { letterList, tools } from '../tools.js';
import { pay } from './pay.js';
import { euro } from './ui.js';
import { eventsFrom } from './year.js';

// What each tool gives back, instead of a description of it.
const looks = {
  read: () => `<p lang="nl" translate="no">Betaal uiterlijk op <mark>29 december</mark>.</p><p>Pay by <b>29 December</b>.</p>`,
  write: () => `<p>${letterList.length} letters</p><p>${['cancel-subscription', 'deposit-back', 'fine-appeal'].map(id => text(letterList.find(letter => letter.id === id).title)).join('<br>')}</p>`,
  year: () => eventsFrom(today(), 'holiday').slice(0, 3).map(({date, title}) => `<p><b>${showDate(date).replace(/ \d{4}$/, '')}</b> ${text(title)}</p>`).join(''),
  pay: () => `<p><b class="tool-sum">${euro(pay({month: 4000}).month)}</b></p><p>of ${euro(4000)} a month</p>`,
  say: () => `<p lang="nl" translate="no">Mag ik pinnen?</p><p>Can I pay by card?</p>`,
};

export function mount(root) {
  root.innerHTML = `<ul class="tool-cards">${tools.map(({id, title, icon}) => `<li><a class="tool-card" href="#tools/${id}">
    <span class="tool-name">${svg(icon)}<span>${title}</span>${chevron}</span><span class="tool-look" aria-hidden="true">${looks[id]().replaceAll('<p', '<span').replaceAll('</p>', '</span>')}</span></a></li>`).join('')}</ul>`;
}

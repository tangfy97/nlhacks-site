// The letters: first the list of what someone wants to do, then one letter that
// fills itself in while they answer. Names and addresses stay in this tab.
import { today } from '../dates.js';
import { chevron, officialLink, svg, text } from '../flow-ui.js';
import { guides } from '../content.js';
import { escapeHTML } from '../html.js';
import { official } from '../official.js';
import { letterById, letterGroups } from '../tools.js';
import { amount, asText, blanks, compose, frame } from './letter.js';
import { templates } from './templates.js';
import { copyFrom, fault } from './ui.js';

const guideById = new Map(guides.map(guide => [guide.id, guide]));
const guideIcon = svg('<path d="M5 4h11.500a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11.500"/>');
const me = {
  read() { try { return JSON.parse(sessionStorage.getItem('nlhacks-sender')) ?? {}; } catch { return {}; } },
  write(value) { try { sessionStorage.setItem('nlhacks-sender', JSON.stringify(value)); } catch { /* It only saves typing. */ } },
};

// The answers stay while this page is open, so a look at a guide does not lose them.
const kept = new Map();

const listHtml = () => `<div class="letter-index">${letterGroups.map(({title, letters}) => `<section><h2>${text(title)}</h2><ul>${letters.map(letter => `<li><a href="#tools/write/${letter.id}">${text(letter.title)}${chevron}</a></li>`).join('')}</ul></section>`).join('')}</div>`;

function fieldHtml({id, label, type, options, example, dutch}) {
  const name = 'field-' + id;
  if (type === 'choice') return `<fieldset class="chips field" data-field="${id}"><legend>${text(label)}</legend>${options.map(({value, en}) => `<label class="chip"><input type="radio" name="${name}" value="${value}"><span>${text(en)}</span></label>`).join('')}</fieldset>`;
  if (type === 'pick') return `<fieldset class="chips field" data-field="${id}"><legend>${text(label)}</legend>${options.map(({en, nl}) => `<label class="chip"><input type="checkbox" name="${name}" value="${escapeHTML(nl)}"><span>${text(en)}</span></label>`).join('')}
    ${example ? `<label class="own">Something else, in Dutch <input type="text" name="${name}-own" lang="nl" placeholder="${escapeHTML(example)}" autocomplete="off"></label>` : ''}</fieldset>`;
  const kind = type === 'date' ? 'type="date"' : `type="text" ${type === 'money' ? 'inputmode="decimal" placeholder="0.00"' : `placeholder="${escapeHTML(example)}"${dutch ? ' lang="nl"' : ''}`} autocomplete="off"`;
  return `<label class="field" data-field="${id}">${text(label)}${dutch ? ', in Dutch' : ''}${type === 'money' ? '<span class="money">€ ' : ''}<input name="${name}" ${kind}>${type === 'money' ? '</span>' : ''}</label>`;
}

const pieceHtml = pieces => pieces.map(({text: words, field, blank}) => blank ? `<span class="blank" data-goto="${field}" lang="en">${text(blank)}</span>` : field ? `<span class="filled" data-goto="${field}">${escapeHTML(words)}</span>` : escapeHTML(words)).join('');

function paperHtml(template, values, lang, sender) {
  const {subject, body} = compose(template, values, lang);
  const {hello, bye, about} = frame(template, lang);
  const own = [sender.name, ...(sender.address ?? '').split('\n')].filter(Boolean).map(escapeHTML).join('<br>');
  const dated = new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric'}).format(new Date());
  return `${template.plain ? '' : `${own ? `<p>${own}</p>` : ''}${template.address ? `<p>${template.address.map(escapeHTML).join('<br>')}</p>` : ''}<p>${[escapeHTML(sender.place ?? ''), dated].filter(Boolean).join(', ')}</p><p class="paper-about">${about}: ${pieceHtml(subject)}</p>`}
    <p>${hello}</p>${body.map(line => `<p>${pieceHtml(line)}</p>`).join('')}<p>${bye}<br>${sender.name ? escapeHTML(sender.name) : `<span class="blank" data-goto="sender" lang="en">Your name</span>`}</p>`;
}

export function mount(root, {announce, part}) {
  if (!part) { root.innerHTML = listHtml(); return; }
  const template = templates[part];
  const letter = letterById.get(part);
  const guide = guideById.get(letter.guide);
  const values = {};
  let lang = 'nl';
  let sender = me.read();

  root.innerHTML = `<div class="tool-split"><form class="letter-form">${template.fields.map(fieldHtml).join('')}
      <details class="sender" ${sender.name ? '' : 'open'}><summary>Your name and address</summary>
        <label class="field">Name <input name="name" autocomplete="name" value="${escapeHTML(sender.name ?? '')}"></label>
        ${template.plain ? '' : `<label class="field">Address <textarea name="address" rows="2" autocomplete="street-address">${escapeHTML(sender.address ?? '')}</textarea></label>
        <label class="field">Town <input name="place" autocomplete="address-level2" value="${escapeHTML(sender.place ?? '')}"></label>`}</details></form>
    <div class="letter-side"><div class="paper-tools" role="radiogroup" aria-label="Language of the letter"><label><input type="radio" name="letter-lang" value="nl" checked><span lang="nl" translate="no">Nederlands</span></label><label><input type="radio" name="letter-lang" value="en"><span>English</span></label></div>
      <div class="paper" lang="nl" translate="no"></div>
      <p class="paper-left" role="status"></p>
      <div class="paper-actions"><button class="button" type="button" data-copy-letter>Copy the Dutch letter</button><a class="button is-quiet" data-mail>E-mail it</a><button class="button is-quiet" type="button" data-print>Print</button></div></div></div>
    <section class="letter-send"><h2>How to send it</h2><p>${text(template.send)}</p>
      ${template.keys.length ? `<ul class="official-links">${template.keys.map(official).map(officialLink).join('')}</ul>` : ''}
      <a class="letter-link" href="#guide/${guide.id}">${guideIcon}<span>${text(guide.title.en)}</span>${chevron}</a></section>`;
  const $ = selector => root.querySelector(selector);
  const form = $('.letter-form'), paper = $('.paper');

  function collect() {
    for (const field of template.fields) {
      const name = 'field-' + field.id;
      if (field.type === 'pick') values[field.id] = {chosen: [...form.querySelectorAll(`[name="${name}"]:checked`)].map(input => input.value), own: form.elements[name + '-own']?.value ?? ''};
      else if (field.type === 'choice') values[field.id] = form.querySelector(`[name="${name}"]:checked`)?.value ?? '';
      else values[field.id] = form.elements[name].value;
    }
    sender = {...sender, name: form.elements.name.value.trim()};
    if (!template.plain) Object.assign(sender, {address: form.elements.address.value.trim(), place: form.elements.place.value.trim()});
  }
  function fill() {
    for (const [name, value] of kept.get(part) ?? []) for (const input of form.querySelectorAll(`[name="${name}"]`)) {
      if (['radio', 'checkbox'].includes(input.type)) input.checked ||= input.value === value; else input.value = value;
    }
  }
  function draw() {
    collect();
    kept.set(part, [...new FormData(form)].filter(([name]) => name.startsWith('field-')));
    paper.lang = lang;
    paper.innerHTML = paperHtml(template, values, lang, sender);
    const left = blanks(template, values).length + (sender.name ? 0 : 1);
    const rest = left ? `${left} ${left === 1 ? 'blank' : 'blanks'} left to fill` : '';
    if ($('.paper-left').textContent !== rest) $('.paper-left').textContent = rest;
    const letterText = asText(template, values, 'nl', {...sender, date: today()});
    // In an e-mail the address, the date and the subject already have their place.
    const start = letterText.text.indexOf(frame(template, 'nl').hello);
    $('[data-mail]').href = `mailto:?subject=${encodeURIComponent(letterText.subject)}&body=${encodeURIComponent(letterText.text.slice(start).replace(/\n/g, '\r\n'))}`;
    return letterText.text;
  }

  form.addEventListener('input', ({target}) => {
    // A mistake goes as soon as it is put right, and shows once someone has finished typing.
    if (target.ariaInvalid) check(target);
    draw(); me.write(sender);
  });
  const check = input => { if (input.inputMode === 'decimal') fault(input, input.value.trim() && !(amount(input.value) > 0) ? 'Fill in an amount, such as 1250.00.' : '', {after: input.closest('.field'), announce}); };
  form.addEventListener('change', ({target}) => check(target));
  form.addEventListener('submit', event => event.preventDefault());
  root.addEventListener('change', ({target}) => { if (target.name === 'letter-lang') { lang = target.value; draw(); } });
  root.addEventListener('click', ({target}) => {
    // A blank in the letter leads to the question that fills it.
    const to = target.closest('[data-goto]')?.dataset.goto;
    if (to === 'sender') { $('.sender').open = true; form.elements.name.focus(); }
    else if (to) form.querySelector(`[data-field="${to}"] input`)?.focus();
    const copy = target.closest('[data-copy-letter]');
    if (copy) {
      copyFrom(copy, draw(), {announce, done: 'Letter copied', failed: 'Unable to copy. Select the letter and copy it yourself.', after: copy.parentElement});
    }
    if (target.closest('[data-print]')) {
      $('[value=nl]').checked = true; lang = 'nl'; draw();
      print();
    }
  });
  fill();
  draw();
}

import { markBrand, markDutch } from './dutch.js';
import { escapeHTML } from './html.js';

// Shared parts of the lists for moving here and buying a home.
// Visible copy goes through text(). Attributes use plain escapeHTML().
export const text = value => markBrand(markDutch(escapeHTML(value)));
export const svg = path => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
export const chevron = svg('<path d="m9 5 7 7-7 7"/>');
export const back = svg('<path d="m15 5-7 7 7 7"/>');

/** Dutch words with their meaning. `base` leads to the app from a page outside it. */
export const termRows = (terms, base = '') => terms.map(({id, nl, en}) => `<a class="term-row" href="${base}#term/${id}"><span lang="nl" translate="no">${escapeHTML(nl)}</span><span>${text(en)}</span>${chevron}</a>`).join('');

/** The end of a link to an official page: who runs it, and whether it is in Dutch. */
// The arrow says “another website”; the words around it already say which.
const out = '<span class="out" aria-hidden="true">↗</span>';
export const source = ({provider, lang}) => `<small>${text(provider)}${lang === 'nl' ? ', in Dutch' : ''} ${out}</small>`;
export const outside = ({url, lang}) => `href="${escapeHTML(url)}" hreflang="${lang}" target="_blank" rel="noopener noreferrer"`;

/** A choice inside a sentence. The words change, and the select lies over them. */
export const pick = (name, label, options, value) => {
  const chosen = options.find(option => option.id === value) ?? options[0];
  return `<span class="pick"><span class="pick-text" aria-hidden="true">${text(chosen.say)}</span>${chevron}
    <select name="${name}" aria-label="${label}">${options.map(option => `<option value="${option.id}" ${option.id === chosen.id ? 'selected' : ''}>${text(option.say)}</option>`).join('')}</select></span>`;
};

export function gapList(items) {
  return items.length ? `<ol class="gap-list">${items.map(({href, label, note}) => `<li data-key="${href}"><a href="${href}">
        <span>${text(label)}</span>${note ? `<span class="gap-step">${text(note)}</span>` : ''}${chevron}</a></li>`).join('')}</ol>` : '';
}

/**
 * `when` shows beside the title. `ask` adds a date that only this task needs.
 * The first official link is the button of the open task.
 */
export function taskRow({id, label, how, documents, due, links, guide}, checked, open, {when, late, ask} = {}) {
  const [first, ...rest] = links;
  const link = item => `<li><a ${outside(item)}>${text(item.label)} ${source(item)}</a></li>`;
  return `<div class="task" data-key="${id}">
        <label><input type="checkbox" value="${id}" ${checked ? 'checked' : ''} aria-label="${escapeHTML(label)}"></label>
        <details name="step-tasks" data-task="${id}" ${open ? 'open' : ''}>
          <summary><span class="task-title">${text(label)}</span>${when ? `<span class="task-when ${late ? 'is-late' : ''}">${text(when)}</span>` : ''}</summary>
          <div class="task-body">${due && due !== when ? `<p class="task-due"><strong>${text(due)}</strong></p>` : ''}<p>${text(how)}</p>
            ${ask ? `<label class="task-ask"><span>${ask.label}</span><input type="date" name="${ask.name}" value="${ask.value ?? ''}"></label>` : ''}
            <p class="task-prepare"><strong>Prepare</strong> ${text(documents)}</p>
            ${first ? `<a class="button" ${outside(first)}><span>${text(first.label)}</span> ${source(first)}</a>` : ''}
            <ul>${rest.map(link).join('')}
              ${guide ? `<li><a href="#guide/${guide.id}">${text(guide.title.en)} <small>Guide</small></a></li>` : ''}</ul></div>
        </details></div>`;
}

export const officialLink = item => item.company
  ? `<li><a ${outside(item)}><span>${text(item.provider)}</span> <small>${text(item.label)}${item.lang === 'nl' ? ', in Dutch' : ''} ${out}</small></a></li>`
  : `<li><a ${outside(item)}><span>${text(item.label)}</span> ${source(item)}</a></li>`;

// A table of figures ends with the pages that state them.
function tableHtml({title, head, rows, source: from = []}, h) {
  // Short amounts line up at the end of the row; answers in words read from the start.
  const amounts = rows.every(row => row.at(-1).length <= 14);
  return `<section><${h}>${text(title)}</${h}><table ${amounts ? 'class="figures" ' : ''}aria-label="${escapeHTML(title)}"><thead><tr>${head.map(cell => `<th scope="col">${text(cell)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${text(name)}</th>${cells.map(cell => `<td>${text(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    ${from.length ? `<p class="table-source">Source: ${from.map(item => `<a ${outside(item)}>${text(item.label)} ${source(item)}</a>`).join(' · ')}</p>` : ''}</section>`;
}

/** The body of every guide. `h` is the heading level for its parts. */
export const signpostHtml = ({intro, groups, watch, tables = []}, h = 'h2') => `<p class="guide-intro">${text(intro)}</p>
    ${groups.map(({title, links}) => `<section><${h}>${text(title)}</${h}><ul class="official-links">${links.map(officialLink).join('')}</ul></section>`).join('')}
    <section class="watch-list"><${h}>Watch out</${h}><ul>${watch.map(item => `<li>${text(item)}</li>`).join('')}</ul></section>
    ${tables.map(table => tableHtml(table, h)).join('')}`;

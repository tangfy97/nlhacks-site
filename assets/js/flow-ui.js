import { markDutch } from './dutch.js';
import { escapeHTML } from './html.js';

// Shared parts of the lists for moving here and buying a home.
// Visible copy goes through text(). Attributes use plain escapeHTML().
export const text = value => markDutch(escapeHTML(value));
export const svg = path => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
export const chevron = svg('<path d="m9 5 7 7-7 7"/>');
export const back = svg('<path d="m15 5-7 7 7 7"/>');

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
  const link = ({provider, label, url}) => `<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${text(label)} <small>${text(provider)} ↗</small></a></li>`;
  return `<div class="task" data-key="${id}">
        <label><input type="checkbox" value="${id}" ${checked ? 'checked' : ''} aria-label="${escapeHTML(label)}"></label>
        <details name="step-tasks" data-task="${id}" ${open ? 'open' : ''}>
          <summary><span class="task-title">${text(label)}</span>${when ? `<span class="task-when ${late ? 'is-late' : ''}">${text(when)}</span>` : ''}</summary>
          <div class="task-body">${due && due !== when ? `<p class="task-due"><strong>${text(due)}</strong></p>` : ''}<p>${text(how)}</p>
            ${ask ? `<label class="task-ask"><span>${ask.label}</span><input type="date" name="${ask.name}" value="${ask.value ?? ''}"></label>` : ''}
            <p class="task-prepare"><strong>Prepare</strong> ${text(documents)}</p>
            ${first ? `<a class="button" href="${escapeHTML(first.url)}" target="_blank" rel="noopener noreferrer"><span>${text(first.label)}</span> <small>${text(first.provider)} ↗</small></a>` : ''}
            <ul>${rest.map(link).join('')}
              ${guide ? `<li><a href="#guide/${guide.id}">${text(guide.title.en)} <small>Guide</small></a></li>` : ''}</ul></div>
        </details></div>`;
}

const officialLink = ({provider, label, url}) =>
  `<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer"><span>${text(label)}</span> <small>${text(provider)} ↗</small></a></li>`;

function tableHtml({title, head, rows}, h) {
  return `<section><${h}>${text(title)}</${h}><table aria-label="${escapeHTML(title)}"><thead><tr>${head.map(cell => `<th scope="col">${text(cell)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${text(name)}</th>${cells.map(cell => `<td>${text(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`;
}

/** The body of every guide. `h` is the heading level for its parts. */
export const signpostHtml = ({intro, groups, watch, table}, h = 'h2') => `<p class="guide-intro">${text(intro)}</p>
    ${groups.map(({title, links}) => `<section><${h}>${text(title)}</${h}><ul class="official-links">${links.map(officialLink).join('')}</ul></section>`).join('')}
    <section class="watch-list"><${h}>Watch out</${h}><ul>${watch.map(item => `<li>${text(item)}</li>`).join('')}</ul></section>
    ${table ? tableHtml(table, h) : ''}`;

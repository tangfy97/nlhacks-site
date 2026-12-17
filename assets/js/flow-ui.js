import { markDutch } from './dutch.js';
import { escapeHTML } from './html.js';

// Shared parts of the two guided flows: moving here and buying a home.
// Visible copy goes through text(). Attributes use plain escapeHTML().
export const text = value => markDutch(escapeHTML(value));
export const svg = path => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
export const chevron = svg('<path d="m9 5 7 7-7 7"/>');
export const back = svg('<path d="m15 5-7 7 7 7"/>');
export const person = x => `<circle cx="${x}" cy="8" r="3"/><path d="M${x - 5} 20v-2a5 5 0 0 1 10 0v2"/>`;

// The same numbered rail leads through a check and then through the steps.
export function rail(items, label) {
  return `<ol class="rail" aria-label="${label}">${items.map(({href, name, current, complete, note}, i) =>
    `<li class="${complete ? 'is-complete' : ''}"><a href="${href}" ${current ? 'aria-current="step"' : ''}>
      <span class="rail-mark" aria-hidden="true">${complete ? '✓' : i + 1}</span><span>${name}</span>
      ${complete ? '<span class="sr-only">Done</span>' : note ? `<span class="rail-note">${note}</span>` : ''}</a></li>`).join('')}</ol>`;
}

export function topbar(content, value, max) {
  return `<div class="flow-top">${content}<progress value="${value}" max="${max}" aria-label="Progress"></progress></div>`;
}

// A question takes one answer, or several when it is marked `multiple`.
export function questionFields(questions, answers, icons = {}) {
  return questions.map(({id, title, options, applies, list, multiple}) => {
    const chosen = i => multiple ? answers[id]?.includes(i) : answers[id] === i;
    return `<fieldset data-question="${id}" ${applies && !applies(answers) ? 'hidden' : ''}><legend>${text(title)}</legend>
      <div class="choices ${list ? 'is-list' : options.length === 3 ? 'is-three' : ''}">${options.map((label, i) => `<label class="choice"><input type="${multiple ? 'checkbox' : 'radio'}" name="${id}" value="${i}" ${chosen(i) ? 'checked' : ''}>
        ${icons[id]?.[i] ?? ''}<span>${text(label)}</span></label>`).join('')}</div></fieldset>`;
  }).join('');
}

export function doneFields(tasks, done) {
  return `<fieldset><legend>What have you already done?</legend>
      <div class="choices is-list">${tasks.map(task => `<label class="choice"><input type="checkbox" value="${task.id}" ${done.has(task.id) ? 'checked' : ''}>
        <span>${text(task.label)}</span></label>`).join('')}</div></fieldset>`;
}

export const clearedNotice = '<p class="flow-notice" role="status">Answers cleared. <button class="text-button" type="button" data-undo>Undo</button></p>';

export function planResult(count, goal) {
  return `<h2 tabindex="-1" class="plan-result">${count ?
    `<strong>${count}</strong><span>${count === 1 ? 'thing' : 'things'} to sort out ${goal}</span>` :
    `<strong>✓</strong><span>Nothing missing ${goal}</span>`}</h2>`;
}

export function gapList(items) {
  return items.length ? `<ol class="gap-list">${items.map(({href, label, note}) => `<li><a href="${href}">
        <span>${text(label)}</span>${note ? `<span class="gap-step">${text(note)}</span>` : ''}${chevron}</a></li>`).join('')}</ol>` : '';
}

export function doneList(items) {
  return items.length ? `<details class="plan-done"><summary>${items.length} already done</summary><ul>${items.map(({href, label}) =>
    `<li><a href="${href}">${text(label)}</a></li>`).join('')}</ul></details>` : '';
}

/**
 * `when` shows beside the title. `ask` adds a date that only this task needs.
 * With `action`, the first official link becomes the button of the open task.
 */
export function taskRow({id, label, how, documents, due, links, guide}, checked, open, {when, late, ask, action} = {}) {
  const [first, ...rest] = links;
  const link = ({provider, label, url}) => `<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${text(label)} <small>${text(provider)} ↗</small></a></li>`;
  return `<div class="task">
        <label><input type="checkbox" value="${id}" ${checked ? 'checked' : ''} aria-label="${escapeHTML(label)}"></label>
        <details name="step-tasks" data-task="${id}" ${open ? 'open' : ''}>
          <summary><span class="task-title">${text(label)}</span>${when ? `<span class="task-when ${late ? 'is-late' : ''}">${text(when)}</span>` : ''}</summary>
          <div class="task-body">${due && due !== when ? `<p class="task-due"><strong>${text(due)}</strong></p>` : ''}<p>${text(how)}</p>
            ${ask ? `<label class="task-ask"><span>${ask.label}</span><input type="date" name="${ask.name}" value="${ask.value ?? ''}"></label>` : ''}
            <p class="task-prepare"><strong>Prepare</strong> ${text(documents)}</p>
            ${action ? `<a class="button" href="${escapeHTML(first.url)}" target="_blank" rel="noopener noreferrer"><span>${text(first.label)}</span> <small>${text(first.provider)} ↗</small></a>` : ''}
            <ul>${(action ? rest : links).map(link).join('')}
              ${guide ? `<li><a href="#guide/${guide.id}">${text(guide.title.en)} <small>Guide</small></a></li>` : ''}</ul></div>
        </details></div>`;
}

import { paymentForm, bindPayments } from './payments.js';
import { checklistGroups } from './buying-data.js';
import { articles, buyingTerms, chapters, plan, questions, tools } from './buyer-model.js';

const pages = new Map([
  ['topic/mortgage', 'Journey'], ['buying/guides', 'Guides'], ['buying/checklist', 'Checklist'],
  ['buying/terms', 'Terms'], ['buying/tools', 'Tools'],
]);
export const buyingRoute = hash => pages.has(hash) ? hash : undefined;

export function createBuying({ announce, storage, termRows, guideLabel, arrow, chevron, escapeHTML }) {
  const hub = document.querySelector('#buying-hub');
  const edit = document.querySelector('#personalise');
  const dialog = document.querySelector('#buyer-dialog');
  const ids = new Set(checklistGroups.flatMap(group => group.tasks.map(task => task.id)));
  const key = 'nlhacks-buying-tasks';
  const done = storage.readSet(key, ids);
  let answers = {};
  let section;

  const link = (guide, reason = '') => `<a class="buy-link" href="#guide/${guide.id}">${guideLabel(guide)}
    ${reason ? `<small>${escapeHTML(reason)}</small>` : ''}${arrow}</a>`;
  const number = i => String(i + 1).padStart(2, '0');
  const summary = (label, i, count = '') => `<summary><span class="stage-index">${number(i)}</span>
    <span class="stage-title">${escapeHTML(label)}</span><span class="stage-completed">${count}</span>${chevron}</summary>`;

  function journey({ picks, chapter }) {
    const suggested = [...picks].map(([guide, reasons]) => link(guide, reasons.join(' · '))).join('');
    return `<div class="buy-spread">
      <div class="buy-side">${suggested ? `<h2>Suggested reading</h2>${suggested}` :
        `<h2>Start here</h2>${link(chapters[0].guides[0])}<a class="buy-link" href="#buying/checklist">Buying checklist${arrow}</a>`}
        <a class="buy-link" href="#buying/tools">Compare monthly payments${arrow}</a>
      </div>
      <div>${chapters.map((item, i) => `<details class="stage" ${item === chapter ? 'open' : ''}>
        ${summary(item.label, i)}${item.guides.map(guide => link(guide)).join('')}</details>`).join('')}</div>
    </div>`;
  }

  const count = group => group.tasks.filter(task => done.has(task.id)).length + ' / ' + group.tasks.length;
  function checklist({ groups }) {
    return `<div class="buy-spread"><div class="buy-side"><h2>Buying checklist</h2>
      <div class="checklist-progress"><progress aria-label="Buying checklist" value="${done.size}" max="${ids.size}"></progress>
      <span class="buy-progress">${done.size} / ${ids.size}</span></div>
      <p>Progress is stored in this browser.</p></div>
      <div>${groups.map((group,i) => `<details class="stage" data-group="${group.id}" ${i === 0 ? 'open' : ''}>
        ${summary(group.name, i, count(group))}<div class="stage-tasks">${group.tasks.map(task => {
          const guide = articles.get(task.ref);
          return `<div class="task-row"><label><input type="checkbox" value="${task.id}" ${done.has(task.id) ? 'checked' : ''}>
            <span class="guide-title">${escapeHTML(task.label)}</span></label>
            <a class="icon-button" href="#guide/${guide.id}" aria-label="${escapeHTML(guide.title.en)}">${arrow}</a></div>`;
        }).join('')}</div></details>`).join('')}</div></div>`;
  }

  hub.addEventListener('change', ({target}) => {
    if (!ids.has(target.value)) return;
    if (target.checked) done.add(target.value);
    else done.delete(target.value);
    storage.set(key, JSON.stringify([...done]));
    const row = target.closest('details');
    row.querySelector('.stage-completed').textContent = count(checklistGroups.find(group => group.id === row.dataset.group));
    hub.querySelector('progress').value = done.size;
    hub.querySelector('.buy-progress').textContent = done.size + ' / ' + ids.size;
    announce(done.size + ' of ' + ids.size + ' buying tasks complete');
  });

  function content() {
    switch (section) {
      case 'buying/guides':
        return `<div class="buy-index">${chapters.map(item => `<section><h2>${item.label}</h2>${item.guides.map(guide => link(guide)).join('')}</section>`).join('')}</div>`;
      case 'buying/checklist': return checklist(plan(answers));
      case 'buying/terms': return '<h2>Dutch terms</h2>' + termRows(buyingTerms);
      case 'buying/tools':
        return `${paymentForm}<div class="buy-spread"><div class="buy-side"><h2>In preparation</h2></div><div>${tools.filter(tool => tool.id !== 'CALC-MONTHLY-PAYMENT').map((tool,i) =>
          `<details class="stage">${summary(tool.name, i)}<p>${tool.inputs}</p>${link(tool.guide)}</details>`).join('')}</div></div>`;
      default: return journey(plan(answers));
    }
  }

  function render(page) {
    if (dialog.open) dialog.close();
    section = page;
    edit.hidden = !['topic/mortgage', 'buying/checklist'].includes(section);
    if (!section) {
      hub.replaceChildren();
      return;
    }
    edit.textContent = Object.keys(answers).length ? 'Edit answers' : 'Personalise your guide';
    hub.innerHTML = `<nav class="buy-nav" aria-label="Buying a home">${[...pages].map(([path,label]) =>
      `<a href="#${path}" ${path === section ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>${content()}`;
    if (page === 'buying/tools') bindPayments(hub.querySelector('.payments'));
  }

  edit.addEventListener('click', () => {
    dialog.innerHTML = `<form>
      <header><h2 id="buyer-question">Personalise your guide</h2><button class="icon-button" type="button" aria-label="Close">×</button></header>
      <p>Every question is optional. Reloading clears your answers.</p>
      ${questions.map(({id,title,options}) => `<fieldset><legend>${title}</legend>
        ${options.map(([label], i) => `<label><input type="radio" name="${id}" value="${i}" ${answers[id] === i ? 'checked' : ''}>${label}</label>`).join('')}
        <label><input type="radio" name="${id}" value="" ${answers[id] === undefined ? 'checked' : ''}>Skip</label></fieldset>`).join('')}
      <footer><button type="button" class="text-button">Clear all</button><button type="submit">Apply answers</button></footer></form>`;
    dialog.querySelector('header button').onclick = () => dialog.close();
    dialog.querySelector('.text-button').onclick = () => {
      answers = {};
      render(section);
      announce('Answers cleared');
    };
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('submit', event => {
    event.preventDefault();
    answers = {};
    for (const [id,value] of new FormData(event.target)) {
      if (value !== '') answers[id] = Number(value);
    }
    render(section);
    if (section === 'topic/mortgage') {
      const heading = hub.querySelector('h2');
      heading.tabIndex = -1;
      heading.focus();
    } else announce('Buying checklist updated');
  });
  dialog.addEventListener('close', () => { if (!dialog.open) dialog.replaceChildren(); });
  return {render};
}

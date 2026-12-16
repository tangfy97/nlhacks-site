import { chapters, article } from './buyer-model.js';
import { passages, checkpoints } from './buying-flow.js';
import { buyingSteps } from './buying-steps.js';

export const stepHash = index => index === 0 ? '#topic/mortgage' : '#buying/step/' + (index + 1);
export const stepFor = id => chapters.findIndex(c => c.guides.some(g => g.id === id));

export function renderReader(index, answers, done, esc) {
  const steps = buyingSteps(answers);
  const {title,actions,trap,links,guide} = steps[index];
  const next = index+1;
  const current = actions.find(item => !done.has(item.id)) ?? actions[0];
  const more = article(guide);
  return `<div class="walk" data-step="${index}">
    <nav class="walk-track" aria-label="Buying steps">
      ${steps.map(({label},i)=> `<a href="${stepHash(i)}" aria-label="Step ${i+1}, ${label}" ${i === index ? 'aria-current="step"' : ''}>
        <span>${String(i+1).padStart(2,'0')}</span><b>${label}</b></a>`).join('')}
      <i aria-hidden="true" style="--progress:${next/steps.length}"></i>
    </nav>
    <div class="walk-body">
      <section class="walk-copy" aria-labelledby="walk-title">
        <h2 tabindex="-1" id="walk-title">${esc(title)}</h2>
        ${actions.map(item => `<div class="walk-task">
          <label><input type="checkbox" value="${item.id}" ${done.has(item.id) ? 'checked' : ''} aria-label="${esc(item.label)}"></label>
          <details name="step-tasks" ${item === current ? 'open' : ''}>
            <summary>${esc(item.label)}</summary>
            <div class="walk-instructions"><p>${esc(item.how)}</p>
            <p><strong>Prepare</strong> ${esc(item.documents)}</p></div>
          </details>
        </div>`).join('')}
      </section>
      <aside class="walk-resources">
        <h3>Where to go</h3>
        ${links.map(({provider,label,url}) => `<a href="${esc(url)}" ${url.startsWith('https:') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
          <span>${esc(label)} <small>${esc(provider)}</small></span><span aria-hidden="true">${url.startsWith('https:') ? '↗' : '→'}</span></a>`).join('')}
        <div class="walk-tip"><h3>Watch out</h3><p>${esc(trap)}</p></div>
        <a class="step-more" href="#guide/${more.id}">${esc(more.title.en)} <span aria-hidden="true">→</span></a>
      </aside>
    </div>
    <div class="walk-actions">
      ${index ? `<a href="${stepHash(index-1)}">← Back</a>` : '<a href="#buying/guides">All topics</a>'}
      <a class="walk-next" href="${next < steps.length ? stepHash(next) : '#buying/checklist'}">${next < steps.length ? 'Next · ' + steps[next].label : 'Open checklist'} <span>→</span></a>
    </div>
  </div>`;
}

export function renderTopic(guide, helpers, returnStep = stepFor(guide.id)) {
  const {escapeHTML:esc, saved, bookmark, guideTerms, termRows} = helpers;
  const {id,ref,sections,sources,title} = guide;
  const chapter = chapters[stepFor(id)];
  const other = chapter.guides.filter(g=>g.id !== id);
  return `<header><span>${chapter.label}</span><button type="button" class="icon-button save-button" aria-label="Bookmark ${esc(title.en)}" aria-pressed="${saved.has(id)}" data-save="${id}">${bookmark}</button>
    <button type="button" class="icon-button" data-dismiss aria-label="Close">×</button></header>
    <h2 id="topic-heading" tabindex="-1">${esc(title.en)}</h2>
    ${passages[ref] ? `<p>${esc(passages[ref])}</p>` : ''}
    ${sections.map(({title,body})=>`<h3>${esc(title)}</h3><p>${esc(body)}</p>`).join('')}
    ${(checkpoints[ref] ?? []).map(([title,text])=>`<h3>${esc(title)}</h3><p>${esc(text)}</p>`).join('')}
    <details><summary>Dutch terms</summary>${termRows(guideTerms.get(id))}</details>
    <details><summary>Sources</summary>${sources.map(source=>`<a href="${esc(source.url)}">${esc(source.name)} ↗</a>`).join('')}</details>
    <h3>In this step</h3>${other.map(g=>`<a href="#guide/${g.id}">${esc(g.title.en)}</a>`).join('')}
    <footer><button type="button" data-dismiss>Return to step ${returnStep+1}</button></footer>`;
}

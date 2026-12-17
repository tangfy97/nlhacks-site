import { chapters } from './buyer-model.js';
import { passages, checkpoints } from './buying-flow.js';
import { back, text } from './flow-ui.js';

export function renderLibrary() {
  return `<a class="library-back" href="#topic/mortgage">${back}Buying a home</a>
    <h2 tabindex="-1" class="flow-heading">All guides</h2>
    <div class="library">${chapters.map(({label, guides}, i) => `<section data-chapter="${i}"><h3 tabindex="-1">${label}</h3>
      <ul>${guides.map(guide => `<li><a href="#guide/${guide.id}">${text(guide.title.en)}</a></li>`).join('')}</ul></section>`).join('')}</div>`;
}

export function renderTopic(guide, helpers) {
  const {escapeHTML:esc, saved, bookmark, guideTerms, termRows} = helpers;
  const {id,ref,sections,sources,title} = guide;
  const index = chapters.findIndex(chapter => chapter.guides.includes(guide));
  const {label, guides} = chapters[index];
  return `<header><a href="#buying/guides/${index + 1}">${label} guides</a><button type="button" class="icon-button save-button" aria-label="Bookmark ${esc(title.en)}" aria-pressed="${saved.has(id)}" data-save="${id}">${bookmark}</button>
    <button type="button" class="icon-button" data-dismiss aria-label="Close">×</button></header>
    <h2 id="topic-heading" tabindex="-1">${text(title.en)}</h2>
    ${passages[ref] ? `<p>${text(passages[ref])}</p>` : ''}
    ${sections.map(({title,body})=>`<h3>${text(title)}</h3><p>${text(body)}</p>`).join('')}
    ${(checkpoints[ref] ?? []).map(([title,body])=>`<h3>${text(title)}</h3><p>${text(body)}</p>`).join('')}
    <details><summary>Dutch terms</summary>${termRows(guideTerms.get(id))}</details>
    <details><summary>Sources</summary>${sources.map(source=>`<a href="${esc(source.url)}">${text(source.name)} ↗</a>`).join('')}</details>
    <details><summary>More ${label.toLowerCase()} guides</summary>${guides.filter(item => item !== guide).map(item=>`<a href="#guide/${item.id}">${text(item.title.en)}</a>`).join('')}</details>`;
}

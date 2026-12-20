// Small parts that more than one tool uses.
import { svg } from '../flow-ui.js';
import { enter, swap } from '../motion.js';

export const euro = (value, digits = 0) => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits}).format(value).replace('-', '−');

const tick = svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>');
/** A tick for a moment, in the place of the icon that was pressed. */
export function flash(button, done = 'Copied') {
  if (button.dataset.done !== undefined) return;
  button.dataset.done = '';
  if (button.matches('.icon-button')) {
    const icon = button.firstElementChild;
    button.insertAdjacentHTML('beforeend', tick);
    const mark = button.lastElementChild;
    swap(icon, mark);
    setTimeout(() => { swap(mark, icon); setTimeout(() => { mark.remove(); delete button.dataset.done; }, 300); }, 1600);
    return;
  }
  const old = button.innerHTML;
  // The button keeps its width, so the ones beside it stay where they are.
  button.style.minWidth = `${button.getBoundingClientRect().width}px`;
  const write = html => { button.innerHTML = `<span>${html}</span>`; enter(button.firstElementChild, 4); };
  write(`${tick} ${done}`);
  setTimeout(() => { write(old); button.innerHTML = old; button.style.minWidth = ''; delete button.dataset.done; }, 1600);
}
async function toClipboard(value) {
  try { await navigator.clipboard.writeText(value); return true; } catch { return false; }
}
/** Copies, and shows whether it worked. A browser can refuse: then it says so under `after`. */
export async function copyFrom(button, value, {announce, done, failed, after}) {
  after.parentElement.querySelector('.copy-failed')?.remove();
  const worked = await toClipboard(value);
  if (worked) flash(button);
  else after.insertAdjacentHTML('afterend', `<p class="copy-failed">${failed}</p>`);
  announce(worked ? done : failed);
}

/** Says what is wrong with an answer, right under it. Without `message` the answer is fine again. */
export function fault(input, message, {after = input, announce}) {
  const id = input.name + '-fault';
  let line = document.getElementById(id);
  if (!message) { line?.remove(); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
  if (!line) { line = Object.assign(document.createElement('span'), {id, className: 'fault'}); after.after(line); }
  if (line.textContent === message) return;
  line.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', id);
  announce(message);
}

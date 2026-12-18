// Small parts that more than one tool uses.
import { svg } from '../flow-ui.js';

export const euro = (value, digits = 0) => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits}).format(value).replace('-', '−');

const tick = svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>');
/** A tick for a moment, in the place of the icon that was pressed. */
export function flash(button) {
  if (button.dataset.done !== undefined) return;
  const old = button.innerHTML;
  button.dataset.done = '';
  button.innerHTML = button.matches('.icon-button') ? tick : `${tick} Copied`;
  setTimeout(() => { button.innerHTML = old; delete button.dataset.done; }, 1600);
}
export async function toClipboard(value) {
  try { await navigator.clipboard.writeText(value); return true; } catch { return false; }
}

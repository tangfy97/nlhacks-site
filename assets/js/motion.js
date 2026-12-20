// Movement that shows where something came from. Everything here changes the page
// first and animates the result, so it works the same when nothing moves.
const ease = 'cubic-bezier(.2,0,0,1)';
export const moves = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Something new in place: it settles into position from a few pixels away. */
export function enter(element, from = 8) {
  if (element && moves()) element.animate([{opacity: 0, translate: `0 ${from}px`}, {opacity: 1, translate: '0 0'}], {duration: 240, easing: ease});
}

/** The next card of a deck comes in from the side it was asked from. */
export function slide(element, direction) {
  if (element && moves()) element.animate([{opacity: 0, translate: `${direction * 24}px 0`}, {opacity: 1, translate: '0 0'}], {duration: 280, easing: ease});
}

/** Draws the eye to something that was already there, such as a hack someone linked to. */
export function glow(element) {
  if (element) element.animate([{backgroundColor: 'var(--lead)'}, {backgroundColor: 'var(--lead)', offset: .4}, {backgroundColor: 'var(--page)'}], {duration: 1600, easing: 'ease-out'});
}

/** A boat comes in from the side. */
export function moor(element) {
  if (moves()) element.animate([{translate: '72px 0'}, {translate: '0 0'}], {duration: 800, easing: ease});
}

/** Changes a list. What stays slides to its new place and what is new lights up. */
export function reflow(root, selector, update) {
  const items = () => [...root.querySelectorAll(selector)].map(item => [item.dataset.key ?? item.textContent, item]);
  if (!moves()) { update(); return; }
  // Measured with any movement still running, so a quick second answer takes over from there.
  const before = new Map(items().map(([key, item]) => [key, item.getBoundingClientRect().top]));
  update();
  if (!before.size) return;
  const seen = top => top > -100 && top < innerHeight;
  for (const [item, key, top] of items().map(([key, item]) => [item, key, item.getBoundingClientRect().top])) {
    const old = before.get(key);
    if (old === undefined) {
      enter(item);
      item.animate([{backgroundColor: 'var(--lead)'}, {backgroundColor: 'var(--lead)', offset: .4}, {backgroundColor: 'transparent'}], {duration: 1400, easing: 'ease-out'});
    } else if (Math.abs(old - top) > 1 && (seen(old) || seen(top))) {
      item.animate([{translate: `0 ${old - top}px`}, {translate: '0 0'}], {duration: 320, easing: ease});
    }
  }
}

/** Changes what is inside an element and lets its height follow. */
export function resize(element, update) {
  const from = element.getBoundingClientRect().height;
  update();
  if (!moves()) return;
  element.getAnimations().forEach(animation => animation.cancel());
  const to = element.getBoundingClientRect().height;
  if (from !== to) element.animate([{height: `${from}px`, overflow: 'clip'}, {height: `${to}px`, overflow: 'clip'}], {duration: 300, easing: ease});
  enter(element.firstElementChild, 4);
}

const rolled = new WeakMap();
/**
 * Writes text with a number in it. Each digit that changes rolls to its new value, up or down
 * with the number. A change that follows at once, as with a slider, is written without rolling.
 */
export function count(element, text) {
  const old = element.textContent;
  if (old === text) return;
  const quick = performance.now() - (rolled.get(element) ?? -1000) < 400;
  rolled.set(element, performance.now());
  element.textContent = text;
  const [was, now] = [old, text].map(value => value.match(/\d[\d,]*/));
  if (!was || !now || quick || !moves()) return;
  const value = ([digits]) => Number(digits.replaceAll(',', ''));
  if (value(was) === value(now)) return;
  const step = value(now) > value(was) ? 1 : -1;
  // Digits keep their place from the right: units roll over units.
  const digits = [...now[0]].map((digit, index) => {
    const before = was[0].at(index - now[0].length) ?? '';
    return digit === before || digit === ',' ? digit : `<span class="count"><span data-old="${before}">${digit}</span></span>`;
  }).join('');
  element.replaceChildren(text.slice(0, now.index), document.createRange().createContextualFragment(digits), text.slice(now.index + now[0].length));
  element.style.setProperty('--old', `${-100 * step}%`);
  const rolls = [...element.querySelectorAll('[data-old]')].map(digit => digit.animate([{translate: `0 ${100 * step}%`}, {translate: '0 0'}], {duration: 420, easing: ease}).finished);
  // Then it is plain text again, which a screen reader says as one number.
  Promise.all(rolls).then(() => { if (element.querySelector('.count')) element.textContent = text; }, () => {});
}

/** One icon makes way for another in the same place. */
export function swap(old, next) {
  const [small, full] = [{opacity: 0, scale: .25, filter: 'blur(4px)'}, {opacity: 1, scale: 1, filter: 'blur(0)'}];
  old.style.opacity = 0;
  next.style.opacity = '';
  if (!moves()) return;
  old.animate([full, small], {duration: 200, easing: ease});
  next.animate([small, full], {duration: 300, easing: ease});
}

/**
 * A window grows out of the words that opened it, and goes back into them. `words` are the
 * same words in the window. Closing halfway starts from where the window is.
 */
export function grow(window, words, origin, opening) {
  if (!moves()) return;
  const now = window.getBoundingClientRect();
  window.getAnimations().filter(({id}) => id === 'grow').forEach(animation => animation.cancel());
  // The words themselves, not the box they stand in, which can be much wider.
  const around = element => { const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect(); };
  const rest = window.getBoundingClientRect();
  const [large, small] = [words, origin].map(around);
  if (!rest.width || !small.width) return;
  const size = element => parseFloat(getComputedStyle(element).fontSize);
  const scale = size(origin) / size(words);
  const middle = ({left, top, width, height}) => [left + width / 2, top + height / 2];
  const [[x, y], [fromX, fromY]] = [middle(small), middle(large)];
  const away = {translate: `${x - rest.left - (fromX - rest.left) * scale}px ${y - rest.top - (fromY - rest.top) * scale}px`, scale};
  const here = {translate: `${now.left - rest.left}px ${now.top - rest.top}px`, scale: now.width / rest.width};
  const frames = opening ? [away, {translate: '0 0', scale: 1}] : [here, away];
  window.animate(frames.map(frame => ({...frame, transformOrigin: '0 0'})), {id: 'grow', duration: opening ? 400 : 250, easing: ease, fill: opening ? 'none' : 'forwards'});
}

let pending = () => {};
let current;

/**
 * Goes to another page. `from` and `to` find the same title on both pages,
 * which then travels between them. `update` draws the new page.
 */
export function turn(update, {from, to, back = false} = {}) {
  pending();
  if (!moves() || !document.startViewTransition || document.hidden) { update(); return; }
  current?.skipTransition();
  let drawn = false;
  let target;
  const start = onScreen(from) ? from : undefined;
  name(start, 'title');
  pending = () => {
    if (drawn) return;
    drawn = true;
    update();
    name(start, '');
    if (scrollY) delete document.documentElement.dataset.top;
    target = start && to?.();
    if (onScreen(target)) name(target, 'title');
  };
  // The header only takes part when both pages show it.
  document.documentElement.toggleAttribute('data-top', !scrollY);
  document.documentElement.dataset.turn = back ? 'back' : 'forward';
  const transition = current = document.startViewTransition(pending);
  transition.ready.catch(() => { /* Skipped for a newer one, or the window was hidden. */ });
  transition.finished.catch(() => {}).then(() => {
    name(target, '');
    if (current === transition) { current = undefined; delete document.documentElement.dataset.turn; delete document.documentElement.dataset.top; }
  });
}

function name(element, value) { if (element) element.style.viewTransitionName = value; }

// A title of several lines would stretch, and one out of sight would fly in from nowhere.
function onScreen(element) {
  if (!element?.checkVisibility()) return false;
  const {top, bottom, height} = element.getBoundingClientRect();
  return bottom > 0 && top < innerHeight && height < parseFloat(getComputedStyle(element).fontSize) * 2;
}

// Light or dark. Without a choice the page follows the system. A choice stays in
// this browser, and choosing what the system shows clears it again. Runs in <head>,
// before the page is drawn, so it never flashes the other colours.
(() => {
  const key = 'nlhacks-theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const apply = () => {
    const theme = read();
    if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
    else delete root.dataset.theme;
  };
  const dark = () => (root.dataset.theme ?? (system.matches ? 'dark' : 'light')) === 'dark';
  const show = () => document.querySelectorAll('.theme-toggle').forEach(button => {
    button.setAttribute('aria-pressed', String(dark()));
  });
  apply();
  // The button shows only where this script runs.
  root.setAttribute('data-switch', '');
  addEventListener('DOMContentLoaded', show);
  system.addEventListener('change', show);
  addEventListener('storage', event => { if (event.key === key) { apply(); show(); } });
  addEventListener('click', event => {
    if (!event.target.closest?.('.theme-toggle')) return;
    // A choice that matches the system is no choice: the page follows the system again.
    const next = dark() ? 'light' : 'dark';
    const chosen = next === (system.matches ? 'dark' : 'light') ? null : next;
    try { chosen ? localStorage.setItem(key, chosen) : localStorage.removeItem(key); } catch {}
    // Without transitions, every colour changes in the same frame.
    root.classList.add('theme-switching');
    if (chosen) root.dataset.theme = chosen; else delete root.dataset.theme;
    show();
    getComputedStyle(root).color;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
  });
})();

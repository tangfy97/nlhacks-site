// The Save button on the page of a guide. Without JavaScript there is nowhere to
// keep a guide, so the button only shows once this runs. Same key as app.js.
(() => {
  const button = document.querySelector('[data-guide]');
  const key = 'nlhacks-saved';
  const read = () => { const value = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(value) ? value : []; };
  const show = () => {
    const saved = read().includes(button.dataset.guide);
    button.textContent = saved ? 'Remove from saved' : 'Save';
    button.setAttribute('aria-pressed', String(saved));
  };
  try { show(); } catch { return; }
  button.hidden = false;
  button.addEventListener('click', () => {
    const { guide } = button.dataset;
    const saved = read();
    localStorage.setItem(key, JSON.stringify(saved.includes(guide) ? saved.filter(id => id !== guide) : [...saved, guide]));
    show();
  });
  addEventListener('storage', show);
  addEventListener('pageshow', show);
})();

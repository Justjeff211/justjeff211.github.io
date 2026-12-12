// Apply the saved preference before the first paint.
(function () {
  const root = document.documentElement;
  const key = 'mll-theme';
  const system = matchMedia('(prefers-color-scheme: light)');
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  function render() {
    const light = preference === 'light' || (preference !== 'dark' && system.matches);
    root.dataset.theme = light ? 'light' : 'dark';
    const control = document.querySelector('[data-theme-toggle]');
    if (!control) return;
    const action = light ? 'Switch to night mode' : 'Switch to day mode';
    control.title = action;
    control.setAttribute('aria-label', action);
    control.hidden = false;
  }
  render();
  system.addEventListener('change', render);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      preference = event.newValue;
      render();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    render();
    document.querySelector('[data-theme-toggle]').addEventListener('click', () => {
      preference = root.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(key, preference); } catch {}
      render();
    });
  });
})();

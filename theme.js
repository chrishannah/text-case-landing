(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const read = (key, choices) => {
    try {
      const value = localStorage.getItem('text-case-' + key);
      if (choices.includes(value)) return value;
    } catch { /* Storage can be disabled in private windows. */ }
    return choices[0];
  };
  const themes = ['signature', 'plum', 'ember', 'woodland'];
  let theme = read('theme', themes);
  let mode = read('appearance', ['system', 'light', 'dark']);
  function paint() {
    const night = mode === 'dark' || (mode === 'system' && dark.matches);
    root.dataset.theme = theme;
    root.dataset.appearance = mode;
    root.toggleAttribute('data-dark', night);
    document.querySelectorAll('[data-choice]').forEach(el =>
      el.setAttribute('aria-pressed', el.dataset.choice === theme));
    document.querySelectorAll('[data-look]').forEach(el =>
      el.setAttribute('aria-pressed', el.dataset.look === mode));
    document.querySelectorAll('[data-theme-image]').forEach(el => {
      const phone = el.dataset.themeImage === 'phone';
      const light = night ? 'dark' : 'light';
      el.src = 'assets/studio/screens/' + (phone ? 'phone-' : '') + theme + '-' + light + '.webp';
      el.alt = theme[0].toUpperCase() + theme.slice(1) + ' ' + light + ' theme on ' + (phone ? 'iPhone' : 'iPad');
    });
    const icon = document.querySelector('header .mark img');
    if (icon) {
      const prefix = icon.getAttribute('src').split('assets/')[0];
      icon.src = prefix + 'assets/aa-' + theme[0].toUpperCase() + theme.slice(1) + '.png';
    }
    const themeSelect = document.querySelector('select[data-theme]');
    const modeSelect = document.querySelector('select[data-mode]');
    if (themeSelect) themeSelect.value = theme;
    if (modeSelect) modeSelect.value = mode;
  }
  function update(newTheme, newMode) {
    theme = newTheme || theme;
    mode = newMode || mode;
    paint();
    try {
      localStorage.setItem('text-case-theme', theme);
      localStorage.setItem('text-case-appearance', mode);
    } catch { /* The current visit still reflects the choice. */ }
  }
  paint();
  dark.addEventListener('change', paint);
  document.addEventListener('DOMContentLoaded', () => {
    paint();
    document.querySelectorAll('[data-choice],[data-look]').forEach(el => {
      el.addEventListener('click', () => update(el.dataset.choice, el.dataset.look));
    });
    document.querySelector('select[data-theme]').addEventListener('change', e => update(e.target.value));
    document.querySelector('select[data-mode]').addEventListener('change', e => update(null, e.target.value));
  });
})();

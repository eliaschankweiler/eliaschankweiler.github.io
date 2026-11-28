(() => {
  const root = document.documentElement;
  const storageKey = 'portfolio-theme';

  try {
    if (localStorage.getItem(storageKey) === 'light') {
      root.dataset.theme = 'light';
    }
  } catch {
    // Bei gesperrtem Speicher gilt weiterhin das Standard-Theme.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    const updateToggle = () => {
      toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
    };

    updateToggle();
    toggle.hidden = false;

    toggle.addEventListener('click', () => {
      const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = theme;
      updateToggle();

      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // Der Wechsel funktioniert auch ohne dauerhafte Speicherung.
      }
    });
  });
})();

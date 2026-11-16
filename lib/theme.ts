const themeStorageKey = 'theme'
const themeChangeEventName = 'themechange'

export const themeBootScript = `(() => {
  const storageKey = ${JSON.stringify(themeStorageKey)};
  const themeChangeEventName = ${JSON.stringify(themeChangeEventName)};
  const root = document.documentElement;
  const darkQuery = '(prefers-color-scheme: dark)';
  const themeValues = ['light', 'dark', 'system'];

  const getThemePreference = () => {
    try {
      const storedPreference = localStorage.getItem(storageKey);
      return themeValues.includes(storedPreference) ? storedPreference : 'system';
    } catch {
      return 'system';
    }
  };

  const getResolvedTheme = (preference) =>
    preference === 'system'
      ? (window.matchMedia(darkQuery).matches ? 'dark' : 'light')
      : preference;

  const applyThemePreference = (preference) => {
    const resolvedTheme = getResolvedTheme(preference);
    root.dataset.themePreference = preference;
    root.classList.remove('light', 'dark');
    root.classList.add(resolvedTheme);
    root.style.colorScheme = resolvedTheme;
    window.dispatchEvent(new CustomEvent(themeChangeEventName));
  };

  const setThemePreference = (preference) => {
    try {
      localStorage.setItem(storageKey, preference);
    } catch {}

    applyThemePreference(preference);
  };

  applyThemePreference(getThemePreference());

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const toggle = target.closest('[data-theme-toggle]');
    if (!(toggle instanceof HTMLButtonElement) || toggle.disabled) return;

    event.preventDefault();
    setThemePreference(root.classList.contains('dark') ? 'light' : 'dark');
  });

  window.addEventListener('storage', (event) => {
    if (event.key && event.key !== storageKey) return;
    applyThemePreference(getThemePreference());
  });

  window.matchMedia(darkQuery).addEventListener('change', () => {
    if (getThemePreference() !== 'system') return;
    applyThemePreference('system');
  });
})();`

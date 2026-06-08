export type AppTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'communium-theme';

export function getInitialThemeScript() {
  return `(() => {
    try {
      const storageKey = '${THEME_STORAGE_KEY}';
      const resolveTheme = () => {
        const stored = window.localStorage.getItem(storageKey);
        return stored === 'dark' || stored === 'light'
          ? stored
          : window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
      };
      const theme = resolveTheme();
      const root = document.documentElement;
      root.dataset.theme = theme;
      root.style.colorScheme = theme;
    } catch (error) {
      document.documentElement.dataset.theme = 'light';
      document.documentElement.style.colorScheme = 'light';
    }
  })();`;
}

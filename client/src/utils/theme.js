const THEME_STORAGE_KEY = 'campus-marketplace-theme';
const DEFAULT_THEME = 'light';

export function getStoredTheme() {
  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  return storedTheme === 'dark' ? 'dark' : DEFAULT_THEME;
}

export function applyTheme(theme) {
  const nextTheme = theme === 'dark' ? 'dark' : DEFAULT_THEME;
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  return nextTheme;
}

export function initializeTheme() {
  applyTheme(getStoredTheme());
}

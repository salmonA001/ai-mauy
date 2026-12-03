import { createPersistentStore } from '../lib/store';

export type ThemePreference = 'light' | 'dark' | 'system';

export const themeStore = createPersistentStore<ThemePreference>('theme', 'system');

const darkQuery = matchMedia('(prefers-color-scheme: dark)');

function applyTheme() {
  const pref = themeStore.get();
  const dark = pref === 'dark' || (pref === 'system' && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

/** Keep `<html data-theme>` in sync with the stored preference and the OS setting. */
export function initTheme(): void {
  applyTheme();
  themeStore.subscribe(applyTheme);
  darkQuery.addEventListener('change', applyTheme);
}

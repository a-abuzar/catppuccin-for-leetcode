import type { ResolvedThemeState, ThemeSettings } from '../shared/types.js';
import { LOCAL_CACHE_KEY, resolveThemeState, sanitizeSettings } from '../shared/settings.js';

export const THEME_ATTRS = {
  flavor: 'data-ctp-flavor',
  accent: 'data-ctp-accent',
  monaco: 'data-ctp-monaco',
  difficulty: 'data-ctp-difficulty',
  scrollbars: 'data-ctp-scrollbars',
  brand: 'data-ctp-brand',
} as const;

/**
 * Detects whether LeetCode or the host OS prefers dark mode.
 */
export function detectEnvironmentDark(
  root: HTMLElement,
  matchMedia?: typeof window.matchMedia,
): boolean {
  if (root.classList.contains('dark')) {
    return true;
  }
  if (root.classList.contains('light')) {
    return false;
  }
  if (matchMedia) {
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return true;
}

/**
 * Applies or clears Catppuccin `data-ctp-*` attributes on the document root element.
 */
export function applyThemeStateToRoot(root: HTMLElement, state: ResolvedThemeState): void {
  if (!state.active) {
    root.removeAttribute(THEME_ATTRS.flavor);
    root.removeAttribute(THEME_ATTRS.accent);
    root.removeAttribute(THEME_ATTRS.monaco);
    root.removeAttribute(THEME_ATTRS.difficulty);
    root.removeAttribute(THEME_ATTRS.scrollbars);
    root.removeAttribute(THEME_ATTRS.brand);
    return;
  }

  root.setAttribute(THEME_ATTRS.flavor, state.flavor);
  root.setAttribute(THEME_ATTRS.accent, state.accent);
  root.setAttribute(THEME_ATTRS.monaco, String(state.themeMonaco));
  root.setAttribute(THEME_ATTRS.difficulty, String(state.catppuccinDifficulty));
  root.setAttribute(THEME_ATTRS.scrollbars, String(state.customScrollbars));
  root.setAttribute(THEME_ATTRS.brand, String(state.accentBrand));
}

/**
 * Reads cached settings synchronously from localStorage to prevent flash of unstyled content.
 */
export function readCachedSettings(storage: Pick<Storage, 'getItem'> | null): ThemeSettings | null {
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(LOCAL_CACHE_KEY);
    if (!raw) {
      return null;
    }
    return sanitizeSettings(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

/**
 * Writes validated settings to localStorage for synchronous startup on subsequent loads.
 */
export function writeCachedSettings(
  storage: Pick<Storage, 'setItem'> | null,
  settings: ThemeSettings,
): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(LOCAL_CACHE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode access errors.
  }
}

/**
 * Computes and applies the resolved theme state to the target root element.
 */
export function syncRootTheme(
  root: HTMLElement,
  settings: ThemeSettings,
  matchMedia?: typeof window.matchMedia,
): ResolvedThemeState {
  const envDark = detectEnvironmentDark(root, matchMedia);
  const resolved = resolveThemeState(settings, envDark);
  applyThemeStateToRoot(root, resolved);
  return resolved;
}

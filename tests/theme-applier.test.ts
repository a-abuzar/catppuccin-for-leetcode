import { describe, expect, it, vi } from 'vitest';
import {
  applyThemeStateToRoot,
  detectEnvironmentDark,
  readCachedSettings,
  syncRootTheme,
  THEME_ATTRS,
  writeCachedSettings,
} from '../src/content/theme-applier.js';
import { DEFAULT_SETTINGS, LOCAL_CACHE_KEY } from '../src/shared/settings.js';

describe('theme applier', () => {
  it('detects dark mode from root classes and falls back to matchMedia', () => {
    const root = document.createElement('html');
    root.classList.add('dark');
    expect(detectEnvironmentDark(root)).toBe(true);

    root.classList.remove('dark');
    root.classList.add('light');
    expect(detectEnvironmentDark(root)).toBe(false);

    root.classList.remove('light');
    const mockMatch: typeof window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    expect(detectEnvironmentDark(root, mockMatch)).toBe(false);
  });

  it('applies and removes all data-ctp-* attributes cleanly', () => {
    const root = document.createElement('html');
    root.classList.add('dark');

    const resolved = syncRootTheme(root, {
      ...DEFAULT_SETTINGS,
      flavor: 'macchiato',
      accent: 'teal',
      accentBrand: true,
    });

    expect(resolved.active).toBe(true);
    expect(root.getAttribute(THEME_ATTRS.flavor)).toBe('macchiato');
    expect(root.getAttribute(THEME_ATTRS.accent)).toBe('teal');
    expect(root.getAttribute(THEME_ATTRS.monaco)).toBe('true');
    expect(root.getAttribute(THEME_ATTRS.difficulty)).toBe('true');
    expect(root.getAttribute(THEME_ATTRS.scrollbars)).toBe('true');
    expect(root.getAttribute(THEME_ATTRS.brand)).toBe('true');

    applyThemeStateToRoot(root, { ...resolved, active: false });
    for (const attr of Object.values(THEME_ATTRS)) {
      expect(root.hasAttribute(attr)).toBe(false);
    }
  });

  it('reads and writes localStorage cache safely even on invalid data or errors', () => {
    const store = new Map<string, string>();
    const storage: Storage = {
      length: 0,
      clear: () => {
        store.clear();
      },
      getItem: (key) => store.get(key) ?? null,
      key: () => null,
      removeItem: (key) => {
        store.delete(key);
      },
      setItem: (key, val) => {
        store.set(key, val);
      },
    };

    writeCachedSettings(storage, { ...DEFAULT_SETTINGS, flavor: 'frappe', accent: 'sky' });
    expect(readCachedSettings(storage)).toEqual({
      ...DEFAULT_SETTINGS,
      flavor: 'frappe',
      accent: 'sky',
    });

    store.set(LOCAL_CACHE_KEY, '{corrupt json');
    expect(readCachedSettings(storage)).toBeNull();

    const failingStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota exceeded');
      },
    };
    expect(readCachedSettings(failingStorage)).toBeNull();
    expect(() => {
      writeCachedSettings(failingStorage, DEFAULT_SETTINGS);
    }).not.toThrow();
  });
});

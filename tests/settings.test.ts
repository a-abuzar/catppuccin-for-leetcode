import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  getNextFlavor,
  resolveThemeState,
  sanitizeSettings,
} from '../src/shared/settings.js';

describe('settings management', () => {
  it('returns defaults for null or non-object storage inputs', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings('invalid')).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });

  it('preserves valid fields while replacing invalid values with defaults', () => {
    const sanitized = sanitizeSettings({
      enabled: false,
      flavor: 'frappe',
      accent: 'sapphire',
      autoSwitch: true,
      lightFlavor: 'unknown',
      darkFlavor: 'macchiato',
      themeMonaco: 'bad-type',
      catppuccinDifficulty: false,
    });

    expect(sanitized).toEqual({
      enabled: false,
      flavor: 'frappe',
      accent: 'sapphire',
      autoSwitch: true,
      lightFlavor: 'latte',
      darkFlavor: 'macchiato',
      themeMonaco: true,
      catppuccinDifficulty: false,
      customScrollbars: true,
      accentBrand: false,
    });
  });

  it('resolves theme state for manual, auto-switch, and disabled configurations', () => {
    const autoSettings = {
      ...DEFAULT_SETTINGS,
      autoSwitch: true,
      lightFlavor: 'latte' as const,
      darkFlavor: 'frappe' as const,
    };

    expect(resolveThemeState(autoSettings, false).flavor).toBe('latte');
    expect(resolveThemeState(autoSettings, true).flavor).toBe('frappe');

    const disabled = resolveThemeState({ ...DEFAULT_SETTINGS, enabled: false }, true);
    expect(disabled.active).toBe(false);
    expect(disabled.themeMonaco).toBe(false);
    expect(disabled.catppuccinDifficulty).toBe(false);
  });

  it('cycles cleanly through all 4 flavors', () => {
    expect(getNextFlavor('latte')).toBe('frappe');
    expect(getNextFlavor('frappe')).toBe('macchiato');
    expect(getNextFlavor('macchiato')).toBe('mocha');
    expect(getNextFlavor('mocha')).toBe('latte');
  });
});

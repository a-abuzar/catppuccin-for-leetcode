import type { FlavorId, ResolvedThemeState, ThemeSettings } from '../shared/types.js';
import { isAccentColorId, isFlavorId } from '../theme/palettes.js';

export const STORAGE_KEY = 'catppuccinLeetCodeSettings';
export const LOCAL_CACHE_KEY = 'ctp-lc-settings-cache';

export const DEFAULT_SETTINGS: Readonly<ThemeSettings> = {
  enabled: true,
  flavor: 'mocha',
  accent: 'mauve',
  autoSwitch: false,
  lightFlavor: 'latte',
  darkFlavor: 'mocha',
  themeMonaco: true,
  catppuccinDifficulty: true,
  customScrollbars: true,
  accentBrand: false,
};

/**
 * Validates and normalizes arbitrary persisted settings into a safe ThemeSettings object.
 */
export function sanitizeSettings(raw: unknown): ThemeSettings {
  if (typeof raw !== 'object' || raw === null) {
    return { ...DEFAULT_SETTINGS };
  }

  const input = raw as Record<string, unknown>;
  const lightCandidate: FlavorId = isFlavorId(input.lightFlavor)
    ? input.lightFlavor
    : DEFAULT_SETTINGS.lightFlavor;
  const darkCandidate: FlavorId = isFlavorId(input.darkFlavor)
    ? input.darkFlavor
    : DEFAULT_SETTINGS.darkFlavor;

  return {
    enabled: typeof input.enabled === 'boolean' ? input.enabled : DEFAULT_SETTINGS.enabled,
    flavor: isFlavorId(input.flavor) ? input.flavor : DEFAULT_SETTINGS.flavor,
    accent: isAccentColorId(input.accent) ? input.accent : DEFAULT_SETTINGS.accent,
    autoSwitch:
      typeof input.autoSwitch === 'boolean' ? input.autoSwitch : DEFAULT_SETTINGS.autoSwitch,
    lightFlavor: lightCandidate,
    darkFlavor: darkCandidate,
    themeMonaco:
      typeof input.themeMonaco === 'boolean' ? input.themeMonaco : DEFAULT_SETTINGS.themeMonaco,
    catppuccinDifficulty:
      typeof input.catppuccinDifficulty === 'boolean'
        ? input.catppuccinDifficulty
        : DEFAULT_SETTINGS.catppuccinDifficulty,
    customScrollbars:
      typeof input.customScrollbars === 'boolean'
        ? input.customScrollbars
        : DEFAULT_SETTINGS.customScrollbars,
    accentBrand:
      typeof input.accentBrand === 'boolean' ? input.accentBrand : DEFAULT_SETTINGS.accentBrand,
  };
}

/**
 * Resolves effective theme state given user preferences and current page/system dark mode.
 */
export function resolveThemeState(
  settings: ThemeSettings,
  environmentIsDark: boolean,
): ResolvedThemeState {
  const effectiveFlavor = settings.autoSwitch
    ? environmentIsDark
      ? settings.darkFlavor
      : settings.lightFlavor
    : settings.flavor;

  return {
    active: settings.enabled,
    flavor: effectiveFlavor,
    accent: settings.accent,
    themeMonaco: settings.enabled && settings.themeMonaco,
    catppuccinDifficulty: settings.enabled && settings.catppuccinDifficulty,
    customScrollbars: settings.enabled && settings.customScrollbars,
    accentBrand: settings.enabled && settings.accentBrand,
  };
}

/**
 * Cycles through the 4 Catppuccin flavors in order (Latte -> Frappé -> Macchiato -> Mocha).
 */
export function getNextFlavor(current: FlavorId): FlavorId {
  const order: readonly FlavorId[] = ['latte', 'frappe', 'macchiato', 'mocha'];
  const index = order.indexOf(current);
  const next = order[(index + 1) % order.length];
  return next ?? 'mocha';
}

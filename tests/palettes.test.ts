import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/theme/color.js';
import {
  ACCENT_LABELS,
  ACCENT_ORDER,
  CATPPUCCIN_FLAVORS,
  COLOR_ROLES,
  FLAVOR_ORDER,
  getFlavor,
  isAccentColorId,
  isFlavorId,
} from '../src/theme/palettes.js';

describe('Catppuccin palettes', () => {
  it('defines all 4 official flavors in expected order', () => {
    expect(FLAVOR_ORDER).toEqual(['latte', 'frappe', 'macchiato', 'mocha']);
    expect(Object.keys(CATPPUCCIN_FLAVORS)).toEqual(['latte', 'frappe', 'macchiato', 'mocha']);
  });

  it('defines all 14 accents and 26 color roles with valid 6-digit hex codes', () => {
    expect(ACCENT_ORDER).toHaveLength(14);
    expect(COLOR_ROLES).toHaveLength(26);
    for (const accent of ACCENT_ORDER) {
      expect(ACCENT_LABELS[accent]).toBeTruthy();
    }

    for (const flavorId of FLAVOR_ORDER) {
      const flavor = getFlavor(flavorId);
      expect(flavor.isDark).toBe(flavorId !== 'latte');
      for (const role of COLOR_ROLES) {
        expect(flavor.colors[role]).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  it('maintains strong WCAG contrast between text/subtext levels and base in every flavor', () => {
    for (const flavorId of FLAVOR_ORDER) {
      const flavor = getFlavor(flavorId);
      expect(contrastRatio(flavor.colors.text, flavor.colors.base)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(flavor.colors.subtext1, flavor.colors.base)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(flavor.colors.subtext0, flavor.colors.base)).toBeGreaterThanOrEqual(4);
    }
  });

  it('validates flavor and accent type guards', () => {
    expect(isFlavorId('mocha')).toBe(true);
    expect(isFlavorId('espresso')).toBe(false);
    expect(isFlavorId(42)).toBe(false);

    expect(isAccentColorId('mauve')).toBe(true);
    expect(isAccentColorId('orange')).toBe(false);
    expect(isAccentColorId(null)).toBe(false);
  });
});

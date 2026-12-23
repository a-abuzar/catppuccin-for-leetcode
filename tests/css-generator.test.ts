import { describe, expect, it } from 'vitest';
import { generateThemeCss } from '../src/theme/css-generator.js';
import { ACCENT_ORDER, FLAVOR_ORDER, getFlavor } from '../src/theme/palettes.js';

describe('CSS theme generator', () => {
  const css = generateThemeCss();

  it('produces valid non-empty CSS without unresolved placeholders', () => {
    expect(css.length).toBeGreaterThan(5000);
    expect(css).not.toContain('undefined');
    expect(css).not.toContain('NaN');

    const openBraces = (css.match(/\{/g) ?? []).length;
    const closeBraces = (css.match(/\}/g) ?? []).length;
    expect(openBraces).toBe(closeBraces);
  });

  it('emits blocks for all 4 flavors and all 14 accents', () => {
    for (const flavorId of FLAVOR_ORDER) {
      expect(css).toContain(`html[data-ctp-flavor="${flavorId}"]`);
      expect(css).toContain(`html[data-ctp-flavor="${flavorId}"].dark`);
      expect(css).toContain(getFlavor(flavorId).colors.base);

      for (const accentId of ACCENT_ORDER) {
        expect(css).toContain(`html[data-ctp-flavor="${flavorId}"][data-ctp-accent="${accentId}"]`);
      }
    }
  });

  it('covers modern --sd-*, legacy --layer-*, FlexLayout, and Monaco tokens', () => {
    expect(css).toContain('--sd-background:');
    expect(css).toContain('--sd-border:');
    expect(css).toContain('--layer-01:');
    expect(css).toContain('--fill-secondary:');
    expect(css).toContain('--text-primary:');
    expect(css).toContain('--difficulty-easy:');
    expect(css).toContain('.flexlayout__layout');
    expect(css).toContain('.monaco-editor.vs-dark .mtk1');
    expect(css).toContain('::-webkit-scrollbar-thumb');
  });

  it('does not override global :focus-visible outline-color so Tailwind outline-none stays transparent', () => {
    expect(css).not.toMatch(/:focus-visible\s*\{[^}]*outline-color/);
  });
});

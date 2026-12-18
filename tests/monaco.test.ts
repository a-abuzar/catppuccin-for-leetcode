import { describe, expect, it } from 'vitest';
import { buildMonacoTheme, getMonacoThemeId } from '../src/theme/monaco.js';
import { ACCENT_ORDER, FLAVOR_ORDER, getFlavor } from '../src/theme/palettes.js';

describe('Monaco theme builder', () => {
  it('builds valid Monaco themes for every flavor and accent combination', () => {
    for (const flavorId of FLAVOR_ORDER) {
      const flavor = getFlavor(flavorId);

      for (const accentId of ACCENT_ORDER) {
        const themeId = getMonacoThemeId(flavorId, accentId);
        expect(themeId).toBe(`catppuccin-${flavorId}-${accentId}`);

        const theme = buildMonacoTheme(flavorId, accentId);
        expect(theme.base).toBe(flavor.isDark ? 'vs-dark' : 'vs');
        expect(theme.inherit).toBe(true);
        expect(theme.rules.length).toBeGreaterThan(25);

        for (const rule of theme.rules) {
          if (rule.foreground !== undefined) {
            expect(rule.foreground).toMatch(/^[0-9a-f]{6}$/);
          }
          if (rule.background !== undefined) {
            expect(rule.background).toMatch(/^[0-9a-f]{6}$/);
          }
        }

        for (const hexValue of Object.values(theme.colors)) {
          expect(hexValue).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i);
        }

        expect(theme.colors['editor.background']).toBe(flavor.colors.base);
        expect(theme.colors['editor.foreground']).toBe(flavor.colors.text);
        expect(theme.colors.focusBorder).toBe(flavor.colors[accentId]);
        expect(theme.colors['editorLineNumber.activeForeground']).toBe(flavor.colors[accentId]);
      }
    }
  });
});

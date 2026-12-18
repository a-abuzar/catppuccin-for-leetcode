import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  hexToHsl,
  hexToHslaComma,
  hexToHslTriplet,
  hexToRgba,
  hexWithAlpha,
  parseHex,
  stripHash,
} from '../src/theme/color.js';

describe('color utilities', () => {
  it('parses valid hex colors with or without leading hash', () => {
    expect(parseHex('#1e1e2e')).toEqual({ r: 30, g: 30, b: 46 });
    expect(parseHex('CBA6F7')).toEqual({ r: 203, g: 166, b: 247 });
  });

  it('throws on malformed hex colors or invalid alpha values', () => {
    expect(() => parseHex('#123')).toThrow();
    expect(() => parseHex('not-hex')).toThrow();
    expect(() => hexToRgba('#1e1e2e', Number.NaN)).toThrow();
  });

  it('converts Mocha base and mauve to expected HSL and RGBA representations', () => {
    expect(hexToHsl('#1e1e2e')).toEqual({ h: 240, s: 21, l: 15 });
    expect(hexToHslTriplet('#1e1e2e')).toBe('240 21% 15%');
    expect(hexToHslaComma('#45475a', 0.55)).toBe('234,13%,31%,0.55');
    expect(hexToRgba('#cba6f7', 0.5)).toBe('rgba(203, 166, 247, 0.5)');
    expect(hexWithAlpha('#cba6f7', 0.25)).toBe('#cba6f740');
    expect(stripHash('#CBA6F7')).toBe('cba6f7');
  });

  it('clamps alpha bounds and computes contrast ratios accurately', () => {
    expect(hexToRgba('#ffffff', 2)).toBe('rgba(255, 255, 255, 1)');
    expect(hexToRgba('#000000', -1)).toBe('rgba(0, 0, 0, 0)');
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5);
    expect(contrastRatio('#1e1e2e', '#1e1e2e')).toBeCloseTo(1, 5);
  });
});

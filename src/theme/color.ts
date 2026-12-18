export interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface HslColor {
  readonly h: number;
  readonly s: number;
  readonly l: number;
}

const HEX_COLOR_RE = /^#?([0-9a-f]{6})$/i;

/**
 * Parses a 6-digit hexadecimal color string into RGB channel values (0-255).
 */
export function parseHex(hex: string): RgbColor {
  const match = HEX_COLOR_RE.exec(hex.trim());
  if (!match?.[1]) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }

  const normalized = match[1];
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

/**
 * Converts a 6-digit hex color to rounded HSL channels (h: 0-360, s: 0-100, l: 0-100).
 */
export function hexToHsl(hex: string): HslColor {
  const { r, g, b } = parseHex(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    if (max === rn) {
      h = (gn - bn) / delta + (gn < bn ? 6 : 0);
    } else if (max === gn) {
      h = (bn - rn) / delta + 2;
    } else {
      h = (rn - gn) / delta + 4;
    }

    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Formats a hex color as a space-separated HSL triplet for CSS `hsl(var(--sd-*))`.
 */
export function hexToHslTriplet(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  return `${String(h)} ${String(s)}% ${String(l)}%`;
}

/**
 * Formats a hex color as a comma-separated HSLA quadruplet for CSS `hsl(var(--sd-*))`
 * tokens that LeetCode consumes with alpha channels (e.g. `--sd-border`, `--sd-accent`).
 */
export function hexToHslaComma(hex: string, alpha: number): string {
  const clamped = clampAlpha(alpha);
  const { h, s, l } = hexToHsl(hex);
  return `${String(h)},${String(s)}%,${String(l)}%,${formatAlpha(clamped)}`;
}

/**
 * Formats a hex color as an `rgba(...)` string with a clamped opacity in [0, 1].
 */
export function hexToRgba(hex: string, alpha: number): string {
  const clamped = clampAlpha(alpha);
  const { r, g, b } = parseHex(hex);
  return `rgba(${String(r)}, ${String(g)}, ${String(b)}, ${formatAlpha(clamped)})`;
}

/**
 * Appends a two-digit hex opacity suffix (or converts fractional alpha) to a `#rrggbb` color.
 */
export function hexWithAlpha(hex: string, alpha: number): string {
  const { r, g, b } = parseHex(hex);
  const clamped = clampAlpha(alpha);
  const alphaByte = Math.round(clamped * 255)
    .toString(16)
    .padStart(2, '0');
  const toHex = (value: number): string => value.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}${alphaByte}`;
}

/**
 * Strips the leading `#` for Monaco `defineTheme` token rule foreground strings.
 */
export function stripHash(hex: string): string {
  parseHex(hex);
  return hex.trim().replace(/^#/, '').toLowerCase();
}

/**
 * Computes WCAG 2.1 relative luminance for contrast verification.
 */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  const linearize = (channel: number): number => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Computes the WCAG 2.1 contrast ratio between two hex colors (1 to 21).
 */
export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function clampAlpha(alpha: number): number {
  if (!Number.isFinite(alpha)) {
    throw new Error(`Invalid alpha value: ${String(alpha)}`);
  }
  return Math.min(1, Math.max(0, alpha));
}

function formatAlpha(alpha: number): string {
  return Number(alpha.toFixed(3)).toString();
}

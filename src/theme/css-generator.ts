import type { AccentColorId, CatppuccinFlavor, FlavorId } from '../shared/types.js';
import { contrastRatio, hexToHslaComma, hexToHslTriplet, hexToRgba } from './color.js';
import { ACCENT_ORDER, COLOR_ROLES, FLAVOR_ORDER, getFlavor } from './palettes.js';

function pickContrastForeground(accentHex: string, flavor: CatppuccinFlavor): string {
  const darkCandidate = flavor.isDark ? flavor.colors.crust : flavor.colors.text;
  const lightCandidate = flavor.isDark ? flavor.colors.text : flavor.colors.base;
  const darkContrast = contrastRatio(darkCandidate, accentHex);
  const lightContrast = contrastRatio(lightCandidate, accentHex);
  return darkContrast >= lightContrast ? darkCandidate : lightCandidate;
}

function buildFlavorVariables(flavor: CatppuccinFlavor): string {
  const c = flavor.colors;
  const lines: string[] = [];

  for (const role of COLOR_ROLES) {
    lines.push(`  --ctp-${role}: ${c[role]};`);
    lines.push(`  --ctp-${role}-hsl: ${hexToHslTriplet(c[role])};`);
  }

  // Neutral scale ordered from lightest to darkest (for --sd-gray-50 .. 950)
  const lightToDark = flavor.isDark
    ? [
        c.text,
        c.subtext1,
        c.subtext0,
        c.overlay2,
        c.overlay1,
        c.overlay0,
        c.surface2,
        c.surface1,
        c.surface0,
        c.base,
        c.crust,
      ]
    : [
        c.base,
        c.mantle,
        c.crust,
        c.surface0,
        c.surface1,
        c.surface2,
        c.overlay0,
        c.overlay1,
        c.overlay2,
        c.subtext0,
        c.text,
      ];

  const graySteps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
  graySteps.forEach((step, idx) => {
    const hex = lightToDark[idx] ?? c.base;
    lines.push(`  --sd-gray-${String(step)}: ${hexToHslTriplet(hex)};`);
  });

  // Core shadcn/LeetCode --sd-* tokens
  const sdTriplets: Record<string, string> = {
    '--sd-background': c.base,
    '--sd-background-gray': c.mantle,
    '--sd-foreground': c.text,
    '--sd-card': c.mantle,
    '--sd-card-foreground': c.text,
    '--sd-popover': c.surface0,
    '--sd-popover-foreground': c.text,
    '--sd-primary': c.text,
    '--sd-primary-foreground': c.base,
    '--sd-secondary': c.surface0,
    '--sd-secondary-foreground': c.text,
    '--sd-muted': c.surface0,
    '--sd-muted-foreground': c.subtext1,
    '--sd-accent-foreground': c.text,
    '--sd-destructive': c.red,
    '--sd-destructive-foreground': flavor.isDark ? c.crust : c.base,
    '--sd-danger': c.red,
    '--sd-warning': c.yellow,
    '--sd-info': c.blue,
    '--sd-success': c.green,
    '--sd-separator-opaque': c.surface0,
    '--sd-timer-green': c.green,
    '--sd-timer-yellow': c.yellow,
    '--sd-timer-red': c.red,
    '--sd-red-500': c.red,
    '--sd-red-600': c.red,
    '--sd-rose-500': c.rosewater,
    '--sd-rose-600': c.maroon,
    '--sd-purple-500': c.mauve,
    '--sd-purple-600': c.mauve,
    '--sd-blue-500': c.blue,
    '--sd-blue-600': c.blue,
    '--sd-teal-500': c.teal,
    '--sd-teal-600': c.teal,
    '--sd-green-500': c.green,
    '--sd-green-600': c.green,
    '--sd-yellow-500': c.yellow,
    '--sd-yellow-600': c.yellow,
  };

  for (const [token, hex] of Object.entries(sdTriplets)) {
    lines.push(`  ${token}: ${hexToHslTriplet(hex)};`);
  }

  // Translucent --sd-* tokens consumed inside hsl(var(--sd-*))
  lines.push(`  --sd-accent: ${hexToHslaComma(c.surface1, 0.55)};`);
  lines.push(`  --sd-border: ${hexToHslaComma(c.surface2, 0.45)};`);
  lines.push(`  --sd-input: ${hexToHslaComma(c.surface1, 0.75)};`);
  lines.push(`  --sd-separator-nonopaque: ${hexToHslaComma(c.surface2, 0.5)};`);
  lines.push(`  --sd-ring: var(--ctp-accent-hsl);`);

  // Legacy/core LeetCode surface & palette layers
  const legacyHexVars: Record<string, string> = {
    '--layer-bg-pure': c.crust,
    '--layer-bg-gray': c.mantle,
    '--layer-01': c.base,
    '--layer-02': c.surface0,
    '--layer-03': c.surface1,
    '--dark-gray-black': c.crust,
    '--dark-gray-10': c.mantle,
    '--dark-gray-20': c.base,
    '--dark-gray-30': c.surface0,
    '--dark-gray-40': c.surface1,
    '--dark-gray-50': c.overlay0,
    '--dark-gray-60': c.overlay2,
    '--dark-gray-70': c.subtext0,
    '--dark-gray-80': c.subtext1,
    '--dark-gray-90': c.text,
    '--dark-gray-100': c.text,
    '--light-gray-white': c.base,
    '--light-gray-100': c.text,
    '--gray-10': c.mantle,
    '--gray-20': c.mantle,
    '--gray-30': c.surface0,
    '--gray-40': c.surface1,
    '--gray-50': c.surface2,
    '--gray-60': c.overlay0,
    '--gray-70': c.overlay2,
    '--gray-80': c.subtext1,
    '--gray-90': c.text,
    '--gray-100': c.text,
    '--fill-pure': c.base,
    '--fill-primary': hexToRgba(c.text, 0.24),
    '--fill-secondary': hexToRgba(c.surface1, 0.72),
    '--fill-tertiary': hexToRgba(c.surface0, 0.8),
    '--fill-quaternary': hexToRgba(c.surface0, 0.45),
    '--border-primary': hexToRgba(c.overlay0, 0.55),
    '--border-secondary': hexToRgba(c.surface2, 0.55),
    '--border-tertiary': hexToRgba(c.surface1, 0.55),
    '--border-quaternary': hexToRgba(c.surface0, 0.55),
    '--text-primary': c.text,
    '--text-secondary': c.subtext1,
    '--text-tertiary': c.subtext0,
    '--text-quaternary': c.overlay1,
    '--text-reverse': c.base,
    '--green-10': hexToRgba(c.green, 0.14),
    '--green-20': hexToRgba(c.green, 0.22),
    '--green-60': c.green,
    '--green-80': c.green,
    '--green-100': c.green,
    '--dark-green-10': hexToRgba(c.green, 0.16),
    '--dark-green-60': c.green,
    '--dark-green-100': c.green,
    '--light-green-60': c.green,
    '--teal-10': hexToRgba(c.teal, 0.14),
    '--teal-60': c.teal,
    '--dark-teal-10': hexToRgba(c.teal, 0.16),
    '--dark-teal-60': c.teal,
    '--light-teal-60': c.teal,
    '--yellow-10': hexToRgba(c.yellow, 0.14),
    '--yellow-60': c.yellow,
    '--dark-yellow-10': hexToRgba(c.yellow, 0.16),
    '--dark-yellow-60': c.yellow,
    '--light-yellow-60': c.yellow,
    '--dark-opacity-yellow-60': hexToRgba(c.yellow, 0.14),
    '--red-10': hexToRgba(c.red, 0.14),
    '--red-60': c.red,
    '--dark-red-10': hexToRgba(c.red, 0.16),
    '--dark-red-60': c.red,
    '--light-red-60': c.red,
    '--blue-10': hexToRgba(c.blue, 0.14),
    '--blue-60': c.blue,
    '--dark-blue-10': hexToRgba(c.blue, 0.16),
    '--dark-blue-60': c.blue,
    '--light-blue-60': c.blue,
    '--purple-10': hexToRgba(c.mauve, 0.14),
    '--purple-60': c.mauve,
    '--dark-purple-60': c.mauve,
    '--light-purple-60': c.mauve,
    '--magenta-60': c.pink,
    '--dark-magenta-60': c.pink,
    '--brand-gray': c.subtext0,
    '--dark-brand-gray': c.subtext0,
    '--brand-logo': c.text,
    '--dark-brand-white': c.text,
  };

  for (const [token, value] of Object.entries(legacyHexVars)) {
    lines.push(`  ${token}: ${value};`);
  }

  // Semantic difficulty variables (applied when data-ctp-difficulty="true")
  lines.push(`  --ctp-diff-easy: ${c.teal};`);
  lines.push(`  --ctp-diff-easy-hsl: ${hexToHslTriplet(c.teal)};`);
  lines.push(`  --ctp-diff-medium: ${c.yellow};`);
  lines.push(`  --ctp-diff-medium-hsl: ${hexToHslTriplet(c.yellow)};`);
  lines.push(`  --ctp-diff-hard: ${c.red};`);
  lines.push(`  --ctp-diff-hard-hsl: ${hexToHslTriplet(c.red)};`);

  // Default accent fallback (overridden by [data-ctp-accent="..."])
  lines.push(`  --ctp-accent: ${c.mauve};`);
  lines.push(`  --ctp-accent-hsl: ${hexToHslTriplet(c.mauve)};`);
  lines.push(`  --ctp-accent-fg: ${pickContrastForeground(c.mauve, flavor)};`);

  lines.push(`  color-scheme: ${flavor.isDark ? 'dark' : 'light'};`);
  return lines.join('\n');
}

function buildFlavorBlock(flavorId: FlavorId): string {
  const flavor = getFlavor(flavorId);
  const selector = [
    `html[data-ctp-flavor="${flavorId}"]`,
    `html[data-ctp-flavor="${flavorId}"].dark`,
    `html[data-ctp-flavor="${flavorId}"]:root:not(.light)`,
  ].join(',\n');

  const accentBlocks = ACCENT_ORDER.map((accentId: AccentColorId) => {
    const accentHex = flavor.colors[accentId];
    const accentFg = pickContrastForeground(accentHex, flavor);
    return `html[data-ctp-flavor="${flavorId}"][data-ctp-accent="${accentId}"] {
  --ctp-accent: ${accentHex};
  --ctp-accent-hsl: ${hexToHslTriplet(accentHex)};
  --ctp-accent-fg: ${accentFg};
}`;
  }).join('\n\n');

  return `${selector} {\n${buildFlavorVariables(flavor)}\n}\n\n${accentBlocks}`;
}

/**
 * Generates the complete, deterministic CSS stylesheet injected onto LeetCode pages.
 */
export function generateThemeCss(): string {
  const flavorBlocks = FLAVOR_ORDER.map((id) => buildFlavorBlock(id)).join('\n\n');

  return `/* ==========================================================================
 * Catppuccin for LeetCode — Generated Theme Stylesheet
 * Do not edit directly; generated from src/theme/palettes.ts
 * ========================================================================== */

${flavorBlocks}

/* Optional semantic difficulty colors */
html[data-ctp-flavor][data-ctp-difficulty="true"],
html[data-ctp-flavor][data-ctp-difficulty="true"].dark,
html[data-ctp-flavor][data-ctp-difficulty="true"]:root:not(.light) {
  --difficulty-easy: var(--ctp-diff-easy);
  --difficulty-medium: var(--ctp-diff-medium);
  --difficulty-hard: var(--ctp-diff-hard);
  --sd-easy: var(--ctp-diff-easy-hsl);
  --sd-medium: var(--ctp-diff-medium-hsl);
  --sd-hard: var(--ctp-diff-hard-hsl);
}

/* Optional Catppuccin accent brand tint */
html[data-ctp-flavor][data-ctp-brand="true"],
html[data-ctp-flavor][data-ctp-brand="true"].dark,
html[data-ctp-flavor][data-ctp-brand="true"]:root:not(.light) {
  --brand-orange: var(--ctp-accent);
  --dark-brand-orange: var(--ctp-accent);
  --light-brand-orange: var(--ctp-accent);
  --sd-brand-lc-orange: var(--ctp-accent-hsl);
}

/* Base document & LeetCode global containers */
html[data-ctp-flavor],
html[data-ctp-flavor] body,
html[data-ctp-flavor] #__next {
  background-color: var(--ctp-mantle) !important;
  color: var(--ctp-text) !important;
}

html[data-ctp-flavor] ::selection {
  background-color: color-mix(in srgb, var(--ctp-accent) 28%, transparent);
  color: var(--ctp-text);
}

/* Navigation bars and headers */
html[data-ctp-flavor] nav,
html[data-ctp-flavor] header {
  background-color: var(--ctp-mantle) !important;
  border-color: var(--ctp-surface0) !important;
}

/* FlexLayout workspace panels, tabs, and splitters */
html[data-ctp-flavor] .flexlayout__layout,
html[data-ctp-flavor].dark .flexlayout__layout,
html[data-ctp-flavor]:root:not(.light) .flexlayout__layout {
  --color-tabset-background: var(--ctp-base);
  --color-tabset-tabbar-background: var(--ctp-mantle);
  --color-tabset-tabbar-background-fixed: var(--ctp-mantle);
  --color-tabset-border: var(--ctp-surface0);
  --color-tab-divider: var(--ctp-surface1);
  --color-tab-hover-background: var(--ctp-surface0);
  --color-tab-hover-background-fixed: var(--ctp-surface0);
  --color-tab-selected: var(--ctp-text);
  --color-tab-unselected: var(--ctp-subtext0);
  --color-splitter: var(--ctp-crust);
  --color-splitter-hover: var(--ctp-accent);
  --color-drag-rect-background: var(--ctp-surface0);
  --color-drag-background: color-mix(in srgb, var(--ctp-accent) 14%, transparent);
}

html[data-ctp-flavor] .flexlayout__tabset {
  background-color: var(--ctp-base) !important;
  border-color: var(--ctp-surface0) !important;
}

html[data-ctp-flavor] .flexlayout__tabset_tabbar_outer,
html[data-ctp-flavor] .flexlayout__tabset_header {
  background-color: var(--ctp-mantle) !important;
  border-bottom-color: var(--ctp-surface0) !important;
}

html[data-ctp-flavor] .flexlayout__tab {
  background-color: var(--ctp-base) !important;
  color: var(--ctp-text) !important;
}

html[data-ctp-flavor] .flexlayout__tab_button {
  color: var(--ctp-subtext0) !important;
}

html[data-ctp-flavor] .flexlayout__tab_button--selected {
  color: var(--ctp-text) !important;
}

html[data-ctp-flavor] .flexlayout__tab_button--selected::after,
html[data-ctp-flavor] .flexlayout__tabset-selected .flexlayout__tab_button--selected {
  border-bottom-color: var(--ctp-accent) !important;
}

html[data-ctp-flavor] .flexlayout__splitter {
  background-color: var(--ctp-crust) !important;
}

html[data-ctp-flavor] .flexlayout__splitter:hover,
html[data-ctp-flavor] .flexlayout__splitter_drag {
  background-color: var(--ctp-accent) !important;
}

/* Common LeetCode Tailwind surface utility overrides on legacy & problemset pages */
html[data-ctp-flavor] .bg-layer-1,
html[data-ctp-flavor] .dark\\:bg-dark-layer-1 {
  background-color: var(--ctp-base) !important;
}

html[data-ctp-flavor] .bg-layer-2,
html[data-ctp-flavor] .dark\\:bg-dark-layer-2 {
  background-color: var(--ctp-surface0) !important;
}

html[data-ctp-flavor] .bg-layer-3,
html[data-ctp-flavor] .dark\\:bg-dark-layer-3 {
  background-color: var(--ctp-surface1) !important;
}

html[data-ctp-flavor] .bg-layer-bg,
html[data-ctp-flavor] .dark\\:bg-dark-layer-bg {
  background-color: var(--ctp-mantle) !important;
}

html[data-ctp-flavor] .bg-fill-2,
html[data-ctp-flavor] .dark\\:bg-dark-fill-2 {
  background-color: var(--fill-secondary) !important;
}

html[data-ctp-flavor] .bg-fill-3,
html[data-ctp-flavor] .dark\\:bg-dark-fill-3 {
  background-color: var(--fill-tertiary) !important;
}

html[data-ctp-flavor] .text-label-1,
html[data-ctp-flavor] .dark\\:text-dark-label-1 {
  color: var(--ctp-text) !important;
}

html[data-ctp-flavor] .text-label-2,
html[data-ctp-flavor] .dark\\:text-dark-label-2 {
  color: var(--ctp-subtext1) !important;
}

html[data-ctp-flavor] .text-label-3,
html[data-ctp-flavor] .dark\\:text-dark-label-3 {
  color: var(--ctp-subtext0) !important;
}

html[data-ctp-flavor] .text-label-4,
html[data-ctp-flavor] .dark\\:text-dark-label-4 {
  color: var(--ctp-overlay1) !important;
}

/* Problem statement code blocks, examples, blockquotes, and tables */
html[data-ctp-flavor] .elfjS pre,
html[data-ctp-flavor] [data-track-load="description_content"] pre,
html[data-ctp-flavor] article pre {
  background-color: var(--ctp-mantle) !important;
  color: var(--ctp-text) !important;
  border: 1px solid var(--ctp-surface0) !important;
  border-left: 3px solid var(--ctp-accent) !important;
  border-radius: 6px;
}

html[data-ctp-flavor] .elfjS code:not(pre code),
html[data-ctp-flavor] [data-track-load="description_content"] code:not(pre code),
html[data-ctp-flavor] article code:not(pre code) {
  background-color: var(--ctp-surface0) !important;
  color: var(--ctp-peach) !important;
  border-color: var(--ctp-surface1) !important;
}

html[data-ctp-flavor] .elfjS blockquote,
html[data-ctp-flavor] article blockquote {
  background-color: var(--ctp-mantle) !important;
  border-left-color: var(--ctp-accent) !important;
  color: var(--ctp-subtext1) !important;
}

html[data-ctp-flavor] table th {
  background-color: var(--ctp-mantle) !important;
  color: var(--ctp-subtext1) !important;
  border-color: var(--ctp-surface0) !important;
}

html[data-ctp-flavor] table td {
  border-color: var(--ctp-surface0) !important;
}

/* Interactive links & focus rings */
html[data-ctp-flavor] a:hover {
  color: var(--ctp-accent);
}

html[data-ctp-flavor] :focus-visible {
  outline-color: var(--ctp-accent) !important;
}

/* Monaco CSS variable fallback layer (works alongside MAIN-world monaco.editor.defineTheme) */
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor-background,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor .margin,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor .inputarea.ime-input {
  --vscode-editor-background: var(--ctp-base);
  --vscode-editor-foreground: var(--ctp-text);
  --vscode-foreground: var(--ctp-text);
  --vscode-disabledForeground: var(--ctp-overlay0);
  --vscode-errorForeground: var(--ctp-red);
  --vscode-descriptionForeground: var(--ctp-subtext0);
  --vscode-focusBorder: var(--ctp-accent);
  --vscode-sash-hoverBorder: var(--ctp-accent);
  --vscode-textLink-foreground: var(--ctp-accent);
  --vscode-textLink-activeForeground: var(--ctp-sky);
  --vscode-editorCursor-foreground: var(--ctp-rosewater);
  --vscode-editorLineNumber-foreground: var(--ctp-overlay0);
  --vscode-editorLineNumber-activeForeground: var(--ctp-accent);
  --vscode-editorGutter-background: var(--ctp-base);
  --vscode-editorWidget-background: var(--ctp-mantle);
  --vscode-editorWidget-border: var(--ctp-surface1);
  --vscode-editorWidget-foreground: var(--ctp-text);
  --vscode-editorHoverWidget-background: var(--ctp-mantle);
  --vscode-editorHoverWidget-border: var(--ctp-surface1);
  --vscode-editorHoverWidget-foreground: var(--ctp-text);
  --vscode-editorSuggestWidget-background: var(--ctp-mantle);
  --vscode-editorSuggestWidget-border: var(--ctp-surface1);
  --vscode-editorSuggestWidget-foreground: var(--ctp-text);
  --vscode-editorSuggestWidget-selectedBackground: var(--ctp-surface0);
  --vscode-editorSuggestWidget-highlightForeground: var(--ctp-accent);
  --vscode-editorIndentGuide-background: var(--ctp-surface1);
  --vscode-editorIndentGuide-activeBackground: var(--ctp-surface2);
  --vscode-minimap-background: var(--ctp-mantle);
  --vscode-dropdown-background: var(--ctp-mantle);
  --vscode-dropdown-border: var(--ctp-surface1);
  --vscode-input-background: var(--ctp-surface0);
  --vscode-input-border: var(--ctp-surface1);
  background-color: var(--ctp-base) !important;
  color: var(--ctp-text) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor .cursors-layer .cursor {
  background-color: var(--ctp-rosewater) !important;
  border-color: var(--ctp-rosewater) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor .current-line-exact {
  background-color: color-mix(in srgb, var(--ctp-text) 7%, transparent) !important;
  border-color: transparent !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor .line-numbers {
  color: var(--ctp-overlay0) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor .line-numbers.active-line-number {
  color: var(--ctp-accent) !important;
}

/* Fallback token colors when LeetCode keeps window.monaco encapsulated */
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk1,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk1 {
  color: var(--ctp-text) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk3,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk4 {
  color: var(--ctp-overlay2) !important;
  font-style: italic;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk4,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk13,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk8,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk12 {
  color: var(--ctp-mauve) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk5 {
  color: var(--ctp-pink) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk6,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk7,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk19,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk6 {
  color: var(--ctp-peach) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk8,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk5 {
  color: var(--ctp-green) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk9 {
  color: var(--ctp-overlay1) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk10,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk10 {
  color: var(--ctp-yellow) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk11,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk11 {
  color: var(--ctp-blue) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk14,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk14 {
  color: var(--ctp-lavender) !important;
}

html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs-dark .mtk16,
html[data-ctp-flavor][data-ctp-monaco="true"] .monaco-editor.vs .mtk16 {
  color: var(--ctp-red) !important;
}

/* Custom Catppuccin scrollbars */
html[data-ctp-flavor][data-ctp-scrollbars="true"] * {
  scrollbar-width: thin;
  scrollbar-color: var(--ctp-surface2) var(--ctp-mantle);
}

html[data-ctp-flavor][data-ctp-scrollbars="true"] ::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

html[data-ctp-flavor][data-ctp-scrollbars="true"] ::-webkit-scrollbar-track {
  background: var(--ctp-mantle);
}

html[data-ctp-flavor][data-ctp-scrollbars="true"] ::-webkit-scrollbar-thumb {
  background: var(--ctp-surface1);
  border-radius: 9999px;
  border: 2px solid var(--ctp-mantle);
}

html[data-ctp-flavor][data-ctp-scrollbars="true"] ::-webkit-scrollbar-thumb:hover {
  background: var(--ctp-surface2);
}
`;
}

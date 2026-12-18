import type { AccentColorId, FlavorId } from '../shared/types.js';
import { hexWithAlpha, stripHash } from './color.js';
import { getFlavor } from './palettes.js';

export interface MonacoTokenRule {
  readonly token: string;
  readonly foreground?: string;
  readonly background?: string;
  readonly fontStyle?: string;
}

export interface MonacoThemeDefinition {
  readonly base: 'vs' | 'vs-dark';
  readonly inherit: boolean;
  readonly rules: readonly MonacoTokenRule[];
  readonly colors: Readonly<Record<string, string>>;
}

/**
 * Generates the Monaco theme identifier for a given Catppuccin flavor and accent.
 */
export function getMonacoThemeId(flavorId: FlavorId, accentId: AccentColorId): string {
  return `catppuccin-${flavorId}-${accentId}`;
}

/**
 * Builds a complete Catppuccin Monaco Editor theme definition aligned with the
 * official Catppuccin syntax highlighting & UI semantics.
 */
export function buildMonacoTheme(
  flavorId: FlavorId,
  accentId: AccentColorId,
): MonacoThemeDefinition {
  const flavor = getFlavor(flavorId);
  const c = flavor.colors;
  const accentHex = c[accentId];
  const isDark = flavor.isDark;

  const rules: MonacoTokenRule[] = [
    { token: '', foreground: stripHash(c.text), background: stripHash(c.base) },
    { token: 'invalid', foreground: stripHash(c.red), fontStyle: 'italic' },
    { token: 'emphasis', fontStyle: 'italic' },
    { token: 'strong', fontStyle: 'bold' },

    // Comments & documentation
    { token: 'comment', foreground: stripHash(c.overlay2), fontStyle: 'italic' },
    { token: 'comment.doc', foreground: stripHash(c.overlay2), fontStyle: 'italic' },
    { token: 'comment.keyword', foreground: stripHash(c.mauve), fontStyle: 'bold italic' },

    // Keywords & control flow
    { token: 'keyword', foreground: stripHash(c.mauve) },
    { token: 'keyword.control', foreground: stripHash(c.mauve) },
    { token: 'keyword.operator', foreground: stripHash(c.sky) },
    { token: 'keyword.other', foreground: stripHash(c.mauve) },
    { token: 'storage', foreground: stripHash(c.mauve) },
    { token: 'storage.type', foreground: stripHash(c.mauve) },

    // Operators & delimiters
    { token: 'operator', foreground: stripHash(c.sky) },
    { token: 'delimiter', foreground: stripHash(c.overlay2) },
    { token: 'delimiter.bracket', foreground: stripHash(c.overlay2) },
    { token: 'delimiter.parenthesis', foreground: stripHash(c.overlay2) },
    { token: 'delimiter.square', foreground: stripHash(c.overlay2) },
    { token: 'delimiter.curly', foreground: stripHash(c.overlay2) },
    { token: 'delimiter.angle', foreground: stripHash(c.sky) },

    // Strings & regular expressions
    { token: 'string', foreground: stripHash(c.green) },
    { token: 'string.escape', foreground: stripHash(c.pink) },
    { token: 'string.key.json', foreground: stripHash(c.blue) },
    { token: 'string.value.json', foreground: stripHash(c.green) },
    { token: 'regexp', foreground: stripHash(c.pink) },

    // Numbers, booleans, constants
    { token: 'number', foreground: stripHash(c.peach) },
    { token: 'number.hex', foreground: stripHash(c.peach) },
    { token: 'number.float', foreground: stripHash(c.peach) },
    { token: 'constant', foreground: stripHash(c.peach) },
    { token: 'constant.language', foreground: stripHash(c.peach) },
    { token: 'boolean', foreground: stripHash(c.peach) },

    // Functions & methods
    { token: 'function', foreground: stripHash(c.blue) },
    { token: 'function.declaration', foreground: stripHash(c.blue) },
    { token: 'support.function', foreground: stripHash(c.sky) },
    { token: 'predefined', foreground: stripHash(c.blue) },

    // Types, classes, interfaces, namespaces
    { token: 'type', foreground: stripHash(c.yellow) },
    { token: 'type.identifier', foreground: stripHash(c.yellow) },
    { token: 'class', foreground: stripHash(c.yellow) },
    { token: 'interface', foreground: stripHash(c.yellow) },
    { token: 'struct', foreground: stripHash(c.yellow) },
    { token: 'enum', foreground: stripHash(c.yellow) },
    { token: 'namespace', foreground: stripHash(c.yellow), fontStyle: 'italic' },
    { token: 'annotation', foreground: stripHash(c.yellow) },
    { token: 'decorator', foreground: stripHash(c.peach) },

    // Variables & identifiers
    { token: 'variable', foreground: stripHash(c.text) },
    { token: 'variable.parameter', foreground: stripHash(c.maroon), fontStyle: 'italic' },
    { token: 'variable.predefined', foreground: stripHash(c.red) },
    { token: 'variable.name', foreground: stripHash(c.text) },
    { token: 'identifier', foreground: stripHash(c.text) },
    { token: 'member', foreground: stripHash(c.lavender) },
    { token: 'property', foreground: stripHash(c.lavender) },
    { token: 'attribute.name', foreground: stripHash(c.yellow) },
    { token: 'attribute.value', foreground: stripHash(c.green) },
    { token: 'tag', foreground: stripHash(c.blue) },
    { token: 'metatag', foreground: stripHash(c.peach) },
    { token: 'key', foreground: stripHash(c.blue) },
    { token: 'constructor', foreground: stripHash(c.sapphire) },
  ];

  const colors: Record<string, string> = {
    focusBorder: accentHex,
    foreground: c.text,
    disabledForeground: c.overlay0,
    errorForeground: c.red,
    descriptionForeground: c.subtext0,
    'textLink.foreground': accentHex,
    'textLink.activeForeground': c.sky,
    'textPreformat.foreground': c.peach,
    'textBlockQuote.background': c.mantle,
    'textBlockQuote.border': accentHex,
    'textCodeBlock.background': c.mantle,

    // Core editor surface
    'editor.background': c.base,
    'editor.foreground': c.text,
    'editorCursor.foreground': c.rosewater,
    'editor.lineHighlightBackground': hexWithAlpha(c.text, isDark ? 0.07 : 0.06),
    'editor.lineHighlightBorder': '#00000000',
    'editorLineNumber.foreground': c.overlay0,
    'editorLineNumber.activeForeground': accentHex,
    'editorGutter.background': c.base,

    // Selection & highlights
    'editor.selectionBackground': hexWithAlpha(c.overlay2, isDark ? 0.28 : 0.25),
    'editor.inactiveSelectionBackground': hexWithAlpha(c.overlay2, 0.14),
    'editor.selectionHighlightBackground': hexWithAlpha(c.overlay2, 0.18),
    'editor.wordHighlightBackground': hexWithAlpha(c.overlay2, 0.18),
    'editor.wordHighlightStrongBackground': hexWithAlpha(c.blue, 0.2),
    'editor.findMatchBackground': hexWithAlpha(c.red, isDark ? 0.35 : 0.25),
    'editor.findMatchHighlightBackground': hexWithAlpha(c.sky, isDark ? 0.25 : 0.2),
    'editor.hoverHighlightBackground': hexWithAlpha(c.sky, 0.16),

    // Brackets & indent guides
    'editorBracketMatch.background': hexWithAlpha(c.overlay2, 0.18),
    'editorBracketMatch.border': accentHex,
    'editorBracketHighlight.foreground1': c.red,
    'editorBracketHighlight.foreground2': c.peach,
    'editorBracketHighlight.foreground3': c.yellow,
    'editorBracketHighlight.foreground4': c.green,
    'editorBracketHighlight.foreground5': c.sapphire,
    'editorBracketHighlight.foreground6': c.lavender,
    'editorIndentGuide.background': c.surface1,
    'editorIndentGuide.background1': c.surface1,
    'editorIndentGuide.activeBackground': c.surface2,
    'editorIndentGuide.activeBackground1': c.surface2,
    'editorWhitespace.foreground': hexWithAlpha(c.overlay2, 0.4),

    // Widgets, tooltips, autocomplete, dropdowns
    'editorWidget.background': c.mantle,
    'editorWidget.foreground': c.text,
    'editorWidget.border': c.surface1,
    'editorHoverWidget.background': c.mantle,
    'editorHoverWidget.border': c.surface1,
    'editorHoverWidget.foreground': c.text,
    'editorSuggestWidget.background': c.mantle,
    'editorSuggestWidget.border': c.surface1,
    'editorSuggestWidget.foreground': c.text,
    'editorSuggestWidget.selectedBackground': c.surface0,
    'editorSuggestWidget.highlightForeground': accentHex,
    'editorSuggestWidget.focusHighlightForeground': accentHex,
    'list.hoverBackground': c.surface0,
    'list.activeSelectionBackground': c.surface1,
    'list.activeSelectionForeground': c.text,
    'list.focusOutline': accentHex,
    'dropdown.background': c.mantle,
    'dropdown.border': c.surface1,
    'dropdown.foreground': c.text,
    'input.background': c.surface0,
    'input.border': c.surface1,
    'input.foreground': c.text,
    'input.placeholderForeground': c.subtext0,

    // Diagnostics & errors
    'editorError.foreground': c.red,
    'editorWarning.foreground': c.yellow,
    'editorInfo.foreground': c.sky,
    'editorHint.foreground': c.teal,

    // Scrollbars & minimap
    'scrollbar.shadow': c.crust,
    'scrollbarSlider.background': hexWithAlpha(c.overlay2, 0.35),
    'scrollbarSlider.hoverBackground': hexWithAlpha(c.overlay2, 0.55),
    'scrollbarSlider.activeBackground': hexWithAlpha(accentHex, 0.7),
    'minimap.background': c.mantle,
    'minimap.selectionHighlight': hexWithAlpha(c.surface2, 0.75),
    'minimap.findMatchHighlight': hexWithAlpha(c.sky, 0.65),
  };

  return {
    base: isDark ? 'vs-dark' : 'vs',
    inherit: true,
    rules,
    colors,
  };
}

export type FlavorId = 'latte' | 'frappe' | 'macchiato' | 'mocha';

export type AccentColorId =
  | 'rosewater'
  | 'flamingo'
  | 'pink'
  | 'mauve'
  | 'red'
  | 'maroon'
  | 'peach'
  | 'yellow'
  | 'green'
  | 'teal'
  | 'sky'
  | 'sapphire'
  | 'blue'
  | 'lavender';

export type NeutralColorId =
  | 'text'
  | 'subtext1'
  | 'subtext0'
  | 'overlay2'
  | 'overlay1'
  | 'overlay0'
  | 'surface2'
  | 'surface1'
  | 'surface0'
  | 'base'
  | 'mantle'
  | 'crust';

export type ColorRole = AccentColorId | NeutralColorId;

export interface CatppuccinFlavor {
  readonly id: FlavorId;
  readonly name: string;
  readonly isDark: boolean;
  readonly colors: Readonly<Record<ColorRole, string>>;
}

export interface ThemeSettings {
  enabled: boolean;
  flavor: FlavorId;
  accent: AccentColorId;
  autoSwitch: boolean;
  lightFlavor: FlavorId;
  darkFlavor: FlavorId;
  themeMonaco: boolean;
  catppuccinDifficulty: boolean;
  customScrollbars: boolean;
  accentBrand: boolean;
}

export interface ResolvedThemeState {
  active: boolean;
  flavor: FlavorId;
  accent: AccentColorId;
  themeMonaco: boolean;
  catppuccinDifficulty: boolean;
  customScrollbars: boolean;
  accentBrand: boolean;
}

export interface MonacoBridgePayload {
  type: 'CTP_LC_MONACO_APPLY';
  active: boolean;
  flavor: FlavorId;
  accent: AccentColorId;
}

import type { AccentColorId, FlavorId, ThemeSettings } from '../shared/types.js';
import { contrastRatio } from '../theme/color.js';
import {
  ACCENT_LABELS,
  ACCENT_ORDER,
  CATPPUCCIN_FLAVORS,
  FLAVOR_ORDER,
  getFlavor,
} from '../theme/palettes.js';

export interface PopupCallbacks {
  onChange: (patch: Partial<ThemeSettings>) => void;
  onReset: () => void;
}

export interface PopupController {
  render: (settings: ThemeSettings) => void;
}

function getRequiredElement(doc: Document, id: string): HTMLElement {
  const el = doc.getElementById(id);
  if (!el) {
    throw new Error(`Popup missing required element #${id}`);
  }
  return el;
}

function getRequiredButton(doc: Document, id: string): HTMLButtonElement {
  const el = getRequiredElement(doc, id);
  if (!(el instanceof HTMLButtonElement)) {
    throw new Error(`Element #${id} is not a button`);
  }
  return el;
}

function getRequiredSelect(doc: Document, id: string): HTMLSelectElement {
  const el = getRequiredElement(doc, id);
  if (!(el instanceof HTMLSelectElement)) {
    throw new Error(`Element #${id} is not a select`);
  }
  return el;
}

function pickPopupAccentForeground(flavorId: FlavorId, accentId: AccentColorId): string {
  const flavor = getFlavor(flavorId);
  const accentHex = flavor.colors[accentId];
  const darkCandidate = flavor.isDark ? flavor.colors.crust : flavor.colors.text;
  const lightCandidate = flavor.isDark ? flavor.colors.text : flavor.colors.base;
  return contrastRatio(darkCandidate, accentHex) >= contrastRatio(lightCandidate, accentHex)
    ? darkCandidate
    : lightCandidate;
}

/**
 * Applies the active Catppuccin flavor and accent colors directly to the popup CSS custom properties.
 */
export function applyPopupPalette(doc: Document, settings: ThemeSettings): void {
  const previewFlavorId: FlavorId = settings.autoSwitch ? settings.darkFlavor : settings.flavor;
  const flavor = getFlavor(previewFlavorId);
  const c = flavor.colors;
  const rootStyle = doc.documentElement.style;

  const vars: Record<string, string> = {
    '--p-crust': c.crust,
    '--p-mantle': c.mantle,
    '--p-base': c.base,
    '--p-surface0': c.surface0,
    '--p-surface1': c.surface1,
    '--p-surface2': c.surface2,
    '--p-overlay0': c.overlay0,
    '--p-overlay2': c.overlay2,
    '--p-subtext0': c.subtext0,
    '--p-subtext1': c.subtext1,
    '--p-text': c.text,
    '--p-accent': c[settings.accent],
    '--p-accent-fg': pickPopupAccentForeground(previewFlavorId, settings.accent),
    '--p-mauve': c.mauve,
    '--p-blue': c.blue,
    '--p-teal': c.teal,
    '--p-green': c.green,
    '--p-yellow': c.yellow,
    '--p-peach': c.peach,
    '--p-maroon': c.maroon,
    '--p-sky': c.sky,
    '--p-red': c.red,
  };

  for (const [key, value] of Object.entries(vars)) {
    rootStyle.setProperty(key, value);
  }
  doc.body.dataset.disabled = String(!settings.enabled);
}

function buildFlavorCards(
  doc: Document,
  container: HTMLElement,
  onSelect: (flavor: FlavorId) => void,
): Map<FlavorId, HTMLButtonElement> {
  const buttons = new Map<FlavorId, HTMLButtonElement>();
  container.replaceChildren();

  for (const flavorId of FLAVOR_ORDER) {
    const flavor = CATPPUCCIN_FLAVORS[flavorId];
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'flavor-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.dataset.flavor = flavorId;

    const head = doc.createElement('div');
    head.className = 'flavor-head';

    const name = doc.createElement('span');
    name.className = 'flavor-name';
    name.textContent = flavor.name;

    const mode = doc.createElement('span');
    mode.className = 'flavor-mode';
    mode.textContent = flavor.isDark ? 'Dark' : 'Light';

    head.append(name, mode);

    const swatches = doc.createElement('div');
    swatches.className = 'flavor-swatches';
    const previewKeys = ['base', 'mauve', 'blue', 'green', 'peach'] as const;
    for (const key of previewKeys) {
      const dot = doc.createElement('span');
      dot.className = 'flavor-swatch-dot';
      dot.style.backgroundColor = flavor.colors[key];
      swatches.append(dot);
    }

    btn.append(head, swatches);
    btn.addEventListener('click', () => {
      onSelect(flavorId);
    });

    container.append(btn);
    buttons.set(flavorId, btn);
  }

  return buttons;
}

function buildAccentButtons(
  doc: Document,
  container: HTMLElement,
  onSelect: (accent: AccentColorId) => void,
): Map<AccentColorId, HTMLButtonElement> {
  const buttons = new Map<AccentColorId, HTMLButtonElement>();
  container.replaceChildren();

  for (const accentId of ACCENT_ORDER) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'accent-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.setAttribute('aria-label', ACCENT_LABELS[accentId]);
    btn.title = ACCENT_LABELS[accentId];
    btn.dataset.accent = accentId;
    btn.addEventListener('click', () => {
      onSelect(accentId);
    });

    container.append(btn);
    buttons.set(accentId, btn);
  }

  return buttons;
}

function populateFlavorSelect(doc: Document, select: HTMLSelectElement): void {
  select.replaceChildren();
  for (const flavorId of FLAVOR_ORDER) {
    const opt = doc.createElement('option');
    opt.value = flavorId;
    opt.textContent = CATPPUCCIN_FLAVORS[flavorId].name;
    select.append(opt);
  }
}

/**
 * Binds DOM controls for the popup UI and returns a reactive render function.
 */
export function mountPopup(doc: Document, callbacks: PopupCallbacks): PopupController {
  const toggleEnabled = getRequiredButton(doc, 'toggle-enabled');
  const toggleAuto = getRequiredButton(doc, 'toggle-auto');
  const toggleMonaco = getRequiredButton(doc, 'toggle-monaco');
  const toggleDifficulty = getRequiredButton(doc, 'toggle-difficulty');
  const toggleScrollbars = getRequiredButton(doc, 'toggle-scrollbars');
  const toggleBrand = getRequiredButton(doc, 'toggle-brand');

  const statusSubtitle = getRequiredElement(doc, 'status-subtitle');
  const flavorModeHint = getRequiredElement(doc, 'flavor-mode-hint');
  const accentNameEl = getRequiredElement(doc, 'accent-name');
  const previewDifficulty = getRequiredElement(doc, 'preview-difficulty');
  const flavorGrid = getRequiredElement(doc, 'flavor-grid');
  const accentGrid = getRequiredElement(doc, 'accent-grid');
  const autoPairRow = getRequiredElement(doc, 'auto-pair-row');
  const selectLightFlavor = getRequiredSelect(doc, 'select-light-flavor');
  const selectDarkFlavor = getRequiredSelect(doc, 'select-dark-flavor');
  const resetBtn = getRequiredButton(doc, 'btn-reset');

  let latestSettings: ThemeSettings | null = null;

  const flavorButtons = buildFlavorCards(doc, flavorGrid, (flavor) => {
    callbacks.onChange({ flavor, autoSwitch: false, enabled: true });
  });

  const accentButtons = buildAccentButtons(doc, accentGrid, (accent) => {
    callbacks.onChange({ accent });
  });

  populateFlavorSelect(doc, selectLightFlavor);
  populateFlavorSelect(doc, selectDarkFlavor);

  const bindSwitch = (btn: HTMLButtonElement, key: keyof ThemeSettings): void => {
    btn.addEventListener('click', () => {
      if (!latestSettings) {
        return;
      }
      const currentValue = Boolean(latestSettings[key]);
      callbacks.onChange({ [key]: !currentValue });
    });
  };

  bindSwitch(toggleEnabled, 'enabled');
  bindSwitch(toggleAuto, 'autoSwitch');
  bindSwitch(toggleMonaco, 'themeMonaco');
  bindSwitch(toggleDifficulty, 'catppuccinDifficulty');
  bindSwitch(toggleScrollbars, 'customScrollbars');
  bindSwitch(toggleBrand, 'accentBrand');

  selectLightFlavor.addEventListener('change', () => {
    callbacks.onChange({ lightFlavor: selectLightFlavor.value as FlavorId });
  });

  selectDarkFlavor.addEventListener('change', () => {
    callbacks.onChange({ darkFlavor: selectDarkFlavor.value as FlavorId });
  });

  resetBtn.addEventListener('click', () => {
    callbacks.onReset();
  });

  return {
    render(settings: ThemeSettings): void {
      latestSettings = settings;
      applyPopupPalette(doc, settings);

      const activeFlavorId: FlavorId = settings.autoSwitch ? settings.darkFlavor : settings.flavor;
      const activeFlavor = getFlavor(activeFlavorId);
      const accentLabel = ACCENT_LABELS[settings.accent];

      statusSubtitle.textContent = settings.enabled
        ? settings.autoSwitch
          ? `Auto (${getFlavor(settings.lightFlavor).name} / ${getFlavor(settings.darkFlavor).name}) · ${accentLabel}`
          : `${activeFlavor.name} · ${accentLabel} active`
        : 'Theme paused on LeetCode';

      flavorModeHint.textContent = settings.autoSwitch ? 'Auto' : 'Manual';
      accentNameEl.textContent = accentLabel;

      toggleEnabled.setAttribute('aria-checked', String(settings.enabled));
      toggleAuto.setAttribute('aria-checked', String(settings.autoSwitch));
      toggleMonaco.setAttribute('aria-checked', String(settings.themeMonaco));
      toggleDifficulty.setAttribute('aria-checked', String(settings.catppuccinDifficulty));
      toggleScrollbars.setAttribute('aria-checked', String(settings.customScrollbars));
      toggleBrand.setAttribute('aria-checked', String(settings.accentBrand));

      autoPairRow.hidden = !settings.autoSwitch;
      selectLightFlavor.value = settings.lightFlavor;
      selectDarkFlavor.value = settings.darkFlavor;

      if (settings.catppuccinDifficulty) {
        previewDifficulty.removeAttribute('data-native');
      } else {
        previewDifficulty.setAttribute('data-native', 'true');
      }

      for (const [id, btn] of flavorButtons) {
        const isSelected = !settings.autoSwitch && settings.flavor === id;
        btn.setAttribute('aria-checked', String(isSelected));
      }

      for (const [id, btn] of accentButtons) {
        btn.style.backgroundColor = activeFlavor.colors[id];
        btn.setAttribute('aria-checked', String(settings.accent === id));
      }
    },
  };
}

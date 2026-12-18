import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { mountPopup } from '../src/popup/popup-view.js';
import { DEFAULT_SETTINGS } from '../src/shared/settings.js';
import { getFlavor } from '../src/theme/palettes.js';

const POPUP_HTML = readFileSync(
  path.resolve(import.meta.dirname, '..', 'src', 'popup', 'popup.html'),
  'utf8',
);

function setupDom(): Document {
  return new DOMParser().parseFromString(POPUP_HTML, 'text/html');
}

describe('popup UI controller', () => {
  it('renders 4 flavors and 14 accent swatches and responds to selections', () => {
    const doc = setupDom();
    const onChange = vi.fn();
    const onReset = vi.fn();

    const controller = mountPopup(doc, { onChange, onReset });
    controller.render({ ...DEFAULT_SETTINGS });

    const flavorButtons = doc.querySelectorAll('.flavor-btn');
    const accentButtons = doc.querySelectorAll('.accent-btn');
    expect(flavorButtons).toHaveLength(4);
    expect(accentButtons).toHaveLength(14);

    const frappeBtn = doc.querySelector<HTMLButtonElement>('[data-flavor="frappe"]');
    expect(frappeBtn).not.toBeNull();
    frappeBtn?.click();
    expect(onChange).toHaveBeenCalledWith({
      flavor: 'frappe',
      autoSwitch: false,
      enabled: true,
    });

    const tealBtn = doc.querySelector<HTMLButtonElement>('[data-accent="teal"]');
    expect(tealBtn).not.toBeNull();
    tealBtn?.click();
    expect(onChange).toHaveBeenCalledWith({ accent: 'teal' });

    controller.render({ ...DEFAULT_SETTINGS, flavor: 'latte', accent: 'blue' });
    expect(doc.documentElement.style.getPropertyValue('--p-base')).toBe(
      getFlavor('latte').colors.base,
    );
    expect(doc.documentElement.style.getPropertyValue('--p-accent')).toBe(
      getFlavor('latte').colors.blue,
    );
    expect(doc.getElementById('accent-name')?.textContent).toBe('Blue');
  });

  it('handles auto-switch visibility, disabled state, and reset action', () => {
    const doc = setupDom();
    const onChange = vi.fn();
    const onReset = vi.fn();

    const controller = mountPopup(doc, { onChange, onReset });
    controller.render({ ...DEFAULT_SETTINGS, autoSwitch: true, enabled: false });

    expect(doc.getElementById('auto-pair-row')?.hidden).toBe(false);
    expect(doc.body.dataset.disabled).toBe('true');
    expect(doc.getElementById('status-subtitle')?.textContent).toBe('Theme paused on LeetCode');

    doc.getElementById('btn-reset')?.click();
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('toggles fine-tuning switches and auto-switch flavor selectors', () => {
    const doc = setupDom();
    const onChange = vi.fn();
    const controller = mountPopup(doc, { onChange, onReset: vi.fn() });
    controller.render({ ...DEFAULT_SETTINGS, autoSwitch: true });

    doc.getElementById('toggle-enabled')?.click();
    expect(onChange).toHaveBeenCalledWith({ enabled: false });

    doc.getElementById('toggle-auto')?.click();
    expect(onChange).toHaveBeenCalledWith({ autoSwitch: false });

    doc.getElementById('toggle-monaco')?.click();
    expect(onChange).toHaveBeenCalledWith({ themeMonaco: false });

    doc.getElementById('toggle-difficulty')?.click();
    expect(onChange).toHaveBeenCalledWith({ catppuccinDifficulty: false });

    doc.getElementById('toggle-scrollbars')?.click();
    expect(onChange).toHaveBeenCalledWith({ customScrollbars: false });

    doc.getElementById('toggle-brand')?.click();
    expect(onChange).toHaveBeenCalledWith({ accentBrand: true });

    const lightSelect = doc.getElementById('select-light-flavor');
    const darkSelect = doc.getElementById('select-dark-flavor');
    expect(lightSelect).toBeInstanceOf(HTMLSelectElement);
    expect(darkSelect).toBeInstanceOf(HTMLSelectElement);

    if (lightSelect instanceof HTMLSelectElement && darkSelect instanceof HTMLSelectElement) {
      lightSelect.value = 'frappe';
      lightSelect.dispatchEvent(new Event('change'));
      expect(onChange).toHaveBeenCalledWith({ lightFlavor: 'frappe' });

      darkSelect.value = 'macchiato';
      darkSelect.dispatchEvent(new Event('change'));
      expect(onChange).toHaveBeenCalledWith({ darkFlavor: 'macchiato' });
    }
  });
});

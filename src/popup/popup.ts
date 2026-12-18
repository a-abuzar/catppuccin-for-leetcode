import { DEFAULT_SETTINGS, STORAGE_KEY, sanitizeSettings } from '../shared/settings.js';
import type { ThemeSettings } from '../shared/types.js';
import { mountPopup } from './popup-view.js';

let currentSettings: ThemeSettings = { ...DEFAULT_SETTINGS };

function persistSettings(next: ThemeSettings): void {
  currentSettings = next;
  void chrome.storage.sync.set({ [STORAGE_KEY]: next });
}

function bootPopup(): void {
  const controller = mountPopup(document, {
    onChange(patch) {
      const next = sanitizeSettings({ ...currentSettings, ...patch });
      controller.render(next);
      persistSettings(next);
    },
    onReset() {
      const resetState: ThemeSettings = { ...DEFAULT_SETTINGS };
      controller.render(resetState);
      persistSettings(resetState);
    },
  });

  controller.render(currentSettings);

  chrome.storage.sync.get(STORAGE_KEY, (items: Record<string, unknown>) => {
    currentSettings = sanitizeSettings(items[STORAGE_KEY]);
    controller.render(currentSettings);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    const entry = changes[STORAGE_KEY];
    if (areaName !== 'sync' || entry === undefined) {
      return;
    }
    currentSettings = sanitizeSettings(entry.newValue);
    controller.render(currentSettings);
  });
}

document.addEventListener('DOMContentLoaded', bootPopup);

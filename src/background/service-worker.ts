import {
  DEFAULT_SETTINGS,
  STORAGE_KEY,
  getNextFlavor,
  sanitizeSettings,
} from '../shared/settings.js';
import type { ThemeSettings } from '../shared/types.js';

function loadSettings(): Promise<ThemeSettings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(STORAGE_KEY, (items: Record<string, unknown>) => {
      resolve(sanitizeSettings(items[STORAGE_KEY]));
    });
  });
}

function saveSettings(settings: ThemeSettings): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ [STORAGE_KEY]: settings }, () => {
      resolve();
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(STORAGE_KEY, (items: Record<string, unknown>) => {
    if (items[STORAGE_KEY] === undefined) {
      void saveSettings({ ...DEFAULT_SETTINGS });
    }
  });
});

chrome.commands.onCommand.addListener((command: string) => {
  void (async () => {
    const current = await loadSettings();
    if (command === 'toggle-theme') {
      await saveSettings({ ...current, enabled: !current.enabled });
      return;
    }
    if (command === 'cycle-flavor') {
      const nextFlavor = getNextFlavor(current.flavor);
      await saveSettings({
        ...current,
        enabled: true,
        autoSwitch: false,
        flavor: nextFlavor,
      });
    }
  })();
});

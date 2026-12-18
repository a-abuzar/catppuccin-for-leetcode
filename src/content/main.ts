import { DEFAULT_SETTINGS, STORAGE_KEY, sanitizeSettings } from '../shared/settings.js';
import type { MonacoBridgePayload, ThemeSettings } from '../shared/types.js';
import { readCachedSettings, syncRootTheme, writeCachedSettings } from './theme-applier.js';

const MESSAGE_SOURCE = 'catppuccin-leetcode';

let currentSettings: ThemeSettings = { ...DEFAULT_SETTINGS };

function getSafeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function broadcastToMonacoBridge(
  active: boolean,
  flavor: ThemeSettings['flavor'],
  accent: ThemeSettings['accent'],
): void {
  const payload: MonacoBridgePayload & { source: string } = {
    source: MESSAGE_SOURCE,
    type: 'CTP_LC_MONACO_APPLY',
    active,
    flavor,
    accent,
  };
  window.postMessage(payload, window.location.origin);
}

function applyAndNotify(settings: ThemeSettings): void {
  currentSettings = settings;
  const root = document.documentElement;
  const resolved = syncRootTheme(root, settings, window.matchMedia.bind(window));
  writeCachedSettings(getSafeLocalStorage(), settings);
  broadcastToMonacoBridge(resolved.themeMonaco, resolved.flavor, resolved.accent);
}

function initialize(): void {
  // Apply cached (or default) theme synchronously at document_start to prevent FOUC.
  const cached = readCachedSettings(getSafeLocalStorage());
  applyAndNotify(cached ?? { ...DEFAULT_SETTINGS });

  // Reconcile immediately with authoritative extension storage.
  chrome.storage.sync.get(STORAGE_KEY, (items: Record<string, unknown>) => {
    const stored = items[STORAGE_KEY];
    if (stored !== undefined) {
      applyAndNotify(sanitizeSettings(stored));
    } else {
      void chrome.storage.sync.set({ [STORAGE_KEY]: currentSettings });
    }
  });

  // React instantly when settings change in the popup or another tab.
  chrome.storage.onChanged.addListener((changes, areaName) => {
    const entry = changes[STORAGE_KEY];
    if (areaName !== 'sync' || entry === undefined) {
      return;
    }
    const next = sanitizeSettings(entry.newValue);
    applyAndNotify(next);
  });

  // Re-evaluate auto-switch when LeetCode toggles html.dark / html.light.
  const rootObserver = new MutationObserver(() => {
    if (currentSettings.autoSwitch && currentSettings.enabled) {
      applyAndNotify(currentSettings);
    }
  });
  rootObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  // Re-evaluate auto-switch when OS color scheme preference changes.
  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  colorSchemeMedia.addEventListener('change', () => {
    if (currentSettings.autoSwitch && currentSettings.enabled) {
      applyAndNotify(currentSettings);
    }
  });
}

initialize();

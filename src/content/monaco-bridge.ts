import type { AccentColorId, FlavorId, MonacoBridgePayload } from '../shared/types.js';
import { buildMonacoTheme, getMonacoThemeId } from '../theme/monaco.js';
import { isAccentColorId, isFlavorId } from '../theme/palettes.js';

interface MonacoEditorNamespace {
  defineTheme: (themeName: string, themeData: ReturnType<typeof buildMonacoTheme>) => void;
  setTheme: (themeName: string) => void;
  create?: (...args: unknown[]) => unknown;
}

interface MonacoGlobal {
  editor?: MonacoEditorNamespace;
}

interface DesiredMonacoState {
  active: boolean;
  flavor: FlavorId;
  accent: AccentColorId;
}

const MESSAGE_SOURCE = 'catppuccin-leetcode';
const definedThemes = new Set<string>();

let hookedMonacoEditor: MonacoEditorNamespace | null = null;
let originalSetTheme: ((themeName: string) => void) | null = null;
let originalCreate: ((...args: unknown[]) => unknown) | null = null;
let lastNativeTheme = 'vs-dark';
let isApplyingInternal = false;

function readStateFromDataset(): DesiredMonacoState {
  const ds = document.documentElement.dataset;
  const rawFlavor = ds.ctpFlavor;
  const rawAccent = ds.ctpAccent;
  const rawMonaco = ds.ctpMonaco;

  const flavor: FlavorId = isFlavorId(rawFlavor) ? rawFlavor : 'mocha';
  const accent: AccentColorId = isAccentColorId(rawAccent) ? rawAccent : 'mauve';
  const active = Boolean(rawFlavor) && rawMonaco === 'true';

  return { active, flavor, accent };
}

function getDesiredState(override?: DesiredMonacoState): DesiredMonacoState {
  return override ?? readStateFromDataset();
}

function isCatppuccinThemeName(themeName: string): boolean {
  return themeName.startsWith('catppuccin-');
}

function applyMonacoTheme(override?: DesiredMonacoState): void {
  const monacoObj = (window as unknown as { monaco?: MonacoGlobal }).monaco;
  const editorNs = monacoObj?.editor;
  if (!editorNs) {
    return;
  }

  hookMonacoNamespace(editorNs);

  const state = getDesiredState(override);
  const setter = originalSetTheme ?? editorNs.setTheme.bind(editorNs);

  isApplyingInternal = true;
  try {
    if (!state.active) {
      setter(lastNativeTheme);
      return;
    }

    const themeId = getMonacoThemeId(state.flavor, state.accent);
    if (!definedThemes.has(themeId)) {
      editorNs.defineTheme(themeId, buildMonacoTheme(state.flavor, state.accent));
      definedThemes.add(themeId);
    }
    setter(themeId);
  } catch {
    // Gracefully fall back to CSS styling if LeetCode wraps Monaco with non-standard APIs.
  } finally {
    isApplyingInternal = false;
  }
}

function hookMonacoNamespace(editorNs: MonacoEditorNamespace): void {
  if (hookedMonacoEditor === editorNs) {
    return;
  }
  hookedMonacoEditor = editorNs;
  originalSetTheme = editorNs.setTheme.bind(editorNs);
  originalCreate = editorNs.create ? editorNs.create.bind(editorNs) : null;

  editorNs.setTheme = (themeName: string): void => {
    if (!isApplyingInternal && !isCatppuccinThemeName(themeName)) {
      lastNativeTheme = themeName;
    }

    const state = readStateFromDataset();
    if (state.active && !isApplyingInternal && !isCatppuccinThemeName(themeName)) {
      applyMonacoTheme(state);
      return;
    }

    originalSetTheme?.(themeName);
  };

  if (originalCreate) {
    const baseCreate = originalCreate;
    editorNs.create = (...args: unknown[]): unknown => {
      const result = baseCreate(...args);
      queueMicrotask(() => {
        applyMonacoTheme();
      });
      return result;
    };
  }
}

function initializeBridge(): void {
  // Listen for direct state pushes from the isolated content script.
  window.addEventListener('message', (event: MessageEvent<unknown>) => {
    if (event.source !== window || typeof event.data !== 'object' || event.data === null) {
      return;
    }
    const data = event.data as Partial<MonacoBridgePayload> & { source?: string };
    if (data.source !== MESSAGE_SOURCE || data.type !== 'CTP_LC_MONACO_APPLY') {
      return;
    }
    if (
      typeof data.active === 'boolean' &&
      isFlavorId(data.flavor) &&
      isAccentColorId(data.accent)
    ) {
      applyMonacoTheme({ active: data.active, flavor: data.flavor, accent: data.accent });
    }
  });

  // React to root dataset attribute mutations even before window.monaco finishes loading.
  const attrObserver = new MutationObserver(() => {
    applyMonacoTheme();
  });
  attrObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-ctp-flavor', 'data-ctp-accent', 'data-ctp-monaco'],
  });

  // Detect lazy-loaded Monaco instances mounted during Next.js route transitions.
  const domObserver = new MutationObserver(() => {
    const monacoObj = (window as unknown as { monaco?: MonacoGlobal }).monaco;
    if (monacoObj?.editor) {
      applyMonacoTheme();
      if (hookedMonacoEditor === monacoObj.editor) {
        domObserver.disconnect();
      }
    }
  });

  domObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  applyMonacoTheme();
}

initializeBridge();

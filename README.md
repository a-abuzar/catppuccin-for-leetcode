<div align="center">

<img src="src/assets/icon.svg" alt="Catppuccin for LeetCode extension icon" width="88" height="88" />

# Catppuccin for LeetCode

**Standalone Catppuccin theme extension for LeetCode (`leetcode.com` & `leetcode.cn`) — themes the entire LeetCode interface and its Monaco code editor with Latte, Frappé, Macchiato, and Mocha. No Stylus required.**

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-cba6f7?style=flat-square&logo=googlechrome&logoColor=11111b)](src/manifest.base.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-89b4fa?style=flat-square&logo=typescript&logoColor=11111b)](tsconfig.json)
[![CI](https://github.com/a-abuzar/catppuccin-for-leetcode/actions/workflows/ci.yml/badge.svg)](https://github.com/a-abuzar/catppuccin-for-leetcode/actions/workflows/ci.yml)
[![Latest Release](https://img.shields.io/github/v/release/a-abuzar/catppuccin-for-leetcode?style=flat-square&color=fab387)](https://github.com/a-abuzar/catppuccin-for-leetcode/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-a6e3a1?style=flat-square)](LICENSE)

[Website & Docs](https://a-abuzar.github.io/catppuccin-for-leetcode/) · [Download Latest Release](https://github.com/a-abuzar/catppuccin-for-leetcode/releases/latest) · [Privacy Policy](PRIVACY.md) · [Report a Bug](https://github.com/a-abuzar/catppuccin-for-leetcode/issues/new/choose)

</div>

---

Looking for a **Catppuccin theme extension for LeetCode**? **Catppuccin for LeetCode** is a dedicated Manifest V3 browser extension for Chrome, Edge, Brave, Arc, and Firefox 128+. Unlike CSS-only Stylus userstyles or editor-only themes, it styles the complete LeetCode workspace (problem descriptions, problemset tables, FlexLayout split panes, submissions, and scrollbars) while registering native Catppuccin themes inside the Monaco code editor.

<div align="center">

|                                                                    Flavor & Syntax Showcase                                                                    |                                                             Extension Popup UI                                                              |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------: |
| <img src="docs/assets/flavors-showcase.svg" alt="Catppuccin for LeetCode theme showcase displaying Latte, Frappé, Macchiato, and Mocha flavors" width="520" /> | <img src="docs/assets/popup-preview.png" alt="Catppuccin for LeetCode browser extension popup UI in Mocha with Mauve accent" width="235" /> |

</div>

---

## Why Choose This Extension Over Stylus Userstyles?

| Capability                    | Catppuccin for LeetCode (Extension)                  | Stylus + CSS Userstyle                   | Editor-Only Extensions      |
| :---------------------------- | :--------------------------------------------------- | :--------------------------------------- | :-------------------------- |
| **Setup**                     | Standalone browser extension (no Stylus required)    | Requires installing Stylus + `.user.css` | Standalone extension        |
| **Full LeetCode UI coverage** | Yes (`--sd-*` tokens, legacy layers, FlexLayout)     | Varies with LeetCode DOM updates         | No (code editor only)       |
| **Native Monaco Editor API**  | Yes (`monaco.editor.defineTheme` + `.mtk*` fallback) | CSS overrides only                       | Usually Monaco only         |
| **Flavors & accents**         | All 4 flavors + 14 live-switched accents             | Depends on userstyle settings            | Varies                      |
| **Startup flash prevention**  | Zero-FOUC (`document_start` synchronous cache)       | Often flashes before style injection     | Depends on injection timing |
| **Auto Light / Dark pairing** | Yes (follows LeetCode or OS preference)              | Limited                                  | Rare                        |

---

## Features

- **All 4 Official Catppuccin Flavors**: Switch cleanly between **Latte** (Light), **Frappé** (Dark), **Macchiato** (Dark), and **Mocha** (Dark) using the exact 26-color official palette per flavor.
- **14 Accent Colors**: Customize focus rings, active tabs, cursor line numbers, links, and optional brand highlights with any Catppuccin accent (`Rosewater`, `Flamingo`, `Pink`, `Mauve`, `Red`, `Maroon`, `Peach`, `Yellow`, `Green`, `Teal`, `Sky`, `Sapphire`, `Blue`, `Lavender`).
- **Native Monaco Editor Integration**:
  - Registers and applies custom Catppuccin themes (`catppuccin-<flavor>-<accent>`) via `monaco.editor.defineTheme` in the page's `MAIN` world while preserving LeetCode's original theme for clean toggle-off restoration.
  - Includes a `--vscode-*` and `.mtk*` CSS fallback layer so syntax highlighting stays consistent across dynamic route transitions.
- **Complete LeetCode UI Coverage**:
  - Styles both LeetCode's modern `--sd-*` HSL/HSLA design tokens and legacy `--layer-*`, `--fill-*`, `--text-*`, and `flexlayout-react` split-pane workspaces across `leetcode.com` and `leetcode.cn`.
  - Covers problem descriptions, code blocks, problemset tables, submissions, discussions, and custom scrollbars.
- **Zero-FOUC Injection**: Injects at `document_start` using a synchronous preference cache before first paint, then reconciles live across all open LeetCode tabs via `chrome.storage.sync`.
- **Auto Light / Dark Pairing**: Optionally syncs flavor selection automatically with LeetCode's light/dark mode or your OS color scheme (`Latte` for light, `Mocha` / `Macchiato` / `Frappé` for dark).
- **Live Preview Popup & Keyboard Shortcuts**:
  - Interactive popup UI with a real-time LeetCode workspace & syntax preview card.
  - `Alt+Shift+C` — Toggle theme on/off
  - `Alt+Shift+F` — Cycle through Catppuccin flavors
- **Privacy-First**: Requests only the `storage` permission. Zero telemetry, zero remote fonts or network requests, and 100% self-contained assets ([Privacy Policy](PRIVACY.md)).

---

## Flavors

| Flavor        | Type  | Base      | Mantle    | Crust     | Text      | Mauve     |
| :------------ | :---- | :-------- | :-------- | :-------- | :-------- | :-------- |
| **Latte**     | Light | `#eff1f5` | `#e6e9ef` | `#dce0e8` | `#4c4f69` | `#8839ef` |
| **Frappé**    | Dark  | `#303446` | `#292c3c` | `#232634` | `#c6d0f5` | `#ca9ee6` |
| **Macchiato** | Dark  | `#24273a` | `#1e2030` | `#181926` | `#cad3f5` | `#c6a0f6` |
| **Mocha**     | Dark  | `#1e1e2e` | `#181825` | `#11111b` | `#cdd6f4` | `#cba6f7` |

---

## Installation

### Option 1: Install from GitHub Releases (`.zip`)

1. Download the latest release archive from [GitHub Releases](https://github.com/a-abuzar/catppuccin-for-leetcode/releases/latest) (or run `npm run package` locally):
   - **Chrome / Edge / Brave / Arc**: `catppuccin-for-leetcode-v1.0.1-chrome.zip` — extract the archive, open `chrome://extensions`, enable **Developer mode**, and click **Load unpacked** on the extracted folder.
   - **Firefox (128+)**: `catppuccin-for-leetcode-v1.0.1-firefox.zip` — open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…**, and select the `.zip` file.

### Option 2: Build & Load Unpacked Locally

1. Clone and build the extension:
   ```bash
   git clone https://github.com/a-abuzar/catppuccin-for-leetcode.git
   cd catppuccin-for-leetcode
   npm install
   npm run build:chrome
   ```
2. Open `chrome://extensions` in your browser and enable **Developer mode**.
3. Click **Load unpacked** and select the `dist/chrome/` folder.
4. Visit [leetcode.com](https://leetcode.com) or [leetcode.cn](https://leetcode.cn) and click the **Catppuccin** icon in your toolbar.

---

## Tips & Troubleshooting

- **Disable conflicting dark-mode extensions**: Turn off Dark Reader or similar global color-inverting extensions on `leetcode.com` / `leetcode.cn` so styles do not clash.
- **Reload open LeetCode tabs after updating**: After reloading an unpacked build in `chrome://extensions`, refresh any already-open LeetCode tab once so the updated content scripts attach cleanly.
- **LeetCode UI updates**: If a site deployment introduces an unstyled component, please [open a bug report](https://github.com/a-abuzar/catppuccin-for-leetcode/issues/new/choose) with the page URL and a screenshot.

---

## Frequently Asked Questions

- **Does Catppuccin for LeetCode require Stylus?**
  No. It is a standalone Manifest V3 browser extension with zero dependency on Stylus or external userstyle managers.
- **Does it theme the Monaco code editor as well as the LeetCode UI?**
  Yes. It defines native Catppuccin themes directly via `monaco.editor.defineTheme` in the page's `MAIN` world alongside `.mtk*` and `--vscode-*` CSS fallbacks.
- **Which browsers and domains are supported?**
  Chrome, Edge, Brave, Arc, and Firefox 128+ across both `https://leetcode.com/*` and `https://leetcode.cn/*`.
- **Does it collect any user data?**
  No. Only your local theme preferences are stored via `chrome.storage.sync` and a synchronous startup cache (`localStorage`). See [PRIVACY.md](PRIVACY.md).

---

## Project Architecture

```text
catppuccin-for-leetcode/
├── .github/workflows/ci.yml        # Automated typecheck, lint, test, and packaging CI
├── docs/                           # GitHub Pages landing site, llms.txt, sitemap & graphics
├── scripts/
│   ├── generate-icons.mjs          # Deterministic RGBA PNG icon generator (16, 32, 48, 128)
│   ├── generate-showcase.mjs       # Generates flavor showcase SVG from palette tokens
│   ├── build.mjs                   # Bundles TS entrypoints & generates CSS from single palette source
│   └── package.mjs                 # Packages & verifies Chrome and Firefox .zip deliverables
├── src/
│   ├── assets/icon.svg             # Master vector icon
│   ├── background/
│   │   └── service-worker.ts       # MV3 background worker (defaults & keyboard commands)
│   ├── content/
│   │   ├── main.ts                 # ISOLATED world document_start theme controller
│   │   ├── monaco-bridge.ts        # MAIN world Monaco defineTheme / setTheme integrator
│   │   └── theme-applier.ts        # Pure DOM attribute & cache synchronization helpers
│   ├── popup/
│   │   ├── popup.html              # Extension popup markup
│   │   ├── popup.css               # Catppuccin-native popup stylesheet
│   │   ├── popup-view.ts           # Testable reactive popup view controller
│   │   └── popup.ts                # Popup storage & runtime entrypoint
│   ├── shared/
│   │   ├── settings.ts             # Defaults, sanitization, flavor cycling, resolution logic
│   │   └── types.ts                # Shared TypeScript contracts
│   ├── theme/
│   │   ├── color.ts                # Hex/HSL/HSLA/RGBA conversions & WCAG contrast math
│   │   ├── palettes.ts             # Official Catppuccin palettes (Single Source of Truth)
│   │   ├── monaco.ts               # Monaco Editor token & UI theme builder
│   │   └── css-generator.ts        # Generates LeetCode CSS custom properties & layout overrides
│   └── manifest.base.json          # Base Manifest V3 configuration
└── tests/                          # Vitest + JSDOM unit & UI test suite
```

---

## Development

### Prerequisites

- **Node.js** `>= 20.0.0`
- **npm** `>= 10`

### Available Scripts

| Command                | Description                                                                      |
| :--------------------- | :------------------------------------------------------------------------------- |
| `npm run build`        | Generate PNG icons, compile TypeScript & CSS for Chrome and Firefox into `dist/` |
| `npm run package`      | Build all targets and package verified `.zip` deliverables in `release/`         |
| `npm run typecheck`    | Run strict TypeScript type-checking (`tsc --noEmit`)                             |
| `npm run lint`         | Lint source, tests, and scripts with ESLint                                      |
| `npm run format:check` | Verify formatting with Prettier                                                  |
| `npm test`             | Run the Vitest unit and DOM test suite                                           |
| `npm run verify`       | Run `typecheck`, `lint`, `format:check`, `package`, and `test` end-to-end        |

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes and make sure `npm run verify` passes cleanly.

---

## Credits & License

- Color palettes follow the official [Catppuccin Palette](https://github.com/catppuccin/catppuccin) specification.
- Licensed under the [MIT License](LICENSE).

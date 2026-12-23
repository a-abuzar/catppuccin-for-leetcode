# Changelog

All notable changes to **Catppuccin for LeetCode** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-23

### Fixed

- Removed the global `:focus-visible { outline-color: var(--ctp-accent) !important; }` rule that unintentionally turned Tailwind `.outline-none` (`outline: 2px solid transparent`) into a solid purple box around focused inputs such as LeetCode's Search modal.
- Softened `--sd-ring` from the primary accent color to Catppuccin `overlay1` for calmer keyboard focus rings while applying `accent-color: var(--ctp-accent)` to native controls.

## [1.0.0] - 2026-12-18

### Added

- All 4 official Catppuccin flavors (**Latte**, **Frappé**, **Macchiato**, **Mocha**) across all 26 color roles.
- Support for all **14 Catppuccin accent colors** (`Rosewater` through `Lavender`) with automatic contrast-checked foreground text.
- Dual-layer LeetCode styling covering both modern `--sd-*` HSL/HSLA tokens, legacy `--layer-*` / `--fill-*` / `--text-*` variables, and `flexlayout-react` workspace panels.
- Dual-layer Monaco Editor integration (`MAIN` world `monaco.editor.defineTheme` hook + `.mtk*` / `--vscode-*` CSS fallback).
- Zero-FOUC `document_start` injection with synchronous local preference cache reconciled against `chrome.storage.sync`.
- Reactive popup UI featuring a live LeetCode workspace & syntax preview, Auto Light/Dark mode pairing, granular feature toggles, and `Reset` control.
- Keyboard shortcuts (`Alt+Shift+C` to toggle theme, `Alt+Shift+F` to cycle flavors).
- Automated PNG icon generation (`16`, `32`, `48`, `128`), Vitest test suite, ESLint + Prettier checks, GitHub Actions CI, and packaged `.zip` deliverables for Chrome and Firefox.

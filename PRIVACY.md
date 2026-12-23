# Privacy Policy — Catppuccin for LeetCode

**Last updated:** December 23, 2026

**Catppuccin for LeetCode** is designed with a strict privacy-first, single-purpose architecture.

## Summary

- **Zero Personal Data Collection**: We do not collect, transmit, sell, or share any personal information, browsing history, IP addresses, LeetCode account details, or code submissions.
- **Zero Remote Code or Tracking**: The extension makes zero external network requests, loads no remote scripts or fonts, and contains no analytics or telemetry.

## How Data & Storage Are Used

The extension requests only the `storage` permission and injects styles/scripts solely on `https://leetcode.com/*` and `https://leetcode.cn/*` to fulfill its single purpose of applying Catppuccin color themes.

1. **Extension Settings (`chrome.storage.sync`)**:
   - Stores your theme preferences locally and optionally syncs them across your signed-in browser profile (`enabled`, `flavor`, `accent`, `autoSwitch`, `lightFlavor`, `darkFlavor`, `themeMonaco`, `catppuccinDifficulty`, `customScrollbars`, and `accentBrand`).
2. **Flash-Prevention Cache (`localStorage` on LeetCode)**:
   - Stores a tiny non-sensitive mirror of those same theme preference flags under `ctp-lc-settings-cache` so styling applies synchronously at `document_start` before first paint.

None of these preferences leave your browser's own extension sync storage or local site storage, and the extension author has zero access to them.

## Contact

If you have questions about this privacy policy, please open an issue at:
https://github.com/a-abuzar/catppuccin-for-leetcode/issues

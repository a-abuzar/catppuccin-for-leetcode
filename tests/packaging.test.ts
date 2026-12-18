import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

interface ExtensionManifest {
  manifest_version: number;
  name: string;
  version: string;
  permissions?: string[];
  icons?: Record<string, string>;
  action?: { default_popup?: string };
  background?: { service_worker?: string; scripts?: string[] };
  content_scripts?: { matches?: string[]; css?: string[]; js?: string[]; world?: string }[];
}

describe('extension manifest & packaging integrity', () => {
  it('defines a valid least-privilege Manifest V3 base configuration', () => {
    const manifestPath = path.join(ROOT_DIR, 'src', 'manifest.base.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as ExtensionManifest;

    expect(manifest.manifest_version).toBe(3);
    expect(manifest.permissions).toEqual(['storage']);
    expect(manifest.icons).toEqual({
      '16': 'icons/icon16.png',
      '32': 'icons/icon32.png',
      '48': 'icons/icon48.png',
      '128': 'icons/icon128.png',
    });
    expect(manifest.content_scripts).toHaveLength(2);
    expect(manifest.content_scripts?.[0]?.matches).toEqual([
      'https://leetcode.com/*',
      'https://leetcode.cn/*',
    ]);
    expect(manifest.content_scripts?.[1]?.world).toBe('MAIN');
  });

  it('produces valid zip deliverables when packaged artifacts exist', async () => {
    const pkg = JSON.parse(readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8')) as {
      version: string;
    };
    const chromeZip = path.join(
      ROOT_DIR,
      'release',
      `catppuccin-for-leetcode-v${pkg.version}-chrome.zip`,
    );

    if (!existsSync(chromeZip)) {
      return;
    }

    expect(statSync(chromeZip).size).toBeGreaterThan(5000);
    const zip = await JSZip.loadAsync(readFileSync(chromeZip));
    expect(zip.file('manifest.json')).not.toBeNull();
    expect(zip.file('content/theme.css')).not.toBeNull();
    expect(zip.file('content/main.js')).not.toBeNull();
    expect(zip.file('content/monaco-bridge.js')).not.toBeNull();
    expect(zip.file('popup/popup.html')).not.toBeNull();
    expect(zip.file('popup/popup.js')).not.toBeNull();
    expect(zip.file('background/service-worker.js')).not.toBeNull();

    for (const size of [16, 32, 48, 128]) {
      const iconEntry = zip.file(`icons/icon${String(size)}.png`);
      expect(iconEntry).not.toBeNull();
      const bytes = await iconEntry?.async('nodebuffer');
      expect(bytes).toBeDefined();
      // PNG signature + IHDR width/height big-endian verification
      expect(bytes?.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(
        true,
      );
      expect(bytes?.readUInt32BE(16)).toBe(size);
      expect(bytes?.readUInt32BE(20)).toBe(size);
    }
  });
});

import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';
import { generateAllIcons } from './generate-icons.mjs';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function parseTargetArg() {
  const arg = process.argv.find((item) => item.startsWith('--target='));
  if (!arg) {
    return ['chrome', 'firefox'];
  }
  const target = arg.split('=')[1];
  if (target !== 'chrome' && target !== 'firefox') {
    throw new Error(`Unsupported build target "${target}". Expected chrome or firefox.`);
  }
  return [target];
}

async function generateThemeStylesheet(outPath) {
  // Compile css-generator.ts via esbuild in memory to guarantee single-source-of-truth CSS output.
  const result = await esbuild.build({
    entryPoints: [path.join(SRC_DIR, 'theme', 'css-generator.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
  });

  const code = result.outputFiles[0]?.text;
  if (!code) {
    throw new Error('Failed to bundle css-generator.ts');
  }

  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  const mod = await import(dataUrl);
  const css = mod.generateThemeCss();
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, css, 'utf8');
}

function buildManifestForTarget(baseManifest, version, target) {
  const manifest = structuredClone(baseManifest);
  manifest.version = version;

  if (target === 'firefox') {
    manifest.background = {
      scripts: ['background/service-worker.js'],
      type: 'module',
    };
    manifest.browser_specific_settings = {
      gecko: {
        id: 'catppuccin-for-leetcode@catppuccin.community',
        strict_min_version: '128.0',
      },
    };
  }

  return `${JSON.stringify(manifest, null, 2)}\n`;
}

export async function buildTarget(target) {
  const outDir = path.join(DIST_DIR, target);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const pkg = JSON.parse(await readFile(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const baseManifest = JSON.parse(await readFile(path.join(SRC_DIR, 'manifest.base.json'), 'utf8'));

  // 1. Bundle background & popup as ESM, and content scripts as classic IIFE (MV3 requirement)
  await Promise.all([
    esbuild.build({
      entryPoints: {
        'background/service-worker': path.join(SRC_DIR, 'background', 'service-worker.ts'),
        'popup/popup': path.join(SRC_DIR, 'popup', 'popup.ts'),
      },
      bundle: true,
      format: 'esm',
      target: ['chrome120', 'firefox128'],
      outdir: outDir,
      minify: false,
      sourcemap: false,
      legalComments: 'none',
    }),
    esbuild.build({
      entryPoints: {
        'content/main': path.join(SRC_DIR, 'content', 'main.ts'),
        'content/monaco-bridge': path.join(SRC_DIR, 'content', 'monaco-bridge.ts'),
      },
      bundle: true,
      format: 'iife',
      target: ['chrome120', 'firefox128'],
      outdir: outDir,
      minify: false,
      sourcemap: false,
      legalComments: 'none',
    }),
  ]);

  // 2. Generate theme stylesheet from TypeScript single source of truth
  await generateThemeStylesheet(path.join(outDir, 'content', 'theme.css'));

  // 3. Copy popup static files & generated icons
  await cp(path.join(SRC_DIR, 'popup', 'popup.html'), path.join(outDir, 'popup', 'popup.html'));
  await cp(path.join(SRC_DIR, 'popup', 'popup.css'), path.join(outDir, 'popup', 'popup.css'));
  await cp(path.join(SRC_DIR, 'icons'), path.join(outDir, 'icons'), { recursive: true });

  // 4. Write target-specific manifest.json
  const manifestJson = buildManifestForTarget(baseManifest, pkg.version, target);
  await writeFile(path.join(outDir, 'manifest.json'), manifestJson, 'utf8');

  return outDir;
}

export async function runBuild() {
  await generateAllIcons();
  const targets = parseTargetArg();
  const builtDirs = [];
  for (const target of targets) {
    builtDirs.push(await buildTarget(target));
  }
  return builtDirs;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dirs = await runBuild();
  for (const dir of dirs) {
    console.log(`Built extension target: ${dir}`);
  }
}

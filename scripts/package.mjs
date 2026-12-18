import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import JSZip from 'jszip';
import { runBuild } from './build.mjs';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');

async function collectFiles(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const absPath = path.join(dir, entry.name);
    const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(absPath, relPath)));
    } else {
      files.push({ absPath, relPath });
    }
  }

  return files;
}

async function zipDirectory(sourceDir, outZipPath) {
  const zip = new JSZip();
  const files = await collectFiles(sourceDir);

  for (const file of files) {
    const buffer = await readFile(file.absPath);
    // Always store forward-slash POSIX paths inside extension zip deliverables.
    zip.file(file.relPath.replace(/\\/g, '/'), buffer, {
      date: new Date('2026-01-01T00:00:00Z'),
    });
  }

  const archive = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  await writeFile(outZipPath, archive);
  const info = await stat(outZipPath);
  return { fileCount: files.length, bytes: info.size };
}

async function verifyZipDeliverable(zipPath) {
  const buf = await new Promise((resolve, reject) => {
    const chunks = [];
    createReadStream(zipPath)
      .on('data', (chunk) => chunks.push(chunk))
      .on('end', () => resolve(Buffer.concat(chunks)))
      .on('error', reject);
  });

  const zip = await JSZip.loadAsync(buf);
  const manifestEntry = zip.file('manifest.json');
  if (!manifestEntry) {
    throw new Error(`Deliverable ${zipPath} is missing manifest.json`);
  }

  const manifest = JSON.parse(await manifestEntry.async('string'));
  const requiredPaths = [
    manifest.action?.default_popup,
    ...(manifest.content_scripts ?? []).flatMap((cs) => [...(cs.css ?? []), ...(cs.js ?? [])]),
    ...Object.values(manifest.icons ?? {}),
  ].filter(Boolean);

  if (manifest.background?.service_worker) {
    requiredPaths.push(manifest.background.service_worker);
  }
  for (const script of manifest.background?.scripts ?? []) {
    requiredPaths.push(script);
  }

  for (const relPath of requiredPaths) {
    if (!zip.file(relPath)) {
      throw new Error(`Deliverable ${zipPath} references missing file "${relPath}"`);
    }
  }
}

export async function packageDeliverables() {
  const pkg = JSON.parse(await readFile(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const builtDirs = await runBuild();
  await mkdir(RELEASE_DIR, { recursive: true });

  const outputs = [];
  for (const distDir of builtDirs) {
    const target = path.basename(distDir);
    const zipName = `catppuccin-for-leetcode-v${pkg.version}-${target}.zip`;
    const outZipPath = path.join(RELEASE_DIR, zipName);
    const { fileCount, bytes } = await zipDirectory(distDir, outZipPath);
    await verifyZipDeliverable(outZipPath);
    outputs.push({ target, outZipPath, fileCount, bytes });
  }
  return outputs;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const results = await packageDeliverables();
  for (const item of results) {
    console.log(
      `Packaged ${item.target}: ${item.outZipPath} (${item.fileCount} files, ${item.bytes} bytes)`,
    );
  }
}

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const OUT_SVG = path.join(ROOT_DIR, 'docs', 'assets', 'flavors-showcase.svg');

async function loadPalettes() {
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT_DIR, 'src', 'theme', 'palettes.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
  });
  const code = result.outputFiles[0]?.text;
  if (!code) {
    throw new Error('Failed to bundle palettes.ts');
  }
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

function buildFlavorCard(flavor, x, y, w, h) {
  const c = flavor.colors;
  const badgeText = flavor.isDark ? 'DARK' : 'LIGHT';
  const swatchColors = [c.mauve, c.blue, c.teal, c.green, c.yellow, c.peach, c.red];

  const dots = swatchColors
    .map((hex, i) => `<circle cx="${x + 22 + i * 20}" cy="${y + 48}" r="6" fill="${hex}" />`)
    .join('\n    ');

  return `  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${c.base}" stroke="${c.surface1}" stroke-width="1.5" />
    <rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="32" rx="13" fill="${c.mantle}" />
    <rect x="${x + 1}" y="${y + 20}" width="${w - 2}" height="14" fill="${c.mantle}" />
    <text x="${x + 18}" y="${y + 22}" fill="${c.text}" font-family="'Segoe UI', system-ui, sans-serif" font-size="14" font-weight="700">${flavor.name}</text>
    <rect x="${x + w - 62}" y="${y + 9}" width="46" height="17" rx="8.5" fill="${c.surface0}" />
    <text x="${x + w - 39}" y="${y + 21}" text-anchor="middle" fill="${c.subtext1}" font-family="'Segoe UI', system-ui, sans-serif" font-size="9.5" font-weight="700">${badgeText}</text>
    ${dots}
    <rect x="${x + 16}" y="${y + 64}" width="${w - 32}" height="${h - 80}" rx="8" fill="${c.crust}" stroke="${c.surface0}" stroke-width="1" />
    <text x="${x + 28}" y="${y + 88}" fill="${c.overlay2}" font-family="'JetBrains Mono', Consolas, monospace" font-size="11.5" font-style="italic">// 1. Two Sum (${flavor.name})</text>
    <text x="${x + 28}" y="${y + 109}" font-family="'JetBrains Mono', Consolas, monospace" font-size="12">
      <tspan fill="${c.mauve}">def </tspan><tspan fill="${c.blue}">twoSum</tspan><tspan fill="${c.overlay2}">(</tspan><tspan fill="${c.maroon}">nums</tspan><tspan fill="${c.overlay2}">, </tspan><tspan fill="${c.maroon}">target</tspan><tspan fill="${c.overlay2}">):</tspan>
    </text>
    <text x="${x + 28}" y="${y + 130}" font-family="'JetBrains Mono', Consolas, monospace" font-size="12">
      <tspan fill="${c.text}">  seen </tspan><tspan fill="${c.sky}">= </tspan><tspan fill="${c.overlay2}">{}</tspan>
    </text>
    <text x="${x + 28}" y="${y + 151}" font-family="'JetBrains Mono', Consolas, monospace" font-size="12">
      <tspan fill="${c.mauve}">  for </tspan><tspan fill="${c.text}">i, x </tspan><tspan fill="${c.mauve}">in </tspan><tspan fill="${c.blue}">enumerate</tspan><tspan fill="${c.overlay2}">(</tspan><tspan fill="${c.maroon}">nums</tspan><tspan fill="${c.overlay2}">):</tspan>
    </text>
    <text x="${x + 28}" y="${y + 172}" font-family="'JetBrains Mono', Consolas, monospace" font-size="12">
      <tspan fill="${c.mauve}">    return </tspan><tspan fill="${c.overlay2}">[</tspan><tspan fill="${c.peach}">0</tspan><tspan fill="${c.overlay2}">, </tspan><tspan fill="${c.green}">"ok"</tspan><tspan fill="${c.overlay2}">]</tspan>
    </text>
  </g>`;
}

export async function generateShowcaseSvg() {
  const { CATPPUCCIN_FLAVORS, FLAVOR_ORDER } = await loadPalettes();
  const cardW = 376;
  const cardH = 196;
  const gap = 20;
  const padX = 24;
  const padY = 24;

  const cards = FLAVOR_ORDER.map((id, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = padX + col * (cardW + gap);
    const y = padY + row * (cardH + gap);
    return buildFlavorCard(CATPPUCCIN_FLAVORS[id], x, y, cardW, cardH);
  }).join('\n');

  const totalW = padX * 2 + cardW * 2 + gap;
  const totalH = padY * 2 + cardH * 2 + gap;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" role="img" aria-label="Catppuccin for LeetCode theme showcase displaying Latte, Frappe, Macchiato, and Mocha flavors">
  <rect width="${totalW}" height="${totalH}" rx="18" fill="#181825" />
${cards}
</svg>
`;

  await mkdir(path.dirname(OUT_SVG), { recursive: true });
  await writeFile(OUT_SVG, svg, 'utf8');
  return OUT_SVG;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = await generateShowcaseSvg();
  console.log(`Generated flavor showcase: ${out}`);
}

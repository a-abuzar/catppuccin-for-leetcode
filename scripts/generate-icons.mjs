import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';

const SIZES = [16, 32, 48, 128];
const OUT_DIR = path.resolve(import.meta.dirname, '..', 'src', 'icons');

const COLORS = {
  base: [0x1e, 0x1e, 0x2e],
  crust: [0x11, 0x11, 0x1b],
  mauve: [0xcb, 0xa6, 0xf7],
  teal: [0x94, 0xe2, 0xd5],
  peach: [0xfa, 0xb3, 0x87],
  surface1: [0x45, 0x47, 0x5a],
};

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixRgb(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

function blendPixel(dst, srcRgb, alpha) {
  const a = clamp(alpha, 0, 1);
  if (a <= 0) return;
  const inv = 1 - a;
  dst[0] = dst[0] * inv + srcRgb[0] * a;
  dst[1] = dst[1] * inv + srcRgb[1] * a;
  dst[2] = dst[2] * inv + srcRgb[2] * a;
  dst[3] = 255 * (a + (dst[3] / 255) * inv);
}

function sdRoundedBox(px, py, bx, by, r) {
  const dx = Math.abs(px) - bx + r;
  const dy = Math.abs(py) - by + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sampleIconPixel(nx, ny, aaWidth) {
  // Normalized coordinates in [-1, 1] space (matching 128x128 viewBox centered at 64,64)
  const px = nx;
  const py = ny;
  const out = [0, 0, 0, 0];

  // Outer squircle background: box half-width 0.875, radius 0.4375
  const bgDist = sdRoundedBox(px, py, 0.875, 0.875, 0.42);
  const bgAlpha = clamp(0.5 - bgDist / aaWidth, 0, 1);
  if (bgAlpha > 0) {
    const gradT = clamp((px + py + 1.6) / 3.2, 0, 1);
    const bgRgb = mixRgb(COLORS.base, COLORS.crust, gradT);
    out[0] = bgRgb[0];
    out[1] = bgRgb[1];
    out[2] = bgRgb[2];
    out[3] = 255 * bgAlpha;

    // Subtle Catppuccin rim highlight
    const borderDist = Math.abs(bgDist + 0.03) - 0.028;
    const borderAlpha = clamp(0.5 - borderDist / aaWidth, 0, 1) * bgAlpha;
    const rimT = clamp((px + py + 1.6) / 3.2, 0, 1);
    const rimRgb = mixRgb(COLORS.mauve, COLORS.teal, rimT);
    blendPixel(out, rimRgb, borderAlpha * 0.65);
  }

  const strokeRadius = 0.088;

  // Left '<' bracket in Mauve
  const leftDist = Math.min(
    sdSegment(px, py, -0.25, -0.34, -0.56, 0),
    sdSegment(px, py, -0.56, 0, -0.25, 0.34),
  );
  const leftAlpha = clamp(0.5 - (leftDist - strokeRadius) / aaWidth, 0, 1);
  blendPixel(out, COLORS.mauve, leftAlpha);

  // Right '>' bracket in Teal
  const rightDist = Math.min(
    sdSegment(px, py, 0.25, -0.34, 0.56, 0),
    sdSegment(px, py, 0.56, 0, 0.25, 0.34),
  );
  const rightAlpha = clamp(0.5 - (rightDist - strokeRadius) / aaWidth, 0, 1);
  blendPixel(out, COLORS.teal, rightAlpha);

  // Center Peach orb
  const dotDist = Math.hypot(px, py) - 0.145;
  const dotAlpha = clamp(0.5 - dotDist / aaWidth, 0, 1);
  blendPixel(out, COLORS.peach, dotAlpha);

  return out;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderIconPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const aaWidth = 2.4 / size;
  const sub = 3; // 3x3 supersampling per pixel

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      for (let sy = 0; sy < sub; sy++) {
        for (let sx = 0; sx < sub; sx++) {
          const ux = (x + (sx + 0.5) / sub) / size;
          const uy = (y + (sy + 0.5) / sub) / size;
          const sample = sampleIconPixel(ux * 2 - 1, uy * 2 - 1, aaWidth);
          r += sample[0];
          g += sample[1];
          b += sample[2];
          a += sample[3];
        }
      }

      const samples = sub * sub;
      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(clamp(r / samples, 0, 255));
      rgba[idx + 1] = Math.round(clamp(g / samples, 0, 255));
      rgba[idx + 2] = Math.round(clamp(b / samples, 0, 255));
      rgba[idx + 3] = Math.round(clamp(a / samples, 0, 255));
    }
  }

  return encodePng(size, size, rgba);
}

export async function generateAllIcons(targetDir = OUT_DIR) {
  await mkdir(targetDir, { recursive: true });
  const generated = [];
  for (const size of SIZES) {
    const filePath = path.join(targetDir, `icon${size}.png`);
    await writeFile(filePath, renderIconPng(size));
    generated.push(filePath);
  }
  return generated;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = await generateAllIcons();
  console.log(`Generated ${files.length} icons in ${OUT_DIR}`);
}

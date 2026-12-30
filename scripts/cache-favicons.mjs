#!/usr/bin/env node
/**
 * Build-time favicon cache.
 *
 * Downloads each partner domain's icon ONCE during the build and writes a single
 * SVG sprite with embedded data URIs to public/favicons/sprite.svg. The deployed
 * site then loads icons from its own domain (/favicons/sprite.svg); visitors
 * make no requests to Google or any other third-party icon service.
 *
 * Run manually: npm run cache:favicons
 * Runs automatically before `npm run build` (and therefore on Vercel).
 * If a domain fails, its cell stays empty; PartnerLogo shows a monogram instead.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const spriteTs = await import('node:fs/promises').then((fs) => fs.readFile(path.join(root, 'src/data/faviconSprite.ts'), 'utf8'));
const orderSource = spriteTs.split('FAVICON_SPRITE_ORDER')[1] ?? '';
const domains = [...new Set([...orderSource.matchAll(/'([a-z0-9.-]+\.[a-z]{2,})'/g)].map((match) => match[1]))];
const cols = Number(spriteTs.match(/FAVICON_SPRITE_COLS\s*=\s*(\d+)/)?.[1] ?? 16);
const cell = 48;
const rows = Math.max(1, Math.ceil(domains.length / cols));

if (!domains.length) {
  console.error('No domains found in src/data/faviconSprite.ts');
  process.exit(1);
}

const fetchIcon = async (domain) => {
  const url = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; AlienFlowSpace build)' },
    });
    if (!response.ok) return null;
    const contentType = response.headers.get('content-type') ?? 'image/png';
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 80) return null;
    return `data:${contentType.split(';')[0]};base64,${bytes.toString('base64')}`;
  } catch {
    return null;
  }
};

const icons = new Array(domains.length).fill(null);
let cursor = 0;
const workers = Array.from({ length: Math.min(12, domains.length) }, async () => {
  while (true) {
    const index = cursor++;
    if (index >= domains.length) return;
    icons[index] = await fetchIcon(domains[index]);
  }
});
await Promise.all(workers);

const cells = icons
  .map((href, index) => {
    if (!href) return '';
    const col = index % cols;
    const row = Math.floor(index / cols);
    const padding = 4;
    return `<image x="${col * cell + padding}" y="${row * cell + padding}" width="${cell - padding * 2}" height="${cell - padding * 2}" preserveAspectRatio="xMidYMid meet" href="${href}"/>`;
  })
  .filter(Boolean);

const width = cols * cell;
const height = rows * cell;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${cells.join('')}</svg>\n`;

const outDir = path.join(root, 'public/favicons');
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, 'sprite.svg'), svg);
const found = icons.filter(Boolean).length;
console.log(`Favicon sprite: ${found}/${domains.length} icons -> public/favicons/sprite.svg (${(svg.length / 1024).toFixed(0)} KB)`);

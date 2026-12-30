#!/usr/bin/env node
/**
 * Build-time partner icons.
 *
 * Reads partner icons stored in this repository (scripts/favicon-icons/*.webp,
 * 32 px) and publishes them per domain under public/favicons/icons/<domain>.webp.
 * The build makes no network requests, so Vercel does not depend on Google or
 * any other third-party icon service. Visitors load only the icons that enter
 * the viewport (`loading="lazy"`), not one large sprite.
 *
 * Run manually: npm run cache:favicons
 * Runs automatically before `npm run build` (and therefore on Vercel).
 * If a domain has no local icon, its file is absent and PartnerLogo shows a
 * monogram instead.
 */

import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const spriteTs = await readFile(path.join(root, 'src/data/faviconSprite.ts'), 'utf8');
const orderSource = spriteTs.split('FAVICON_SPRITE_ORDER')[1] ?? '';
const domains = [...new Set([...orderSource.matchAll(/'([a-z0-9.-]+\.[a-z]{2,})'/g)].map((match) => match[1]))];

if (!domains.length) {
  console.error('No domains found in src/data/faviconSprite.ts');
  process.exit(1);
}

const iconsDir = path.join(root, 'scripts/favicon-icons');
let entries = [];
try {
  entries = await readdir(iconsDir, { withFileTypes: true });
} catch {
  // No local icons yet: keep the output empty so each logo falls back to its monogram.
}

const localFiles = new Map();
for (const entry of entries) {
  if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== '.webp') continue;
  const domain = entry.name.slice(0, -'.webp'.length).toLowerCase();
  if (!localFiles.has(domain)) localFiles.set(domain, entry.name);
}

const outDir = path.join(root, 'public/favicons/icons');
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

let found = 0;
let totalBytes = 0;
const missing = [];
for (const domain of domains) {
  const local = localFiles.get(domain);
  if (!local) {
    missing.push(domain);
    continue;
  }
  try {
    const bytes = await readFile(path.join(iconsDir, local));
    if (bytes.length < 80) continue;
    await writeFile(path.join(outDir, `${domain}.webp`), bytes);
    totalBytes += bytes.length;
    found++;
  } catch {
    // Skip unreadable icons; the component falls back to the monogram.
  }
}

// Remove the old single-file sprite if it is still around.
await rm(path.join(root, 'public/favicons/sprite.svg'), { force: true });

console.log(
  `Favicon icons: ${found}/${domains.length} -> public/favicons/icons/ (${(totalBytes / 1024).toFixed(0)} KB, loaded on demand)`,
);
if (missing.length) {
  console.log(`Missing local icons (monogram fallback): ${missing.join(', ')}`);
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');
const size = (relative) => statSync(path.join(root, relative)).size;

test('homepage logo and loader map stay under their reduced weights', () => {
  assert.ok(existsSync(path.join(root, 'public/lovable-uploads/ALogo.png')));
  assert.ok(size('public/lovable-uploads/ALogo.png') <= 25 * 1024, 'ALogo.png should be under 25 KB');
  assert.ok(existsSync(path.join(root, 'public/lovable-uploads/earth-map.webp')));
  assert.ok(size('public/lovable-uploads/earth-map.webp') <= 40 * 1024, 'earth-map.webp should be under 40 KB');
  assert.ok(!existsSync(path.join(root, 'public/lovable-uploads/earth-map.jpg')), 'legacy earth-map.jpg should be gone');

  const loader = read('src/components/DaoLoader.tsx');
  assert.match(loader, /\/lovable-uploads\/earth-map\.webp/);
  assert.ok(!loader.includes('earth-map.jpg'));
  assert.match(read('index.html'), /rel="preload" href="\/lovable-uploads\/ALogo\.png"/);
});

test('compact local logos exist for Credix, UNSSC, Explore, Battlefy and BlitzGG', () => {
  const logos = {
    'UNSSC': '/lovable-uploads/Academy/UNSSC-mark.png',
    'Explore': '/lovable-uploads/Academy/Explore-mark.png',
    'Credix': '/lovable-uploads/Clubs/Credix.png',
    'Battlefy': '/lovable-uploads/Clubs/Battlefy-icon.svg',
    'BlitzGG': '/lovable-uploads/Clubs/BlitzGG-icon.svg',
  };
  const partners = read('src/data/partners.ts');
  for (const [name, logo] of Object.entries(logos)) {
    assert.ok(existsSync(path.join(root, `public${logo}`)), `${name} local logo must exist`);
    assert.match(partners, new RegExp(`name: '${name}'[^}]*logo: '${logo}'`), `${name} must use its local compact logo`);
  }
});

test('the 11 logos from Wikimedia Commons and cryptologos.cc are local and linked', () => {
  const logos = {
    'ChatGPT': '/chatgpt-logo.svg',
    'Claude': '/claude-logo.svg',
    'Gemini AI': '/gemini-logo.svg',
    'Grok': '/grok-logo.svg',
    'Bitcoin': '/lovable-uploads/Clubs/Bitcoin.svg',
    'Cosmos': '/lovable-uploads/Clubs/Cosmos.svg',
    'Ethereum': '/lovable-uploads/Clubs/Ethereum.svg',
    'PancakeSwap': '/lovable-uploads/Clubs/PancakeSwap.svg',
    'Polygon': '/lovable-uploads/Clubs/Polygon.svg',
    'Tron DAO': '/lovable-uploads/Clubs/Tron.svg',
    'Uniswap': '/lovable-uploads/Clubs/Uniswap.svg',
  };
  const partners = read('src/data/partners.ts');
  for (const [name, logo] of Object.entries(logos)) {
    const file = path.join(root, `public${logo}`);
    assert.ok(existsSync(file), `${name} local logo must exist`);
    assert.match(readFileSync(file, 'utf8').slice(0, 2000), /<svg[\s>]/, `${name} must be an SVG`);
    assert.match(partners, new RegExp(`name: '${name}'[^}]*logo: '${logo}'`), `${name} must use its local logo`);
  }
  assert.doesNotMatch(partners, /commons\.wikimedia\.org|cryptologos\.cc/, 'partners.ts must not keep remote logo URLs');
});

test('partner favicons are tiny per-domain files, not a sprite loaded on the homepage', () => {
  assert.ok(!existsSync(path.join(root, 'public/favicons/sprite.svg')), 'the large sprite should be removed');
  assert.ok(!read('src/data/faviconSprite.ts').includes('sprite.svg'));
  assert.ok(!read('src/lib/favicon.ts').includes('sprite.svg'));
  assert.match(read('src/lib/favicon.ts'), /FAVICON_ICON_PATH\}\/\$\{domain\}\.webp/);
  assert.ok(!existsSync(path.join(root, 'public/favicons/sprite.svg')));
});

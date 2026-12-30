import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(path.join(root, 'src/data/partners.ts'), 'utf8');

const entries = [...source.matchAll(/\{\s*name:\s*'((?:\\.|[^'\\])*)'([^{}]*)\}/g)].map((match) => ({
  name: match[1],
  dark: /\bdark:\s*true\b/.test(match[2]),
}));

const DARK_PILL_PARTNERS = [
  'Aragon DAO',
  'ArenaGG',
  'Atomic Wallet',
  'Battlefy',
  'Binance',
  'Bitcoin',
  'Bitget',
  'BlitzGG',
  'Bolt',
  'Brila Finance',
  'ChatGPT',
  'ESA',
  'Element',
  'Energy Web',
  'Goldfinch',
  'GrowGoogle',
  'HackMD',
  'Headspace',
  'Hugging Face',
  'Justdiggit',
  'Midjourney',
  'Nebula Genomics',
  'Phantom',
  'Pi Network',
  'Pionex',
  'Propy',
  'Signal',
  'Spotify',
  'Tether Gold',
  'The Sandbox',
  'UNESCO',
  'UNSSC',
  'Unity Learn',
  'Weedmaps',
];

test('the listed partners keep the dark logo pill and all other partners stay light', () => {
  assert.ok(entries.length >= 300, 'partner catalog should keep its entries');
  for (const name of ['Bolt', 'Midjourney']) {
    const matches = entries.filter((entry) => entry.name === name);
    assert.equal(matches.length, 1, `${name} must appear once in partners.ts`);
    assert.equal(matches[0].dark, true, `${name} must keep dark: true`);
  }
  const darkNames = [...new Set(entries.filter((entry) => entry.dark).map((entry) => entry.name))].sort();
  assert.deepEqual(darkNames, DARK_PILL_PARTNERS, 'only the listed partners may use the dark pill; all others stay light');
  for (const name of DARK_PILL_PARTNERS) {
    const matches = entries.filter((entry) => entry.name === name);
    assert.ok(matches.length >= 1, `${name} must appear in partners.ts`);
    assert.ok(matches.every((entry) => entry.dark), `${name} must use dark: true in every entry`);
  }
});

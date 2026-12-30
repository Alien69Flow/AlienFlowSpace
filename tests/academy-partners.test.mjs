import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

/** Load a TS data module (CommonJS) with the given relative imports mocked. */
const loadTs = (relative, deps = {}) => {
  const compiled = ts.transpileModule(read(relative), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const module = { exports: {} };
  const require = (id) => {
    if (id in deps) return deps[id];
    throw new Error(`Unexpected import ${id} in ${relative}`);
  };
  vm.runInNewContext(compiled, { module, exports: module.exports, require }, { filename: relative });
  return module.exports;
};

const partners = loadTs('src/data/partners.ts');
const academyCatalog = loadTs('src/data/academyCatalog.ts', { './partners': partners });
const clubs = loadTs('src/data/clubs.ts', {
  './partners': partners,
  '../lib/clubAnchor': loadTs('src/lib/clubAnchor.ts'),
});

const normalize = (value) => (value || '').trim().toLowerCase();
const normalizeUrl = (value) => normalize(value).replace(/\/+$/, '');
const duplicateNames = (list) => {
  const seen = new Set();
  return list.map((p) => normalize(p.name)).filter((name) => (seen.has(name) ? true : (seen.add(name), false)));
};

test('Academy wall and counter match and list each platform once', () => {
  const wall = academyCatalog.academyPartnerCategories.flatMap((category) => category.partners);
  assert.equal(partners.academyAllPartners.length, partners.academyPartnerCount);
  assert.equal(wall.length, partners.academyPartnerCount, 'counter must match the Academy wall total');
  assert.equal(duplicateNames(partners.academyAllPartners).length, 0, `Academy list duplicates: ${duplicateNames(partners.academyAllPartners)}`);
  assert.equal(duplicateNames(wall).length, 0, `Academy wall duplicates: ${duplicateNames(wall)}`);
  const urls = wall.map((p) => normalizeUrl(p.url)).filter(Boolean);
  assert.equal(new Set(urls).size, urls.length, 'Academy wall must not duplicate platform URLs');
  const identities = wall.map((p) => `${normalize(p.name)}|${normalizeUrl(p.url)}`);
  assert.equal(new Set(identities).size, identities.length, 'Academy wall must be unique by name and URL');
});

test('Academy unique list dedupes by name and URL in partners.ts', () => {
  const list = partners.uniquePartners([
    { name: 'Bolt', url: 'https://bolt.cello.so/3ULpYIYBm4L' },
    { name: ' bolt ', url: 'https://bolt.cello.so/3ULpYIYBm4L/' },
    { name: 'Bolt', url: 'https://bolt.new/' },
    { name: 'Midjourney', url: 'https://www.midjourney.com/' },
  ]);
  assert.deepEqual(list.map((partner) => partner.name), ['Bolt', 'Bolt', 'Midjourney']);
  assert.equal(partners.academyAllPartners.length, partners.academyPartnerCount);
  const keys = partners.academyAllPartners.map((partner) => partners.partnerIdentity(partner));
  assert.equal(new Set(keys).size, keys.length, 'academyAllPartners must be unique by name and URL');
});

test('wall, SEO, menus, chatbot and Clubs use the Academy list and count from partners.ts', () => {
  const read = (relative) => readFileSync(path.join(root, relative), 'utf8');
  assert.match(read('src/data/academyCatalog.ts'), /academyPartnerGroups/);
  assert.match(read('src/lib/seo.ts'), /import \{[^}]*\bacademyPartnerCount\b[^}]*\} from '@\/data\/partners'/);
  assert.match(read('src/lib/structuredData.ts'), /import \{ academyPartnerCount \} from '@\/data\/partners'/);
  assert.match(read('src/data/spaces.ts'), /partners: academyPartnerCount/);
  assert.match(read('src/components/AIChatbot.tsx'), /count: academyPartnerCount/);
  assert.match(read('src/data/clubs.ts'), /sections: \[\{ platforms: academyAllPartners \}\]/);
});

test('Academy club in Clubs uses the full Academy list without duplicates and matches the counter', () => {
  const academyClub = clubs.clubsCatalog.find((club) => club.id === 'academy');
  assert.ok(academyClub, 'Academy club must exist in clubsCatalog');
  const platforms = academyClub.sections.flatMap((section) => section.platforms);
  assert.equal(platforms.length, partners.academyPartnerCount, 'Academy club count must match the Academy counter');
  assert.equal(academyClub.partnerCount, partners.academyPartnerCount);
  assert.equal(duplicateNames(platforms).length, 0, `Academy club duplicates: ${duplicateNames(platforms)}`);
});

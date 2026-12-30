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
const conetworking = loadTs('src/data/conetworking.ts', { './partners': partners });
const clubs = loadTs('src/data/clubs.ts', {
  './partners': partners,
  '../lib/clubAnchor': loadTs('src/lib/clubAnchor.ts'),
});

const RWA_FLOW_COUNT = 21;
const platformNames = (list) => Array.from(list, (platform) => platform.name);

test('RWA Flow is named with a space and uses the same 21 platforms in Clubs, Academy and CoNetWorKing', () => {
  assert.equal(partners.rwaFlow.length, RWA_FLOW_COUNT, 'rwaFlow must list 21 platforms');
  const expectedNames = platformNames(partners.rwaFlow);

  // Academy catalog: visible label and 21 partners.
  const academyRwa = academyCatalog.academyPartnerCategories.find((category) => category.label === 'RWA Flow');
  assert.ok(academyRwa, 'Academy must have an "RWA Flow" category');
  assert.deepEqual(platformNames(academyRwa.partners), expectedNames);
  assert.equal(academyRwa.partners.length, RWA_FLOW_COUNT);

  // CoNetWorKing catalog: visible label and 21 partners.
  const conetRwa = conetworking.conetworkingPartnerCategories.find((category) => category.label === 'RWA Flow');
  assert.ok(conetRwa, 'CoNetWorKing must have an "RWA Flow" category');
  assert.deepEqual(platformNames(conetRwa.partners), expectedNames);
  assert.equal(conetRwa.partners.length, RWA_FLOW_COUNT);

  // Clubs catalog: visible name and 21 partners.
  const rwaClub = clubs.clubsCatalog.find((club) => club.id === 'rwa');
  assert.ok(rwaClub, 'Clubs must have the RWA Flow club');
  assert.equal(rwaClub.name, 'Δ RWA Flow');
  assert.equal(rwaClub.partnerCount, RWA_FLOW_COUNT);
  assert.deepEqual(platformNames(rwaClub.sections.flatMap((section) => section.platforms)), expectedNames);
  assert.equal(rwaClub.anchorId, 'rwa-flow', 'the club URL slug must match the new separated name');

  // Category summary lookup must understand the new spaced label.
  assert.match(read('src/i18n/content/index.ts'), /['"]RWA Flow['"]:\s*'rwa'/);
});

test('Academy and CoNetWorKing total counters include the 21 RWA Flow platforms', () => {
  assert.equal(partners.academyPartnerGroups.rwa.length, RWA_FLOW_COUNT);
  assert.equal(partners.conetworkingPartnerGroups.rwa.length, RWA_FLOW_COUNT);

  const academyCategories = academyCatalog.academyPartnerCategories;
  const academyWallTotal = academyCategories.reduce((total, category) => total + category.partners.length, 0);
  assert.equal(partners.academyPartnerCount, academyWallTotal, 'Academy counter must equal the sum of all categories');
  const academyWithoutRwa = academyCategories
    .filter((category) => category !== academyCategories.find((item) => item.label === 'RWA Flow'))
    .reduce((total, category) => total + category.partners.length, 0);
  assert.equal(partners.academyPartnerCount - academyWithoutRwa, RWA_FLOW_COUNT, 'Academy counter must include the 21 RWA Flow platforms');
  for (const name of platformNames(partners.rwaFlow)) {
    assert.ok(partners.academyAllPartners.some((platform) => platform.name === name), `${name} is missing from the Academy counter list`);
  }

  const conetCategories = conetworking.conetworkingPartnerCategories;
  const conetWallTotal = conetCategories.reduce((total, category) => total + category.partners.length, 0);
  assert.equal(partners.conetworkingPartnerCount, conetWallTotal, 'CoNetWorKing counter must equal the sum of all categories');
  const conetWithoutRwa = conetCategories
    .filter((category) => category !== conetCategories.find((item) => item.label === 'RWA Flow'))
    .reduce((total, category) => total + category.partners.length, 0);
  assert.equal(partners.conetworkingPartnerCount - conetWithoutRwa, RWA_FLOW_COUNT, 'CoNetWorKing counter must include the 21 RWA Flow platforms');
});

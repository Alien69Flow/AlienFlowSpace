import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import vm from 'node:vm';
import { clubAnchorId } from '../src/lib/clubAnchor.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

const loadTs = (relative, names) => {
  const source = read(relative);
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(compiled, { module, exports: module.exports });
  return Object.fromEntries(names.map((name) => [name, module.exports[name]]));
};

const { isClubOpen, allVisibleClubsOpen, toggleAllVisibleClubs } = loadTs(
  'src/lib/clubExpansion.ts',
  ['isClubOpen', 'allVisibleClubsOpen', 'toggleAllVisibleClubs'],
);

const clubs = [...read('src/data/clubs.ts').matchAll(/makeClub\(\{\s*id:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'/g)]
  .map(([, id, name]) => ({ id, anchor: clubAnchorId(name) }));

test('Open all opens the 22 clubs and Close all closes them', () => {
  assert.equal(clubs.length, 22);
  const visibleClubs = clubs.map((club) => ({ id: club.anchor, autoOpen: false }));

  let openClubs = {};
  assert.equal(allVisibleClubsOpen(openClubs, visibleClubs), false);

  const opened = toggleAllVisibleClubs(openClubs, visibleClubs);
  assert.equal(opened.nextOpen, true);
  openClubs = opened.openClubs;
  assert.equal(allVisibleClubsOpen(openClubs, visibleClubs), true);
  for (const club of visibleClubs) assert.equal(isClubOpen(openClubs, club), true);

  const closed = toggleAllVisibleClubs(openClubs, visibleClubs);
  assert.equal(closed.nextOpen, false);
  openClubs = closed.openClubs;
  assert.equal(allVisibleClubsOpen(openClubs, visibleClubs), false);
  for (const club of visibleClubs) assert.equal(isClubOpen(openClubs, club), false);
});

test('Open all and Close all also work with an active search filter', () => {
  const filtered = clubs
    .filter((club) => /privacy|rwa|social/i.test(club.id))
    .map((club) => ({ id: club.anchor, autoOpen: true }));
  assert.ok(filtered.length > 0 && filtered.length < clubs.length);

  const hiddenClub = clubs.find((club) => !filtered.some((item) => item.id === club.anchor));
  let openClubs = { [hiddenClub.anchor]: true };

  // Con la búsqueda activa los clubs coincidentes se abren solos; Close all
  // debe cerrarlos igualmente y no tocar los que quedan fuera del filtro.
  const closed = toggleAllVisibleClubs(openClubs, filtered);
  assert.equal(closed.nextOpen, false);
  openClubs = closed.openClubs;
  for (const club of filtered) assert.equal(isClubOpen(openClubs, club), false);
  assert.equal(openClubs[hiddenClub.anchor], true);

  const opened = toggleAllVisibleClubs(openClubs, filtered);
  assert.equal(opened.nextOpen, true);
  openClubs = opened.openClubs;
  for (const club of filtered) assert.equal(isClubOpen(openClubs, club), true);
  assert.equal(openClubs[hiddenClub.anchor], true);

  const clubsPage = read('src/pages/Clubs.tsx');
  assert.match(clubsPage, /toggleAllVisibleClubs\(openClubs, visibleClubs\)/);
  assert.match(clubsPage, /allVisibleClubsOpen\(openClubs, visibleClubs\)/);
  assert.match(clubsPage, /const visibleClubs = filteredFeatured\.map/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(path.join(root, 'src/lib/filterParams.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

const make = (location) => {
  let replaced = null;
  const pageLocation = { pathname: '/clubs', search: '', hash: '', ...location };
  const window = {
    history: {
      state: null,
      replaceState: (_state, _title, url) => {
        replaced = url;
      },
    },
  };
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module,
    exports: module.exports,
    URLSearchParams,
    window,
  });
  return {
    api: module.exports,
    location: pageLocation,
    get replaced() {
      return replaced;
    },
  };
};

test('filters write q and category into the URL and keep the hash', () => {
  const page = make({ search: '?q=trading+view', hash: '#dataflow' });
  page.api.replaceFilterUrl({ category: 'Data Science' }, page.location);
  assert.equal(page.replaced, '/clubs?q=trading+view&category=Data+Science#dataflow');
});

test('empty filter values are removed from the URL', () => {
  const page = make({ search: '?q=proton&category=Healthcare' });
  page.api.replaceFilterUrl({ q: '', category: null }, page.location);
  assert.equal(page.replaced, '/clubs');
});

test('no history write when the URL does not change', () => {
  const page = make({ search: '?q=proton' });
  page.api.replaceFilterUrl({ q: 'proton' }, page.location);
  assert.equal(page.replaced, null);
});

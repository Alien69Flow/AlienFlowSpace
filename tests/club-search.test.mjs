import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(path.join(root, 'src/lib/clubSearch.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const module = { exports: {} };
vm.runInNewContext(compiled, { module, exports: module.exports });
const { matchesQuery, platformMatches, countPlatformMatches, matchingPlatformNames } = module.exports;

test('search ignores case, accents, spaces and signs', () => {
  assert.equal(matchesQuery('TRADÍNG VÍEW', 'TradingView'), true);
  assert.equal(matchesQuery('  trading---view!! ', 'TradingView'), true);
  assert.equal(matchesQuery('tradingview', 'Trading View'), true);
  assert.equal(matchesQuery('espanol', 'Español'), true);
  assert.equal(matchesQuery('proton', 'Proton'), true);
});

test('search matches loose words in any order', () => {
  assert.equal(matchesQuery('vpn email', 'Proton', 'Privacy-first email & VPN'), true);
  assert.equal(matchesQuery('email vpn', 'Proton', 'Privacy-first email & VPN'), true);
  assert.equal(matchesQuery('email trading', 'TradingView', 'Market charts'), false);
});

test('search finds platforms by domain and URL', () => {
  const tradingView = {
    name: 'TradingView',
    description: 'Market charts, indicators and trading analysis',
    url: 'https://www.tradingview.com/',
    domain: 'tradingview.com',
  };
  assert.equal(platformMatches(tradingView, 'tradingview.com'), true);
  assert.equal(platformMatches(tradingView, '  TRADINGVIEW.COM!! '), true);
  assert.equal(platformMatches(tradingView, 'https://www.tradingview.com/'), true);
  assert.equal(platformMatches(tradingView, 'tradingview'), true);
  assert.equal(platformMatches(tradingView, 'example.com'), false);

  const proton = { name: 'Proton', url: 'https://proton.me/', description: 'Encrypted email' };
  assert.equal(platformMatches(proton, 'proton.me'), true);
  assert.equal(platformMatches(proton, 'www.proton.me'), true);
  assert.equal(platformMatches({ name: 'Foo', url: 'https://foo.example/path' }, 'foo.example'), true);

  const gitbook = {
    name: 'GitBook',
    url: 'https://alienflowspace.gitbook.io/DAO',
    domain: 'alienflowspace.gitbook.io',
    faviconDomain: 'gitbook.com',
  };
  assert.equal(platformMatches(gitbook, 'gitbook.com'), true);
});

test('club matching counts platforms found by domain', () => {
  const club = {
    name: 'Δ HealthFlow',
    description: 'Decentralized healthcare',
    sections: [
      {
        platforms: [
          { name: 'Fitbit', url: 'https://www.fitbit.com/', domain: 'fitbit.com', description: 'Activity tracking' },
          { name: 'Proton', url: 'https://proton.me/', domain: 'proton.me', description: 'Privacy email & VPN' },
        ],
      },
    ],
  };
  assert.equal(countPlatformMatches(club, 'fitbit.com'), 1);
  assert.equal(countPlatformMatches(club, 'PROTON.ME'), 1);
  assert.equal(countPlatformMatches(club, 'fitbit'), 1);
  assert.equal(countPlatformMatches(club, 'example.com'), 0);
  assert.deepEqual(matchingPlatformNames(club, 'PROTON'), ['Proton']);
  assert.deepEqual(matchingPlatformNames(club, 'fitbit.com'), ['Fitbit']);
  assert.deepEqual(matchingPlatformNames(club, 'example.com'), []);
});

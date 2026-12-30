import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');
const source = read('src/lib/clubSearch.ts');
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

test('partner search covers name, description, loose words and case or accents', () => {
  const fitbit = {
    name: 'Fitbit',
    description: 'Activity and health tracking',
    url: 'https://www.fitbit.com/',
    domain: 'fitbit.com',
  };
  const tradingView = {
    name: 'TradingView',
    description: 'Market charts, indicators and trading analysis',
    url: 'https://www.tradingview.com/',
    domain: 'tradingview.com',
  };
  const proton = {
    name: 'Proton',
    description: 'Correo cifrado y VPN con análisis de privacidad',
    url: 'https://proton.me/',
    domain: 'proton.me',
  };

  // Name
  assert.equal(platformMatches(fitbit, 'Fitbit'), true);
  assert.equal(platformMatches(tradingView, 'TRADINGVIEW'), true);

  // Description
  assert.equal(platformMatches(fitbit, 'activity'), true);
  assert.equal(platformMatches(tradingView, 'indicators'), true);

  // Loose words, in any order and mixed case
  assert.equal(platformMatches(fitbit, 'HEALTH TRACKING'), true);
  assert.equal(platformMatches(fitbit, 'tracking health'), true);
  assert.equal(platformMatches(tradingView, 'charts analysis'), true);

  // Accents in the query and in the description
  assert.equal(platformMatches(tradingView, 'TRADÍNG VÍEW'), true);
  assert.equal(platformMatches(proton, 'ANÁLISIS PRIVACIDAD'), true);
  assert.equal(platformMatches(proton, 'analisis privacidad'), true);

  // A partner that does not match stays out
  assert.equal(platformMatches(fitbit, 'private email'), false);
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

test('club platform counter uses singular for one match and plural for several', () => {
  const card = read('src/components/FeaturedClubCard.tsx');
  assert.match(card, /t\(platformCount === 1 \? 'fc\.platformMatching' : 'fc\.platformsMatching'\)/);
  assert.match(card, /t\(platformCount === 1 \? 'fc\.platform' : 'fc\.platforms'\)/);
  assert.doesNotMatch(card, /fc\.matchingSearch/);

  for (const locale of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const content = read(`src/i18n/content/${locale}.ts`);
    assert.match(content, /^fc\.platformMatching\|.+$/m, `${locale} needs the singular matching phrase`);
    assert.match(content, /^fc\.platformsMatching\|.+$/m, `${locale} needs the plural matching phrase`);
  }
  const english = read('src/i18n/content/en.ts');
  assert.match(english, /^fc\.platformMatching\|platform matching your search$/m);
  assert.match(english, /^fc\.platformsMatching\|platforms matching your search$/m);
  const spanish = read('src/i18n/content/es.ts');
  assert.match(spanish, /^fc\.platformMatching\|plataforma que coincide con tu búsqueda$/m);
  assert.match(spanish, /^fc\.platformsMatching\|plataformas que coinciden con tu búsqueda$/m);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

test('Vercel Analytics and Speed Insights mount only after explicit consent', () => {
  const main = read('src/main.tsx');
  assert.doesNotMatch(main, /@vercel\/analytics|@vercel\/speed-insights/);
  assert.doesNotMatch(main, /<Analytics\b|<SpeedInsights\b/);
  assert.match(main, /<ConsentAnalytics\s*\/>/);

  const gate = read('src/components/ConsentAnalytics.tsx');
  assert.match(gate, /readConsent\(\)/);
  assert.match(gate, /onConsentChange\(setConsent\)/);
  assert.match(gate, /if \(consent !== 'accepted'\) return null;/);
  assert.match(gate, /<Analytics\s*\/>/);
  assert.match(gate, /<SpeedInsights\s*\/>/);
  assert.match(gate, /import\('@vercel\/analytics\/react'\)/);
  assert.match(gate, /import\('@vercel\/speed-insights\/react'\)/);
  assert.match(gate, /if \(consent === 'accepted'\) \{\s*loadAnalytics\(\);/);

  const analytics = read('src/lib/analytics.ts');
  assert.doesNotMatch(analytics, /^import .* from '@vercel\/analytics';/m);
  assert.match(analytics, /if \(!hasThirdPartyConsent\(\)\) return;/);
  assert.match(analytics, /import\('@vercel\/analytics'\)/);
  assert.match(analytics, /vercelTrack\(event, data\)/);

  const consent = read('src/lib/consent.ts');
  assert.match(consent, /export const hasThirdPartyConsent = \(\): boolean => readConsent\(\) === 'accepted'/);
  assert.match(consent, /openCookieSettings/);
  assert.match(consent, /onOpenCookieSettings/);
});

test('CoinGecko market data, dashboard and ticker stay off without accepted cookies', () => {
  const marketData = read('src/lib/marketData.ts');
  assert.match(
    marketData,
    /if \(!hasThirdPartyConsent\(\)\) \{\s*throw new Error\('Market data requires cookie consent'\);/,
  );

  const dashboard = read('src/components/MarketDashboard.tsx');
  assert.match(dashboard, /onConsentChange\(setConsent\)/);
  assert.match(dashboard, /if \(readConsent\(\) !== 'accepted'\) return;/);
  assert.match(dashboard, /if \(consent !== 'accepted'\) \{/);
  assert.match(dashboard, /t\('cookie\.marketOff'\)/);
  assert.match(dashboard, /openCookieSettings/);

  const ticker = read('src/components/PriceTicker.tsx');
  assert.match(ticker, /onConsentChange\(setConsent\)/);
  assert.match(ticker, /if \(consent !== 'accepted'\) \{\s*setAssets\(\[\]\);\s*setLoaded\(false\);\s*return;/);
  assert.match(ticker, /consent === 'accepted' && assets\.length > 0/);
  assert.match(ticker, /t\('cookie\.tickerOff'\)/);
});

test('the cookie banner warns what stops working and can be reopened later', () => {
  const cookie = read('src/components/CookieConsent.tsx');
  assert.match(cookie, /t\('cookie\.warning'\)/);
  assert.match(cookie, /role="note"/);
  assert.match(cookie, /onOpenCookieSettings/);
  assert.match(cookie, /fixed bottom-0 left-0 right-0 z-50/);

  const footer = read('src/components/Footer.tsx');
  assert.match(footer, /openCookieSettings/);
  assert.match(footer, /t\('cookie\.settings'\)/);

  const language = read('src/i18n/LanguageContext.tsx');
  for (const key of ['cookie.desc', 'cookie.warning', 'cookie.settings', 'cookie.walletOff', 'cookie.marketTitle', 'cookie.marketOff', 'cookie.tickerOff']) {
    const matches = language.match(new RegExp(`'${key.replace('.', '\\.')}'`, 'g')) ?? [];
    assert.equal(matches.length, 7, `${key} must exist in all 7 languages`);
  }
  const warningLines = language
    .split('\n')
    .filter((line) => line.includes("'cookie.warning':"));
  assert.equal(warningLines.length, 7);
  for (const line of warningLines) {
    assert.match(line, /Vercel/);
    assert.match(line, /AdSense/);
    assert.match(line, /CoinGecko/);
    assert.match(line, /Reown\/WalletConnect/);
  }
});

test('the wallet SDK loads only after consent and Vercel scripts are removed on withdrawal', () => {
  const connect = read('src/components/Header/ConnectButton.tsx');
  assert.match(connect, /onConsentChange/);
  assert.match(connect, /if \(consent !== 'accepted'\) \{[\s\S]*toast\.info\(t\('cookie\.walletOff'\)\)[\s\S]*openCookieSettings\(\);/);
  assert.match(connect, /consent === 'accepted' && walletMounted \?/);
  assert.doesNotMatch(connect, /onClick=\{\(\) => setWalletMounted\(true\)\}/);

  const appkit = read('src/config/appkit.ts');
  assert.match(appkit, /hasThirdPartyConsent\(\)/);
  assert.match(appkit, /Wallet connection requires cookie consent/);

  const analytics = read('src/lib/analytics.ts');
  assert.match(analytics, /export const unloadAnalyticsScripts/);
  assert.ok(analytics.includes('script[data-sdkn^="@vercel/analytics"]'));
  assert.ok(analytics.includes('script[data-sdkn^="@vercel/speed-insights"]'));
  assert.match(analytics, /delete w\.va;/);
  assert.match(analytics, /delete w\.si;/);

  const gate = read('src/components/ConsentAnalytics.tsx');
  assert.match(gate, /unloadAnalyticsScripts\(\)/);
});

test('third-party resources on the page are local or gated by consent', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  assert.match(html, /rel="preload" href="\/fonts\/exo-latin\.woff2"/);
  assert.ok(existsSync(path.join(root, 'public/fonts/exo-latin.woff2')));
  assert.ok(existsSync(path.join(root, 'public/fonts/exo-latin-ext.woff2')));
  assert.ok(statSync(path.join(root, 'public/fonts/exo-latin.woff2')).size < 40 * 1024);
  assert.match(read('src/index.css'), /@font-face[\s\S]*font-family: 'Exo'[\s\S]*exo-latin\.woff2/);

  const financial = read('src/components/FinancialFreedomSection.tsx');
  assert.doesNotMatch(financial, /upload\.wikimedia\.org/);
  assert.match(financial, /\/lovable-uploads\/coins\/btc\.png/);

  const adBanner = read('src/components/AdBanner.tsx');
  assert.match(adBanner, /consent !== 'accepted'/);
  assert.match(adBanner, /ADSENSE_SCRIPT_ID\)\?\.remove\(\)/);

  const appkit = read('src/config/appkit.ts');
  assert.match(appkit, /analytics: false/);
  assert.doesNotMatch(appkit, /analytics: true/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

test('all public routes exist and the platform profile route is registered', () => {
  const app = read('src/App.tsx');
  const routes = [...app.matchAll(/path="([^"]*)"/g)].map((match) => match[1]).filter((route) => route !== '*');
  for (const route of ['/', 'about', 'academy', 'academy/:slug', 'alien-trip', 'clubs', 'conetworking', 'contact', 'privacy-policy', 'terms-of-service']) {
    assert.ok(routes.includes(route), `missing route ${route}`);
  }
  assert.equal(new Set(routes).size, routes.length, 'duplicate route path');
  assert.match(app, /<Route index /);
  assert.ok(!app.includes('LangRoutes'), 'localized routes must be removed');
});

test('legacy language routes redirect to clean English paths', () => {
  const app = read('src/App.tsx');
  assert.match(app, /\/\(en\|es\|pt\|fr\|zh\|hi\|ja\)/);
  assert.ok(app.includes('LanguageRedirect'));
  const seo = read('src/lib/seo.ts');
  for (const lang of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    assert.ok(seo.includes(`'${lang}'`), `LEGACY_LANG_PREFIXES should include ${lang}`);
  }
  const config = JSON.parse(read('vercel.json'));
  const redirects = config.redirects ?? [];
  for (const lang of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const exact = redirects.find((r) => r.source === `/${lang}`);
    const subtree = redirects.find((r) => r.source === `/${lang}/:path*`);
    assert.ok(exact && exact.permanent === true && exact.destination === '/', `missing /${lang} redirect`);
    assert.ok(subtree && subtree.permanent === true && subtree.destination === '/:path*', `missing /${lang}/:path* redirect`);
  }
  assert.ok(config.rewrites.some((r) => r.source === '/academy/(.*)'), 'profile URLs need a Vercel rewrite');
});

test('index.html and sitemap only expose English URLs', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="en">/);
  assert.ok(!/hreflang=/.test(html), 'hreflang alternates must be gone');
  assert.match(html, /<link rel="canonical" href="https:\/\/alienflow\.space\/" \/>/);
  assert.match(html, /property="og:locale" content="en_US"/);

  const sitemap = read('public/sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.ok(locs.length > 20, 'sitemap should include the platform profiles');
  for (const loc of locs) {
    assert.ok(loc.startsWith('https://alienflow.space/'), `bad sitemap URL ${loc}`);
    assert.ok(!/^https:\/\/alienflow\.space\/(en|es|pt|fr|zh|hi|ja)(\/|$)/.test(loc), `language URL still in sitemap: ${loc}`);
  }
});

test('main pages have no bg-white/92 and no duplicate literal external links', () => {
  for (const file of ['src/pages/Academy.tsx', 'src/pages/Clubs.tsx', 'src/pages/CoNetWorKing.tsx']) {
    const source = read(file);
    assert.ok(!source.includes('bg-white/92'), `${file} still has bg-white/92`);
    const links = [...source.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
    const seen = new Set();
    const duplicates = links.filter((href) => (seen.has(href) ? true : (seen.add(href), false)));
    assert.deepEqual([...new Set(duplicates)], [], `${file} has duplicated links`);
  }
});

test('mobile menu closes on navigation, scrim and Escape', () => {
  const nav = read('src/components/Header/MobileNav.tsx');
  assert.match(nav, /role="dialog"/);
  assert.match(nav, /onClick=\{close\}/);
  assert.match(nav, /af-sheet-scrim/);
  assert.match(nav, /event\.key === 'Escape'/);
  const closeCount = (nav.match(/onClick=\{close\}/g) ?? []).length;
  assert.ok(closeCount >= 4, 'nav links should call close');
});

test('favicons are served from our own domain sprite', () => {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx|css|html)$/.test(entry.name)) files.push(full);
    }
  };
  walk(path.join(root, 'src'));
  files.push(path.join(root, 'index.html'));
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.ok(!source.includes('google.com/s2/favicons'), `${path.relative(root, file)} still calls Google favicons`);
  }
  const spriteData = read('src/data/faviconSprite.ts');
  assert.match(spriteData, /FAVICON_SPRITE_PATH = '\/favicons\/sprite\.svg'/);
  assert.ok(existsSync(path.join(root, 'scripts/cache-favicons.mjs')), 'build-time sprite generator is missing');
  assert.match(read('scripts/cache-favicons.mjs'), /sprite\.svg/);
  assert.match(read('src/components/PartnerLogo.tsx'), /faviconSpriteStyle/);
});

test('partner links are tagged and tracked', () => {
  for (const file of ['src/components/PartnerWall.tsx', 'src/components/FeaturedClubCard.tsx', 'src/pages/AcademyPartner.tsx', 'src/pages/CoNetWorKing.tsx']) {
    const source = read(file);
    assert.match(source, /withAffiliate/);
    assert.match(source, /trackEvent/);
    assert.match(source, /outbound_click/);
    assert.match(source, /affiliate_click/);
    assert.match(source, /sponsored/);
  }
});

test('AI FLOW referral links are covered by the affiliate host list', () => {
  const affiliate = read('src/lib/affiliate.ts');
  const partners = read('src/data/partners.ts');
  for (const host of ['bolt.cello.so', 'freebuff.com', 'lovable.dev', 'elevenlabs.io']) {
    assert.ok(affiliate.includes(host), `${host} missing from affiliate hosts`);
  }
  assert.match(partners, /https:\/\/bolt\.cello\.so\/3ULpYIYBm4L/);
});

test('privacy and RWA clubs exist with privacy partners', () => {
  const clubs = read('src/pages/Clubs.tsx');
  assert.ok(clubs.includes('PrivacyFlow'));
  assert.ok(clubs.includes('RWAFlow'));
  const partners = read('src/data/partners.ts');
  assert.match(partners, /export const privacyFlow\b/);
  for (const name of ['Tor Project', 'Signal', 'Mullvad VPN', 'Proton', 'Tails', 'Qubes OS', 'Bitwarden']) {
    assert.ok(partners.includes(name), `${name} missing from privacy partners`);
  }
});

test('sponsor slots exist per club and the contact page offers sponsorship', () => {
  assert.match(read('src/data/sponsors.ts'), /club:\$\{string\}/);
  assert.match(read('src/components/FeaturedClubCard.tsx'), /AdBanner slot=\{`club:\$\{id\}`\}/);
  assert.match(read('src/pages/Contact.tsx'), /Sponsor a Club/);
});

test('global search covers pages, 22 clubs and opens with Ctrl/Cmd+K', () => {
  const index = read('src/data/searchIndex.ts');
  const clubEntries = index.match(/\{ name: 'Δ /g) ?? [];
  assert.equal(clubEntries.length, 22);
  assert.match(read('src/components/GlobalSearch.tsx'), /metaKey \|\| event\.ctrlKey/);
  assert.match(read('src/components/GlobalSearch.tsx'), /af:open-search/);
  assert.match(read('src/components/Layout.tsx'), /<GlobalSearch \/>/);
  assert.match(read('src/components/Header/DesktopNav.tsx'), /af:open-search/);
  assert.match(read('src/components/Header/MobileNav.tsx'), /af:open-search/);
});

test('CI runs the test suite', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts.test, 'node --test tests/*.test.mjs');
  assert.match(read('.github/workflows/ci.yml'), /npm test/);
});

test('periodic link check covers partners.ts and alerts on failures', () => {
  const workflow = read('.github/workflows/link-check.yml');
  assert.match(workflow, /schedule:/);
  assert.match(workflow, /cron:/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /issues: write/);
  assert.match(workflow, /node scripts\/check-links\.mjs/);
  assert.match(workflow, /link-check-failures\.md/);
  assert.match(workflow, /gh issue create/);
  assert.match(workflow, /gh issue edit/);
  assert.match(workflow, /gh issue close/);
  const script = read('scripts/check-links.mjs');
  assert.match(script, /src\/data/);
  assert.match(script, /link-check-failures\.md/);
  assert.match(script, /process\.exitCode = 1/);
});


test('club index lets visitors step through all clubs', () => {
  const index = read('src/components/ClubIndex.tsx');
  assert.match(index, /jumpToClubById/);
  assert.match(index, /t\('cl\.prevClub'\)/);
  assert.match(index, /t\('cl\.nextClub'\)/);
  assert.match(read('src/lib/clubAnchor.ts'), /export const jumpToClubById/);
});

test('newsletter uses the same-origin endpoint without bundling Supabase', () => {
  const newsletter = read('src/components/NewsletterSubscription.tsx');
  assert.doesNotMatch(newsletter, /integrations\/supabase|@supabase/);
  assert.match(newsletter, /submitNewsletter/);
  assert.match(newsletter, /newsletter_fallback/);
  assert.match(read('src/lib/newsletter.ts'), /\/api\/newsletter/);
});

test('pages do not nest a second <main> inside the layout main', () => {
  const pages = readdirSync(path.join(root, 'src/pages')).filter((file) => file.endsWith('.tsx'));
  for (const page of pages) {
    assert.ok(!read(`src/pages/${page}`).includes('<main'), `${page} must not nest a second <main>`);
  }
});

test('header restores the planet language selector and keeps Spaces after the nav links', () => {
  const desktop = read('src/components/Header/DesktopNav.tsx');
  assert.match(desktop, /planet-language-button/);
  assert.match(desktop, /LANGUAGES/);
  assert.match(desktop, /onSelect=\{\(\) => setLang\(option\.lang\)\}/);
  const navIndex = desktop.indexOf('navLinks.map');
  const spacesIndex = desktop.indexOf('xl:hidden');
  assert.ok(navIndex > -1 && spacesIndex > navIndex, 'Spaces dropdown must come after About, AlienTrip and Contact');
  const mobile = read('src/components/Header/MobileNav.tsx');
  const navigateIndex = mobile.indexOf("t('menu.navigate')");
  const mobileSpacesIndex = mobile.indexOf("t('menu.spaces')");
  assert.ok(navigateIndex > -1 && mobileSpacesIndex > navigateIndex, 'mobile Spaces section must come after the nav links');
  assert.match(mobile, /setLang\(option\.lang\)/);
  const language = read('src/i18n/LanguageContext.tsx');
  assert.match(language, /export const LANGUAGES/);
  assert.match(language, /'menu.search'/);
});

test('partner wall has category summaries, counts on chips and English text', () => {
  const catalog = read('src/data/academyCatalog.ts');
  const summaries = catalog.match(/summary:/g) ?? [];
  assert.ok(summaries.length >= 11, 'every Academy category needs a summary');
  const wall = read('src/components/PartnerWall.tsx');
  assert.ok(!/\}\s*socios/.test(wall), 'wall text must be in English');
  assert.match(wall, /category\.summary/);
  assert.match(wall, /shownInCategory/);
  assert.match(wall, /\{categoryCount\}/);
});

test('Academy, Clubs and CoNetWorKing content is translated into the seven selector languages', () => {
  const parse = (file) => {
    const map = new Map();
    for (const line of read(file).split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('export')) continue;
      const separator = trimmed.indexOf('|');
      if (separator === -1) continue;
      map.set(trimmed.slice(0, separator).trim(), trimmed.slice(separator + 1).trim());
    }
    return map;
  };
  const base = parse('src/i18n/content/en.ts');
  assert.ok(base.size > 300, 'English content dictionary is too small');
  for (const lang of ['es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const dictionary = parse(`src/i18n/content/${lang}.ts`);
    assert.equal(dictionary.size, base.size, `${lang} must have the same keys as English`);
    for (const key of base.keys()) {
      assert.ok(dictionary.has(key), `${lang} is missing ${key}`);
      assert.ok(dictionary.get(key), `${lang} has an empty ${key}`);
    }
  }
  for (const file of ['src/pages/Academy.tsx', 'src/pages/Clubs.tsx', 'src/pages/CoNetWorKing.tsx']) {
    const source = read(file);
    assert.match(source, /useLanguage/, `${file} must read the selected language`);
  }
  const language = read('src/i18n/LanguageContext.tsx');
  assert.match(language, /contentTranslations/);
});

test('CoNetWorKing shows live market data without the blocked CoinMarketCap widget', () => {
  const page = read('src/pages/CoNetWorKing.tsx');
  assert.doesNotMatch(page, /files\.coinmarketcap\.com/);
  assert.doesNotMatch(page, /coinmarketcap-currency-widget/);
  assert.match(page, /<MarketDashboard \/>/);
  assert.ok(!page.includes('<main'), 'CoNetWorKing must not nest a second <main> inside the layout main');
  const dashboard = read('src/components/MarketDashboard.tsx');
  assert.match(dashboard, /loadMarketSnapshot/);
  assert.match(dashboard, /aria-label="Refresh market data"/);
  assert.match(dashboard, /FearGreedGauge/);
  const data = read('src/lib/marketData.ts');
  assert.match(data, /api\.coingecko\.com/);
  assert.match(data, /api\.alternative\.me/);
  assert.match(data, /api\.gold-api\.com/);
  assert.match(data, /open\.er-api\.com/);
  assert.match(data, /api\.coinlore\.net/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isAffiliateUrl } from '../src/lib/affiliate.ts';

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
    assert.ok(exact && exact.statusCode === 301 && exact.destination === '/', `missing /${lang} 301 redirect`);
    assert.ok(subtree && subtree.statusCode === 301 && subtree.destination === '/:path*', `missing /${lang}/:path* 301 redirect`);
    assert.ok(exact.permanent === undefined && subtree.permanent === undefined, `/${lang} redirects must not use permanent (Vercel would send 308)`);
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

test('static 404 follows the saved interface language in all seven languages', () => {
  const html = read('public/404.html');
  assert.match(html, /localStorage\.getItem\('af-lang'\)/);
  assert.match(html, /document\.documentElement\.lang = lang/);
  assert.match(html, /data-i18n="heading"/);
  assert.match(html, /data-i18n="nav\.about"/);
  for (const lang of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    assert.match(html, new RegExp(`\\b${lang}: \\{`), `static 404 needs ${lang} copy`);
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

test('favicons are served from our own domain, one small lazy icon per partner', () => {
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
  assert.match(spriteData, /FAVICON_ICON_PATH = '\/favicons\/icons'/);
  assert.ok(existsSync(path.join(root, 'scripts/cache-favicons.mjs')), 'build-time icon publisher is missing');
  const cacheScript = read('scripts/cache-favicons.mjs');
  assert.match(cacheScript, /favicons\/icons/);
  assert.ok(!/google\.com|gstatic|https?:\/\/(?!www\.w3\.org\/)/.test(cacheScript), 'icon build must not call any external URL');
  assert.ok(!/\bfetch\s*\(/.test(cacheScript), 'icon build must not fetch icons from the network');
  const localIcons = existsSync(path.join(root, 'scripts/favicon-icons')) ? readdirSync(path.join(root, 'scripts/favicon-icons')) : [];
  assert.ok(localIcons.length > 200, 'partner icons must be stored in the repository');
  assert.ok(localIcons.every((name) => name.endsWith('.webp')), 'partner icons must be small WebP files');
  const totalIconBytes = localIcons.reduce((sum, name) => sum + readFileSync(path.join(root, 'scripts/favicon-icons', name)).length, 0);
  assert.ok(totalIconBytes < 200 * 1024, `partner icons weigh too much: ${Math.round(totalIconBytes / 1024)} KB`);
  const partnerLogo = read('src/components/PartnerLogo.tsx');
  assert.match(partnerLogo, /faviconIconUrl/);
  assert.match(partnerLogo, /loading="lazy"/);
  const partnerWall = read('src/components/PartnerWall.tsx');
  assert.match(partnerWall, /faviconIconUrl/);
  assert.match(partnerWall, /loading="lazy"/);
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

test('affiliate partner links (such as Bolt) get sponsored rel and affiliate_click on Academy, Clubs and CoNetWorKing', () => {
  const pages = {
    Academy: read('src/pages/Academy.tsx'),
    Clubs: read('src/pages/Clubs.tsx'),
    CoNetWorKing: read('src/pages/CoNetWorKing.tsx'),
  };

  assert.match(pages.Academy, /<PartnerWall\s+categories=\{academyPartnerCategories\}/, 'Academy must render partner links through PartnerWall');
  assert.match(pages.Clubs, /<FeaturedClubCard/, 'Clubs must render partner links through FeaturedClubCard');
  assert.match(pages.CoNetWorKing, /<PartnerWall\s+categories=\{conetworkingPartnerCategories\}\s+page="conetworking"/, 'CoNetWorKing must render partner links through PartnerWall');

  const renderers = ['src/components/PartnerWall.tsx', 'src/components/FeaturedClubCard.tsx'];
  for (const file of renderers) {
    const source = read(file);
    assert.match(source, /const href = withAffiliate\((?:partner|platform)\.url\)/, `${file} must pass every partner URL through withAffiliate`);
    assert.match(source, /const affiliate = isAffiliateUrl\(href\)/, `${file} must classify the final affiliate href`);
    assert.match(source, /rel=\{[^}]*affiliate \? 'noopener noreferrer sponsored' : 'noopener noreferrer'[^}]*\}/, `${file} must add rel="sponsored" to affiliate links`);
    assert.match(source, /trackEvent\(\s*affiliate \? 'affiliate_click' : 'outbound_click'/, `${file} must send affiliate_click for affiliate links`);
    assert.match(source, /href=\{href(?:\s*\|\|\s*undefined)?\}/, `${file} must render the withAffiliate href`);
  }

  // CoNetWorKing also renders its community platform list directly.
  assert.match(pages.CoNetWorKing, /const href = withAffiliate\(platform\.url\)/, 'CoNetWorKing community links must pass through withAffiliate');
  assert.match(pages.CoNetWorKing, /const affiliate = isAffiliateUrl\(href\)/, 'CoNetWorKing community links must classify affiliates');
  assert.match(pages.CoNetWorKing, /rel=\{affiliate \? 'noopener noreferrer sponsored' : 'noopener noreferrer'\}/, 'CoNetWorKing community affiliate links must use rel="sponsored"');
  assert.match(pages.CoNetWorKing, /trackEvent\(\s*affiliate \? 'affiliate_click' : 'outbound_click'/, 'CoNetWorKing community affiliate links must send affiliate_click');

  const catalog = read('src/data/partners.ts');
  const catalogUrls = [...new Set([...catalog.matchAll(/url: '([^']+)'/g)].map((match) => match[1]))];
  const bolt = 'https://bolt.cello.so/3ULpYIYBm4L';
  assert.ok(catalogUrls.includes(bolt), 'Bolt must stay in the partner catalog');
  assert.equal(isAffiliateUrl(bolt), true, 'Bolt must be classified as an affiliate link');

  const knownAffiliateHosts = [
    'bolt.cello.so', 'partner.bitget.com', 'bybit.com', 'coinbase.com', 'bingx.com',
    'tangem.com', 'okx.com', 'zbd.link', 'freebuff.com', 'lovable.dev', 'aads.com',
    'elevenlabs.io', 'nexo.com', 'pionex.com', 'materialbitcoin.com', 'minepi.com',
  ];
  const looksLikeAffiliate = (url) => {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, '');
      return (
        knownAffiliateHosts.some((known) => host === known || host.endsWith(`.${known}`)) ||
        ['ref', 'partner', 'tag', 'aff', 'affiliate', 'r'].some((key) => parsed.searchParams.has(key)) ||
        /invite|referral|join\/|^\/ref\/|^\/app\//i.test(parsed.pathname)
      );
    } catch {
      return false;
    }
  };
  const affiliateUrls = catalogUrls.filter(looksLikeAffiliate);
  assert.ok(affiliateUrls.length >= 16, 'expected the known affiliate partners in the catalog');
  for (const url of affiliateUrls) {
    assert.equal(isAffiliateUrl(url), true, `affiliate host or referral URL must be detected: ${url}`);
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
  assert.ok(clubs.includes('RWA Flow'));
  const partners = read('src/data/partners.ts');
  assert.match(partners, /export const privacyFlow\b/);
  for (const name of ['Tor Project', 'Signal', 'Mullvad VPN', 'Proton', 'Tails', 'Qubes OS', 'Bitwarden']) {
    assert.ok(partners.includes(name), `${name} missing from privacy partners`);
  }
});

test('sponsor slots exist per club and the contact page offers sponsorship', () => {
  const sponsors = read('src/data/sponsors.ts');
  assert.match(sponsors, /club:\$\{string\}/);
  assert.match(sponsors, /validateSponsor/);
  assert.match(sponsors, /startsAt/);
  assert.match(sponsors, /sponsorIssues/);
  assert.match(read('src/components/FeaturedClubCard.tsx'), /AdBanner slot=\{`club:\$\{id\}`\}/);
  const adBanner = read('src/components/AdBanner.tsx');
  assert.match(adBanner, /sponsorClubName/);
  assert.match(adBanner, /trackEvent\('ad_impression', \{ network: 'sponsor', sponsor: sponsor\.id, slot, club \}\)/);
  assert.match(adBanner, /trackEvent\('ad_click', \{ network: 'sponsor', sponsor: sponsor\.id, slot, club \}\)/);
  const report = read('scripts/analytics-report.mjs');
  assert.match(report, /sponsorByClub/);
  assert.match(report, /sponsorClubFromSlot/);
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

test('header has the interface language selector and keeps Spaces after the nav links', () => {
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

test('language selector translates the interface without URL prefixes', () => {
  const language = read('src/i18n/LanguageContext.tsx');
  const app = read('src/App.tsx');
  const layout = read('src/components/Layout.tsx');
  const desktop = read('src/components/Header/DesktopNav.tsx');
  const mobile = read('src/components/Header/MobileNav.tsx');
  for (const lang of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    assert.ok(language.includes(`'${lang}'`), `LANGUAGES should include ${lang}`);
  }
  assert.match(language, /'af-lang'/);
  assert.match(language, /document\.documentElement\.lang/);
  assert.match(language, /'menu\.languageNote'/);
  assert.ok(!/cleanPath|stripLangFromPath|LANG_PREFIX/.test(language), 'selector must not read or strip language URL prefixes');
  assert.ok(!/location\.pathname|window\.location\.pathname/.test(language), 'selector must not use the URL to choose the language');
  assert.match(desktop, /'menu\.languageNote'/);
  assert.match(mobile, /'menu\.languageNote'/);
  assert.doesNotMatch(language, /stays in English|sigue en inglés|continua em inglês|reste en anglais|仍为英文|अंग्रेज़ी में रहती है|英語のままです/, 'the language note must not say that pages stay in English');
  assert.match(layout, /'page\.englishOnly'/);
  assert.ok(app.includes('LanguageRedirect'), 'legacy language URLs must still redirect to canonical paths');
  const seo = read('src/hooks/useSeo.ts');
  assert.match(seo, /buildCanonical/);
});

test('partner wall has translated category summaries and counts on chips', () => {
  const catalog = read('src/data/academyCatalog.ts');
  const summaries = catalog.match(/summary:/g) ?? [];
  assert.ok(summaries.length >= 11, 'every Academy category needs a summary');
  const wall = read('src/components/PartnerWall.tsx');
  assert.match(wall, /cat\.\$\{categorySlug\}\.s/);
  assert.match(wall, /category\.summary/);
  assert.match(wall, /shownInCategory/);
  assert.match(wall, /\{categoryCount\}/);
});

test('every partner description has translations for the six non-English selector languages', () => {
  const partners = read('src/data/partners.ts');
  const descriptions = new Set();
  for (const match of partners.matchAll(/description:\s*(['"])((?:\\.|(?!\1).)*)\1/g)) {
    descriptions.add(match[2]);
  }
  assert.ok(descriptions.size > 300, 'partner catalog should have its descriptions');
  const map = read('src/i18n/partnerDescriptions.ts');
  assert.match(map, /export function translatePartnerDescription/);
  assert.match(map, /if \(lang === 'en'\) return description/);
  for (const lang of ['es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const count = (map.match(new RegExp(`^    ${lang}: ".+",$`, 'gm')) ?? []).length;
    assert.equal(count, descriptions.size, `${lang} needs one translated description per partner description`);
  }
  const wall = read('src/components/PartnerWall.tsx');
  assert.match(wall, /translatePartnerDescription\(partner\.description, lang\)/);
  assert.doesNotMatch(wall, /lang === 'en' && partner\.description/);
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
  for (const key of ['nav.home', 'nav.academy', 'nav.clubs', 'nav.conetworking', 'menu.search']) {
    const language = read('src/i18n/LanguageContext.tsx');
    const count = (language.match(new RegExp(`'${key}':`, 'g')) ?? []).length;
    assert.equal(count, 7, `${key} must exist in all 7 selector languages`);
  }
  const categorySummaries = Object.keys(Object.fromEntries(
    read('src/i18n/content/en.ts')
      .split('\n')
      .filter((line) => /^cat\.[a-z]+\.s\|/.test(line.trim()))
      .map((line) => line.trim().split('|')),
  ));
  assert.ok(categorySummaries.length >= 15, 'every partner category needs a summary key');
  for (const lang of ['es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const dictionary = parse(`src/i18n/content/${lang}.ts`);
    for (const key of categorySummaries) {
      assert.ok(dictionary.get(key), `${lang} is missing translated category summary ${key}`);
    }
  }
  const language = read('src/i18n/LanguageContext.tsx');
  assert.match(language, /contentTranslations/);
});

test('About, Contact, AlienTrip, Privacy, Terms and NFTGallery are translated into the seven selector languages', () => {
  const copy = read('src/i18n/pageCopy.ts');
  assert.match(copy, /export const PAGE_COPY/);
  for (const lang of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const count = (copy.match(new RegExp(`^    ${lang}: `, 'gm')) ?? []).length;
    assert.ok(count > 250, `${lang} needs one translation per page string (found ${count})`);
  }
  for (const file of [
    'src/pages/About.tsx',
    'src/pages/Contact.tsx',
    'src/pages/AlienTrip.tsx',
    'src/pages/PrivacyPolicy.tsx',
    'src/pages/TermsOfService.tsx',
    'src/pages/Sponsors.tsx',
    'src/components/NFTGallery.tsx',
  ]) {
    const source = read(file);
    assert.match(source, /useLanguage/, `${file} must read the selected language`);
    assert.match(source, /tr\(/, `${file} must translate its visible copy`);
  }
  const layout = read('src/components/Layout.tsx');
  const englishOnly = layout.match(/const ENGLISH_ONLY_PAGES = new Set\(\[([^\]]*)\]\)/)?.[1] ?? '';
  for (const path of ['/about', '/contact', '/alien-trip', '/sponsors', '/privacy-policy', '/terms-of-service']) {
    assert.ok(!englishOnly.includes(`'${path}'`), `${path} must not show the English-only notice anymore`);
  }
  for (const key of ['Sponsor a slot', 'SPONSORS', 'All {count} sponsor slots', 'How to book']) {
    assert.ok(copy.includes(`"${key}"`), `page copy must include ${key}`);
  }
  const ecosystem = read('src/components/OwnEcosystemSection.tsx');
  assert.match(ecosystem, /own\.\$\{variant\}\.title/);
  assert.match(ecosystem, /own\.\$\{variant\}\.intro/);
});

test('homepage and assistant counts come from the catalog lists and match the exact figures without +', () => {
  const spaces = read('src/data/spaces.ts');
  assert.match(spaces, /import \{ academyPartnerCount, conetworkingPartnerCount \} from '\.\/partners'/);
  assert.match(spaces, /import \{ clubCount \} from '\.\/clubs'/);
  assert.match(spaces, /partners: academyPartnerCount/);
  assert.match(spaces, /partners: clubCount/);
  assert.match(spaces, /partners: conetworkingPartnerCount/);
  const partners = read('src/data/partners.ts');
  assert.match(partners, /export const conetworkingPartnerGroups = \{/);
  assert.match(partners, /export const conetworkingPartnerCount = Object\.values\(conetworkingPartnerGroups\)\.flat\(\)\.length/);
  const conetworking = read('src/data/conetworking.ts');
  assert.match(conetworking, /import \{ conetworkingPartnerGroups, type PartnerCategory \} from '\.\/partners'/);
  assert.doesNotMatch(conetworking, /conetworkingPartnerCount/, 'CoNetWorKing count must live in partners.ts');
  const explore = read('src/components/ExploreSpacesSection.tsx');
  assert.match(explore, /import \{ spaces \} from '@\/data\/spaces'/);
  assert.doesNotMatch(explore, /partners:\s*\d+/, 'Explore spaces must not hardcode partner counts');
  assert.match(explore, /String\(space\.partners\)/);
  for (const lang of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const home = read(`src/i18n/content/home/${lang}.ts`);
    assert.match(home, /'home\.explore\.partners': '\{count\} [^']*'/, `${lang} must show the exact count without +`);
    assert.doesNotMatch(home, /'home\.explore\.partners': '\{count\}\+/, `${lang} must not add + to the count`);
  }
  const chatbot = read('src/components/AIChatbot.tsx');
  assert.match(chatbot, /import \{ academyPartnerCount, conetworkingPartnerCount \} from '@\/data\/partners'/);
  assert.match(chatbot, /import \{ clubCount \} from '@\/data\/clubs'/);
  assert.match(chatbot, /count: academyPartnerCount/);
  assert.match(chatbot, /count: clubCount/);
  assert.match(chatbot, /count: conetworkingPartnerCount/);
  assert.doesNotMatch(chatbot, /\$\{[^}]*\.partners\}\+/, 'assistant responses must not add + to counts');
  const copy = read('src/i18n/pageCopy.ts');
  for (const key of [
    'The Academy is our learning hub with {count} platforms',
    'With {count} partner communities',
    'Connect with {count} aligned people and projects',
  ]) {
    assert.ok(copy.includes(key), `assistant copy must include ${key}`);
  }
});

test('the current language code shows next to the planet and the first visit uses the browser language', () => {
  const desktop = read('src/components/Header/DesktopNav.tsx');
  assert.match(desktop, /ET\.webp/);
  assert.match(desktop, /currentLanguage\.short/);
  const logo = read('src/components/Header/Logo.tsx');
  assert.match(logo, /ET\.webp/);
  assert.match(logo, /currentLanguage\.short/);
  const language = read('src/i18n/LanguageContext.tsx');
  assert.match(language, /navigator\.languages/);
  assert.match(language, /navigator\.language/);
  assert.match(language, /readStoredLang\(\) \?\? detectBrowserLang\(\) \?\? DEFAULT_LANG/);
  assert.ok(!/location\.pathname|window\.location\.pathname/.test(language), 'language detection must not change or read the URL');
});

test('CoNetWorKing shows live market data without the blocked CoinMarketCap widget', () => {
  const page = read('src/pages/CoNetWorKing.tsx');
  assert.doesNotMatch(page, /files\.coinmarketcap\.com/);
  assert.doesNotMatch(page, /coinmarketcap-currency-widget/);
  assert.match(page, /<MarketDashboard \/>/);
  assert.ok(!page.includes('<main'), 'CoNetWorKing must not nest a second <main> inside the layout main');
  const dashboard = read('src/components/MarketDashboard.tsx');
  assert.match(dashboard, /loadMarketSnapshot/);
  assert.match(dashboard, /aria-label=\{t\('mk\.refreshAria'\)\}/);
  assert.match(dashboard, /FearGreedGauge/);
  const data = read('src/lib/marketData.ts');
  assert.match(data, /api\.coingecko\.com/);
  assert.match(data, /api\.alternative\.me/);
  assert.match(data, /api\.gold-api\.com/);
  assert.match(data, /open\.er-api\.com/);
  assert.match(data, /api\.coinlore\.net/);
});

test('clubs keep member counts and CoNetWorKing keeps its network data row and community profiles block', () => {
  const clubsData = read('src/data/clubs.ts');
  const memberLines = [...clubsData.matchAll(/^\s*members: \d+,$/gm)];
  assert.ok(memberLines.length >= 19, `expected the restored member counts (${memberLines.length} found)`);
  for (const value of ['27182', '314159', '161803']) {
    assert.ok(clubsData.includes(`members: ${value}`), `missing restored member count ${value}`);
  }
  const card = read('src/components/FeaturedClubCard.tsx');
  assert.match(card, /t\('fc\.members'\)/);
  assert.match(card, /formatNumber\(club\.members, lang\)/);
  assert.doesNotMatch(card, /members\.toLocaleString\(\)/);
  const clubsPage = read('src/pages/Clubs.tsx');
  assert.match(clubsPage, /formatNumber\(club\.members, lang\)/);
  const helper = read('src/lib/format.ts');
  for (const [code, locale] of Object.entries({ en: 'en-US', es: 'es-ES', pt: 'pt-PT', fr: 'fr-FR', zh: 'zh-CN', hi: 'hi-IN', ja: 'ja-JP' })) {
    assert.ok(helper.includes(`${code}: '${locale}'`), `format helper needs ${code} -> ${locale}`);
  }
  const conet = read('src/pages/CoNetWorKing.tsx');
  assert.match(conet, /formatNumber\(47293, lang\)/);
  assert.match(conet, /formatNumber\(conetworkingPartnerCount, lang\)/);
  assert.match(conet, /t\('cw\.stat\.nodes'\)/);
  assert.match(conet, /<CommunityProfiles \/>/);
  assert.match(read('src/data/communityProfiles.ts'), /communityProfiles: CommunityProfile\[\] = \[\]/);
  assert.match(read('src/components/CommunityProfiles.tsx'), /if \(profiles\.length === 0\) return null/);
  for (const lang of ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja']) {
    const content = read(`src/i18n/content/${lang}.ts`);
    assert.match(content, /^fc\.members\|.+$/m, `${lang} needs fc.members`);
    assert.match(content, /^cw\.profilesEmpty\|.+$/m, `${lang} needs cw.profilesEmpty`);
  }
});

test('home cards, chatbot and SEO compute Clubs and CoNetWorKing from data without old 18/80/19+ figures', () => {
  const spaces = read('src/data/spaces.ts');
  assert.match(spaces, /partners: academyPartnerCount/);
  assert.match(spaces, /partners: clubCount/);
  assert.match(spaces, /partners: conetworkingPartnerCount/);
  assert.doesNotMatch(spaces, /partners:\s*(18|19|80|179|204|206)\b/, 'spaces must not hardcode old counts');
  const explore = read('src/components/ExploreSpacesSection.tsx');
  assert.match(explore, /import \{ spaces \} from '@\/data\/spaces'/);
  assert.match(explore, /String\(space\.partners\)/);
  assert.doesNotMatch(explore, /(?:partners|count)\s*[:=]\s*(18|19|80|179|204|206)\b/, 'home cards must not hardcode old counts');
  const chatbot = read('src/components/AIChatbot.tsx');
  assert.match(chatbot, /import \{ academyPartnerCount, conetworkingPartnerCount \} from '@\/data\/partners'/);
  assert.match(chatbot, /import \{ clubCount \} from '@\/data\/clubs'/);
  assert.match(chatbot, /count: academyPartnerCount/);
  assert.match(chatbot, /count: clubCount/);
  assert.match(chatbot, /count: conetworkingPartnerCount/);
  assert.doesNotMatch(chatbot, /count:\s*(18|19|80|179|204|206)\b/, 'chatbot must not hardcode old counts');
  const seo = read('src/lib/seo.ts');
  assert.match(seo, /import \{ academyPartnerCount, conetworkingPartnerCount \} from '@\/data\/partners'/);
  assert.match(seo, /import \{ clubCount \} from '@\/data\/clubs'/);
  const academyStart = seo.indexOf("'/academy':");
  const start = seo.indexOf("'/clubs':");
  const conetStart = seo.indexOf("'/conetworking':");
  const conetEnd = seo.indexOf("'/sponsors':", conetStart);
  assert.ok(academyStart >= 0 && start > academyStart && conetStart > start, 'SEO must define Academy, Clubs and CoNetWorKing entries');
  const academyBlock = seo.slice(academyStart, start);
  const clubsBlock = seo.slice(start, conetStart);
  const conetBlock = seo.slice(conetStart, conetEnd > conetStart ? conetEnd : undefined);
  assert.match(academyBlock, /\$\{academyPartnerCount\}/);
  assert.match(clubsBlock, /Join \$\{clubCount\} DAO clubs/);
  assert.match(clubsBlock, /Unete a \$\{clubCount\} clubs DAO/);
  assert.match(conetBlock, /Connect with \$\{conetworkingPartnerCount\} partners/);
  assert.match(conetBlock, /Conecta con \$\{conetworkingPartnerCount\} socios/);
  for (const [name, block] of [['Academy', academyBlock], ['Clubs', clubsBlock], ['CoNetWorKing', conetBlock]]) {
    assert.doesNotMatch(block, /\b(18|19|80|179|204|206)\b|(?:18|19|80)\+/, `${name} SEO must use computed counts, not old handwritten figures`);
  }
});

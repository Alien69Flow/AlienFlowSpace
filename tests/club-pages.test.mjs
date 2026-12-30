import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clubAnchorId } from '../src/lib/clubAnchor.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

const parseLocale = (source) =>
  Object.fromEntries(
    source
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('//'))
      .map((line) => {
        const index = line.indexOf('|');
        return [line.slice(0, index), line.slice(index + 1)];
      }),
  );

const clubsSource = read('src/data/clubs.ts');
const partnersSource = read('src/data/partners.ts');
const clubs = clubsSource
  .split('makeClub({')
  .slice(1)
  .map((part) => {
    const pick = (key) =>
      part.match(new RegExp(`^\\s*${key}:\\s*'([^']+)'`, 'm'))?.[1] ??
      part.match(new RegExp(`^\\s*${key}:\\s*"([^"]+)"`, 'm'))?.[1];
    const platforms = [...part.matchAll(/platforms:\s*([A-Za-z0-9_]+)/g)].map((match) => match[1]);
    return {
      id: pick('id'),
      name: pick('name'),
      description: pick('description'),
      platforms,
    };
  });

test('every club has a dedicated /clubs/<slug> page with content and partners', () => {
  assert.equal(clubs.length, 22);
  const ids = new Set();
  const names = new Set();
  const slugs = new Set();
  const descriptions = new Set();
  const localSymbols = new Set(
    [...clubsSource.matchAll(/(?:export\s+)?const\s+([A-Za-z0-9_]+)\s*[:=]/g)].map((match) => match[1]),
  );

  for (const club of clubs) {
    assert.ok(club.id, 'club id must exist');
    assert.ok(club.name, `${club.id} needs a name`);
    assert.ok(club.description && club.description.length > 40, `${club.id} needs its own description`);
    assert.ok(club.platforms.length >= 1, `${club.id} needs at least one partner section`);
    assert.ok(!ids.has(club.id), `duplicate club id ${club.id}`);
    assert.ok(!names.has(club.name), `duplicate club name ${club.name}`);
    const slug = clubAnchorId(club.name);
    assert.ok(!slugs.has(slug), `duplicate club slug ${slug}`);
    assert.ok(!descriptions.has(club.description), `${club.id} repeats another club description`);
    ids.add(club.id);
    names.add(club.name);
    slugs.add(slug);
    descriptions.add(club.description);

    for (const symbol of club.platforms) {
      assert.ok(
        new RegExp(`export\\s+const\\s+${symbol}\\b`).test(partnersSource) || localSymbols.has(symbol),
        `${club.id} uses unknown partner list ${symbol}`,
      );
      assert.ok(
        !new RegExp(`export\\s+const\\s+${symbol}[^=]*=\\s*\\[\\s*\\]`).test(partnersSource),
        `${club.id} partner list ${symbol} is empty`,
      );
    }
  }
});

test('all seven languages include each club description and section text', () => {
  const localeFiles = {
    en: 'src/i18n/content/en.ts',
    es: 'src/i18n/content/es.ts',
    pt: 'src/i18n/content/pt.ts',
    fr: 'src/i18n/content/fr.ts',
    zh: 'src/i18n/content/zh.ts',
    hi: 'src/i18n/content/hi.ts',
    ja: 'src/i18n/content/ja.ts',
  };
  for (const [lang, file] of Object.entries(localeFiles)) {
    const locale = parseLocale(read(file));
    for (const club of clubs) {
      assert.ok(locale[`cl.${club.id}.d`], `${lang} missing description for ${club.id}`);
      club.platforms.forEach((_, index) => {
        const section = index + 1;
        assert.ok(locale[`cl.${club.id}.s${section}.t`], `${lang} missing title for ${club.id} section ${section}`);
        assert.ok(locale[`cl.${club.id}.s${section}.d`], `${lang} missing description for ${club.id} section ${section}`);
      });
    }
  }
});

test('/clubs/<slug> cards, routes, sitemap and redirects cover every club', () => {
  const app = read('src/App.tsx');
  assert.match(app, /<Route path="clubs" element=/);
  assert.match(app, /<Route path="clubs\/:slug" element=.*<ClubDetail \/>/);

  const sitemap = read('public/sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.ok(locs.includes('https://alienflow.space/clubs'));
  for (const club of clubs) {
    const slug = clubAnchorId(club.name);
    assert.ok(locs.includes(`https://alienflow.space/clubs/${slug}`), `sitemap missing /clubs/${slug}`);
  }

  const rewrites = JSON.parse(read('vercel.json')).rewrites ?? [];
  assert.ok(rewrites.some((rule) => rule.source === '/clubs/(.*)' && rule.destination === '/index.html'));

  const clubsPage = read('src/pages/Clubs.tsx');
  assert.match(clubsPage, /<FeaturedClubCard/);
  assert.match(clubsPage, /anchorId|clubAnchorId/);
  const card = read('src/components/FeaturedClubCard.tsx');
  assert.match(card, /\/clubs\/\$\{id\}/);
  const search = read('src/data/searchIndex.ts');
  assert.match(search, /path: `\/clubs\/\$\{clubAnchorId\(club\.name\)\}`/);
});

test('club pages expose their own SEO, partner list and structured data', () => {
  const page = read('src/pages/ClubDetail.tsx');
  assert.match(page, /findClubBySlug\(slug\)/);
  assert.match(page, /useSeo\(\{ lang, override: seoOverride \}\)/);
  assert.match(page, /title: `\$\{club\.name\} — \$\{club\.category\} Club \| AlienFlowSpace Clubs`/);
  assert.match(page, /description: `\$\{club\.description\} \$\{club\.partnerCount\} platforms listed/);
  assert.match(page, /canonicalPath: clubPath\(club\)/);
  assert.match(page, /jsonLdType: 'club'/);
  assert.match(page, /robots: 'noindex, follow'/);
  assert.match(page, /<h1[^>]*>[\s\S]*\{club\.name\}[\s\S]*<\/h1>/);
  assert.match(page, /club\.sections\.map/);
  assert.match(page, /section\.platforms\.map/);
  assert.match(page, /<ReportBrokenLink/);
  assert.match(page, /clubPath\(item\)/);

  const structured = read('src/lib/structuredData.ts');
  assert.match(structured, /findClubBySlug\(slug\)/);
  assert.match(structured, /'@type': 'CollectionPage'/);
  assert.match(structured, /'@type': 'BreadcrumbList'/);
  assert.match(structured, /'@type': 'ItemList'/);
  assert.match(structured, /numberOfItems: club\.partnerCount/);
  assert.match(structured, /partners\.map/);
  assert.match(structured, /case 'club':\s*\n\s*return clubData\(path, lang\)/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BROKEN_LINK_EMAIL, buildBrokenLinkMailto } from '../src/lib/reportBrokenLink.ts';
import en from '../src/i18n/content/en.ts';
import es from '../src/i18n/content/es.ts';
import pt from '../src/i18n/content/pt.ts';
import fr from '../src/i18n/content/fr.ts';
import zh from '../src/i18n/content/zh.ts';
import hi from '../src/i18n/content/hi.ts';
import ja from '../src/i18n/content/ja.ts';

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

test('broken link mailto is addressed to the site contact with the partner and page filled in', () => {
  const locale = parseLocale(en);
  const t = (key) => locale[key];
  const href = buildBrokenLinkMailto({
    partnerName: 'Proton',
    partnerUrl: 'https://proton.me/?a=1&b=2',
    pageUrl: 'https://alienflow.space/academy/proton?tab=links',
    t,
  });

  assert.equal(BROKEN_LINK_EMAIL, 'contact@alienflow.space');
  const [address, query] = href.split('?');
  assert.equal(address, 'mailto:contact@alienflow.space');
  const params = new URLSearchParams(query);
  assert.match(params.get('subject'), /Proton/);
  const body = params.get('body');
  assert.match(body, /Proton/);
  assert.ok(body.includes('https://proton.me/?a=1&b=2'), 'partner URL must be in the body');
  assert.ok(body.includes('https://alienflow.space/academy/proton?tab=links'), 'page URL must be in the body');
  assert.ok(!href.includes(' '), 'mailto fields must be encoded');
});

test('broken link report keeps special characters in the partner name and URL', () => {
  const locale = parseLocale(en);
  const href = buildBrokenLinkMailto({
    partnerName: 'A&B? $partner',
    partnerUrl: 'https://example.com/path?x=1&y=2#top',
    pageUrl: 'https://alienflow.space/clubs?q=a%20b',
    t: (key) => locale[key],
  });
  const [, query] = href.split('?');
  const params = new URLSearchParams(query);
  assert.match(params.get('subject'), /A&B\? \$partner/);
  assert.ok(params.get('body').includes('https://example.com/path?x=1&y=2#top'));
  assert.ok(params.get('body').includes('https://alienflow.space/clubs?q=a%20b'));
  assert.ok(!params.get('body').includes('undefined'));
});

test('all seven languages have the broken link report texts with every placeholder', () => {
  const locales = { en, es, pt, fr, zh, hi, ja };
  for (const [lang, source] of Object.entries(locales)) {
    const locale = parseLocale(source);
    for (const key of ['report.subject', 'report.body', 'report.aria', 'report.broken']) {
      assert.ok(locale[key], `${lang} is missing ${key}`);
    }
    assert.match(locale['report.subject'], /\{partner\}/, `${lang} subject should include the partner`);
    for (const placeholder of ['{partner}', '{url}', '{page}']) {
      assert.ok(locale['report.body'].includes(placeholder), `${lang} body should include ${placeholder}`);
    }
    assert.match(locale['report.aria'], /\{partner\}/, `${lang} aria should include the partner`);
  }
});

test('partner cards and profiles include the broken link report button', () => {
  for (const file of [
    'src/components/FeaturedClubCard.tsx',
    'src/components/PartnerWall.tsx',
    'src/pages/ClubDetail.tsx',
    'src/pages/AcademyPartner.tsx',
    'src/pages/CoNetWorKing.tsx',
  ]) {
    const source = read(file);
    assert.match(source, /<ReportBrokenLink\b/, `${file} should render ReportBrokenLink`);
  }
  const report = read('src/components/ReportBrokenLink.tsx');
  assert.match(report, /location\.pathname\}?\$\{location\.search/);
  assert.match(report, /SITE_URL/);
  assert.match(report, /buildBrokenLinkMailto/);
});

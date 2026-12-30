import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

const SLOT_IDS = [
  'clubs',
  'conetworking',
  'club:academy',
  'club:aiflow',
  'club:adsflow',
  'club:artflow',
  'club:cashflow',
  'club:ecoflow',
  'club:gameflow',
  'club:weedflow',
  'club:xflow-nsfw',
  'club:bioflow',
  'club:codeflow',
  'club:dataflow',
  'club:desciflow',
  'club:energyflow',
  'club:socialflow',
  'club:healthflow',
  'club:metaflow',
  'club:spaceflow',
  'club:quantumflow',
  'club:reflow',
  'club:rwa-flow',
  'club:privacyflow',
];

test('sponsor inventory has the 24 existing slots with rates and no invented sponsors', () => {
  const sponsors = read('src/data/sponsors.ts');
  const inventory = read('src/data/sponsorInventory.ts');
  const page = read('src/pages/Sponsors.tsx');
  const docs = read('docs/SPONSORSHIP.md');

  assert.match(sponsors, /export const sponsors: Sponsor\[\] = \[\];/);
  assert.match(sponsors, /export const sponsorSlots: SponsorSlotName\[\] = \[\s*'clubs',\s*'conetworking',\s*\.\.\.clubsCatalog\.map/);
  assert.match(inventory, /sponsorSlots\.map/);
  assert.match(inventory, /priceEur: 49/);
  assert.match(inventory, /priceEur: 149/);
  assert.match(inventory, /priceEur: 99/);
  assert.match(page, /buildSponsorInventory/);
  assert.match(page, /SPONSOR_PLANS/);
  assert.match(page, /sponsorInquiryMailto/);

  for (const slot of SLOT_IDS) {
    assert.ok(docs.includes(`\`${slot}\``), `docs/SPONSORSHIP.md is missing slot ${slot}`);
  }
  const tableRows = docs.split('\n').filter((line) => line.startsWith('| `'));
  assert.equal(tableRows.length, 24, 'inventory table must list exactly 24 slots');
  assert.match(docs, /49 €\/mes/);
  assert.match(docs, /149 €\/mes/);
  assert.match(docs, /99 €\/mes/);
});

test('sponsor page is wired into routes, SEO, search, sitemap and Vercel rewrites', () => {
  const app = read('src/App.tsx');
  assert.match(app, /const Sponsors = lazy\(\(\) => import\('\.\/pages\/Sponsors'\)\);/);
  assert.match(app, /<Route path="sponsors" element=/);

  const seo = read('src/lib/seo.ts');
  assert.match(seo, /'\/sponsors': \{/);
  assert.match(seo, /Sponsor Slots & Rates \| AlienFlowSpace DAO/);

  const structured = read('src/lib/structuredData.ts');
  assert.match(structured, /'\/sponsors': \{ en: 'Sponsors'/);

  const sitemap = read('public/sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/alienflow\.space\/sponsors<\/loc>/);

  const vercel = JSON.parse(read('vercel.json'));
  assert.ok(
    vercel.rewrites.some((rewrite) => rewrite.source === '/sponsors' && rewrite.destination === '/index.html'),
    'Vercel must rewrite /sponsors to the app',
  );

  const search = read('src/data/searchIndex.ts');
  assert.match(search, /id: 'page-sponsors'/);
  assert.match(search, /path: '\/sponsors'/);

  const contact = read('src/pages/Contact.tsx');
  assert.match(contact, /Sponsor a Club/);
  assert.match(contact, /to="\/sponsors"/);

  const footer = read('src/components/Footer.tsx');
  assert.match(footer, /to="\/sponsors"/);
  assert.match(footer, /footer\.sponsors/);

  const language = read('src/i18n/LanguageContext.tsx');
  const sponsorKeys = language.match(/'footer\.sponsors':/g) ?? [];
  assert.equal(sponsorKeys.length, 7, 'footer sponsor link needs all seven interface languages');
});

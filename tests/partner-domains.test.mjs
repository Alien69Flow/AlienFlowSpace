import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findPartnerDomainMismatches } from '../scripts/check-partner-domains.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('partner domains match the host of their URLs in src/data/partners.ts', () => {
  const source = readFileSync(path.join(root, 'src/data/partners.ts'), 'utf8');
  assert.deepEqual(findPartnerDomainMismatches(source), []);
});

test('CI runs the partner domain check before build', () => {
  const ci = readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
  assert.match(ci, /npm run check:domains/);
});

test('domain check catches a changed URL without a matching domain update', () => {
  const good = "export const list = [{ name: 'Example', url: 'https://www.example.com/path', domain: 'example.com' }];";
  assert.deepEqual(findPartnerDomainMismatches(good), []);

  const changedUrl = "export const list = [{ name: 'Example', url: 'https://partner.example.com/path', domain: 'example.com' }];";
  const mismatch = findPartnerDomainMismatches(changedUrl);
  assert.equal(mismatch.length, 1);
  assert.equal(mismatch[0].name, 'Example');
  assert.equal(mismatch[0].urlHost, 'partner.example.com');
  assert.equal(mismatch[0].domain, 'example.com');

  const missingDomain = "export const list = [{ name: 'Example', url: 'https://example.com/' }];";
  assert.equal(findPartnerDomainMismatches(missingDomain)[0].problem, 'missing domain');
});

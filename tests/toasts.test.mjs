import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

test('Sonner notices stay at the top so the first-visit cookie banner is not covered', () => {
  const layout = read('src/components/Layout.tsx');
  assert.match(layout, /<Toaster[\s\S]*?position="top-center"/);
  assert.doesNotMatch(layout, /<Toaster[\s\S]*?position="bottom-center"/);
  assert.match(layout, /<Toaster[\s\S]*?offset=\{\{\s*top:\s*'7\.5rem'\s*\}\}/);
  assert.match(layout, /<Toaster[\s\S]*?mobileOffset=\{\{\s*top:\s*'7rem'\s*\}\}/);

  const cookie = read('src/components/CookieConsent.tsx');
  assert.match(cookie, /fixed bottom-0 left-0 right-0 z-50/);
});

test('contact and newsletter forms keep their inline success and error feedback', () => {
  const contact = read('src/pages/Contact.tsx');
  assert.match(contact, /formStatus\.kind === 'success'/);
  assert.match(contact, /formStatus\.kind === 'error'/);
  assert.match(contact, /role="status" aria-live="polite"/);

  const newsletter = read('src/components/NewsletterSubscription.tsx');
  assert.match(newsletter, /status === 'subscribed'/);
  assert.match(newsletter, /status === 'error'/);
  assert.match(newsletter, /role="status"/);
  assert.match(newsletter, /role="alert"/);
  assert.match(newsletter, /setStatus\('error'\)/);
});

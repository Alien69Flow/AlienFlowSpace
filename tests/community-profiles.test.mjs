import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as jsxRuntime from 'react/jsx-runtime';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

/** Load CommunityProfiles with the UI pieces mocked so it can render in Node. */
const loadCommunityProfiles = () => {
  const source = read('src/components/CommunityProfiles.tsx');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const module = { exports: {} };
  const require = (id) => {
    switch (id) {
      case 'react':
        return React;
      case 'react/jsx-runtime':
        return jsxRuntime;
      case 'lucide-react':
        return {
          ExternalLink: (props) => React.createElement('svg', { 'data-icon': 'external-link', ...props }),
        };
      case '@/components/ui/avatar':
        return {
          Avatar: ({ children }) => React.createElement('span', { 'data-avatar': '' }, children),
          AvatarImage: (props) => React.createElement('img', props),
          AvatarFallback: ({ children }) => React.createElement('span', { 'data-avatar-fallback': '' }, children),
        };
      case '@/data/communityProfiles':
        return { communityProfiles: [] };
      case '@/i18n/LanguageContext':
        return { useLanguage: () => ({ t: (key) => key, tr: (text) => text, lang: 'en', setLang: () => {} }) };
      default:
        throw new Error(`Unexpected import in CommunityProfiles.tsx: ${id}`);
    }
  };
  vm.runInNewContext(compiled, { module, exports: module.exports, require }, { filename: 'CommunityProfiles.tsx' });
  return module.exports.default;
};

test('community profiles block renders nothing when the list is empty', () => {
  const CommunityProfiles = loadCommunityProfiles();
  const html = renderToStaticMarkup(React.createElement(CommunityProfiles, { profiles: [] }));
  assert.equal(html, '', 'an empty list must not render the profiles block');
  assert.ok(!html.includes('cw.profilesEmpty'), 'the empty notice must not be rendered either');
});

test('community profiles block renders name, role, photo and safe external link with sample data', () => {
  const CommunityProfiles = loadCommunityProfiles();
  const sample = {
    name: 'Persona de Ejemplo',
    role: 'Colaboradora de pruebas',
    photo: '/community/persona-ejemplo.webp',
    url: 'https://example.org/persona-ejemplo',
    permission: { granted: true, grantedAt: '2026-12-24', reference: 'TEST-001' },
  };
  const html = renderToStaticMarkup(React.createElement(CommunityProfiles, { profiles: [sample] }));

  assert.match(html, /Persona de Ejemplo/);
  assert.match(html, /Colaboradora de pruebas/);
  assert.match(html, /<img[^>]+src="\/community\/persona-ejemplo\.webp"/);

  const anchor = html.match(/<a[^>]*href="https:\/\/example\.org\/persona-ejemplo"[^>]*>/)?.[0] ?? '';
  assert.ok(anchor, 'the profile must link to its public URL');
  assert.match(anchor, /target="_blank"/);
  assert.match(anchor, /rel="noopener noreferrer"/);
});

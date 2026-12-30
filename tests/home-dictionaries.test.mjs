import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const langs = ['en', 'es', 'pt', 'fr', 'zh', 'hi', 'ja'];
const read = (lang) => readFileSync(path.join(root, `src/i18n/content/home/${lang}.ts`), 'utf8');

/** Lee los pares 'clave': 'valor' (o "valor") de un diccionario de portada. */
const parse = (source, lang) => {
  const entries = new Map();
  const entry = /^\s*'((?:\\'|[^'\\])+)':\s*(?:'((?:\\'|[^'\\])*)'|"((?:\\"|[^"\\])*)")\s*,?/gm;
  let match;
  while ((match = entry.exec(source))) {
    const key = match[1].replace(/\\'/g, "'");
    const value = (match[2] ?? match[3] ?? '').replace(/\\(['"])/g, '$1');
    assert.ok(!entries.has(key), `${lang} repite la clave ${key}`);
    entries.set(key, value);
  }
  // Cada línea que declara una clave debe haberse leído; si no, el formato cambió.
  const declared = [...source.matchAll(/^\s*'((?:\\'|[^'\\])+)':/gm)].length;
  assert.equal(entries.size, declared, `${lang} contiene una entrada que la prueba no pudo leer`);
  assert.ok(entries.size > 0, `${lang} no tiene claves`);
  return entries;
};

test('los siete diccionarios de portada tienen las mismas claves que el inglés', () => {
  const english = parse(read('en'), 'en');
  const englishKeys = [...english.keys()].sort();
  for (const lang of langs) {
    const keys = [...parse(read(lang), lang).keys()].sort();
    const missing = englishKeys.filter((key) => !keys.includes(key));
    const extra = keys.filter((key) => !englishKeys.includes(key));
    assert.deepEqual(missing, [], `${lang} debe tener las mismas claves que en; faltan: ${missing.join(', ')}`);
    assert.deepEqual(extra, [], `${lang} no debe tener claves que no estén en en; sobran: ${extra.join(', ')}`);
  }
});

test('ningún diccionario de portada tiene valores vacíos', () => {
  for (const lang of langs) {
    const entries = parse(read(lang), lang);
    for (const [key, value] of entries) {
      assert.equal(typeof value, 'string', `${lang} ${key} debe ser texto`);
      assert.ok(value.trim().length > 0, `${lang} ${key} no puede estar vacío`);
    }
  }
});

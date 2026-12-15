#!/usr/bin/env node
/**
 * Opens every partner URL and reports dead links.
 *
 * Run manually: npm run check:links
 * Try a few:    npm run check:links -- --limit 5
 *
 * The monthly CI job runs this without a limit. A 401/403/405/429/999 is
 * reported as "blocked" because many sites reject bots; it is not counted as
 * dead. Network errors, 404/410 and 5xx are failures.
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = await readFile(path.join(root, 'src/data/partners.ts'), 'utf8');
const urls = [...source.matchAll(/url:\s*'([^']+)'/g)]
  .map((match) => match[1])
  .filter((url) => /^https?:\/\//i.test(url));
const unique = [...new Set(urls)];

const limitIndex = process.argv.indexOf('--limit');
const limitValue = limitIndex >= 0 ? Number(process.argv[limitIndex + 1]) : NaN;
const list = Number.isFinite(limitValue) && limitValue > 0 ? unique.slice(0, limitValue) : unique;

const concurrency = 6;
const timeoutMs = 12000;
const results = [];
let cursor = 0;

const check = async (url) => {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'AlienFlowSpace link checker (+https://alienflow.space)' },
    });
    const status = response.status;
    const blocked = [401, 403, 405, 429, 999].includes(status);
    return { url, status, ok: status >= 200 && status < 400, blocked, error: '' };
  } catch (error) {
    return {
      url,
      status: 0,
      ok: false,
      blocked: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

const worker = async () => {
  while (true) {
    const index = cursor++;
    if (index >= list.length) return;
    const result = await check(list[index]);
    results.push(result);
    const tag = result.ok ? 'OK' : result.blocked ? 'BLOCKED' : 'FAIL';
    console.log(`${tag} ${result.status || 'ERR'} ${result.url}${result.error ? ` (${result.error})` : ''}`);
  }
};

await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));
results.sort((a, b) => a.url.localeCompare(b.url));

const failures = results.filter((result) => !result.ok && !result.blocked);
const blocked = results.filter((result) => result.blocked);
const ok = results.filter((result) => result.ok);
const report = [
  `Partner link check — ${new Date().toISOString()}`,
  `Checked: ${results.length}`,
  `OK: ${ok.length}`,
  `Blocked (not counted as dead): ${blocked.length}`,
  `Failed: ${failures.length}`,
  '',
  ...results.map((result) => {
    const tag = result.ok ? 'OK' : result.blocked ? 'BLOCKED' : 'FAIL';
    return `${tag}\t${result.status || 'ERR'}\t${result.url}${result.error ? `\t${result.error}` : ''}`;
  }),
].join('\n');

await writeFile(path.join(root, 'link-check-report.txt'), `${report}\n`);
console.log(`\n${ok.length} OK, ${blocked.length} blocked, ${failures.length} failed. Report: link-check-report.txt`);
if (failures.length > 0) process.exitCode = 1;

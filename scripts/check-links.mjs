#!/usr/bin/env node
/**
 * Opens every outbound URL found in src/data/*.ts (including every URL in
 * src/data/partners.ts) and reports dead links.
 *
 * Run manually: npm run check:links
 * Try a few:    npm run check:links -- --limit 5
 *
 * The monthly CI job runs this without a limit. A 401/403/405/406/429/999 is
 * reported as "blocked" because many sites reject bots; it is not counted as
 * dead. Network errors, 404/410 and 5xx are failures. A 200 page whose <title>
 * looks like a phishing or impersonation warning is reported as SUSPICIOUS and
 * counted as a failure too.
 *
 * Writes link-check-report.txt (full log) and link-check-failures.md (summary
 * used by the workflow to open or update the "Broken partner links" issue).
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, 'src/data');
const dataFiles = (await readdir(dataDir)).filter((name) => name.endsWith('.ts')).sort();

const urls = [];
for (const file of dataFiles) {
  const source = await readFile(path.join(dataDir, file), 'utf8');
  for (const match of source.matchAll(/\b(?:url|href|link|website)\s*:\s*['"`](https?:\/\/[^'"`\s]+)['"`]/g)) {
    urls.push(match[1]);
  }
  // Also pick up raw absolute URLs in data arrays that use other field names.
  for (const match of source.matchAll(/['"`](https?:\/\/[^'"`\s]+)['"`]/g)) {
    if (!match[1].includes('/s2/favicons') && !match[1].includes('alienflow.space')) urls.push(match[1]);
  }
}
const unique = [...new Set(urls)];

const limitIndex = process.argv.indexOf('--limit');
const limitValue = limitIndex >= 0 ? Number(process.argv[limitIndex + 1]) : NaN;
const list = Number.isFinite(limitValue) && limitValue > 0 ? unique.slice(0, limitValue) : unique;

const concurrency = 6;
const timeoutMs = 12000;
const results = [];
let cursor = 0;

const readPrefix = async (response, maxBytes = 8000) => {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('text/html') || !response.body) return '';
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.length;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
};

const checkOnce = async (url) => {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'AlienFlowSpace link checker (+https://alienflow.space)' },
    });
    const status = response.status;
    const blocked = [401, 403, 405, 406, 429, 999].includes(status);
    let suspicious = '';
    if (status >= 200 && status < 300) {
      const html = await readPrefix(response);
      const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '';
      if (/phishing|suplantaci[oó]n|impersonat|account suspended|domain for sale/i.test(title)) {
        suspicious = `Suspicious title: ${title.slice(0, 120)}`;
      }
    }
    return {
      url,
      finalUrl: response.url !== url ? response.url : '',
      status,
      ok: status >= 200 && status < 400,
      blocked,
      suspicious,
      error: '',
    };
  } catch (error) {
    return {
      url,
      finalUrl: '',
      status: 0,
      ok: false,
      blocked: false,
      suspicious: '',
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

const check = async (url) => {
  const first = await checkOnce(url);
  if (!first.ok && !first.blocked) {
    // Un timeout o un 5xx suelto no demuestra que el enlace esté muerto.
    return checkOnce(url);
  }
  return first;
};

const worker = async () => {
  while (true) {
    const index = cursor++;
    if (index >= list.length) return;
    const result = await check(list[index]);
    results.push(result);
    const tag = result.ok ? 'OK' : result.blocked ? 'BLOCKED' : result.suspicious ? 'SUSPICIOUS' : 'FAIL';
    console.log(
      `${tag} ${result.status || 'ERR'} ${result.url}${result.finalUrl ? ` -> ${result.finalUrl}` : ''}${result.suspicious ? ` (${result.suspicious})` : ''}${result.error ? ` (${result.error})` : ''}`,
    );
  }
};

await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));
results.sort((a, b) => a.url.localeCompare(b.url));

const failures = results.filter((result) => !result.ok && !result.blocked);
const suspicious = results.filter((result) => result.ok && result.suspicious);
const blocked = results.filter((result) => result.blocked);
const ok = results.filter((result) => result.ok && !result.suspicious);
const report = [
  `Partner link check — ${new Date().toISOString()}`,
  `Files scanned: ${dataFiles.join(', ')}`,
  `Checked: ${results.length}`,
  `OK: ${ok.length}`,
  `Blocked (not counted as dead): ${blocked.length}`,
  `Failed: ${failures.length}`,
  `Suspicious: ${suspicious.length}`,
  '',
  ...results.map((result) => {
    const tag = result.ok ? (result.suspicious ? 'SUSPICIOUS' : 'OK') : result.blocked ? 'BLOCKED' : 'FAIL';
    return `${tag}\t${result.status || 'ERR'}\t${result.url}${result.finalUrl ? `\t-> ${result.finalUrl}` : ''}${result.suspicious ? `\t${result.suspicious}` : ''}${result.error ? `\t${result.error}` : ''}`;
  }),
].join('\n');

await writeFile(path.join(root, 'link-check-report.txt'), `${report}\n`);

const failureLines = [
  '# Partner link check',
  '',
  `Checked ${results.length} URLs from ${dataFiles.join(', ')}.`,
  `OK: ${ok.length} · Blocked: ${blocked.length} · Failed: ${failures.length} · Suspicious: ${suspicious.length}`,
  '',
];
if (failures.length > 0) {
  failureLines.push('## Failed links', '');
  for (const result of failures) {
    failureLines.push(`- ${result.url} — ${result.status || 'ERR'}${result.error ? ` (${result.error})` : ''}`);
  }
  failureLines.push('');
}
if (suspicious.length > 0) {
  failureLines.push('## Suspicious pages', '');
  for (const result of suspicious) {
    failureLines.push(`- ${result.url} — ${result.suspicious}`);
  }
  failureLines.push('');
}
if (failures.length === 0 && suspicious.length === 0) {
  failureLines.push('All checked links pass. Blocked sites (401/403/405/406/429/999) are not counted as dead.');
}
await writeFile(path.join(root, 'link-check-failures.md'), `${failureLines.join('\n')}\n`);

console.log(`\n${ok.length} OK, ${blocked.length} blocked, ${failures.length} failed, ${suspicious.length} suspicious. Reports: link-check-report.txt, link-check-failures.md`);
if (failures.length > 0 || suspicious.length > 0) process.exitCode = 1;

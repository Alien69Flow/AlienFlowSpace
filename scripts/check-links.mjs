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
 * dead and stays pending review. Timeouts and other network errors are
 * reported as blocked too. Each URL is checked with fetch and, if that is not
 * OK, retried once with curl using the same browser user-agent. Only 404, 410
 * and 5xx are failures, plus the URLs confirmed dead by a person in
 * RETIRED_DEAD_URLS (some dead sites return an anti-bot 403 instead). A 200
 * page whose <title> looks like a phishing or impersonation warning is
 * reported as SUSPICIOUS and counted as a failure too.
 *
 * Writes link-check-report.txt (full log), link-check-failures.md (summary
 * used by the workflow to open or update the "Broken partner links" issue),
 * and src/data/linkStatus.ts so the site can show each link's last state and
 * check date. A limited run (--limit) does not overwrite linkStatus.ts.
 */

import { execFile } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, 'src/data');
const dataFiles = (await readdir(dataDir)).filter((name) => name.endsWith('.ts') && name !== 'linkStatus.ts').sort();

const urls = [];
for (const file of dataFiles) {
  const source = await readFile(path.join(dataDir, file), 'utf8');
  for (const match of source.matchAll(/\b(?:url|href|link|website)\s*:\s*['"`](https?:\/\/[^'"`\s]+)['"`]/g)) {
    urls.push(match[1]);
  }
  for (const match of source.matchAll(/['"`](https?:\/\/[^'"`\s]+)['"`]/g)) {
    if (!match[1].includes('/s2/favicons') && !match[1].includes('alienflow.space')) urls.push(match[1]);
  }
}
/** URLs confirmed dead by a person; an anti-bot 403 must not hide a dead site. */
const RETIRED_DEAD_URLS = new Map([
  ['https://moss.earth/', { status: 403, reason: 'Site inactive; replaced by Sylvera' }],
]);
const unique = [...new Set(urls)];
const allUrls = [...unique];
for (const url of RETIRED_DEAD_URLS.keys()) {
  if (!allUrls.includes(url)) allUrls.push(url);
}

const limitIndex = process.argv.indexOf('--limit');
const limitValue = limitIndex >= 0 ? Number(process.argv[limitIndex + 1]) : NaN;
const limited = Number.isFinite(limitValue) && limitValue > 0;
const list = limited ? unique.slice(0, limitValue) : allUrls;

const concurrency = 6;
const timeoutMs = 12000;
const deadStatuses = [404, 410];
const BROWSER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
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

const makeResult = (url, status, finalUrl = '') => {
  const ok = status >= 200 && status < 400;
  const dead = !ok && (deadStatuses.includes(status) || status >= 500);
  return {
    url,
    finalUrl: finalUrl && finalUrl !== url ? finalUrl : '',
    status,
    ok,
    blocked: !ok && !dead,
    suspicious: '',
    error: '',
    retired: false,
  };
};

const failureResult = (url, error) => ({
  url,
  finalUrl: '',
  status: 0,
  ok: false,
  blocked: true,
  suspicious: '',
  error: error instanceof Error ? error.message : String(error),
  retired: false,
});

const checkWithFetch = async (url) => {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'user-agent': BROWSER_USER_AGENT,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'accept-language': 'en-US,en;q=0.9',
      },
    });
    const result = makeResult(url, response.status, response.url);
    if (result.ok && result.status >= 200 && result.status < 300) {
      const html = await readPrefix(response);
      const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '';
      if (/phishing|suplantaci[oó]n|impersonat|account suspended|domain for sale/i.test(title)) {
        result.suspicious = `Suspicious title: ${title.slice(0, 120)}`;
      }
    }
    return result;
  } catch (error) {
    return failureResult(url, error);
  }
};

const checkWithCurl = async (url) => {
  try {
    const { stdout } = await execFileAsync(
      'curl',
      [
        '-sS',
        '-L',
        '-o',
        '/dev/null',
        '--compressed',
        '--retry',
        '2',
        '--retry-delay',
        '1',
        '--retry-all-errors',
        '--max-time',
        String(Math.max(1, Math.round(timeoutMs / 1000))),
        '-A',
        BROWSER_USER_AGENT,
        '-H',
        'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        '-H',
        'Accept-Language: en-US,en;q=0.9',
        '-w',
        '%{http_code}\t%{url_effective}',
        url,
      ],
      { timeout: timeoutMs * 2 + 5000, maxBuffer: 1024 * 1024 },
    );
    const [statusText = '0', finalUrl = ''] = stdout.trim().split('\t');
    return makeResult(url, Number(statusText) || 0, finalUrl);
  } catch (curlError) {
    const raw = typeof curlError?.stdout === 'string' ? curlError.stdout.trim() : '';
    const [statusText = '0', finalUrl = ''] = raw.split('\t');
    const status = Number(statusText) || 0;
    if (status) return makeResult(url, status, finalUrl);
    return failureResult(url, curlError);
  }
};

const check = async (url) => {
  const retired = RETIRED_DEAD_URLS.get(url);
  if (retired) {
    return {
      url,
      finalUrl: '',
      status: retired.status,
      ok: false,
      blocked: false,
      suspicious: '',
      error: retired.reason,
      retired: true,
    };
  }
  const first = await checkWithFetch(url);
  if (first.ok) return first;

  const curl = await checkWithCurl(url);
  if (curl.ok) return curl;

  // Keep the most informative result: prefer a real HTTP status over a network error.
  if (curl.status) return curl;
  return first;
};

const worker = async () => {
  while (true) {
    const index = cursor++;
    if (index >= list.length) return;
    const result = await check(list[index]);
    results.push(result);
    const tag = result.ok ? (result.suspicious ? 'SUSPICIOUS' : 'OK') : result.blocked ? 'BLOCKED' : 'FAIL';
    console.log(
      `${tag} ${result.status || 'ERR'} ${result.url}${result.finalUrl ? ` -> ${result.finalUrl}` : ''}${result.suspicious ? ` (${result.suspicious})` : ''}${result.error ? ` (${result.error})` : ''}`,
    );
  }
};

await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));
results.sort((a, b) => a.url.localeCompare(b.url));

const failures = results.filter((result) => !result.ok && !result.blocked && !result.retired);
const retiredDead = results.filter((result) => result.retired);
const allFailures = [...failures, ...retiredDead];
const suspicious = results.filter((result) => result.ok && result.suspicious);
const blocked = results.filter((result) => result.blocked);
const ok = results.filter((result) => result.ok && !result.suspicious);
const checkedAt = new Date().toISOString();
const checkedDate = checkedAt.slice(0, 10);
const report = [
  `Partner link check — ${checkedAt}`,
  `Files scanned: ${dataFiles.join(', ')}`,
  `Checked: ${results.length}`,
  `OK: ${ok.length}`,
  `Blocked (pending review): ${blocked.length}`,
  `Failed: ${allFailures.length}`,
  `Retired dead links: ${retiredDead.length}`,
  `Suspicious: ${suspicious.length}`,
  '',
  ...results.map((result) => {
    const tag = result.ok ? (result.suspicious ? 'SUSPICIOUS' : 'OK') : result.blocked ? 'BLOCKED' : 'FAIL';
    return `${tag}\t${result.status || 'ERR'}\t${result.url}${result.finalUrl ? `\t-> ${result.finalUrl}` : ''}${result.suspicious ? `\t${result.suspicious}` : ''}${result.error ? `\t${result.error}` : ''}`;
  }),
].join('\n');

await writeFile(path.join(root, 'link-check-report.txt'), `${report}\n`);

const statusLines = [
  '/** Generated by scripts/check-links.mjs. Do not edit by hand. */',
  '',
  "export type LinkCheckState = 'ok' | 'blocked' | 'failed' | 'suspicious';",
  'export interface LinkCheckResult { state: LinkCheckState; status: number; checkedAt: string; }',
  `export const LINK_CHECKED_AT = '${checkedDate}';`,
  '',
  'export const linkCheckResults: Record<string, LinkCheckResult> = {',
  ...results.map((result) => {
    const state = result.ok ? (result.suspicious ? 'suspicious' : 'ok') : result.blocked ? 'blocked' : 'failed';
    return `  ${JSON.stringify(result.url)}: { state: '${state}', status: ${result.status}, checkedAt: '${checkedDate}' },`;
  }),
  '};',
  '',
];
if (!limited) {
  await writeFile(path.join(root, 'src/data/linkStatus.ts'), statusLines.join('\n'));
}

const failureLines = [
  '# Partner link check',
  '',
  `Checked ${results.length} URLs from ${dataFiles.join(', ')}.`,
  `OK: ${ok.length} · Blocked (pending review): ${blocked.length} · Failed: ${allFailures.length} · Suspicious: ${suspicious.length}`,
  '',
];
if (allFailures.length > 0) {
  failureLines.push('## Failed links', '');
  for (const result of allFailures) {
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
if (allFailures.length === 0 && suspicious.length === 0) {
  failureLines.push('All checked links pass. Blocked sites (401/403/405/406/429/999), timeouts and network errors are not counted as dead and stay pending review; only 404, 410 and 5xx fail.');
} else if (failures.length === 0 && suspicious.length === 0) {
  failureLines.push('No active links failed. Blocked sites (401/403/405/406/429/999), timeouts and network errors stay pending review; retired dead links remain marked as failed in the status snapshot.');
}
await writeFile(path.join(root, 'link-check-failures.md'), `${failureLines.join('\n')}\n`);

console.log(`\n${ok.length} OK, ${blocked.length} blocked (pending review), ${allFailures.length} failed (${retiredDead.length} retired), ${suspicious.length} suspicious. Reports: link-check-report.txt, link-check-failures.md`);
if (failures.length > 0 || suspicious.length > 0) process.exitCode = 1;
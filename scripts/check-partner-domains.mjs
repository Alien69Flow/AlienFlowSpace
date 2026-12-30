#!/usr/bin/env node
/**
 * Fails when a partner entry in src/data/partners.ts has a `domain` that does
 * not match the host of its `url`. `www.` is ignored on both sides.
 *
 * Run locally with `npm run check:domains`; CI runs the same check.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const normalizeHost = (value) =>
  String(value ?? '')
    .trim()
    .replace(/^www\./i, '')
    .toLowerCase();

/** Extracts flat partner objects that contain a name and a URL. */
export const extractPartnerEntries = (source) => {
  const entries = [];
  for (const match of source.matchAll(/\{([^{}]*)\}/g)) {
    const body = match[1];
    const name = body.match(/\bname:\s*'([^']*)'/)?.[1];
    const url = body.match(/\burl:\s*'([^']*)'/)?.[1];
    if (!name || !url) continue;
    const domain = body.match(/\bdomain:\s*'([^']*)'/)?.[1];
    const line = source.slice(0, match.index).split('\n').length;
    entries.push({ name, url, domain, line });
  }
  return entries;
};

export const findPartnerDomainMismatches = (source) => {
  const problems = [];
  for (const entry of extractPartnerEntries(source)) {
    if (!entry.domain) {
      problems.push({ ...entry, problem: 'missing domain' });
      continue;
    }
    let urlHost;
    try {
      urlHost = normalizeHost(new URL(entry.url).hostname);
    } catch {
      problems.push({ ...entry, problem: 'invalid URL' });
      continue;
    }
    const domain = normalizeHost(entry.domain);
    if (urlHost !== domain) {
      problems.push({ ...entry, urlHost, normalizedDomain: domain, problem: 'domain does not match URL host' });
    }
  }
  return problems;
};

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/data/partners.ts');
  const source = readFileSync(file, 'utf8');
  const entries = extractPartnerEntries(source);
  const problems = findPartnerDomainMismatches(source);

  if (problems.length) {
    console.error(`Partner domain check failed: ${problems.length} problem(s) in src/data/partners.ts`);
    for (const item of problems) {
      const detail =
        item.problem === 'domain does not match URL host'
          ? `domain "${item.domain}" does not match URL host "${item.urlHost}" (${item.url})`
          : `${item.problem}: ${item.url}`;
      console.error(`- line ${item.line}: ${item.name}: ${detail}`);
    }
    process.exitCode = 1;
  } else {
    console.log(`Partner domains OK: ${entries.length} entries match their URL host.`);
  }
}

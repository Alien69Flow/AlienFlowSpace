#!/usr/bin/env node
/**
 * Reads Vercel Web Analytics custom events grouped by club and partner.
 *
 * The site already sends `club` and `source` with partner clicks. This script
 * uses the same Vercel project and token, so it adds no new service.
 *
 * Required environment:
 *   VERCEL_TOKEN       personal/team token with access to the project
 *   VERCEL_PROJECT_ID  project id or project name
 * Optional:
 *   VERCEL_TEAM_ID     team id, when the project belongs to a team
 *
 * Usage:
 *   npm run analytics:report
 *   npm run analytics:report -- --event outbound_click --source partner
 *   npm run analytics:report -- --event affiliate_click --source merch
 *   npm run analytics:report -- --since 2026-11-01 --until 2026-11-30
 */

const token = process.env.VERCEL_TOKEN;
const projectId = process.env.VERCEL_PROJECT_ID;
const teamId = process.env.VERCEL_TEAM_ID;

if (!token || !projectId) {
  console.error('Set VERCEL_TOKEN and VERCEL_PROJECT_ID first.');
  process.exit(1);
}

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;

const since = arg('--since', new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10));
const until = arg('--until', new Date().toISOString().slice(0, 10));
const event = arg('--event', 'affiliate_click');
const source = arg('--source', 'partner');
const club = arg('--club', '');
const partner = arg('--partner', '');

const url = new URL('https://api.vercel.com/v1/query/web-analytics/events/aggregate');
url.searchParams.set('projectId', projectId);
if (teamId) url.searchParams.set('teamId', teamId);
url.searchParams.set('since', since);
url.searchParams.set('until', until);
url.searchParams.append('by', 'eventData/club');
url.searchParams.append('by', 'eventData/partner');

const filters = [`eventName eq ${quote(event)}`];
if (source !== 'all') filters.push(`eventData/source eq ${quote(source)}`);
if (club) filters.push(`eventData/club eq ${quote(club)}`);
if (partner) filters.push(`eventData/partner eq ${quote(partner)}`);
url.searchParams.set('filter', filters.join(' and '));

const response = await fetch(url, {
  headers: { Authorization: `Bearer ${token}` },
});

if (!response.ok) {
  console.error(`Vercel API ${response.status}: ${await response.text()}`);
  process.exit(1);
}

const payload = await response.json();
const rows = payload.data ?? payload.rows ?? payload;
console.log(`Event: ${event} | source: ${source} | ${since} → ${until}`);
if (!Array.isArray(rows)) {
  console.log(JSON.stringify(payload, null, 2));
} else if (rows.length === 0) {
  console.log('No events for these filters.');
} else {
  console.table(rows);
}

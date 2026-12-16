#!/usr/bin/env node
/**
 * Panel de clics por socio y club a partir de Vercel Web Analytics.
 *
 * Usa el mismo proyecto y token de Vercel; no añade otro servicio.
 *
 * Variables necesarias:
 *   VERCEL_TOKEN       token con acceso al proyecto
 *   VERCEL_PROJECT_ID  id o nombre del proyecto
 * Opcional:
 *   VERCEL_TEAM_ID     id del equipo
 *
 * Ejemplos:
 *   npm run analytics:report
 *   npm run analytics:report -- --event affiliate_click --source partner
 *   npm run analytics:report -- --club RWAFLOW --since 2026-11-01 --until 2026-11-30
 *   npm run analytics:report -- --html analytics-report.html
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
const eventArg = arg('--event', 'all');
const source = arg('--source', 'all');
const club = arg('--club', '');
const partner = arg('--partner', '');
const htmlPath = arg('--html', '');

const events = eventArg === 'all' ? ['affiliate_click', 'outbound_click'] : [eventArg];

const pick = (row, key) => {
  if (!row || typeof row !== 'object') return '';
  return (
    row[`eventData/${key}`] ??
    row[`eventData_${key}`] ??
    row[key] ??
    row.eventData?.[key] ??
    row.dimensions?.[key] ??
    ''
  );
};

const countOf = (row) => {
  if (Array.isArray(row?.metrics)) return Number(row.metrics[0]?.count ?? row.metrics[0] ?? 0);
  return Number(row?.count ?? row?.total ?? row?.value ?? row?.clicks ?? 0) || 0;
};

const fetchRows = async (eventName) => {
  const url = new URL('https://api.vercel.com/v1/query/web-analytics/events/aggregate');
  url.searchParams.set('projectId', projectId);
  if (teamId) url.searchParams.set('teamId', teamId);
  url.searchParams.set('since', since);
  url.searchParams.set('until', until);
  url.searchParams.append('by', 'eventData/club');
  url.searchParams.append('by', 'eventData/partner');

  const filters = [`eventName eq ${quote(eventName)}`];
  if (source !== 'all') filters.push(`eventData/source eq ${quote(source)}`);
  if (club) filters.push(`eventData/club eq ${quote(club)}`);
  if (partner) filters.push(`eventData/partner eq ${quote(partner)}`);
  url.searchParams.set('filter', filters.join(' and '));

  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) {
    throw new Error(`Vercel API ${response.status}: ${await response.text()}`);
  }
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : payload.data ?? payload.rows ?? [];
  return { eventName, rows: Array.isArray(rows) ? rows : [] };
};

const groups = new Map();
const rawByEvent = {};
try {
  for (const eventName of events) {
    const { rows } = await fetchRows(eventName);
    rawByEvent[eventName] = rows;
    for (const row of rows) {
      const clubName = String(pick(row, 'club') || '—');
      const partnerName = String(pick(row, 'partner') || '—');
      const clicks = countOf(row);
      if (!clicks) continue;
      const key = `${clubName}\u0000${partnerName}`;
      const current = groups.get(key) ?? { club: clubName, partner: partnerName, affiliate: 0, outbound: 0, total: 0 };
      if (eventName === 'affiliate_click') current.affiliate += clicks;
      else current.outbound += clicks;
      current.total += clicks;
      groups.set(key, current);
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

const summary = [...groups.values()].sort((a, b) => b.total - a.total || a.club.localeCompare(b.club) || a.partner.localeCompare(b.partner));
console.log(`Clicks by partner and club | ${since} → ${until} | events: ${events.join(', ')} | source: ${source}`);
if (source !== 'all' || club || partner) {
  console.log(`Filters: ${[source !== 'all' && `source=${source}`, club && `club=${club}`, partner && `partner=${partner}`].filter(Boolean).join(' ')}`);
}
if (summary.length) {
  console.table(summary);
} else if (events.some((eventName) => rawByEvent[eventName]?.length)) {
  console.log('Raw rows (could not read club/partner fields):');
  console.table(events.flatMap((eventName) => rawByEvent[eventName].map((row) => ({ event: eventName, ...row }))));
} else {
  console.log('No click events for these filters.');
}

if (htmlPath) {
  const { writeFile } = await import('node:fs/promises');
  const rows = summary.length
    ? summary
    : events.flatMap((eventName) => (rawByEvent[eventName] ?? []).map((row) => ({ club: pick(row, 'club'), partner: pick(row, 'partner'), total: countOf(row), event: eventName })));
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AlienFlowSpace — Clicks by partner and club</title>
<style>body{font:14px/1.5 system-ui,sans-serif;background:#050510;color:#e5e7eb;margin:2rem}table{border-collapse:collapse;width:100%;max-width:900px}th,td{border:1px solid #262626;padding:.5rem .75rem;text-align:left}th{color:#f0d882}td:last-child{text-align:right}</style></head>
<body><h1>Clicks by partner and club</h1><p>${since} → ${until} · events: ${events.join(', ')} · source: ${source}</p>
<table><thead><tr><th>Club</th><th>Partner</th><th>Clicks</th></tr></thead><tbody>
${rows.map((row) => `<tr><td>${String(row.club ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</td><td>${String(row.partner ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</td><td>${Number(row.total ?? 0)}</td></tr>`).join('\n')}
</tbody></table></body></html>`;
  await writeFile(htmlPath, html);
  console.log(`HTML report: ${htmlPath}`);
}

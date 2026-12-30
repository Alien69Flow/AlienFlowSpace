#!/usr/bin/env node
/**
 * Panel de clics por socio y de impresiones/clics del patrocinador propio a
 * partir de Vercel Web Analytics.
 *
 * Usa el mismo proyecto y token de Vercel; no añade otro servicio.
 *
 * Variables necesarias:
 *   VERCEL_TOKEN       token con acceso al proyecto
 *   VERCEL_PROJECT_ID  id o nombre del proyecto
 * Opcional:
 *   VERCEL_TEAM_ID     id del equipo
 *
 * Resumen semanal y envío (`--weekly --send auto|telegram|email`):
 *   Telegram: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 *   Correo:   BREVO_API_KEY + WEEKLY_REPORT_EMAIL_TO + BREVO_FROM_EMAIL
 *             (BREVO_FROM_NAME y BREVO_API_BASE opcionales)
 *
 * Ejemplos:
 *   npm run analytics:report
 *   npm run analytics:report -- --event affiliate_click --source partner
 *   npm run analytics:report -- --event ad_impression --network sponsor
 *   npm run analytics:report -- --sponsor mi-patrocinador --slot club:aiflow
 *   npm run analytics:report -- --club RWAFlow --since 2026-11-01 --until 2026-11-30
 *   npm run analytics:report -- --html [analytics-report.html]
 *   npm run analytics:report -- --weekly --send auto
 *   npm run analytics:report -- --weekly --send telegram
 *
 * `--html` writes a self-contained, readable report page (no extra service).
 */

import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { renderAnalyticsReport } from './analytics-report-html.mjs';
import { buildWeeklySummary, deliverWeeklyReport, renderWeeklyText } from './analytics-weekly.mjs';

export const CANONICAL_CLUBS = [
  'Academy', 'AIFlow', 'AdsFlow', 'ArtFlow', 'BioFlow', 'CashFlow', 'CodeFlow',
  'DataFlow', 'DeSciFlow', 'EcoFlow', 'EnergyFlow', 'GameFlow', 'HealthFlow',
  'MetaFlow', 'PrivacyFlow', 'QuantumFlow', 'ReFlow', 'RWAFlow', 'SocialFlow',
  'SpaceFlow', 'WeedFlow', 'XFlow',
];

/** Must match normalizeClubLabel in src/lib/analytics.ts. */
export const normalizeClubLabel = (value) => {
  if (!value) return value;
  const key = String(value).trim().replace(/^[Δδ]\s*/u, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const compact = key.replace(/\s+/g, '');
  if (!compact) return value;
  if (key === 'academy partners') return 'Academy';
  if (compact === 'gamefi') return 'GameFlow';
  if (/^xflow/.test(compact)) return 'XFlow';
  return CANONICAL_CLUBS.find((label) => label.toLowerCase() === compact) ?? value;
};

export const CLICK_EVENTS = ['affiliate_click', 'outbound_click'];
export const SPONSOR_EVENTS = ['ad_impression', 'ad_click'];
export const NEWSLETTER_EVENTS = ['newsletter_submit', 'newsletter_success', 'newsletter_fallback', 'newsletter_error'];

/** Maps a sponsor slot to the same club label used by click events. */
export const sponsorClubFromSlot = (slot) => {
  const value = String(slot || '');
  if (value.startsWith('club:')) return normalizeClubLabel(value.slice('club:'.length)) || '—';
  if (value === 'clubs') return 'Clubs';
  if (value === 'conetworking') return 'CoNetWorKing';
  return normalizeClubLabel(value) || value || '—';
};

const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;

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

export const fetchAnalyticsRows = async ({
  eventName,
  kind,
  projectId,
  teamId,
  token,
  since,
  until,
  source = 'all',
  partner = '',
  sponsor = '',
  slot = '',
  network = '',
  fetchImpl = fetch,
}) => {
  const url = new URL('https://api.vercel.com/v1/query/web-analytics/events/aggregate');
  url.searchParams.set('projectId', projectId);
  if (teamId) url.searchParams.set('teamId', teamId);
  url.searchParams.set('since', since);
  url.searchParams.set('until', until);

  const filters = [`eventName eq ${quote(eventName)}`];
  if (kind === 'sponsor') {
    url.searchParams.append('by', 'eventData/sponsor');
    url.searchParams.append('by', 'eventData/slot');
    url.searchParams.append('by', 'eventData/network');
    if (network) filters.push(`eventData/network eq ${quote(network)}`);
    if (sponsor) filters.push(`eventData/sponsor eq ${quote(sponsor)}`);
    if (slot) filters.push(`eventData/slot eq ${quote(slot)}`);
  } else if (kind === 'newsletter') {
    // Newsletter events are aggregated without club/partner dimensions.
  } else {
    url.searchParams.append('by', 'eventData/club');
    url.searchParams.append('by', 'eventData/partner');
    if (source !== 'all') filters.push(`eventData/source eq ${quote(source)}`);
    if (partner) filters.push(`eventData/partner eq ${quote(partner)}`);
  }
  url.searchParams.set('filter', filters.join(' and '));

  const response = await fetchImpl(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) {
    throw new Error(`Vercel API ${response.status}: ${await response.text()}`);
  }
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : payload.data ?? payload.rows ?? [];
  return { eventName, rows: Array.isArray(rows) ? rows : [] };
};

export const buildAnalyticsReport = async ({
  projectId,
  teamId,
  token,
  since,
  until,
  events = [...CLICK_EVENTS, ...SPONSOR_EVENTS],
  source = 'all',
  club = '',
  partner = '',
  sponsor = '',
  slot = '',
  network = '',
  fetchImpl = fetch,
}) => {
  const clubFilter = club ? normalizeClubLabel(club) : '';
  const clickEvents = events.filter((eventName) => CLICK_EVENTS.includes(eventName));
  const sponsorEvents = events.filter((eventName) => SPONSOR_EVENTS.includes(eventName));
  const newsletterEvents = events.filter((eventName) => NEWSLETTER_EVENTS.includes(eventName));

  const groups = new Map();
  const sponsorGroups = new Map();
  const sponsorClubGroups = new Map();
  const rawByEvent = {};
  const newsletterTotals = Object.fromEntries(NEWSLETTER_EVENTS.map((eventName) => [eventName, 0]));
  for (const eventName of events) {
    if (NEWSLETTER_EVENTS.includes(eventName)) {
      const { rows } = await fetchAnalyticsRows({
        eventName, kind: 'newsletter', projectId, teamId, token, since, until, fetchImpl,
      });
      rawByEvent[eventName] = rows;
      newsletterTotals[eventName] = rows.reduce((sum, row) => sum + countOf(row), 0);
      continue;
    }
    const kind = SPONSOR_EVENTS.includes(eventName) ? 'sponsor' : 'click';
    const { rows } = await fetchAnalyticsRows({
      eventName, kind, projectId, teamId, token, since, until, source, partner, sponsor, slot, network, fetchImpl,
    });
    rawByEvent[eventName] = rows;
    for (const row of rows) {
      const count = countOf(row);
      if (!count) continue;

      if (kind === 'sponsor') {
        const sponsorName = String(pick(row, 'sponsor') || '—');
        const slotName = String(pick(row, 'slot') || '—');
        const networkName = String(pick(row, 'network') || '—');
        const clubName = sponsorClubFromSlot(slotName);
        if (clubFilter && clubName !== clubFilter) continue;
        const key = `${sponsorName}\u0000${slotName}\u0000${networkName}`;
        const current = sponsorGroups.get(key) ?? {
          sponsor: sponsorName,
          slot: slotName,
          network: networkName,
          impressions: 0,
          clicks: 0,
        };
        const clubCurrent = sponsorClubGroups.get(clubName) ?? {
          club: clubName,
          impressions: 0,
          clicks: 0,
        };
        if (eventName === 'ad_impression') {
          current.impressions += count;
          clubCurrent.impressions += count;
        } else {
          current.clicks += count;
          clubCurrent.clicks += count;
        }
        sponsorGroups.set(key, current);
        sponsorClubGroups.set(clubName, clubCurrent);
      } else {
        const clubName = normalizeClubLabel(String(pick(row, 'club') || '—'));
        if (clubFilter && clubName !== clubFilter) continue;
        const partnerName = String(pick(row, 'partner') || '—');
        const key = `${clubName}\u0000${partnerName}`;
        const current = groups.get(key) ?? { club: clubName, partner: partnerName, affiliate: 0, outbound: 0, total: 0 };
        if (eventName === 'affiliate_click') current.affiliate += count;
        else current.outbound += count;
        current.total += count;
        groups.set(key, current);
      }
    }
  }

  const summary = [...groups.values()].sort((a, b) => b.total - a.total || a.club.localeCompare(b.club) || a.partner.localeCompare(b.partner));
  const sponsorSummary = [...sponsorGroups.values()]
    .map((row) => ({
      ...row,
      ctr: row.impressions > 0 ? `${((row.clicks / row.impressions) * 100).toFixed(2)}%` : '0.00%',
    }))
    .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks || a.sponsor.localeCompare(b.sponsor));
  const sponsorByClub = [...sponsorClubGroups.values()]
    .map((row) => ({
      ...row,
      ctr: row.impressions > 0 ? `${((row.clicks / row.impressions) * 100).toFixed(2)}%` : '0.00%',
    }))
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions || a.club.localeCompare(b.club));

  const newsletterSummary = {
    submit: newsletterTotals.newsletter_submit,
    success: newsletterTotals.newsletter_success,
    fallback: newsletterTotals.newsletter_fallback,
    error: newsletterTotals.newsletter_error,
    conversionRate:
      newsletterTotals.newsletter_submit > 0
        ? `${((newsletterTotals.newsletter_success / newsletterTotals.newsletter_submit) * 100).toFixed(1)}%`
        : '0.0%',
  };

  return {
    summary,
    sponsorSummary,
    sponsorByClub,
    rawByEvent,
    clickEvents,
    sponsorEvents,
    newsletterEvents,
    newsletterSummary,
    clubFilter,
  };
};

const arg = (args, name, fallback) => {
  const index = args.indexOf(name);
  const value = index >= 0 ? args[index + 1] : undefined;
  return value && !value.startsWith('--') ? value : fallback;
};

const isoDaysAgo = (days, now = new Date()) =>
  new Date(now.getTime() - days * 86400000).toISOString().slice(0, 10);

const SEND_MODES = ['none', 'auto', 'email', 'telegram'];

async function main() {
  const token = process.env.VERCEL_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (!token || !projectId) {
    console.error('Set VERCEL_TOKEN and VERCEL_PROJECT_ID first (optional: VERCEL_TEAM_ID).');
    process.exit(1);
  }

  const args = process.argv.slice(2);
  const weekly = args.includes('--weekly');
  const since = arg(args, '--since', isoDaysAgo(weekly ? 7 : 30));
  const until = arg(args, '--until', new Date().toISOString().slice(0, 10));
  const eventArg = arg(args, '--event', 'all');
  const source = arg(args, '--source', 'all');
  const club = arg(args, '--club', '');
  const partner = arg(args, '--partner', '');
  const sponsor = arg(args, '--sponsor', '');
  const slot = arg(args, '--slot', '');
  const network = arg(args, '--network', '');
  const htmlPath = args.includes('--html') ? arg(args, '--html', 'analytics-report.html') : '';
  const sendMode = String(arg(args, '--send', 'none')).toLowerCase();
  const events = eventArg === 'all'
    ? [...CLICK_EVENTS, ...SPONSOR_EVENTS, ...NEWSLETTER_EVENTS]
    : [eventArg];

  if (!SEND_MODES.includes(sendMode)) {
    console.error(`Unknown --send mode: ${sendMode}. Use auto, telegram, email or none.`);
    process.exit(1);
  }

  const telegramReady = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
  if (sendMode === 'telegram' && !telegramReady) {
    console.error('Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to send the weekly summary by Telegram.');
    process.exit(1);
  }
  if (sendMode === 'email' && !process.env.BREVO_API_KEY) {
    console.error('Set BREVO_API_KEY to send the weekly summary by email.');
    process.exit(1);
  }
  if (sendMode === 'auto' && !telegramReady && !process.env.BREVO_API_KEY) {
    console.error('No delivery channel configured. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, or BREVO_API_KEY (with WEEKLY_REPORT_EMAIL_TO and BREVO_FROM_EMAIL).');
    process.exit(1);
  }

  let report;
  try {
    report = await buildAnalyticsReport({
      projectId, teamId, token, since, until, events, source, club, partner, sponsor, slot, network,
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }

  const {
    summary,
    sponsorSummary,
    sponsorByClub,
    rawByEvent,
    clickEvents,
    sponsorEvents,
    newsletterEvents,
    newsletterSummary,
    clubFilter,
  } = report;

  if (clickEvents.length) {
    console.log(`Clicks by partner and club | ${since} → ${until} | events: ${clickEvents.join(', ')} | source: ${source}`);
    if (source !== 'all' || clubFilter || partner) {
      console.log(`Filters: ${[source !== 'all' && `source=${source}`, clubFilter && `club=${clubFilter}`, partner && `partner=${partner}`].filter(Boolean).join(' ')}`);
    }
    if (summary.length) {
      console.table(summary);
    } else if (clickEvents.some((eventName) => rawByEvent[eventName]?.length)) {
      console.log('Raw rows (could not read club/partner fields):');
      console.table(clickEvents.flatMap((eventName) => rawByEvent[eventName].map((row) => ({ event: eventName, ...row }))));
    } else {
      console.log('No click events for these filters.');
    }
  }

  if (sponsorEvents.length) {
    console.log(`Sponsor card | ${since} → ${until} | events: ${sponsorEvents.join(', ')}`);
    if (network || sponsor || slot || clubFilter) {
      console.log(`Filters: ${[network && `network=${network}`, sponsor && `sponsor=${sponsor}`, slot && `slot=${slot}`, clubFilter && `club=${clubFilter}`].filter(Boolean).join(' ')}`);
    }
    if (sponsorSummary.length) {
      console.table(sponsorSummary);
      if (sponsorByClub.length) {
        console.log('Sponsor clicks by club');
        console.table(sponsorByClub);
      }
    } else if (sponsorEvents.some((eventName) => rawByEvent[eventName]?.length)) {
      console.log('Raw rows (could not read sponsor fields):');
      console.table(sponsorEvents.flatMap((eventName) => rawByEvent[eventName].map((row) => ({ event: eventName, ...row }))));
    } else {
      console.log('No sponsor card events for these filters.');
    }
  }

  if (newsletterEvents.length) {
    console.log(`Newsletter | ${since} → ${until} | events: ${newsletterEvents.join(', ')}`);
    const hasNewsletterActivity =
      newsletterSummary.submit || newsletterSummary.success || newsletterSummary.fallback || newsletterSummary.error;
    if (hasNewsletterActivity) {
      console.table([{
        submits: newsletterSummary.submit,
        success: newsletterSummary.success,
        fallback: newsletterSummary.fallback,
        errors: newsletterSummary.error,
        conversion: newsletterSummary.conversionRate,
      }]);
    } else if (newsletterEvents.some((eventName) => rawByEvent[eventName]?.length)) {
      console.log('Raw newsletter rows (could not read counts):');
      console.table(newsletterEvents.flatMap((eventName) => (rawByEvent[eventName] ?? []).map((row) => ({ event: eventName, ...row }))));
    } else {
      console.log('No newsletter events for this period.');
    }
  }

  let weeklySummary = null;
  if (weekly) {
    weeklySummary = buildWeeklySummary({ report, since, until });
    console.log('');
    console.log(renderWeeklyText(weeklySummary));
  }

  if (htmlPath) {
    const html = renderAnalyticsReport({
      summary: summary.length
        ? summary
        : clickEvents.flatMap((eventName) => (rawByEvent[eventName] ?? []).map((row) => ({
            club: normalizeClubLabel(pick(row, 'club')),
            partner: pick(row, 'partner'),
            total: countOf(row),
            affiliate: eventName === 'affiliate_click' ? countOf(row) : 0,
            outbound: eventName === 'outbound_click' ? countOf(row) : 0,
          }))),
      sponsorSummary: sponsorSummary.length
        ? sponsorSummary
        : sponsorEvents.flatMap((eventName) => (rawByEvent[eventName] ?? []).map((row) => ({
            sponsor: pick(row, 'sponsor'),
            slot: pick(row, 'slot'),
            network: pick(row, 'network'),
            impressions: eventName === 'ad_impression' ? countOf(row) : 0,
            clicks: eventName === 'ad_click' ? countOf(row) : 0,
          }))),
      sponsorByClub,
      newsletterSummary,
      newsletterEvents,
      since,
      until,
      generatedAt: new Date().toISOString(),
      filters: { source, club: clubFilter, partner, sponsor, slot, network },
      clickEvents,
      sponsorEvents,
    });
    await writeFile(htmlPath, html);
    console.log(`HTML report: ${htmlPath}`);
  }

  if (sendMode !== 'none') {
    weeklySummary ??= buildWeeklySummary({ report, since, until });
    try {
      const delivery = await deliverWeeklyReport({ mode: sendMode, summary: weeklySummary, env: process.env });
      console.log(`Weekly summary sent via ${delivery.channel}.`);
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}

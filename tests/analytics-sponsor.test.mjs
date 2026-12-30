import test from 'node:test';
import assert from 'node:assert/strict';
import { renderAnalyticsReport } from '../scripts/analytics-report-html.mjs';
import { buildAnalyticsReport } from '../scripts/analytics-report.mjs';

test('sponsor impressions, clicks and CTR appear in the report and HTML', async () => {
  const responses = {
    ad_impression: {
      data: [
        { 'eventData/sponsor': 'Example Sponsor', 'eventData/slot': 'club:aiflow', 'eventData/network': 'sponsor', metrics: [{ count: 200 }] },
      ],
    },
    ad_click: {
      rows: [
        { 'eventData/sponsor': 'Example Sponsor', 'eventData/slot': 'club:aiflow', 'eventData/network': 'sponsor', total: 10 },
      ],
    },
  };
  const fetchImpl = async (url) => {
    const eventName = /eventName eq '([^']+)'/.exec(url.searchParams.get('filter'))[1];
    return { ok: true, status: 200, json: async () => responses[eventName], text: async () => '' };
  };

  const report = await buildAnalyticsReport({
    projectId: 'prj_test',
    teamId: 'team_test',
    token: 'test-token',
    since: '2026-11-01',
    until: '2026-11-30',
    events: ['ad_impression', 'ad_click'],
    fetchImpl,
  });

  assert.deepEqual(report.sponsorSummary, [
    { sponsor: 'Example Sponsor', slot: 'club:aiflow', network: 'sponsor', impressions: 200, clicks: 10, ctr: '5.00%' },
  ]);
  assert.deepEqual(report.sponsorByClub, [
    { club: 'AIFlow', impressions: 200, clicks: 10, ctr: '5.00%' },
  ]);

  const html = renderAnalyticsReport({
    summary: [],
    sponsorSummary: report.sponsorSummary,
    sponsorByClub: report.sponsorByClub,
    since: '2026-11-01',
    until: '2026-11-30',
    generatedAt: '2026-12-26T12:00:00.000Z',
    filters: { source: 'all' },
    clickEvents: [],
    sponsorEvents: ['ad_impression', 'ad_click'],
  });

  assert.match(html, /Impressions and clicks/);
  assert.match(html, /Example Sponsor/);
  assert.match(html, /200/);
  assert.match(html, /10/);
  assert.match(html, /5\.00%/);
  assert.ok(!/<script\b/i.test(html), 'report must not include scripts');
});
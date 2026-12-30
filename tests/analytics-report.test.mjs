import test from 'node:test';
import assert from 'node:assert/strict';
import { renderAnalyticsReport } from '../scripts/analytics-report-html.mjs';
import { buildAnalyticsReport } from '../scripts/analytics-report.mjs';

test('analytics HTML page groups clicks by club and partner and escapes data', () => {
  const html = renderAnalyticsReport({
    summary: [
      { club: 'AIFlow', partner: 'ElevenLabs', affiliate: 7, outbound: 1, total: 8 },
      { club: 'AIFlow', partner: 'ChatGPT', affiliate: 0, outbound: 3, total: 3 },
      { club: 'RWAFlow', partner: 'Backed <script>alert(1)</script>', affiliate: 2, outbound: 2, total: 4 },
    ],
    sponsorSummary: [
      { sponsor: 'Example', slot: 'club:aiflow', network: 'sponsor', impressions: 100, clicks: 5, ctr: '5.00%' },
    ],
    since: '2026-11-01',
    until: '2026-11-30',
    generatedAt: '2026-12-21T12:00:00.000Z',
    filters: { source: 'all' },
    clickEvents: ['affiliate_click', 'outbound_click'],
    sponsorEvents: ['ad_impression', 'ad_click'],
  });

  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /Clicks by club and partner/);
  assert.match(html, /Total clicks<\/span><strong>15<\/strong>/);
  assert.match(html, /Affiliate clicks<\/span><strong>9<\/strong>/);
  assert.match(html, /Outbound clicks<\/span><strong>6<\/strong>/);
  assert.match(html, /Clubs with clicks<\/span><strong>2<\/strong>/);
  assert.match(html, /Partners with clicks<\/span><strong>3<\/strong>/);
  assert.match(html, /id="club-1"[\s\S]*AIFlow[\s\S]*ElevenLabs/);
  assert.match(html, /id="club-2"[\s\S]*RWAFlow/);
  assert.match(html, /Backed &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.ok(!html.includes('<script>'), 'report must not include scripts');
  assert.ok(!/https?:\/\//.test(html), 'report must not load external resources');
  assert.match(html, /Impressions and clicks/);
  assert.match(html, /5\.00%/);
  assert.match(html, /No other service is used/);
});

test('analytics report groups sample Vercel Web Analytics API responses by club and partner', async () => {
  const responses = {
    affiliate_click: {
      data: [
        { 'eventData/club': 'Δ AIFlow', 'eventData/partner': 'ElevenLabs', metrics: [{ count: 7 }] },
        { 'eventData/club': 'Academy Partners', 'eventData/partner': 'Coursera', metrics: [{ count: 2 }] },
        { eventData: { club: 'RWAFlow', partner: 'Backed <script>alert(1)</script>' }, count: 2 },
      ],
    },
    outbound_click: {
      rows: [
        { dimensions: { club: 'AIFlow', partner: 'ElevenLabs' }, total: 1 },
        { 'eventData_club': 'RWAFlow', 'eventData_partner': 'Backed <script>alert(1)</script>', value: 2 },
        { 'eventData/club': 'AIFlow', 'eventData/partner': 'ChatGPT', metrics: [{ count: 3 }] },
      ],
    },
    ad_impression: {
      data: [
        { 'eventData/sponsor': 'Example', 'eventData/slot': 'club:aiflow', 'eventData/network': 'sponsor', metrics: [{ count: 100 }] },
      ],
    },
    ad_click: {
      rows: [
        { 'eventData/sponsor': 'Example', 'eventData/slot': 'club:aiflow', 'eventData/network': 'sponsor', total: 5 },
      ],
    },
  };
  const requests = [];
  const fetchImpl = async (url, options) => {
    requests.push({ url, options });
    const eventName = /eventName eq '([^']+)'/.exec(url.searchParams.get('filter'))[1];
    return {
      ok: true,
      status: 200,
      json: async () => responses[eventName],
      text: async () => '',
    };
  };

  const report = await buildAnalyticsReport({
    projectId: 'prj_test',
    teamId: 'team_test',
    token: 'test-token',
    since: '2026-11-01',
    until: '2026-11-30',
    fetchImpl,
  });

  assert.equal(requests.length, 4);
  assert.equal(requests[0].url.origin + requests[0].url.pathname, 'https://api.vercel.com/v1/query/web-analytics/events/aggregate');
  assert.equal(requests[0].options.headers.Authorization, 'Bearer test-token');
  assert.equal(requests[0].url.searchParams.get('projectId'), 'prj_test');
  assert.equal(requests[0].url.searchParams.get('teamId'), 'team_test');
  assert.equal(requests[0].url.searchParams.get('since'), '2026-11-01');
  assert.equal(requests[0].url.searchParams.get('until'), '2026-11-30');
  assert.deepEqual(requests[0].url.searchParams.getAll('by'), ['eventData/club', 'eventData/partner']);
  assert.equal(requests[0].url.searchParams.get('filter'), "eventName eq 'affiliate_click'");
  assert.deepEqual(requests[2].url.searchParams.getAll('by'), ['eventData/sponsor', 'eventData/slot', 'eventData/network']);
  assert.equal(requests[2].url.searchParams.get('filter'), "eventName eq 'ad_impression'");

  assert.deepEqual(report.summary, [
    { club: 'AIFlow', partner: 'ElevenLabs', affiliate: 7, outbound: 1, total: 8 },
    { club: 'RWAFlow', partner: 'Backed <script>alert(1)</script>', affiliate: 2, outbound: 2, total: 4 },
    { club: 'AIFlow', partner: 'ChatGPT', affiliate: 0, outbound: 3, total: 3 },
    { club: 'Academy', partner: 'Coursera', affiliate: 2, outbound: 0, total: 2 },
  ]);
  assert.deepEqual(report.sponsorSummary, [
    { sponsor: 'Example', slot: 'club:aiflow', network: 'sponsor', impressions: 100, clicks: 5, ctr: '5.00%' },
  ]);
  assert.deepEqual(report.sponsorByClub, [
    { club: 'AIFlow', impressions: 100, clicks: 5, ctr: '5.00%' },
  ]);
  assert.deepEqual(report.clickEvents, ['affiliate_click', 'outbound_click']);
  assert.deepEqual(report.sponsorEvents, ['ad_impression', 'ad_click']);

  const html = renderAnalyticsReport({
    summary: report.summary,
    sponsorSummary: report.sponsorSummary,
    since: '2026-11-01',
    until: '2026-11-30',
    generatedAt: '2026-12-22T12:00:00.000Z',
    filters: { source: 'all' },
    clickEvents: report.clickEvents,
    sponsorEvents: report.sponsorEvents,
  });

  assert.match(html, /Total clicks<\/span><strong>17<\/strong>/);
  assert.match(html, /Affiliate clicks<\/span><strong>11<\/strong>/);
  assert.match(html, /Outbound clicks<\/span><strong>6<\/strong>/);
  assert.match(html, /Clubs with clicks<\/span><strong>3<\/strong>/);
  assert.match(html, /Partners with clicks<\/span><strong>4<\/strong>/);
  assert.match(html, /id="club-1"[\s\S]*AIFlow[\s\S]*ElevenLabs[\s\S]*ChatGPT/);
  assert.match(html, /id="club-2"[\s\S]*RWAFlow[\s\S]*Backed &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /id="club-3"[\s\S]*Academy[\s\S]*Coursera/);
  assert.match(html, /Example[\s\S]*club:aiflow[\s\S]*100[\s\S]*5[\s\S]*5\.00%/);
  assert.ok(!html.includes('<script>alert(1)</script>'), 'HTML must escape partner names');
  assert.ok(!/<script\b/i.test(html), 'report must not include scripts');
  assert.ok(!/https?:\/\//.test(html), 'report must not load external resources');
});

test('analytics HTML page shows empty states without events', () => {
  const html = renderAnalyticsReport({
    since: '2026-11-01',
    until: '2026-11-30',
    clickEvents: ['affiliate_click', 'outbound_click'],
    sponsorEvents: ['ad_impression', 'ad_click'],
  });
  assert.match(html, /No click events for these filters\./);
  assert.match(html, /No sponsor card events for these filters\./);
  assert.ok(!html.includes('Total clicks'), 'empty click report should not show zero KPI cards');
});

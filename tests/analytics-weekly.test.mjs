import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildAnalyticsReport,
  CLICK_EVENTS,
  NEWSLETTER_EVENTS,
  SPONSOR_EVENTS,
} from '../scripts/analytics-report.mjs';
import { renderAnalyticsReport } from '../scripts/analytics-report-html.mjs';
import {
  buildWeeklySummary,
  deliverWeeklyReport,
  renderWeeklyHtml,
  renderWeeklyText,
} from '../scripts/analytics-weekly.mjs';

const newsletterRows = {
  newsletter_submit: { data: [{ metrics: [{ count: 12 }] }] },
  newsletter_success: { rows: [{ count: 7 }] },
  newsletter_fallback: { data: [{ total: 2 }] },
  newsletter_error: { data: [{ value: 1 }] },
};

test('analytics report sums newsletter events and the weekly summary includes clicks, affiliates and newsletter', async () => {
  const responses = {
    affiliate_click: {
      data: [
        { 'eventData/club': 'Δ AIFlow', 'eventData/partner': 'ElevenLabs', metrics: [{ count: 7 }] },
        { eventData: { club: 'RWAFlow', partner: 'Backed <script>alert(1)</script>' }, count: 2 },
      ],
    },
    outbound_click: {
      rows: [
        { 'eventData/club': 'AIFlow', 'eventData/partner': 'ElevenLabs', total: 1 },
        { 'eventData/club': 'AIFlow', 'eventData/partner': 'ChatGPT', metrics: [{ count: 3 }] },
      ],
    },
    ad_impression: {
      data: [{ 'eventData/sponsor': 'Example', 'eventData/slot': 'club:aiflow', 'eventData/network': 'sponsor', metrics: [{ count: 100 }] }],
    },
    ad_click: {
      rows: [{ 'eventData/sponsor': 'Example', 'eventData/slot': 'club:aiflow', 'eventData/network': 'sponsor', total: 5 }],
    },
    ...newsletterRows,
  };
  const requests = [];
  const fetchImpl = async (url) => {
    requests.push(url);
    const eventName = /eventName eq '([^']+)'/.exec(url.searchParams.get('filter'))[1];
    return {
      ok: true,
      status: 200,
      json: async () => responses[eventName] ?? { data: [] },
      text: async () => '',
    };
  };

  const report = await buildAnalyticsReport({
    projectId: 'prj_test',
    teamId: 'team_test',
    token: 'test-token',
    since: '2026-12-15',
    until: '2026-12-22',
    events: [...CLICK_EVENTS, ...SPONSOR_EVENTS, ...NEWSLETTER_EVENTS],
    fetchImpl,
  });

  assert.equal(requests.length, 8);
  const newsletterRequest = requests.find((url) => url.searchParams.get('filter') === "eventName eq 'newsletter_submit'");
  assert.deepEqual(newsletterRequest.searchParams.getAll('by'), []);
  assert.deepEqual(report.newsletterEvents, NEWSLETTER_EVENTS);
  assert.deepEqual(report.newsletterSummary, {
    submit: 12,
    success: 7,
    fallback: 2,
    error: 1,
    conversionRate: '58.3%',
  });

  const summary = buildWeeklySummary({
    report,
    since: '2026-12-15',
    until: '2026-12-22',
    generatedAt: '2026-12-22T07:00:00.000Z',
  });
  assert.equal(summary.clicks.total, 13);
  assert.equal(summary.clicks.affiliate, 9);
  assert.equal(summary.clicks.outbound, 4);
  assert.equal(summary.clicks.clubs, 2);
  assert.equal(summary.clicks.partners, 3);
  assert.deepEqual(summary.newsletter, {
    submit: 12,
    success: 7,
    fallback: 2,
    error: 1,
    conversionRate: '58.3%',
  });

  const text = renderWeeklyText(summary);
  assert.match(text, /Period: 2026-12-15 → 2026-12-22/);
  assert.match(text, /Total clicks: 13/);
  assert.match(text, /Affiliate clicks: 9/);
  assert.match(text, /Successful subscriptions: 7/);
  assert.match(text, /Conversion rate: 58\.3%/);
  assert.match(text, /Top partners:/);
  assert.match(text, /ElevenLabs \(AIFlow\): 8/);

  const html = renderWeeklyHtml(summary);
  assert.match(html, /Weekly analytics summary/);
  assert.match(html, /Total clicks: <strong>13<\/strong>/);
  assert.match(html, /Backed &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.ok(!/<script\b/i.test(html), 'weekly HTML must escape partner names');
  assert.ok(!/https?:\/\//.test(html), 'weekly HTML must not load external resources');

  const reportHtml = renderAnalyticsReport({
    summary: report.summary,
    sponsorSummary: report.sponsorSummary,
    newsletterSummary: report.newsletterSummary,
    newsletterEvents: report.newsletterEvents,
    since: '2026-12-15',
    until: '2026-12-22',
    clickEvents: report.clickEvents,
    sponsorEvents: report.sponsorEvents,
  });
  assert.match(reportHtml, /Subscription events/);
  assert.match(reportHtml, /Form submits<\/span><strong>12<\/strong>/);
  assert.match(reportHtml, /Successful subscriptions<\/span><strong>7<\/strong>/);
  assert.match(reportHtml, /Conversion rate<\/span><strong>58\.3%<\/strong>/);
});

test('weekly delivery sends Telegram or Brevo email from env configuration', async () => {
  const summary = buildWeeklySummary({
    report: {
      summary: [{ club: 'AIFlow', partner: 'ElevenLabs', affiliate: 4, outbound: 1, total: 5 }],
      newsletterSummary: { submit: 3, success: 2, fallback: 1, error: 0, conversionRate: '66.7%' },
    },
    since: '2026-12-15',
    until: '2026-12-22',
    generatedAt: '2026-12-22T07:00:00.000Z',
  });

  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url: String(url), options });
    if (String(url).includes('api.telegram.org')) {
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
    return { ok: true, status: 201, json: async () => ({ messageId: 'test' }) };
  };

  const viaTelegram = await deliverWeeklyReport({
    mode: 'telegram',
    summary,
    env: { TELEGRAM_BOT_TOKEN: 'telegram-token-test', TELEGRAM_CHAT_ID: '12345' },
    fetchImpl,
  });
  assert.equal(viaTelegram.channel, 'telegram');
  assert.equal(calls[0].url, 'https://api.telegram.org/bottelegram-token-test/sendMessage');
  const telegramBody = JSON.parse(calls[0].options.body);
  assert.equal(telegramBody.chat_id, '12345');
  assert.match(telegramBody.text, /Total clicks: 5/);
  assert.match(telegramBody.text, /Successful subscriptions: 2/);

  const viaEmail = await deliverWeeklyReport({
    mode: 'email',
    summary,
    env: {
      BREVO_API_KEY: 'brevo-key-test',
      WEEKLY_REPORT_EMAIL_TO: 'ops@example.com',
      BREVO_FROM_EMAIL: 'reports@example.com',
      BREVO_FROM_NAME: 'AlienFlowSpace Reports',
    },
    fetchImpl,
  });
  assert.equal(viaEmail.channel, 'email');
  assert.equal(calls[1].url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal(calls[1].options.headers['api-key'], 'brevo-key-test');
  const emailBody = JSON.parse(calls[1].options.body);
  assert.deepEqual(emailBody.to, [{ email: 'ops@example.com' }]);
  assert.deepEqual(emailBody.sender, { email: 'reports@example.com', name: 'AlienFlowSpace Reports' });
  assert.match(emailBody.subject, /AlienFlowSpace weekly analytics · 2026-12-15 → 2026-12-22/);
  assert.match(emailBody.textContent, /Affiliate clicks: 4/);
  assert.match(emailBody.htmlContent, /Newsletter/);

  const autoTelegram = await deliverWeeklyReport({
    mode: 'auto',
    summary,
    env: { TELEGRAM_BOT_TOKEN: 'telegram-token-test', TELEGRAM_CHAT_ID: '12345', BREVO_API_KEY: 'brevo-key-test' },
    fetchImpl,
  });
  assert.equal(autoTelegram.channel, 'telegram');

  const autoEmail = await deliverWeeklyReport({
    mode: 'auto',
    summary,
    env: { BREVO_API_KEY: 'brevo-key-test' },
    fetchImpl,
  });
  assert.equal(autoEmail.channel, 'email');
});

test('weekly workflow is scheduled every Monday and runs the existing analytics script', () => {
  const workflow = readFileSync(new URL('../.github/workflows/weekly-analytics.yml', import.meta.url), 'utf8');
  assert.match(workflow, /schedule:\s*\n\s*(?:#[^\n]*\n\s*)*- cron: '0 7 \* \* 1'/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /default: 'auto'/);
  assert.match(workflow, /run: node scripts\/analytics-report\.mjs --weekly --html weekly-report\.html --send "\$SEND_CHANNEL"/);
  assert.match(workflow, /SEND_CHANNEL: \$\{\{ inputs\.send \|\| 'auto' \}\}/);
  for (const secret of [
    'VERCEL_TOKEN',
    'VERCEL_PROJECT_ID',
    'VERCEL_TEAM_ID',
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
    'BREVO_API_KEY',
    'WEEKLY_REPORT_EMAIL_TO',
    'BREVO_FROM_EMAIL',
    'BREVO_FROM_NAME',
  ]) {
    assert.ok(workflow.includes(`${secret}: \${{ secrets.${secret} }}`), `workflow should pass ${secret}`);
  }
  assert.match(workflow, /uses: actions\/upload-artifact@v\d+/);
  assert.match(workflow, /retention-days: 30/);

  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts['analytics:weekly'], 'node scripts/analytics-report.mjs --weekly --send auto');
});

test('weekly delivery fails clearly when no channel is configured', async () => {
  const summary = buildWeeklySummary({
    report: { summary: [], newsletterSummary: { submit: 0, success: 0, fallback: 0, error: 0, conversionRate: '0.0%' } },
    since: '2026-12-15',
    until: '2026-12-22',
  });

  await assert.rejects(
    () => deliverWeeklyReport({ mode: 'auto', summary, env: {} }),
    /No delivery channel configured/,
  );
  await assert.rejects(
    () => deliverWeeklyReport({ mode: 'telegram', summary, env: { TELEGRAM_BOT_TOKEN: 'only-token' } }),
    /TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID/,
  );
  await assert.rejects(
    () => deliverWeeklyReport({ mode: 'email', summary, env: { WEEKLY_REPORT_EMAIL_TO: 'ops@example.com' } }),
    /BREVO_API_KEY/,
  );
});

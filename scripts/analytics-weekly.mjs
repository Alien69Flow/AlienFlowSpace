/**
 * Weekly analytics summary and delivery for scripts/analytics-report.mjs.
 *
 * Delivery channels:
 *   Telegram  TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 *   Email     BREVO_API_KEY (Brevo transactional API)
 *             WEEKLY_REPORT_EMAIL_TO or CONTACT_TO_EMAIL
 *             BREVO_FROM_EMAIL, BREVO_FROM_NAME (optional)
 *             BREVO_API_BASE (optional, for tests/self-hosted proxy)
 *
 * No secrets are logged. `--send auto` picks Telegram when both Telegram
 * variables are set, otherwise Brevo email when BREVO_API_KEY is set.
 */

import { escapeHtml } from './analytics-report-html.mjs';

const number = (value) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatNumber = (value) => number(value).toLocaleString('en-US');

const percent = (part, total) =>
  number(total) > 0 ? `${((number(part) / number(total)) * 100).toFixed(1)}%` : '0.0%';

const label = (value, fallback = '—') => String(value ?? '').trim() || fallback;

export const buildWeeklySummary = ({
  report = {},
  since = '',
  until = '',
  generatedAt = new Date().toISOString(),
} = {}) => {
  const partners = (Array.isArray(report.summary) ? report.summary : [])
    .map((row) => {
      const affiliate = number(row.affiliate);
      const outbound = number(row.outbound);
      const total = number(row.total) || affiliate + outbound;
      return {
        club: label(row.club),
        partner: label(row.partner),
        affiliate,
        outbound,
        total,
      };
    })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total || a.club.localeCompare(b.club) || a.partner.localeCompare(b.partner));

  const clubMap = new Map();
  for (const row of partners) {
    const current = clubMap.get(row.club) ?? { club: row.club, total: 0, affiliate: 0, outbound: 0 };
    current.total += row.total;
    current.affiliate += row.affiliate;
    current.outbound += row.outbound;
    clubMap.set(row.club, current);
  }
  const clubs = [...clubMap.values()].sort((a, b) => b.total - a.total || a.club.localeCompare(b.club));

  const totalClicks = partners.reduce((sum, row) => sum + row.total, 0);
  const affiliateClicks = partners.reduce((sum, row) => sum + row.affiliate, 0);
  const outboundClicks = partners.reduce((sum, row) => sum + row.outbound, 0);

  const sponsorRows = (Array.isArray(report.sponsorSummary) ? report.sponsorSummary : [])
    .map((row) => ({ impressions: number(row.impressions), clicks: number(row.clicks) }));
  const sponsorImpressions = sponsorRows.reduce((sum, row) => sum + row.impressions, 0);
  const sponsorClicks = sponsorRows.reduce((sum, row) => sum + row.clicks, 0);

  const newsletter = report.newsletterSummary ?? {};
  const submit = number(newsletter.submit);
  const success = number(newsletter.success);
  const fallback = number(newsletter.fallback);
  const error = number(newsletter.error);

  return {
    since: label(since),
    until: label(until),
    generatedAt: label(generatedAt),
    clicks: {
      total: totalClicks,
      affiliate: affiliateClicks,
      outbound: outboundClicks,
      clubs: clubs.length,
      partners: partners.length,
    },
    topClubs: clubs.slice(0, 5).map(({ club, total, affiliate, outbound }) => ({ club, total, affiliate, outbound })),
    topPartners: partners.slice(0, 5).map(({ club, partner, total, affiliate, outbound }) => ({
      club,
      partner,
      total,
      affiliate,
      outbound,
    })),
    sponsors: {
      impressions: sponsorImpressions,
      clicks: sponsorClicks,
      ctr: percent(sponsorClicks, sponsorImpressions),
    },
    newsletter: {
      submit,
      success,
      fallback,
      error,
      conversionRate: label(newsletter.conversionRate, percent(success, submit)),
    },
  };
};

export const renderWeeklyText = (summary) => {
  const lines = [
    'AlienFlowSpace — Weekly analytics summary',
    `Period: ${summary.since} → ${summary.until}`,
    `Generated: ${summary.generatedAt}`,
    '',
    'CLICKS',
    `Total clicks: ${formatNumber(summary.clicks.total)}`,
    `Affiliate clicks: ${formatNumber(summary.clicks.affiliate)}`,
    `Outbound clicks: ${formatNumber(summary.clicks.outbound)}`,
    `Clubs with clicks: ${formatNumber(summary.clicks.clubs)}`,
    `Partners with clicks: ${formatNumber(summary.clicks.partners)}`,
  ];

  if (summary.topClubs.length) {
    lines.push('', 'Top clubs:');
    for (const row of summary.topClubs) {
      lines.push(
        `- ${row.club}: ${formatNumber(row.total)} (affiliate ${formatNumber(row.affiliate)}, outbound ${formatNumber(row.outbound)})`,
      );
    }
  }

  if (summary.topPartners.length) {
    lines.push('', 'Top partners:');
    for (const row of summary.topPartners) {
      lines.push(
        `- ${row.partner} (${row.club}): ${formatNumber(row.total)} (affiliate ${formatNumber(row.affiliate)}, outbound ${formatNumber(row.outbound)})`,
      );
    }
  }

  lines.push(
    '',
    'NEWSLETTER',
    `Form submits: ${formatNumber(summary.newsletter.submit)}`,
    `Successful subscriptions: ${formatNumber(summary.newsletter.success)}`,
    `Fallback (mailto): ${formatNumber(summary.newsletter.fallback)}`,
    `Errors: ${formatNumber(summary.newsletter.error)}`,
    `Conversion rate: ${summary.newsletter.conversionRate}`,
  );

  if (summary.sponsors.impressions || summary.sponsors.clicks) {
    lines.push(
      '',
      'SPONSOR CARD',
      `Impressions: ${formatNumber(summary.sponsors.impressions)}`,
      `Clicks: ${formatNumber(summary.sponsors.clicks)}`,
      `CTR: ${summary.sponsors.ctr}`,
    );
  }

  lines.push('', 'Source: Vercel Web Analytics (affiliate_click, outbound_click, newsletter_* events).');
  return lines.join('\n');
};

export const renderWeeklyHtml = (summary) => {
  const partnerRows = summary.topPartners
    .map(
      (row) => `<tr>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;">${escapeHtml(row.partner)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;">${escapeHtml(row.club)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;text-align:right;">${formatNumber(row.affiliate)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;text-align:right;">${formatNumber(row.outbound)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;text-align:right;font-weight:700;">${formatNumber(row.total)}</td>
      </tr>`,
    )
    .join('');

  const clubRows = summary.topClubs
    .map(
      (row) => `<tr>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;">${escapeHtml(row.club)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;text-align:right;">${formatNumber(row.affiliate)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;text-align:right;">${formatNumber(row.outbound)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #26263f;text-align:right;font-weight:700;">${formatNumber(row.total)}</td>
      </tr>`,
    )
    .join('');

  const partnerSection = partnerRows
    ? `<h2 style="margin:26px 0 10px;font-size:16px;color:#f0d882;">Top partners</h2>
      <table role="presentation" style="width:100%;border-collapse:collapse;font-size:13px;background:#0c0c1b;border:1px solid #26263f;">
        <thead><tr>
          <th style="padding:8px 10px;text-align:left;color:#9a9bb5;">Partner</th>
          <th style="padding:8px 10px;text-align:left;color:#9a9bb5;">Club</th>
          <th style="padding:8px 10px;text-align:right;color:#9a9bb5;">Affiliate</th>
          <th style="padding:8px 10px;text-align:right;color:#9a9bb5;">Outbound</th>
          <th style="padding:8px 10px;text-align:right;color:#9a9bb5;">Total</th>
        </tr></thead>
        <tbody>${partnerRows}</tbody>
      </table>`
    : '';

  const clubSection = clubRows
    ? `<h2 style="margin:26px 0 10px;font-size:16px;color:#f0d882;">Top clubs</h2>
      <table role="presentation" style="width:100%;border-collapse:collapse;font-size:13px;background:#0c0c1b;border:1px solid #26263f;">
        <thead><tr>
          <th style="padding:8px 10px;text-align:left;color:#9a9bb5;">Club</th>
          <th style="padding:8px 10px;text-align:right;color:#9a9bb5;">Affiliate</th>
          <th style="padding:8px 10px;text-align:right;color:#9a9bb5;">Outbound</th>
          <th style="padding:8px 10px;text-align:right;color:#9a9bb5;">Total</th>
        </tr></thead>
        <tbody>${clubRows}</tbody>
      </table>`
    : '';

  const sponsorSection = summary.sponsors.impressions || summary.sponsors.clicks
    ? `<h2 style="margin:26px 0 10px;font-size:16px;color:#f0d882;">Sponsor card</h2>
      <p style="margin:0;color:#e7e8f0;">Impressions: ${formatNumber(summary.sponsors.impressions)} · Clicks: ${formatNumber(summary.sponsors.clicks)} · CTR: ${escapeHtml(summary.sponsors.ctr)}</p>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>AlienFlowSpace weekly analytics</title>
</head>
<body style="margin:0;padding:24px;background:#050510;color:#e7e8f0;font:14px/1.55 Arial,sans-serif;">
  <div style="max-width:760px;margin:0 auto;padding:24px;background:#08081a;border:1px solid #26263f;">
    <p style="margin:0 0 4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#8ef0b0;">AlienFlowSpace</p>
    <h1 style="margin:0;font-size:24px;line-height:1.2;color:#f0d882;">Weekly analytics summary</h1>
    <p style="margin:8px 0 0;color:#9a9bb5;">Period: ${escapeHtml(summary.since)} → ${escapeHtml(summary.until)} · Generated: ${escapeHtml(summary.generatedAt)}</p>

    <h2 style="margin:26px 0 10px;font-size:16px;color:#f0d882;">Clicks</h2>
    <p style="margin:0;color:#e7e8f0;">Total clicks: <strong>${formatNumber(summary.clicks.total)}</strong> · Affiliate: <strong>${formatNumber(summary.clicks.affiliate)}</strong> · Outbound: <strong>${formatNumber(summary.clicks.outbound)}</strong></p>
    <p style="margin:6px 0 0;color:#9a9bb5;">Clubs with clicks: ${formatNumber(summary.clicks.clubs)} · Partners with clicks: ${formatNumber(summary.clicks.partners)}</p>
    ${clubSection}
    ${partnerSection}
    ${sponsorSection}

    <h2 style="margin:26px 0 10px;font-size:16px;color:#f0d882;">Newsletter</h2>
    <p style="margin:0;color:#e7e8f0;">Form submits: <strong>${formatNumber(summary.newsletter.submit)}</strong> · Successful subscriptions: <strong>${formatNumber(summary.newsletter.success)}</strong></p>
    <p style="margin:6px 0 0;color:#9a9bb5;">Fallback (mailto): ${formatNumber(summary.newsletter.fallback)} · Errors: ${formatNumber(summary.newsletter.error)} · Conversion rate: ${escapeHtml(summary.newsletter.conversionRate)}</p>

    <p style="margin:26px 0 0;padding-top:12px;border-top:1px solid #26263f;font-size:11px;color:#9a9bb5;">Source: Vercel Web Analytics (affiliate_click, outbound_click, newsletter_* events).</p>
  </div>
</body>
</html>
`;
};

const responseDetail = async (response) => {
  try {
    if (typeof response.text === 'function') {
      const body = await response.text();
      return body ? body.slice(0, 300) : '';
    }
  } catch {
    // Ignore body read failures; the status code is enough for the error.
  }
  return '';
};

export const sendTelegramMessage = async ({ token, chatId, text, fetchImpl = fetch }) => {
  if (!token || !chatId) throw new Error('Telegram requires TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.');
  const response = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  });
  if (!response.ok) {
    const detail = await responseDetail(response);
    throw new Error(`Telegram API ${response.status}${detail ? `: ${detail}` : ''}`);
  }
  if (typeof response.json === 'function') {
    try {
      const payload = await response.json();
      if (payload && payload.ok === false) {
        throw new Error(`Telegram API rejected the message${payload.description ? `: ${payload.description}` : ''}`);
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('Telegram API rejected')) throw error;
    }
  }
  return { ok: true, status: response.status };
};

export const sendWeeklyEmail = async ({
  apiKey,
  to,
  fromEmail,
  fromName,
  subject,
  text,
  html,
  apiBase = 'https://api.brevo.com/v3',
  fetchImpl = fetch,
}) => {
  if (!apiKey) throw new Error('Email delivery requires BREVO_API_KEY.');
  const response = await fetchImpl(`${String(apiBase).replace(/\/$/, '')}/smtp/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { email: fromEmail, name: fromName },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });
  if (!response.ok) {
    const detail = await responseDetail(response);
    throw new Error(`Brevo API ${response.status}${detail ? `: ${detail}` : ''}`);
  }
  return { ok: true, status: response.status };
};

export const deliverWeeklyReport = async ({
  mode = 'auto',
  summary,
  env = process.env,
  fetchImpl = fetch,
  sendTelegram = sendTelegramMessage,
  sendEmail = sendWeeklyEmail,
} = {}) => {
  if (!summary) throw new Error('A weekly summary is required.');
  const normalizedMode = String(mode || 'auto').toLowerCase();
  const text = renderWeeklyText(summary);
  const html = renderWeeklyHtml(summary);
  const subject = `AlienFlowSpace weekly analytics · ${summary.since} → ${summary.until}`;

  const sendViaTelegram = async () => {
    const token = String(env.TELEGRAM_BOT_TOKEN || '').trim();
    const chatId = String(env.TELEGRAM_CHAT_ID || '').trim();
    if (!token || !chatId) {
      throw new Error('Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to send the weekly summary by Telegram.');
    }
    await sendTelegram({ token, chatId, text, fetchImpl });
    return { channel: 'telegram' };
  };

  const sendViaEmail = async () => {
    const apiKey = String(env.BREVO_API_KEY || '').trim();
    if (!apiKey) throw new Error('Set BREVO_API_KEY to send the weekly summary by email.');
    await sendEmail({
      apiKey,
      to: String(env.WEEKLY_REPORT_EMAIL_TO || env.CONTACT_TO_EMAIL || 'contact@alienflow.space').trim(),
      fromEmail: String(env.BREVO_FROM_EMAIL || 'contact@alienflow.space').trim(),
      fromName: String(env.BREVO_FROM_NAME || 'AlienFlowSpace Analytics').trim(),
      apiBase: String(env.BREVO_API_BASE || 'https://api.brevo.com/v3').trim(),
      subject,
      text,
      html,
      fetchImpl,
    });
    return { channel: 'email' };
  };

  if (normalizedMode === 'none') return { channel: 'none' };
  if (normalizedMode === 'telegram') return sendViaTelegram();
  if (normalizedMode === 'email') return sendViaEmail();
  if (normalizedMode === 'auto') {
    const telegramReady = Boolean(
      String(env.TELEGRAM_BOT_TOKEN || '').trim() && String(env.TELEGRAM_CHAT_ID || '').trim(),
    );
    if (telegramReady) return sendViaTelegram();
    if (String(env.BREVO_API_KEY || '').trim()) return sendViaEmail();
    throw new Error(
      'No delivery channel configured. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, or BREVO_API_KEY (with WEEKLY_REPORT_EMAIL_TO and BREVO_FROM_EMAIL).',
    );
  }
  throw new Error(`Unknown --send mode: ${mode}. Use auto, telegram, email or none.`);
};

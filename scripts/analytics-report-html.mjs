/**
 * Self-contained HTML renderer for scripts/analytics-report.mjs.
 *
 * No external scripts, fonts, images or network requests: the page works
 * offline and can be opened directly in a browser. All values from the
 * Analytics API are escaped before they reach the markup.
 */

export const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const number = (value) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatNumber = (value) => number(value).toLocaleString('en-US');

const formatPercent = (part, total) => (number(total) > 0 ? `${((number(part) / number(total)) * 100).toFixed(1)}%` : '0.0%');

const shareBar = (part, total) => {
  const width = number(total) > 0 ? Math.min(100, Math.max(2, Math.round((number(part) / number(total)) * 100))) : 0;
  return `<span class="share" aria-hidden="true"><span style="width:${width}%"></span></span>`;
};

/**
 * @param {{
 *   summary?: Array<{ club: string, partner: string, affiliate: number, outbound: number, total: number }>,
 *   sponsorSummary?: Array<{ sponsor: string, slot: string, network: string, impressions: number, clicks: number, ctr?: string }>,
 *   sponsorByClub?: Array<{ club: string, impressions: number, clicks: number, ctr?: string }>,
 *   since?: string,
 *   until?: string,
 *   generatedAt?: string,
 *   filters?: { source?: string, club?: string, partner?: string, sponsor?: string, slot?: string, network?: string },
 *   clickEvents?: string[],
 *   sponsorEvents?: string[],
 *   newsletterSummary?: { submit?: number, success?: number, fallback?: number, error?: number, conversionRate?: string } | null,
 *   newsletterEvents?: string[],
 * }} data
 */
export const renderAnalyticsReport = ({
  summary = [],
  sponsorSummary = [],
  sponsorByClub = [],
  since = '',
  until = '',
  generatedAt = new Date().toISOString(),
  filters = {},
  clickEvents = [],
  sponsorEvents = [],
  newsletterSummary = null,
  newsletterEvents = [],
} = {}) => {
  const rows = summary
    .map((row) => {
      const affiliate = number(row.affiliate);
      const outbound = number(row.outbound);
      const total = number(row.total) || affiliate + outbound;
      return {
        club: String(row.club || '—'),
        partner: String(row.partner || '—'),
        affiliate,
        outbound,
        total,
      };
    })
    .filter((row) => row.total > 0);

  const clubMap = new Map();
  for (const row of rows) {
    const current = clubMap.get(row.club) ?? {
      club: row.club,
      partners: [],
      affiliate: 0,
      outbound: 0,
      total: 0,
    };
    current.partners.push(row);
    current.affiliate += row.affiliate;
    current.outbound += row.outbound;
    current.total += row.total;
    clubMap.set(row.club, current);
  }

  const clubs = [...clubMap.values()]
    .map((group) => ({
      ...group,
      partners: group.partners.sort(
        (a, b) => b.total - a.total || a.partner.localeCompare(b.partner),
      ),
    }))
    .sort((a, b) => b.total - a.total || a.club.localeCompare(b.club));

  const totalClicks = rows.reduce((sum, row) => sum + row.total, 0);
  const affiliateClicks = rows.reduce((sum, row) => sum + row.affiliate, 0);
  const outboundClicks = rows.reduce((sum, row) => sum + row.outbound, 0);
  const partnerCount = new Set(rows.map((row) => row.partner).filter((name) => name !== '—')).size;
  const topClubTotal = clubs[0]?.total ?? 0;

  const filterChips = [];
  if (clickEvents.length) filterChips.push(`Click events: ${clickEvents.join(', ')}`);
  if (sponsorEvents.length) filterChips.push(`Sponsor events: ${sponsorEvents.join(', ')}`);
  if (newsletterEvents.length) filterChips.push(`Newsletter events: ${newsletterEvents.join(', ')}`);
  if (filters.source && filters.source !== 'all') filterChips.push(`Source: ${filters.source}`);
  if (filters.club) filterChips.push(`Club: ${filters.club}`);
  if (filters.partner) filterChips.push(`Partner: ${filters.partner}`);
  if (filters.sponsor) filterChips.push(`Sponsor: ${filters.sponsor}`);
  if (filters.slot) filterChips.push(`Slot: ${filters.slot}`);
  if (filters.network) filterChips.push(`Network: ${filters.network}`);
  filterChips.push(`Range: ${since} → ${until}`);

  const kpis = `<div class="kpis" aria-label="Click totals">
    <div class="kpi kpi-main"><span>Total clicks</span><strong>${formatNumber(totalClicks)}</strong></div>
    <div class="kpi"><span>Affiliate clicks</span><strong>${formatNumber(affiliateClicks)}</strong><small>${formatPercent(affiliateClicks, totalClicks)} of total</small></div>
    <div class="kpi"><span>Outbound clicks</span><strong>${formatNumber(outboundClicks)}</strong><small>${formatPercent(outboundClicks, totalClicks)} of total</small></div>
    <div class="kpi"><span>Clubs with clicks</span><strong>${formatNumber(clubs.length)}</strong></div>
    <div class="kpi"><span>Partners with clicks</span><strong>${formatNumber(partnerCount)}</strong></div>
  </div>`;

  const clubOverview = `<div class="scroll">
    <table class="overview">
      <thead>
        <tr>
          <th scope="col">Club</th>
          <th scope="col" class="num">Partners</th>
          <th scope="col" class="num">Affiliate</th>
          <th scope="col" class="num">Outbound</th>
          <th scope="col" class="num">Total</th>
          <th scope="col">Share</th>
        </tr>
      </thead>
      <tbody>
        ${clubs
          .map(
            (group, index) => `<tr>
          <td><a class="club-link" href="#club-${index + 1}">${escapeHtml(group.club)}</a></td>
          <td class="num">${formatNumber(group.partners.length)}</td>
          <td class="num">${formatNumber(group.affiliate)}</td>
          <td class="num">${formatNumber(group.outbound)}</td>
          <td class="num total">${formatNumber(group.total)}</td>
          <td><div class="share-cell">${shareBar(group.total, topClubTotal)}<span class="pct">${formatPercent(group.total, totalClicks)}</span></div></td>
        </tr>`,
          )
          .join('\n')}
      </tbody>
    </table>
  </div>`;

  const clubCards = `<div class="club-grid">
    ${clubs
      .map(
        (group, index) => `<article class="club-card" id="club-${index + 1}">
      <header class="club-head">
        <div>
          <span class="eyebrow">Club ${String(index + 1).padStart(2, '0')}</span>
          <h3>${escapeHtml(group.club)}</h3>
        </div>
        <div class="club-total">
          <strong>${formatNumber(group.total)}</strong>
          <span>clicks</span>
        </div>
      </header>
      <div class="split">
        <span><i class="dot dot-aff"></i>${formatNumber(group.affiliate)} affiliate</span>
        <span><i class="dot dot-out"></i>${formatNumber(group.outbound)} outbound</span>
        <span>${formatPercent(group.total, totalClicks)} of all clicks</span>
      </div>
      <div class="scroll">
        <table class="partners">
          <thead>
            <tr>
              <th scope="col">Partner</th>
              <th scope="col" class="num">Affiliate</th>
              <th scope="col" class="num">Outbound</th>
              <th scope="col" class="num">Total</th>
              <th scope="col">Share of club</th>
            </tr>
          </thead>
          <tbody>
            ${group.partners
              .map(
                (row) => `<tr>
              <td>${escapeHtml(row.partner)}</td>
              <td class="num">${formatNumber(row.affiliate)}</td>
              <td class="num">${formatNumber(row.outbound)}</td>
              <td class="num total">${formatNumber(row.total)}</td>
              <td><div class="share-cell">${shareBar(row.total, group.total)}<span class="pct">${formatPercent(row.total, group.total)}</span></div></td>
            </tr>`,
              )
              .join('\n')}
          </tbody>
        </table>
      </div>
    </article>`,
      )
      .join('\n')}
  </div>`;

  const clickSection = clickEvents.length
    ? `<section aria-labelledby="clicks-title">
    <div class="section-head">
      <div>
        <span class="eyebrow">Clicks</span>
        <h2 id="clicks-title">Clicks by club and partner</h2>
      </div>
      <p>Each partner row shows affiliate and outbound clicks. Club totals add every partner in that club.</p>
    </div>
    ${
      rows.length
        ? `${kpis}
    <h3 class="subhead">By club</h3>
    ${clubOverview}
    <h3 class="subhead">By club and partner</h3>
    ${clubCards}`
        : '<p class="empty">No click events for these filters.</p>'
    }
  </section>`
    : '';

  const sponsorRows = sponsorSummary
    .map((row) => {
      const impressions = number(row.impressions);
      const clicks = number(row.clicks);
      return {
        sponsor: String(row.sponsor || '—'),
        slot: String(row.slot || '—'),
        network: String(row.network || '—'),
        impressions,
        clicks,
        ctr: row.ctr || formatPercent(clicks, impressions),
      };
    })
    .filter((row) => row.impressions > 0 || row.clicks > 0);
  const sponsorImpressions = sponsorRows.reduce((sum, row) => sum + row.impressions, 0);
  const sponsorClicks = sponsorRows.reduce((sum, row) => sum + row.clicks, 0);
  const sponsorClubRows = sponsorByClub
    .map((row) => {
      const impressions = number(row.impressions);
      const clicks = number(row.clicks);
      return {
        club: String(row.club || '—'),
        impressions,
        clicks,
        ctr: row.ctr || formatPercent(clicks, impressions),
      };
    })
    .filter((row) => row.impressions > 0 || row.clicks > 0);

  const sponsorSection = sponsorEvents.length
    ? `<section aria-labelledby="sponsor-title">
    <div class="section-head">
      <div>
        <span class="eyebrow">Sponsor card</span>
        <h2 id="sponsor-title">Impressions and clicks</h2>
      </div>
      <p>Card views and clicks grouped by sponsor, slot and network, with CTR.</p>
    </div>
    ${
      sponsorRows.length
        ? `<div class="scroll">
      <table class="overview">
        <thead>
          <tr>
            <th scope="col">Sponsor</th>
            <th scope="col">Slot</th>
            <th scope="col">Network</th>
            <th scope="col" class="num">Impressions</th>
            <th scope="col" class="num">Clicks</th>
            <th scope="col" class="num">CTR</th>
          </tr>
        </thead>
        <tbody>
          ${sponsorRows
            .map(
              (row) => `<tr>
            <td>${escapeHtml(row.sponsor)}</td>
            <td><code>${escapeHtml(row.slot)}</code></td>
            <td>${escapeHtml(row.network)}</td>
            <td class="num">${formatNumber(row.impressions)}</td>
            <td class="num total">${formatNumber(row.clicks)}</td>
            <td class="num">${escapeHtml(row.ctr)}</td>
          </tr>`,
            )
            .join('\n')}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colspan="3">Total</th>
            <td class="num">${formatNumber(sponsorImpressions)}</td>
            <td class="num total">${formatNumber(sponsorClicks)}</td>
            <td class="num">${formatPercent(sponsorClicks, sponsorImpressions)}</td>
          </tr>
        </tfoot>
      </table>
    </div>${
      sponsorClubRows.length
        ? `
    <h3 class="subhead">Sponsor clicks by club</h3>
    <div class="scroll">
      <table class="overview">
        <thead>
          <tr>
            <th scope="col">Club</th>
            <th scope="col" class="num">Impressions</th>
            <th scope="col" class="num">Clicks</th>
            <th scope="col" class="num">CTR</th>
          </tr>
        </thead>
        <tbody>
          ${sponsorClubRows
            .map(
              (row) => `<tr>
            <td>${escapeHtml(row.club)}</td>
            <td class="num">${formatNumber(row.impressions)}</td>
            <td class="num total">${formatNumber(row.clicks)}</td>
            <td class="num">${escapeHtml(row.ctr)}</td>
          </tr>`,
            )
            .join('\n')}
        </tbody>
      </table>
    </div>`
        : ''
    }`
        : '<p class="empty">No sponsor card events for these filters.</p>'
    }
  </section>`
    : '';

  const newsletter = newsletterSummary ?? {};
  const newsletterTotals = {
    submit: number(newsletter.submit),
    success: number(newsletter.success),
    fallback: number(newsletter.fallback),
    error: number(newsletter.error),
    conversionRate: newsletter.conversionRate || formatPercent(newsletter.success, newsletter.submit),
  };
  const hasNewsletterActivity =
    newsletterTotals.submit || newsletterTotals.success || newsletterTotals.fallback || newsletterTotals.error;
  const newsletterSection = newsletterEvents.length
    ? `<section aria-labelledby="newsletter-title">
    <div class="section-head">
      <div>
        <span class="eyebrow">Newsletter</span>
        <h2 id="newsletter-title">Subscription events</h2>
      </div>
      <p>Form submits, successful subscriptions, fallback mailto opens and errors from Vercel Web Analytics.</p>
    </div>
    ${
      hasNewsletterActivity
        ? `<div class="kpis" aria-label="Newsletter totals">
      <div class="kpi kpi-main"><span>Form submits</span><strong>${formatNumber(newsletterTotals.submit)}</strong></div>
      <div class="kpi"><span>Successful subscriptions</span><strong>${formatNumber(newsletterTotals.success)}</strong></div>
      <div class="kpi"><span>Fallback (mailto)</span><strong>${formatNumber(newsletterTotals.fallback)}</strong></div>
      <div class="kpi"><span>Errors</span><strong>${formatNumber(newsletterTotals.error)}</strong></div>
      <div class="kpi"><span>Conversion rate</span><strong>${escapeHtml(newsletterTotals.conversionRate)}</strong></div>
    </div>`
        : '<p class="empty">No newsletter events for this period.</p>'
    }
  </section>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>AlienFlowSpace — Clicks by club and partner</title>
  <style>
    :root{color-scheme:dark;--bg:#050510;--panel:#0c0c1b;--panel-2:#111126;--line:#26263f;--line-soft:#1b1b30;--text:#e7e8f0;--muted:#9a9bb5;--gold:#f0d882;--green:#8ef0b0;--blue:#8cc8ff}
    *{box-sizing:border-box}
    html{background:var(--bg)}
    body{margin:0;background:radial-gradient(ellipse at top right,#16203a 0,transparent 45%),var(--bg);color:var(--text);font:14px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
    .page{width:min(1120px,100%);margin:0 auto;padding:36px 20px 56px}
    .brand{display:inline-flex;align-items:center;gap:10px;font-size:11px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
    .brand .mark{width:9px;height:9px;border-radius:50%;background:var(--green);box-shadow:0 0 14px var(--green)}
    .kicker{margin:26px 0 6px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
    h1{margin:0;font-size:clamp(28px,4vw,44px);line-height:1.1;letter-spacing:-.02em;color:var(--gold)}
    .lead{max-width:760px;margin:12px 0 0;color:#c3c4d6}
    .meta{margin:14px 0 0;font-size:12px;color:var(--muted)}
    .chips{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding:0;list-style:none}
    .chips li{border:1px solid var(--line);background:rgba(17,17,38,.72);padding:4px 9px;border-radius:999px;font-size:11px;color:#d5d6e6}
    section{margin-top:34px}
    .section-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 28px;margin-bottom:16px}
    .section-head p{max-width:480px;margin:0;color:var(--muted);font-size:12px}
    .eyebrow{display:block;margin-bottom:4px;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--green)}
    h2{font-size:22px;line-height:1.2;margin:0;color:var(--gold)}
    .subhead{margin:26px 0 10px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
    .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
    .kpi{border:1px solid var(--line);background:linear-gradient(160deg,rgba(17,17,38,.95),rgba(8,8,20,.85));padding:14px 16px;border-radius:4px}
    .kpi-main{border-color:rgba(240,216,130,.5)}
    .kpi span{display:block;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
    .kpi strong{display:block;margin-top:5px;font-size:24px;line-height:1.1;color:var(--gold);font-variant-numeric:tabular-nums}
    .kpi small{display:block;margin-top:4px;font-size:11px;color:var(--muted)}
    .scroll{width:100%;overflow-x:auto;border:1px solid var(--line);border-radius:4px;background:rgba(12,12,27,.82)}
    table{border-collapse:collapse;width:100%;min-width:620px;font-size:13px}
    th,td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--line-soft);vertical-align:middle}
    th{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:600;background:rgba(17,17,38,.6)}
    tbody tr:last-child td,tbody tr:last-child th{border-bottom:0}
    tbody tr:hover td{background:rgba(142,240,176,.035)}
    .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
    .total{color:var(--text);font-weight:700}
    .club-link{color:var(--gold);text-decoration:none;border-bottom:1px solid rgba(240,216,130,.28)}
    .club-link:hover{color:var(--green);border-color:var(--green)}
    .share-cell{display:flex;align-items:center;gap:9px;min-width:140px}
    .share{display:block;flex:1;height:6px;min-width:70px;background:rgba(255,255,255,.07);border-radius:999px;overflow:hidden}
    .share span{display:block;height:100%;background:linear-gradient(90deg,var(--green),var(--gold));border-radius:999px}
    .pct{width:44px;text-align:right;font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}
    .club-grid{display:grid;grid-template-columns:1fr;gap:14px}
    .club-card{border:1px solid var(--line);background:rgba(12,12,27,.78);border-radius:4px;padding:16px;scroll-margin-top:18px}
    .club-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:10px}
    .club-head h3{margin:0;font-size:18px;color:var(--gold);line-height:1.25}
    .club-total{text-align:right;white-space:nowrap}
    .club-total strong{display:block;font-size:24px;line-height:1;color:var(--text);font-variant-numeric:tabular-nums}
    .club-total span{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
    .split{display:flex;flex-wrap:wrap;gap:8px 16px;margin:0 0 12px;font-size:11px;color:var(--muted)}
    .split span{display:inline-flex;align-items:center;gap:6px}
    .dot{display:inline-block;width:6px;height:6px;border-radius:50%}
    .dot-aff{background:var(--gold)}
    .dot-out{background:var(--blue)}
    .club-card .scroll{border-color:var(--line-soft);background:rgba(5,5,16,.4)}
    .club-card table{min-width:560px}
    code{font:12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d7d8ea;background:rgba(255,255,255,.05);padding:1px 5px;border-radius:3px}
    tfoot th,tfoot td{border-top:1px solid var(--line);border-bottom:0;color:var(--text);font-weight:700;background:rgba(17,17,38,.55)}
    .empty{margin:0;border:1px dashed var(--line);border-radius:4px;padding:18px;color:var(--muted);background:rgba(12,12,27,.55)}
    footer{margin-top:36px;padding-top:16px;border-top:1px solid var(--line-soft);font-size:11px;color:var(--muted)}
    @media (min-width:860px){.club-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media print{
      :root{color-scheme:light}
      html,body{background:#fff;color:#111}
      body{font-size:11px}
      .page{padding:0;width:100%}
      h1,h2,h3,.kpi strong,.brand{color:#111}
      .lead,.meta,.chips li,.section-head p,.eyebrow,.subhead,.club-total span,.split,.empty,footer,th,.pct{color:#444}
      .kpi,.club-card,.scroll{background:#fff;border-color:#bbb}
      th{background:#f2f2f2}
      .share{background:#ddd}
      .share span{background:#555}
      a{color:#111;text-decoration:none}
      section{break-inside:avoid}
      .club-card{break-inside:avoid}
      .scroll{overflow:visible}
      table{min-width:0}
    }
  </style>
</head>
<body>
  <div class="page">
    <header>
      <div class="brand"><span class="mark" aria-hidden="true"></span>AlienFlowSpace</div>
      <p class="kicker">Internal analytics report</p>
      <h1>Clicks by club and partner</h1>
      <p class="lead">Clicks recorded in Vercel Web Analytics for the selected period, grouped by club and partner. Sponsor card impressions and clicks appear in their own section. The page uses only the Vercel Analytics API.</p>
      <p class="meta">Period: ${escapeHtml(since)} → ${escapeHtml(until)} · Generated: ${escapeHtml(generatedAt)}</p>
      <ul class="chips">
        ${filterChips.map((chip) => `<li>${escapeHtml(chip)}</li>`).join('\n        ')}
      </ul>
    </header>
    ${clickSection}
    ${sponsorSection}
    ${newsletterSection}
    <footer>
      Generated by <code>scripts/analytics-report.mjs</code> from Vercel Web Analytics. No other service is used. Club labels are normalized so the same club groups across Academy, Clubs and CoNetWorKing.
    </footer>
  </div>
</body>
</html>
`;
};

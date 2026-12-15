from pathlib import Path


def patch(path, pairs):
    p = Path(path)
    t = p.read_text(encoding='utf-8')
    for old, new in pairs:
        assert t.count(old) == 1, f'{path}: anchor not found once: {old[:50]!r}'
        t = t.replace(old, new)
    p.write_text(t, encoding='utf-8')


patch('src/lib/affiliate.ts', [
    ("""  'elevenlabs.io',
""", """  'elevenlabs.io',
  'bingx.com',
  'bybit.com',
  'coinbase.com',
  'nexo.com',
  'pionex.com',
  'tangem.com',
  'newshare.bwb.global',
  'okx.com',
  'zbd.link',
  'minepi.com',
  'materialbitcoin.com',
"""),
    ("""export const isAffiliateUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.replace(/^www\\./, '');
    return AFFILIATE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
};
""", """const AFFILIATE_PATH_PATTERNS = [
  // Crypto.com referral links live under `/app/`; `/onchain` is a normal product page.
  /^crypto\\.com\\/app\\//,
];

export const isAffiliateUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\\./, '');
    if (AFFILIATE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))) {
      return true;
    }
    const path = `${hostname}${parsed.pathname}`;
    return AFFILIATE_PATH_PATTERNS.some((pattern) => pattern.test(path));
  } catch {
    return false;
  }
};

const amazonTag = (import.meta.env.VITE_AMAZON_TAG as string | undefined)?.trim() || '';

/** Adds the Amazon associate tag to Amazon links; leaves every other URL untouched. */
export const withAffiliate = (url?: string): string | undefined => {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (/^amazon\\./.test(parsed.hostname.replace(/^www\\./, '')) && amazonTag) {
      if (!parsed.searchParams.get('tag')) {
        parsed.searchParams.set('tag', amazonTag);
        return parsed.toString();
      }
    }
    return url;
  } catch {
    return url;
  }
};
"""),
])

patch('src/data/merch.ts', [
    ("""const amazonTag = (import.meta.env.VITE_AMAZON_TAG as string | undefined)?.trim() || '';

/** Añade la etiqueta de Amazon si el enlace es de Amazon y no la trae ya. */
export const withAffiliate = (url?: string): string | undefined => {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (/^amazon\\./.test(parsed.hostname.replace(/^www\\./, '')) && amazonTag) {
      if (!parsed.searchParams.get('tag')) parsed.searchParams.set('tag', amazonTag);
    }
    return parsed.toString();
  } catch {
    return url;
  }
};
""", """export { withAffiliate } from '@/lib/affiliate';
"""),
])

patch('src/components/PartnerWall.tsx', [
    ("import { isAffiliateUrl, hostLabel } from '@/lib/affiliate';",
     "import { isAffiliateUrl, hostLabel, withAffiliate } from '@/lib/affiliate';"),
    ("""                {category.partners.map((partner) => (
                  <li key={`${category.label}-${partner.name}`}>
                    <a
                      href={partner.url}
                      target="_blank"
                      rel={isAffiliateUrl(partner.url) ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                      onClick={() =>
                        trackEvent(isAffiliateUrl(partner.url) ? 'affiliate_click' : 'outbound_click', {
                          partner: partner.name,
                          host: hostLabel(partner.url),
                          page,
                        })
                      }
""", """                {category.partners.map((partner) => {
                  const href = withAffiliate(partner.url);
                  const affiliate = isAffiliateUrl(href);
                  return (
                  <li key={`${category.label}-${partner.name}`}>
                    <a
                      href={href}
                      target="_blank"
                      rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                      onClick={() =>
                        trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
                          partner: partner.name,
                          host: hostLabel(href),
                          page,
                        })
                      }
"""),
    ("""                    </a>
                  </li>
                ))}
              </ul>
""", """                    </a>
                  </li>
                  );
                })}
              </ul>
"""),
])

patch('src/components/FeaturedClubCard.tsx', [
    ("import { isAffiliateUrl, hostLabel } from '@/lib/affiliate';",
     "import { isAffiliateUrl, hostLabel, withAffiliate } from '@/lib/affiliate';"),
    ("""                {[...section.platforms].sort((a, b) => a.name.localeCompare(b.name)).map((platform, pIndex) => (
                  <a
                    key={pIndex}
                    href={platform.url || undefined}
                    target={platform.url ? '_blank' : undefined}
                    rel={platform.url ? (isAffiliateUrl(platform.url) ? 'noopener noreferrer sponsored' : 'noopener noreferrer') : undefined}
                    onClick={
                      platform.url
                        ? () =>
                            trackEvent(
                              isAffiliateUrl(platform.url) ? 'affiliate_click' : 'outbound_click',
                              { partner: platform.name, host: hostLabel(platform.url), page: 'clubs' },
                            )
                        : undefined
                    }
""", """                {[...section.platforms].sort((a, b) => a.name.localeCompare(b.name)).map((platform, pIndex) => {
                  const href = withAffiliate(platform.url);
                  const affiliate = isAffiliateUrl(href);
                  return (
                  <a
                    key={pIndex}
                    href={href || undefined}
                    target={href ? '_blank' : undefined}
                    rel={href ? (affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer') : undefined}
                    onClick={
                      href
                        ? () =>
                            trackEvent(
                              affiliate ? 'affiliate_click' : 'outbound_click',
                              { partner: platform.name, host: hostLabel(href), page: 'clubs' },
                            )
                        : undefined
                    }
"""),
    ("""                    </p>
                  </a>
                ))}
              </div>
""", """                    </p>
                  </a>
                  );
                })}
              </div>
"""),
])

patch('src/pages/CoNetWorKing.tsx', [
    ("import { clubAnchorId, scrollToClubTitle } from '@/lib/clubAnchor';",
     "import { clubAnchorId, scrollToClubTitle } from '@/lib/clubAnchor';\nimport { isAffiliateUrl, withAffiliate } from '@/lib/affiliate';"),
    ("""                    <a href={partner.url} target="_blank" rel="noopener noreferrer">""",
     """                    <a href={withAffiliate(partner.url)} target="_blank" rel={isAffiliateUrl(withAffiliate(partner.url)) ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}>"""),
    ("""                  <a href={partner.url} target="_blank" rel="noopener noreferrer" className="text-alien-gold font-nasalization text-sm">{partner.name}</a>""",
     """                  <a href={withAffiliate(partner.url)} target="_blank" rel={isAffiliateUrl(withAffiliate(partner.url)) ? 'noopener noreferrer sponsored' : 'noopener noreferrer'} className="text-alien-gold font-nasalization text-sm">{partner.name}</a>"""),
])

patch('src/components/EcoProductCarousel.tsx', [
    ("""  formatPrice,
  isPurchasable,
  withAffiliate,
  hasShopLinks,
""", """  formatPrice,
  isPurchasable,
  hasShopLinks,
"""),
    ("import { isAffiliateUrl } from '@/lib/affiliate';",
     "import { isAffiliateUrl, withAffiliate } from '@/lib/affiliate';"),
])

print('patched')

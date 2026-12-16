/**
 * Affiliate links have to be disclosed as such (`rel="sponsored"`), which is both a
 * search-engine requirement and a legal one in the EU, and their clicks have to be
 * counted or the revenue they produce cannot be seen. The pages that publish them
 * keep their link lists in different shapes, so the rule lives here, keyed by host,
 * instead of being repeated — and getting out of sync — in each of them.
 *
 * The EcoFlow shop runs on Printify, Printful, Etsy, Amazon and Temu links, so those
 * hosts are listed too: publishing them without `sponsored` is the same problem as
 * an undisclosed paid post.
 */
const AFFILIATE_HOSTS = [
  // Crypto / tooling partner programmes already in use.
  'aads.com',
  'partner.bitget.com',
  'bitget.com',
  'lovable.dev',
  'freebuff.com',
  'elevenlabs.io',
  'bolt.cello.so',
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
  // Shop and marketplace programmes.
  'amzn.to',
  'amazon.com',
  'amazon.es',
  'amazon.co.uk',
  'amazon.de',
  'amazon.fr',
  'amazon.it',
  'amazon.nl',
  'amazon.se',
  'amazon.com.mx',
  'temu.com',
  'printify.com',
  'printful.com',
  'etsy.com',
  'redbubble.com',
  'aliexpress.com',
  'ebay.com',
  'ebay.es',
];

const AFFILIATE_PATH_PATTERNS = [
  // Crypto.com referral links live under `/app/`; `/onchain` is a normal product page.
  /^crypto\.com\/app\//,
];

export const isAffiliateUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./, '');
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
    if (/^amazon\./.test(parsed.hostname.replace(/^www\./, '')) && amazonTag) {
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

/** The value handed to analytics: the bare host, never the full URL with its parameters. */
export const hostLabel = (url?: string): string => {
  if (!url) return 'unknown';
  try {
    return new URL(url).hostname;
  } catch {
    return 'unknown';
  }
};

/**
 * Affiliate links have to be disclosed as such (`rel="sponsored"`), which is both a
 * search-engine requirement and a legal one in the EU, and their clicks have to be
 * counted or the revenue they produce cannot be seen. The pages that publish them
 * keep their link lists in different shapes, so the rule lives here, keyed by host,
 * instead of being repeated — and getting out of sync — in each of them.
 *
 * The EcoFlow shop runs on Printify, Printful, Etsy, Amazon and Temu links, so those
 * hosts are listed too: publishing them without `sponsored` is the same problem as
 * an undisclosed paid post. Real product URLs can be added as they become available;
 * the marketplace rules below already cover them.
 */
const AFFILIATE_HOSTS = [
  // Crypto / tooling partner programmes already in use.
  'aads.com',
  'partner.bitget.com',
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
  'okx.com',
  'zbd.link',
  'minepi.com',
  'materialbitcoin.com',
  // Shop and marketplace programmes.
  'temu.com',
  'printify.com',
  'printful.com',
  'etsy.com',
  'redbubble.com',
  'aliexpress.com',
  'ebay.com',
  'ebay.es',
];

// Amazon storefronts are matched exactly, never by suffix: aws.amazon.com is an
// AWS product page, not an Amazon Associates link. Only these shopper hosts (and
// amzn.to short links) earn a commission. Add new marketplaces here as needed.
const AMAZON_AFFILIATE_HOSTS = new Set([
  'amazon.com',
  'amazon.es',
  'amazon.co.uk',
  'amazon.de',
  'amazon.fr',
  'amazon.it',
  'amazon.nl',
  'amazon.se',
  'amazon.com.mx',
]);
const AMAZON_SHORT_HOSTS = new Set(['amzn.to']);

// Non-affiliate products that share a company domain with an affiliate host.
const NON_AFFILIATE_HOSTS = new Set(['aws.amazon.com', 'web3.bitget.com']);

const AFFILIATE_PATH_PATTERNS = [
  // Crypto.com referral links live under `/app/`; `/onchain` is a normal product page.
  /^crypto\.com\/app\//,
];

export const isAffiliateUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./, '');
    if (NON_AFFILIATE_HOSTS.has(hostname)) return false;
    if (AMAZON_AFFILIATE_HOSTS.has(hostname) || AMAZON_SHORT_HOSTS.has(hostname)) return true;
    if (AFFILIATE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))) {
      return true;
    }
    const path = `${hostname}${parsed.pathname}`;
    return AFFILIATE_PATH_PATTERNS.some((pattern) => pattern.test(path));
  } catch {
    return false;
  }
};

const amazonTag = (): string => {
  const env = (import.meta as ImportMeta & { env?: { VITE_AMAZON_TAG?: string } }).env;
  return env?.VITE_AMAZON_TAG?.trim() || '';
};

/** Adds the Amazon associate tag to Amazon storefront links; leaves every other URL untouched. */
export const withAffiliate = (url?: string): string | undefined => {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./, '');
    const tag = amazonTag();
    if (AMAZON_AFFILIATE_HOSTS.has(hostname) && tag) {
      if (!parsed.searchParams.get('tag')) {
        parsed.searchParams.set('tag', tag);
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

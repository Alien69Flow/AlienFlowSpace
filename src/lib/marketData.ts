/**
 * Live market data for the CoNetWorKing dashboard.
 *
 * CoinGecko is the primary provider. CoinLore is the secondary provider, used
 * when CoinGecko is rate-limited (429) or unavailable. The browser asks our own
 * `/api/market` endpoint, so CoinGecko's 429 responses stay on the server and
 * never appear as errors in the browser console. The endpoint caches the
 * snapshot and each provider result, retries transient failures and keeps the
 * last good data when a source is down.
 *
 * Direct provider functions are still exported for the server endpoint and the
 * local dev middleware. All sources are public, key-free and CORS-enabled.
 */

import { hasThirdPartyConsent } from './consent';

export interface CryptoAsset {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number | null;
  total_volume: number;
  high_24h: number | null;
  low_24h: number | null;
  price_change_percentage_24h: number | null;
  price_change_percentage_7d: number | null;
  circulating_supply: number | null;
  ath: number | null;
  ath_change_percentage: number | null;
  sparkline: number[];
}

export interface GlobalMarket {
  totalMarketCap: number;
  totalVolume: number;
  marketCapChange24h: number;
  btcDominance: number;
  ethDominance: number;
  activeCryptocurrencies: number;
  markets: number;
}

export interface FearGreed {
  value: number;
  classification: string;
  timestamp: number;
}

export interface MetalPrice {
  symbol: 'XAU' | 'XAG';
  name: string;
  price: number;
  updatedAt: string;
}

export interface CurrencyRate {
  pair: string;
  rate: number;
  updatedAt: number | null;
}

export interface MarketSnapshot {
  assets: CryptoAsset[];
  global: GlobalMarket | null;
  fearGreed: FearGreed | null;
  metals: MetalPrice[];
  currencies: CurrencyRate[];
  errors: string[];
  fetchedAt: number;
}

const TIMEOUT_MS = 12000;
const RETRY_DELAY_MS = 350;
const COINGECKO_COOLDOWN_MS = 10 * 60 * 1000;
const CACHE_KEY = 'af-market-snapshot-v1';

const MARKETS_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=true&price_change_percentage=24h,7d';
const GLOBAL_URL = 'https://api.coingecko.com/api/v3/global';
const COINLORE_TICKERS_URL = 'https://api.coinlore.net/api/tickers/?start=0&limit=20';
const COINLORE_GLOBAL_URL = 'https://api.coinlore.net/api/global/';
const FEAR_GREED_URL = 'https://api.alternative.me/fng/?limit=1';
const RATES_URL = 'https://open.er-api.com/v6/latest/USD';

class ProviderHttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.name = 'ProviderHttpError';
    this.status = status;
  }
}

const getEnv = (name: string): string | undefined => {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name]?.trim() || undefined;
};

const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = globalThis.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      globalThis.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });

async function fetchJsonOnce<T>(
  url: string,
  signal?: AbortSignal,
  headers: Record<string, string> = {},
): Promise<T> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', ...headers },
    });
    if (!response.ok) throw new ProviderHttpError(response.status);
    return (await response.json()) as T;
  } finally {
    globalThis.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

async function fetchJson<T>(
  url: string,
  signal?: AbortSignal,
  options: { headers?: Record<string, string>; retries?: number } = {},
): Promise<T> {
  const retries = options.retries ?? 1;
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fetchJsonOnce<T>(url, signal, options.headers);
    } catch (error) {
      lastError = error;
      const abort = error instanceof Error && error.name === 'AbortError';
      const rateLimited = error instanceof ProviderHttpError && error.status === 429;
      if (signal?.aborted || abort || rateLimited || attempt === retries) throw error;
      await sleep(RETRY_DELAY_MS * (attempt + 1), signal);
    }
  }
  throw lastError;
}

interface RawAsset {
  id?: string;
  symbol?: string;
  name?: string;
  image?: string;
  current_price?: number | null;
  market_cap?: number | null;
  market_cap_rank?: number | null;
  total_volume?: number | null;
  high_24h?: number | null;
  low_24h?: number | null;
  price_change_percentage_24h?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  circulating_supply?: number | null;
  ath?: number | null;
  ath_change_percentage?: number | null;
  sparkline_in_7d?: { price?: number[] };
}

let coinGeckoCooldownUntil = 0;

const coingeckoHeaders = (): Record<string, string> => {
  const apiKey = getEnv('COINGECKO_API_KEY');
  return apiKey ? { 'x-cg-demo-api-key': apiKey } : {};
};

const markCoinGeckoFailure = (error: unknown): void => {
  if (error instanceof ProviderHttpError && error.status === 429) {
    coinGeckoCooldownUntil = Date.now() + COINGECKO_COOLDOWN_MS;
  }
};

async function fetchCoinGeckoAssetsLive(signal?: AbortSignal): Promise<CryptoAsset[]> {
  const raw = await fetchJson<RawAsset[]>(MARKETS_URL, signal, { headers: coingeckoHeaders() });
  if (!Array.isArray(raw)) throw new Error('Invalid markets response');

  return raw
    .filter((item) => item && typeof item.id === 'string' && typeof item.current_price === 'number')
    .map((item) => ({
      id: item.id as string,
      symbol: item.symbol ?? '',
      name: item.name ?? item.id ?? '',
      image: item.image ?? '',
      current_price: item.current_price as number,
      market_cap: item.market_cap ?? 0,
      market_cap_rank: item.market_cap_rank ?? null,
      total_volume: item.total_volume ?? 0,
      high_24h: item.high_24h ?? null,
      low_24h: item.low_24h ?? null,
      price_change_percentage_24h: item.price_change_percentage_24h ?? null,
      price_change_percentage_7d: item.price_change_percentage_7d_in_currency ?? null,
      circulating_supply: item.circulating_supply ?? null,
      ath: item.ath ?? null,
      ath_change_percentage: item.ath_change_percentage ?? null,
      sparkline: Array.isArray(item.sparkline_in_7d?.price)
        ? item.sparkline_in_7d.price.filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
        : [],
    }));
}

async function fetchCoinGeckoAssets(signal?: AbortSignal): Promise<CryptoAsset[]> {
  if (Date.now() < coinGeckoCooldownUntil) throw new Error('CoinGecko cooldown after 429');
  try {
    return await fetchCoinGeckoAssetsLive(signal);
  } catch (error) {
    markCoinGeckoFailure(error);
    throw error;
  }
}

interface RawGlobal {
  data?: {
    total_market_cap?: Record<string, number>;
    total_volume?: Record<string, number>;
    market_cap_percentage?: Record<string, number>;
    market_cap_change_percentage_24h_usd?: number;
    active_cryptocurrencies?: number;
    markets?: number;
  };
}

async function fetchCoinGeckoGlobalLive(signal?: AbortSignal): Promise<GlobalMarket> {
  const raw = await fetchJson<RawGlobal>(GLOBAL_URL, signal, { headers: coingeckoHeaders() });
  const data = raw?.data;
  if (!data) throw new Error('Invalid global response');

  return {
    totalMarketCap: data.total_market_cap?.usd ?? 0,
    totalVolume: data.total_volume?.usd ?? 0,
    marketCapChange24h: data.market_cap_change_percentage_24h_usd ?? 0,
    btcDominance: data.market_cap_percentage?.btc ?? 0,
    ethDominance: data.market_cap_percentage?.eth ?? 0,
    activeCryptocurrencies: data.active_cryptocurrencies ?? 0,
    markets: data.markets ?? 0,
  };
}

async function fetchCoinGeckoGlobal(signal?: AbortSignal): Promise<GlobalMarket> {
  if (Date.now() < coinGeckoCooldownUntil) throw new Error('CoinGecko cooldown after 429');
  try {
    return await fetchCoinGeckoGlobalLive(signal);
  } catch (error) {
    markCoinGeckoFailure(error);
    throw error;
  }
}

function toNumber(value: unknown): number | null {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

interface RawCoinLoreTicker {
  id?: string;
  symbol?: string;
  name?: string;
  nameid?: string;
  rank?: number;
  price_usd?: string;
  percent_change_24h?: string;
  percent_change_7d?: string;
  market_cap_usd?: string | null;
  volume24?: number | string | null;
  csupply?: string;
}

interface RawCoinLoreTickers {
  data?: RawCoinLoreTicker[];
}

async function fetchCoinLoreAssets(signal?: AbortSignal): Promise<CryptoAsset[]> {
  const raw = await fetchJson<RawCoinLoreTickers>(COINLORE_TICKERS_URL, signal);
  if (!Array.isArray(raw?.data)) throw new Error('Invalid CoinLore markets response');

  return raw.data
    .map((item): CryptoAsset | null => {
      const price = toNumber(item.price_usd);
      if (price == null) return null;
      const symbol = (item.symbol ?? '').toLowerCase();
      return {
        id: item.nameid ?? symbol ?? item.id ?? '',
        symbol,
        name: item.name ?? symbol.toUpperCase(),
        image: '',
        current_price: price,
        market_cap: toNumber(item.market_cap_usd) ?? 0,
        market_cap_rank: item.rank ?? null,
        total_volume: toNumber(item.volume24) ?? 0,
        high_24h: null,
        low_24h: null,
        price_change_percentage_24h: toNumber(item.percent_change_24h),
        price_change_percentage_7d: toNumber(item.percent_change_7d),
        circulating_supply: toNumber(item.csupply),
        ath: null,
        ath_change_percentage: null,
        sparkline: [],
      };
    })
    .filter((asset): asset is CryptoAsset => asset !== null);
}

interface RawCoinLoreGlobal {
  coins_count?: number;
  active_markets?: number;
  total_mcap?: number;
  total_volume?: number;
  btc_d?: string;
  eth_d?: string;
  mcap_change?: string;
}

async function fetchCoinLoreGlobal(signal?: AbortSignal): Promise<GlobalMarket> {
  const raw = await fetchJson<RawCoinLoreGlobal[]>(COINLORE_GLOBAL_URL, signal);
  const item = Array.isArray(raw) ? raw[0] : null;
  if (!item) throw new Error('Invalid CoinLore global response');

  return {
    totalMarketCap: toNumber(item.total_mcap) ?? 0,
    totalVolume: toNumber(item.total_volume) ?? 0,
    marketCapChange24h: toNumber(item.mcap_change) ?? 0,
    btcDominance: toNumber(item.btc_d) ?? 0,
    ethDominance: toNumber(item.eth_d) ?? 0,
    activeCryptocurrencies: toNumber(item.coins_count) ?? 0,
    markets: toNumber(item.active_markets) ?? 0,
  };
}

/** CoinGecko first, CoinLore second. */
export async function fetchCryptoAssets(signal?: AbortSignal): Promise<CryptoAsset[]> {
  try {
    return await fetchCoinGeckoAssets(signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    return fetchCoinLoreAssets(signal);
  }
}

/** CoinGecko first, CoinLore second. */
export async function fetchGlobalMarket(signal?: AbortSignal): Promise<GlobalMarket> {
  try {
    return await fetchCoinGeckoGlobal(signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    return fetchCoinLoreGlobal(signal);
  }
}

interface RawFearGreed {
  data?: Array<{
    value?: string;
    value_classification?: string;
    timestamp?: string;
  }>;
}

export async function fetchFearGreed(signal?: AbortSignal): Promise<FearGreed> {
  const raw = await fetchJson<RawFearGreed>(FEAR_GREED_URL, signal);
  const item = raw?.data?.[0];
  const value = Number(item?.value);
  if (!item || !Number.isFinite(value)) throw new Error('Invalid fear and greed response');

  return {
    value: Math.max(0, Math.min(100, value)),
    classification: item.value_classification ?? 'Neutral',
    timestamp: Number(item.timestamp) * 1000 || Date.now(),
  };
}

interface RawMetal {
  symbol?: string;
  name?: string;
  price?: number;
  updatedAt?: string;
}

async function fetchMetal(symbol: 'XAU' | 'XAG', signal?: AbortSignal): Promise<MetalPrice> {
  const raw = await fetchJson<RawMetal>(`https://api.gold-api.com/price/${symbol}`, signal);
  if (typeof raw?.price !== 'number' || !Number.isFinite(raw.price)) {
    throw new Error(`Invalid ${symbol} response`);
  }
  return {
    symbol,
    name: raw.name ?? (symbol === 'XAU' ? 'Gold' : 'Silver'),
    price: raw.price,
    updatedAt: raw.updatedAt ?? '',
  };
}

export async function fetchMetals(signal?: AbortSignal): Promise<MetalPrice[]> {
  const results = await Promise.allSettled([fetchMetal('XAU', signal), fetchMetal('XAG', signal)]);
  const metals = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
  if (metals.length === 0) throw new Error('Metals unavailable');
  return metals;
}

interface RawRates {
  result?: string;
  rates?: Record<string, number>;
  time_last_update_unix?: number;
}

const FX_PAIRS = [
  { code: 'EUR', pair: 'EUR/USD', inverse: true },
  { code: 'GBP', pair: 'GBP/USD', inverse: true },
  { code: 'JPY', pair: 'USD/JPY', inverse: false },
  { code: 'CHF', pair: 'USD/CHF', inverse: false },
] as const;

export async function fetchCurrencies(signal?: AbortSignal): Promise<CurrencyRate[]> {
  const raw = await fetchJson<RawRates>(RATES_URL, signal);
  if (raw?.result !== 'success' || !raw.rates) throw new Error('Invalid rates response');
  const updatedAt = raw.time_last_update_unix ? raw.time_last_update_unix * 1000 : null;

  return FX_PAIRS.flatMap(({ code, pair, inverse }) => {
    const rate = raw.rates?.[code];
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) return [];
    return [{ pair, rate: inverse ? 1 / rate : rate, updatedAt }];
  });
}

interface MemoryCache {
  assets?: CryptoAsset[];
  global?: GlobalMarket;
  fearGreed?: FearGreed;
  metals?: MetalPrice[];
  currencies?: CurrencyRate[];
}

const memoryCache: MemoryCache = {};

const assetKey = (asset: CryptoAsset): string => (asset.symbol || asset.id).toLowerCase();

/** Fills fields that CoinLore does not provide with the last CoinGecko values. */
const mergeAssets = (fresh: CryptoAsset[], cached: CryptoAsset[]): CryptoAsset[] => {
  const cachedByKey = new Map(cached.map((asset) => [assetKey(asset), asset]));
  return fresh.map((asset) => {
    const old = cachedByKey.get(assetKey(asset));
    if (!old) return asset;
    return {
      ...old,
      ...asset,
      image: asset.image || old.image,
      market_cap: asset.market_cap || old.market_cap,
      market_cap_rank: asset.market_cap_rank ?? old.market_cap_rank,
      total_volume: asset.total_volume || old.total_volume,
      high_24h: asset.high_24h ?? old.high_24h,
      low_24h: asset.low_24h ?? old.low_24h,
      price_change_percentage_24h: asset.price_change_percentage_24h ?? old.price_change_percentage_24h,
      price_change_percentage_7d: asset.price_change_percentage_7d ?? old.price_change_percentage_7d,
      circulating_supply: asset.circulating_supply ?? old.circulating_supply,
      ath: asset.ath ?? old.ath,
      ath_change_percentage: asset.ath_change_percentage ?? old.ath_change_percentage,
      sparkline: asset.sparkline.length >= 2 ? asset.sparkline : old.sparkline,
    };
  });
};

const mergeByKey = <T,>(fresh: T[], cached: T[], key: (item: T) => string): T[] => {
  const cachedMap = new Map(cached.map((item) => [key(item), item]));
  const seen = new Set<string>();
  const merged = fresh.map((item) => {
    const itemKey = key(item);
    seen.add(itemKey);
    const old = cachedMap.get(itemKey);
    return old ? { ...old, ...item } : item;
  });
  return [...merged, ...cached.filter((item) => !seen.has(key(item)))];
};

const mergeGlobal = (fresh: GlobalMarket, cached: GlobalMarket): GlobalMarket => ({
  ...cached,
  ...fresh,
  totalMarketCap: fresh.totalMarketCap || cached.totalMarketCap,
  totalVolume: fresh.totalVolume || cached.totalVolume,
  marketCapChange24h: fresh.marketCapChange24h || cached.marketCapChange24h,
  btcDominance: fresh.btcDominance || cached.btcDominance,
  ethDominance: fresh.ethDominance || cached.ethDominance,
  activeCryptocurrencies: fresh.activeCryptocurrencies || cached.activeCryptocurrencies,
  markets: fresh.markets || cached.markets,
});

interface SectionOptions<T> {
  primary: () => Promise<T>;
  secondary?: () => Promise<T>;
  isEmpty: (value: T) => boolean;
  fallback: T;
  label: string;
  signal?: AbortSignal;
  recall?: () => T | undefined;
  remember?: (value: T) => void;
  merge?: (fresh: T, cached: T) => T;
  errors: string[];
}

async function loadSection<T>(options: SectionOptions<T>): Promise<T> {
  const tryProvider = async (provider: () => Promise<T>): Promise<T | null> => {
    try {
      const value = await provider();
      return options.isEmpty(value) ? null : value;
    } catch (error) {
      if (options.signal?.aborted) throw error;
      return null;
    }
  };

  let value = await tryProvider(options.primary);
  if (value === null && options.secondary) value = await tryProvider(options.secondary);

  const cached = options.recall?.();
  if (value !== null) {
    const merged =
      cached !== undefined && !options.isEmpty(cached) && options.merge
        ? options.merge(value, cached)
        : value;
    options.remember?.(merged);
    return merged;
  }

  if (cached !== undefined && !options.isEmpty(cached)) return cached;
  options.errors.push(options.label);
  return options.fallback;
}

/** Direct provider load with retry, CoinLore fallback and per-section memory cache. */
export async function loadMarketSnapshotFromProviders(signal?: AbortSignal): Promise<MarketSnapshot> {
  const errors: string[] = [];

  const [assets, global, fearGreed, metals, currencies] = await Promise.all([
    loadSection<CryptoAsset[]>({
      primary: () => fetchCoinGeckoAssets(signal),
      secondary: () => fetchCoinLoreAssets(signal),
      isEmpty: (value) => value.length === 0,
      fallback: [],
      label: 'Crypto prices',
      signal,
      recall: () => memoryCache.assets,
      remember: (value) => {
        memoryCache.assets = value;
      },
      merge: mergeAssets,
      errors,
    }),
    loadSection<GlobalMarket | null>({
      primary: () => fetchCoinGeckoGlobal(signal),
      secondary: () => fetchCoinLoreGlobal(signal),
      isEmpty: (value) => !value,
      fallback: null,
      label: 'Global market',
      signal,
      recall: () => memoryCache.global,
      remember: (value) => {
        if (value) memoryCache.global = value;
      },
      merge: (fresh, cached) => (fresh && cached ? mergeGlobal(fresh, cached) : fresh ?? cached),
      errors,
    }),
    loadSection<FearGreed | null>({
      primary: () => fetchFearGreed(signal),
      isEmpty: (value) => !value,
      fallback: null,
      label: 'Fear & Greed',
      signal,
      recall: () => memoryCache.fearGreed,
      remember: (value) => {
        if (value) memoryCache.fearGreed = value;
      },
      errors,
    }),
    loadSection<MetalPrice[]>({
      primary: () => fetchMetals(signal),
      isEmpty: (value) => value.length === 0,
      fallback: [],
      label: 'Metals',
      signal,
      recall: () => memoryCache.metals,
      remember: (value) => {
        memoryCache.metals = value;
      },
      merge: (fresh, cached) => mergeByKey(fresh, cached, (item) => item.symbol),
      errors,
    }),
    loadSection<CurrencyRate[]>({
      primary: () => fetchCurrencies(signal),
      isEmpty: (value) => value.length === 0,
      fallback: [],
      label: 'Currencies',
      signal,
      recall: () => memoryCache.currencies,
      remember: (value) => {
        memoryCache.currencies = value;
      },
      merge: (fresh, cached) => mergeByKey(fresh, cached, (item) => item.pair),
      errors,
    }),
  ]);

  return { assets, global, fearGreed, metals, currencies, errors, fetchedAt: Date.now() };
}

async function fetchApiSnapshot(signal?: AbortSignal, force = false): Promise<MarketSnapshot> {
  const snapshot = await fetchJson<MarketSnapshot>(
    force ? '/api/market?refresh=1' : '/api/market',
    signal,
    { retries: 1 },
  );
  if (!snapshot || typeof snapshot.fetchedAt !== 'number' || !Array.isArray(snapshot.assets)) {
    throw new Error('Invalid market API response');
  }
  return snapshot;
}

/**
 * Browser: same-origin `/api/market` (cached, CoinGecko primary, CoinLore
 * fallback). If the endpoint fails, the last saved snapshot is returned.
 * Node/tests: direct provider load.
 */
export async function loadMarketSnapshot(
  signal?: AbortSignal,
  options: { force?: boolean } = {},
): Promise<MarketSnapshot> {
  const browser = typeof (globalThis as { document?: unknown }).document !== 'undefined';
  if (!browser) return loadMarketSnapshotFromProviders(signal);
  if (!hasThirdPartyConsent()) {
    throw new Error('Market data requires cookie consent');
  }

  try {
    return await fetchApiSnapshot(signal, options.force);
  } catch (error) {
    if (signal?.aborted) throw error;
    const cached = readMarketCache();
    if (cached) return cached;
    throw error;
  }
}

interface ClientStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const sessionStorageRef = (): ClientStorage | null => {
  try {
    return (globalThis as { sessionStorage?: ClientStorage }).sessionStorage ?? null;
  } catch {
    return null;
  }
};

export function readMarketCache(): MarketSnapshot | null {
  const storage = sessionStorageRef();
  if (!storage) return null;
  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MarketSnapshot;
    if (!parsed || typeof parsed.fetchedAt !== 'number' || !Array.isArray(parsed.assets)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeMarketCache(snapshot: MarketSnapshot): void {
  const storage = sessionStorageRef();
  if (!storage) return;
  try {
    storage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    /* storage can be full or blocked; live data still renders */
  }
}

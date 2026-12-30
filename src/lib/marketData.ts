/**
 * Live market data for the CoNetWorKing dashboard.
 *
 * All sources are public, key-free and CORS-enabled so the browser can call
 * them directly (the CSP already allows HTTPS connections). Each source is
 * fetched independently: one failing provider must not blank the whole panel.
 */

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
const CACHE_KEY = 'af-market-snapshot-v1';

const MARKETS_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=true&price_change_percentage=24h,7d';
const GLOBAL_URL = 'https://api.coingecko.com/api/v3/global';
const COINLORE_TICKERS_URL = 'https://api.coinlore.net/api/tickers/?start=0&limit=20';
const COINLORE_GLOBAL_URL = 'https://api.coinlore.net/api/global/';
const FEAR_GREED_URL = 'https://api.alternative.me/fng/?limit=1';
const RATES_URL = 'https://open.er-api.com/v6/latest/USD';

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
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

async function fetchCoinGeckoAssets(signal?: AbortSignal): Promise<CryptoAsset[]> {
  const raw = await fetchJson<RawAsset[]>(MARKETS_URL, signal);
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

async function fetchCoinGeckoGlobal(signal?: AbortSignal): Promise<GlobalMarket> {
  const raw = await fetchJson<RawGlobal>(GLOBAL_URL, signal);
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

export async function fetchCryptoAssets(signal?: AbortSignal): Promise<CryptoAsset[]> {
  try {
    return await fetchCoinGeckoAssets(signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    return fetchCoinLoreAssets(signal);
  }
}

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

export async function loadMarketSnapshot(signal?: AbortSignal): Promise<MarketSnapshot> {
  const [assets, global, fearGreed, metals, currencies] = await Promise.allSettled([
    fetchCryptoAssets(signal),
    fetchGlobalMarket(signal),
    fetchFearGreed(signal),
    fetchMetals(signal),
    fetchCurrencies(signal),
  ]);

  const errors: string[] = [];
  const pick = <T,>(result: PromiseSettledResult<T>, label: string, fallback: T): T => {
    if (result.status === 'fulfilled') return result.value;
    errors.push(label);
    return fallback;
  };

  return {
    assets: pick(assets, 'Crypto prices', []),
    global: pick(global, 'Global market', null),
    fearGreed: pick(fearGreed, 'Fear & Greed', null),
    metals: pick(metals, 'Metals', []),
    currencies: pick(currencies, 'Currencies', []),
    errors,
    fetchedAt: Date.now(),
  };
}

export function readMarketCache(): MarketSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MarketSnapshot;
    if (!parsed || typeof parsed.fetchedAt !== 'number' || !Array.isArray(parsed.assets)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeMarketCache(snapshot: MarketSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    /* storage can be full or blocked; live data still renders */
  }
}

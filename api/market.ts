/**
 * `/api/market` — same-origin market snapshot for CoNetWorKing.
 *
 * CoinGecko is the primary provider. CoinLore is the secondary provider when
 * CoinGecko returns 429 or fails. The browser never calls CoinGecko directly,
 * so a 429 cannot appear as a red error in the browser console.
 *
 * The function caches the snapshot in memory for 60 seconds, deduplicates
 * concurrent requests and keeps the last good snapshot on failures.
 *
 * Optional environment variable:
 *   COINGECKO_API_KEY  demo key (`x-cg-demo-api-key`) to raise CoinGecko limits.
 */

import {
  loadMarketSnapshotFromProviders,
  type MarketSnapshot,
} from '../src/lib/marketData';

interface ApiRequest {
  method?: string;
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(chunk?: string): void;
}

const CACHE_TTL_MS = 60_000;

let cached: { snapshot: MarketSnapshot; at: number } | null = null;
let inflight: Promise<MarketSnapshot> | null = null;

const hasAnyData = (snapshot: MarketSnapshot): boolean =>
  snapshot.assets.length > 0 ||
  snapshot.global !== null ||
  snapshot.fearGreed !== null ||
  snapshot.metals.length > 0 ||
  snapshot.currencies.length > 0;

const send = (res: ApiResponse, status: number, payload: MarketSnapshot | Record<string, unknown>): void => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
};

const wantsFreshData = (req: ApiRequest): boolean => {
  try {
    return new URL(req.url ?? '/', 'http://localhost').searchParams.has('refresh');
  } catch {
    return false;
  }
};

async function getSnapshot(force: boolean): Promise<MarketSnapshot> {
  if (!force && cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.snapshot;
  if (inflight) return inflight;

  inflight = loadMarketSnapshotFromProviders()
    .then((snapshot) => {
      if (hasAnyData(snapshot)) {
        cached = { snapshot, at: Date.now() };
        return snapshot;
      }
      if (cached) return cached.snapshot;
      return snapshot;
    })
    .catch(() => {
      if (cached) return cached.snapshot;
      return {
        assets: [],
        global: null,
        fearGreed: null,
        metals: [],
        currencies: [],
        errors: ['Market data'],
        fetchedAt: Date.now(),
      } satisfies MarketSnapshot;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    send(res, 405, { ok: false, code: 'method_not_allowed' });
    return;
  }

  const snapshot = await getSnapshot(wantsFreshData(req));
  send(res, 200, snapshot);
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Clock,
  DollarSign,
  Gem,
  Globe,
  Landmark,
  Layers,
  PieChart,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  loadMarketSnapshot,
  readMarketCache,
  writeMarketCache,
  type CryptoAsset,
  type CurrencyRate,
  type FearGreed,
  type MarketSnapshot,
  type MetalPrice,
} from '@/lib/marketData';
import { trackEvent } from '@/lib/analytics';
import { onConsentChange, openCookieSettings, readConsent, type ConsentState } from '@/lib/consent';
import { useLanguage } from '@/i18n/LanguageContext';

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const usdSmallFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});
const compactUsdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 2,
});
const compactNumberFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2,
});

function formatPrice(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return Math.abs(value) < 1 ? usdSmallFormatter.format(value) : usdFormatter.format(value);
}

function formatCompactUsd(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return compactUsdFormatter.format(value);
}

function formatCompactNumber(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return compactNumberFormatter.format(value);
}

function formatPercent(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

function formatRate(value: number, pair: string): string {
  const digits = pair.includes('JPY') ? 2 : 4;
  return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function formatTime(timestamp: number | null | undefined): string {
  if (!timestamp) return '—';
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function fearColor(value: number): string {
  if (value <= 24) return '#ef4444';
  if (value <= 44) return '#f97316';
  if (value <= 55) return '#eab308';
  if (value <= 75) return '#84cc16';
  return '#22c55e';
}

const ChangeBadge = ({ value, className = '' }: { value: number | null | undefined; className?: string }) => {
  if (value == null || !Number.isFinite(value)) {
    return <span className={`text-xs text-gray-500 ${className}`}>—</span>;
  }
  const positive = value >= 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
        positive ? 'text-emerald-400' : 'text-red-400'
      } ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {formatPercent(value)}
    </span>
  );
};

// Coin logos are cached locally so the page makes no third-party image requests.
const LOCAL_ASSET_ICONS: Record<string, string> = {
  BTC: '/lovable-uploads/coins/btc.png',
  ETH: '/lovable-uploads/coins/eth.png',
  USDT: '/lovable-uploads/coins/usdt.png',
  USDC: '/lovable-uploads/coins/usdc.png',
  BNB: '/lovable-uploads/coins/bnb.png',
  XRP: '/lovable-uploads/coins/xrp.png',
  SOL: '/lovable-uploads/coins/sol.png',
  FIGR_HELOC: '/lovable-uploads/coins/figr_heloc.png',
  TRX: '/lovable-uploads/coins/trx.png',
  HYPE: '/lovable-uploads/coins/hype.jpg',
  ZEC: '/lovable-uploads/coins/zec.png',
  LEO: '/lovable-uploads/coins/leo.png',
  USDS: '/lovable-uploads/coins/usds.webp',
  DOGE: '/lovable-uploads/coins/doge.png',
  XMR: '/lovable-uploads/coins/xmr.png',
  LINK: '/lovable-uploads/coins/link.png',
  WBT: '/lovable-uploads/coins/wbt.png',
  USDE: '/lovable-uploads/coins/usde.png',
  ADA: '/lovable-uploads/coins/ada.png',
  DAI: '/lovable-uploads/coins/dai.png',
};

const AssetIcon = ({ asset, className = 'h-5 w-5' }: { asset: CryptoAsset; className?: string }) => {
  const localIcon = LOCAL_ASSET_ICONS[asset.symbol.toUpperCase()];
  if (localIcon) {
    return <img src={localIcon} alt="" className={`${className} rounded-full`} loading="lazy" decoding="async" />;
  }
  return (
    <span
      className={`${className} inline-flex items-center justify-center rounded-full border border-af-border bg-af-surface/60 text-[9px] font-semibold uppercase text-alien-gold`}
      aria-hidden="true"
    >
      {asset.symbol.slice(0, 3) || '?'}
    </span>
  );
};

const Sparkline = ({
  values,
  positive,
  wide = false,
}: {
  values: number[];
  positive: boolean;
  wide?: boolean;
}) => {
  if (!values || values.length < 2) {
    return <span className="text-xs text-gray-500">—</span>;
  }
  const width = wide ? 240 : 96;
  const height = wide ? 64 : 28;
  const pad = wide ? 4 : 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = pad + (index / (values.length - 1)) * (width - pad * 2);
      const y = height - pad - ((value - min) / range) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={wide ? 'h-16 w-full' : 'h-7 w-24'}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={positive ? '#4ade80' : '#f87171'}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={points}
      />
    </svg>
  );
};

const FG_KEYS: Record<string, string> = {
  'extreme fear': 'mk.fg.extremeFear',
  fear: 'mk.fg.fear',
  neutral: 'mk.fg.neutral',
  greed: 'mk.fg.greed',
  'extreme greed': 'mk.fg.extremeGreed',
};

const FearGreedGauge = ({ data }: { data: FearGreed }) => {
  const { t } = useLanguage();
  const value = Math.max(0, Math.min(100, data.value));
  const classificationKey = FG_KEYS[data.classification.trim().toLowerCase()];
  const classification = classificationKey ? t(classificationKey) : data.classification;
  const color = fearColor(value);
  const arcLength = Math.PI * 80;
  const dash = (value / 100) * arcLength;

  return (
    <div className="border border-af-border-hairline bg-af-surface/10 p-4">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-af-text-muted">{t('mk.fgTitle')}</p>
          <p className="mt-1 font-nasalization text-2xl tabular-nums text-alien-gold">
            {value}
            <span className="text-sm text-gray-400">/100</span>
          </p>
        </div>
        <span
          className="border px-2 py-1 text-xs font-semibold"
          style={{ color, borderColor: `${color}66`, backgroundColor: `${color}14` }}
        >
          {classification}
        </span>
      </div>
      <svg
        viewBox="0 0 200 112"
        className="mx-auto w-full max-w-[260px]"
        role="img"
        aria-label={t('mk.fgAria').replace('{value}', String(value)).replace('{label}', classification)}
      >
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="rgba(148,163,184,0.18)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${arcLength}`}
        />
        <text x="20" y="110" textAnchor="middle" fill="rgba(148,163,184,0.7)" fontSize="9">
          0
        </text>
        <text x="180" y="110" textAnchor="middle" fill="rgba(148,163,184,0.7)" fontSize="9">
          100
        </text>
      </svg>
      <p className="mt-1 text-center text-[11px] text-gray-500">{t('mk.fgExtreme')}</p>
    </div>
  );
};

const MoversCard = ({
  title,
  assets,
  positive,
}: {
  title: string;
  assets: CryptoAsset[];
  positive: boolean;
}) => (
  <div className="border border-af-border-hairline bg-af-surface/10 p-4">
    <div className="mb-3 flex items-center gap-2">
      {positive ? (
        <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
      ) : (
        <TrendingDown className="h-4 w-4 text-red-400" aria-hidden="true" />
      )}
      <h4 className="font-nasalization text-sm text-alien-gold">{title}</h4>
    </div>
    <div className="space-y-2">
      {assets.map((asset) => (
        <div
          key={asset.id}
          className="flex items-center justify-between gap-3 border-b border-af-border-hairline pb-2 last:border-b-0 last:pb-0"
        >
          <div className="flex min-w-0 items-center gap-2">
            <AssetIcon asset={asset} />
            <span className="truncate text-sm text-gray-100">{asset.name}</span>
            <span className="text-[10px] uppercase text-gray-500">{asset.symbol}</span>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            <span className="text-xs tabular-nums text-gray-300">{formatPrice(asset.current_price)}</span>
            <ChangeBadge value={asset.price_change_percentage_24h} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const LoadingState = () => {
  const { t } = useLanguage();
  return (
  <div className="space-y-4" role="status" aria-live="polite">
    <span className="sr-only">{t('mk.loading')}</span>
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="h-64 animate-pulse border border-af-border-hairline bg-af-surface/10 xl:col-span-2" />
      <div className="h-64 animate-pulse border border-af-border-hairline bg-af-surface/10" />
    </div>
    <div className="h-40 animate-pulse border border-af-border-hairline bg-af-surface/10" />
  </div>
  );
};

const EmptyState = ({ onRetry, refreshing }: { onRetry: () => void; refreshing: boolean }) => {
  const { t } = useLanguage();
  return (
  <div className="border border-af-border-hairline p-6 text-center" role="alert">
    <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-amber-400" aria-hidden="true" />
    <p className="text-sm text-gray-300">{t('mk.empty')}</p>
    <p className="mt-1 text-xs text-gray-500">{t('mk.emptyHint')}</p>
    <button
      type="button"
      onClick={onRetry}
      disabled={refreshing}
      className="mt-4 inline-flex items-center gap-2 border border-af-border bg-af-surface/40 px-4 py-2 text-xs font-nasalization text-alien-gold transition-colors hover:bg-af-surface/70 disabled:opacity-50"
    >
      <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
      {t('mk.retry')}
    </button>
  </div>
  );
};

const GlobalStatCard = ({
  label,
  value,
  hint,
  icon: Icon,
  valueClassName = 'text-gray-100',
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  valueClassName?: string;
}) => (
  <div className="border-r border-b border-af-border-hairline bg-af-surface/10 p-4">
    <div className="mb-2 flex items-center gap-2">
      <Icon className="h-4 w-4 text-alien-green" aria-hidden="true" />
      <span className="text-[10px] uppercase tracking-wider text-af-text-muted">{label}</span>
    </div>
    <p className={`font-nasalization text-lg tabular-nums ${valueClassName}`}>{value}</p>
    {hint && <p className="mt-1 text-[11px] text-gray-500">{hint}</p>}
  </div>
);

const MarketDashboard: React.FC = () => {
  const { t, lang } = useLanguage();
  const [consent, setConsent] = useState<ConsentState>(() => readConsent());
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(() => readMarketCache());
  const [loading, setLoading] = useState<boolean>(() => readMarketCache() === null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const lastFetchRef = useRef(0);

  useEffect(() => onConsentChange(setConsent), []);

  const refresh = useCallback(async (manual = false) => {
    if (readConsent() !== 'accepted') return;
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;
    if (manual) setRefreshing(true);

    try {
      const next = await loadMarketSnapshot(controller.signal, { force: manual });
      if (controller.signal.aborted) return;

      const hasAnyData =
        next.assets.length > 0 ||
        next.global !== null ||
        next.fearGreed !== null ||
        next.metals.length > 0 ||
        next.currencies.length > 0;

      if (!hasAnyData) {
        setError(t('mk.errors.unavailable'));
        return;
      }

      setSnapshot(next);
      writeMarketCache(next);
      lastFetchRef.current = Date.now();
      setError(
        next.errors.length > 0
          ? t('mk.errors.partial').replace('{list}', next.errors.join(', '))
          : null,
      );
    } catch {
      if (!controller.signal.aborted) {
        setError(t('mk.errors.update'));
      }
    } finally {
      if (abortRef.current === controller) {
        inFlightRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [t]);

  useEffect(() => {
    if (consent !== 'accepted') {
      abortRef.current?.abort();
      abortRef.current = null;
      inFlightRef.current = false;
      setRefreshing(false);
      setLoading(false);
      return;
    }
    refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, 90000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetchRef.current > 60000) {
        refresh();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      abortRef.current?.abort();
      abortRef.current = null;
      inFlightRef.current = false;
    };
  }, [consent, refresh]);

  const data = snapshot;
  const bitcoin = data?.assets.find((asset) => asset.id === 'bitcoin') ?? null;
  const topAssets = data?.assets.slice(0, 10) ?? [];
  const movers = (data?.assets ?? []).filter(
    (asset) => asset.price_change_percentage_24h != null && Number.isFinite(asset.price_change_percentage_24h),
  );
  const gainers = [...movers]
    .sort((a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0))
    .slice(0, 3);
  const losers = [...movers]
    .sort((a, b) => (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0))
    .slice(0, 3);
  const hasAnyData = Boolean(
    data &&
      (data.assets.length > 0 ||
        data.global !== null ||
        data.fearGreed !== null ||
        data.metals.length > 0 ||
        data.currencies.length > 0),
  );

  if (consent !== 'accepted') {
    return (
      <section aria-labelledby="market-dashboard-title" className="mb-12">
        <div
          role="status"
          aria-live="polite"
          className="border border-af-border bg-af-surface/20 p-5 md:p-8"
        >
          <div className="flex items-start gap-3">
            <div className="border border-af-border p-2">
              <Activity className="h-6 w-6 text-alien-gold" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2
                id="market-dashboard-title"
                className="font-nasalization text-lg text-alien-green md:text-xl"
              >
                {t('cookie.marketTitle')}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-300">
                {t('cookie.marketOff')}
              </p>
              <button
                type="button"
                onClick={openCookieSettings}
                className="mt-4 inline-flex items-center gap-2 border border-alien-gold/50 bg-alien-gold/10 px-3 py-2 font-[Exo] text-xs font-semibold text-alien-gold transition-colors hover:bg-alien-gold/20"
              >
                {t('cookie.settings')}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="market-dashboard-title" className="mb-12">
      <div className="border border-af-border bg-af-surface/20 p-5 md:p-8">
        <div className="mb-6 flex flex-col gap-4 border-b border-af-border-hairline pb-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-3">
            <div className="border border-af-border p-2">
              <Activity className="h-6 w-6 text-alien-gold" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="market-dashboard-title"
                  className="font-nasalization text-lg text-alien-green md:text-xl"
                >
                  {t('mk.title')}
                </h2>
                <span className="inline-flex items-center gap-1 border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
                  {t('mk.live')}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                {t('mk.subtitle')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-400">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {t('mk.updated').replace('{time}', data ? formatTime(data.fetchedAt) : '—')}
            </span>
            <button
              type="button"
              onClick={() => refresh(true)}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 border border-af-border bg-af-surface/40 px-3 py-2 text-xs font-nasalization text-alien-gold transition-colors hover:bg-af-surface/70 disabled:opacity-50"
              aria-label={t('mk.refreshAria')}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
              {refreshing ? t('mk.refreshing') : t('mk.refresh')}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2 border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        {loading && !data ? (
          <LoadingState />
        ) : data && hasAnyData ? (
          <>
            <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="border border-af-border-hairline bg-af-surface/10 p-5 xl:col-span-2">
                {bitcoin ? (
                  <>
                    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-center gap-3">
                        <AssetIcon asset={bitcoin} className="h-10 w-10" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-nasalization text-xl text-alien-gold">Bitcoin</h3>
                            <span className="text-xs text-gray-400">BTC</span>
                            <span className="border border-alien-gold/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-alien-gold">
                              {t('mk.rank').replace('{n}', String(bitcoin.market_cap_rank ?? '—'))}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-gray-400">
                            {t('mk.btcSub')}
                          </p>
                        </div>
                      </div>
                      <div className="sm:text-right">
                        <p className="font-nasalization text-3xl tabular-nums text-alien-green md:text-4xl">
                          {formatPrice(bitcoin.current_price)}
                        </p>
                        <div className="mt-1 flex items-center gap-2 sm:justify-end">
                          <ChangeBadge value={bitcoin.price_change_percentage_24h} />
                          <span className="text-[11px] text-gray-500">24h</span>
                        </div>
                      </div>
                    </div>

                    <div className="mb-5 border border-af-border-hairline bg-af-bg/30 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider text-af-text-muted">
                          {t('mk.price7d')}
                        </span>
                        <span className="text-[11px] text-gray-500">USD</span>
                      </div>
                      {bitcoin.sparkline.length >= 2 ? (
                        <Sparkline
                          values={bitcoin.sparkline}
                          positive={(bitcoin.price_change_percentage_24h ?? 0) >= 0}
                          wide
                        />
                      ) : (
                        <div className="flex h-16 items-center justify-between gap-3">
                          <span className="text-xs text-gray-400">{t('mk.change7d')}</span>
                          <ChangeBadge value={bitcoin.price_change_percentage_7d} />
                        </div>
                      )}
                    </div>

                    <dl className="grid grid-cols-2 gap-0 border-l border-t border-af-border-hairline md:grid-cols-3">
                      {[
                        { label: t('mk.mcap'), value: formatCompactUsd(bitcoin.market_cap) },
                        { label: t('mk.vol24'), value: formatCompactUsd(bitcoin.total_volume) },
                        { label: t('mk.high24'), value: formatPrice(bitcoin.high_24h) },
                        { label: t('mk.low24'), value: formatPrice(bitcoin.low_24h) },
                        {
                          label: t('mk.supply'),
                          value: `${formatCompactNumber(bitcoin.circulating_supply)} BTC`,
                        },
                        { label: t('mk.ath'), value: formatPrice(bitcoin.ath) },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="border-r border-b border-af-border-hairline bg-af-surface/10 p-3"
                        >
                          <dt className="text-[10px] uppercase tracking-wider text-af-text-muted">
                            {item.label}
                          </dt>
                          <dd className="mt-1 text-sm font-semibold tabular-nums text-gray-100">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </>
                ) : (
                  <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
                    <AlertTriangle className="mb-2 h-6 w-6 text-amber-400" aria-hidden="true" />
                    <p className="text-sm text-gray-300">{t('mk.btcUnavailable')}</p>
                    <p className="mt-1 text-xs text-gray-500">{t('mk.restWorks')}</p>
                  </div>
                )}
              </div>

              <div>
                {data.fearGreed ? (
                  <FearGreedGauge data={data.fearGreed} />
                ) : (
                  <div className="flex h-full min-h-[220px] flex-col items-center justify-center border border-af-border-hairline bg-af-surface/10 p-4 text-center">
                    <AlertTriangle className="mb-2 h-6 w-6 text-amber-400" aria-hidden="true" />
                    <p className="text-sm text-gray-300">{t('mk.fgUnavailable')}</p>
                  </div>
                )}
              </div>
            </div>

            {data.global && (
              <div className="mb-6">
                <div className="mb-3 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-alien-gold" aria-hidden="true" />
                  <h3 className="font-nasalization text-base text-alien-green">{t('mk.global')}</h3>
                </div>
                <div className="grid grid-cols-2 gap-0 border-l border-t border-af-border-hairline lg:grid-cols-3 xl:grid-cols-6">
                  <GlobalStatCard
                    label={t('mk.totalMcap')}
                    value={formatCompactUsd(data.global.totalMarketCap)}
                    icon={Globe}
                  />
                  <GlobalStatCard
                    label={t('mk.vol24')}
                    value={formatCompactUsd(data.global.totalVolume)}
                    icon={BarChart3}
                  />
                  <GlobalStatCard
                    label={t('mk.btcDom')}
                    value={`${data.global.btcDominance.toFixed(1)}%`}
                    icon={PieChart}
                  />
                  <GlobalStatCard
                    label={t('mk.ethDom')}
                    value={`${data.global.ethDominance.toFixed(1)}%`}
                    icon={PieChart}
                  />
                  <GlobalStatCard
                    label={t('mk.mcapChange')}
                    value={formatPercent(data.global.marketCapChange24h)}
                    icon={Activity}
                    valueClassName={
                      data.global.marketCapChange24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }
                  />
                  <GlobalStatCard
                    label={t('mk.active')}
                    value={`${formatCompactNumber(data.global.activeCryptocurrencies)} / ${formatCompactNumber(data.global.markets)}`}
                    icon={Layers}
                  />
                </div>
              </div>
            )}

            {topAssets.length > 0 && (
              <div className="mb-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-alien-gold" aria-hidden="true" />
                    <h3 className="font-nasalization text-base text-alien-green">{t('mk.top')}</h3>
                  </div>
                  <span className="text-[11px] text-gray-500">{t('mk.topHint')}</span>
                </div>
                <div className="overflow-x-auto border border-af-border-hairline">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <caption className="sr-only">{t('mk.topCaption')}</caption>
                    <thead className="bg-af-surface/40 text-[10px] uppercase tracking-wider text-af-text-muted">
                      <tr>
                        <th scope="col" className="px-3 py-2 font-medium">
                          #
                        </th>
                        <th scope="col" className="px-3 py-2 font-medium">
                          {t('mk.asset')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">
                          {t('mk.price')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">
                          24h
                        </th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">
                          {t('mk.mcap')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">
                          {t('mk.volume24h')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">
                          7d
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {topAssets.map((asset) => (
                        <tr
                          key={asset.id}
                          className="border-t border-af-border-hairline transition-colors hover:bg-af-surface/30"
                        >
                          <td className="px-3 py-2.5 text-xs tabular-nums text-gray-500">
                            {asset.market_cap_rank ?? '—'}
                          </td>
                          <td className="px-3 py-2.5">
                            <a
                              href={`https://www.coingecko.com/en/coins/${asset.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent('outbound_click', {
                                  partner: asset.name,
                                  host: 'coingecko.com',
                                  page: 'conetworking',
                                  club: 'Market Data',
                                  source: 'market',
                                })
                              }
                              className="group inline-flex items-center gap-2"
                            >
                              <AssetIcon asset={asset} />
                              <span className="font-medium text-gray-100 transition-colors group-hover:text-alien-gold">
                                {asset.name}
                              </span>
                              <span className="text-[11px] uppercase text-gray-500">{asset.symbol}</span>
                            </a>
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-gray-100">
                            {formatPrice(asset.current_price)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <ChangeBadge value={asset.price_change_percentage_24h} />
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-gray-300">
                            {formatCompactUsd(asset.market_cap)}
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-gray-300">
                            {formatCompactUsd(asset.total_volume)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="flex justify-end">
                              {asset.sparkline.length >= 2 ? (
                                <Sparkline
                                  values={asset.sparkline}
                                  positive={(asset.price_change_percentage_24h ?? 0) >= 0}
                                />
                              ) : (
                                <ChangeBadge value={asset.price_change_percentage_7d} />
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {gainers.length > 0 && losers.length > 0 && (
              <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <MoversCard title={t('mk.gainers')} assets={gainers} positive />
                <MoversCard title={t('mk.losers')} assets={losers} positive={false} />
              </div>
            )}

            {(data.metals.length > 0 || data.currencies.length > 0) && (
              <div className="mb-6">
                <div className="mb-3 flex items-center gap-2">
                  <Landmark className="h-5 w-5 text-alien-gold" aria-hidden="true" />
                  <h3 className="font-nasalization text-base text-alien-green">
                    {t('mk.intl')}
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {data.metals.length > 0 && (
                    <div className="border border-af-border-hairline bg-af-surface/10 p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <Gem className="h-4 w-4 text-alien-gold" aria-hidden="true" />
                        <h4 className="font-nasalization text-sm text-alien-gold">
                          {t('mk.metals')}
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {data.metals.map((metal: MetalPrice) => (
                          <div key={metal.symbol} className="border border-af-border-hairline p-3">
                            <p className="text-[10px] uppercase tracking-wider text-af-text-muted">
                              {t(`mk.metal.${metal.symbol}`)} ({metal.symbol})
                            </p>
                            <p className="mt-1 font-nasalization text-xl tabular-nums text-gray-100">
                              {formatPrice(metal.price)}
                            </p>
                            <p className="mt-1 text-[10px] text-gray-500">{t('mk.troy')}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.currencies.length > 0 && (
                    <div className="border border-af-border-hairline bg-af-surface/10 p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-alien-green" aria-hidden="true" />
                        <h4 className="font-nasalization text-sm text-alien-green">
                          {t('mk.fx')}
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {data.currencies.map((currency: CurrencyRate) => {
                          const [base, quote] = currency.pair.split('/');
                          return (
                            <div key={currency.pair} className="border border-af-border-hairline p-3">
                              <p className="text-[10px] uppercase tracking-wider text-af-text-muted">
                                {currency.pair}
                              </p>
                              <p className="mt-1 font-nasalization text-xl tabular-nums text-gray-100">
                                {formatRate(currency.rate, currency.pair)}
                              </p>
                              <p className="mt-1 text-[10px] text-gray-500">
                                1 {base} = {formatRate(currency.rate, currency.pair)} {quote}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 border-t border-af-border-hairline pt-4 text-[11px] text-gray-500 md:flex-row md:items-center md:justify-between">
              <p>
                {t('mk.sources')}
              </p>
              <p className="flex items-center gap-1.5">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {t('mk.lastUpdate')}{' '}
                {new Date(data.fetchedAt).toLocaleString(lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : lang === 'hi' ? 'hi-IN' : lang, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </div>
          </>
        ) : (
          <EmptyState onRetry={() => refresh(true)} refreshing={refreshing} />
        )}
      </div>
    </section>
  );
};

export default MarketDashboard;

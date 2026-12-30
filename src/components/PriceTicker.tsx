import React, { useEffect, useRef, useState } from 'react';
import { loadMarketSnapshot, readMarketCache, type CryptoAsset } from '@/lib/marketData';
import { onConsentChange, readConsent, type ConsentState } from '@/lib/consent';
import { useLanguage } from '@/i18n/LanguageContext';

/** Respiro vertical extra para no rozar con la regla de la barra ni con el borde. */
const EDGE_PADDING = 2;

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const smallPriceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

const formatPrice = (value: number): string =>
  Math.abs(value) < 1 ? smallPriceFormatter.format(value) : priceFormatter.format(value);

const formatChange = (value: number | null): string => {
  if (value == null || !Number.isFinite(value)) return '—';
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
};

const TickerGroup = ({ assets, hidden = false }: { assets: CryptoAsset[]; hidden?: boolean }) => (
  <div className="af-ticker-group" aria-hidden={hidden || undefined}>
    {assets.map((asset) => {
      const change = asset.price_change_percentage_24h;
      const positive = (change ?? 0) >= 0;
      return (
        <span key={`${hidden ? 'copy-' : ''}${asset.id}`} className="af-ticker-item">
          <span className="font-nasalization uppercase text-alien-gold">{asset.symbol}</span>
          <span className="tabular-nums text-gray-200">{formatPrice(asset.current_price)}</span>
          <span className={`tabular-nums ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
            {formatChange(change)}
          </span>
        </span>
      );
    })}
  </div>
);

const PriceTicker: React.FC = () => {
  const { t } = useLanguage();
  const stripRef = useRef<HTMLDivElement>(null);
  const [consent, setConsent] = useState<ConsentState>(() => readConsent());
  const [assets, setAssets] = useState<CryptoAsset[]>(() => readMarketCache()?.assets ?? []);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => onConsentChange(setConsent), []);

  // Same cached, same-origin endpoint as the market panel: CoinGecko is the
  // primary source on the server, CoinLore is the fallback. No third-party
  // widget script is loaded in the browser, and no request is made without
  // explicit cookie consent.
  useEffect(() => {
    if (consent !== 'accepted') {
      setAssets([]);
      setLoaded(false);
      return;
    }
    let cancelled = false;
    const refresh = () => {
      loadMarketSnapshot()
        .then((snapshot) => {
          if (cancelled) return;
          if (snapshot.assets.length > 0) setAssets(snapshot.assets);
          setLoaded(true);
        })
        .catch(() => {
          if (!cancelled) setLoaded(true);
        });
    };
    refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, 90000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [consent]);

  const placeholder =
    consent !== 'accepted'
      ? t('cookie.tickerOff')
      : !loaded
        ? 'Loading market prices…'
        : 'Market prices unavailable';

  // The strip has no fixed height: measure the real content and publish
  // `--af-ticker-h`, so the fixed header and <main> reserve the exact gap.
  useEffect(() => {
    const root = document.documentElement;
    const strip = stripRef.current;
    if (!strip) return;

    const publish = () => {
      const content = strip.firstElementChild as HTMLElement | null;
      const height = content?.getBoundingClientRect().height ?? 0;
      if (height <= 0) {
        root.style.removeProperty('--af-ticker-h');
        return;
      }
      root.style.setProperty('--af-ticker-h', `${Math.ceil(height) + EDGE_PADDING}px`);
    };

    publish();
    const observer = new ResizeObserver(publish);
    const content = strip.firstElementChild;
    if (content) observer.observe(content);
    window.addEventListener('resize', publish);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', publish);
      root.style.removeProperty('--af-ticker-h');
    };
  }, [assets.length, loaded, consent, placeholder]);

  return (
    <div ref={stripRef} className="af-ticker w-full flex items-center overflow-hidden">
      <div className="af-ticker-viewport" data-testid="price-ticker">
        {consent === 'accepted' && assets.length > 0 ? (
          <div className="af-ticker-track">
            <TickerGroup assets={assets} />
            <TickerGroup assets={assets} hidden />
          </div>
        ) : (
          <span className="af-ticker-item text-gray-400">{placeholder}</span>
        )}
      </div>
    </div>
  );
};

export default PriceTicker;

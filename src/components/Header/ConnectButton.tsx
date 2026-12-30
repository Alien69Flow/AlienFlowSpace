import React, { Suspense, lazy, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  onConsentChange,
  openCookieSettings,
  readConsent,
  type ConsentState,
} from '@/lib/consent';
import { trackEvent } from '@/lib/analytics';

// Reown/AppKit and the wallet adapters are loaded only when the visitor asks
// for the wallet modal. Until then the header stays free of the wallet SDK.
const WalletPanel = lazy(() => import('./WalletPanel'));

const WALLET_ICON = "/lovable-uploads/AW.png";

// App icons - replace these files in /public/lovable-uploads/apps/ to update logos
const ACE_ICON = "/lovable-uploads/apps/ace.webp";
const ADEX_ICON = "/lovable-uploads/apps/adex.webp";
const ATRIP_ICON = "/lovable-uploads/apps/atrip.png";

const ICON_BTN = "bg-alien-green hover:bg-alien-green-light text-alien-gold rounded-full flex items-center justify-center p-0 h-11 w-11 sm:h-12 sm:w-12 overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-alien-gold";
const APP_IMG = "h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover";

interface ConnectButtonProps {
  /** Muestra el nombre debajo de cada icono (pie del menú móvil). */
  showLabels?: boolean;
}

const ConnectButton = ({ showLabels = false }: ConnectButtonProps) => {
  const { t } = useLanguage();
  const [consent, setConsent] = useState<ConsentState>(() => readConsent());
  const [walletMounted, setWalletMounted] = useState(false);

  useEffect(() => {
    const unsubscribe = onConsentChange((next) => {
      setConsent(next);
      if (next !== 'accepted') setWalletMounted(false);
    });
    return unsubscribe;
  }, []);

  const openWallet = () => {
    trackEvent('cta_click', { cta: 'connect_wallet', page: 'header' });
    if (consent !== 'accepted') {
      toast.info(t('cookie.walletOff'));
      openCookieSettings();
      return;
    }
    setWalletMounted(true);
  };

  return (
    <div className={showLabels ? 'af-foot-apps' : 'flex items-center gap-2 sm:gap-3'}>
      {/* 1. ACE AGameFlow */}
      <a
        href="https://ACE.AlienFlow.Space"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('cta_click', { cta: 'open_app', page: 'header', app: 'ACE' })}
        className={showLabels ? 'af-foot-app no-underline' : 'no-underline'}
        title="ACE AGameFlow"
        aria-label="ACE AGameFlow"
      >
        <Button className={ICON_BTN} type="button">
          <img src={ACE_ICON} alt="ACE AGameFlow" className={APP_IMG} draggable={false} />
        </Button>
        {showLabels && <span className="af-foot-label" aria-hidden="true">ACE</span>}
      </a>

      {/* 2. AlienDEX & Play (Connect Portal) */}
      <a
        href="https://ADEX.AlienFlow.Space"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('cta_click', { cta: 'open_app', page: 'header', app: 'AlienDEX' })}
        className={showLabels ? 'af-foot-app no-underline' : 'no-underline'}
        title="AlienDEX & Play"
        aria-label="AlienDEX & Play"
      >
        <Button className={ICON_BTN} type="button">
          <img src={ADEX_ICON} alt="AlienDEX & Play" className={APP_IMG} draggable={false} />
        </Button>
        {showLabels && <span className="af-foot-label" aria-hidden="true">AlienDEX</span>}
      </a>

      {/* 3. AlienTrip */}
      <a
        href="https://ATrip.AlienFlow.Space"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('cta_click', { cta: 'open_app', page: 'header', app: 'AlienTrip' })}
        className={showLabels ? 'af-foot-app no-underline' : 'no-underline'}
        title="AlienTrip"
        aria-label="AlienTrip"
      >
        <Button className={ICON_BTN} type="button">
          <img src={ATRIP_ICON} alt="AlienTrip" className={APP_IMG} draggable={false} />
        </Button>
        {showLabels && <span className="af-foot-label" aria-hidden="true">AlienTrip</span>}
      </a>

      {/* 4. Wallet (far right). Clicking mounts the lazy wallet panel, which
          opens the Reown modal and keeps the connected state from then on. */}
      {consent === 'accepted' && walletMounted ? (
        <Suspense
          fallback={
            <Button
              className={ICON_BTN}
              title={t('wallet.opening')}
              aria-label={t('wallet.opening')}
              type="button"
              disabled
            >
              <img src={WALLET_ICON} alt="" className={`${APP_IMG} animate-pulse opacity-70`} draggable={false} />
            </Button>
          }
        >
          <WalletPanel />
        </Suspense>
      ) : showLabels ? (
        <div className="af-foot-app">
          <Button
            className={ICON_BTN}
            onClick={openWallet}
            title={t('cta.connectWallet')}
            aria-label={t('cta.connectWallet')}
            type="button"
          >
            <img src={WALLET_ICON} alt="" className={APP_IMG} draggable={false} />
          </Button>
          <span className="af-foot-label" aria-hidden="true">{t('menu.walletShort')}</span>
        </div>
      ) : (
        <Button
          className={ICON_BTN}
          onClick={openWallet}
          title={t('cta.connectWallet')}
          aria-label={t('cta.connectWallet')}
          type="button"
        >
          <img src={WALLET_ICON} alt="" className={APP_IMG} draggable={false} />
        </Button>
      )}
    </div>
  );
};

export default ConnectButton;

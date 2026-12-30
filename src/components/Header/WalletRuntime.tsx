import React, { useEffect, useRef, useState } from 'react';
import { useAppKit } from '@reown/appkit/react';
import { Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import { useLanguage } from '@/i18n/LanguageContext';
import { initAppKit } from '@/config/appkit';
import WalletLoadingButton from './WalletLoadingButton';
import { trackEvent } from '@/lib/analytics';

const WALLET_ICON = "/lovable-uploads/AW.png";
const ICON_BTN = "bg-alien-green hover:bg-alien-green-light text-alien-gold rounded-full flex items-center justify-center p-0 h-11 w-11 sm:h-12 sm:w-12 overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-alien-gold";
const APP_IMG = "h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover";

const shortAddress = (addr: string) =>
  addr ? addr.slice(0, 6) + '...' + addr.slice(-4) : '';

const WalletPanelInner: React.FC = () => {
  const { t } = useLanguage();
  const { open, close } = useAppKit();
  const { address, isConnected, aiKey } = useWalletConnection();
  const [copied, setCopied] = useState(false);
  const openedRef = useRef(false);

  // The panel is mounted by the wallet button click: open the modal once.
  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    open({ view: "Connect" });
    return () => {
      try {
        close();
      } catch {
        /* modal may already be closed */
      }
    };
  }, [open, close]);

  const copyAIKey = () => {
    if (aiKey) {
      navigator.clipboard.writeText(aiKey);
      setCopied(true);
      toast.success('AI Key Copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isConnected && address) {
    return (
      <>
        <div className="flex items-center gap-2">
          <span
            className="text-alien-gold font-mono text-xs bg-alien-green/20 px-3 py-1.5 rounded-full border border-alien-gold/30 shadow-sm select-all"
            title={address}
          >
            {shortAddress(address)}
          </span>
          {aiKey && (
            <button
              onClick={copyAIKey}
              className="p-1.5 rounded-full bg-alien-gold/10 hover:bg-alien-gold/20 border border-alien-gold/20 text-alien-gold hover:text-alien-green transition-all duration-300"
              title={t('wallet.copyAiKey')}
            >
              {copied ? <CheckCircle className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>

        <Button
          onClick={() => {
            trackEvent('cta_click', { cta: 'wallet_manage', page: 'header' });
            open({ view: "Account" });
          }}
          className={ICON_BTN}
          title={t('wallet.manage')}
          aria-label={t('wallet.manage')}
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
            <path d="M16 17L21 12M21 12L16 7M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <rect x="3" y="4" width="12" height="16" rx="2" stroke="currentColor" strokeWidth="2"/>
          </svg>
        </Button>
      </>
    );
  }

  return (
    <Button
      className={ICON_BTN}
      onClick={() => {
        trackEvent('cta_click', { cta: 'connect_wallet', page: 'header' });
        open({ view: "Connect" });
      }}
      title={t('cta.connectWallet')}
      aria-label={t('cta.connectWallet')}
      type="button"
    >
      <img src={WALLET_ICON} alt="" className={APP_IMG} draggable={false} />
    </Button>
  );
};

// Initializes AppKit and downloads the chain adapters after the visitor clicks
// the wallet button, not on the first page load.
const WalletRuntime: React.FC = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    initAppKit()
      .then(() => {
        if (active) setReady(true);
      })
      .catch((error) => {
        console.error('Failed to initialize the wallet runtime:', error);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return <WalletLoadingButton />;
  }

  return <WalletPanelInner />;
};

export default WalletRuntime;

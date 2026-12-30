import React from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';

const WALLET_ICON = "/lovable-uploads/AW.png";
const ICON_BTN = "bg-alien-green hover:bg-alien-green-light text-alien-gold rounded-full flex items-center justify-center p-0 h-11 w-11 sm:h-12 sm:w-12 overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-alien-gold";
const APP_IMG = "h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover";

const WalletLoadingButton: React.FC = () => {
  const { t } = useLanguage();

  return (
    <Button
      className={ICON_BTN}
      title={t('wallet.opening')}
      aria-label={t('wallet.opening')}
      type="button"
      disabled
    >
      <img src={WALLET_ICON} alt="" className={`${APP_IMG} animate-pulse opacity-70`} draggable={false} />
    </Button>
  );
};

export default WalletLoadingButton;

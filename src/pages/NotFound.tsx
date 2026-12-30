import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import AlienButton from '@/components/alien/AlienButton';
import { trackEvent } from '@/lib/analytics';
import AlienTag from '@/components/alien/AlienTag';
import { useLanguage } from '@/i18n/LanguageContext';

const NotFound: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="relative flex flex-col flex-1">
      <div className="relative z-10 flex-grow container mx-auto px-4 pt-24 pb-16 flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-xl">
          <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
            <AlienTag color="gold">ERROR 404</AlienTag>
            <AlienTag color="muted">{t('notFound.tag')}</AlienTag>
          </div>
          <h1 className="text-7xl md:text-9xl font-bold text-alien-gold mb-4 font-nasalization af-heading-underline inline-block">404</h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 mt-6">{t('notFound.desc')}</p>
          <AlienButton variant="primary" to="/" onClick={() => trackEvent('cta_click', { cta: 'not_found_home', page: '404' })} className="!px-8 !py-3 !text-sm">
            <Home className="h-4 w-4" /> {t('notFound.home')}
          </AlienButton>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

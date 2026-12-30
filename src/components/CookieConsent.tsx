import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { onOpenCookieSettings, readConsent, writeConsent } from '@/lib/consent';
import { useLanguage } from '@/i18n/LanguageContext';

const CookieConsent = () => {
  const { t } = useLanguage();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Nothing to ask if the visitor already chose (or storage is blocked, in
    // which case `readConsent` reports 'unset' and we ask again this session).
    if (readConsent() !== 'unset') return;
    const timer = setTimeout(() => setShowBanner(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => onOpenCookieSettings(() => setShowBanner(true)), []);

  const handleAccept = () => {
    writeConsent('accepted');
    setShowBanner(false);
  };

  const handleDecline = () => {
    writeConsent('declined');
    setShowBanner(false);
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4"
        >
          <div className="container mx-auto max-w-6xl">
            <div className="bg-alien-space-dark/95 backdrop-blur-md border-2 border-alien-gold/30 rounded-xl p-6 shadow-2xl">
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                {/* Icon and Message */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-2 bg-alien-gold/20 rounded-lg flex-shrink-0">
                    <Cookie className="h-6 w-6 text-alien-gold" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-alien-gold font-bold font-nasalization mb-2">
                      {t('cookie.title')}
                    </h3>
                    <p className="text-gray-200 text-sm font-[Exo] leading-relaxed">
                      {t('cookie.desc')}{' '}
                      <Link 
                        to="/privacy-policy" 
                        className="text-alien-gold hover:text-alien-gold-light underline"
                        onClick={() => setShowBanner(false)}
                      >
                        {t('cookie.learnMore')}
                      </Link>
                    </p>
                    <div
                      role="note"
                      className="mt-3 border-l-2 border-amber-400/70 bg-amber-400/10 px-3 py-2 text-xs text-amber-100 font-[Exo] leading-relaxed"
                    >
                      {t('cookie.warning')}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 w-full lg:w-auto lg:flex-shrink-0">
                  <Button
                    onClick={handleDecline}
                    variant="outline"
                    className="flex-1 lg:flex-none border-alien-gold/50 text-alien-gold hover:bg-alien-gold/10 hover:border-alien-gold font-[Exo]"
                  >
                    {t('cookie.decline')}
                  </Button>
                  <Button
                    onClick={handleAccept}
                    className="flex-1 lg:flex-none bg-alien-gold text-alien-space-dark hover:bg-alien-gold-light font-[Exo] font-semibold"
                  >
                    {t('cookie.accept')}
                  </Button>
                </div>

                {/* Close Button */}
                <button
                  onClick={handleDecline}
                  className="absolute top-3 right-3 lg:relative lg:top-0 lg:right-0 p-1 text-gray-400 hover:text-alien-gold transition-colors"
                  aria-label={t('cookie.close')}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import { trackEvent } from '@/lib/analytics';
import { dapps } from '@/data/ecosystem';
import { useLanguage } from '@/i18n/LanguageContext';

interface OwnEcosystemSectionProps {
  /** Varies the copy and layout emphasis per page. */
  variant?: 'home' | 'about' | 'alien-trip' | 'academy' | 'clubs' | 'conetworking';
  className?: string;
}

const OwnEcosystemSection: React.FC<OwnEcosystemSectionProps> = ({
  variant = 'home',
  className = '',
}) => {
  const { t } = useLanguage();
  const title = {
    home: 'Our Own Ecosystem',
    about: 'More Than a DAO: Our Own Products',
    'alien-trip': 'Built on the Journey: Our dApps',
    academy: 'Powering Your Learning: Our dApps',
    clubs: 'Member Perks: Our dApps',
    conetworking: 'Build With Us: Our dApps',
  }[variant];

  const intro = {
    home: 'Four in-house dApps, one token and NFT collections with real utilities — everything connected inside the DAO.',
    about: 'The DAO runs on its own products: a token, NFT collections with real benefits, an in-house AI and four dApps.',
    'alien-trip': 'The journey materialized: four dApps and a token that connect every step of the roadmap.',
    academy: 'The same ecosystem you learn about is the one you can use: certifications, trading and AI, all in-house.',
    clubs: 'Your membership pays off: token and NFT utilities apply across every club and partner.',
    conetworking: 'The tools of the network: use them to collaborate, trade and build with other members.',
  }[variant];
  const localizedTitle =
    variant === 'home' || variant === 'academy' || variant === 'clubs' || variant === 'conetworking'
      ? t(`own.${variant}.title`)
      : title;
  const localizedIntro =
    variant === 'home' || variant === 'academy' || variant === 'clubs' || variant === 'conetworking'
      ? t(`own.${variant}.intro`)
      : intro;

  return (
    <section className={`af-hairline relative py-12 md:py-16 ${className}`}>
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, margin: '-80px' }}
          className="mb-8 md:mb-12"
        >
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <AlienTag color="gold">{t('own.dapps')}</AlienTag>
            <AlienTag color="green">A₿TC</AlienTag>
            <AlienTag color="muted">{t('own.nft')}</AlienTag>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-nasalization text-alien-green tracking-tight af-heading-underline inline-block">
            {localizedTitle}
          </h2>
          <p className="af-prose af-prose-dim max-w-2xl mt-4 text-sm">{localizedIntro}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-t border-af-border-hairline">
          {dapps.map((dapp, index) => {
            const dappType = t(`own.dapp.${dapp.id}.type`);
            return (
            <motion.div
              key={dapp.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="border-r border-b border-af-border-hairline p-5 md:p-6 bg-af-surface/20 hover:bg-af-surface/40 transition-colors"
            >
              <div className="flex items-start gap-4 h-full">
                <div className="w-14 h-14 rounded-full border border-af-border bg-white flex-shrink-0 flex items-center justify-center overflow-hidden p-1.5">
                  <img
                    src={dapp.image}
                    alt={`${dapp.name} — ${dappType} of AlienFlowSpace DAO`}
                    className="w-full h-full object-contain rounded-full"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-lg font-bold font-nasalization text-alien-gold">{dapp.name}</h3>
                    <span className="text-[11px] font-nasalization uppercase tracking-wider text-af-text-muted/60 border border-af-border-hairline px-2 py-0.5">
                      {dappType}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed mb-2">{t(`own.dapp.${dapp.id}.desc`)}</p>
                  <p className="text-xs text-alien-green/80 leading-relaxed mb-3">{t(`own.dapp.${dapp.id}.utility`)}</p>
                  <a
                    href={dapp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('outbound_click', { partner: dapp.name, host: 'alienflow.space', page: variant, source: 'ecosystem' })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-nasalization uppercase tracking-wider text-af-text-muted hover:text-alien-green transition-colors"
                  >
                    {t('own.visit').replace('{name}', dapp.name)} <ArrowRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default OwnEcosystemSection;

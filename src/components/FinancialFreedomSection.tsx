import React from 'react';
import { motion } from 'framer-motion';
import {
  Shield, TrendingUp, Lock, Zap, Sparkles, ShoppingCart, Wand2, ArrowRight
} from 'lucide-react';
import AlienModule from '@/components/alien/AlienModule';
import AlienTag from '@/components/alien/AlienTag';
import { spotlightMove } from '@/lib/spotlight';
import { useLanguage } from '@/i18n/LanguageContext';
import { richText } from '@/i18n/rich';

const progressionSteps = [
  'home.fin.p1',
  'home.fin.p2',
  'home.fin.p3',
  'home.fin.p4',
  'home.fin.p5',
];

const FinancialFreedomSection = () => {
  const { t } = useLanguage();
  return (
    <section className="af-hairline relative py-12 md:py-16">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-7xl mx-auto">

          {/* Section header — centered */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, margin: '-80px' }}
            className="mb-10 text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
              <AlienTag color="gold">{t('home.fin.tag1')}</AlienTag>
              <AlienTag color="muted">{t('home.fin.tag2')}</AlienTag>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-alien-gold font-nasalization tracking-tight af-heading-underline inline-block">
              ₿£€$
            </h2>
            <p className="af-prose text-lg text-alien-green mt-4">
              {t('home.fin.subtitle')}
            </p>
          </motion.div>

          {/* Progression bar: centered */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, margin: '-80px' }}
            className="flex items-center justify-center gap-1 md:gap-2 mb-12 flex-wrap"
          >
            {progressionSteps.map((step, i) => (
              <React.Fragment key={step}>
                <span className="af-tag !text-[11px] !py-1 !px-2.5">{t(step)}</span>
                {i < progressionSteps.length - 1 && (
                  <span className="text-af-text-muted/30 text-xs">→</span>
                )}
              </React.Fragment>
            ))}
          </motion.div>

          {/* A.BTC Token Highlight — flat module */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, margin: '-80px' }}
            className="mb-10"
          >
            <AlienModule hoverColor="gold" className="!p-6 md:!p-8">
              <div className="relative z-10">
                <h3 className="text-2xl md:text-3xl font-bold text-alien-gold font-nasalization mb-1">
                  A₿tc
                </h3>
                <p className="af-prose text-xs text-alien-green mb-4">
                  {t('home.fin.latin')}
                </p>
                <p className="text-sm text-gray-300 mb-5 max-w-3xl leading-relaxed">
                  {richText(
                    t('home.fin.abtc.desc'),
                    'text-alien-green font-semibold',
                    'text-alien-gold font-semibold',
                  )}
                </p>
                <div className="inline-flex items-center gap-3 border border-alien-green/30 px-4 py-2 rounded-full">
                  <a href="https://bitcoin.org" target="_blank" rel="noopener noreferrer" className="flex items-center">
                    <img src="/lovable-uploads/coins/btc.png" alt="Bitcoin" className="h-5 w-5 rounded-full" loading="lazy" decoding="async" />
                  </a>
                  <span className="text-alien-green font-semibold text-sm font-nasalization">{t('home.fin.backed')}</span>
                  <span className="text-gray-400">·</span>
                  <span className="text-alien-gold font-semibold text-sm font-nasalization">{t('home.fin.interoperable')}</span>
                </div>
              </div>
            </AlienModule>
          </motion.div>

          {/* Main Features — two flat modules side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 mb-10 border-l border-t border-af-border-hairline">
            {/* Impartial Money */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true, margin: '-80px' }}
              onMouseMove={spotlightMove}
              className="af-spotlight border-r border-b border-af-border-hairline p-6 md:p-8 bg-af-surface/20 hover:bg-af-surface/40 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <Shield className="h-6 w-6 text-alien-gold" />
                <div>
                  <h3 className="text-xl font-bold text-alien-gold font-nasalization">{t('home.fin.impartial.title')}</h3>
                  <span className="text-xs text-alien-green font-nasalization">{t('home.fin.impartial.subtitle')}</span>
                </div>
              </div>
              <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                {t('home.fin.impartial.desc')}
              </p>
              <div className="space-y-2">
                {[
                  'home.fin.impartial.b1',
                  'home.fin.impartial.b2',
                  'home.fin.impartial.b3'
                ].map((itemKey, i) => (
                  <div key={i} className="flex items-start gap-2.5 border-b border-af-border-hairline pb-2">
                    <span className="af-status-dot bg-alien-green mt-1.5 flex-shrink-0" />
                    <p className="text-sm text-gray-200">{t(itemKey)}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Decentralized Currencies */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true, margin: '-80px' }}
              onMouseMove={spotlightMove}
              className="af-spotlight border-r border-b border-af-border-hairline p-6 md:p-8 bg-af-surface/20 hover:bg-af-surface/40 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="h-6 w-6 text-alien-green" />
                <div>
                  <h3 className="text-xl font-bold text-alien-gold font-nasalization">{t('home.fin.currencies.title')}</h3>
                  <span className="text-xs text-alien-gold font-nasalization">{t('home.fin.currencies.subtitle')}</span>
                </div>
              </div>
              <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                {t('home.fin.currencies.desc')}
              </p>
              <div className="space-y-2">
                {[
                  'home.fin.currencies.b1',
                  'home.fin.currencies.b2',
                  'home.fin.currencies.b3'
                ].map((itemKey, i) => (
                  <div key={i} className="flex items-start gap-2.5 border-b border-af-border-hairline pb-2">
                    <span className="af-status-dot bg-alien-gold mt-1.5 flex-shrink-0" />
                    <p className="text-sm text-gray-200">{t(itemKey)}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Wealth Security Statement — full width flat module */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, margin: '-80px' }}
            className="mb-10"
          >
            <div className="border border-af-border p-6 md:p-8 bg-af-surface/30">
              <div className="flex items-start gap-4">
                <Lock className="h-6 w-6 text-alien-gold flex-shrink-0 mt-1" />
                <p className="text-base md:text-lg text-gray-100 leading-relaxed">
                  {richText(
                    t('home.fin.wealth.desc'),
                    'text-alien-gold font-bold',
                    'text-alien-green font-bold',
                  )}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Instant Access: Experiences / Products / Services — three flat routes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, margin: '-80px' }}
          >
            <div className="border border-af-border bg-af-surface/20 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <Zap className="h-6 w-6 text-alien-gold" />
                <h3 className="text-xl md:text-2xl font-bold text-alien-green font-nasalization">
                  {t('home.fin.access.title')}
                </h3>
              </div>
              <p className="text-sm text-gray-300 mb-6 max-w-3xl leading-relaxed">
                {richText(
                  t('home.fin.access.desc'),
                  'text-alien-gold font-bold',
                  'text-alien-green font-bold',
                )}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
                {/* Experiences */}
                <div className="border-r border-b border-af-border-hairline p-5 hover:bg-alien-gold/5 transition-colors group">
                  <Sparkles className="h-7 w-7 text-alien-gold mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="text-alien-gold font-bold text-base mb-2 font-nasalization uppercase tracking-wider">{t('home.fin.exp.title')}</h4>
                  <p className="text-sm text-gray-300 leading-relaxed">{t('home.fin.exp.desc')}</p>
                </div>
                {/* Products */}
                <div className="border-r border-b border-af-border-hairline p-5 hover:bg-alien-green/5 transition-colors group">
                  <ShoppingCart className="h-7 w-7 text-alien-green mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="text-alien-gold font-bold text-base mb-2 font-nasalization uppercase tracking-wider">{t('home.fin.prod.title')}</h4>
                  <p className="text-sm text-gray-300 leading-relaxed">{t('home.fin.prod.desc')}</p>
                </div>
                {/* Services */}
                <div className="border-r border-b border-af-border-hairline p-5 hover:bg-alien-green/5 transition-colors group">
                  <Wand2 className="h-7 w-7 text-alien-green mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="text-alien-gold font-bold text-base mb-2 font-nasalization uppercase tracking-wider">{t('home.fin.serv.title')}</h4>
                  <p className="text-sm text-gray-300 leading-relaxed">{t('home.fin.serv.desc')}</p>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default FinancialFreedomSection;

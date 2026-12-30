import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Shield, Users, Box, BarChart4, Zap, ArrowRight } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import { spotlightMove } from '@/lib/spotlight';
import { useLanguage } from '@/i18n/LanguageContext';

const features = [
  { icon: <Box className="h-6 w-6" />, key: 'f1' },
  { icon: <Globe className="h-6 w-6" />, key: 'f2' },
  { icon: <Zap className="h-6 w-6" />, key: 'f3' },
  { icon: <Users className="h-6 w-6" />, key: 'f4' },
  { icon: <Shield className="h-6 w-6" />, key: 'f5' },
  { icon: <BarChart4 className="h-6 w-6" />, key: 'f6' },
];

const FeaturesSection = () => {
  const { t } = useLanguage();
  return (
    <section className="af-hairline relative py-12 md:py-16">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, margin: '-80px' }}
          className="mb-8 md:mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <AlienTag color="green">{t('home.features.tag1')}</AlienTag>
            <AlienTag color="muted">{t('home.features.tag2')}</AlienTag>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-nasalization text-alien-green tracking-tight af-heading-underline inline-block">
            {t('home.features.title')}
          </h2>
          <p className="af-prose af-prose-dim max-w-2xl mt-4 text-sm">
            {t('home.features.intro')}
          </p>
        </motion.div>

        {/* Grid of flat modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true, margin: '-80px' }}
              onMouseMove={spotlightMove}
              className="af-spotlight border-r border-b border-af-border-hairline p-5 md:p-6 bg-af-surface/20 hover:bg-af-surface/40 transition-colors duration-200 group"
            >
              {/* Number label */}
              <span className="font-nasalization text-[11px] tracking-[0.2em] text-af-text-muted/40 mb-3 block">
                {String(index + 1).padStart(2, '0')}
              </span>

              {/* Icon */}
              <div className="text-alien-gold group-hover:text-alien-green transition-colors mb-4">
                {feature.icon}
              </div>

              {/* Title */}
              <h3 className="text-lg font-nasalization text-alien-gold group-hover:text-alien-green transition-colors mb-2">
                {t(`home.features.${feature.key}.t`)}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-300 leading-relaxed">
                {t(`home.features.${feature.key}.d`)}
              </p>

              {/* Bottom border accent on hover */}
              <div className="mt-4 h-px w-full bg-af-border-hairline group-hover:bg-alien-green/40 transition-colors" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

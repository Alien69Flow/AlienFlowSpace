import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import AlienTag from '@/components/alien/AlienTag';
import { spotlightMove } from '@/lib/spotlight';
import { spaces } from '@/data/spaces';
import { useLanguage } from '@/i18n/LanguageContext';
import { trackEvent } from '@/lib/analytics';

const ExploreSpacesSection = () => {
  const { t } = useLanguage();
  const spacesData = spaces.map((s) => {
    const titleKey =
      s.id === 'academy' ? 'nav.academy' : s.id === 'clubs' ? 'nav.clubs' : 'nav.conetworking';
    const title = t(titleKey);
    return {
      id: s.id,
      title,
      verb: t(`home.explore.${s.id}.verb`),
      description: t(`home.explore.${s.id}.desc`),
      icon: <img src={s.icon} alt={title} className="h-10 w-10 object-contain" />,
      link: s.link,
      partners: s.partners,
    };
  });

  return (
    <section
      className="af-hairline relative py-12 md:py-16"
      data-section="explore-spaces"
    >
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
            <AlienTag color="gold">{t('home.explore.tag1')}</AlienTag>
            <AlienTag color="muted">{t('home.explore.tag2')}</AlienTag>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-nasalization text-alien-green tracking-tight af-heading-underline inline-block">
            {t('home.explore.title')}
          </h2>
          <p className="af-prose af-prose-dim max-w-2xl mt-4 text-sm">
            {t('home.explore.intro')}
          </p>
        </motion.div>

        {/* Three portal cards — flat, unified system */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
          {spacesData.map((space, index) => (
            <motion.div
              key={space.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true, margin: '-80px' }}
              onMouseMove={spotlightMove}
              className="af-spotlight border-r border-b border-af-border-hairline p-6 md:p-8 bg-af-surface/20 hover:bg-af-surface/40 transition-colors duration-200 flex flex-col"
            >
              {/* Top row: logo + partner tag */}
              <div className="flex items-center justify-between mb-5">
                <div className="p-2 border border-af-border">
                  {space.icon}
                </div>
                <AlienTag color="green">
                  {t('home.explore.partners').replace('{count}', String(space.partners))}
                </AlienTag>
              </div>

              {/* Title + verb */}
              <h3 className="text-2xl font-bold text-alien-gold font-nasalization mb-1">
                {space.title}
              </h3>
              <span className="text-xs font-nasalization tracking-[0.2em] uppercase text-alien-green mb-4">
                {space.verb}
              </span>

              {/* Description */}
              <p className="text-sm text-gray-300 leading-relaxed mb-6 flex-grow">
                {space.description}
              </p>

              {/* Enter link */}
              <Link
                to={space.link}
                onClick={() => trackEvent('cta_click', { cta: 'explore_space', page: 'home', space: space.title })}
                className="af-pill af-pill-outline text-alien-gold hover:text-alien-green !text-xs self-start"
              >
                {t('home.explore.enter').replace('{name}', space.title)}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExploreSpacesSection;

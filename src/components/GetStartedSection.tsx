import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { GraduationCap, Users, Vote, ArrowRight } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import { spotlightMove } from '@/lib/spotlight';
import { useLanguage } from '@/i18n/LanguageContext';
import { trackEvent } from '@/lib/analytics';

/**
 * Orientation for first-time visitors. The rest of the home page assumes the
 * reader already knows what a DAO is and which space to enter; this section
 * answers "what do I actually do now?" in three concrete steps.
 */

const steps = [
  {
    num: '01',
    icon: <GraduationCap className="h-5 w-5 text-alien-green" />,
    titleKey: 'home.start.s1.t',
    bodyKey: 'home.start.s1.b',
    ctaKey: 'home.start.s1.c',
    href: '/academy',
  },
  {
    num: '02',
    icon: <Users className="h-5 w-5 text-alien-gold" />,
    titleKey: 'home.start.s2.t',
    bodyKey: 'home.start.s2.b',
    ctaKey: 'home.start.s2.c',
    href: '/clubs',
  },
  {
    num: '03',
    icon: <Vote className="h-5 w-5 text-alien-green" />,
    titleKey: 'home.start.s3.t',
    bodyKey: 'home.start.s3.b',
    ctaKey: 'home.start.s3.c',
    href: '#participate',
  },
];

const GetStartedSection = () => {
  const { t } = useLanguage();
  return (
    <section
      className="af-hairline relative py-12 md:py-16"
      data-section="get-started"
      id="get-started"
    >
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, margin: '-80px' }}
          className="mb-8 md:mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <AlienTag color="green">{t('home.start.tag1')}</AlienTag>
            <AlienTag color="muted">{t('home.start.tag2')}</AlienTag>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-nasalization text-alien-green tracking-tight af-heading-underline inline-block">
            {t('home.start.title')}
          </h2>
          <p className="af-prose af-prose-dim max-w-2xl mt-4">{t('home.start.intro')}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
          {steps.map((step, index) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true, margin: '-80px' }}
              onMouseMove={spotlightMove}
              className="af-spotlight border-r border-b border-af-border-hairline p-6 md:p-8 bg-af-surface/20 hover:bg-af-surface/40 transition-colors duration-200 flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="font-nasalization text-[11px] tracking-[0.2em] text-af-text-muted/60">
                  {t('home.start.step').replace('{num}', step.num)}
                </span>
                {step.icon}
              </div>

              <h3 className="text-xl font-nasalization text-alien-gold mb-3">
                {t(step.titleKey)}
              </h3>

              <p className="af-prose text-sm flex-grow mb-6">{t(step.bodyKey)}</p>

              {step.href.startsWith('#') ? (
                <a
                  href={step.href}
                  onClick={() => trackEvent('cta_click', { cta: `get_started_${step.num}`, page: 'home' })}
                  className="af-pill af-pill-outline text-alien-gold hover:text-alien-green !text-xs self-start"
                >
                  {t(step.ctaKey)} <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link
                  to={step.href}
                  onClick={() => trackEvent('cta_click', { cta: `get_started_${step.num}`, page: 'home' })}
                  className="af-pill af-pill-outline text-alien-gold hover:text-alien-green !text-xs self-start"
                >
                  {t(step.ctaKey)} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GetStartedSection;

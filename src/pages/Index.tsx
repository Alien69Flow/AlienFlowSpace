import React from 'react';
import CinematicParticles from '@/components/CinematicParticles';
import CinematicCursor from '@/components/CinematicCursor';
import Hero from '@/components/Hero';
import GetStartedSection from '@/components/GetStartedSection';
import FinancialFreedomSection from '@/components/FinancialFreedomSection';
import ExploreSpacesSection from '@/components/ExploreSpacesSection';
import StatsSection from '@/components/StatsSection';
import EcosystemSection from '@/components/EcosystemSection';
import OwnEcosystemSection from '@/components/OwnEcosystemSection';
import FeaturesSection from '@/components/FeaturesSection';
import ParticipationSection from '@/components/ParticipationSection';
import NewsletterSubscription from '@/components/NewsletterSubscription';
import SceneDivider from '@/components/SceneDivider';
import { useLanguage } from '@/i18n/LanguageContext';

const Index: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="relative z-10 min-h-screen bg-alien-space-dark/10">
      {/* Cinematic particle system — nebula, warp streaks, depth stars */}
      <CinematicParticles />

      {/* Custom cursor — dot + magnetic ring, desktop only */}
      <CinematicCursor />

      {/* Hero with parallax depth layers */}
      <div className="relative pt-0 sm:pt-10">
        <Hero />
      </div>

      <SceneDivider label={t('home.div.getStarted')} />
      <GetStartedSection />

      <SceneDivider label={t('home.div.access')} />
      <FinancialFreedomSection />

      <SceneDivider label={t('home.div.explore')} />
      <ExploreSpacesSection />

      <SceneDivider label={t('home.div.treasury')} />
      <StatsSection />

      <SceneDivider label={t('home.div.ecosystem')} />
      <EcosystemSection />

      <SceneDivider label={t('home.div.products')} />
      <OwnEcosystemSection variant="home" />

      <SceneDivider label={t('home.div.features')} />
      <FeaturesSection />

      <SceneDivider label={t('home.div.participate')} />
      <ParticipationSection />

      <SceneDivider />

      <div className="py-12 md:py-16 px-4 af-hairline">
        <div className="max-w-lg mx-auto">
          <NewsletterSubscription />
        </div>
      </div>
    </div>
  );
};

export default Index;

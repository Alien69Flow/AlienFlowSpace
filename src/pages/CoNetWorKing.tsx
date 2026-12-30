import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Network, TrendingUp, Shield, Coins, Sprout, Pickaxe, Layers, Dna, FlaskConical, Gamepad2, Database, Zap, Leaf, Building, Users, Landmark, Globe, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import DAODashboard from '@/components/DAODashboard';
import MarketDashboard from '@/components/MarketDashboard';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import { conetworkingPartnerCategories } from '@/data/conetworking';
import { conetworkingPartnerCount } from '@/data/partners';
import OwnEcosystemSection from '@/components/OwnEcosystemSection';
import PartnerWall from '@/components/PartnerWall';
import PartnerLogo from '@/components/PartnerLogo';
import ReportBrokenLink from '@/components/ReportBrokenLink';
import CommunityProfiles from '@/components/CommunityProfiles';
import { communityPlatforms } from '@/data/communityPlatforms';
import { jumpToClubFromHash } from '@/lib/clubAnchor';
import { hostLabel, isAffiliateUrl, withAffiliate } from '@/lib/affiliate';
import { trackEvent } from '@/lib/analytics';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatNumber } from '@/lib/format';

type ServiceProps = { title: string; description: string; icon: React.ReactNode };

const ARAGON_DAO_URL = 'https://app.aragon.org/dao/polygon-mainnet/0xCA497d631DB260ebFFF4bA71AEAc3201ae972a77/dashboard';

const ServiceCard = ({ service, index }: { service: ServiceProps; index: number }) => (
  <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
    className="border-r border-b border-af-border-hairline p-5 bg-af-surface/20 hover:bg-af-surface/40 transition-colors">
    <div className="p-3 border border-af-border mb-4 inline-flex">{service.icon}</div>
    <h3 className="text-alien-gold font-nasalization text-base mb-2">{service.title}</h3>
    <p className="text-gray-300 text-sm leading-relaxed">{service.description}</p>
  </motion.div>
);

const CoNetWorKing: React.FC = () => {
  const { t, lang, tr } = useLanguage();
  // Llegar con #categoria (enlace compartido, botón atrás) deja el título
  // justo debajo de la barra del índice, igual que al pulsar el índice.
  useEffect(() => {
    const jumpToHash = () => {
      jumpToClubFromHash();
    };
    jumpToHash();
    window.addEventListener('hashchange', jumpToHash);
    return () => window.removeEventListener('hashchange', jumpToHash);
  }, []);

  const services: ServiceProps[] = [
    { title: t('cw.s.amm.t'), description: t('cw.s.amm.d'), icon: <TrendingUp className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.biofi.t'), description: t('cw.s.biofi.d'), icon: <Dna className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.defi.t'), description: t('cw.s.defi.d'), icon: <Shield className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.desci.t'), description: t('cw.s.desci.d'), icon: <FlaskConical className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.dual.t'), description: t('cw.s.dual.d'), icon: <Layers className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.farming.t'), description: t('cw.s.farming.d'), icon: <Sprout className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.gamefi.t'), description: t('cw.s.gamefi.d'), icon: <Gamepad2 className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.ipfs.t'), description: t('cw.s.ipfs.d'), icon: <Database className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.mining.t'), description: t('cw.s.mining.d'), icon: <Pickaxe className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.qfs.t'), description: t('cw.s.qfs.d'), icon: <Zap className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.refi.t'), description: t('cw.s.refi.d'), icon: <Leaf className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.rwa.t'), description: t('cw.s.rwa.d'), icon: <Building className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.socialfi.t'), description: t('cw.s.socialfi.d'), icon: <Users className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.staking.t'), description: t('cw.s.staking.d'), icon: <Coins className="h-6 w-6 text-alien-gold" /> },
    { title: t('cw.s.tradfi.t'), description: t('cw.s.tradfi.d'), icon: <Landmark className="h-6 w-6 text-alien-gold" /> }
  ];

  const communityRoles = [
    { icon: <Layers className="h-5 w-5 text-alien-green" />, title: t('cw.r1.t'), text: t('cw.r1.x') },
    { icon: <Zap className="h-5 w-5 text-alien-green" />, title: t('cw.r2.t'), text: t('cw.r2.x') },
    { icon: <FlaskConical className="h-5 w-5 text-alien-green" />, title: t('cw.r3.t'), text: t('cw.r3.x') },
    { icon: <Globe className="h-5 w-5 text-alien-green" />, title: t('cw.r4.t'), text: t('cw.r4.x') },
    { icon: <Shield className="h-5 w-5 text-alien-green" />, title: t('cw.r5.t'), text: t('cw.r5.x') },
    { icon: <Building className="h-5 w-5 text-alien-green" />, title: t('cw.r6.t'), text: t('cw.r6.x') }
  ];

  // Fila de datos de la red. Las tres primeras cifras son editables; actualízalas
  // cuando tengas métricas reales. La última sale del catálogo de socios.
  const networkStats = [
    { label: t('cw.stat.countries'), value: '195', change: t('cw.stat.members'), icon: Globe, isPlanet: true },
    { label: t('cw.stat.storage'), value: '161 YB', change: t('cw.stat.available'), icon: Database },
    { label: t('cw.stat.nodes'), value: formatNumber(47293, lang), change: '+2.8%', icon: Network },
    { label: t('cw.stat.platforms'), value: formatNumber(conetworkingPartnerCount, lang), change: t('cw.stat.categories').replace('{count}', String(conetworkingPartnerCategories.length)), icon: Layers }
  ];

  const governanceItems = [
    { icon: <Users className="h-5 w-5 text-alien-green" />, title: t('cw.g1.t'), text: t('cw.g1.x') },
    { icon: <Landmark className="h-5 w-5 text-alien-green" />, title: t('cw.g2.t'), text: t('cw.g2.x') },
    { icon: <Network className="h-5 w-5 text-alien-green" />, title: t('cw.g3.t'), text: t('cw.g3.x') },
    { icon: <Zap className="h-5 w-5 text-alien-green" />, title: t('cw.g4.t'), text: t('cw.g4.x') }
  ];

  const proposalItems = [
    { icon: <TrendingUp className="h-5 w-5 text-alien-green" />, title: t('cw.p1.t'), text: t('cw.p1.x') },
    { icon: <Coins className="h-5 w-5 text-alien-green" />, title: t('cw.p2.t'), text: t('cw.p2.x') },
    { icon: <Globe className="h-5 w-5 text-alien-green" />, title: t('cw.p3.t'), text: t('cw.p3.x') },
    { icon: <Sprout className="h-5 w-5 text-alien-green" />, title: t('cw.p4.t'), text: t('cw.p4.x') }
  ];
  const tokenBanner = t('cw.tokenBanner').split('{token}');

  return (
    <div className="min-h-screen pb-16">
      <div className="container mx-auto px-4 pt-12 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 border border-alien-gold/40 mb-6">
              <img src="/lovable-uploads/CoNetWorKingLogo.png" alt={tr("CoNetWorKing — DeFi services and DEX platform")} className="h-14 w-14 object-contain" />
            </div>
            <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
              <AlienTag color="green">{t('cw.connect')}</AlienTag>
              <AlienTag color="muted">DAO | DAPP | DEX</AlienTag>
            </div>
            <h1 className="md:text-6xl font-bold text-alien-green mb-6 font-nasalization af-heading-underline inline-block text-4xl glow-pulse-entry">CoNetWorKing</h1>
            <p className="text-xl text-alien-gold max-w-3xl mx-auto leading-relaxed">{t('cw.subtitle')}</p>
          </div>

          <MarketDashboard />

          {/* Network Stats */}
          <div className="mb-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border-l border-t border-af-border-hairline">
              {networkStats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="border-r border-b border-af-border-hairline p-6 text-center bg-af-surface/20 hover:bg-af-surface/40 transition-colors">
                    {stat.isPlanet ? (
                      <div className="relative w-20 h-20 mx-auto mb-4">
                        <img src="/lovable-uploads/planet-earth.jpg" alt={t('pd.planetEarth')} className="w-full h-full object-cover rounded-full" loading="lazy" decoding="async" />
                      </div>
                    ) : (
                      <IconComponent className="h-7 w-7 text-alien-green mx-auto mb-4" />
                    )}
                    <div className="text-2xl font-bold text-alien-gold font-nasalization mb-1">{stat.value}</div>
                    <div className="text-gray-300 text-sm mb-1">{stat.label}</div>
                    <div className="text-alien-green text-xs">{stat.change}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Services */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="gold">{t('cw.services')}</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-6 font-nasalization af-heading-underline inline-block">DAO | DAPP | DEX</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
              {services.map((service, index) => <ServiceCard key={index} service={service} index={index} />)}
            </div>
          </div>

          {/* DAO Section */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="green">{t('cw.govTag')}</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-6 font-nasalization af-heading-underline inline-block">{t('cw.daoTitle')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-t border-af-border-hairline mb-6">
              {/* Governance */}
              <div className="border-r border-b border-af-border-hairline p-6 bg-af-surface/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 border border-af-border"><Shield className="h-6 w-6 text-alien-gold" /></div>
                  <h3 className="text-xl font-nasalization text-alien-gold">{t('cw.govTitle')}</h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">{t('cw.govDesc')}</p>
                <div className="space-y-2">
                  {governanceItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 border border-af-border-hairline hover:border-af-border transition-colors">
                      {item.icon}
                      <div>
                        <h4 className="text-alien-gold font-nasalization text-sm mb-0.5">{item.title}</h4>
                        <p className="text-gray-400 text-xs">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Proposals */}
              <div className="border-r border-b border-af-border-hairline p-6 bg-af-surface/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 border border-af-border"><Zap className="h-6 w-6 text-alien-gold" /></div>
                  <h3 className="text-xl font-nasalization text-alien-gold">{t('cw.propTitle')}</h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">{t('cw.propDesc')}</p>
                <div className="space-y-2">
                  {proposalItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 border border-af-border-hairline hover:border-af-border transition-colors">
                      {item.icon}
                      <div>
                        <h4 className="text-alien-gold font-nasalization text-sm mb-0.5">{item.title}</h4>
                        <p className="text-gray-400 text-xs">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 space-y-2">
                  <div className="flex flex-col lg:flex-row gap-2">
                    {/* Governance lives on Aragon: both buttons open the real DAO
                        app instead of being disabled. En pantallas medianas se
                        apilan para que el texto quepa en una línea; si aun así
                        parte, crecen en alto en vez de quedarse con la altura
                        fija y el texto pegado al borde. */}
                    <Button
                      asChild
                      title={t('cw.viewProposalsTip')}
                      className="flex-1 bg-alien-gold text-af-bg font-nasalization text-xs h-auto min-h-9 py-2 leading-snug [white-space:normal]"
                      style={{ borderRadius: 0 }}
                    >
                      <a href={ARAGON_DAO_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'conetworking_view_proposals', page: 'conetworking' })} className="inline-flex items-center justify-center gap-1.5">
                        {t('cw.viewProposals')}
                        <ExternalLink className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
                      </a>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      title={t('cw.createProposalTip')}
                      className="flex-1 border-af-border text-alien-green font-nasalization text-xs h-auto min-h-9 py-2 leading-snug [white-space:normal]"
                      style={{ borderRadius: 0 }}
                    >
                      <a href={ARAGON_DAO_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'conetworking_create_proposal', page: 'conetworking' })} className="inline-flex items-center justify-center gap-1.5">
                        {t('cw.createProposal')}
                        <ExternalLink className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                  <div className="flex flex-col lg:flex-row gap-2">
                    <Button asChild className="w-full flex-1 bg-af-surface/40 border border-af-border text-alien-gold hover:bg-af-surface/60 font-nasalization text-xs h-9" style={{ borderRadius: 0 }}>
                      <Link to="/alien-trip" onClick={() => trackEvent('cta_click', { cta: 'conetworking_view_alientrip', page: 'conetworking' })}>{t('cw.viewAlienTrip')}</Link>
                    </Button>
                    <Button asChild className="w-full flex-1 bg-af-surface/40 border border-af-border text-alien-green hover:bg-af-surface/60 font-nasalization text-xs h-9" style={{ borderRadius: 0 }}>
                      <a href="https://alienflowspace.gitbook.io/DAO" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'conetworking_read_docs', page: 'conetworking' })}>{t('cw.readDocs')}</a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <DAODashboard />
            <div className="border border-alien-gold/30 bg-af-surface/20 p-5 mt-6 text-center">
              <p className="text-gray-300 text-sm leading-relaxed">
                {tokenBanner[0]}<span className="text-alien-gold font-nasalization">A₿TC</span>{tokenBanner[1]}
              </p>
            </div>
          </div>

          {/* Own dApps */}
          <OwnEcosystemSection variant="conetworking" className="mb-12" />

          {/* Partners */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="gold">{t('ac.partnerTag')}</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-2 font-nasalization af-heading-underline inline-block">{t('cw.partnerTitle')}</h2>
            <p className="text-gray-300 mb-8 max-w-3xl">{t('cw.partnerDesc')}</p>

            <PartnerWall categories={conetworkingPartnerCategories} page="conetworking" collapsible />
          </div>

          {/* Global Community */}
          <motion.div id="community-platforms" className="mb-12" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="green">{t('cw.communityTag')}</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-6 font-nasalization af-heading-underline inline-block">{t('cw.communityTitle')}</h2>

            {/* Herramientas de la comunidad: lista de enlaces con logo, nombre y descripción neutral. */}
            <ul className="border border-af-border-hairline divide-y divide-af-border-hairline mb-3">
              {communityPlatforms.map((platform) => {
                const href = withAffiliate(platform.url);
                const affiliate = isAffiliateUrl(href);
                const onClick = () =>
                  trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
                    partner: platform.name,
                    host: hostLabel(href),
                    page: 'conetworking',
                    club: 'Community platforms',
                    source: 'partner',
                  });
                return (
                  <li key={platform.name} className="flex items-stretch bg-af-surface/10 hover:bg-af-surface/30 transition-colors">
                    <a
                      href={href}
                      target="_blank"
                      rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                      onClick={onClick}
                      className="group flex flex-1 min-w-0 items-center gap-4 p-4 transition-colors"
                    >
                      <PartnerLogo
                        name={platform.name}
                        logo={platform.logo}
                        url={platform.url}
                        dark={platform.dark}
                        className="w-12 h-12 border border-af-border"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-alien-gold font-nasalization text-sm group-hover:text-alien-green transition-colors">{platform.name}</span>
                        <span className="block text-gray-300 text-sm leading-relaxed mt-1">{t(platform.descriptionKey)}</span>
                      </span>
                      <ExternalLink className="w-4 h-4 flex-shrink-0 text-af-text-muted group-hover:text-alien-green transition-colors" aria-hidden="true" />
                    </a>
                    <ReportBrokenLink partnerName={platform.name} partnerUrl={platform.url} compact />
                  </li>
                );
              })}
            </ul>
            <p className="text-[11px] leading-relaxed text-gray-400 mb-8">{t('cw.platformsNote')}</p>

            {/* Perfiles reales: el bloque solo aparece cuando hay datos con permiso. */}
            <CommunityProfiles />

            {/* Community roles: real ways to take part, no invented profiles. */}
            <h3 className="text-xl font-bold text-alien-green mb-2 font-nasalization">{t('cw.rolesTitle')}</h3>
            <p className="text-gray-400 text-sm mb-4 max-w-3xl">{t('cw.rolesDesc')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l border-t border-af-border-hairline mb-6">
              {communityRoles.map((role, index) => (
                <div key={index} className="border-r border-b border-af-border-hairline p-5 bg-af-surface/10 hover:bg-af-surface/30 transition-colors flex items-start gap-4">
                  <div className="p-2 border border-af-border flex-shrink-0">{role.icon}</div>
                  <div>
                    <h4 className="text-alien-gold font-nasalization text-sm">{role.title}</h4>
                    <p className="text-gray-400 text-xs mt-1 leading-relaxed">{role.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center mb-8">
              <AlienButton variant="outline" href="https://t.me/AlienFlow" onClick={() => trackEvent('cta_click', { cta: 'conetworking_join_community', page: 'conetworking' })} className="!text-xs">{t('cw.joinCommunity')}</AlienButton>
            </div>

          </motion.div>

          {/* CTA */}
          <div className="border border-af-border bg-af-surface/20 p-8 md:p-10 text-center">
            <Network className="h-12 w-12 text-alien-gold mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-alien-gold mb-3 font-nasalization">{t('cw.ctaTitle')}</h2>
            <p className="text-gray-200 max-w-2xl mx-auto mb-6">{t('cw.ctaDesc')}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <AlienButton variant="primary" to="/alien-trip" onClick={() => trackEvent('cta_click', { cta: 'conetworking_get_started', page: 'conetworking' })} className="!px-8 !py-3 !text-sm">{t('cta.getStarted')}</AlienButton>
              <AlienButton variant="outline" to="/about" onClick={() => trackEvent('cta_click', { cta: 'conetworking_learn_more', page: 'conetworking' })} className="!px-8 !py-3 !text-sm">{t('cw.ctaMore')}</AlienButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoNetWorKing;

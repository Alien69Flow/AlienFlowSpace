import React, { Suspense, lazy, useRef } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Rocket, Star, Clock, ScrollText, BookOpen, PieChart, Coins, Globe, Network } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import LoadingScreen from '@/components/LoadingScreen';
import OwnEcosystemSection from '@/components/OwnEcosystemSection';
import { token, tokenomics as tokenomicsData } from '@/data/ecosystem';
import { trackEvent } from '@/lib/analytics';

const NFTGallery = lazy(() => import('@/components/NFTGallery'));

const AlienTrip: React.FC = () => {
  const { t, tr } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  const roadmapEvents = [
    { quarter: tr("March 2021"), title: tr("First NFT Collection"), description: tr("The journey begins on-chain with our genesis digital collectibles."), details: [tr("Alien69Flow, the first NFT collection, released on OpenSea"), tr("First holders community and collectible perks born")], completed: true, icon: <Coins className="h-5 w-5" /> },
    { quarter: tr("September 2022"), title: tr("Second NFT Collection"), description: tr("The collectibles line expands with new utilities for holders."), details: [tr("Second NFT collection released on OpenSea"), tr("Governance boost, holder drops and partner perks for collectors")], completed: true, icon: <Star className="h-5 w-5" /> },
    { quarter: tr("December 2023"), title: tr("First DAO — Aragon"), description: tr("The community becomes a DAO with on-chain governance on Aragon."), details: [tr("alienflow.space domain established as the home of the ecosystem"), tr("Aragon DAO deployed: proposals, treasury and voting")], completed: true, icon: <Globe className="h-5 w-5" /> },
    { quarter: tr("January 2025"), title: tr("Second DAO — Tron"), description: tr("Governance goes multi-chain with a second DAO on Tron."), details: [tr("Tron DAO deployed"), tr("A₿TC conceived as the single token unifying both DAOs")], completed: true, icon: <Network className="h-5 w-5" /> },
    { quarter: tr("2025"), title: tr("Web Presence & Web3 Domains"), description: tr("The ecosystem consolidates its home across web2 and web3."), details: [tr("Subdomains live: aitor, ace, adex and atrip.alienflow.space"), tr("Web3 domain for the DAO on name services"), tr("Official GitBook documentation published")], completed: true, icon: <Globe className="h-5 w-5" /> },
    { quarter: tr("2026"), title: tr("Ecosystem Integration"), description: tr("All four dApps interconnect with partners across BioFi, DeFi, DePin, DeSci, IPFS, ReFi, RWA and SocialFi."), details: [tr("ACE GameFi & eSports tournaments with token rewards"), tr("ATrip travel card plus all kinds of partners combined with our AI"), tr("ADeX swaps and liquidity pools for the community")], completed: false, icon: <Star className="h-5 w-5" /> },
    { quarter: tr("2027+"), title: tr("Interplanetary Expansion"), description: tr("Cross-chain governance and expansion to additional ecosystems."), details: [tr("Unified cross-chain governance across both DAOs"), tr("Airdrops of valuable CrypTokens and exclusive NFTs"), tr("Quantum-resistant infrastructure deployment")], completed: false, icon: <Rocket className="h-5 w-5" /> }
  ];

  // La nave recorre la línea temporal con el scroll del visitante.
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.75', 'end 0.35'],
  });
  const shipTop = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const shipX = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], ['0px', '14px', '-12px', '12px', '-8px']);
  const shipRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-8, 6, -8]);

  const tokenomics = tokenomicsData;

  return (
    <div className="relative flex flex-col flex-1 pb-16">
      <div className="relative z-10 flex-grow container mx-auto px-4 pt-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-12 py-8">
            <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
              <AlienTag color="green">{tr("ALIENTRIP")}</AlienTag>
              <AlienTag color="muted">{tr("MANIFESTO")}</AlienTag>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-nasalization text-alien-green af-heading-underline inline-block">
              {tr("AlienTrip")}{' '}</h1>
          </div>

          {/* Intro */}
          <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 mb-10 text-center">
            <p className="text-lg md:text-xl leading-relaxed text-gray-300 mb-4">
              {tr("Explore our cosmic journey through the knowledge skills multiverse as we build the next generation of decentralized collaboration together.")}{' '}</p>
            <p className="af-prose text-alien-green text-base mb-6">
              {tr("Join us to enjoy the advantages, benefits and profits of the ecosystem.")}{' '}</p>
            <AlienButton
              variant="primary"
              to="/contact"
              onClick={() => trackEvent('cta_click', { cta: 'alientrip_join_journey', page: 'alien-trip' })}
              className="!px-8 !py-3 !text-sm"
            >
              <Rocket className="h-4 w-4" /> {tr("Join the Journey")}{' '}</AlienButton>
          </div>

          {/* Crypto Mint NFT */}
          <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 mb-10">
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="green">{tr("NFT MINT")}</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-green font-nasalization mb-4 text-center">{tr("Crypto Mint NFT")}</h2>
            <p className="text-alien-gold text-center text-lg mb-6">
              {tr("Secure your place in our cosmic ecosystem by minting an ΔlieπFlΦw $pac€ DAO Passport, granting you early access to all present and future features and governance rights.")}{' '}</p>
            <div className="border border-af-border-hairline p-6 max-w-md mx-auto mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-alien-gold font-nasalization text-sm">{tr("Mint Price")}</span>
                <span className="text-alien-green font-semibold font-nasalization text-sm">{tr("0.08 ₿TC")}</span>
              </div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-alien-gold font-nasalization text-sm">{tr("Total Supply")}</span>
                <span className="text-alien-green font-semibold font-nasalization text-sm">1,618.033</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-alien-gold font-nasalization text-sm">{tr("Minted")}</span>
                <span className="text-alien-green font-semibold font-nasalization text-sm">314.159 / 1,618.033</span>
              </div>
              <div className="w-full bg-af-surface-2/30 h-2 mb-4">
                <div className="bg-alien-gold h-2 transition-all duration-500" style={{ width: '19.4%' }} />
              </div>
            </div>
            <div className="flex justify-center">
              <AlienButton href="https://opensea.io/es/AlienFlowSpace" variant="primary" onClick={() => trackEvent('cta_click', { cta: 'alientrip_mint_passport', page: 'alien-trip' })} className="!px-8 !py-3 !text-sm">
                {tr("Mint Passport on OpenSea")}{' '}</AlienButton>
            </div>
          </div>

          {/* Official Documentation */}
          <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 mb-10 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <BookOpen className="h-7 w-7 text-alien-gold" />
              <h3 className="text-2xl font-semibold text-alien-gold font-nasalization">{tr("Official Documentation")}</h3>
            </div>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              {tr("Access our comprehensive documentation to learn about tokenomics, roadmap, and technical specifications of the ΔlieπFlΦw $pac€ DAO ecosystem.")}{' '}</p>
            <AlienButton href="https://alienflowspace.gitbook.io/DAO" variant="outline" onClick={() => trackEvent('cta_click', { cta: 'alientrip_gitbook', page: 'alien-trip' })} className="!px-8 !py-3 !text-sm">
              <ScrollText className="h-4 w-4" /> {tr("Visit GitBook")}{' '}</AlienButton>
          </div>

          {/* Tokenomics */}
          <div className="mb-12">
            <div className="border border-af-border bg-af-surface/20 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <AlienTag color="gold">{tr("TOKENOMICS")}</AlienTag>
              </div>
              <h2 className="text-3xl font-bold text-alien-gold font-nasalization mb-2">{tr("Tokenomics")}</h2>
              <p className="text-gray-300 mb-8">{tr("The A₿TC token distribution is designed to ensure sustainable ecosystem growth and balanced governance.")}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-t border-af-border-hairline mb-8">
                {Array.from({ length: token.utilityCount }, (_, i) => (
                  <div key={i} className="border-r border-b border-af-border-hairline p-5 bg-af-surface/10">
                    <h3 className="font-semibold mb-1 text-base font-nasalization text-alien-gold">{t(`own.tu.${i}.t`)}</h3>
                    <p className="text-gray-300 leading-relaxed text-sm">{t(`own.tu.${i}.d`)}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col md:flex-row items-center justify-center gap-12">
                {/* Pie Chart */}
                <div className="relative w-56 h-56">
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    {tokenomics.reduce((acc, item, i, arr) => {
                      const startAngle = acc.angle;
                      const sliceAngle = item.value / 100 * 360;
                      const endAngle = startAngle + sliceAngle;
                      const x1 = 50 + 40 * Math.cos((startAngle - 90) * Math.PI / 180);
                      const y1 = 50 + 40 * Math.sin((startAngle - 90) * Math.PI / 180);
                      const x2 = 50 + 40 * Math.cos((endAngle - 90) * Math.PI / 180);
                      const y2 = 50 + 40 * Math.sin((endAngle - 90) * Math.PI / 180);
                      const largeArc = sliceAngle > 180 ? 1 : 0;
                      acc.paths.push(<path key={i} d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`} fill={item.color} stroke="rgba(0,0,0,0.3)" strokeWidth="0.5" />);
                      acc.angle = endAngle;
                      return acc;
                    }, { paths: [], angle: 0 }).paths}
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-af-surface/80 w-16 h-16 flex items-center justify-center">
                      <PieChart className="text-alien-gold h-8 w-8" />
                    </div>
                  </div>
                </div>
                {/* Legend */}
                <div className="grid grid-cols-2 gap-4">
                  {tokenomics.map((item, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-3 h-3 mr-2" style={{ backgroundColor: item.color }} />
                      <div>
                        <span className="text-gray-300 text-sm">{t(`own.tok.${index}`)}</span>
                        <span className="ml-2 text-alien-gold font-bold font-nasalization text-sm">{item.value}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-center mt-8">
                <a href="https://alienflowspace.gitbook.io/DAO" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'alientrip_tokenomics_docs', page: 'alien-trip' })} className="text-alien-green hover:text-alien-green-light inline-flex items-center text-sm">
                  {tr("View detailed tokenomics")}{' '}<Rocket className="ml-2 h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* NFT Gallery */}
          <div className="mb-12">
            <div className="border border-af-border bg-af-surface/20 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <AlienTag color="gold">{tr("DIGITAL COLLECTIBLES")}</AlienTag>
              </div>
              <h2 className="text-3xl font-bold text-alien-gold font-nasalization mb-2">{tr("Digital Collectibles")}</h2>
              <p className="text-gray-300 mb-6">{tr("Explore our exclusive NFT collections on OpenSea. Own a piece of the AlienFlowSpace universe.")}</p>
              <Suspense fallback={<LoadingScreen />}>
                <NFTGallery />
              </Suspense>
            </div>
          </div>

          {/* Own dApps */}
          <OwnEcosystemSection variant="alien-trip" className="mb-12" />

          {/* Roadmap */}
          <div className="mb-12">
            <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <AlienTag color="green">{tr("ROADMAP")}</AlienTag>
              </div>
              <h2 className="text-3xl font-bold text-alien-gold font-nasalization mb-2">{tr("Roadmap")}</h2>
              <p className="text-gray-300">{tr("Our mission to combine and unify the blockchain (web 3), neural intelligence networks (web 4) and quantum computation (web 5) follows this strategic path through interstellar space time.")}</p>
            </div>

            <div ref={timelineRef} className="relative">
              <div className="absolute left-1/2 -translate-x-1/2 h-full w-px bg-af-border" />
              {prefersReducedMotion ? (
                <div className="absolute left-1/2 -translate-x-1/2 top-0 -mt-8">
                  <img src="/lovable-uploads/VC.webp" alt={tr("AlienFlowSpace DAO UFO mascot on the cosmic roadmap timeline")} className="w-14 h-14 object-contain" />
                </div>
              ) : (
                <motion.img
                  src="/lovable-uploads/VC.webp"
                  alt={tr("AlienFlowSpace DAO UFO travelling along the roadmap timeline")}
                  className="absolute left-1/2 z-10 w-14 h-14 object-contain -ml-7 -mt-7 drop-shadow-[0_0_12px_rgba(34,197,94,0.45)]"
                  style={{ top: shipTop, x: shipX, rotate: shipRotate }}
                />
              )}

              {roadmapEvents.map((event, index) => (
                <div key={index} className="relative grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
                  <div className={`md:col-span-2 ${index % 2 === 0 ? 'md:text-right order-1' : 'order-1 md:order-3'}`}>
                    <div className={`border p-5 ${event.completed ? 'border-alien-gold/50' : 'border-af-border'} bg-af-surface/20`}>
                      <h3 className="text-xl font-bold text-alien-gold font-nasalization mb-2">{event.title}</h3>
                      <div className="text-sm text-alien-green flex items-center gap-2 mb-3">
                        <Clock className="h-4 w-4" />
                        <span>{event.quarter}</span>
                      </div>
                      <p className="text-gray-300 text-sm mb-3">{event.description}</p>
                      <ul className="space-y-1.5">
                        {event.details.map((detail, detailIndex) => (
                          <li key={detailIndex} className="flex items-start gap-2 text-sm text-gray-300">
                            <span className="text-alien-gold mt-0.5">·</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="order-2 flex justify-center">
                    <div className="relative">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${event.completed ? 'bg-alien-gold shadow-[0_0_16px_rgba(240,216,130,0.45)]' : 'border border-alien-gold/50 bg-af-surface'}`}>
                        <span className={event.completed ? 'text-af-bg' : 'text-alien-gold'}>{event.icon}</span>
                      </div>
                    </div>
                  </div>

                  <div className={`md:col-span-2 ${index % 2 === 0 ? 'order-3' : 'order-1 md:text-right'}`} />
                </div>
              ))}
            </div>

            <div className="text-center mt-6">
              <a href="https://alienflowspace.gitbook.io/DAO" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'alientrip_roadmap_docs', page: 'alien-trip' })} className="text-alien-green hover:text-alien-green-light inline-flex items-center text-sm">
                {tr("View complete roadmap")}{' '}<Rocket className="ml-2 h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Join */}
          <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 text-center">
            <h2 className="text-3xl font-bold text-alien-gold mb-4 font-nasalization">{tr("Join Our Cosmic Journey")}</h2>
            <p className="text-gray-300 mb-8 max-w-3xl mx-auto">
              {tr("The AlienFlowSpace DAO is more than a project—it's a movement to transform blockchain collaboration across the multiverse. Be part of this revolutionary journey.")}{' '}</p>
            <AlienButton
              variant="primary"
              to="/contact"
              onClick={() => trackEvent('cta_click', { cta: 'alientrip_join_dao', page: 'alien-trip' })}
              className="!px-8 !py-3 !text-sm"
            >
              <Rocket className="h-4 w-4" /> {tr("Join AlienFlowSpace")}{' '}</AlienButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlienTrip;

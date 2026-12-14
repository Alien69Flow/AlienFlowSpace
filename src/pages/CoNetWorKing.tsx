import React, { useEffect } from 'react';
import { Network, TrendingUp, Shield, Coins, Sprout, Pickaxe, Layers, Dna, FlaskConical, Gamepad2, Database, Zap, Leaf, Building, Users, Landmark, Globe, Palette, Heart, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import DAODashboard from '@/components/DAODashboard';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import { trackEvent } from '@/lib/analytics';
import { isAffiliateUrl, hostLabel } from '@/lib/affiliate';
import { Partner, academyPartners, aiFlow, adsFlow, artFlow, cashExchanges, coldWallets, hotWallets, cashData, dataFlow, ecoEdu, ecoReFi, gameFlow, gameFi, healthFlow, metaFlow, quantumFlow, spaceFlow, weedFlow, xFlow } from '@/data/partners';
import PartnerLogo from '@/components/PartnerLogo';
import OwnEcosystemSection from '@/components/OwnEcosystemSection';
import ClubIndex from '@/components/ClubIndex';
import { clubAnchorId } from '@/lib/clubAnchor';

type ServiceProps = { title: string; description: string; icon: React.ReactNode };

const ServiceCard = ({ service, index }: { service: ServiceProps; index: number }) => (
  <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
    className="border-r border-b border-af-border-hairline p-5 bg-af-surface/20 hover:bg-af-surface/40 transition-colors">
    <div className="p-3 border border-af-border mb-4 inline-flex">{service.icon}</div>
    <h3 className="text-alien-gold font-nasalization text-base mb-2">{service.title}</h3>
    <p className="text-gray-300 text-sm leading-relaxed">{service.description}</p>
  </motion.div>
);

const PartnerSection: React.FC<{
  title: string;
  partners: Partner[];
  icon?: React.ReactNode;
  delay?: number;
  /** Ancla de la sección en la página (`#aiflow`). */
  id: string;
  /** Los partners se muestran solo cuando la sección está abierta. */
  open: boolean;
  onToggle: () => void;
}> = ({ title, partners, icon, delay = 0, id, open, onToggle }) => (
  <motion.div id={id} className="af-club-anchor mb-10" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
    <div className="flex items-center gap-3 mb-4 flex-wrap">
      {icon}
      <h3 className="text-lg font-bold text-alien-gold font-nasalization">{title}</h3>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`${id}-partners`}
        className="af-pill af-pill-outline !text-xs whitespace-nowrap ml-auto"
      >
        {open ? 'Hide partners' : 'Show partners'}
      </button>
    </div>
    <div id={`${id}-partners`} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-0 border-l border-t border-af-border-hairline" hidden={!open}>
      {[...partners].sort((a, b) => a.name.localeCompare(b.name)).map((partner, index) => (
        <div key={index} className="border-r border-b border-af-border-hairline p-4 bg-af-surface/10 hover:bg-af-surface/30 transition-colors flex flex-col items-center text-center">
          <div className="w-16 h-16 mb-3 border border-af-border-hairline overflow-hidden flex items-center justify-center">
            <a
              href={partner.url}
              target="_blank"
              rel={isAffiliateUrl(partner.url) ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
            >
              <PartnerLogo name={partner.name} logo={partner.logo} url={partner.url} className="w-full h-full" />
            </a>
          </div>
          <a
            href={partner.url}
            target="_blank"
            rel={isAffiliateUrl(partner.url) ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
            onClick={() =>
              trackEvent(
                isAffiliateUrl(partner.url) ? 'affiliate_click' : 'outbound_click',
                { partner: partner.name, host: hostLabel(partner.url), page: 'conetworking' },
              )
            }
            className="text-alien-gold font-nasalization text-sm hover:opacity-70 transition-opacity"
          >
            {partner.name}
          </a>
          <p className="text-gray-400 text-xs mt-1">{partner.description}</p>
        </div>
      ))}
    </div>
  </motion.div>
);

const CoNetWorKing: React.FC = () => {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://files.coinmarketcap.com/static/widget/currency.js';
    script.async = true;
    document.head.appendChild(script);
    return () => { if (document.head.contains(script)) document.head.removeChild(script); };
  }, []);

  // Con quince secciones abiertas la página mide 29.000 px: cada una se
  // pliega y el índice de arriba sirve para saltar.
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({});
  const toggleSection = React.useCallback((id: string) => {
    setOpenSections((current) => ({ ...current, [id]: !current[id] }));
  }, []);
  const openSection = React.useCallback((id: string) => {
    setOpenSections((current) => (current[id] ? current : { ...current, [id]: true }));
  }, []);

  const services: ServiceProps[] = [
    { title: "AMM (Automated Market Maker)", description: "Buy and sell cryptocurrencies in an automated and easy way! Facilitate exchange without the need for intermediaries with automated smart contracts using neural intelligence networks.", icon: <TrendingUp className="h-6 w-6 text-alien-gold" /> },
    { title: "BioFi", description: "Revolutionize biotechnology funding through decentralized finance. Support and invest in groundbreaking biological research and medical innovations.", icon: <Dna className="h-6 w-6 text-alien-gold" /> },
    { title: "DeFi (Decentralized Finance)", description: "Explore a new financial approach. Access financial services without depending on traditional institutions, with your own private keys and without exposing sensitive data.", icon: <Shield className="h-6 w-6 text-alien-gold" /> },
    { title: "DeSci (Decentralized Science)", description: "Transform scientific research through blockchain technology. Enable transparent, collaborative, and incentivized scientific discoveries.", icon: <FlaskConical className="h-6 w-6 text-alien-gold" /> },
    { title: "Dual Investment", description: "Maximize your profits by participating in different investment opportunities at the same time.", icon: <Layers className="h-6 w-6 text-alien-gold" /> },
    { title: "Farming", description: "Sow and reap your rewards. Our permaculture farming system allows you to earn more cryptocurrencies by actively participating in the network.", icon: <Sprout className="h-6 w-6 text-alien-gold" /> },
    { title: "GameFi", description: "Play to earn in the new gaming economy. Combine gaming entertainment with financial rewards through blockchain-based gaming platforms.", icon: <Gamepad2 className="h-6 w-6 text-alien-gold" /> },
    { title: "IPFS", description: "Store and share data in a distributed file system. Access decentralized storage solutions that ensure data permanence and censorship resistance.", icon: <Database className="h-6 w-6 text-alien-gold" /> },
    { title: "Mining", description: "Participate in network security and earn rewards through proof-of-work and proof-of-stake mining operations.", icon: <Pickaxe className="h-6 w-6 text-alien-gold" /> },
    { title: "QFS (Quantum Financial System)", description: "Experience next-generation quantum-secured financial transactions. Benefit from quantum-resistant cryptography and ultra-fast processing.", icon: <Zap className="h-6 w-6 text-alien-gold" /> },
    { title: "ReFi (Regenerative Finance)", description: "Finance that heals the planet. Invest in projects that create positive environmental and social impact while generating sustainable returns.", icon: <Leaf className="h-6 w-6 text-alien-gold" /> },
    { title: "RWA (Real World Assets)", description: "Tokenize real-world assets on the blockchain. Bridge traditional assets with digital finance for enhanced liquidity and accessibility.", icon: <Building className="h-6 w-6 text-alien-gold" /> },
    { title: "SocialFi", description: "Monetize your social interactions and content creation. Earn rewards for engaging with communities and creating valuable social connections.", icon: <Users className="h-6 w-6 text-alien-gold" /> },
    { title: "Staking", description: "Earn by staying active! Our Staking system allows you to earn rewards by keeping your cryptocurrencies with our CoNetWorKing.", icon: <Coins className="h-6 w-6 text-alien-gold" /> },
    { title: "TradFi", description: "Bridge traditional finance with decentralized systems. Integrate conventional financial services with blockchain technology for enhanced efficiency.", icon: <Landmark className="h-6 w-6 text-alien-gold" /> }
  ];

  const clubsPartners: Record<string, Partner[]> = {
    academy: academyPartners,
    aiFlow,
    adsFlow,
    artFlow,
    cashFlow: [...cashExchanges, ...coldWallets, ...hotWallets, ...cashData],
    dataFlow,
    ecoFlow: [...ecoEdu, ...ecoReFi],
    gameFlow,
    gameFiFlow: gameFi,
    healthFlow,
    metaFlow,
    quantumFlow,
    spaceFlow,
    weedFlow,
    xFlow,
  };

  const partnerSections: { title: string; partners: Partner[]; icon?: React.ReactNode; delay: number }[] = [
    { title: 'Academy', partners: academyPartners, delay: 0 },
    { title: 'AIFlow', partners: clubsPartners.aiFlow, icon: <Zap className="h-5 w-5 text-alien-gold" />, delay: 0.05 },
    { title: 'AdsFlow', partners: clubsPartners.adsFlow, icon: <TrendingUp className="h-5 w-5 text-alien-gold" />, delay: 0.07 },
    { title: 'ArtFlow', partners: clubsPartners.artFlow, icon: <Palette className="h-5 w-5 text-alien-gold" />, delay: 0.1 },
    { title: 'CashFlow', partners: clubsPartners.cashFlow, delay: 0.2 },
    { title: 'DataFlow', partners: clubsPartners.dataFlow, delay: 0.3 },
    { title: 'EcoFlow', partners: clubsPartners.ecoFlow, icon: <Leaf className="h-5 w-5 text-alien-gold" />, delay: 0.4 },
    { title: 'GameFlow', partners: clubsPartners.gameFlow, delay: 0.5 },
    { title: 'GameFi', partners: clubsPartners.gameFiFlow, icon: <Gamepad2 className="h-5 w-5 text-alien-gold" />, delay: 0.55 },
    { title: 'HealthFlow', partners: clubsPartners.healthFlow, icon: <Heart className="h-5 w-5 text-alien-gold" />, delay: 0.6 },
    { title: 'MetaFlow', partners: clubsPartners.metaFlow, delay: 0.7 },
    { title: 'QuantumFlow', partners: clubsPartners.quantumFlow, delay: 0.8 },
    { title: 'SpaceFlow', partners: clubsPartners.spaceFlow, icon: <Rocket className="h-5 w-5 text-alien-gold" />, delay: 0.9 },
    { title: 'WeedFlow', partners: clubsPartners.weedFlow, icon: <Leaf className="h-5 w-5 text-alien-gold" />, delay: 1.0 },
    { title: 'XFlow', partners: clubsPartners.xFlow, delay: 1.1 },
  ];

  const indexItems = partnerSections.map((section) => ({
    id: clubAnchorId(section.title),
    label: section.title,
  }));

  // Al llegar con #seccion, abre esa sección y la deja a la vista.
  React.useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.replace('#', '');
      if (!id || !document.getElementById(id)) return;
      openSection(id);
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' });
      });
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [openSection]);

  const officialPartners = [
    { name: "Behance", avatar: "/lovable-uploads/BehanceLogo.jpeg", role: "Creative Portfolio Platform", location: "Global", url: "https://www.behance.net/" },
    { name: "Fiverr", avatar: "/lovable-uploads/FiverrLogo.png", role: "Freelance Services", location: "Global", url: "https://fiverr.com/" },
    { name: "Upwork", avatar: "https://www.upwork.com/ab/brontes/favicon.ico", role: "Remote Work Platform", location: "Global", url: "https://upwork.com/" },
    { name: "WeWork", avatar: "/lovable-uploads/WeWorkLogo.png", role: "Shared Workspaces", location: "Global", url: "https://wework.com/" },
    { name: "Workana", avatar: "https://www.workana.com/favicon.ico", role: "Latin America Freelance", location: "LATAM", url: "https://workana.com/" }
  ];

  const communityMembers = [
    { name: "Isabella Rodriguez", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&h=150&auto=format&fit=crop", role: "Chief Technology Officer", location: "Barcelona" },
    { name: "Emma Chen", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&h=150&auto=format&fit=crop", role: "Head of Blockchain Development", location: "Singapore" },
    { name: "Sophia Williams", avatar: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?q=80&w=150&h=150&auto=format&fit=crop", role: "DeFi Strategy Director", location: "London" },
    { name: "Aria Nakamura", avatar: "https://images.unsplash.com/photo-1506863530036-1efeddceb993?q=80&w=150&h=150&auto=format&fit=crop", role: "Smart Contract Lead", location: "Tokyo" },
    { name: "Valentina Martinez", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&h=150&auto=format&fit=crop", role: "NFT Creative Director", location: "Mexico City" },
    { name: "Zoe Anderson", avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=150&h=150&auto=format&fit=crop", role: "Treasury Manager", location: "New York" },
    { name: "Yuki Tanaka", avatar: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=150&h=150&auto=format&fit=crop", role: "Security Auditor", location: "Osaka" },
    { name: "Luna Silva", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=150&h=150&auto=format&fit=crop", role: "Community Manager", location: "São Paulo" },
    { name: "Aisha Patel", avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=150&h=150&auto=format&fit=crop", role: "Data Scientist", location: "Mumbai" },
    { name: "Natasha Volkov", avatar: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=150&h=150&auto=format&fit=crop", role: "Tokenomics Specialist", location: "Dubai" },
    { name: "Carmen Diaz", avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=150&h=150&auto=format&fit=crop", role: "Marketing Director", location: "Madrid" },
    { name: "Priya Kumar", avatar: "https://images.unsplash.com/photo-1492633423870-43d1cd2775eb?q=80&w=150&h=150&auto=format&fit=crop", role: "Governance Coordinator", location: "Bangalore" }
  ];

  const networkStats = [
    { label: "195 Countries", value: "195", change: "DAO Members", icon: Globe, isPlanet: true },
    { label: "Data Storage", value: "161 YB", change: "Available", icon: Database },
    { label: "Active Nodes", value: "47,293", change: "+2.8%", icon: Network }
  ];

  const governanceItems = [
    { icon: <Users className="h-5 w-5 text-alien-green" />, title: "Token-Based Voting", text: "Democratic decision-making with weighted voting power" },
    { icon: <Landmark className="h-5 w-5 text-alien-green" />, title: "Treasury Management", text: "Multi-sig wallet with transparent fund allocation" },
    { icon: <Network className="h-5 w-5 text-alien-green" />, title: "On-Chain Execution", text: "Automated smart contract execution of approved proposals" },
    { icon: <Zap className="h-5 w-5 text-alien-green" />, title: "Quadratic Voting", text: "Fair voting system preventing whale dominance" }
  ];

  const proposalItems = [
    { icon: <TrendingUp className="h-5 w-5 text-alien-green" />, title: "Protocol Upgrades", text: "Propose smart contract improvements and new features" },
    { icon: <Coins className="h-5 w-5 text-alien-green" />, title: "Grant Proposals", text: "Apply for DAO treasury funding with detailed roadmaps" },
    { icon: <Globe className="h-5 w-5 text-alien-green" />, title: "Partnership Proposals", text: "Suggest strategic partnerships and ecosystem integrations" },
    { icon: <Sprout className="h-5 w-5 text-alien-green" />, title: "Community Initiatives", text: "Launch educational programs and outreach campaigns" }
  ];

  return (
    <div className="min-h-screen pb-16">
      <main className="container mx-auto px-4 pt-12 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 border border-alien-gold/40 mb-6">
              <img src="/lovable-uploads/CoNetWorKingLogo.png" alt="CoNetWorKing logo — DeFi services, DEX and blockchain finance platform" className="h-14 w-14 object-contain" />
            </div>
            <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
              <AlienTag color="green">CONNECT</AlienTag>
              <AlienTag color="muted">DAO | DAPP | DEX</AlienTag>
            </div>
            <h1 className="md:text-6xl font-bold text-alien-green mb-6 font-nasalization af-heading-underline inline-block text-4xl glow-pulse-entry">CoNetWorKing</h1>
            <p className="text-xl text-alien-gold max-w-3xl mx-auto leading-relaxed">Connect with the future of decentralized finance through our comprehensive suite of blockchain services</p>
          </div>

          {/* Bitcoin & Market Data */}
          <div className="mb-12">
            <div className="border border-af-border bg-af-surface/20 p-6 md:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-af-border-hairline">
                    <div className="p-2 border border-af-border"><Coins className="h-6 w-6 text-alien-gold" /></div>
                    <h3 className="font-nasalization text-base text-alien-green">Bitcoin Rank Real-Time Price | Market Cap & Volume</h3>
                  </div>
                  <div className="border border-af-border-hairline p-4">
                    <div className="coinmarketcap-currency-widget" data-currencyid="1" data-base="USD" data-secondary="BTC" data-ticker="true" data-rank="true" data-marketcap="true" data-volume="true" data-statsticker="true" data-stats="USD" />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-af-border-hairline">
                    <div className="p-2 border border-af-border"><TrendingUp className="h-6 w-6 text-alien-green" /></div>
                    <h3 className="font-nasalization text-base text-alien-green">Market Sentiment</h3>
                  </div>
                  <div className="border border-af-border-hairline p-3">
                    <img src="https://alternative.me/crypto/fear-and-greed-index.png" alt="Latest Crypto Fear & Greed Index" className="w-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Network Stats */}
          <div className="mb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
              {networkStats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="border-r border-b border-af-border-hairline p-6 text-center bg-af-surface/20 hover:bg-af-surface/40 transition-colors">
                    {stat.isPlanet ? (
                      <div className="relative w-20 h-20 mx-auto mb-4">
                        <img src="https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=150&h=150&fit=crop" alt="Planet Earth" className="w-full h-full object-cover rounded-full" />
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
              <AlienTag color="gold">SERVICES</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-6 font-nasalization af-heading-underline inline-block">DAO | DAPP | DEX</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
              {services.map((service, index) => <ServiceCard key={index} service={service} index={index} />)}
            </div>
          </div>

          {/* DAO Section */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="green">GOVERNANCE</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-6 font-nasalization af-heading-underline inline-block">Decentralized Autonomous Organization</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-t border-af-border-hairline mb-6">
              {/* Governance */}
              <div className="border-r border-b border-af-border-hairline p-6 bg-af-surface/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 border border-af-border"><Shield className="h-6 w-6 text-alien-gold" /></div>
                  <h3 className="text-xl font-nasalization text-alien-gold">Governance</h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">Participate in the democratic governance of AlienFlowSpace DAO. Every token holder has a voice in shaping the future of our ecosystem through transparent on-chain voting.</p>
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
                  <h3 className="text-xl font-nasalization text-alien-gold">Proposals</h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">Submit and vote on proposals that drive ecosystem evolution. Shape the future through transparent, community-driven decision-making.</p>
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
                  <div className="flex flex-col sm:flex-row gap-2">
                    {/* There is no proposal page yet: the two buttons say so
                        instead of doing nothing when pressed. */}
                    <Button
                      disabled
                      title="Proposals open on the DAO app. Voting is not live on this page yet."
                      className="flex-1 bg-alien-gold text-af-bg font-nasalization text-xs min-h-9 py-2 [white-space:normal] opacity-60"
                      style={{ borderRadius: 0 }}
                    >
                      View Proposals · Coming soon
                    </Button>
                    <Button
                      variant="outline"
                      disabled
                      title="Creating a proposal opens with the DAO app. It is not live on this page yet."
                      className="flex-1 border-af-border text-alien-green font-nasalization text-xs min-h-9 py-2 [white-space:normal] opacity-60"
                      style={{ borderRadius: 0 }}
                    >
                      Create New · Coming soon
                    </Button>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <a href="/alien-trip" className="flex-1"><Button className="w-full bg-af-surface/40 border border-af-border text-alien-gold hover:bg-af-surface/60 font-nasalization text-xs h-9" style={{ borderRadius: 0 }}>View on Alientrip</Button></a>
                    <a href="https://alienflowspace.gitbook.io/DAO" target="_blank" rel="noopener noreferrer" className="flex-1"><Button className="w-full bg-af-surface/40 border border-af-border text-alien-green hover:bg-af-surface/60 font-nasalization text-xs h-9" style={{ borderRadius: 0 }}>Read Docs on Gitbook</Button></a>
                  </div>
                </div>
              </div>
            </div>
            <DAODashboard />
            <div className="border border-alien-gold/30 bg-af-surface/20 p-5 mt-6 text-center">
              <p className="text-gray-300 text-sm leading-relaxed">
                One token across chains: <span className="text-alien-gold font-nasalization">A₿TC</span> unifies
                governance and value between the Aragon DAO and the Tron DAO — hold it once, participate everywhere.
              </p>
            </div>
          </div>

          {/* Own dApps */}
          <OwnEcosystemSection variant="conetworking" className="mb-12" />

          {/* Índice de secciones: quince listas de partners seguidas. */}
          <ClubIndex items={indexItems} onNavigate={openSection} />

          {/* Partners */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="gold">PARTNER ECOSYSTEM</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-2 font-nasalization af-heading-underline inline-block">Our Partners Ecosystem</h2>
            <p className="text-gray-300 mb-8 max-w-3xl">Discover our network of partners across Academy and specialized Clubs</p>

            {partnerSections.map((section) => {
              const id = clubAnchorId(section.title);
              return (
                <PartnerSection
                  key={id}
                  {...section}
                  id={id}
                  open={Boolean(openSections[id])}
                  onToggle={() => toggleSection(id)}
                />
              );
            })}
          </div>

          {/* Global Community */}
          <motion.div className="mb-12" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="green">COMMUNITY</AlienTag>
            </div>
            <h2 className="text-3xl font-bold text-alien-gold mb-6 font-nasalization af-heading-underline inline-block">Global Community</h2>

            {/* Official Partners */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-0 border-l border-t border-af-border-hairline mb-8">
              {officialPartners.map((partner, index) => (
                <div key={index} className="border-r border-b border-af-border-hairline p-4 bg-af-surface/10 hover:bg-af-surface/30 transition-colors flex flex-col items-center text-center">
                  <div className="w-14 h-14 mb-3 border border-af-border overflow-hidden bg-white/5">
                    <a href={partner.url} target="_blank" rel="noopener noreferrer">
                      <img src={partner.avatar} alt={partner.name} className="w-full h-full object-contain p-1" />
                    </a>
                  </div>
                  <a href={partner.url} target="_blank" rel="noopener noreferrer" className="text-alien-gold font-nasalization text-sm">{partner.name}</a>
                  <p className="text-alien-green text-xs mt-1">{partner.role}</p>
                  <p className="text-gray-400 text-xs mt-1">{partner.location}</p>
                </div>
              ))}
            </div>

            {/* Community Members */}
            <h3 className="text-xl font-bold text-alien-green mb-4 font-nasalization">Community Members</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
              {communityMembers.map((member, index) => (
                <div key={index} className="border-r border-b border-af-border-hairline p-5 bg-af-surface/10 hover:bg-af-surface/30 transition-colors flex items-center gap-4">
                  <Avatar className="w-14 h-14 border border-af-border flex-shrink-0" style={{ borderRadius: 0 }}>
                    <AvatarImage src={member.avatar} alt={member.name} />
                    <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="text-alien-gold font-nasalization text-sm">{member.name}</h4>
                    <p className="text-alien-green text-xs">{member.role}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{member.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* CTA */}
          <div className="border border-af-border bg-af-surface/20 p-8 md:p-10 text-center">
            <Network className="h-12 w-12 text-alien-gold mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-alien-gold mb-3 font-nasalization">Ready to Join the Network?</h2>
            <p className="text-gray-200 max-w-2xl mx-auto mb-6">Start your journey into decentralized finance and connect with a global network of innovators and investors.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <AlienButton variant="primary" to="/alien-trip" className="!px-8 !py-3 !text-sm">Get Started</AlienButton>
              <AlienButton variant="outline" to="/about" className="!px-8 !py-3 !text-sm">Learn More</AlienButton>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CoNetWorKing;

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, Brain, Leaf, ChevronDown, Award, CircleCheck as CheckCircle2, Zap } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import PartnerWall from '@/components/PartnerWall';
import OwnEcosystemSection from '@/components/OwnEcosystemSection';
import { PartnerCategory, academyPartners, aiFlow, adsFlow, cashChains, cashExchanges, cashData, dataFlow, ecoEdu, ecoReFi, gameFlow, gameFi, healthFlow, rwaFlow, spaceFlow } from '@/data/partners';

const academyModules = [
  {
    id: 1,
    title: "Abundance & Freedom",
    tag: "DATA_FLOW",
    description: "Master the fundamentals of digital economy, blockchain and sustainable financial systems to create abundance and financial freedom.",
    icon: <Coins className="h-6 w-6 text-alien-gold" />,
    modules: [
      { name: "EcoFinTech & Dynamics", topics: ["Circularity + ESG Criteria", "System Dynamics", "Macro & Micro Economy", "Game Theory"] },
      { name: "Electronic Commerce", topics: ["Foundations & Infrastructure", "Practical Advantages", "Implementation Types", "E-commerce Features"] },
      { name: "Blockchain & Cryptography", topics: ["Digital Assets (BTC, NFTs)", "DeFi & ReFi Deep Dive", "Smart Contracts", "DePIN & IPFS"] },
      { name: "Revenue Architecture", topics: ["Automated Systems", "Scalability Frameworks", "Digital Properties", "Market Efficiency"] }
    ]
  },
  {
    id: 2,
    title: "Harmony & Transcendence",
    tag: "FLOW_SPACE",
    description: "Explore Tesla equations, magnetic fields, and unified physics. Understanding gravitational force unification through neutrinos.",
    icon: <Brain className="h-6 w-6 text-alien-gold" />,
    modules: [
      { name: "Tesla & Unified Physics", topics: ["Tesla Equations & Scalar Waves", "Magnetic Field Flux", "Neutrino Unification Theory", "Gravitational Synergy"] },
      { name: "Consciousness & Perception", topics: ["Attention & Concentration", "Subconscious Mapping", "Reality Tunnels", "Neuro-Acoustics"] },
      { name: "Yoga & Sadhana", topics: ["Advanced Meditation", "Integral Yoga", "Sadhana Practice", "Bio-Homeostatic Balance"] },
      { name: "Alchemy & TAO", topics: ["Trivium & Quadrivium", "Hermeneutics", "Spiritual Illumination", "Wu Wei & Flow State"] }
    ]
  },
  {
    id: 3,
    title: "Self-Management & Sustainability",
    tag: "HEALTH_FLOW",
    description: "Learn to manage your life sustainably by integrating ecology, permaculture and conscious management of energy, space and time.",
    icon: <Leaf className="h-6 w-6 text-alien-gold" />,
    modules: [
      { name: "Ecological Foundations", topics: ["Biodiversity Principles", "Climate Adaptation", "Resource Management", "Mitigation Strategies"] },
      { name: "Permaculture Design", topics: ["Syntropic Farming", "Water Harvesting", "Soil Regeneration", "Food Forest Design"] },
      { name: "Conscious Living", topics: ["Daily Mudras", "Prana Breathing", "Energy Channels", "Zero-Waste & Nutrition"] },
      { name: "Time & Space Management", topics: ["Circadian Rhythms", "Feng Shui", "Digital Minimalism", "Sacred Space Design"] }
    ]
  }
];

const partnerCategories: PartnerCategory[] = [
  {
    label: 'ACADEMY PARTNERS',
    partners: academyPartners,
  },
  {
    label: 'AI FLOW',
    partners: aiFlow,
  },
  {
    label: 'ADS FLOW',
    partners: adsFlow,
  },
  {
    label: 'CASHFLOW',
    partners: [...cashChains, ...cashExchanges, ...cashData],
  },
  {
    label: 'DATAFLOW',
    partners: dataFlow,
  },
  {
    label: 'ECOFLOW',
    partners: [...ecoEdu, ...ecoReFi],
  },
  {
    label: 'GAMEFLOW',
    partners: [...gameFlow, ...gameFi, { name: 'Unity Learn', url: 'https://learn.unity.com/', logo: '/lovable-uploads/Academy/UnityLearn.svg', description: 'Game development education' }],
  },
  {
    label: 'HEALTHFLOW',
    partners: healthFlow,
  },
  {
    label: 'RWAFLOW',
    partners: rwaFlow,
  },
  {
    label: 'SPACEFLOW',
    partners: spaceFlow,
  },
];

/** Cuántos socios hay de verdad, para la etiqueta de la cabecera. */
const partnerCount = partnerCategories.reduce((count, category) => count + category.partners.length, 0);

const Academy = () => {
  const [expandedModule, setExpandedModule] = useState<number | null>(null);

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Header */}
      <header className="pt-12 pb-12 text-center px-4 af-grid-overlay">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 15 }}
          className="w-24 h-24 mx-auto mb-8 relative"
        >
          <div className="absolute inset-0 border border-alien-gold/40" />
          <div className="absolute inset-1 border border-alien-green/30 bg-af-surface/40" />
          <img
            src="/lovable-uploads/AcademyLogo.png"
            alt="AlienFlowSpace Academy logo — decentralized learning platform for Web3, blockchain and DeFi"
            className="w-full h-full object-contain relative z-10 p-3"
          />
        </motion.div>

        <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
          <AlienTag color="gold">LEARN</AlienTag>
          <AlienTag color="muted">{partnerCount} PARTNERS</AlienTag>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-5xl md:text-7xl font-nasalization mb-6 tracking-widest uppercase text-alien-green af-heading-underline inline-block glow-pulse-entry"
        >
          Academy
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-alien-gold/80 text-base md:text-lg mb-8 leading-relaxed italic"
        >
          "Acquire complete attention capabilities to connect, discover and expand knowledge and skills. Evolve towards an optimal experience with fullness of flow."
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          <AlienTag color="green">
            <Zap className="w-3 h-3" /> Ready to evolve? Join the decentralized learning revolution
          </AlienTag>
        </motion.div>
      </header>

      <div className="max-w-4xl mx-auto mb-12 px-8"><div className="h-px bg-af-border-hairline" /></div>

      {/* Modules Grid */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-0 mb-20 border-l border-t border-af-border-hairline items-start">
        {academyModules.map((module) => (
          <motion.div
            key={module.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay: module.id * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="border-r border-b border-af-border-hairline bg-af-surface/20 hover:bg-af-surface/40 transition-colors"
          >
            <div
              onClick={() => setExpandedModule(expandedModule === module.id ? null : module.id)}
              className="p-6 cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 border border-af-border">
                  {module.icon}
                </div>
                <ChevronDown className={`w-5 h-5 text-alien-gold transition-transform duration-300 ${expandedModule === module.id ? 'rotate-180' : ''}`} />
              </div>

              <span className="font-nasalization text-[11px] tracking-[0.2em] text-af-text-muted/50 mb-2 block">{module.tag}</span>
              <h3 className="text-2xl font-nasalization mb-3 text-alien-gold tracking-tight">{module.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-2">{module.description}</p>

              <AnimatePresence>
                {expandedModule === module.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="pt-6 space-y-6 border-t border-af-border-hairline mt-4"
                  >
                    {module.modules.map((sub, i) => (
                      <div key={i} className="space-y-2">
                        <h4 className="text-alien-green text-[11px] font-bold tracking-[0.2em] uppercase flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-alien-gold" /> {sub.name}
                        </h4>
                        <ul className="grid grid-cols-1 gap-1.5 pl-7">
                          {sub.topics.map((topic, j) => (
                            <li key={j} className="text-[11px] text-gray-500 hover:text-alien-gold transition-colors leading-relaxed">
                              • {topic}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {/* No lesson pages exist yet, so this states that plainly instead of
                        pretending to open something. */}
                    <AlienButton
                      variant="ghost"
                      disabled
                      title="Lesson content is being written and will open here."
                      className="w-full !justify-center !text-xs mt-4 cursor-not-allowed opacity-60"
                    >
                      Enter Module · Coming soon
                    </AlienButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Own dApps */}
      <OwnEcosystemSection variant="academy" className="max-w-6xl mx-auto mb-20 px-6" />

      {/* Master Certification */}
      <section className="max-w-6xl mx-auto px-6 mb-20">
        <div className="border border-af-border bg-af-surface/30 p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 border border-alien-gold/30 flex items-center justify-center">
              <Award className="w-8 h-8 text-alien-gold" />
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-nasalization text-alien-gold uppercase tracking-tight">Master Certification</h2>
              <p className="text-alien-gold/70 text-sm italic mt-2">On-chain validation of your evolutionary journey through the flow.</p>
            </div>
          </div>
          <AlienButton
              variant="primary"
              disabled
              title="On-chain credentials are not live yet."
              className="!px-10 !py-3 !text-sm cursor-not-allowed opacity-60"
            >
              Mint Credential · Coming soon
            </AlienButton>
        </div>
      </section>

      <footer className="max-w-7xl mx-auto px-8">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <AlienTag color="gold">PARTNER ECOSYSTEM</AlienTag>
          </div>
          <h2 className="text-2xl md:text-3xl font-nasalization text-alien-gold tracking-widest uppercase af-heading-underline inline-block">
            Partner Ecosystem
          </h2>
        </div>

        <PartnerWall categories={partnerCategories} />
      </footer>
    </div>
  );
};

export default Academy;

import { conetworkingPartnerGroups, type PartnerCategory } from './partners';

/**
 * Categorías y plataformas de CoNetWorKing. La página, su contador de
 * plataformas y el menú leen la misma agrupación de `partners.ts`.
 */
export const conetworkingPartnerCategories: PartnerCategory[] = [
  { label: 'Academy', summary: 'Courses, universities, coding schools and learning platforms.', partners: conetworkingPartnerGroups.academy },
  { label: 'AIFlow', summary: 'AI assistants, image and video generators, and audio tools.', partners: conetworkingPartnerGroups.ai },
  { label: 'AdsFlow', summary: 'Ad networks, traffic sources and monetisation tools.', partners: conetworkingPartnerGroups.ads },
  { label: 'ArtFlow', summary: 'Art, music and NFT marketplaces, plus creative tools.', partners: conetworkingPartnerGroups.art },
  { label: 'CashFlow', summary: 'Exchanges, wallets, chains and payment services.', partners: conetworkingPartnerGroups.cash },
  { label: 'DataFlow', summary: 'Data analytics, research and market intelligence.', partners: conetworkingPartnerGroups.data },
  { label: 'EcoFlow', summary: 'Sustainable living, eco commerce and climate projects.', partners: conetworkingPartnerGroups.eco },
  { label: 'GameFlow', summary: 'Game engines, stores and services for developers and players.', partners: conetworkingPartnerGroups.game },
  { label: 'GameFi', summary: 'Play-to-earn games, esports and tournaments.', partners: conetworkingPartnerGroups.gameFi },
  { label: 'HealthFlow', summary: 'Fitness, sleep, mindfulness and health tracking.', partners: conetworkingPartnerGroups.health },
  { label: 'MetaFlow', summary: 'Virtual worlds, avatars and metaverse platforms.', partners: conetworkingPartnerGroups.meta },
  { label: 'QuantumFlow', summary: 'Quantum computing and post-quantum security.', partners: conetworkingPartnerGroups.quantum },
  { label: 'RWA Flow', summary: 'Tokenized real-world assets, credit, real estate, gold and commodities.', partners: conetworkingPartnerGroups.rwa },
  { label: 'SpaceFlow', summary: 'Space research, astronomy and exploration.', partners: conetworkingPartnerGroups.space },
  { label: 'WeedFlow', summary: 'Cannabis education, strain data and legal resources.', partners: conetworkingPartnerGroups.weed },
  { label: 'XFlow', summary: 'Adult content platforms and creator sites.', partners: conetworkingPartnerGroups.x },
];

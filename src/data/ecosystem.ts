/**
 * Single source of truth for AlienFlowSpace's OWN products: the token, the NFT
 * collections, the in-house AI and the four dApps. Every page presents the same
 * facts from here so nothing drifts between pages.
 */

/* --------------------------------------------------------------- dApps */

export interface Dapp {
  id: 'aitor' | 'ace' | 'adex' | 'atrip';
  name: string;
  type: string;
  description: string;
  /** What members can DO with it — real utility, not marketing. */
  utility: string;
  url: string;
  image: string;
}

export const dapps: Dapp[] = [
  {
    id: 'aitor',
    name: 'AiTor',
    type: 'In-house AI',
    description:
      'The DAO’s own AI assistant, live on the site and in the Telegram mini app.',
    utility: 'Instant answers about the DAO, tokenomics, clubs and partners, 24/7.',
    url: 'https://aitor.alienflow.space',
    image: '/lovable-uploads/apps/ace.png',
  },
    name: 'ACE',
    type: 'Telegram mini app',
    description:
      'The GameFi & eSports mini app on Telegram: tournaments, rewards and competitive gaming inside the DAO.',
    utility: 'Play, compete and earn token rewards from Telegram, wherever you are.',
    url: 'https://ace.alienflow.space',
    image: '/lovable-uploads/apps/adex.png',
  },
  {
    id: 'adex',
    name: 'ADeX',
    type: 'DEX',
    description:
      'Decentralized exchange of the ecosystem: swap, provide liquidity and earn fees.',
    utility: 'Trade the token, NFTs and partner assets without giving up custody.',
    url: 'https://adex.alienflow.space',
    image: '/lovable-uploads/apps/adex.png',
  },
  {
    id: 'atrip',
    name: 'ATrip',
    type: 'Travel & AI',
    description:
      'Everything travelers need in one place: a travel card plus all kinds of partners, combined with our AI.',
    utility: 'Plan, book and move with the travel card and AI-curated partner perks.',
    url: 'https://atrip.alienflow.space',
    image: '/lovable-uploads/apps/atrip.png',
  },
];

/* --------------------------------------------------------------- Token */

export interface TokenAllocation {
  name: string;
  value: number;
  color: string;
}

export interface TokenUtility {
  title: string;
  description: string;
}

export const token = {
  name: 'A₿TC',
  description:
    'The single token that powers the whole ecosystem: it is the membership key to the DAO, the governance vote and the payment method across all four dApps.',
  utilities: [
    {
      title: 'Governance',
      description: 'Vote on proposals and treasury spending across the DAO.',
    },
    {
      title: 'dApp access',
      description: 'Pay for ACE certifications, ADeX fees and ATrip missions with A₿TC.',
    },
    {
      title: 'Clubs & NFT perks',
      description: 'Hold A₿TC to unlock club perks, drops and partner discounts.',
    },
    {
      title: 'Rewards',
      description: 'Earn A₿TC through ATrip missions and community contributions.',
    },
  ] as TokenUtility[],
};

export const tokenomics: TokenAllocation[] = [
  { name: 'Community Rewards', value: 15, color: '#4CAF50' },
  { name: 'Development Reserve Funds', value: 35, color: '#2196F3' },
  { name: 'Liquidity Pools', value: 20, color: '#FFC107' },
  { name: 'Founders Teams', value: 10, color: '#9C27B0' },
  { name: 'Partners', value: 10, color: '#FF5722' },
  { name: 'Marketing', value: 10, color: '#E91E63' },
];

/* ----------------------------------------------------------------- NFTs */

export interface NftUtility {
  title: string;
  description: string;
}

export interface NftCollection {
  id: string;
  name: string;
  description: string;
  url: string;
  image: string;
  items: string;
  utilities: NftUtility[];
}

export const nftCollections: NftCollection[] = [
  {
    id: 'alien69flow',
    name: 'Alien69Flow',
    description: 'Main collection featuring unique alien-themed digital art and collectibles.',
    url: 'https://opensea.io/es/Alien69Flow',
    image: '/lovable-uploads/ALogo.png',
    items: '50+ NFTs',
    utilities: [
      { title: 'Governance boost', description: 'Extra voting weight on DAO proposals.' },
      { title: 'Holder drops', description: 'Airdrops of future collections for holders.' },
    ],
  },
  {
    id: 'alienflowspace-passport',
    name: 'DAO Passport',
    description: 'Exclusive DAO membership tokens granting early access to all features.',
    url: 'https://opensea.io/es/AlienFlowSpace',
    image: '/lovable-uploads/CoNetWorKingLogo.png',
    items: '30+ NFTs',
    utilities: [
      { title: 'Early access', description: 'First access to new dApps, clubs and features.' },
      { title: 'Governance rights', description: 'Vote on proposals from day one.' },
      { title: 'Partner perks', description: 'Discounts and priority access across club partners.' },
    ],
  },
];

/* ----------------------------------------------------------------- Icons */

export const dappIcons: Record<Dapp['id'], string> = {
  aitor: '🤖',
  ace: '🎓',
  adex: '🔁',
  atrip: '🚀',
};

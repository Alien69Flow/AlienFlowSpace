/**
 * Single source of truth for AlienFlowSpace's OWN products: the token, the NFT
 * collections, the in-house AI and the four dApps. Every page presents the same
 * facts from here so nothing drifts between pages.
 */

import aiTorAvatar from '@/assets/ai-tor-avatar.webp';

/* --------------------------------------------------------------- dApps */

export interface Dapp {
  id: 'aitor' | 'ace' | 'adex' | 'atrip';
  name: string;
  url: string;
  image: string;
}

export const dapps: Dapp[] = [
  {
    id: 'aitor',
    name: 'AiTor',
    url: 'https://aitor.alienflow.space',
    image: aiTorAvatar,
  },
  {
    id: 'ace',
    name: 'ACE',
    url: 'https://ace.alienflow.space',
    image: '/lovable-uploads/apps/ace.webp',
  },
  {
    id: 'adex',
    name: 'ADeX',
    url: 'https://adex.alienflow.space',
    image: '/lovable-uploads/apps/adex.webp',
  },
  {
    id: 'atrip',
    name: 'ATrip',
    url: 'https://atrip.alienflow.space',
    image: '/lovable-uploads/apps/atrip.png',
  },
];

/* --------------------------------------------------------------- Token */

export interface TokenAllocation {
  value: number;
  color: string;
}

export const token = {
  name: 'A₿TC',
  /** Number of utility rows translated under own.tu.* */
  utilityCount: 4,
};

export const tokenomics: TokenAllocation[] = [
  { value: 15, color: '#4CAF50' },
  { value: 35, color: '#2196F3' },
  { value: 20, color: '#FFC107' },
  { value: 10, color: '#9C27B0' },
  { value: 10, color: '#FF5722' },
  { value: 10, color: '#E91E63' },
];

/* ----------------------------------------------------------------- NFTs */

export interface NftCollection {
  id: string;
  name: string;
  url: string;
  image: string;
  items: string;
  /** Number of utility rows translated under own.nft.*.u*. */
  utilityCount: number;
}

export const nftCollections: NftCollection[] = [
  {
    id: 'alien69flow',
    name: 'Alien69Flow',
    url: 'https://opensea.io/es/Alien69Flow',
    image: '/lovable-uploads/ALogo.png',
    items: '50+ NFTs',
    utilityCount: 2,
  },
  {
    id: 'alienflowspace-passport',
    name: 'DAO Passport',
    url: 'https://opensea.io/es/AlienFlowSpace',
    image: '/lovable-uploads/CoNetWorKingLogo.png',
    items: '30+ NFTs',
    utilityCount: 3,
  },
];

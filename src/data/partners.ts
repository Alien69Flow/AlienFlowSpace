/**
 * Fuente única de socios y plataformas para las tres páginas (Academy, Clubs y
 * CoNetWorKing). Cada espacio muestra los flujos que le corresponden, pero los
 * nombres, enlaces oficiales y descripciones viven aquí para que nunca se
 * desincronicen entre páginas.
 *
 * `logo` es opcional: si falta o la imagen falla, las páginas muestran el
 * favicon oficial del dominio y, si ni eso carga, un monograma.
 */

export interface Platform {
  name: string;
  url?: string;
  /** Dominio del enlace, sin protocolo ni `www.`; se deriva de `url`. */
  domain?: string;
  /** Categoría temática de la ficha (Academy, AIFlow, CashFlow, GameFlow…). */
  category?: string;
  /** Etiquetas breves y verificables del servicio. */
  tags?: string[];
  /** Idioma principal del sitio, en código ISO 639-1 (`es`, `en`, ...). */
  language?: string;
  /** Modelo de acceso: gratis (`free`) o de pago (`paid`). */
  pricing?: 'free' | 'paid';
  /** Punto de entrada recomendado: se muestra primero como «Empieza aquí». */
  starter?: boolean;
  /** Fecha de la última comprobación, en formato ISO `YYYY-MM-DD`. */
  checkedAt?: string;
  description?: string;
  logo?: string;
  /** Logo claro sobre fondo transparente: en el muro va sobre pastilla oscura. */
  dark?: boolean;
  /** Dominio alternativo para el favicon cacheado (p. ej. una landing de afiliado). */
  faviconDomain?: string;
}

export type Partner = Platform;

export interface PartnerCategory {
  label: string;
  /** Resumen de una línea que se muestra bajo el título de la categoría. */
  summary?: string;
  partners: Platform[];
}

/* ------------------------------------------------------------------ Academy */

export const academyPartners: Platform[] = [
  { name: 'Academia', url: 'https://www.academia.edu/', domain: 'academia.edu', category: 'Academy', logo: '/lovable-uploads/Academy/Academia.svg', description: 'Academic research network' },
  { name: 'AulaFacil', url: 'https://www.aulafacil.com/', domain: 'aulafacil.com', category: 'Academy', logo: '/lovable-uploads/Academy/AulaFacil.png', description: 'Free online courses (ES)' },
  { name: 'Codecademy', url: 'https://www.codecademy.com/', domain: 'codecademy.com', category: 'Academy', description: 'Interactive coding courses' },
  { name: 'Coursera', starter: true, url: 'https://www.coursera.org/', domain: 'coursera.org', category: 'Academy', description: 'Online university courses' },
  { name: 'Cursa', url: 'https://cursa.app/', domain: 'cursa.app', category: 'Academy', logo: '/lovable-uploads/Academy/Cursa.webp', description: 'Free education platform' },
  { name: 'edX', url: 'https://www.edx.org/', domain: 'edx.org', category: 'Academy', logo: '/lovable-uploads/Academy/edX.png', description: 'University-level courses' },
  { name: 'FreeCodeCamp', starter: true, url: 'https://www.freecodecamp.org/', domain: 'freecodecamp.org', category: 'Academy', description: 'Free web development curriculum' },
  { name: 'GrowGoogle', url: 'https://grow.google/', domain: 'grow.google', category: 'Academy', logo: '/lovable-uploads/Academy/GrowGoogle.png', description: 'Google skills training', dark: true },
  { name: 'Harvard Online', url: 'https://www.harvardonline.harvard.edu/', domain: 'harvardonline.harvard.edu', category: 'Academy', description: 'Harvard online programs' },
  { name: 'Hotmart', url: 'https://www.hotmart.com/', domain: 'hotmart.com', category: 'Academy', logo: '/lovable-uploads/Academy/Hotmart.png', description: 'Digital products platform' },
  { name: 'Khan Academy', starter: true, url: 'https://www.khanacademy.org/', domain: 'khanacademy.org', category: 'Academy', description: 'Free world-class education' },
  { name: 'MasterClass', url: 'https://www.masterclass.com/', domain: 'masterclass.com', category: 'Academy', logo: '/lovable-uploads/Academy/MasterClass.jpeg', description: 'Learn from the best' },
  { name: 'MIT OCW', url: 'https://ocw.mit.edu/', domain: 'ocw.mit.edu', category: 'Academy', description: 'Open courseware from MIT' },
  { name: 'Class Central', url: 'https://www.classcentral.com/', domain: 'classcentral.com', category: 'Academy', description: 'MOOC catalogue and search' },
  { name: 'Pluralsight', url: 'https://www.pluralsight.com/', domain: 'pluralsight.com', category: 'Academy', description: 'Tech skills platform' },
  { name: 'Skillshare', url: 'https://www.skillshare.com/', domain: 'skillshare.com', category: 'Academy', logo: '/lovable-uploads/Academy/SkillShare.jpeg', description: 'Creative skills platform' },
  { name: 'Stanford Online', url: 'https://online.stanford.edu/', domain: 'online.stanford.edu', category: 'Academy', description: 'Stanford online programs' },
  { name: 'Udacity', url: 'https://www.udacity.com/', domain: 'udacity.com', category: 'Academy', logo: '/lovable-uploads/Academy/Udacity.svg', description: 'Tech nanodegrees' },
  { name: 'UNED', url: 'https://iedra.uned.es/', domain: 'iedra.uned.es', category: 'Academy', logo: '/lovable-uploads/Academy/UNED.png', description: 'Spanish distance university' },
  { name: 'UNSSC', url: 'https://www.unssc.org/', domain: 'unssc.org', category: 'Academy', logo: '/lovable-uploads/Academy/UNSSC-mark.png', description: 'UN staff college', dark: true },
  { name: 'Unity Learn', url: 'https://learn.unity.com/', domain: 'learn.unity.com', category: 'Academy', logo: '/lovable-uploads/Academy/UnityLearn.svg', description: 'Game development education', dark: true },
  { name: 'Unreal Engine', url: 'https://www.unrealengine.com/en-US/learn', domain: 'unrealengine.com', category: 'Academy', description: 'Game engine education' },
];

/* ------------------------------------------------------------------- AI flow */

export const aiFlow: Platform[] = [
  { name: 'Bolt', url: 'https://bolt.cello.so/3ULpYIYBm4L', domain: 'bolt.cello.so', category: 'AIFlow', faviconDomain: 'bolt.new', description: 'AI-powered app & website builder', dark: true },
  { name: 'ChatGPT', starter: true, url: 'https://chatgpt.com', domain: 'chatgpt.com', category: 'AIFlow', logo: '/chatgpt-logo.svg', description: 'AI chatbot by OpenAI', dark: true },
  { name: 'Claude', starter: true, url: 'https://claude.ai', domain: 'claude.ai', category: 'AIFlow', logo: '/claude-logo.svg', description: 'AI assistant by Anthropic' },
  { name: 'Cursor', starter: true, url: 'https://cursor.com/', domain: 'cursor.com', category: 'AIFlow', description: 'AI code editor' },
  { name: 'DeepSeek', url: 'https://www.deepseek.com/', domain: 'deepseek.com', category: 'AIFlow', description: 'Open-source AI reasoning models' },
  { name: 'ElevenLabs', starter: true, url: 'https://try.elevenlabs.io/Alien', domain: 'try.elevenlabs.io', category: 'AIFlow', logo: '/elevenlabs-logo.svg', description: 'AI voice generation' },
  { name: 'Freebuff', url: 'https://freebuff.com/?ref=ref-60ce24f6-faf8-486e-80ef-618cc51fe963', domain: 'freebuff.com', category: 'AIFlow', logo: '/freebuff-logo.svg', description: 'Free AI coding agent' },
  { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', domain: 'github.com', category: 'AIFlow', logo: '/copilot-logo.svg', description: 'AI code completion tool' },
  { name: 'Gemini AI', url: 'https://gemini.google.com', domain: 'gemini.google.com', category: 'AIFlow', logo: '/gemini-logo.svg', description: 'AI assistant by Google' },
  { name: 'Grok', url: 'https://grok.com/', domain: 'grok.com', category: 'AIFlow', logo: '/grok-logo.svg', description: 'AI by xAI' },
  { name: 'Hugging Face', url: 'https://huggingface.co/', domain: 'huggingface.co', category: 'AIFlow', description: 'Open AI models hub', dark: true },
  { name: 'Leonardo AI', url: 'https://leonardo.ai/', domain: 'leonardo.ai', category: 'AIFlow', description: 'AI art and image generation' },
  { name: 'Lovable', url: 'https://lovable.dev/invite/VPTZ5JI', domain: 'lovable.dev', category: 'AIFlow', description: 'AI app builder platform' },
  { name: 'Manus', url: 'https://manus.im/', domain: 'manus.im', category: 'AIFlow', description: 'Autonomous AI agent' },
  { name: 'Midjourney', url: 'https://www.midjourney.com/', domain: 'midjourney.com', category: 'AIFlow', logo: '/midjourney-logo.svg', description: 'AI image generation', dark: true },
  { name: 'OpenHands', url: 'https://www.openhands.dev/', domain: 'openhands.dev', category: 'AIFlow', description: 'Open-source AI software agents' },
  { name: 'Perplexity', starter: true, url: 'https://www.perplexity.ai/', domain: 'perplexity.ai', category: 'AIFlow', description: 'AI-powered answer engine' },
  { name: 'Replit', url: 'https://replit.com/', domain: 'replit.com', category: 'AIFlow', description: 'AI coding and hosting platform' },
  { name: 'Runway', url: 'https://runway.com/', domain: 'runway.com', category: 'AIFlow', description: 'AI video generation' },
  { name: 'Suno', url: 'https://suno.com/@alien69flow', domain: 'suno.com', category: 'AIFlow', description: 'AI music generation' },
  { name: 'Mistral', url: 'https://mistral.ai/', domain: 'mistral.ai', category: 'AIFlow', description: 'European open-weight AI models' },
  { name: 'Groq', url: 'https://groq.com/', domain: 'groq.com', category: 'AIFlow', description: 'Low-latency AI inference on custom chips' },
  { name: 'Ollama', url: 'https://ollama.com/', domain: 'ollama.com', category: 'AIFlow', description: 'Run open-source AI models locally' },
  { name: 'Together AI', url: 'https://www.together.ai/', domain: 'together.ai', category: 'AIFlow', description: 'Cloud platform for open-source AI models' },
];

/* ------------------------------------------------------------------ Ads flow */

export const adsFlow: Platform[] = [
  { name: 'AADS', url: 'https://aads.com/advertise/?partner=2454032', domain: 'aads.com', category: 'AdsFlow', description: 'Crypto ad network platform' },
  { name: 'Google Ads', starter: true, url: 'https://business.google.com/us/google-ads/', domain: 'business.google.com', category: 'AdsFlow', description: 'Search & display advertising' },
  { name: 'Meta Ads', starter: true, url: 'https://www.facebook.com/business/ads', domain: 'facebook.com', category: 'AdsFlow', description: 'Facebook & Instagram ads' },
  { name: 'LinkedIn Ads', url: 'https://business.linkedin.com/advertise/ads', domain: 'business.linkedin.com', category: 'AdsFlow', description: 'Professional ad network' },
  { name: 'Reddit Ads', url: 'https://www.business.reddit.com/', domain: 'business.reddit.com', category: 'AdsFlow', description: 'Community-based ads' },
  { name: 'TikTok Ads', url: 'https://ads.tiktok.com', domain: 'ads.tiktok.com', category: 'AdsFlow', description: 'Short-video ads' },
  { name: 'X Ads', url: 'https://business.x.com/en/advertising', domain: 'business.x.com', category: 'AdsFlow', description: 'Social ads on X' },
  { name: 'Amazon Ads', url: 'https://advertising.amazon.com/', domain: 'advertising.amazon.com', category: 'AdsFlow', description: 'Retail and sponsored product ads' },
  { name: 'Microsoft Advertising', url: 'https://ads.microsoft.com/', domain: 'ads.microsoft.com', category: 'AdsFlow', description: 'Search, shopping and audience ads' },
  { name: 'Pinterest Business', url: 'https://business.pinterest.com/', domain: 'business.pinterest.com', category: 'AdsFlow', description: 'Visual discovery and promoted pins' },
];

/* ------------------------------------------------------------------ Art flow */

export const artFlow: Platform[] = [
  { name: 'Audius', url: 'https://audius.co/', domain: 'audius.co', category: 'ArtFlow', logo: '/lovable-uploads/Clubs/Audius.svg', description: 'Decentralized music streaming' },
  { name: 'Foundation', url: 'https://foundation.app/', domain: 'foundation.app', category: 'ArtFlow', description: 'Curated digital art NFTs' },
  { name: 'Manifold', url: 'https://manifold.xyz/', domain: 'manifold.xyz', category: 'ArtFlow', description: 'Self-serve NFT creation tools' },
  { name: 'OpenSea', starter: true, url: 'https://opensea.io/', domain: 'opensea.io', category: 'ArtFlow', description: 'Largest NFT marketplace' },
  { name: 'Rarible', url: 'https://rarible.com/', domain: 'rarible.com', category: 'ArtFlow', description: 'Community-owned NFT marketplace' },
  { name: 'Bandcamp', starter: true, url: 'https://bandcamp.com/', domain: 'bandcamp.com', category: 'ArtFlow', description: 'Direct-to-fan music marketplace and artist pages' },
  { name: 'SoundCloud', url: 'https://soundcloud.com/', domain: 'soundcloud.com', category: 'ArtFlow', logo: '/lovable-uploads/Clubs/Soundcloud.svg', description: 'Music sharing and discovery' },
  { name: 'Spotify', starter: true, url: 'https://open.spotify.com/', domain: 'open.spotify.com', category: 'ArtFlow', logo: '/lovable-uploads/Clubs/Spotify.svg', description: 'Leading music streaming service', dark: true },
  { name: 'SuperRare', url: 'https://superrare.com/', domain: 'superrare.com', category: 'ArtFlow', description: 'Fine art NFT marketplace' },
  { name: 'YouTube', url: 'https://youtube.com/', domain: 'youtube.com', category: 'ArtFlow', logo: '/lovable-uploads/Clubs/YouTube.svg', description: 'Video and music content platform' },
];

/* ----------------------------------------------------------------- Cash flow */

/** Exchanges y neobancos con tarjeta (sección "Card Wallets" en Clubs). */
export const cashExchanges: Platform[] = [
  { name: 'Binance', starter: true, url: 'https://binance.com/', domain: 'binance.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Binance.svg', description: 'Crypto trading with card and earn rewards', dark: true },
  { name: 'BingX', url: 'https://bingx.com/referral-program/QCXRKM', domain: 'bingx.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/BingX.png', description: 'Copy trading platform with crypto card' },
  { name: 'Bitget', url: 'https://www.bitget.com/', domain: 'bitget.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Bitget.png', description: 'Trading and rewards with crypto card', dark: true },
  { name: 'Bybit', url: 'https://www.bybit.com/invite?ref=Q15Q4M', domain: 'bybit.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Bybit.png', description: 'Derivatives trading with card benefits' },
  { name: 'Coinbase', starter: true, url: 'https://www.coinbase.com/join/EC2PSZT?src', domain: 'coinbase.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Coinbase.svg', description: 'US-based exchange with debit card' },
  { name: 'Crypto.com', url: 'https://crypto.com/app/una5xskncn', domain: 'crypto.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Cryptocom.svg', description: 'Visa card with up to 8% cashback' },
  { name: 'Gemini Exchange', url: 'https://www.gemini.com/', domain: 'gemini.com', category: 'CashFlow', description: 'Regulated crypto exchange with credit card' },
  { name: 'Nexo', url: 'https://nexo.com/ref/x6ts3r0kb2?src', domain: 'nexo.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/NexoLogo.svg', description: 'Crypto-backed card with instant credit' },
  { name: 'Pionex', url: 'https://www.pionex.com/es/signUp?r=0TTkucC3Gy7', domain: 'pionex.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/PionexLogo.svg', description: 'Trading bots with crypto card access', dark: true },
  { name: 'Revolut', url: 'https://www.revolut.com/', domain: 'revolut.com', category: 'CashFlow', description: 'Banking app with crypto and card' },
  { name: 'Wirex', url: 'https://wirexapp.com/', domain: 'wirexapp.com', category: 'CashFlow', description: 'Multi-currency card with crypto rewards' },
];

export const coldWallets: Platform[] = [
  { name: 'Ledger', starter: true, url: 'https://www.ledger.com/', domain: 'ledger.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Ledger.jpg', description: 'Hardware security with Nano devices' },
  { name: 'Material Bitcoin', url: 'https://materialbitcoin.com/AlienFlowSpace', domain: 'materialbitcoin.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/MaterialBitcoin.png', description: 'Premium metal wallet storage' },
  { name: 'SafePal', url: 'https://www.safepal.com/', domain: 'safepal.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/SafePal.png', description: 'Affordable hardware wallet solution' },
  { name: 'Tangem', url: 'https://tangem.com/invite/AN85VR', domain: 'tangem.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Tangem.png', description: 'Card-shaped hardware wallet, NFC-powered' },
  { name: 'Trezor', starter: true, url: 'https://trezor.io/', domain: 'trezor.io', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Trezor.svg', description: 'Open-source hardware wallet security' },
];

export const hotWallets: Platform[] = [
  { name: 'Atomic Wallet', url: 'https://atomicwallet.io/', domain: 'atomicwallet.io', category: 'CashFlow', logo: '/lovable-uploads/Clubs/AtomicWallet.svg', description: 'Non-custodial multi-chain wallet', dark: true },
  { name: 'Base', url: 'https://www.base.org/', domain: 'base.org', category: 'CashFlow', description: 'Coinbase L2 for low-cost transactions' },
  { name: 'Bitget Wallet', url: 'https://web3.bitget.com/', domain: 'web3.bitget.com', category: 'CashFlow', description: 'Multi-chain DeFi wallet' },
  { name: 'Crypto Onchain', url: 'https://crypto.com/onchain', domain: 'crypto.com', category: 'CashFlow', description: 'Crypto.com self-custody wallet' },
  { name: 'Exodus', url: 'https://www.exodus.com/', domain: 'exodus.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Exodus.svg', description: 'Beautiful desktop and mobile wallet' },
  { name: 'Kraken Wallet', url: 'https://www.kraken.com/wallet', domain: 'kraken.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Kraken.svg', description: 'Self-custody with DeFi access' },
  { name: 'MetaMask', starter: true, url: 'https://metamask.com/', domain: 'metamask.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/MetaMask.svg', description: 'Leading Ethereum and EVM wallet' },
  { name: 'OKX', url: 'https://my.okx.com/join/11556162', domain: 'my.okx.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/OKX.svg', description: 'Web3 wallet with DeFi integration' },
  { name: 'Phantom', url: 'https://phantom.com', domain: 'phantom.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/PhantomLogo.svg', description: 'Solana ecosystem wallet', dark: true },
  { name: 'Pi Network', url: 'https://minepi.com/Aitor69Alien', domain: 'minepi.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/PiNetwork.svg', description: 'Mobile mining and wallet app', dark: true },
  { name: 'Trust Wallet', starter: true, url: 'https://trustwallet.com/', domain: 'trustwallet.com', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Trust Wallet.svg', description: 'Binance multi-chain wallet' },
];

/** Cadenas y protocolos base (CashFlow de Academy, footer). */
export const cashChains: Platform[] = [
  { name: 'Aragon DAO', url: 'https://www.aragon.org/', domain: 'aragon.org', category: 'CashFlow', logo: '/lovable-uploads/AragonDAOLogo.svg', description: 'DAO governance platform', dark: true },
  { name: 'Bitcoin', starter: true, url: 'https://bitcoin.org/', domain: 'bitcoin.org', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Bitcoin.svg', description: 'Original proof-of-work chain', dark: true },
  { name: 'Cosmos', url: 'https://cosmos.network/', domain: 'cosmos.network', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Cosmos.svg', description: 'Interconnected blockchains hub' },
  { name: 'Ethereum', starter: true, url: 'https://ethereum.org/', domain: 'ethereum.org', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Ethereum.svg', description: 'Smart contract leading chain' },
  { name: 'PancakeSwap', url: 'https://pancake.xyz/', domain: 'pancake.xyz', category: 'CashFlow', logo: '/lovable-uploads/Clubs/PancakeSwap.svg', description: 'BNB chain DEX and yield farming' },
  { name: 'Polygon', url: 'https://polygon.technology/', domain: 'polygon.technology', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Polygon.svg', description: 'Ethereum scaling layer' },
  { name: 'pump.fun', url: 'https://pump.fun/', domain: 'pump.fun', category: 'CashFlow', description: 'Solana memecoin launchpad' },
  { name: 'Tron DAO', url: 'https://trondao.org/', domain: 'trondao.org', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Tron.svg', description: 'Decentralized internet chain' },
  { name: 'Uniswap', url: 'https://app.uniswap.org/', domain: 'app.uniswap.org', category: 'CashFlow', logo: '/lovable-uploads/Clubs/Uniswap.svg', description: 'Leading Ethereum DEX' },
];

/** Datos y analítica de mercado (CashFlow de Academy y DataFlow). */
export const cashData: Platform[] = [
  { name: 'CoinGecko', starter: true, url: 'https://www.coingecko.com/', domain: 'coingecko.com', category: 'CashFlow', logo: '/lovable-uploads/CoinGeckoLogo.svg', description: 'Crypto data platform' },
  { name: 'CoinGlass', url: 'https://www.coinglass.com/', domain: 'coinglass.com', category: 'CashFlow', logo: '/lovable-uploads/CoinGlassLogo.jpeg', description: 'Crypto derivatives data' },
  { name: 'CoinMarketCap', url: 'https://coinmarketcap.com/', domain: 'coinmarketcap.com', category: 'CashFlow', logo: '/lovable-uploads/CoinMarketCapLogo.jpeg', description: 'Crypto market data' },
  { name: 'DefiLlama', starter: true, url: 'https://defillama.com/', domain: 'defillama.com', category: 'CashFlow', description: 'DeFi TVL analytics' },
  { name: 'Predik', url: 'https://predik.io/', domain: 'predik.io', category: 'CashFlow', description: 'AI market predictions' },
];

/* ----------------------------------------------------------------- Data flow */

export const dataFlow: Platform[] = [
  { name: 'Alchemy', url: 'https://www.alchemy.com/', domain: 'alchemy.com', category: 'DataFlow', logo: '/lovable-uploads/Academy/Alchemy.png', description: 'Web3 development platform' },
  { name: 'DappRadar', url: 'https://dappradar.com/', domain: 'dappradar.com', category: 'DataFlow', logo: '/lovable-uploads/DappRadarLogo.jpeg', description: 'DApp analytics and rankings' },
  { name: 'Dune Analytics', starter: true, url: 'https://dune.com/', domain: 'dune.com', category: 'DataFlow', description: 'On-chain data dashboards' },
  { name: 'Etherscan', starter: true, url: 'https://etherscan.io/', domain: 'etherscan.io', category: 'DataFlow', description: 'Ethereum block explorer' },
  { name: 'GitBook', url: 'https://alienflowspace.gitbook.io/DAO', domain: 'alienflowspace.gitbook.io', category: 'DataFlow', faviconDomain: 'gitbook.com', description: 'DAO documentation platform' },
  { name: 'Glassnode', url: 'https://glassnode.com/', domain: 'glassnode.com', category: 'DataFlow', description: 'On-chain market intelligence' },
  { name: 'HackMD', url: 'https://hackmd.io/@Alien69Flow', domain: 'hackmd.io', category: 'DataFlow', logo: '/lovable-uploads/Academy/HackMD.svg', description: 'Collaborative markdown', dark: true },
  { name: 'HackerRank', url: 'https://www.hackerrank.com/profile/Alien69Flow', domain: 'hackerrank.com', category: 'DataFlow', logo: '/lovable-uploads/Academy/HackerRank.svg', description: 'Coding challenges' },
  { name: 'Kaggle', url: 'https://www.kaggle.com/', domain: 'kaggle.com', category: 'DataFlow', description: 'Data science competitions' },
  { name: 'Blockworks', url: 'https://app.blockworks.com/', domain: 'app.blockworks.com', category: 'DataFlow', description: 'Crypto research and data' },
  { name: 'Mempool', url: 'https://mempool.space/', domain: 'mempool.space', category: 'DataFlow', description: 'Bitcoin blockchain explorer' },
  { name: 'Santiment', url: 'https://santiment.net/', domain: 'santiment.net', category: 'DataFlow', description: 'On-chain and social metrics' },
  { name: 'TradingView', starter: true, url: 'https://www.tradingview.com/', domain: 'tradingview.com', category: 'DataFlow', description: 'Market charts, indicators and trading analysis' },
];

/* ------------------------------------------------------------------ Eco flow */

/** Educación y divulgación medioambiental. */
export const ecoEdu: Platform[] = [
  { name: 'Climate Reanalyzer', url: 'https://climatereanalyzer.org/', domain: 'climatereanalyzer.org', category: 'EcoFlow', logo: '/lovable-uploads/Academy/ClimateReanalyzer.svg', description: 'Climate data & analytics' },
  { name: 'Explore', url: 'https://explore.org/', domain: 'explore.org', category: 'EcoFlow', logo: '/lovable-uploads/Academy/Explore-mark.png', description: 'Nature & animal live cams' },
  { name: 'OEGlobal', url: 'https://www.oeglobal.org/', domain: 'oeglobal.org', category: 'EcoFlow', logo: '/lovable-uploads/Academy/OEGlobal.jpeg', description: 'Open education network' },
  { name: 'OpenUpEd', url: 'https://www.openuped.eu/', domain: 'openuped.eu', category: 'EcoFlow', logo: '/lovable-uploads/Academy/OpenUpEd.jpeg', description: 'European open MOOCs' },
  { name: 'WWF', starter: true, url: 'https://www.worldwildlife.org/', domain: 'worldwildlife.org', category: 'EcoFlow', description: 'Wildlife conservation programs' },
];

/** ReFi y mercados de carbono. */
export const ecoReFi: Platform[] = [
  { name: 'Celo', url: 'https://celo.org/', domain: 'celo.org', category: 'EcoFlow', description: 'Carbon-negative blockchain' },
  { name: 'Gitcoin', url: 'https://gitcoin.co/', domain: 'gitcoin.co', category: 'EcoFlow', description: 'Open-source public goods funding' },
  { name: 'Gold Standard', starter: true, url: 'https://www.goldstandard.org/', domain: 'goldstandard.org', category: 'EcoFlow', description: 'Carbon credit certification' },
  { name: 'Klima Protocol', url: 'https://www.klimaprotocol.com/', domain: 'klimaprotocol.com', category: 'EcoFlow', description: 'Open infrastructure for carbon markets' },
  { name: 'Sylvera', url: 'https://www.sylvera.com/', domain: 'sylvera.com', category: 'EcoFlow', description: 'Carbon credit ratings and data' },
  { name: 'Regen Network', url: 'https://www.regen.network/', domain: 'regen.network', category: 'EcoFlow', description: 'Ecological credits on-chain' },
  { name: 'Refi DAO', url: 'https://www.refidao.com/', domain: 'refidao.com', category: 'EcoFlow', description: 'Regenerative finance community and research' },
  { name: 'Tree-Nation', starter: true, url: 'https://tree-nation.com/', domain: 'tree-nation.com', category: 'EcoFlow', description: 'Reforestation and tree planting' },
  { name: 'Toucan Protocol', url: 'https://toucan.earth/', domain: 'toucan.earth', category: 'EcoFlow', description: 'On-chain carbon credits' },
  { name: 'Verra', url: 'https://verra.org/', domain: 'verra.org', category: 'EcoFlow', description: 'Voluntary carbon standards' },
];

/** Tiendas y plataformas de impresión bajo demanda para el merch de EcoFlow. */
export const ecoStores: Platform[] = [
  { name: 'Amazon', starter: true, url: 'https://www.amazon.com/', domain: 'amazon.com', category: 'EcoFlow', description: 'Global marketplace for everyday eco products' },
  { name: 'Shopify', url: 'https://www.shopify.com/', domain: 'shopify.com', category: 'EcoFlow', description: 'Storefront platform for independent brands' },
  { name: 'Temu', url: 'https://www.temu.com/', domain: 'temu.com', category: 'EcoFlow', description: 'Value marketplace for home and lifestyle goods' },
  { name: 'SHEIN', url: 'https://us.shein.com/', domain: 'us.shein.com', category: 'EcoFlow', description: 'Fashion marketplace for clothing and accessories' },
  { name: 'Printify', url: 'https://printify.com/', domain: 'printify.com', category: 'EcoFlow', description: 'Print-on-demand merch production network' },
  { name: 'Printful', url: 'https://www.printful.com/', domain: 'printful.com', category: 'EcoFlow', description: 'Print-on-demand and warehousing for apparel' },
  { name: 'Etsy', url: 'https://www.etsy.com/', domain: 'etsy.com', category: 'EcoFlow', description: 'Handmade and eco-friendly marketplace' },
  { name: 'AliExpress', url: 'https://www.aliexpress.com/', domain: 'aliexpress.com', category: 'EcoFlow', description: 'Global marketplace for accessories and gadgets' },
  { name: 'eBay', url: 'https://www.ebay.com/', domain: 'ebay.com', category: 'EcoFlow', description: 'Global marketplace for new and pre-owned goods' },
  { name: 'Mercado Libre', url: 'https://www.mercadolibre.com/', domain: 'mercadolibre.com', category: 'EcoFlow', description: 'Latin American marketplace for eco products' },
];

/* ----------------------------------------------------------------- Game flows */

/** eSports y competición. */
export const gameFlow: Platform[] = [
  { name: 'ArenaGG', url: 'https://arenagg.com/', domain: 'arenagg.com', category: 'GameFlow', logo: '/lovable-uploads/Clubs/ArenaGG.png', description: 'Tournament hosting and team management', dark: true },
  { name: 'Battlefy', starter: true, url: 'https://battlefy.com/', domain: 'battlefy.com', category: 'GameFlow', logo: '/lovable-uploads/Clubs/Battlefy-icon.svg', description: 'eSports tournament organization', dark: true },
  { name: 'BlitzGG', url: 'https://blitz.gg/', domain: 'blitz.gg', category: 'GameFlow', logo: '/lovable-uploads/Clubs/BlitzGG-icon.svg', description: 'Performance analytics and coaching', dark: true },
  { name: 'ESL Gaming', starter: true, url: 'https://esl.com/', domain: 'esl.com', category: 'GameFlow', logo: '/lovable-uploads/Clubs/ESL.svg', description: "World's largest eSports company" },
  { name: 'ZEBEDEE', url: 'https://zbd.link/hcHi/invite?af_sub1=S2S7IY', domain: 'zbd.link', category: 'GameFlow', logo: '/lovable-uploads/Clubs/ZBD.svg', description: 'Bitcoin gaming and rewards' },
  { name: 'FACEIT', url: 'https://www.faceit.com/', domain: 'faceit.com', category: 'GameFlow', description: 'Competitive matchmaking and esports leagues' },
  { name: 'Start.gg', url: 'https://www.start.gg/', domain: 'start.gg', category: 'GameFlow', description: 'Tournament brackets and community events' },
  { name: 'Liquipedia', url: 'https://liquipedia.net/', domain: 'liquipedia.net', category: 'GameFlow', description: 'Open esports wiki, teams and results' },
  { name: 'Esports Charts', url: 'https://escharts.com/', domain: 'escharts.com', category: 'GameFlow', description: 'Esports viewership analytics and rankings' },
  { name: 'Toornament', url: 'https://www.toornament.com/', domain: 'toornament.com', category: 'GameFlow', description: 'Tournament creation and league management' },
];

/** GameFi: juegos play-to-earn y mundos virtuales. */
export const gameFi: Platform[] = [
  { name: 'Axie Infinity', starter: true, url: 'https://app.axieinfinity.com/', domain: 'app.axieinfinity.com', category: 'GameFi', description: 'Play-to-earn creature battling game' },
  { name: 'Big Time', url: 'https://bigtime.gg/', domain: 'bigtime.gg', category: 'GameFi', description: 'Action RPG with player-owned loot' },
  { name: 'Challengermode', url: 'https://www.challengermode.com/', domain: 'challengermode.com', category: 'GameFi', description: 'Esports tournaments with cash prizes' },
  { name: 'GAMEE', url: 'https://www.gamee.com/', domain: 'gamee.com', category: 'GameFi', description: 'Mobile gaming with Arc8 tournaments' },
  { name: 'Gods Unchained', url: 'https://godsunchained.com/', domain: 'godsunchained.com', category: 'GameFi', description: 'Trading-card game with player-owned cards' },
  { name: 'Illuvium', url: 'https://chaos.illuvium.io/', domain: 'chaos.illuvium.io', category: 'GameFi', faviconDomain: 'illuvium.io', description: 'Open-world RPG with NFT creatures' },
  { name: 'Immutable Play', url: 'https://play.immutable.com/', domain: 'play.immutable.com', category: 'GameFi', description: 'Web3 games hub with rewards' },
  { name: 'Off The Grid', url: 'https://otg.gg/', domain: 'otg.gg', category: 'GameFi', description: 'Battle royale shooter with blockchain loot' },
  { name: 'Pixels', url: 'https://www.pixels.xyz/', domain: 'pixels.xyz', category: 'GameFi', description: 'Open-world farming and exploration game' },
  { name: 'Ronin', url: 'https://roninchain.com/', domain: 'roninchain.com', category: 'GameFi', description: 'Gaming-focused blockchain for player-owned economies' },
  { name: 'Splinterlands', url: 'https://splinterlands.com/', domain: 'splinterlands.com', category: 'GameFi', description: 'Collectible card battles with earn mechanics' },
  { name: 'Star Atlas', url: 'https://staratlas.com/', domain: 'staratlas.com', category: 'GameFi', description: 'Space strategy game with player-owned assets' },
  { name: 'The Sandbox', starter: true, url: 'https://docs.sandbox.game/en', domain: 'docs.sandbox.game', category: 'GameFi', faviconDomain: 'sandbox.game', description: 'Voxel metaverse and game creation', dark: true },
];

/* --------------------------------------------------------------- Other flows */

export const healthFlow: Platform[] = [
  { name: 'Calm', starter: true, url: 'https://www.calm.com/', domain: 'calm.com', category: 'HealthFlow', description: 'Sleep and meditation app' },
  { name: 'Fitbit', url: 'https://store.google.com/us/category/watches_trackers', domain: 'store.google.com', category: 'HealthFlow', logo: '/fitbit-logo.svg', faviconDomain: 'fitbit.com', description: 'Activity and health tracking' },
  { name: 'Headspace', url: 'https://www.headspace.com/', domain: 'headspace.com', category: 'HealthFlow', description: 'Meditation & mindfulness', dark: true },
  { name: 'Meslo Ltd', url: 'https://meslo.com/', domain: 'meslo.com', category: 'HealthFlow', description: 'Health technology' },
  { name: 'Motus DAO', url: 'https://motusdao.org/', domain: 'motusdao.org', category: 'HealthFlow', description: 'Wellness community DAO' },
  { name: 'My DNA Bank', url: 'https://mydnabank.io/', domain: 'mydnabank.io', category: 'HealthFlow', description: 'Genomic data storage' },
  { name: 'MyFitnessPal', starter: true, url: 'https://www.myfitnesspal.com/', domain: 'myfitnesspal.com', category: 'HealthFlow', description: 'Nutrition tracking' },
  { name: 'Strava', starter: true, url: 'https://www.strava.com/', domain: 'strava.com', category: 'HealthFlow', description: 'Athletic tracking' },
  { name: 'WHO', url: 'https://www.who.int/', domain: 'who.int', category: 'HealthFlow', description: 'Global health guidance' },
  { name: 'Whoop', url: 'https://www.whoop.com/', domain: 'whoop.com', category: 'HealthFlow', description: 'Health performance wearable' },
  { name: 'Yazio', url: 'https://www.yazio.com/', domain: 'yazio.com', category: 'HealthFlow', description: 'Calorie counter and diet plans' },
  { name: 'Oura', url: 'https://ouraring.com/', domain: 'ouraring.com', category: 'HealthFlow', description: 'Smart ring for sleep and recovery tracking' },
  { name: 'Withings', url: 'https://www.withings.com/', domain: 'withings.com', category: 'HealthFlow', description: 'Connected scales, blood pressure and wearables' },
  { name: 'Garmin Connect', url: 'https://connect.garmin.com/', domain: 'connect.garmin.com', category: 'HealthFlow', description: 'Sports and wellness tracking platform' },
  { name: 'Peloton', url: 'https://www.onepeloton.com/', domain: 'onepeloton.com', category: 'HealthFlow', description: 'Connected fitness classes and equipment' },
  { name: 'AllTrails', url: 'https://www.alltrails.com/', domain: 'alltrails.com', category: 'HealthFlow', description: 'Outdoor trails and activity maps' },
  { name: 'Levels', url: 'https://www.levels.com/', domain: 'levels.com', category: 'HealthFlow', description: 'Metabolic health and glucose insights' },
];

/** Metaverso y mundos virtuales (MetaFlow). */
export const metaFlow: Platform[] = [
  { name: 'Decentraland', starter: true, url: 'https://decentraland.org/', domain: 'decentraland.org', category: 'MetaFlow', description: 'Virtual world with land NFTs' },
  { name: 'VRChat', starter: true, url: 'https://hello.vrchat.com/', domain: 'hello.vrchat.com', category: 'MetaFlow', description: 'Social virtual worlds and user-created avatars' },
  { name: 'Somnium Space', url: 'https://somniumspace.com/', domain: 'somniumspace.com', category: 'MetaFlow', description: 'VR metaverse world' },
  { name: 'Spatial', url: 'https://www.spatial.io/', domain: 'spatial.io', category: 'MetaFlow', description: 'Immersive 3D collaboration spaces' },
  { name: 'The Sandbox', url: 'https://docs.sandbox.game/en', domain: 'docs.sandbox.game', category: 'MetaFlow', faviconDomain: 'sandbox.game', description: 'Voxel metaverse with user-generated worlds', dark: true },
  { name: 'Roblox', url: 'https://www.roblox.com/', domain: 'roblox.com', category: 'MetaFlow', description: 'User-generated 3D experiences and avatars' },
  { name: 'Rec Room', url: 'https://recroom.com/', domain: 'recroom.com', category: 'MetaFlow', description: 'Social VR and multiplayer rooms' },
  { name: 'Voxels', url: 'https://www.voxels.com/', domain: 'voxels.com', category: 'MetaFlow', description: 'Virtual world of user-owned parcels' },
  { name: 'Avaturn', url: 'https://avaturn.me/', domain: 'avaturn.me', category: 'MetaFlow', description: 'Cross-app avatar platform' },
  { name: 'Meta Horizon Worlds', url: 'https://www.meta.com/experiences/worlds/2532035600194083/', domain: 'meta.com', category: 'MetaFlow', description: 'Social VR worlds from Meta' },
];

export const quantumFlow: Platform[] = [
];

/** Computación cuántica y criptografía post-cuántica (QuantumFlow). */
export const quantumComputing: Platform[] = [
  { name: 'AWS Braket', url: 'https://aws.amazon.com/braket/', domain: 'aws.amazon.com', category: 'QuantumFlow', description: 'Cloud quantum computing service' },
  { name: 'Google Quantum AI', url: 'https://quantumai.google/', domain: 'quantumai.google', category: 'QuantumFlow', description: 'Quantum research and tools' },
  { name: 'IBM Quantum', starter: true, url: 'https://www.ibm.com/quantum', domain: 'ibm.com', category: 'QuantumFlow', description: 'Quantum computers and runtime' },
  { name: 'Microsoft Azure Quantum', url: 'https://azure.microsoft.com/en-us/solutions/quantum-computing/', domain: 'azure.microsoft.com', category: 'QuantumFlow', description: 'Azure quantum cloud platform' },
  { name: 'Xanadu', url: 'https://www.xanadu.ai/', domain: 'xanadu.ai', category: 'QuantumFlow', description: 'Photonic quantum computing' },
  { name: 'IonQ', url: 'https://ionq.com/', domain: 'ionq.com', category: 'QuantumFlow', description: 'Trapped-ion quantum computing' },
  { name: 'Quantinuum', url: 'https://www.quantinuum.com/', domain: 'quantinuum.com', category: 'QuantumFlow', description: 'Quantum computing and cybersecurity software' },
  { name: 'Rigetti', url: 'https://www.rigetti.com/', domain: 'rigetti.com', category: 'QuantumFlow', description: 'Superconducting quantum processors and cloud' },
  { name: 'PQShield', url: 'https://pqshield.com/', domain: 'pqshield.com', category: 'QuantumFlow', description: 'Post-quantum cryptography for software and hardware' },
];

/** Regeneración de ecosistemas y conservación (ReFlow). */
export const reFlow: Platform[] = [
  { name: '1t.org', url: 'https://initiatives.weforum.org/forest-future-alliance/home', domain: 'initiatives.weforum.org', category: 'ReFlow', faviconDomain: 'weforum.org', description: 'Global trillion trees platform' },
  { name: 'Conservation International', url: 'https://www.conservation.org/', domain: 'conservation.org', category: 'ReFlow', description: 'Nature protection worldwide' },
  { name: 'Ecosia', starter: true, url: 'https://www.ecosia.org/', domain: 'ecosia.org', category: 'ReFlow', description: 'Search engine that plants trees' },
  { name: 'Justdiggit', url: 'https://justdiggit.org/', domain: 'justdiggit.org', category: 'ReFlow', description: 'Landscape restoration in Africa', dark: true },
  { name: 'Mossy Earth', url: 'https://mossy.earth/', domain: 'mossy.earth', category: 'ReFlow', description: 'Wilderness restoration membership' },
  { name: 'Rainforest Alliance', starter: true, url: 'https://www.rainforest-alliance.org/', domain: 'rainforest-alliance.org', category: 'ReFlow', description: 'Rainforest certification' },
  { name: 'Rewilding Europe', url: 'https://rewildingeurope.com/', domain: 'rewildingeurope.com', category: 'ReFlow', description: 'Wildlife comeback and restored landscapes' },
  { name: 'Trees for the Future', url: 'https://trees.org/', domain: 'trees.org', category: 'ReFlow', description: 'Regenerative agroforestry and tree planting' },
  { name: 'Eden Reforestation Projects', url: 'https://eden-plus.org/', domain: 'eden-plus.org', category: 'ReFlow', description: 'Community-led reforestation and restoration' },
  { name: 'The Nature Conservancy', starter: true, url: 'https://www.nature.org/', domain: 'nature.org', category: 'ReFlow', description: 'Land and water conservation worldwide' },
];

export const spaceFlow: Platform[] = [
  { name: 'CERN', url: 'https://home.cern/', domain: 'home.cern', category: 'SpaceFlow', description: 'Particle physics research' },
  { name: 'ESA', starter: true, url: 'https://www.esa.int/', domain: 'esa.int', category: 'SpaceFlow', logo: '/lovable-uploads/Academy/ESA.svg', description: 'European Space Agency', dark: true },
  { name: 'JAXA', url: 'https://www.jaxa.jp/', domain: 'jaxa.jp', category: 'SpaceFlow', description: 'Japanese space agency' },
  { name: 'KAGRA', url: 'https://gwcenter.icrr.u-tokyo.ac.jp/en/', domain: 'gwcenter.icrr.u-tokyo.ac.jp', category: 'SpaceFlow', logo: '/lovable-uploads/Academy/KAGRA.svg', description: 'Japanese gravitational wave detector' },
  { name: 'LIGO', url: 'https://www.ligo.org/', domain: 'ligo.org', category: 'SpaceFlow', logo: '/lovable-uploads/Academy/LIGO.png', description: 'Gravitational wave research' },
  { name: 'LSC Canfranc', url: 'https://lsc-canfranc.es/', domain: 'lsc-canfranc.es', category: 'SpaceFlow', logo: '/lovable-uploads/Academy/LSC.png', description: 'Canfranc Underground Laboratory' },
  { name: 'Map of the Universe', url: 'https://mapoftheuniverse.net/', domain: 'mapoftheuniverse.net', category: 'SpaceFlow', logo: '/lovable-uploads/Academy/Universe.jpg', description: 'Interactive cosmic map' },
  { name: 'NASA', starter: true, url: 'https://www.nasa.gov/', domain: 'nasa.gov', category: 'SpaceFlow', description: 'US space agency' },
  { name: 'NASA Eyes', url: 'https://eyes.nasa.gov/apps/solar-system/#/home', domain: 'eyes.nasa.gov', category: 'SpaceFlow', description: 'Solar system explorer' },
  { name: 'SpaceX', url: 'https://www.spacex.com/', domain: 'spacex.com', category: 'SpaceFlow', description: 'Private space launch company' },
  { name: 'UNESCO', url: 'https://www.unesco.org/', domain: 'unesco.org', category: 'SpaceFlow', logo: '/lovable-uploads/Academy/Unesco.svg', description: 'UN education & culture', dark: true },
  { name: 'Virgo', url: 'https://www.virgo-gw.eu/', domain: 'virgo-gw.eu', category: 'SpaceFlow', logo: '/lovable-uploads/Academy/Virgo.svg', description: 'European gravitational wave detector' },
];

export const weedFlow: Platform[] = [
  { name: 'Cannabis Training University', url: 'https://cannabistraininguniversity.com/', domain: 'cannabistraininguniversity.com', category: 'WeedFlow', description: 'Professional certification courses' },
  { name: 'Leafly', starter: true, url: 'https://www.leafly.com/', domain: 'leafly.com', category: 'WeedFlow', logo: '/lovable-uploads/Clubs/Leafly.svg', description: 'Cannabis strain database and reviews' },
  { name: 'Weedmaps', starter: true, url: 'https://weedmaps.com/', domain: 'weedmaps.com', category: 'WeedFlow', logo: '/lovable-uploads/Clubs/Weedmaps.svg', description: 'Dispensary finder and education', dark: true },
  { name: 'NORML', url: 'https://norml.org/', domain: 'norml.org', category: 'WeedFlow', description: 'Cannabis law reform and consumer education' },
  { name: 'Project CBD', url: 'https://www.projectcbd.org/', domain: 'projectcbd.org', category: 'WeedFlow', description: 'Cannabinoid science and medical education' },
  { name: 'High Times', url: 'https://hightimes.com/', domain: 'hightimes.com', category: 'WeedFlow', description: 'Cannabis culture, news and strain guides' },
  { name: 'Strainly', url: 'https://www.strainly.io/', domain: 'strainly.io', category: 'WeedFlow', description: 'Marketplace for seeds, clones and genetics' },
  { name: 'SeedFinder', url: 'https://seedfinder.eu/en', domain: 'seedfinder.eu', category: 'WeedFlow', description: 'Strain database with lineages and grow data' },
  { name: 'Sensi Seeds', starter: true, url: 'https://sensiseeds.com/', domain: 'sensiseeds.com', category: 'WeedFlow', description: 'Cannabis seed bank and growing resources' },
  { name: 'Royal Queen Seeds', url: 'https://www.royalqueenseeds.com/', domain: 'royalqueenseeds.com', category: 'WeedFlow', description: 'Cannabis genetics and cultivation guides' },
  { name: 'MJBizDaily', url: 'https://mjbizdaily.com/', domain: 'mjbizdaily.com', category: 'WeedFlow', description: 'Cannabis business news and market analysis' },
];

/** Tokenización de activos del mundo real (RWAFlow). */
export const rwaFlow: Platform[] = [
  { name: 'Ondo', starter: true, url: 'https://ondo.finance/', domain: 'ondo.finance', category: 'RWAFlow', description: 'Institutional-grade tokenized treasuries and funds' },
  { name: 'Maple', url: 'https://maple.finance/', domain: 'maple.finance', category: 'RWAFlow', description: 'Onchain asset management and private credit' },
  { name: 'Goldfinch', url: 'https://goldfinch.finance/', domain: 'goldfinch.finance', category: 'RWAFlow', description: 'Private credit funds onchain', dark: true },
  { name: 'Backed', url: 'https://backed.fi/', domain: 'backed.fi', category: 'RWAFlow', description: 'Tokenized real-world assets' },
  { name: 'Tangible', url: 'https://tangible.store/', domain: 'tangible.store', category: 'RWAFlow', description: 'Tokenization protocol for real assets' },
  { name: 'Brila Finance', url: 'https://brila.finance/', domain: 'brila.finance', category: 'RWAFlow', description: 'RWA lending, credit vaults and NFT finance', dark: true },
  { name: 'RealT', starter: true, url: 'https://realt.com/', domain: 'realt.com', category: 'RWAFlow', description: 'Tokenized real estate properties' },
  { name: 'Lofty', url: 'https://lofty.ai/', domain: 'lofty.ai', category: 'RWAFlow', description: 'Fractional real estate investing' },
  { name: 'Plume', url: 'https://plume.org/', domain: 'plume.org', category: 'RWAFlow', description: 'Open finance for institutional assets' },
  { name: 'Swarm', url: 'https://app.swarm.markets/', domain: 'app.swarm.markets', category: 'RWAFlow', description: 'Tokenized stocks and bonds' },
  { name: 'Reental', url: 'https://www.reental.co/', domain: 'reental.co', category: 'RWAFlow', description: 'Tokenized real estate investment platform (ES)' },
  { name: 'Tether Gold', starter: true, url: 'https://gold.tether.to/', domain: 'gold.tether.to', category: 'RWAFlow', description: 'Gold-backed token (XAUt) redeemable for physical gold', dark: true },
  { name: 'PAX Gold', url: 'https://www.paxos.com/assets/paxg', domain: 'paxos.com', category: 'RWAFlow', description: 'Regulated gold-backed token (PAXG)' },
  { name: 'Securitize', url: 'https://securitize.io/', domain: 'securitize.io', category: 'RWAFlow', description: 'Tokenized securities issuance and compliance platform' },
  { name: 'Superstate', url: 'https://superstate.com/', domain: 'superstate.com', category: 'RWAFlow', description: 'Tokenized treasury funds and onchain investment products' },
  { name: 'Blocksquare', url: 'https://blocksquare.io/', domain: 'blocksquare.io', category: 'RWAFlow', description: 'Tokenization infrastructure for real estate' },
  { name: 'Tokeny', url: 'https://tokeny.com/', domain: 'tokeny.com', category: 'RWAFlow', description: 'Onchain finance and tokenized securities infrastructure' },
  { name: 'OpenEden', url: 'https://openeden.com/', domain: 'openeden.com', category: 'RWAFlow', description: 'Regulated tokenized treasury and finance platform' },
  { name: 'Mountain Protocol', url: 'https://mountainprotocol.com/', domain: 'mountainprotocol.com', category: 'RWAFlow', description: 'Yield-bearing USDM stablecoin backed by treasuries' },
  { name: 'Propy', url: 'https://propy.com/', domain: 'propy.com', category: 'RWAFlow', description: 'Real estate transaction platform with blockchain records', dark: true },
  { name: 'Credix', url: 'https://credix.finance/', domain: 'credix.finance', category: 'RWAFlow', logo: '/lovable-uploads/Clubs/Credix.png', description: 'Onchain private credit infrastructure for emerging markets' },
];

export const privacyFlow: Platform[] = [
  { name: 'Tor Project', starter: true, url: 'https://www.torproject.org/', domain: 'torproject.org', category: 'PrivacyFlow', description: 'Anonymity network and Tor Browser' },
  { name: 'Signal', starter: true, url: 'https://signal.org/', domain: 'signal.org', category: 'PrivacyFlow', description: 'End-to-end encrypted messaging and calling', dark: true },
  { name: 'Mullvad VPN', url: 'https://mullvad.net/', domain: 'mullvad.net', category: 'PrivacyFlow', description: 'Privacy-focused VPN with anonymous accounts' },
  { name: 'Proton', starter: true, url: 'https://proton.me/', domain: 'proton.me', category: 'PrivacyFlow', description: 'Encrypted email, calendar, drive and VPN' },
  { name: 'Tails', url: 'https://tails.net/', domain: 'tails.net', category: 'PrivacyFlow', description: 'Portable amnesic operating system' },
  { name: 'Qubes OS', url: 'https://www.qubes-os.org/', domain: 'qubes-os.org', category: 'PrivacyFlow', description: 'Security-by-compartmentalization desktop OS' },
  { name: 'Bitwarden', url: 'https://bitwarden.com/', domain: 'bitwarden.com', category: 'PrivacyFlow', description: 'Open-source password manager' },
  { name: 'DuckDuckGo', url: 'https://duckduckgo.com/', domain: 'duckduckgo.com', category: 'PrivacyFlow', description: 'Private search engine and tracker blocking browser' },
  { name: 'Brave', url: 'https://brave.com/', domain: 'brave.com', category: 'PrivacyFlow', description: 'Browser with built-in tracker and ad blocking' },
  { name: 'Nextcloud', url: 'https://nextcloud.com/', domain: 'nextcloud.com', category: 'PrivacyFlow', description: 'Self-hosted file sync and collaboration' },
  { name: 'Element', url: 'https://element.io/', domain: 'element.io', category: 'PrivacyFlow', description: 'Matrix-based encrypted collaboration', dark: true },
  { name: 'SimpleLogin', url: 'https://simplelogin.io/', domain: 'simplelogin.io', category: 'PrivacyFlow', description: 'Email aliases and forwarding by Proton' },
];

export const xFlow: Platform[] = [
  { name: 'Fansly', starter: true, url: 'https://fansly.com/', domain: 'fansly.com', category: 'XFlow', logo: '/lovable-uploads/Clubs/Fansly.svg', description: 'Creator subscription platform' },
  { name: 'OnlyFans', starter: true, url: 'https://onlyfans.com/', domain: 'onlyfans.com', category: 'XFlow', logo: '/lovable-uploads/Clubs/OnlyFans.svg', description: 'Content creator monetization' },
  { name: 'Pornhub', url: 'https://pornhub.com/', domain: 'pornhub.com', category: 'XFlow', logo: '/lovable-uploads/Clubs/Pornhub.svg', description: 'Adult video sharing platform' },
  { name: 'Stripchat', url: 'https://stripchat.com/', domain: 'stripchat.com', category: 'XFlow', description: 'Live cam platform' },
  { name: 'XHamster', url: 'https://xhamster.com/', domain: 'xhamster.com', category: 'XFlow', logo: '/lovable-uploads/Clubs/XHamster.svg', description: 'Adult content community' },
  { name: 'XVIDEOS', url: 'https://www.xvideos.com/', domain: 'xvideos.com', category: 'XFlow', description: 'Adult video sharing platform' },
  { name: 'YouPorn', url: 'https://youporn.com/', domain: 'youporn.com', category: 'XFlow', logo: '/lovable-uploads/Clubs/YouPorn.svg', description: 'Premium adult video service' },
  { name: 'Fanvue', url: 'https://www.fanvue.com/', domain: 'fanvue.com', category: 'XFlow', description: 'Creator subscription and fan monetization' },
  { name: 'LoyalFans', url: 'https://www.loyalfans.com/', domain: 'loyalfans.com', category: 'XFlow', description: 'Subscription, tips and pay-per-view for creators' },
  { name: 'ManyVids', url: 'https://www.manyvids.com/', domain: 'manyvids.com', category: 'XFlow', description: 'Adult creator marketplace and video store' },
];

/* --------------------------------------------------- Other clubs (now featured) */

export const bioFlow: Platform[] = [
  { name: 'NASA GeneLab', url: 'https://science.nasa.gov/biological-physical/data/', domain: 'science.nasa.gov', category: 'BioFlow', description: 'Space biology omics data' },
  { name: 'Nebula Genomics', url: 'https://dnacomplete.com/', domain: 'dnacomplete.com', category: 'BioFlow', description: 'Privacy-first genomic sequencing', dark: true },
  { name: 'NCBI', starter: true, url: 'https://www.ncbi.nlm.nih.gov/', domain: 'ncbi.nlm.nih.gov', category: 'BioFlow', description: 'National biotech information database' },
  { name: 'PDB', url: 'https://www.rcsb.org/', domain: 'rcsb.org', category: 'BioFlow', description: '3D protein structure archive' },
  { name: 'bioRxiv', url: 'https://www.biorxiv.org/', domain: 'biorxiv.org', category: 'BioFlow', description: 'Biology and life-science preprints' },
  { name: 'PubMed', starter: true, url: 'https://pubmed.ncbi.nlm.nih.gov/', domain: 'pubmed.ncbi.nlm.nih.gov', category: 'BioFlow', description: 'Biomedical literature search' },
  { name: 'UniProt', url: 'https://www.uniprot.org/', domain: 'uniprot.org', category: 'BioFlow', description: 'Protein sequence and function database' },
  { name: 'Ensembl', url: 'https://www.ensembl.org/', domain: 'ensembl.org', category: 'BioFlow', description: 'Genome browser and comparative genomics' },
  { name: 'ClinicalTrials.gov', starter: true, url: 'https://clinicaltrials.gov/', domain: 'clinicaltrials.gov', category: 'BioFlow', description: 'Registry of clinical studies worldwide' },
  { name: 'AlphaFold DB', url: 'https://alphafold.ebi.ac.uk/', domain: 'alphafold.ebi.ac.uk', category: 'BioFlow', description: 'AI-predicted protein structure database' },
];

export const codeFlow: Platform[] = [
  { name: 'GitHub', starter: true, url: 'https://github.com/Alien69Flow', domain: 'github.com', category: 'CodeFlow', description: 'Code hosting and collaboration' },
  { name: 'MDN Web Docs', starter: true, url: 'https://developer.mozilla.org/', domain: 'developer.mozilla.org', category: 'CodeFlow', description: 'Web platform documentation' },
  { name: 'Netlify', url: 'https://www.netlify.com/', domain: 'netlify.com', category: 'CodeFlow', description: 'Web hosting and serverless platform' },
  { name: 'Solidity', url: 'https://soliditylang.org/', domain: 'soliditylang.org', category: 'CodeFlow', description: 'Smart contract programming language' },
  { name: 'Stack Overflow', starter: true, url: 'https://stackoverflow.com/questions', domain: 'stackoverflow.com', category: 'CodeFlow', description: 'Developer Q&A community' },
  { name: 'Vercel', url: 'https://vercel.com/', domain: 'vercel.com', category: 'CodeFlow', description: 'Frontend cloud and deployment' },
  { name: 'Hardhat', starter: true, url: 'https://hardhat.org/', domain: 'hardhat.org', category: 'CodeFlow', description: 'Ethereum development and smart contract toolkit' },
  { name: 'Foundry', url: 'https://getfoundry.sh/', domain: 'getfoundry.sh', category: 'CodeFlow', description: 'Fast Rust-based Ethereum development framework' },
  { name: 'Remix IDE', url: 'https://remix.ethereum.org/', domain: 'remix.ethereum.org', category: 'CodeFlow', description: 'Browser IDE for writing and testing contracts' },
  { name: 'OpenZeppelin', url: 'https://www.openzeppelin.com/', domain: 'openzeppelin.com', category: 'CodeFlow', description: 'Audited smart contract libraries and tools' },
];

export const deSciFlow: Platform[] = [
  { name: 'arXiv', starter: true, url: 'https://arxiv.org/', domain: 'arxiv.org', category: 'DeSciFlow', description: 'Open-access research preprints' },
  { name: 'Dryad', url: 'https://datadryad.org/', domain: 'datadryad.org', category: 'DeSciFlow', description: 'Open research data publishing' },
  { name: 'figshare', url: 'https://figshare.com/', domain: 'figshare.com', category: 'DeSciFlow', description: 'Research figure and data sharing' },
  { name: 'Open Science Framework', starter: true, url: 'https://osf.io/', domain: 'osf.io', category: 'DeSciFlow', description: 'Open science project hosting' },
  { name: 'ResearchGate', url: 'https://www.researchgate.net/', domain: 'researchgate.net', category: 'DeSciFlow', description: 'Researcher network and papers' },
  { name: 'Zenodo', url: 'https://zenodo.org/', domain: 'zenodo.org', category: 'DeSciFlow', description: 'CERN open repository' },
  { name: 'PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/', domain: 'pmc.ncbi.nlm.nih.gov', category: 'DeSciFlow', description: 'Free full-text biomedical archive' },
  { name: 'Europe PMC', url: 'https://europepmc.org/', domain: 'europepmc.org', category: 'DeSciFlow', description: 'Life-science literature and open data' },
  { name: 'protocols.io', url: 'https://www.protocols.io/', domain: 'protocols.io', category: 'DeSciFlow', description: 'Open laboratory protocols and methods' },
  { name: 'ORCID', starter: true, url: 'https://orcid.org/', domain: 'orcid.org', category: 'DeSciFlow', description: 'Persistent researcher identifiers' },
];

export const energyFlow: Platform[] = [
  { name: 'Electricity Maps', url: 'https://www.electricitymaps.com/', domain: 'electricitymaps.com', category: 'EnergyFlow', description: 'Live grid carbon intensity' },
  { name: 'Energy Web', url: 'https://www.energyweb.org/', domain: 'energyweb.org', category: 'EnergyFlow', description: 'Decentralized energy blockchain', dark: true },
  { name: 'IEA', starter: true, url: 'https://www.iea.org/', domain: 'iea.org', category: 'EnergyFlow', description: 'Global energy data and analysis' },
  { name: 'IRENA', url: 'https://www.irena.org/', domain: 'irena.org', category: 'EnergyFlow', description: 'Renewable energy agency' },
  { name: 'Our World in Data', starter: true, url: 'https://ourworldindata.org/energy', domain: 'ourworldindata.org', category: 'EnergyFlow', description: 'Energy transition statistics' },
  { name: 'NREL', url: 'https://www.nrel.gov/', domain: 'nrel.gov', category: 'EnergyFlow', description: 'US renewable energy research and data' },
  { name: 'EIA', starter: true, url: 'https://www.eia.gov/', domain: 'eia.gov', category: 'EnergyFlow', description: 'Official US energy statistics and outlooks' },
  { name: 'Ember', url: 'https://ember-energy.org/', domain: 'ember-energy.org', category: 'EnergyFlow', description: 'Independent electricity sector think tank' },
  { name: 'Carbon Brief', url: 'https://www.carbonbrief.org/', domain: 'carbonbrief.org', category: 'EnergyFlow', description: 'Climate and energy science news' },
  { name: 'ENTSO-E', url: 'https://www.entsoe.eu/', domain: 'entsoe.eu', category: 'EnergyFlow', description: 'European electricity transmission data' },
];

export const socialFlow: Platform[] = [
  { name: 'Bluesky', starter: true, url: 'https://bsky.app/', domain: 'bsky.app', category: 'SocialFlow', description: 'Decentralized social network' },
  { name: 'Farcaster', url: 'https://www.farcaster.xyz/', domain: 'farcaster.xyz', category: 'SocialFlow', description: 'On-chain social protocol' },
  { name: 'Lens Protocol', url: 'https://lens.xyz/', domain: 'lens.xyz', category: 'SocialFlow', description: 'Ownable web3 social graph' },
  { name: 'Mastodon', starter: true, url: 'https://mastodon.social/', domain: 'mastodon.social', category: 'SocialFlow', description: 'Federated open social network' },
  { name: 'Nostr', url: 'https://nostr.com/', domain: 'nostr.com', category: 'SocialFlow', description: 'Censorship-resistant social protocol' },
  { name: 'Threads', url: 'https://www.threads.net/', domain: 'threads.net', category: 'SocialFlow', description: 'Text-based social conversation network' },
  { name: 'Reddit', starter: true, url: 'https://www.reddit.com/', domain: 'reddit.com', category: 'SocialFlow', description: 'Community-led discussion forums' },
  { name: 'Discord', url: 'https://discord.com/', domain: 'discord.com', category: 'SocialFlow', description: 'Voice, chat and community servers' },
  { name: 'Telegram', starter: true, url: 'https://telegram.org/', domain: 'telegram.org', category: 'SocialFlow', description: 'Channels, groups and bots' },
  { name: 'Paragraph', url: 'https://paragraph.com/', domain: 'paragraph.com', category: 'SocialFlow', description: 'Web3 publishing and community writing' },
];

/* ------------------------------------------------------- Academy groups */

/** Identidad de un socio para contar y listar: nombre y URL normalizados. */
export const partnerIdentity = (partner: Pick<Platform, 'name' | 'url'>): string => {
  const name = (partner.name ?? '').trim().toLowerCase();
  const url = (partner.url ?? '').trim().toLowerCase().replace(/\/+$/, '');
  return `${name}|${url}`;
};

/** Lista única de socios: conserva la primera aparición de cada nombre + URL. */
export const uniquePartners = (partners: Platform[]): Platform[] => {
  const seen = new Set<string>();
  return partners.filter((partner) => {
    const key = partnerIdentity(partner);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const dedupePartnerGroups = <T extends Record<string, Platform[]>>(groups: T): T => {
  const seen = new Set<string>();
  const result = {} as T;
  for (const key of Object.keys(groups) as (keyof T)[]) {
    result[key] = groups[key].filter((partner) => {
      const id = partnerIdentity(partner);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }) as T[keyof T];
  }
  return result;
};

const rawAcademyPartnerGroups = {
  academy: academyPartners,
  ai: aiFlow,
  ads: adsFlow,
  cash: [...cashChains, ...cashExchanges, ...cashData],
  data: dataFlow,
  eco: [...ecoEdu, ...ecoStores, ...ecoReFi],
  game: [...gameFlow, ...gameFi],
  health: healthFlow,
  privacy: privacyFlow,
  rwa: rwaFlow,
  space: spaceFlow,
} satisfies Record<string, Platform[]>;

/**
 * Grupos que muestra el muro de Academy, en orden y sin socios repetidos por
 * nombre y URL. La suma de sus listas es la única cifra oficial de socios de
 * Academy: si se añade o quita un socio, la cifra y todos los textos cambian
 * solos.
 */
export const academyPartnerGroups = dedupePartnerGroups(rawAcademyPartnerGroups);

/** Todas las plataformas únicas que muestra Academy, en el orden del muro. */
export const academyAllPartners: Platform[] = uniquePartners(Object.values(academyPartnerGroups).flat());

/** Total calculado de socios únicos de Academy. No escribir esta cifra a mano. */
export const academyPartnerCount = academyAllPartners.length;

/* --------------------------------------------------- CoNetWorKing groups */

/**
 * Grupos que muestra el muro de CoNetWorKing, en orden. La suma de sus
 * listas es la única cifra oficial de plataformas de CoNetWorKing: si se
 * añade o quita una plataforma, la cifra y todos los textos cambian solos.
 */
export const conetworkingPartnerGroups = {
  academy: academyPartners,
  ai: aiFlow,
  ads: adsFlow,
  art: artFlow,
  cash: [...cashExchanges, ...coldWallets, ...hotWallets, ...cashData],
  data: dataFlow,
  eco: [...ecoEdu, ...ecoReFi],
  game: gameFlow,
  gameFi,
  health: healthFlow,
  meta: metaFlow,
  quantum: quantumComputing,
  rwa: rwaFlow,
  space: spaceFlow,
  weed: weedFlow,
  x: xFlow,
} satisfies Record<string, Platform[]>;

/** Total calculado de plataformas de CoNetWorKing. No escribir esta cifra a mano. */
export const conetworkingPartnerCount = Object.values(conetworkingPartnerGroups).flat().length;

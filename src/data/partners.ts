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
  /** Categoría temática. Queda vacía mientras las páginas sigan agrupando por listas. */
  category?: string;
  /** Etiquetas breves y verificables del servicio. */
  tags?: string[];
  /** Idioma principal del sitio, en código ISO 639-1 (`es`, `en`, ...). */
  language?: string;
  /** Modelo de acceso: gratis (`free`) o de pago (`paid`). */
  pricing?: 'free' | 'paid';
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
  { name: 'Academia', url: 'https://www.academia.edu/', domain: 'academia.edu', logo: '/lovable-uploads/Academy/Academia.svg', description: 'Academic research network' },
  { name: 'AulaFacil', url: 'https://www.aulafacil.com/', domain: 'aulafacil.com', logo: '/lovable-uploads/Academy/AulaFacil.png', description: 'Free online courses (ES)' },
  { name: 'Codecademy', url: 'https://www.codecademy.com/', domain: 'codecademy.com', description: 'Interactive coding courses' },
  { name: 'Coursera', url: 'https://www.coursera.org/', domain: 'coursera.org', description: 'Online university courses' },
  { name: 'Cursa', url: 'https://cursa.app/', domain: 'cursa.app', logo: '/lovable-uploads/Academy/Cursa.webp', description: 'Free education platform' },
  { name: 'edX', url: 'https://www.edx.org/', domain: 'edx.org', logo: '/lovable-uploads/Academy/edX.png', description: 'University-level courses' },
  { name: 'FreeCodeCamp', url: 'https://www.freecodecamp.org/', domain: 'freecodecamp.org', description: 'Free web development curriculum' },
  { name: 'GrowGoogle', url: 'https://grow.google/', domain: 'grow.google', logo: '/lovable-uploads/Academy/GrowGoogle.png', description: 'Google skills training', dark: true },
  { name: 'Harvard Online', url: 'https://www.harvardonline.harvard.edu/', domain: 'harvardonline.harvard.edu', description: 'Harvard online programs' },
  { name: 'Hotmart', url: 'https://www.hotmart.com/', domain: 'hotmart.com', logo: '/lovable-uploads/Academy/Hotmart.png', description: 'Digital products platform' },
  { name: 'Khan Academy', url: 'https://www.khanacademy.org/', domain: 'khanacademy.org', description: 'Free world-class education' },
  { name: 'MasterClass', url: 'https://www.masterclass.com/', domain: 'masterclass.com', logo: '/lovable-uploads/Academy/MasterClass.jpeg', description: 'Learn from the best' },
  { name: 'MIT OCW', url: 'https://ocw.mit.edu/', domain: 'ocw.mit.edu', description: 'Open courseware from MIT' },
  { name: 'Class Central', url: 'https://www.classcentral.com/', domain: 'classcentral.com', description: 'MOOC catalogue and search' },
  { name: 'Pluralsight', url: 'https://www.pluralsight.com/', domain: 'pluralsight.com', description: 'Tech skills platform' },
  { name: 'Skillshare', url: 'https://www.skillshare.com/', domain: 'skillshare.com', description: 'Creative skills platform' },
  { name: 'Stanford Online', url: 'https://online.stanford.edu/', domain: 'online.stanford.edu', description: 'Stanford online programs' },
  { name: 'Udacity', url: 'https://www.udacity.com/', domain: 'udacity.com', logo: '/lovable-uploads/Academy/Udacity.svg', description: 'Tech nanodegrees' },
  { name: 'UNED', url: 'https://iedra.uned.es/', domain: 'iedra.uned.es', logo: '/lovable-uploads/Academy/UNED.png', description: 'Spanish distance university' },
  { name: 'UNESCO', url: 'https://www.unesco.org/', domain: 'unesco.org', logo: '/lovable-uploads/Academy/Unesco.svg', description: 'UN education & culture', dark: true },
  { name: 'UNSSC', url: 'https://www.unssc.org/', domain: 'unssc.org', logo: '/lovable-uploads/Academy/UNSSC.png', description: 'UN staff college' },
  { name: 'Unity Learn', url: 'https://learn.unity.com/', domain: 'learn.unity.com', logo: '/lovable-uploads/Academy/UnityLearn.svg', description: 'Game development education', dark: true },
  { name: 'Unreal Engine', url: 'https://www.unrealengine.com/en-US/learn', domain: 'unrealengine.com', description: 'Game engine education' },
];

/* ------------------------------------------------------------------- AI flow */

export const aiFlow: Platform[] = [
  { name: 'Bolt', url: 'https://bolt.cello.so/3ULpYIYBm4L', domain: 'bolt.cello.so', faviconDomain: 'bolt.new', description: 'AI-powered app & website builder', dark: true },
  { name: 'ChatGPT', url: 'https://chatgpt.com', domain: 'chatgpt.com', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/ChatGPT_logo.svg', description: 'AI chatbot by OpenAI' },
  { name: 'Claude', url: 'https://claude.ai', domain: 'claude.ai', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Claude_AI_symbol.svg', description: 'AI assistant by Anthropic' },
  { name: 'Cursor', url: 'https://cursor.com/', domain: 'cursor.com', description: 'AI code editor' },
  { name: 'DeepSeek', url: 'https://www.deepseek.com/', domain: 'deepseek.com', description: 'Open-source AI reasoning models' },
  { name: 'ElevenLabs', url: 'https://try.elevenlabs.io/Alien', domain: 'try.elevenlabs.io', logo: '/elevenlabs-logo.svg', description: 'AI voice generation' },
  { name: 'Freebuff', url: 'https://freebuff.com/?ref=ref-60ce24f6-faf8-486e-80ef-618cc51fe963', domain: 'freebuff.com', logo: '/freebuff-logo.svg', description: 'Free AI coding agent' },
  { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', domain: 'github.com', logo: '/copilot-logo.svg', description: 'AI code completion tool' },
  { name: 'Gemini AI', url: 'https://gemini.google.com', domain: 'gemini.google.com', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Google_Gemini_icon_2025.svg', description: 'AI assistant by Google' },
  { name: 'Grok', url: 'https://grok.com/', domain: 'grok.com', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Grok_logo_without_text.svg', description: 'AI by xAI' },
  { name: 'Hugging Face', url: 'https://huggingface.co/', domain: 'huggingface.co', description: 'Open AI models hub', dark: true },
  { name: 'Leonardo AI', url: 'https://leonardo.ai/', domain: 'leonardo.ai', description: 'AI art and image generation' },
  { name: 'Lovable', url: 'https://lovable.dev/invite/VPTZ5JI', domain: 'lovable.dev', description: 'AI app builder platform' },
  { name: 'Manus', url: 'https://manus.im/', domain: 'manus.im', description: 'Autonomous AI agent' },
  { name: 'Midjourney', url: 'https://www.midjourney.com/', domain: 'midjourney.com', logo: '/midjourney-logo.svg', description: 'AI image generation', dark: true },
  { name: 'OpenHands', url: 'https://all-hands.dev/', domain: 'all-hands.dev', description: 'Open-source AI software agents' },
  { name: 'Perplexity', url: 'https://www.perplexity.ai/', domain: 'perplexity.ai', description: 'AI-powered answer engine' },
  { name: 'Replit', url: 'https://replit.com/', domain: 'replit.com', description: 'AI coding and hosting platform' },
  { name: 'Runway', url: 'https://runwayml.com/', domain: 'runwayml.com', description: 'AI video generation' },
  { name: 'Suno', url: 'https://suno.com/@alien69flow', domain: 'suno.com', description: 'AI music generation' },
  { name: 'Mistral', url: 'https://mistral.ai/', domain: 'mistral.ai', description: 'European open-weight AI models' },
  { name: 'Groq', url: 'https://groq.com/', domain: 'groq.com', description: 'Low-latency AI inference on custom chips' },
  { name: 'Ollama', url: 'https://ollama.com/', domain: 'ollama.com', description: 'Run open-source AI models locally' },
  { name: 'Together AI', url: 'https://www.together.ai/', domain: 'together.ai', description: 'Cloud platform for open-source AI models' },
];

/* ------------------------------------------------------------------ Ads flow */

export const adsFlow: Platform[] = [
  { name: 'AADS', url: 'https://aads.com/advertise/?partner=2454032', domain: 'aads.com', description: 'Crypto ad network platform' },
  { name: 'Google Ads', url: 'https://ads.google.com', domain: 'ads.google.com', description: 'Search & display advertising' },
  { name: 'Meta Ads', url: 'https://www.facebook.com/business/ads', domain: 'facebook.com', description: 'Facebook & Instagram ads' },
  { name: 'LinkedIn Ads', url: 'https://business.linkedin.com/advertise/ads', domain: 'business.linkedin.com', description: 'Professional ad network' },
  { name: 'Reddit Ads', url: 'https://ads.reddit.com', domain: 'ads.reddit.com', description: 'Community-based ads' },
  { name: 'TikTok Ads', url: 'https://ads.tiktok.com', domain: 'ads.tiktok.com', description: 'Short-video ads' },
  { name: 'X Ads', url: 'https://ads.x.com', domain: 'ads.x.com', description: 'Social ads on X' },
];

/* ------------------------------------------------------------------ Art flow */

export const artFlow: Platform[] = [
  { name: 'Audius', url: 'https://audius.co/', domain: 'audius.co', logo: '/lovable-uploads/Clubs/Audius.svg', description: 'Decentralized music streaming' },
  { name: 'Foundation', url: 'https://foundation.app/', domain: 'foundation.app', description: 'Curated digital art NFTs' },
  { name: 'Manifold', url: 'https://manifold.xyz/', domain: 'manifold.xyz', description: 'Self-serve NFT creation tools' },
  { name: 'OpenSea', url: 'https://opensea.io/', domain: 'opensea.io', description: 'Largest NFT marketplace' },
  { name: 'Rarible', url: 'https://rarible.com/', domain: 'rarible.com', description: 'Community-owned NFT marketplace' },
  { name: 'Bandcamp', url: 'https://bandcamp.com/', domain: 'bandcamp.com', description: 'Direct-to-fan music marketplace and artist pages' },
  { name: 'SoundCloud', url: 'https://soundcloud.com/', domain: 'soundcloud.com', logo: '/lovable-uploads/Clubs/Soundcloud.svg', description: 'Music sharing and discovery' },
  { name: 'Spotify', url: 'https://open.spotify.com/', domain: 'open.spotify.com', logo: '/lovable-uploads/Clubs/Spotify.svg', description: 'Leading music streaming service' },
  { name: 'SuperRare', url: 'https://superrare.com/', domain: 'superrare.com', description: 'Fine art NFT marketplace' },
  { name: 'YouTube', url: 'https://youtube.com/', domain: 'youtube.com', logo: '/lovable-uploads/Clubs/YouTube.svg', description: 'Video and music content platform' },
];

/* ----------------------------------------------------------------- Cash flow */

/** Exchanges y neobancos con tarjeta (sección "Card Wallets" en Clubs). */
export const cashExchanges: Platform[] = [
  { name: 'Binance', url: 'https://binance.com/', domain: 'binance.com', logo: '/lovable-uploads/Clubs/Binance.svg', description: 'Crypto trading with card and earn rewards' },
  { name: 'BingX', url: 'https://bingx.com/referral-program/QCXRKM', domain: 'bingx.com', logo: '/lovable-uploads/Clubs/BingX.png', description: 'Copy trading platform with crypto card' },
  { name: 'Bitget', url: 'https://partner.bitget.com/bg/Alien', domain: 'partner.bitget.com', logo: '/lovable-uploads/Clubs/Bitget.png', description: 'Trading and rewards with crypto card', dark: true },
  { name: 'Bybit', url: 'https://www.bybit.com/invite?ref=Q15Q4M', domain: 'bybit.com', logo: '/lovable-uploads/Clubs/Bybit.png', description: 'Derivatives trading with card benefits' },
  { name: 'Coinbase', url: 'https://www.coinbase.com/join/EC2PSZT?src', domain: 'coinbase.com', logo: '/lovable-uploads/Clubs/Coinbase.svg', description: 'US-based exchange with debit card' },
  { name: 'Crypto.com', url: 'https://crypto.com/app/una5xskncn', domain: 'crypto.com', logo: '/lovable-uploads/Clubs/Cryptocom.svg', description: 'Visa card with up to 8% cashback' },
  { name: 'Gemini Exchange', url: 'https://www.gemini.com/', domain: 'gemini.com', description: 'Regulated crypto exchange with credit card' },
  { name: 'Nexo', url: 'https://nexo.com/ref/x6ts3r0kb2?src', domain: 'nexo.com', logo: '/lovable-uploads/Clubs/NexoLogo.svg', description: 'Crypto-backed card with instant credit' },
  { name: 'Pionex', url: 'https://www.pionex.com/es/signUp?r=0TTkucC3Gy7', domain: 'pionex.com', logo: '/lovable-uploads/Clubs/PionexLogo.svg', description: 'Trading bots with crypto card access' },
  { name: 'Revolut', url: 'https://www.revolut.com/', domain: 'revolut.com', description: 'Banking app with crypto and card' },
  { name: 'Wirex', url: 'https://wirexapp.com/', domain: 'wirexapp.com', description: 'Multi-currency card with crypto rewards' },
];

export const coldWallets: Platform[] = [
  { name: 'Ledger', url: 'https://www.ledger.com/', domain: 'ledger.com', logo: '/lovable-uploads/Clubs/Ledger.jpg', description: 'Hardware security with Nano devices' },
  { name: 'Material Bitcoin', url: 'https://materialbitcoin.com/AlienFlowSpace', domain: 'materialbitcoin.com', logo: '/lovable-uploads/Clubs/MaterialBitcoin.png', description: 'Premium metal wallet storage' },
  { name: 'SafePal', url: 'https://www.safepal.com/', domain: 'safepal.com', logo: '/lovable-uploads/Clubs/SafePal.png', description: 'Affordable hardware wallet solution' },
  { name: 'Tangem', url: 'https://tangem.com/invite/AN85VR', domain: 'tangem.com', logo: '/lovable-uploads/Clubs/Tangem.png', description: 'Card-shaped hardware wallet, NFC-powered' },
  { name: 'Trezor', url: 'https://trezor.io/', domain: 'trezor.io', logo: '/lovable-uploads/Clubs/Trezor.svg', description: 'Open-source hardware wallet security' },
];

export const hotWallets: Platform[] = [
  { name: 'Atomic Wallet', url: 'https://atomicwallet.io/', domain: 'atomicwallet.io', logo: '/lovable-uploads/Clubs/AtomicWallet.svg', description: 'Non-custodial multi-chain wallet', dark: true },
  { name: 'Base', url: 'https://www.base.org/', domain: 'base.org', description: 'Coinbase L2 for low-cost transactions' },
  { name: 'Bitget Wallet', url: 'https://web3.bitget.com/', domain: 'web3.bitget.com', description: 'Multi-chain DeFi wallet' },
  { name: 'Crypto Onchain', url: 'https://crypto.com/onchain', domain: 'crypto.com', description: 'Crypto.com self-custody wallet' },
  { name: 'Exodus', url: 'https://www.exodus.com/', domain: 'exodus.com', logo: '/lovable-uploads/Clubs/Exodus.svg', description: 'Beautiful desktop and mobile wallet' },
  { name: 'Kraken Wallet', url: 'https://www.kraken.com/wallet', domain: 'kraken.com', description: 'Self-custody with DeFi access' },
  { name: 'MetaMask', url: 'https://metamask.io/', domain: 'metamask.io', logo: '/lovable-uploads/Clubs/MetaMask.svg', description: 'Leading Ethereum and EVM wallet' },
  { name: 'OKX', url: 'https://my.okx.com/join/11556162', domain: 'my.okx.com', logo: '/lovable-uploads/Clubs/OKX.svg', description: 'Web3 wallet with DeFi integration' },
  { name: 'Phantom', url: 'https://phantom.com', domain: 'phantom.com', logo: '/lovable-uploads/Clubs/PhantomLogo.svg', description: 'Solana ecosystem wallet' },
  { name: 'Pi Network', url: 'https://minepi.com/Aitor69Alien', domain: 'minepi.com', logo: '/lovable-uploads/Clubs/PiNetwork.svg', description: 'Mobile mining and wallet app' },
  { name: 'Trust Wallet', url: 'https://trustwallet.com/', domain: 'trustwallet.com', logo: '/lovable-uploads/Clubs/Trust Wallet.svg', description: 'Binance multi-chain wallet' },
];

/** Cadenas y protocolos base (CashFlow de Academy, footer). */
export const cashChains: Platform[] = [
  { name: 'Aragon DAO', url: 'https://www.aragon.org/', domain: 'aragon.org', logo: '/lovable-uploads/AragonDAOLogo.svg', description: 'DAO governance platform', dark: true },
  { name: 'Bitcoin', url: 'https://bitcoin.org/', domain: 'bitcoin.org', logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg', description: 'Original proof-of-work chain' },
  { name: 'Cosmos', url: 'https://cosmos.network/', domain: 'cosmos.network', logo: 'https://cryptologos.cc/logos/cosmos-atom-logo.svg', description: 'Interconnected blockchains hub' },
  { name: 'Ethereum', url: 'https://ethereum.org/', domain: 'ethereum.org', logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg', description: 'Smart contract leading chain' },
  { name: 'PancakeSwap', url: 'https://pancakeswap.finance/', domain: 'pancakeswap.finance', logo: 'https://cryptologos.cc/logos/pancakeswap-cake-logo.svg', description: 'BNB chain DEX and yield farming' },
  { name: 'Polygon', url: 'https://polygon.technology/', domain: 'polygon.technology', logo: 'https://cryptologos.cc/logos/polygon-matic-logo.svg', description: 'Ethereum scaling layer' },
  { name: 'pump.fun', url: 'https://pump.fun/', domain: 'pump.fun', description: 'Solana memecoin launchpad' },
  { name: 'Tron DAO', url: 'https://trondao.org/', domain: 'trondao.org', logo: 'https://cryptologos.cc/logos/tron-trx-logo.svg', description: 'Decentralized internet chain' },
  { name: 'Uniswap', url: 'https://uniswap.org/', domain: 'uniswap.org', logo: 'https://cryptologos.cc/logos/uniswap-uni-logo.svg', description: 'Leading Ethereum DEX' },
];

/** Datos y analítica de mercado (CashFlow de Academy y DataFlow). */
export const cashData: Platform[] = [
  { name: 'CoinGecko', url: 'https://www.coingecko.com/', domain: 'coingecko.com', logo: '/lovable-uploads/CoinGeckoLogo.svg', description: 'Crypto data platform' },
  { name: 'CoinGlass', url: 'https://www.coinglass.com/', domain: 'coinglass.com', logo: '/lovable-uploads/CoinGlassLogo.jpeg', description: 'Crypto derivatives data' },
  { name: 'CoinMarketCap', url: 'https://coinmarketcap.com/', domain: 'coinmarketcap.com', logo: '/lovable-uploads/CoinMarketCapLogo.jpeg', description: 'Crypto market data' },
  { name: 'DefiLlama', url: 'https://defillama.com/', domain: 'defillama.com', description: 'DeFi TVL analytics' },
  { name: 'Predik', url: 'https://predik.io/', domain: 'predik.io', description: 'AI market predictions' },
];

/* ----------------------------------------------------------------- Data flow */

export const dataFlow: Platform[] = [
  { name: 'Alchemy', url: 'https://www.alchemy.com/', domain: 'alchemy.com', logo: '/lovable-uploads/Academy/Alchemy.png', description: 'Web3 development platform' },
  { name: 'DappRadar', url: 'https://dappradar.com/', domain: 'dappradar.com', logo: '/lovable-uploads/DappRadarLogo.jpeg', description: 'DApp analytics and rankings' },
  { name: 'Dune Analytics', url: 'https://dune.com/', domain: 'dune.com', description: 'On-chain data dashboards' },
  { name: 'Etherscan', url: 'https://etherscan.io/', domain: 'etherscan.io', description: 'Ethereum block explorer' },
  { name: 'GitBook', url: 'https://alienflowspace.gitbook.io/DAO', domain: 'alienflowspace.gitbook.io', faviconDomain: 'gitbook.com', description: 'DAO documentation platform' },
  { name: 'Glassnode', url: 'https://glassnode.com/', domain: 'glassnode.com', description: 'On-chain market intelligence' },
  { name: 'HackMD', url: 'https://hackmd.io/@Alien69Flow', domain: 'hackmd.io', logo: '/lovable-uploads/Academy/HackMD.svg', description: 'Collaborative markdown', dark: true },
  { name: 'HackerRank', url: 'https://www.hackerrank.com/profile/Alien69Flow', domain: 'hackerrank.com', logo: '/lovable-uploads/Academy/HackerRank.svg', description: 'Coding challenges' },
  { name: 'Kaggle', url: 'https://www.kaggle.com/', domain: 'kaggle.com', description: 'Data science competitions' },
  { name: 'Messari', url: 'https://app.blockworks.com/', domain: 'app.blockworks.com', description: 'Crypto research and data' },
  { name: 'Mempool', url: 'https://mempool.space/', domain: 'mempool.space', description: 'Bitcoin blockchain explorer' },
  { name: 'Santiment', url: 'https://santiment.net/', domain: 'santiment.net', description: 'On-chain and social metrics' },
  { name: 'TradingView', url: 'https://www.tradingview.com/', domain: 'tradingview.com', description: 'Market charts, indicators and trading analysis' },
];

/* ------------------------------------------------------------------ Eco flow */

/** Educación y divulgación medioambiental. */
export const ecoEdu: Platform[] = [
  { name: 'Climate Reanalyzer', url: 'https://climatereanalyzer.org/', domain: 'climatereanalyzer.org', logo: '/lovable-uploads/Academy/ClimateReanalyzer.svg', description: 'Climate data & analytics' },
  { name: 'Explore', url: 'https://explore.org/', domain: 'explore.org', logo: '/lovable-uploads/Academy/Explore.png', description: 'Nature & animal live cams' },
  { name: 'OEGlobal', url: 'https://www.oeglobal.org/', domain: 'oeglobal.org', description: 'Open education network' },
  { name: 'OpenUpEd', url: 'https://www.openuped.eu/', domain: 'openuped.eu', description: 'European open MOOCs' },
  { name: 'UNESCO', url: 'https://www.unesco.org/en/climate-change', domain: 'unesco.org', logo: '/lovable-uploads/Academy/Unesco.svg', description: 'UN climate & sustainability education', dark: true },
  { name: 'WWF', url: 'https://www.worldwildlife.org/', domain: 'worldwildlife.org', description: 'Wildlife conservation programs' },
];

/** ReFi y mercados de carbono. */
export const ecoReFi: Platform[] = [
  { name: 'Celo', url: 'https://celo.org/', domain: 'celo.org', description: 'Carbon-negative blockchain' },
  { name: 'Gitcoin', url: 'https://gitcoin.co/', domain: 'gitcoin.co', description: 'Open-source public goods funding' },
  { name: 'Gold Standard', url: 'https://www.goldstandard.org/', domain: 'goldstandard.org', description: 'Carbon credit certification' },
  { name: 'KlimaDAO', url: 'https://www.klimadao.finance/', domain: 'klimadao.finance', description: 'Carbon offset DAO' },
  { name: 'Moss.Earth', url: 'https://moss.earth/', domain: 'moss.earth', description: 'Carbon credits and forest preservation' },
  { name: 'Regen Network', url: 'https://www.regen.network/', domain: 'regen.network', description: 'Ecological credits on-chain' },
  { name: 'Refi DAO', url: 'https://www.refidao.com/', domain: 'refidao.com', description: 'Regenerative finance community and research' },
  { name: 'Tree-Nation', url: 'https://tree-nation.com/', domain: 'tree-nation.com', description: 'Reforestation and tree planting' },
  { name: 'Toucan Protocol', url: 'https://toucan.earth/', domain: 'toucan.earth', description: 'On-chain carbon credits' },
  { name: 'Verra', url: 'https://verra.org/', domain: 'verra.org', description: 'Voluntary carbon standards' },
];

/* ----------------------------------------------------------------- Game flows */

/** eSports y competición. */
export const gameFlow: Platform[] = [
  { name: 'ArenaGG', url: 'https://arenagg.com/', domain: 'arenagg.com', logo: '/lovable-uploads/Clubs/ArenaGG.png', description: 'Tournament hosting and team management', dark: true },
  { name: 'Battlefy', url: 'https://battlefy.com/', domain: 'battlefy.com', logo: '/lovable-uploads/Clubs/Battlefy.svg', description: 'eSports tournament organization' },
  { name: 'BlitzGG', url: 'https://blitz.gg/', domain: 'blitz.gg', logo: '/lovable-uploads/Clubs/BlitzGG.svg', description: 'Performance analytics and coaching' },
  { name: 'ESL Gaming', url: 'https://www.eslgaming.com/', domain: 'eslgaming.com', logo: '/lovable-uploads/Clubs/ESL.svg', description: "World's largest eSports company" },
  { name: 'LVP Global', url: 'https://lvp.global/', domain: 'lvp.global', logo: '/lovable-uploads/Clubs/LVP.PNG', description: 'Professional league management' },
  { name: 'ZEBEDEE', url: 'https://zbd.link/hcHi/invite?af_sub1=S2S7IY', domain: 'zbd.link', logo: '/lovable-uploads/Clubs/ZBD.svg', description: 'Bitcoin gaming and rewards' },
];

/** GameFi: juegos play-to-earn y mundos virtuales. */
export const gameFi: Platform[] = [
  { name: 'Axie Infinity', url: 'https://app.axieinfinity.com/', domain: 'app.axieinfinity.com', description: 'Play-to-earn creature battling game' },
  { name: 'Challengermode', url: 'https://www.challengermode.com/', domain: 'challengermode.com', description: 'Esports tournaments with cash prizes' },
  { name: 'GAMEE', url: 'https://www.gamee.com/', domain: 'gamee.com', description: 'Mobile gaming with Arc8 tournaments' },
  { name: 'GameFi.org', url: 'https://gamefi.org/', domain: 'gamefi.org', description: 'GameFi aggregator and launchpad' },
  { name: 'Illuvium', url: 'https://www.illuvium.io/', domain: 'illuvium.io', description: 'Open-world RPG with NFT creatures' },
  { name: 'MOBOX', url: 'https://www.mobox.io/', domain: 'mobox.io', description: 'GameFi platform with NFT farming' },
  { name: 'The Sandbox', url: 'https://www.sandbox.game/', domain: 'sandbox.game', description: 'Voxel metaverse and game creation' },
  { name: 'Treasure', url: 'https://treasure.lol/', domain: 'treasure.lol', description: 'Decentralized gaming ecosystem' },
];

/* --------------------------------------------------------------- Other flows */

export const healthFlow: Platform[] = [
  { name: 'Calm', url: 'https://www.calm.com/', domain: 'calm.com', description: 'Sleep and meditation app' },
  { name: 'Fitbit', url: 'https://www.fitbit.com/', domain: 'fitbit.com', logo: '/fitbit-logo.svg', description: 'Activity and health tracking' },
  { name: 'Headspace', url: 'https://www.headspace.com/', domain: 'headspace.com', description: 'Meditation & mindfulness' },
  { name: 'Meslo Ltd', url: 'https://meslo.com/', domain: 'meslo.com', description: 'Health technology' },
  { name: 'Motus DAO', url: 'https://motusdao.org/', domain: 'motusdao.org', description: 'Wellness community DAO' },
  { name: 'My DNA Bank', url: 'https://mydnabank.io/', domain: 'mydnabank.io', description: 'Genomic data storage' },
  { name: 'MyFitnessPal', url: 'https://www.myfitnesspal.com/', domain: 'myfitnesspal.com', description: 'Nutrition tracking' },
  { name: 'Proton', url: 'https://proton.me/', domain: 'proton.me', description: 'Privacy-first email & VPN' },
  { name: 'Strava', url: 'https://www.strava.com/', domain: 'strava.com', description: 'Athletic tracking' },
  { name: 'WHO', url: 'https://www.who.int/', domain: 'who.int', description: 'Global health guidance' },
  { name: 'Whoop', url: 'https://www.whoop.com/', domain: 'whoop.com', description: 'Health performance wearable' },
  { name: 'Yazio', url: 'https://www.yazio.com/', domain: 'yazio.com', description: 'Calorie counter and diet plans' },
];

/** Metaverso y mundos virtuales (MetaFlow). */
export const metaFlow: Platform[] = [
  { name: 'Decentraland', url: 'https://decentraland.org/', domain: 'decentraland.org', description: 'Virtual world with land NFTs' },
  { name: 'VRChat', url: 'https://www.vrchat.com/', domain: 'vrchat.com', description: 'Social virtual worlds and user-created avatars' },
  { name: 'Somnium Space', url: 'https://somniumspace.com/', domain: 'somniumspace.com', description: 'VR metaverse world' },
  { name: 'Spatial', url: 'https://www.spatial.io/', domain: 'spatial.io', description: 'Immersive 3D collaboration spaces' },
];

export const quantumFlow: Platform[] = [
];

/** Computación cuántica y criptografía post-cuántica (QuantumFlow). */
export const quantumComputing: Platform[] = [
  { name: 'AWS Braket', url: 'https://aws.amazon.com/braket/', domain: 'aws.amazon.com', description: 'Cloud quantum computing service' },
  { name: 'Google Quantum AI', url: 'https://quantumai.google/', domain: 'quantumai.google', description: 'Quantum research and tools' },
  { name: 'IBM Quantum', url: 'https://www.ibm.com/quantum', domain: 'ibm.com', description: 'Quantum computers and runtime' },
  { name: 'Microsoft Azure Quantum', url: 'https://azure.microsoft.com/en-us/solutions/quantum-computing/', domain: 'azure.microsoft.com', description: 'Azure quantum cloud platform' },
  { name: 'Qiskit', url: 'https://www.qiskit.org/', domain: 'qiskit.org', description: 'Open-source quantum SDK' },
  { name: 'Xanadu', url: 'https://www.xanadu.ai/', domain: 'xanadu.ai', description: 'Photonic quantum computing' },
];

/** Regeneración de ecosistemas y conservación (ReFlow). */
export const reFlow: Platform[] = [
  { name: '1t.org', url: 'https://www.1t.org/', domain: '1t.org', description: 'Global trillion trees platform' },
  { name: 'Conservation International', url: 'https://www.conservation.org/', domain: 'conservation.org', description: 'Nature protection worldwide' },
  { name: 'Ecosia', url: 'https://www.ecosia.org/', domain: 'ecosia.org', description: 'Search engine that plants trees' },
  { name: 'Justdiggit', url: 'https://justdiggit.org/', domain: 'justdiggit.org', description: 'Landscape restoration in Africa' },
  { name: 'Mossy Earth', url: 'https://mossy.earth/', domain: 'mossy.earth', description: 'Wilderness restoration membership' },
  { name: 'Rainforest Alliance', url: 'https://www.rainforest-alliance.org/', domain: 'rainforest-alliance.org', description: 'Rainforest certification' },
];

export const spaceFlow: Platform[] = [
  { name: 'CERN', url: 'https://home.cern/', domain: 'home.cern', description: 'Particle physics research' },
  { name: 'ESA', url: 'https://www.esa.int/', domain: 'esa.int', logo: '/lovable-uploads/Academy/ESA.svg', description: 'European Space Agency', dark: true },
  { name: 'JAXA', url: 'https://www.jaxa.jp/', domain: 'jaxa.jp', description: 'Japanese space agency' },
  { name: 'KAGRA', url: 'https://gwcenter.icrr.u-tokyo.ac.jp/en/', domain: 'gwcenter.icrr.u-tokyo.ac.jp', logo: '/lovable-uploads/Academy/KAGRA.svg', description: 'Japanese gravitational wave detector' },
  { name: 'LIGO', url: 'https://www.ligo.org/', domain: 'ligo.org', logo: '/lovable-uploads/Academy/LIGO.png', description: 'Gravitational wave research' },
  { name: 'LSC Canfranc', url: 'https://lsc-canfranc.es/', domain: 'lsc-canfranc.es', description: 'Canfranc Underground Laboratory' },
  { name: 'Map of the Universe', url: 'https://mapoftheuniverse.net/', domain: 'mapoftheuniverse.net', logo: '/lovable-uploads/Academy/Universe.jpg', description: 'Interactive cosmic map' },
  { name: 'NASA', url: 'https://www.nasa.gov/', domain: 'nasa.gov', description: 'US space agency' },
  { name: 'NASA Eyes', url: 'https://eyes.nasa.gov/apps/solar-system/#/home', domain: 'eyes.nasa.gov', description: 'Solar system explorer' },
  { name: 'SpaceX', url: 'https://www.spacex.com/', domain: 'spacex.com', description: 'Private space launch company' },
  { name: 'Virgo', url: 'https://www.virgo-gw.eu/', domain: 'virgo-gw.eu', logo: '/lovable-uploads/Academy/Virgo.svg', description: 'European gravitational wave detector' },
];

export const weedFlow: Platform[] = [
  { name: 'Cannabis Training University', url: 'https://cannatraininguniversity.com/', domain: 'cannatraininguniversity.com', description: 'Professional certification courses' },
  { name: 'Leafly', url: 'https://www.leafly.com/', domain: 'leafly.com', logo: '/lovable-uploads/Clubs/Leafly.svg', description: 'Cannabis strain database and reviews' },
  { name: 'PubMed Research', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=cannabis', domain: 'pubmed.ncbi.nlm.nih.gov', description: 'Clinical studies and findings' },
  { name: 'Weedmaps', url: 'https://weedmaps.com/', domain: 'weedmaps.com', logo: '/lovable-uploads/Clubs/Weedmaps.svg', description: 'Dispensary finder and education', dark: true },
];

/** Tokenización de activos del mundo real (RWAFlow). */
export const rwaFlow: Platform[] = [
  { name: 'Ondo', url: 'https://ondo.finance/', domain: 'ondo.finance', description: 'Institutional-grade tokenized treasuries and funds' },
  { name: 'Maple', url: 'https://maple.finance/', domain: 'maple.finance', description: 'Onchain asset management and private credit' },
  { name: 'Goldfinch', url: 'https://goldfinch.finance/', domain: 'goldfinch.finance', description: 'Private credit funds onchain' },
  { name: 'Backed', url: 'https://backed.fi/', domain: 'backed.fi', description: 'Tokenized real-world assets' },
  { name: 'Tangible', url: 'https://tangible.store/', domain: 'tangible.store', description: 'Tokenization protocol for real assets' },
  { name: 'TrueFi', url: 'https://truefi.io/', domain: 'truefi.io', description: 'Uncollateralized lending and credit markets' },
  { name: 'RealT', url: 'https://realt.com/', domain: 'realt.com', description: 'Tokenized real estate properties' },
  { name: 'Lofty', url: 'https://lofty.ai/', domain: 'lofty.ai', description: 'Fractional real estate investing' },
  { name: 'Plume', url: 'https://plume.org/', domain: 'plume.org', description: 'Open finance for institutional assets' },
  { name: 'Swarm', url: 'https://swarm.com/', domain: 'swarm.com', description: 'Tokenized stocks and bonds' },
  { name: 'Reental', url: 'https://www.reental.co/', domain: 'reental.co', description: 'Tokenized real estate investment platform (ES)' },
  { name: 'Tether Gold', url: 'https://gold.tether.to/', domain: 'gold.tether.to', description: 'Gold-backed token (XAUt) redeemable for physical gold' },
  { name: 'PAX Gold', url: 'https://www.paxos.com/assets/paxg', domain: 'paxos.com', description: 'Regulated gold-backed token (PAXG)' },
  { name: 'Securitize', url: 'https://securitize.io/', domain: 'securitize.io', description: 'Tokenized securities issuance and compliance platform' },
  { name: 'Superstate', url: 'https://superstate.com/', domain: 'superstate.com', description: 'Tokenized treasury funds and onchain investment products' },
  { name: 'Blocksquare', url: 'https://blocksquare.io/', domain: 'blocksquare.io', description: 'Tokenization infrastructure for real estate' },
  { name: 'Tokeny', url: 'https://tokeny.com/', domain: 'tokeny.com', description: 'Onchain finance and tokenized securities infrastructure' },
  { name: 'OpenEden', url: 'https://openeden.com/', domain: 'openeden.com', faviconDomain: 'openeden.com', description: 'Regulated tokenized treasury and finance platform' },
  { name: 'Mountain Protocol', url: 'https://mountainprotocol.com/', domain: 'mountainprotocol.com', description: 'Yield-bearing USDM stablecoin backed by treasuries' },
  { name: 'Propy', url: 'https://propy.com/', domain: 'propy.com', description: 'Real estate transaction platform with blockchain records' },
  { name: 'Credix', url: 'https://credix.finance/', domain: 'credix.finance', description: 'Onchain private credit infrastructure for emerging markets' },
];

export const privacyFlow: Platform[] = [
  { name: 'Tor Project', url: 'https://www.torproject.org/', domain: 'torproject.org', description: 'Anonymity network and Tor Browser' },
  { name: 'Signal', url: 'https://signal.org/', domain: 'signal.org', description: 'End-to-end encrypted messaging and calling' },
  { name: 'Mullvad VPN', url: 'https://mullvad.net/', domain: 'mullvad.net', description: 'Privacy-focused VPN with anonymous accounts' },
  { name: 'Proton', url: 'https://proton.me/', domain: 'proton.me', description: 'Encrypted email, calendar, drive and VPN' },
  { name: 'Tails', url: 'https://tails.net/', domain: 'tails.net', description: 'Portable amnesic operating system' },
  { name: 'Qubes OS', url: 'https://www.qubes-os.org/', domain: 'qubes-os.org', description: 'Security-by-compartmentalization desktop OS' },
  { name: 'Bitwarden', url: 'https://bitwarden.com/', domain: 'bitwarden.com', description: 'Open-source password manager' },
  { name: 'DuckDuckGo', url: 'https://duckduckgo.com/', domain: 'duckduckgo.com', description: 'Private search engine and tracker blocking browser' },
  { name: 'Brave', url: 'https://brave.com/', domain: 'brave.com', description: 'Browser with built-in tracker and ad blocking' },
  { name: 'Nextcloud', url: 'https://nextcloud.com/', domain: 'nextcloud.com', description: 'Self-hosted file sync and collaboration' },
  { name: 'Element', url: 'https://element.io/', domain: 'element.io', description: 'Matrix-based encrypted collaboration' },
  { name: 'SimpleLogin', url: 'https://simplelogin.io/', domain: 'simplelogin.io', description: 'Email aliases and forwarding by Proton' },
];

export const xFlow: Platform[] = [
  { name: 'Fansly', url: 'https://fansly.com/', domain: 'fansly.com', logo: '/lovable-uploads/Clubs/Fansly.svg', description: 'Creator subscription platform' },
  { name: 'OnlyFans', url: 'https://onlyfans.com/', domain: 'onlyfans.com', logo: '/lovable-uploads/Clubs/OnlyFans.svg', description: 'Content creator monetization' },
  { name: 'Pornhub', url: 'https://pornhub.com/', domain: 'pornhub.com', logo: '/lovable-uploads/Clubs/Pornhub.svg', description: 'Adult video sharing platform' },
  { name: 'Stripchat', url: 'https://stripchat.com/', domain: 'stripchat.com', description: 'Live cam platform' },
  { name: 'XHamster', url: 'https://xhamster.com/', domain: 'xhamster.com', logo: '/lovable-uploads/Clubs/XHamster.svg', description: 'Adult content community' },
  { name: 'XVIDEOS', url: 'https://www.xvideos.com/', domain: 'xvideos.com', description: 'Adult video sharing platform' },
  { name: 'YouPorn', url: 'https://youporn.com/', domain: 'youporn.com', logo: '/lovable-uploads/Clubs/YouPorn.svg', description: 'Premium adult video service' },
];

/* --------------------------------------------------- Other clubs (now featured) */

export const bioFlow: Platform[] = [
  { name: 'NASA GeneLab', url: 'https://genelab.nasa.gov/', domain: 'genelab.nasa.gov', description: 'Space biology omics data' },
  { name: 'Nebula Genomics', url: 'https://nebulagenomics.com/', domain: 'nebulagenomics.com', description: 'Privacy-first genomic sequencing' },
  { name: 'NCBI', url: 'https://www.ncbi.nlm.nih.gov/', domain: 'ncbi.nlm.nih.gov', description: 'National biotech information database' },
  { name: 'PDB', url: 'https://www.rcsb.org/', domain: 'rcsb.org', description: '3D protein structure archive' },
  { name: 'bioRxiv', url: 'https://www.biorxiv.org/', domain: 'biorxiv.org', description: 'Biology and life-science preprints' },
  { name: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/', domain: 'pubmed.ncbi.nlm.nih.gov', description: 'Biomedical literature search' },
];

export const codeFlow: Platform[] = [
  { name: 'GitHub', url: 'https://github.com/Alien69Flow', domain: 'github.com', description: 'Code hosting and collaboration' },
  { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/', domain: 'developer.mozilla.org', description: 'Web platform documentation' },
  { name: 'Netlify', url: 'https://www.netlify.com/', domain: 'netlify.com', description: 'Web hosting and serverless platform' },
  { name: 'Solidity', url: 'https://soliditylang.org/', domain: 'soliditylang.org', description: 'Smart contract programming language' },
  { name: 'Stack Overflow', url: 'https://stackoverflow.com/', domain: 'stackoverflow.com', description: 'Developer Q&A community' },
  { name: 'Vercel', url: 'https://vercel.com/', domain: 'vercel.com', description: 'Frontend cloud and deployment' },
];

export const deSciFlow: Platform[] = [
  { name: 'arXiv', url: 'https://arxiv.org/', domain: 'arxiv.org', description: 'Open-access research preprints' },
  { name: 'Dryad', url: 'https://datadryad.org/', domain: 'datadryad.org', description: 'Open research data publishing' },
  { name: 'figshare', url: 'https://figshare.com/', domain: 'figshare.com', description: 'Research figure and data sharing' },
  { name: 'Open Science Framework', url: 'https://osf.io/', domain: 'osf.io', description: 'Open science project hosting' },
  { name: 'ResearchGate', url: 'https://www.researchgate.net/', domain: 'researchgate.net', description: 'Researcher network and papers' },
  { name: 'Zenodo', url: 'https://zenodo.org/', domain: 'zenodo.org', description: 'CERN open repository' },
];

export const energyFlow: Platform[] = [
  { name: 'Electricity Maps', url: 'https://www.electricitymaps.com/', domain: 'electricitymaps.com', description: 'Live grid carbon intensity' },
  { name: 'Energy Web', url: 'https://www.energyweb.org/', domain: 'energyweb.org', description: 'Decentralized energy blockchain' },
  { name: 'IEA', url: 'https://www.iea.org/', domain: 'iea.org', description: 'Global energy data and analysis' },
  { name: 'IRENA', url: 'https://www.irena.org/', domain: 'irena.org', description: 'Renewable energy agency' },
  { name: 'Our World in Data', url: 'https://ourworldindata.org/energy', domain: 'ourworldindata.org', description: 'Energy transition statistics' },
];

export const socialFlow: Platform[] = [
  { name: 'Bluesky', url: 'https://bsky.app/', domain: 'bsky.app', description: 'Decentralized social network' },
  { name: 'Farcaster', url: 'https://www.farcaster.xyz/', domain: 'farcaster.xyz', description: 'On-chain social protocol' },
  { name: 'Lens Protocol', url: 'https://lens.xyz/', domain: 'lens.xyz', description: 'Ownable web3 social graph' },
  { name: 'Mastodon', url: 'https://mastodon.social/', domain: 'mastodon.social', description: 'Federated open social network' },
  { name: 'Nostr', url: 'https://nostr.com/', domain: 'nostr.com', description: 'Censorship-resistant social protocol' },
];

/* ------------------------------------------------------- Academy groups */

/**
 * Grupos que muestra el muro de Academy, en orden. La suma de sus listas es
 * la única cifra oficial de socios de Academy: si se añade o quita un socio
 * en cualquiera de estas listas, la cifra y todos los textos cambian solos.
 */
export const academyPartnerGroups = {
  academy: academyPartners,
  ai: aiFlow,
  ads: adsFlow,
  cash: [...cashChains, ...cashExchanges, ...cashData],
  data: dataFlow,
  eco: [...ecoEdu, ...ecoReFi],
  game: [
    ...gameFlow,
    ...gameFi,
    {
      name: 'Unity Learn',
      url: 'https://learn.unity.com/',
      domain: 'learn.unity.com',
      logo: '/lovable-uploads/Academy/UnityLearn.svg',
      description: 'Game development education',
      dark: true,
    },
  ],
  health: healthFlow,
  privacy: privacyFlow,
  rwa: rwaFlow,
  space: spaceFlow,
} satisfies Record<string, Platform[]>;

/** Todas las plataformas que muestra Academy, en el orden del muro. */
export const academyAllPartners: Platform[] = Object.values(academyPartnerGroups).flat();

/** Total calculado de socios de Academy. No escribir esta cifra a mano. */
export const academyPartnerCount = academyAllPartners.length;

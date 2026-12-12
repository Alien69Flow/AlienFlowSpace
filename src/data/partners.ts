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
  description?: string;
  logo?: string;
}

export type Partner = Platform;

export interface PartnerCategory {
  label: string;
  partners: Platform[];
}

const fav = (domain: string): string => `https://www.google.com/s2/favicons?sz=128&domain=${domain}`;

/* ------------------------------------------------------------------ Academy */

export const academyPartners: Platform[] = [
  { name: 'Academia', url: 'https://www.academia.edu/', logo: '/lovable-uploads/Academy/Academia.svg', description: 'Academic research network' },
  { name: 'AulaFacil', url: 'https://www.aulafacil.com/', logo: '/lovable-uploads/Academy/AulaFacil.png', description: 'Free online courses (ES)' },
  { name: 'Codecademy', url: 'https://www.codecademy.com/', description: 'Interactive coding courses' },
  { name: 'Coursera', url: 'https://www.coursera.org/', description: 'Online university courses' },
  { name: 'Cursa', url: 'https://cursa.app/', logo: '/lovable-uploads/Academy/Cursa.webp', description: 'Free education platform' },
  { name: 'edX', url: 'https://www.edx.org/', logo: '/lovable-uploads/Academy/edX.png', description: 'University-level courses' },
  { name: 'FreeCodeCamp', url: 'https://www.freecodecamp.org/', description: 'Free web development curriculum' },
  { name: 'GrowGoogle', url: 'https://grow.google/', logo: '/lovable-uploads/Academy/GrowGoogle.png', description: 'Google skills training' },
  { name: 'Harvard Online', url: 'https://www.harvardonline.harvard.edu/', description: 'Harvard online programs' },
  { name: 'Hotmart', url: 'https://www.hotmart.com/', logo: '/lovable-uploads/Academy/Hotmart.png', description: 'Digital products platform' },
  { name: 'Khan Academy', url: 'https://www.khanacademy.org/', description: 'Free world-class education' },
  { name: 'MasterClass', url: 'https://www.masterclass.com/', logo: '/lovable-uploads/Academy/MasterClass.jpeg', description: 'Learn from the best' },
  { name: 'MIT OCW', url: 'https://ocw.mit.edu/', description: 'Open courseware from MIT' },
  { name: 'MOOC', url: 'https://www.mooc.org/', logo: '/lovable-uploads/Academy/Mooc.png', description: 'Massive open online courses' },
  { name: 'Pluralsight', url: 'https://www.pluralsight.com/', description: 'Tech skills platform' },
  { name: 'Skillshare', url: 'https://www.skillshare.com/', description: 'Creative skills platform' },
  { name: 'Stanford Online', url: 'https://online.stanford.edu/', description: 'Stanford online programs' },
  { name: 'Udacity', url: 'https://www.udacity.com/', logo: '/lovable-uploads/Academy/Udacity.svg', description: 'Tech nanodegrees' },
  { name: 'UNED', url: 'https://iedra.uned.es/', logo: '/lovable-uploads/Academy/UNED.png', description: 'Spanish distance university' },
  { name: 'UNESCO', url: 'https://www.unesco.org/', logo: '/lovable-uploads/Academy/Unesco.svg', description: 'UN education & culture' },
  { name: 'UNSSC', url: 'https://www.unssc.org/', logo: '/lovable-uploads/Academy/UNSSC.png', description: 'UN staff college' },
  { name: 'Unity Learn', url: 'https://learn.unity.com/', logo: '/lovable-uploads/Academy/UnityLearn.svg', description: 'Game development education' },
  { name: 'Unreal Engine', url: 'https://www.unrealengine.com/en-US/learn', description: 'Game engine education' },
];

/* ------------------------------------------------------------------- AI flow */

export const aiFlow: Platform[] = [
  { name: 'Bolt', url: 'https://bolt.cello.so/3ULpYIYBm4L', description: 'AI-powered app & website builder' },
  { name: 'ChatGPT', url: 'https://chatgpt.com', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/ChatGPT_logo.svg', description: 'AI chatbot by OpenAI' },
  { name: 'Claude', url: 'https://claude.ai', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Claude_AI_symbol.svg', description: 'AI assistant by Anthropic' },
  { name: 'Cursor', url: 'https://cursor.com/', description: 'AI code editor' },
  { name: 'DeepSeek', url: 'https://www.deepseek.com/', description: 'Open-source AI reasoning models' },
  { name: 'ElevenLabs', url: 'https://try.elevenlabs.io/Alien', logo: '/elevenlabs-logo.svg', description: 'AI voice generation' },
  { name: 'Freebuff', url: 'https://freebuff.com/?ref=ref-60ce24f6-faf8-486e-80ef-618cc51fe963', logo: '/freebuff-logo.svg', description: 'Free AI coding agent' },
  { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/GitHub_Copilot_logo.svg', description: 'AI code completion tool' },
  { name: 'Gemini', url: 'https://gemini.google.com', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Google_Gemini_icon_2025.svg', description: 'AI assistant by Google' },
  { name: 'Grok', url: 'https://grok.x.ai', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Grok_logo_without_text.svg', description: 'AI by xAI' },
  { name: 'Hugging Face', url: 'https://huggingface.co/', description: 'Open AI models hub' },
  { name: 'Leonardo AI', url: 'https://leonardo.ai/', description: 'AI art and image generation' },
  { name: 'Lovable', url: 'https://lovable.dev/invite/VPTZ5JI', description: 'AI app builder platform' },
  { name: 'Manus', url: 'https://manus.im/', description: 'Autonomous AI agent' },
  { name: 'Midjourney', url: 'https://www.midjourney.com/', description: 'AI image generation' },
  { name: 'OpenHands', url: 'https://all-hands.dev/', description: 'Open-source AI software agents' },
  { name: 'Perplexity', url: 'https://www.perplexity.ai/', description: 'AI-powered answer engine' },
  { name: 'Replit', url: 'https://replit.com/', description: 'AI coding and hosting platform' },
  { name: 'Runway', url: 'https://runwayml.com/', description: 'AI video generation' },
  { name: 'Suno', url: 'https://suno.com/@alien69flow', description: 'AI music generation' },
];

/* ------------------------------------------------------------------ Ads flow */

export const adsFlow: Platform[] = [
  { name: 'AADS', url: 'https://aads.com/advertise/?partner=2454032', description: 'Crypto ad network platform' },
  { name: 'Google Ads', url: 'https://ads.google.com', description: 'Search & display advertising' },
  { name: 'Meta Ads', url: 'https://www.facebook.com/business/ads', description: 'Facebook & Instagram ads' },
  { name: 'LinkedIn Ads', url: 'https://business.linkedin.com/advertise/ads', description: 'Professional ad network' },
  { name: 'Reddit Ads', url: 'https://ads.reddit.com', description: 'Community-based ads' },
  { name: 'TikTok Ads', url: 'https://ads.tiktok.com', description: 'Short-video ads' },
  { name: 'X Ads', url: 'https://ads.x.com', description: 'Social ads on X' },
];

/* ------------------------------------------------------------------ Art flow */

export const artFlow: Platform[] = [
  { name: 'Audius', url: 'https://audius.co/', logo: '/lovable-uploads/Clubs/Audius.svg', description: 'Decentralized music streaming' },
  { name: 'Foundation', url: 'https://foundation.app/', description: 'Curated digital art NFTs' },
  { name: 'Manifold', url: 'https://manifold.xyz/', description: 'Self-serve NFT creation tools' },
  { name: 'OpenSea', url: 'https://opensea.io/', description: 'Largest NFT marketplace' },
  { name: 'Rarible', url: 'https://rarible.com/', description: 'Community-owned NFT marketplace' },
  { name: 'Sound.xyz', url: 'https://sound.xyz/', logo: '/lovable-uploads/Clubs/SoundXYZ.svg', description: 'Limited edition music NFTs' },
  { name: 'SoundCloud', url: 'https://soundcloud.com/', logo: '/lovable-uploads/Clubs/Soundcloud.svg', description: 'Music sharing and discovery' },
  { name: 'Spotify', url: 'https://open.spotify.com/', logo: '/lovable-uploads/Clubs/Spotify.svg', description: 'Leading music streaming service' },
  { name: 'SuperRare', url: 'https://superrare.com/', description: 'Fine art NFT marketplace' },
  { name: 'YouTube', url: 'https://youtube.com/', logo: '/lovable-uploads/Clubs/YouTube.svg', description: 'Video and music content platform' },
];

/* ----------------------------------------------------------------- Cash flow */

/** Exchanges y neobancos con tarjeta (sección "Card Wallets" en Clubs). */
export const cashExchanges: Platform[] = [
  { name: 'Binance', url: 'https://binance.com/', logo: '/lovable-uploads/Clubs/Binance.svg', description: 'Crypto trading with card and earn rewards' },
  { name: 'BingX', url: 'https://bingx.com/referral-program/QCXRKM', logo: '/lovable-uploads/Clubs/BingX.png', description: 'Copy trading platform with crypto card' },
  { name: 'Bitget', url: 'https://partner.bitget.com/bg/Alien', logo: '/lovable-uploads/Clubs/Bitget.png', description: 'Trading and rewards with crypto card' },
  { name: 'Bybit', url: 'https://www.bybit.com/invite?ref=Q15Q4M', logo: '/lovable-uploads/Clubs/Bybit.png', description: 'Derivatives trading with card benefits' },
  { name: 'Coinbase', url: 'https://www.coinbase.com/join/EC2PSZT?src', logo: '/lovable-uploads/Clubs/Coinbase.svg', description: 'US-based exchange with debit card' },
  { name: 'Crypto.com', url: 'https://crypto.com/app/una5xskncn', logo: '/lovable-uploads/Clubs/Cryptocom.svg', description: 'Visa card with up to 8% cashback' },
  { name: 'Gemini', url: 'https://www.gemini.com/', description: 'Regulated exchange with credit card' },
  { name: 'Nexo', url: 'https://nexo.com/ref/x6ts3r0kb2?src', logo: '/lovable-uploads/Clubs/NexoLogo.svg', description: 'Crypto-backed card with instant credit' },
  { name: 'Pionex', url: 'https://www.pionex.com/es/signUp?r=0TTkucC3Gy7', logo: '/lovable-uploads/Clubs/PionexLogo.svg', description: 'Trading bots with crypto card access' },
  { name: 'Revolut', url: 'https://www.revolut.com/', description: 'Banking app with crypto and card' },
  { name: 'Wirex', url: 'https://wirexapp.com/', description: 'Multi-currency card with crypto rewards' },
];

export const coldWallets: Platform[] = [
  { name: 'Ledger', url: 'https://www.ledger.com/', logo: '/lovable-uploads/Clubs/Ledger.jpg', description: 'Hardware security with Nano devices' },
  { name: 'Material Bitcoin', url: 'https://materialbitcoin.com/AlienFlowSpace', logo: '/lovable-uploads/Clubs/MaterialBitcoin.png', description: 'Premium metal wallet storage' },
  { name: 'SafePal', url: 'https://www.safepal.com/', logo: '/lovable-uploads/Clubs/SafePal.png', description: 'Affordable hardware wallet solution' },
  { name: 'Tangem', url: 'https://tangem.com/invite/AN85VR', logo: '/lovable-uploads/Clubs/Tangem.png', description: 'Card-shaped hardware wallet, NFC-powered' },
  { name: 'Trezor', url: 'https://trezor.io/', logo: '/lovable-uploads/Clubs/Trezor.svg', description: 'Open-source hardware wallet security' },
];

export const hotWallets: Platform[] = [
  { name: 'Atomic Wallet', url: 'https://atomicwallet.io/', logo: '/lovable-uploads/Clubs/AtomicWallet.svg', description: 'Non-custodial multi-chain wallet' },
  { name: 'Base', url: 'https://www.base.org/', description: 'Coinbase L2 for low-cost transactions' },
  { name: 'Bitget Wallet', url: 'https://newshare.bwb.global/es_es/referralLanding?inviteCode=cmR3qk&utm_source=newInviteRebate&type=card', description: 'Multi-chain DeFi wallet' },
  { name: 'Crypto Onchain', url: 'https://crypto.com/onchain', description: 'Crypto.com self-custody wallet' },
  { name: 'Exodus', url: 'https://www.exodus.com/', logo: '/lovable-uploads/Clubs/Exodus.svg', description: 'Beautiful desktop and mobile wallet' },
  { name: 'Kraken Wallet', url: 'https://www.kraken.com/wallet', description: 'Self-custody with DeFi access' },
  { name: 'MetaMask', url: 'https://metamask.io/', logo: '/lovable-uploads/Clubs/MetaMask.svg', description: 'Leading Ethereum and EVM wallet' },
  { name: 'OKX', url: 'https://my.okx.com/join/11556162', logo: '/lovable-uploads/Clubs/OKX.svg', description: 'Web3 wallet with DeFi integration' },
  { name: 'Phantom', url: 'https://phantom.com', logo: '/lovable-uploads/Clubs/PhantomLogo.svg', description: 'Solana ecosystem wallet' },
  { name: 'Pi Network', url: 'https://minepi.com/Aitor69Alien', logo: '/lovable-uploads/Clubs/PiNetwork.svg', description: 'Mobile mining and wallet app' },
  { name: 'Trust Wallet', url: 'https://trustwallet.com/', logo: '/lovable-uploads/Clubs/Trust Wallet.svg', description: 'Binance multi-chain wallet' },
];

/** Cadenas y protocolos base (CashFlow de Academy, footer). */
export const cashChains: Platform[] = [
  { name: 'Aragon DAO', url: 'https://www.aragon.org/', logo: '/lovable-uploads/AragonDAOLogo.svg', description: 'DAO governance platform' },
  { name: 'Bitcoin', url: 'https://bitcoin.org/', logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg', description: 'Original proof-of-work chain' },
  { name: 'Cosmos', url: 'https://cosmos.network/', logo: 'https://cryptologos.cc/logos/cosmos-atom-logo.svg', description: 'Interconnected blockchains hub' },
  { name: 'Ethereum', url: 'https://ethereum.org/', logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg', description: 'Smart contract leading chain' },
  { name: 'PancakeSwap', url: 'https://pancakeswap.finance/', logo: 'https://cryptologos.cc/logos/pancakeswap-cake-logo.svg', description: 'BNB chain DEX and yield farming' },
  { name: 'Polygon', url: 'https://polygon.technology/', logo: 'https://cryptologos.cc/logos/polygon-matic-logo.svg', description: 'Ethereum scaling layer' },
  { name: 'pump.fun', url: 'https://pump.fun/', description: 'Solana memecoin launchpad' },
  { name: 'Tron DAO', url: 'https://trondao.org/', logo: 'https://cryptologos.cc/logos/tron-trx-logo.svg', description: 'Decentralized internet chain' },
  { name: 'Uniswap', url: 'https://uniswap.org/', logo: 'https://cryptologos.cc/logos/uniswap-uni-logo.svg', description: 'Leading Ethereum DEX' },
];

/** Datos y analítica de mercado (CashFlow de Academy y DataFlow). */
export const cashData: Platform[] = [
  { name: 'CoinGecko', url: 'https://www.coingecko.com/', logo: '/lovable-uploads/CoinGeckoLogo.svg', description: 'Crypto data platform' },
  { name: 'CoinGlass', url: 'https://www.coinglass.com/', logo: '/lovable-uploads/CoinGlassLogo.jpeg', description: 'Crypto derivatives data' },
  { name: 'CoinMarketCap', url: 'https://coinmarketcap.com/', logo: '/lovable-uploads/CoinMarketCapLogo.jpeg', description: 'Crypto market data' },
  { name: 'DefiLlama', url: 'https://defillama.com/', description: 'DeFi TVL analytics' },
  { name: 'Predik', url: 'https://predik.io/', description: 'AI market predictions' },
];

/* ----------------------------------------------------------------- Data flow */

export const dataFlow: Platform[] = [
  { name: 'Alchemy', url: 'https://www.alchemy.com/', logo: '/lovable-uploads/Academy/Alchemy.png', description: 'Web3 development platform' },
  { name: 'DappRadar', url: 'https://dappradar.com/', logo: '/lovable-uploads/DappRadarLogo.jpeg', description: 'DApp analytics and rankings' },
  { name: 'Dune Analytics', url: 'https://dune.com/', description: 'On-chain data dashboards' },
  { name: 'Etherscan', url: 'https://etherscan.io/', description: 'Ethereum block explorer' },
  { name: 'GitBook', url: 'https://alienflowspace.gitbook.io/DAO', description: 'DAO documentation platform' },
  { name: 'GitHub', url: 'https://github.com/Alien69Flow', description: 'Code hosting and collaboration' },
  { name: 'Glassnode', url: 'https://glassnode.com/', description: 'On-chain market intelligence' },
  { name: 'HackMD', url: 'https://hackmd.io/@Alien69Flow', logo: '/lovable-uploads/Academy/HackMD.svg', description: 'Collaborative markdown' },
  { name: 'HackerRank', url: 'https://www.hackerrank.com/profile/Alien69Flow', logo: '/lovable-uploads/Academy/HackerRank.svg', description: 'Coding challenges' },
  { name: 'Kaggle', url: 'https://www.kaggle.com/', description: 'Data science competitions' },
  { name: 'Messari', url: 'https://messari.io/', description: 'Crypto research and data' },
  { name: 'Mempool', url: 'https://mempool.space/', description: 'Bitcoin blockchain explorer' },
  { name: 'Santiment', url: 'https://santiment.net/', description: 'On-chain and social metrics' },
];

/* ------------------------------------------------------------------ Eco flow */

/** Educación y divulgación medioambiental. */
export const ecoEdu: Platform[] = [
  { name: 'Climate Reanalyzer', url: 'https://climatereanalyzer.org/', logo: '/lovable-uploads/Academy/ClimateReanalyzer.svg', description: 'Climate data & analytics' },
  { name: 'Explore', url: 'https://explore.org/', logo: '/lovable-uploads/Academy/Explore.png', description: 'Nature & animal live cams' },
  { name: 'OEGlobal', url: 'https://www.oeglobal.org/', description: 'Open education network' },
  { name: 'OpenUpEd', url: 'https://www.openuped.eu/', description: 'European open MOOCs' },
  { name: 'UNESCO', url: 'https://www.unesco.org/en/climate-change', logo: '/lovable-uploads/Academy/Unesco.svg', description: 'UN climate & sustainability education' },
  { name: 'WWF', url: 'https://www.worldwildlife.org/', description: 'Wildlife conservation programs' },
];

/** ReFi y mercados de carbono. */
export const ecoReFi: Platform[] = [
  { name: 'Celo', url: 'https://celo.org/', description: 'Carbon-negative blockchain' },
  { name: 'Gitcoin', url: 'https://gitcoin.co/', description: 'Open-source public goods funding' },
  { name: 'Gold Standard', url: 'https://www.goldstandard.org/', description: 'Carbon credit certification' },
  { name: 'KlimaDAO', url: 'https://www.klimadao.finance/', description: 'Carbon offset DAO' },
  { name: 'Moss.Earth', url: 'https://moss.earth/', description: 'Carbon credits and forest preservation' },
  { name: 'Regen Network', url: 'https://www.regen.network/', description: 'Ecological credits on-chain' },
  { name: 'Refi DAO', url: 'https://www.refidao.com/', description: 'Regenerative finance community and research' },
  { name: 'Tree-Nation', url: 'https://tree-nation.com/', description: 'Reforestation and tree planting' },
  { name: 'Toucan Protocol', url: 'https://toucan.earth/', description: 'On-chain carbon credits' },
  { name: 'Verra', url: 'https://verra.org/', description: 'Voluntary carbon standards' },
];

/* ----------------------------------------------------------------- Game flows */

/** eSports y competición. */
export const gameFlow: Platform[] = [
  { name: 'ArenaGG', url: 'https://arenagg.com/', logo: '/lovable-uploads/Clubs/ArenaGG.png', description: 'Tournament hosting and team management' },
  { name: 'Battlefy', url: 'https://battlefy.com/', logo: '/lovable-uploads/Clubs/Battlefy.svg', description: 'eSports tournament organization' },
  { name: 'BlitzGG', url: 'https://blitz.gg/', logo: '/lovable-uploads/Clubs/BlitzGG.svg', description: 'Performance analytics and coaching' },
  { name: 'ESL Gaming', url: 'https://www.eslgaming.com/', logo: '/lovable-uploads/Clubs/ESL.svg', description: "World's largest eSports company" },
  { name: 'LVP Global', url: 'https://lvp.global/', logo: '/lovable-uploads/Clubs/LVP.PNG', description: 'Professional league management' },
  { name: 'ZEBEDEE', url: 'https://zbd.link/hcHi/invite?af_sub1=S2S7IY', logo: '/lovable-uploads/Clubs/ZBD.svg', description: 'Bitcoin gaming and rewards' },
];

/** GameFi: juegos play-to-earn y mundos virtuales. */
export const gameFi: Platform[] = [
  { name: 'Axie Infinity', url: 'https://app.axieinfinity.com/', description: 'Play-to-earn creature battling game' },
  { name: 'Community Gaming', url: 'https://www.communitygaming.io/', description: 'Tournament platform with rewards' },
  { name: 'Decentraland', url: 'https://decentraland.org/', description: 'Virtual world with land NFTs' },
  { name: 'GAMEE', url: 'https://www.gamee.com/', description: 'Mobile gaming with Arc8 tournaments' },
  { name: 'GameFi.org', url: 'https://gamefi.org/', description: 'GameFi aggregator and launchpad' },
  { name: 'Illuvium', url: 'https://www.illuvium.io/', description: 'Open-world RPG with NFT creatures' },
  { name: 'MOBOX', url: 'https://www.mobox.io/', description: 'GameFi platform with NFT farming' },
  { name: 'The Sandbox', url: 'https://www.sandbox.game/', description: 'Voxel metaverse and game creation' },
  { name: 'Treasure', url: 'https://treasure.lol/', description: 'Decentralized gaming ecosystem' },
  { name: 'Wombat', url: 'https://go.getwombat.io/eN3a', description: 'Multi-chain gaming wallet' },
];

/* --------------------------------------------------------------- Other flows */

export const healthFlow: Platform[] = [
  { name: 'Calm', url: 'https://www.calm.com/', description: 'Sleep and meditation app' },
  { name: 'Fitbit', url: 'https://www.fitbit.com/', logo: 'https://upload.wikimedia.org/wikipedia/commons/6/60/Fitbit_logo.svg', description: 'Activity and health tracking' },
  { name: 'Headspace', url: 'https://www.headspace.com/', description: 'Meditation & mindfulness' },
  { name: 'Meslo Ltd', url: 'https://meslo.com/', description: 'Health technology' },
  { name: 'Motus DAO', url: 'https://motusdao.org/', description: 'Wellness community DAO' },
  { name: 'My DNA Bank', url: 'https://mydnabank.io/', description: 'Genomic data storage' },
  { name: 'MyFitnessPal', url: 'https://www.myfitnesspal.com/', description: 'Nutrition tracking' },
  { name: 'Proton', url: 'https://proton.me/', description: 'Privacy-first email & VPN' },
  { name: 'Strava', url: 'https://www.strava.com/', description: 'Athletic tracking' },
  { name: 'WHO', url: 'https://www.who.int/', description: 'Global health guidance' },
  { name: 'Whoop', url: 'https://www.whoop.com/', description: 'Health performance wearable' },
  { name: 'Yazio', url: 'https://www.yazio.com/', description: 'Calorie counter and diet plans' },
];

/** Metaverso y mundos virtuales (MetaFlow). */
export const metaFlow: Platform[] = [
  { name: 'Decentraland', url: 'https://decentraland.org/', description: 'Virtual world with land NFTs' },
  { name: 'Ready Player Me', url: 'https://readyplayer.me/', description: 'Cross-platform avatars' },
  { name: 'Somnium Space', url: 'https://somniumspace.com/', description: 'VR metaverse world' },
  { name: 'Spatial', url: 'https://www.spatial.io/', description: 'Immersive 3D collaboration spaces' },
  { name: 'The Sandbox', url: 'https://www.sandbox.game/', description: 'Voxel metaverse and creation' },
];

export const quantumFlow: Platform[] = [
  { name: 'Aragon DAO', url: 'https://www.aragon.org/', logo: '/lovable-uploads/AragonDAOLogo.svg', description: 'DAO governance platform' },
  { name: 'Pi Network', url: 'https://minepi.com/Aitor69Alien', logo: '/lovable-uploads/Clubs/PiNetwork.svg', description: 'Mobile crypto mining' },
];

/** Computación cuántica y criptografía post-cuántica (QuantumFlow). */
export const quantumComputing: Platform[] = [
  { name: 'AWS Braket', url: 'https://aws.amazon.com/braket/', description: 'Cloud quantum computing service' },
  { name: 'Google Quantum AI', url: 'https://quantumai.google/', description: 'Quantum research and tools' },
  { name: 'IBM Quantum', url: 'https://www.ibm.com/quantum', description: 'Quantum computers and runtime' },
  { name: 'Microsoft Azure Quantum', url: 'https://azure.microsoft.com/products/quantum', description: 'Azure quantum cloud platform' },
  { name: 'Qiskit', url: 'https://www.qiskit.org/', description: 'Open-source quantum SDK' },
  { name: 'Xanadu', url: 'https://www.xanadu.ai/', description: 'Photonic quantum computing' },
];

/** Regeneración de ecosistemas y conservación (ReFlow). */
export const reFlow: Platform[] = [
  { name: '1t.org', url: 'https://www.1t.org/', description: 'Global trillion trees platform' },
  { name: 'Conservation International', url: 'https://www.conservation.org/', description: 'Nature protection worldwide' },
  { name: 'Ecosia', url: 'https://www.ecosia.org/', description: 'Search engine that plants trees' },
  { name: 'Justdiggit', url: 'https://justdiggit.org/', description: 'Landscape restoration in Africa' },
  { name: 'Mossy Earth', url: 'https://mossy.earth/', description: 'Wilderness restoration membership' },
  { name: 'Rainforest Alliance', url: 'https://www.rainforest-alliance.org/', description: 'Sustainable land and forests certification' },
];

export const spaceFlow: Platform[] = [
  { name: 'CERN', url: 'https://home.cern/', description: 'Particle physics research' },
  { name: 'ESA', url: 'https://www.esa.int/', logo: '/lovable-uploads/Academy/ESA.svg', description: 'European Space Agency' },
  { name: 'JAXA', url: 'https://www.jaxa.jp/', description: 'Japanese space agency' },
  { name: 'KAGRA', url: 'https://gwcenter.icrr.u-tokyo.ac.jp/en/', logo: '/lovable-uploads/Academy/KAGRA.svg', description: 'Japanese gravitational wave detector' },
  { name: 'LIGO', url: 'https://www.ligo.org/', logo: '/lovable-uploads/Academy/LIGO.png', description: 'Gravitational wave research' },
  { name: 'LSC', url: 'https://www.ligo.org/', logo: '/lovable-uploads/Academy/LSC.png', description: 'LIGO Scientific Collaboration' },
  { name: 'Map of the Universe', url: 'https://mapoftheuniverse.net/', logo: '/lovable-uploads/Academy/Universe.jpg', description: 'Interactive cosmic map' },
  { name: 'NASA', url: 'https://www.nasa.gov/', description: 'US space agency' },
  { name: 'NASA Eyes', url: 'https://eyes.nasa.gov/apps/solar-system/#/home', description: 'Solar system explorer' },
  { name: 'SpaceX', url: 'https://www.spacex.com/', description: 'Private space launch company' },
  { name: 'Virgo', url: 'https://www.virgo-gw.eu/', logo: '/lovable-uploads/Academy/Virgo.svg', description: 'European gravitational wave detector' },
];

export const weedFlow: Platform[] = [
  { name: 'Cannabis Training University', url: 'https://cannatraininguniversity.com/', description: 'Professional certification courses' },
  { name: 'Leafly', url: 'https://www.leafly.com/', logo: '/lovable-uploads/Clubs/Leafly.svg', description: 'Cannabis strain database and reviews' },
  { name: 'PubMed Research', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=cannabis', description: 'Clinical studies and findings' },
  { name: 'Weedmaps', url: 'https://weedmaps.com/', logo: '/lovable-uploads/Clubs/Weedmaps.svg', description: 'Dispensary finder and education' },
];

export const xFlow: Platform[] = [
  { name: 'Fansly', url: 'https://fansly.com/', logo: '/lovable-uploads/Clubs/Fansly.svg', description: 'Creator subscription platform' },
  { name: 'OnlyFans', url: 'https://onlyfans.com/', logo: '/lovable-uploads/Clubs/OnlyFans.svg', description: 'Content creator monetization' },
  { name: 'Pornhub', url: 'https://pornhub.com/', logo: '/lovable-uploads/Clubs/Pornhub.svg', description: 'Adult video sharing platform' },
  { name: 'Stripchat', url: 'https://stripchat.com/', description: 'Live cam platform' },
  { name: 'XHamster', url: 'https://xhamster.com/', logo: '/lovable-uploads/Clubs/XHamster.svg', description: 'Adult content community' },
  { name: 'XVIDEOS', url: 'https://www.xvideos.com/', description: 'Adult video sharing platform' },
  { name: 'YouPorn', url: 'https://youporn.com/', logo: '/lovable-uploads/Clubs/YouPorn.svg', description: 'Premium adult video service' },
];

/* --------------------------------------------------- Other clubs (now featured) */

export const bioFlow: Platform[] = [
  { name: 'NASA GeneLab', url: 'https://genelab.nasa.gov/', description: 'Space biology omics data' },
  { name: 'Nebula Genomics', url: 'https://nebulagenomics.com/', description: 'Privacy-first genomic sequencing' },
  { name: 'NCBI', url: 'https://www.ncbi.nlm.nih.gov/', description: 'National biotech information database' },
  { name: 'PDB', url: 'https://www.rcsb.org/', description: '3D protein structure archive' },
  { name: 'bioRxiv', url: 'https://www.biorxiv.org/', description: 'Biology and life-science preprints' },
  { name: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/', description: 'Biomedical literature search' },
];

export const codeFlow: Platform[] = [
  { name: 'GitHub', url: 'https://github.com/Alien69Flow', description: 'Code hosting and collaboration' },
  { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/', description: 'Web platform documentation' },
  { name: 'Netlify', url: 'https://www.netlify.com/', description: 'Web hosting and serverless platform' },
  { name: 'Solidity', url: 'https://soliditylang.org/', description: 'Smart contract programming language' },
  { name: 'Stack Overflow', url: 'https://stackoverflow.com/', description: 'Developer Q&A community' },
  { name: 'Vercel', url: 'https://vercel.com/', description: 'Frontend cloud and deployment' },
  { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/', description: 'Free web development curriculum' },
];

export const deSciFlow: Platform[] = [
  { name: 'arXiv', url: 'https://arxiv.org/', description: 'Open-access research preprints' },
  { name: 'Dryad', url: 'https://datadryad.org/', description: 'Open research data publishing' },
  { name: 'figshare', url: 'https://figshare.com/', description: 'Research figure and data sharing' },
  { name: 'Open Science Framework', url: 'https://osf.io/', description: 'Open science project hosting' },
  { name: 'ResearchGate', url: 'https://www.researchgate.net/', description: 'Researcher network and papers' },
  { name: 'Zenodo', url: 'https://zenodo.org/', description: 'CERN open repository' },
];

export const energyFlow: Platform[] = [
  { name: 'Electricity Maps', url: 'https://www.electricitymaps.com/', description: 'Live grid carbon intensity' },
  { name: 'Energy Web', url: 'https://www.energyweb.org/', description: 'Decentralized energy blockchain' },
  { name: 'IEA', url: 'https://www.iea.org/', description: 'Global energy data and analysis' },
  { name: 'IRENA', url: 'https://www.irena.org/', description: 'Renewable energy agency' },
  { name: 'Our World in Data', url: 'https://ourworldindata.org/energy', description: 'Energy transition statistics' },
];

export const socialFlow: Platform[] = [
  { name: 'Bluesky', url: 'https://bsky.app/', description: 'Decentralized social network' },
  { name: 'Farcaster', url: 'https://www.farcaster.xyz/', description: 'On-chain social protocol' },
  { name: 'Lens Protocol', url: 'https://lens.xyz/', description: 'Ownable web3 social graph' },
  { name: 'Mastodon', url: 'https://mastodon.social/', description: 'Federated open social network' },
  { name: 'Nostr', url: 'https://nostr.com/', description: 'Censorship-resistant social protocol' },
];

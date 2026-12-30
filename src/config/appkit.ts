import { hasThirdPartyConsent } from '@/lib/consent';
import { createAppKit } from '@reown/appkit/react';
import { OptionsController } from '@reown/appkit-controllers';
import {
  polygon,
  mainnet,
  arbitrum,
  base,
  bsc,
  solana,
  bitcoin,
  type AppKitNetwork,
} from '@reown/appkit/networks';

export const projectId = 'ced40e4d52234c471808977208586c7e';

export const networks: [AppKitNetwork, ...AppKitNetwork[]] = [
  polygon,
  mainnet,
  arbitrum,
  base,
  bsc,
  solana,
  bitcoin,
];

const evmNetworks: AppKitNetwork[] = [polygon, mainnet, arbitrum, base, bsc];

const origin =
  typeof window !== 'undefined' ? window.location.origin : 'https://alienflow.space';

let runtimePromise: Promise<void> | null = null;

async function createWalletRuntime(): Promise<void> {
  // Each adapter is its own lazy chunk. Nothing from the wallet stack is
  // requested until the visitor opens the wallet panel.
  const [{ WagmiAdapter }, { SolanaAdapter }, { BitcoinAdapter }] = await Promise.all([
    import('@reown/appkit-adapter-wagmi'),
    import('@reown/appkit-adapter-solana'),
    import('@reown/appkit-adapter-bitcoin'),
  ]);

  const wagmiAdapter = new WagmiAdapter({
    networks: evmNetworks,
    projectId,
    ssr: false,
  });
  const solanaAdapter = new SolanaAdapter();
  const bitcoinAdapter = new BitcoinAdapter({ projectId });

  createAppKit({
    adapters: [wagmiAdapter, solanaAdapter, bitcoinAdapter],
    networks,
    defaultNetwork: polygon,
    projectId,
    metadata: {
      name: 'Alien World',
      description: 'Alien World dApp',
      url: 'https://alienflow.space',
      icons: [`${origin}/lovable-uploads/ALogo.png`],
    },
    features: {
      // Reown analytics is a third-party tracker; keep it off regardless of consent.
      analytics: false,
      email: false,
      socials: false,
    },
  });

  // The site only reads the wallet address. Skip the optional Coinbase Wallet and
  // Base Account connector SDKs so opening the modal does not download them (~0.9 MB).
  OptionsController.setEnableCoinbase(false);
  OptionsController.setEnableBaseAccount(false);

}

export function initAppKit(): Promise<void> {
  if (!hasThirdPartyConsent()) {
    return Promise.reject(new Error('Wallet connection requires cookie consent'));
  }
  if (!runtimePromise) {
    runtimePromise = createWalletRuntime().catch((error) => {
      runtimePromise = null;
      throw error;
    });
  }
  return runtimePromise;
}

import React, { Suspense, lazy } from 'react';
import WalletLoadingButton from './WalletLoadingButton';

// The wallet runtime and its per-chain adapters live in separate lazy chunks.
// They are downloaded only after the visitor clicks the wallet button.
const WalletRuntime = lazy(() => import('./WalletRuntime'));

const WalletPanel: React.FC = () => (
  <Suspense fallback={<WalletLoadingButton />}>
    <WalletRuntime />
  </Suspense>
);

export default WalletPanel;

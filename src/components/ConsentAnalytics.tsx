import { Suspense, lazy, useEffect, useState } from 'react';
import { onConsentChange, readConsent, type ConsentState } from '@/lib/consent';
import { loadAnalytics, unloadAnalyticsScripts } from '@/lib/analytics';

// The Vercel modules are separate chunks: they are requested only after the
// visitor accepts, never on first load or after a rejection.
const Analytics = lazy(() =>
  import('@vercel/analytics/react').then((module) => ({ default: module.Analytics })),
);
const SpeedInsights = lazy(() =>
  import('@vercel/speed-insights/react').then((module) => ({ default: module.SpeedInsights })),
);

/**
 * Vercel Analytics y Speed Insights solo se montan con consentimiento explícito.
 * Antes de decidir (o si se rechaza) no se inyecta su script ni se envía nada.
 */
const ConsentAnalytics = () => {
  const [consent, setConsent] = useState<ConsentState>(() => readConsent());

  useEffect(() => onConsentChange(setConsent), []);

  useEffect(() => {
    if (consent === 'accepted') {
      loadAnalytics();
      return;
    }
    unloadAnalyticsScripts();
  }, [consent]);

  if (consent !== 'accepted') return null;

  return (
    <Suspense fallback={null}>
      <Analytics />
      <SpeedInsights />
    </Suspense>
  );
};

export default ConsentAnalytics;

import { hasThirdPartyConsent } from './consent';

/**
 * Measurement layer. @vercel/analytics and @vercel/speed-insights were installed and
 * never called, so the site had no instrument at all: nothing could be counted, and a
 * change could not be proven to help. These events are the ones that map to money.
 *
 * Vercel Analytics only sends from a Vercel deployment; anywhere else `track` is a
 * no-op, which is why wrapping it in try/catch is enough — and why measurement must
 * never be allowed to break the interaction it is measuring. The module is imported
 * lazily only after explicit cookie consent; rejecting cookies leaves it unloaded.
 */
export type ConversionEvent =
  | 'cta_click'
  | 'chat_open'
  | 'chat_message'
  | 'affiliate_click'
  | 'outbound_click'
  | 'newsletter_submit'
  | 'newsletter_success'
  | 'newsletter_fallback'
  | 'newsletter_error'
  | 'ad_impression'
  | 'ad_click'
  | 'merch_click'
  | 'clubs_toggle_all';

const CANONICAL_CLUBS = [
  'Academy', 'AIFlow', 'AdsFlow', 'ArtFlow', 'BioFlow', 'CashFlow', 'CodeFlow',
  'DataFlow', 'DeSciFlow', 'EcoFlow', 'EnergyFlow', 'GameFlow', 'HealthFlow',
  'MetaFlow', 'PrivacyFlow', 'QuantumFlow', 'ReFlow', 'RWAFlow', 'SocialFlow',
  'SpaceFlow', 'WeedFlow', 'XFlow',
];

/** Same club, one event label: AI FLOW, AIFlow and Δ AIFlow all become AIFlow. */
export const normalizeClubLabel = (value?: string): string | undefined => {
  if (!value) return value;
  const key = value.trim().replace(/^[Δδ]\s*/u, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const compact = key.replace(/\s+/g, '');
  if (!compact) return value;
  if (key === 'academy partners') return 'Academy';
  if (compact === 'gamefi') return 'GameFlow';
  if (/^xflow/.test(compact)) return 'XFlow';
  return CANONICAL_CLUBS.find((label) => label.toLowerCase() === compact) ?? value;
};

type TrackProps = Record<string, string | number | boolean>;
type VercelTrack = (event: string, props?: TrackProps) => void;

let vercelTrack: VercelTrack | null = null;
let loadingAnalytics = false;
const pendingEvents: Array<[ConversionEvent, TrackProps | undefined]> = [];

const flushPending = (): void => {
  if (!hasThirdPartyConsent()) {
    pendingEvents.length = 0;
    return;
  }
  if (!vercelTrack) return;
  const queued = pendingEvents.splice(0);
  for (const [event, data] of queued) {
    try {
      vercelTrack(event, data);
    } catch {
      /* a failed beacon is not a failed click */
    }
  }
};

/**
 * Withdrawing consent removes the Vercel scripts and queue globals so the
 * already-loaded SDK cannot keep sending beacons in this page view.
 */
export const unloadAnalyticsScripts = (): void => {
  if (typeof document === 'undefined') return;
  const scripts = document.querySelectorAll<HTMLScriptElement>(
    'script[data-sdkn^="@vercel/analytics"], script[data-sdkn^="@vercel/speed-insights"], ' +
      'script[src*="/_vercel/insights/"], script[src*="/_vercel/speed-insights/"], ' +
      'script[src*="va.vercel-scripts.com"]',
  );
  scripts.forEach((script) => script.remove());
  try {
    const w = window as unknown as { va?: unknown; si?: unknown; vapid?: unknown };
    delete w.va;
    delete w.si;
    delete w.vapid;
  } catch {
    /* globals can be non-configurable in some browsers */
  }
  pendingEvents.length = 0;
  vercelTrack = null;
  loadingAnalytics = false;
};

/** Called when consent is accepted; never imports the library before that. */
export const loadAnalytics = (): void => {
  if (vercelTrack || loadingAnalytics || !hasThirdPartyConsent()) return;
  loadingAnalytics = true;
  void import('@vercel/analytics')
    .then(({ track }) => {
      vercelTrack = track as unknown as VercelTrack;
      flushPending();
    })
    .catch(() => {
      /* a blocked script must not break the page */
    })
    .finally(() => {
      loadingAnalytics = false;
    });
};

export const trackEvent = (
  event: ConversionEvent,
  props?: Record<string, string | number | boolean>,
): void => {
  try {
    // No consent, no beacon: rejecting cookies must also stop manual events.
    if (!hasThirdPartyConsent()) return;
    const data = typeof props?.club === 'string' ? { ...props, club: normalizeClubLabel(props.club) } : props;
    if (vercelTrack) {
      vercelTrack(event, data);
      return;
    }
    pendingEvents.push([event, data]);
    loadAnalytics();
  } catch {
    /* a failed beacon is not a failed click */
  }
};

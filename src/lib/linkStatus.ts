import { LINK_CHECKED_AT, linkCheckResults, type LinkCheckState } from '@/data/linkStatus';

export type PartnerLinkState = LinkCheckState | 'unchecked';

export interface PartnerLinkStatus {
  state: PartnerLinkState;
  status: number;
  checkedAt: string;
}

/** Estado y fecha del último chequeo para la URL exacta del catálogo. */
export const getLinkStatus = (url?: string): PartnerLinkStatus => {
  if (!url) return { state: 'unchecked', status: 0, checkedAt: LINK_CHECKED_AT };
  return linkCheckResults[url] ?? { state: 'unchecked', status: 0, checkedAt: LINK_CHECKED_AT };
};

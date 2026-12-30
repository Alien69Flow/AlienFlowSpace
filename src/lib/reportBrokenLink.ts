export const BROKEN_LINK_EMAIL = 'contact@alienflow.space';

export interface BrokenLinkReportInput {
  partnerName: string;
  partnerUrl: string;
  pageUrl: string;
  t: (key: string) => string;
}

/** Construye el mailto con el socio y la página ya rellenados. */
export const buildBrokenLinkMailto = ({
  partnerName,
  partnerUrl,
  pageUrl,
  t,
}: BrokenLinkReportInput): string => {
  const subject = t('report.subject').replace(/\{partner\}/g, () => partnerName);
  const body = t('report.body')
    .replace(/\{partner\}/g, () => partnerName)
    .replace(/\{url\}/g, () => partnerUrl)
    .replace(/\{page\}/g, () => pageUrl);
  return `mailto:${BROKEN_LINK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

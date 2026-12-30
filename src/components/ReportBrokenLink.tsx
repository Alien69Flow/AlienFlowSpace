import React from 'react';
import { useLocation } from 'react-router-dom';
import { Flag } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { SITE_URL } from '@/lib/seo';
import { buildBrokenLinkMailto } from '@/lib/reportBrokenLink';

interface ReportBrokenLinkProps {
  partnerName: string;
  partnerUrl?: string;
  /** Ruta de la página donde está el socio; por defecto, la actual. */
  pagePath?: string;
  /** Botón estrecho para tarjetas: icono de bandera con título accesible. */
  compact?: boolean;
  className?: string;
}

const ReportBrokenLink: React.FC<ReportBrokenLinkProps> = ({
  partnerName,
  partnerUrl,
  pagePath,
  compact = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const location = useLocation();

  if (!partnerUrl) return null;

  const path = pagePath ?? `${location.pathname}${location.search}`;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const pageUrl = `${SITE_URL}${normalizedPath}`;
  const href = buildBrokenLinkMailto({ partnerName, partnerUrl, pageUrl, t });
  const label = t('report.broken');
  const ariaLabel = t('report.aria').replace('{partner}', partnerName);

  if (compact) {
    return (
      <a
        href={href}
        title={ariaLabel}
        aria-label={ariaLabel}
        className={`flex w-8 items-center justify-center border-l border-af-border-hairline text-af-text-muted hover:bg-af-surface/60 hover:text-alien-gold transition-colors ${className}`}
      >
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    );
  }

  return (
    <a
      href={href}
      title={ariaLabel}
      aria-label={ariaLabel}
      className={`af-pill af-pill-outline inline-flex items-center gap-1.5 !text-[11px] ${className}`}
    >
      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </a>
  );
};

export default ReportBrokenLink;

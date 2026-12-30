import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { getLinkStatus, type PartnerLinkState } from '@/lib/linkStatus';

const DOT: Record<PartnerLinkState, string> = {
  ok: 'bg-alien-green',
  blocked: 'bg-alien-gold',
  failed: 'bg-red-400',
  suspicious: 'bg-red-400',
  unchecked: 'bg-af-text-muted',
};

const LABEL: Record<PartnerLinkState, string> = {
  ok: 'link.ok',
  blocked: 'link.blocked',
  failed: 'link.failed',
  suspicious: 'link.suspicious',
  unchecked: 'link.unchecked',
};

/** Muestra si el enlace respondió en el último chequeo y la fecha de ese chequeo. */
const LinkStatusBadge: React.FC<{ url?: string; className?: string }> = ({ url, className = '' }) => {
  const { t } = useLanguage();
  if (!url) return null;
  const { state, checkedAt } = getLinkStatus(url);
  const label = t(LABEL[state]);
  const date = checkedAt || null;

  return (
    <span
      className={`inline-flex items-center gap-1 text-[9px] leading-none text-af-text-muted ${className}`}
      title={date ? t('link.checkedOn').replace('{date}', date) : label}
    >
      <span aria-hidden="true" className={`inline-block h-1.5 w-1.5 rounded-full ${DOT[state]}`} />
      <span>{date ? `${label} · ${date}` : label}</span>
    </span>
  );
};

export default LinkStatusBadge;

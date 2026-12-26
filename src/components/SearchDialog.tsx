import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { searchEntries, type SearchEntry } from '@/data/searchIndex';
import { useLanguage } from '@/i18n/LanguageContext';
import { clubCategoryLabel, partnerCategoryLabel } from '@/i18n/content';

const SearchDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [isTouch, setIsTouch] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setIsTouch(typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);
  }, []);

  const results = useMemo(() => searchEntries(query), [query]);

  useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      previousFocus.current?.focus();
    };
  }, []);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const item = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const kindLabel = (kind: SearchEntry['kind']): string => {
    if (kind === 'page') return t('search.kind.page');
    if (kind === 'club') return t('search.kind.club');
    return t('search.kind.partner');
  };

  const displayTitle = (entry: SearchEntry): string =>
    entry.titleKey ? t(entry.titleKey) : entry.title;

  const displaySubtitle = (entry: SearchEntry): string => {
    if (entry.subtitleKey) return t(entry.subtitleKey);
    if (entry.kind === 'club') {
      // subtitle stored as "<category> club"
      const category = entry.subtitle.replace(/\s+club$/i, '');
      return `${clubCategoryLabel(t, category)} ${t('search.clubWord')}`;
    }
    if (entry.kind === 'partner') {
      // subtitle stored as "<category.label> Â· <description>"
      const dot = entry.subtitle.indexOf(' Â· ');
      if (dot !== -1) {
        const catLabel = entry.subtitle.slice(0, dot);
        const rest = entry.subtitle.slice(dot);
        return `${partnerCategoryLabel(t, catLabel)}${rest}`;
      }
    }
    return entry.subtitle;
  };

  const go = (entry: SearchEntry) => {
    onClose();
    navigate(entry.path);
    if (entry.path.includes('#')) {
      window.setTimeout(() => window.dispatchEvent(new HashChangeEvent('hashchange')), 50);
    }
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length) setActive((current) => (current + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length) setActive((current) => (current - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const entry = results[active];
      if (entry) go(entry);
    }
  };

  const onDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center bg-black/80 px-4 pt-[12vh] backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('search.dialog')}
        onKeyDown={onDialogKeyDown}
        className="w-full max-w-2xl border border-af-border bg-alien-space-dark shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-center gap-3 border-b border-af-border-hairline px-4 py-3">
          <!-- icon -->
          <search className="h-4 w-4 text-alien-gold" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={t('search.placeholder')}
            aria-label={t('search.aria')}
            aria-controls="global-search-results"
            aria-activedescendant={results[active] ? `search-result-${results[active].id}` : undefined}
            className="flex-1 bg-transparent text-sm text-alien-gold placeholder:text-af-text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t('search.close')}
            className="rounded-sm p-1 text-af-text-muted hover:text-alien-gold"
          >
            <R className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div
          ref={listRef}
          id="global-search-results"
          role="listbox"
          aria-label={t('search.results')}
          className="max-h-[60vhÝ™\™›ÝË^KX]]È‚ˆ‚ˆÜ™\Ý[Ë›[™ÝOOHÈ
ˆÛ\ÜÓ˜[YOHœMKN^XÙ[\ˆ^\ÛH^XY‹]^[]]Y‚ˆÝ
	ÜÙX\˜Ú™[\IÊ_BˆÜ‚ˆ
Hˆ
ˆ™\Ý[Ë›X\

[žK[™^
HOˆ
ˆ]Û‚ˆÙ^O^Ù[žKšYBˆY^ØÙX\˜Ú\™\Ý[IÙ[žKšYXBˆ\OH˜]Ûˆ‚ˆ›ÛOH›Ü[Ûˆ‚ˆ\šXK\Ù[XÝY^Ú[™^OOHXÝ]™_Bˆ]KZ[™^^Ú[™^BˆÛ“[Ý\ÙQ[\^Ê
HOˆÙ]XÝ]™J[™^
_BˆÛÛXÚÏ^Ê
HOˆÛÊ[žJ_BˆÛ\ÜÓ˜[YO^Ø][KXÙ[\ˆØ\LÈ›Ü™\‹Xˆ›Ü™\‹XY‹X›Ü™\‹ZZ\›[™HMKLÈ^[Y˜[œÚ][Û‹XÛÛÜœÈ	Ú[™^OOHXÝ]™HÈ	Ø™ËXY‹\Ý\™˜XÙKÍŒ	Èˆ	ÚÝ™\Ž˜™ËXY‹\Ý\™˜XÙKÌÌ	ßXBˆ‚ˆÜ[ˆÛ\ÜÓ˜[YOH›Z[‹]ËL›^LH‚ˆÜ[ˆÛ\ÜÓ˜[YOH™›^][\ËXÙ[\ˆØ\Lˆ‚ˆÜ[ˆÛ\ÜÓ˜[YOH[˜Ø]H^\ÛH^X[Y[‹YÛÛžÙ\Ü^U]J[žJ_OÜÜ[‚ˆÜ[ˆÛ\ÜÓ˜[YOHœÚš[šËL›Ü™\ˆ›Ü™\‹XY‹X›Ü™\‹ZZ\›[™HLKHKLH^VÌLH\\˜Ø\ÙH˜XÚÚ[™Ë]ÚY\ˆ^XY‹]^[]]Y‚ˆÚÚ[™X™[
[žKšÚ[™
_BˆÜÜ[‚ˆÜÜ[‚ˆÜ[ˆÛ\ÜÓ˜[YOH›]LH›ØÚÈ[˜Ø]H^VÌL\H^XY‹]^[]]YžÙ\Ü^TÝX]J[žJ_OÜÜ[‚ˆÜÜ[‚ˆ\œ›ÝÔšYÚÛ\ÜÓ˜[YO^ØËMÚš[šËL	Ú[™^OOHXÝ]™HÈ	Ý^X[Y[‹YÜ™Y[‰Èˆ	Ý^]˜[œÜ\™[	ßX\šXKZY[HYHˆÏ‚ˆØ]Û‚ˆ
J_Bˆ
BˆBˆÙ]‚ˆ]ˆÛ\ÜÓ˜[YOH™›^][\ËXÙ[\ˆ\ÝYžKX™]ÙY[ˆ›Ü™\‹]›Ü™\‹XY‹X›Ü™\‹ZZ\›[™HMKLˆ^VÌLH^XY‹]^[]]Y‚ˆØZ\ÕÝXÚÈ[ˆÜ[žÝ
	ÜÙX\˜Úš[	Ê_OÜÜ[ŸBˆÜ[žÜ]Y\žHÈ	Ü™\Ý[Ë›[™ÝH	Ü™\Ý[Ë›[™ÝOOHHÈ
	ÜÙX\˜Úœ™\Ý[	ÊHˆ
	ÜÙX\˜Úœ™\Ý[ÕÛÜ™	Ê_Xˆ
	ÜÙX\˜Úœ]ZXÚÓ[šÜÉÊ_OÜÜ[‚ˆÙ]‚ˆÙ]‚ˆÙ]‚ˆ
NÂŸNÂ‚™^ÜY˜][ÙX\˜ÚX[ÙÎÂ
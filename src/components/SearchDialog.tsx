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
      const category = entry.subtitle.replace(/\s+club$/i, '');
      return `${clubCategoryLabel(t, category)} ${t('search.clubWord')}`;
    }
    if (entry.kind === 'partner') {
      const dot = entry.subtitle.indexOf(' · ');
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
          <Search className="h-4 w-4 text-alien-gold" aria-hidden="true" />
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
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div ref={listRef} id="global-search-results" role="listbox" aria-label={t('search.results')} className="max-h-[60vh] overflow-y-auto">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-af-text-muted">
              {t('search.empty')}
            </p>
          ) : (
            results.map((entry, index) => (
              <button
                key={entry.id}
                id={`search-result-${entry.id}`}
                type="button"
                role="option"
                aria-selected={index === active}
                data-index={index}
                onMouseEnter={() => setActive(index)}
                onClick={() => go(entry)}
                className={`flex w-full items-center gap-3 border-b border-af-border-hairline px-4 py-3 text-left transition-colors ${
                  index === active ? 'bg-af-surface/60' : 'hover:bg-af-surface/30'
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm text-alien-gold">{displayTitle(entry)}</span>
                    <span className="shrink-0 border border-af-border-hairline px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-af-text-muted">
                      {kindLabel(entry.kind)}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-af-text-muted">{displaySubtitle(entry)}</span>
                </span>
                <ArrowRight className={`h-4 w-4 shrink-0 ${index === active ? 'text-alien-green' : 'text-transparent'}`} aria-hidden="true" />
              </button>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-af-border-hairline px-4 py-2 text-[10px] text-af-text-muted">
          {!isTouch && <span>{t('search.help')}</span>}
          <span>{query ? `${results.length} ${results.length === 1 ? t('search.result') : t('search.resultsWord')}` : t('search.quickLinks')}</span>
        </div>
      </div>
    </div>
  );
};

export default SearchDialog;

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jumpToClub, jumpToClubById } from '@/lib/clubAnchor';
import { useLanguage } from '@/i18n/LanguageContext';

/**
 * Índice de clubs: una barra fija con un enlace por club.
 *
 * Las páginas se alargan miles de píxeles y no había forma de saltar a un club
 * concreto. La barra se queda pegada bajo la cabecera fija (el hueco lo calcula
 * `.af-club-index` en `headerTicker.css`, que ya conoce la altura de la barra,
 * la regla y la franja del ticker) y se desplaza en horizontal cuando no caben
 * todos los clubs.
 *
 * Los botones de los extremos pasan al club anterior o siguiente en orden y
 * envuelven al llegar al final, para recorrer los 22 clubs sin buscar cada
 * píldora en el carril. El carril se sigue pudiendo arrastrar a mano.
 *
 * La píldora del club que se está viendo se pinta rellena (`.af-pill-primary`)
 * y lleva `aria-current`. La línea de corte es el borde inferior de la barra
 * más los mismos 8 px que deja el salto, así la marca cambia cuando el título
 * del club llega justo debajo de la barra.
 */

export interface ClubIndexItem {
  id: string;
  label: string;
}

/** Tiempo sin escuchar al scroll tras un salto, para no marcar clubes de paso. */
const JUMP_LOCK_MS = 900;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ClubIndex: React.FC<{
  items: ClubIndexItem[];
  onNavigate?: (id: string) => string | void;
  /** Aviso cuando el club pulsado no llega a aparecer en la página. */
  onMissing?: (id: string) => void;
}> = ({ items, onNavigate, onMissing }) => {
  const { t } = useLanguage();
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const navRef = React.useRef<HTMLElement | null>(null);
  const stripRef = React.useRef<HTMLDivElement | null>(null);
  const itemsRef = React.useRef(items);
  itemsRef.current = items;
  const lockUntilRef = React.useRef(0);

  React.useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      if (Date.now() < lockUntilRef.current) return;
      const nav = navRef.current;
      const list = itemsRef.current;
      if (!nav || list.length === 0) return;

      const navTop = parseFloat(getComputedStyle(nav).top) || 0;
      const line = navTop + nav.offsetHeight + 8;
      let current: string | null = null;
      let lastSeen: string | null = null;

      for (const item of list) {
        const el = document.getElementById(item.id);
        if (!el) continue; // club filtrado fuera de la página
        lastSeen = item.id;
        const title = el.querySelector('h1, h2, h3, h4') ?? el;
        // 2 px de margen: el salto deja el título justo en `line` y el redondeo
        // de píxeles puede dejarlo medio píxel por debajo.
        if (title.getBoundingClientRect().top <= line + 2) current = item.id;
      }

      // Al llegar al final de la página, la última sección es la que se ve.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = lastSeen;

      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', update);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // En móvil caben pocas píldoras: la activa se centra en el carril para que se
  // vea el club al que se ha saltado y queden a la vista los clubs vecinos.
  React.useEffect(() => {
    if (!activeId) return;
    const strip = stripRef.current;
    const link = strip?.querySelector<HTMLAnchorElement>(`a[href="#${activeId}"]`);
    if (!strip || !link) return;
    const linkRect = link.getBoundingClientRect();
    const stripRect = strip.getBoundingClientRect();
    const max = strip.scrollWidth - strip.clientWidth;
    const target =
      strip.scrollLeft +
      (linkRect.left + linkRect.width / 2) -
      (stripRect.left + stripRect.width / 2);
    const left = Math.max(0, Math.min(max, target));
    if (Math.abs(left - strip.scrollLeft) < 1) return;
    strip.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [activeId]);

  const total = items.length;
  const activeIndex = activeId ? items.findIndex((item) => item.id === activeId) : -1;
  const previous = total ? items[activeIndex <= 0 ? total - 1 : activeIndex - 1] : null;
  const next = total
    ? items[activeIndex === -1 || activeIndex === total - 1 ? 0 : activeIndex + 1]
    : null;

  const stepClub = (direction: -1 | 1) => {
    if (!total) return;
    const target =
      direction > 0
        ? items[activeIndex === -1 ? 0 : (activeIndex + 1) % total]
        : items[activeIndex === -1 ? total - 1 : (activeIndex - 1 + total) % total];
    if (!target) return;
    lockUntilRef.current = Date.now() + JUMP_LOCK_MS;
    setActiveId(target.id);
    jumpToClubById(target.id, onNavigate, onMissing);
  };

  return (
    <nav
      ref={navRef}
      aria-label={t('cl.indexAria')}
      className="af-club-index mb-10 border-y border-af-border bg-alien-space-dark/95 backdrop-blur"
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <span className="hidden whitespace-nowrap pr-1 text-[10px] uppercase tracking-[0.2em] text-af-text-muted sm:inline">
          {t('cl.jumpTo')}
        </span>
        {total > 0 && (
          <button
            type="button"
            onClick={() => stepClub(-1)}
            aria-label={previous ? t('cl.prevClub').replace('{name}', previous.label) : t('cl.prevClubShort')}
            title={previous ? t('cl.prevClub').replace('{name}', previous.label) : t('cl.prevClubShort')}
            className="af-pill af-pill-outline inline-flex shrink-0 items-center justify-center !px-2 !py-1.5 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <div
          ref={stripRef}
          className="flex min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex items-center gap-1.5">
            {items.map((item) => {
              const isActive = item.id === activeId;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => {
                      lockUntilRef.current = Date.now() + JUMP_LOCK_MS;
                      setActiveId(item.id);
                      jumpToClub(event, item.id, onNavigate, onMissing);
                    }}
                    className={`af-pill whitespace-nowrap !px-2.5 !py-1 !text-[11px] ${
                      isActive ? 'af-pill-primary' : 'af-pill-outline'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        {total > 0 && (
          <button
            type="button"
            onClick={() => stepClub(1)}
            aria-label={next ? t('cl.nextClub').replace('{name}', next.label) : t('cl.nextClubShort')}
            title={next ? t('cl.nextClub').replace('{name}', next.label) : t('cl.nextClubShort')}
            className="af-pill af-pill-outline inline-flex shrink-0 items-center justify-center !px-2 !py-1.5 disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </nav>
  );
};

export default ClubIndex;

import React from 'react';
import { jumpToClub } from '@/lib/clubAnchor';

/**
 * Índice de clubs: una barra fija con un enlace por club.
 *
 * Las páginas se alargan miles de píxeles y no había forma de saltar a un club
 * concreto. La barra se queda pegada bajo la cabecera fija (el hueco lo calcula
 * `.af-club-index` en `headerTicker.css`, que ya conoce la altura de la barra,
 * la regla y la franja del ticker) y se desplaza en horizontal cuando no caben
 * todos los clubs.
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

const ClubIndex: React.FC<{
  items: ClubIndexItem[];
  onNavigate?: (id: string) => void;
}> = ({ items, onNavigate }) => {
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

  // En móvil solo caben unas pocas píldoras: la marcada se deja a la vista.
  React.useEffect(() => {
    if (!activeId) return;
    const strip = stripRef.current;
    const link = strip?.querySelector<HTMLAnchorElement>(`a[href="#${activeId}"]`);
    if (!strip || !link) return;
    const linkRect = link.getBoundingClientRect();
    const stripRect = strip.getBoundingClientRect();
    const pad = 16;
    if (linkRect.left < stripRect.left + pad) {
      strip.scrollBy({ left: linkRect.left - stripRect.left - pad, behavior: 'smooth' });
    } else if (linkRect.right > stripRect.right - pad) {
      strip.scrollBy({ left: linkRect.right - stripRect.right + pad, behavior: 'smooth' });
    }
  }, [activeId]);

  return (
    <nav
      ref={navRef}
      aria-label="Clubs index"
      className="af-club-index mb-10 border-y border-af-border bg-alien-space-dark/95 backdrop-blur"
    >
      <div
        ref={stripRef}
        className="flex items-center gap-2 overflow-x-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <span className="whitespace-nowrap pr-1 text-[10px] uppercase tracking-[0.2em] text-af-text-muted">
          Jump to
        </span>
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
                    jumpToClub(event, item.id, onNavigate);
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
    </nav>
  );
};

export default ClubIndex;

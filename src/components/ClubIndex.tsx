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
 */

export interface ClubIndexItem {
  id: string;
  label: string;
}

const ClubIndex: React.FC<{
  items: ClubIndexItem[];
  onNavigate?: (id: string) => void;
}> = ({ items, onNavigate }) => (
  <nav
    aria-label="Clubs index"
    className="af-club-index mb-10 border-y border-af-border bg-alien-space-dark/95 backdrop-blur"
  >
    <div className="flex items-center gap-2 overflow-x-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <span className="whitespace-nowrap pr-1 text-[10px] uppercase tracking-[0.2em] text-af-text-muted">
        Jump to
      </span>
      <ul className="flex items-center gap-1.5">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={(event) => jumpToClub(event, item.id, onNavigate)}
              className="af-pill af-pill-outline whitespace-nowrap !px-2.5 !py-1 !text-[11px]"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  </nav>
);

export default ClubIndex;

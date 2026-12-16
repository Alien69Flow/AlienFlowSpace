/**
 * Ancla estable para un club: «Δ AIFlow (+NSFW)» → «aiflow-nsfw».
 *
 * Vive fuera del componente para que el índice (`ClubIndex`) y la página
 * compartan la misma regla: la URL y el `id` del club nunca se separan.
 */
export const clubAnchorId = (name: string): string =>
  name
    .replace(/^Δ\s*/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Lleva la vista al título del club, justo debajo de la barra fija del índice.
 *
 * El hueco de arriba no es constante: la cabecera es más alta en escritorio, el
 * ticker cambia de alto con el ancho, y dentro de cada tarjeta el título está a
 * distinta distancia del borde (Clubs pone el icono encima en móvil;
 * CoNetWorKing empieza por el propio título). Por eso se miden en vivo la barra
 * y el título, en vez de fijar un número en CSS.
 *
 * Devuelve `false` si el club no está en la página (por ejemplo, filtrado).
 */
export const scrollToClubTitle = (id: string): boolean => {
  const anchor = document.getElementById(id);
  if (!anchor) return false;
  const title = anchor.querySelector<HTMLElement>('h1, h2, h3, h4') ?? anchor;
  const bar = document.querySelector<HTMLElement>('.af-club-index');

  let reserved = 0;
  if (bar) {
    const stickyTop = parseFloat(getComputedStyle(bar).top) || 0;
    reserved = stickyTop + bar.offsetHeight;
  } else {
    // Sin barra del índice (CoNetWorKing ya no la tiene): la cabecera fija ya
    // incluye la barra, la regla de 7 px y la franja del ticker, así que solo
    // se mide ella. Sumar regla y ticker otra vez dejaba el título ~60 px
    // demasiado abajo.
    const header = document.querySelector('header');
    if (header) {
      reserved = header.getBoundingClientRect().height;
    } else {
      const tickerH =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--af-ticker-h')) ||
        (window.innerWidth >= 1024 ? 44 : 40);
      reserved = (window.innerWidth >= 1024 ? 64 : 56) + 7 + tickerH;
    }
  }

  const top = title.getBoundingClientRect().top + window.scrollY - reserved - 8;
  window.scrollTo({ top: Math.max(0, top) });
  return true;
};

/**
 * Salto a un club por su id: abre la tarjeta si hace falta, deja el hash en la
 * URL y coloca el título bajo la barra cuando el contenido ya está pintado.
 * Lo usan tanto los enlaces del índice como los botones anterior/siguiente.
 */
export const jumpToClubById = (id: string, onOpen?: (id: string) => void): void => {
  onOpen?.(id);
  window.history.pushState(null, '', `#${id}`);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => scrollToClubTitle(id)),
  );
};

/**
 * Salta al club que indica el hash actual, si existe en la página. Se usa al
 * cargar la página y en `hashchange`; `onOpen` permite abrir la tarjeta antes
 * de medirla (Clubs).
 */
export const jumpToClubFromHash = (onOpen?: (id: string) => void): boolean => {
  const id = window.location.hash.replace(/^#/, '');
  if (!id || !document.getElementById(id)) return false;
  onOpen?.(id);
  requestAnimationFrame(() => scrollToClubTitle(id));
  return true;
};

/** Salto desde un enlace del índice: anula la navegación nativa y salta al club. */
export const jumpToClub = (
  event: { preventDefault: () => void },
  id: string,
  onOpen?: (id: string) => void,
): void => {
  event.preventDefault();
  jumpToClubById(id, onOpen);
};

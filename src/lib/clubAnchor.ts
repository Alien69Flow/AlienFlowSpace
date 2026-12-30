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
 * El salto es instantáneo a propósito: `html` y `body` tienen
 * `scroll-behavior: smooth`, y una animación larga se puede cancelar o quedar
 * a medias si el diseño cambia mientras corre (por ejemplo, al abrir la
 * tarjeta o cargar logos). Un salto directo siempre llega.
 *
 * Devuelve `false` si el club no está en la página (por ejemplo, filtrado).
 */
export const scrollToClubTitle = (id: string): boolean => {
  const anchor = document.getElementById(id);
  if (!anchor) return false;
  const title = anchor.querySelector<HTMLElement>('h1, h2, h3, h4') ?? anchor;
  // Barra fija que tapa el contenido: el índice de /clubs o, en
  // /conetworking, la fila de chips de categoría.
  const bar = document.querySelector<HTMLElement>('.af-club-index, .af-partner-chips');

  let reserved = 0;
  if (bar) {
    const stickyTop = parseFloat(getComputedStyle(bar).top) || 0;
    reserved = stickyTop + bar.offsetHeight;
  } else {
    // Sin barra pegada: la cabecera fija ya incluye la barra, la regla de
    // 7 px y la franja del ticker, así que solo se mide ella. Sumar regla y
    // ticker otra vez dejaba el título ~60 px demasiado abajo.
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
  window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
  return true;
};

/** Fotogramas que se espera (~1 s) a que la tarjeta del club esté en el DOM. */
const MAX_WAIT_FRAMES = 60;

/** Identificador del último salto: invalida esperas de clics anteriores. */
let jumpSequence = 0;

/**
 * La cabecera encoge con una transición de ~280 ms al hacer scroll. El primer
 * salto puede medirla todavía alta, así que se repite la medición durante unos
 * fotogramas hasta que la barra sticky y el título quedan a 8 px, igual que al
 * pulsar una categoría.
 */
const SETTLE_FRAMES = 120;
const SETTLE_MS = 450;

const settleScroll = (
  id: string,
  sequence: number,
  framesLeft: number,
  startedAt: number = Date.now(),
): void => {
  if (sequence !== jumpSequence) return;
  scrollToClubTitle(id);
  if (framesLeft <= 0 || Date.now() - startedAt >= SETTLE_MS) return;
  requestAnimationFrame(() => settleScroll(id, sequence, framesLeft - 1, startedAt));
};

/**
 * Salta cuando el club ya está en la página.
 *
 * Al pulsar la píldora de un club oculto por un filtro, el clic limpia el
 * filtro y la tarjeta se pinta en un render posterior. Medir en dos fotogramas
 * fijos fallaba si ese render tardaba más: la URL cambiaba a `#club` y la
 * página no se movía. Aquí se espera, fotograma a fotograma, a que exista el
 * ancla; si nunca aparece, se avisa con `onMissing`.
 */
const waitAndScrollToClub = (
  id: string,
  sequence: number,
  attempt: number,
  onMissing?: (id: string) => void,
): void => {
  if (sequence !== jumpSequence) return;
  if (document.getElementById(id)) {
    // Se sigue midiendo mientras la cabecera pasa a su estado encogido; un
    // único fotograma de corrección se quedaba corto y el título caía ~16 px.
    settleScroll(id, sequence, SETTLE_FRAMES);
    return;
  }
  if (attempt >= MAX_WAIT_FRAMES) {
    onMissing?.(id);
    return;
  }
  requestAnimationFrame(() => waitAndScrollToClub(id, sequence, attempt + 1, onMissing));
};

/**
 * Salto a un club por su id: abre la tarjeta si hace falta, deja el hash en la
 * URL y coloca el título bajo la barra cuando el contenido ya está pintado.
 * Lo usan tanto los enlaces del índice como los botones anterior/siguiente.
 */
export const jumpToClubById = (
  id: string,
  /** Si devuelve un `search`, el salto empuja una entrada con esa query. */
  onOpen?: (id: string) => string | void,
  onMissing?: (id: string) => void,
): void => {
  const sequence = ++jumpSequence;
  const searchOverride = onOpen?.(id);
  // Si el clic limpia filtros, la entrada anterior del historial conserva la
  // URL filtrada y Atrás la restaura; la nueva entrada ya lleva la query limpia.
  const url =
    typeof searchOverride === 'string'
      ? `${window.location.pathname}${searchOverride}#${id}`
      : `#${id}`;
  window.history.pushState(null, '', url);
  requestAnimationFrame(() => waitAndScrollToClub(id, sequence, 0, onMissing));
};

/**
 * Salta al club que indica el hash actual, si existe en la página. Se usa al
 * cargar la página y en `hashchange`; `onOpen` permite abrir la tarjeta antes
 * de medirla (Clubs).
 */
export const jumpToClubFromHash = (onOpen?: (id: string) => void): boolean => {
  const id = window.location.hash.replace(/^#/, '');
  if (!id) return false;
  // Con `onOpen` el clic puede limpiar un filtro y abrir la tarjeta en el
  // siguiente render; por eso se espera al DOM en vez de exigirlo ya montado.
  if (!document.getElementById(id) && !onOpen) return false;
  const sequence = ++jumpSequence;
  onOpen?.(id);
  requestAnimationFrame(() => waitAndScrollToClub(id, sequence, 0));
  return true;
};

/** Salto desde un enlace del índice: anula la navegación nativa y salta al club. */
export const jumpToClub = (
  event: { preventDefault: () => void },
  id: string,
  onOpen?: (id: string) => string | void,
  onMissing?: (id: string) => void,
): void => {
  event.preventDefault();
  jumpToClubById(id, onOpen, onMissing);
};

/**
 * Filtros guardados en la URL (`?q=...`, `?category=...`).
 *
 * Se usa `replaceState` para no llenar el historial mientras se escribe en el
 * buscador ni al cambiar de categoría. El hash (`#club`, `#categoria`) se
 * conserva, porque el índice y las categorías siguen usando anclas.
 */
export type FilterChanges = Record<string, string | null | undefined>;

export interface UrlLocation {
  pathname: string;
  search: string;
  hash: string;
}

/** Devuelve el `search` resultante de aplicar los cambios sobre el actual. */
export const buildFilterSearch = (currentSearch: string, changes: FilterChanges): string => {
  const params = new URLSearchParams(currentSearch);
  for (const [key, value] of Object.entries(changes)) {
    if (value && value.trim()) params.set(key, value);
    else params.delete(key);
  }
  const next = params.toString();
  return next ? `?${next}` : '';
};

/** Escribe los filtros en la URL actual sin recargar ni tocar el hash. */
export const replaceFilterUrl = (
  changes: FilterChanges,
  location: UrlLocation = window.location,
): void => {
  const search = buildFilterSearch(location.search, changes);
  const next = `${location.pathname}${search}${location.hash}`;
  const current = `${location.pathname}${location.search}${location.hash}`;
  if (next === current) return;
  window.history.replaceState(window.history.state, '', next);
};

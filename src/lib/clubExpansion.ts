/** Estado de apertura de los clubs visibles en /clubs. */
export type ClubOpenMap = Record<string, boolean>;

export interface VisibleClub {
  id: string;
  /** Abierto por defecto cuando la búsqueda coincide, hasta que el visitante lo cambia. */
  autoOpen: boolean;
}

export const isClubOpen = (openClubs: ClubOpenMap, club: VisibleClub): boolean =>
  openClubs[club.id] ?? club.autoOpen;

export const allVisibleClubsOpen = (
  openClubs: ClubOpenMap,
  visibleClubs: VisibleClub[],
): boolean =>
  visibleClubs.length > 0 && visibleClubs.every((club) => isClubOpen(openClubs, club));

/**
 * Open all / Close all actúa solo sobre los clubs visibles (con búsqueda o
 * categoría activa). El estado manual gana sobre `autoOpen`, por eso Close all
 * también cierra los clubs que la búsqueda abrió automáticamente.
 */
export const toggleAllVisibleClubs = (
  openClubs: ClubOpenMap,
  visibleClubs: VisibleClub[],
): { nextOpen: boolean; openClubs: ClubOpenMap } => {
  const nextOpen = !allVisibleClubsOpen(openClubs, visibleClubs);
  const next = { ...openClubs };
  for (const club of visibleClubs) next[club.id] = nextOpen;
  return { nextOpen, openClubs: next };
};

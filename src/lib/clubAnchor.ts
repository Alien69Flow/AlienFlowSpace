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

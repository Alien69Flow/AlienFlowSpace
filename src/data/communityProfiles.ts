/**
 * Perfiles reales de la comunidad.
 *
 * Solo se añaden personas reales que hayan dado permiso explícito para
 * publicar aquí su nombre, cargo, foto y enlace. No se inventan perfiles ni
 * se usan fotos de stock. El bloque de la página solo aparece cuando esta
 * lista tiene entradas.
 */
export interface CommunityProfile {
  /** Nombre público de la persona. */
  name: string;
  /** Cargo, rol o contribución dentro de la comunidad. */
  role: string;
  /** URL de una foto real autorizada (local o remota). */
  photo: string;
  /** Enlace al perfil público de la persona. */
  url: string;
}

export const communityProfiles: CommunityProfile[] = [];

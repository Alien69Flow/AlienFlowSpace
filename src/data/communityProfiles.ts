/**
 * Perfiles reales de la comunidad.
 *
 * Solo se añaden personas reales que hayan dado permiso explícito para
 * publicar su nombre, cargo, foto y enlace. No se inventan perfiles ni se
 * usan fotos de stock. El bloque de la página solo aparece cuando esta
 * lista tiene entradas.
 *
 * El proceso paso a paso está en `docs/COMMUNITY-PROFILES.md`.
 * No guardes aquí correos, teléfonos ni el mensaje privado de permiso:
 * este archivo se incluye en el JavaScript público de la web.
 */
export interface CommunityProfilePermission {
  /** Solo `true`: una entrada sin permiso explícito no se publica. */
  granted: true;
  /** Fecha en que la persona dio el permiso, en formato ISO `YYYY-MM-DD`. */
  grantedAt: string;
  /** Código interno para localizar el permiso guardado fuera del repositorio. */
  reference: string;
}

export interface CommunityProfile {
  /** Nombre público que la persona autorizó. */
  name: string;
  /** Cargo, rol o contribución dentro de la comunidad. */
  role: string;
  /** Ruta local o URL de una foto real autorizada. */
  photo: string;
  /** Enlace al perfil público de la persona. */
  url: string;
  /** Constancia del permiso explícito para publicar estos cuatro datos. */
  permission: CommunityProfilePermission;
}

export const communityProfiles: CommunityProfile[] = [];

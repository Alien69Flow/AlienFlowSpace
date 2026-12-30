import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { communityProfiles, type CommunityProfile } from '@/data/communityProfiles';
import { useLanguage } from '@/i18n/LanguageContext';

const initials = (name: string): string =>
  name
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

interface CommunityProfilesProps {
  /** Lista que se pinta. Por defecto, los perfiles publicados en los datos. */
  profiles?: CommunityProfile[];
}

/**
 * Bloque de perfiles reales de la comunidad.
 *
 * Se alimenta de `src/data/communityProfiles.ts`. Mientras la lista esté
 * vacía no pinta nada: no hay perfiles inventados ni huecos de relleno.
 * Cuando hay entradas con permiso, pinta su tarjeta con nombre, cargo,
 * foto y enlace.
 */
const CommunityProfiles: React.FC<CommunityProfilesProps> = ({ profiles = communityProfiles }) => {
  const { t } = useLanguage();

  if (profiles.length === 0) return null;

  return (
    <div className="mb-8">
      <h3 className="text-xl font-bold text-alien-green mb-2 font-nasalization">
        {t('cw.profilesTitle')}
      </h3>
      <p className="text-gray-400 text-sm mb-4 max-w-3xl">{t('cw.profilesDesc')}</p>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
        {profiles.map((profile) => (
          <li key={`${profile.name}-${profile.url}`}>
            <a
              href={profile.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group border-r border-b border-af-border-hairline p-5 bg-af-surface/10 hover:bg-af-surface/30 transition-colors flex items-center gap-4"
            >
              <Avatar className="w-14 h-14 border border-af-border flex-shrink-0 rounded-none">
                <AvatarImage src={profile.photo} alt="" className="object-cover" />
                <AvatarFallback className="rounded-none bg-af-surface text-alien-gold font-nasalization">
                  {initials(profile.name) || '·'}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block text-alien-gold font-nasalization text-sm group-hover:text-alien-green transition-colors">
                  {profile.name}
                </span>
                <span className="block text-alien-green text-xs mt-0.5">{profile.role}</span>
                <span className="sr-only">{t('cw.profilesLink')}</span>
              </span>
              <ExternalLink
                className="w-4 h-4 flex-shrink-0 text-af-text-muted group-hover:text-alien-green transition-colors"
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CommunityProfiles;

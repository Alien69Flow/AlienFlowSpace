"""Aplica el índice y el plegado de clubs.

Se ejecuta igual en local (worktree) y en el workflow temporal: cada reemplazo
se comprueba con `assert`, así un cambio inesperado en el fichero falla en vez de
escribir algo distinto.
"""

from pathlib import Path

# --------------------------------------------------------------- Clubs.tsx
clubs = Path('src/pages/Clubs.tsx')
text = clubs.read_text(encoding='utf-8')


def swap(old, new, where):
    global text
    assert text.count(old) == 1, (where, text.count(old))
    text = text.replace(old, new)


swap(
    "import OwnEcosystemSection from '@/components/OwnEcosystemSection';",
    "import OwnEcosystemSection from '@/components/OwnEcosystemSection';\n"
    "import ClubIndex from '@/components/ClubIndex';\n"
    "import { clubAnchorId } from '@/lib/clubAnchor';",
    'imports',
)

swap(
    "  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);",
    "  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);\n"
    "  // Un club plegado ocupa una tarjeta en vez de cuatro secciones con sus\n"
    "  // plataformas, así la página se puede recorrer y el índice sirve de algo.\n"
    "  const [openClubs, setOpenClubs] = React.useState<Record<string, boolean>>({});\n"
    "  const toggleClub = React.useCallback((id: string) => {\n"
    "    setOpenClubs((current) => ({ ...current, [id]: !current[id] }));\n"
    "  }, []);\n"
    "  const openClub = React.useCallback((id: string) => {\n"
    "    setOpenClubs((current) => (current[id] ? current : { ...current, [id]: true }));\n"
    "  }, []);",
    'state',
)

swap(
    "  const sortedFeatured = [...featuredClubs].sort((a, b) => a.name.localeCompare(b.name));",
    "  const sortedFeatured = [...featuredClubs].sort((a, b) => a.name.localeCompare(b.name));\n"
    "\n"
    "  const indexItems = sortedFeatured.map((club) => ({\n"
    "    id: clubAnchorId(club.name),\n"
    "    label: club.name.replace(/^Δ\\s*/, ''),\n"
    "  }));\n"
    "\n"
    "  // Al llegar con #club (desde el índice o un enlace compartido), abre ese\n"
    "  // club y lo deja a la vista. Solo lee el hash: no repite scroll en cada render.\n"
    "  React.useEffect(() => {\n"
    "    const openFromHash = () => {\n"
    "      const id = window.location.hash.replace('#', '');\n"
    "      if (!id || !document.getElementById(id)) return;\n"
    "      openClub(id);\n"
    "      requestAnimationFrame(() => {\n"
    "        document.getElementById(id)?.scrollIntoView({ block: 'start' });\n"
    "      });\n"
    "    };\n"
    "    openFromHash();\n"
    "    window.addEventListener('hashchange', openFromHash);\n"
    "    return () => window.removeEventListener('hashchange', openFromHash);\n"
    "  }, [openClub]);",
    'index items',
)

swap(
    "          {/* Member perks: our dApps — first, before clubs and partners */}",
    "          <ClubIndex items={indexItems} onNavigate={openClub} />\n"
    "\n"
    "          {/* Member perks: our dApps — first, before clubs and partners */}",
    'index mount',
)

swap(
    "                {filteredFeatured.map((club, index) => <FeaturedClubCard key={index} club={club} />)}",
    "                {filteredFeatured.map((club) => {\n"
    "                  const id = clubAnchorId(club.name);\n"
    "                  return (\n"
    "                    <FeaturedClubCard\n"
    "                      key={id}\n"
    "                      club={club}\n"
    "                      id={id}\n"
    "                      open={Boolean(openClubs[id])}\n"
    "                      onToggle={() => toggleClub(id)}\n"
    "                    />\n"
    "                  );\n"
    "                })}",
    'featured map',
)

clubs.write_text(text, encoding='utf-8')

# ----------------------------------------------------- FeaturedClubCard.tsx
card = Path('src/components/FeaturedClubCard.tsx')
text = card.read_text(encoding='utf-8')

swap(
    "const FeaturedClubCard = ({ club }: { club: FeaturedClubProps }) => {",
    "const FeaturedClubCard = ({\n"
    "  club,\n"
    "  id,\n"
    "  open,\n"
    "  onToggle,\n"
    "}: {\n"
    "  club: FeaturedClubProps;\n"
    "  /** Ancla del club en la página (`#aiflow`). */\n"
    "  id: string;\n"
    "  /** Las plataformas se muestran solo cuando el club está abierto. */\n"
    "  open: boolean;\n"
    "  onToggle: () => void;\n"
    "}) => {",
    'signature',
)

swap(
    "      <div onMouseMove={spotlightMove}\n"
    "              className=\"af-spotlight border border-af-border bg-af-surface/20 hover:bg-af-surface/40 transition-colors p-6\">",
    "      <div id={id} onMouseMove={spotlightMove}\n"
    "              className=\"af-club-anchor af-spotlight border border-af-border bg-af-surface/20 hover:bg-af-surface/40 transition-colors p-6\">",
    'plain card',
)

swap(
    "    <div className=\"border border-af-border bg-af-surface/20 hover:bg-af-surface/30 transition-colors p-6 lg:p-8\">",
    "    <div id={id} className=\"af-club-anchor border border-af-border bg-af-surface/20 hover:bg-af-surface/30 transition-colors p-6 lg:p-8\">",
    'card root',
)

swap(
    "          <AlienButton variant=\"outline\" className=\"!text-xs whitespace-nowrap\" href={CLUB_JOIN_URL} onClick={joinClub}>Join Club</AlienButton>\n"
    "        </div>",
    "          <AlienButton variant=\"outline\" className=\"!text-xs whitespace-nowrap\" href={CLUB_JOIN_URL} onClick={joinClub}>Join Club</AlienButton>\n"
    "          <button\n"
    "            type=\"button\"\n"
    "            onClick={onToggle}\n"
    "            aria-expanded={open}\n"
    "            aria-controls={`${id}-platforms`}\n"
    "            className=\"af-pill af-pill-outline !text-xs whitespace-nowrap\"\n"
    "          >\n"
    "            {open ? 'Hide platforms' : 'Show platforms'}\n"
    "          </button>\n"
    "        </div>",
    'toggle button',
)

swap(
    "      {/* Sections */}\n"
    "      <div className=\"space-y-4\">",
    "      {/* Secciones. `hidden` las deja en el HTML (para buscadores) y solo las\n"
    "          saca del flujo cuando el club está plegado. */}\n"
    "      <div id={`${id}-platforms`} className=\"space-y-4\" hidden={!open}>",
    'sections',
)

card.write_text(text, encoding='utf-8')

# ------------------------------------------------ headerTicker.css (chrome)
css = Path('src/styles/headerTicker.css')
text = css.read_text(encoding='utf-8')
assert 'af-club-index' not in text

text += """
/* Índice de clubs: se queda pegado bajo la cabecera fija. El hueco es el mismo
   que reserva `<main>`: barra + regla + franja del ticker medida. */
.af-club-index {
  position: sticky;
  top: calc(3.5rem + 7px + var(--af-ticker-h, 2.5rem));
  z-index: 30;
}

@media (min-width: 1024px) {
  .af-club-index {
    top: calc(4rem + 7px + var(--af-ticker-h, 2.75rem));
  }
}

/* Al saltar a un club, deja visible el título por debajo de la cabecera y la
   barra del índice. */
.af-club-anchor {
  scroll-margin-top: calc(3.5rem + 7px + var(--af-ticker-h, 2.5rem) + 4.5rem);
}

@media (min-width: 1024px) {
  .af-club-anchor {
    scroll-margin-top: calc(4rem + 7px + var(--af-ticker-h, 2.75rem) + 4.5rem);
  }
}
"""

css.write_text(text, encoding='utf-8')

print('patched: Clubs.tsx, FeaturedClubCard.tsx, headerTicker.css')

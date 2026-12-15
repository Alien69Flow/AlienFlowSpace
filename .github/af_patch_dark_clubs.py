from pathlib import Path

def edit(path, pairs):
    p = Path(path)
    t = p.read_text(encoding='utf-8')
    for old, new in pairs:
        assert t.count(old) == 1, (path, t.count(old), old[:70])
        t = t.replace(old, new)
    p.write_text(t, encoding='utf-8')
    print('ok', path)

edit('src/components/PartnerLogo.tsx', [
    ("""  /** Tamaño y márgenes de la pastilla. */
  className?: string;
}""",
     """  /** Tamaño y márgenes de la pastilla. */
  className?: string;
  /** Logo claro sobre fondo transparente: usa pastilla oscura. */
  dark?: boolean;
}"""),
    ("const PartnerLogo: React.FC<PartnerLogoProps> = ({ name, logo, url, className = 'w-10 h-10' }) => {",
     "const PartnerLogo: React.FC<PartnerLogoProps> = ({ name, logo, url, className = 'w-10 h-10', dark = false }) => {"),
    ("      className={`${className} flex-shrink-0 flex items-center justify-center bg-white/90 p-1.5 overflow-hidden`}",
     "      className={`${className} flex-shrink-0 flex items-center justify-center p-1.5 overflow-hidden ${\n        dark ? 'bg-neutral-900 ring-1 ring-white/15' : 'bg-white/90'\n      }`}"),
])

edit('src/components/FeaturedClubCard.tsx', [
    ("""interface PlatformLink {
  name: string;
  url?: string;
  logo?: string;
  description?: string;
}""",
     """interface PlatformLink {
  name: string;
  url?: string;
  logo?: string;
  description?: string;
  dark?: boolean;
}"""),
    ("""                      url={platform.url}
                      className="w-11 h-11 mb-3"
                    />""",
     """                      url={platform.url}
                      className="w-11 h-11 mb-3"
                      dark={platform.dark}
                    />"""),
])

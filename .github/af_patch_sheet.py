from pathlib import Path

def edit(path, pairs):
    p = Path(path)
    t = p.read_text(encoding='utf-8')
    for old, new in pairs:
        assert t.count(old) == 1, (path, t.count(old), old[:70])
        t = t.replace(old, new)
    p.write_text(t, encoding='utf-8')
    print('ok', path)

edit('src/components/Header/MobileNav.tsx', [
    ("""          <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('menu.selectLanguage')}>""",
     """          <div className="af-sheet__lang grid grid-cols-2 gap-2" role="group" aria-label={t('menu.selectLanguage')}>"""),
    ("""                  aria-pressed={active}
                  className={`flex items-center gap-2.5 border p-2 transition-colors ${""",
     """                  aria-pressed={active}
                  aria-label={option.name}
                  title={option.name}
                  className={`flex items-center gap-2.5 border p-2 transition-colors ${"""),
    ("""                  <span className="text-[11px] text-alien-gold uppercase flex-1 text-left">{option.name}</span>""",
     """                  <span className="af-sheet__lang-name text-[11px] text-alien-gold uppercase flex-1 text-left">{option.name}</span>"""),
])

p = Path('src/index.css')
t = p.read_text(encoding='utf-8')
assert 'af-sheet__lang' not in t
t += """
/* Pantallas bajas (640-720 px de alto): el panel se aprieta para que el
   interruptor de sonido entre sin desplazar el cuerpo. El selector de idioma
   pasa a una fila de banderas; el nombre sigue en aria-label y title. */
@media (max-width: 1023px) and (max-height: 760px) {
  .af-sheet__head {
    padding: 0.35rem 1rem;
  }
  .af-sheet__foot {
    padding: 0.45rem 1rem;
  }
  .af-sheet__body {
    padding: 0.5rem 1rem 0.6rem;
  }
  .af-sheet__label {
    margin-top: 0.5rem;
  }
  .af-sheet-space {
    min-height: 2.6rem;
    padding: 0.3rem 0.25rem;
    gap: 0.7rem;
  }
  .af-sheet-space img {
    width: 2rem;
    height: 2rem;
  }
  .af-sheet-space__desc {
    -webkit-line-clamp: 1;
  }
  .af-sheet-link,
  .af-sheet-toggle-row {
    padding: 0.5rem 0.25rem;
  }
  .af-sheet__lang {
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 0.25rem;
  }
  .af-sheet__lang button {
    padding: 0.3rem;
    gap: 0;
    justify-content: center;
  }
  .af-sheet__lang-name,
  .af-sheet__lang svg {
    display: none;
  }
}
"""
p.write_text(t, encoding='utf-8')
print('ok src/index.css')

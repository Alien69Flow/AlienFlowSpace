from pathlib import Path

css = Path('src/index.css')
text = css.read_text(encoding='utf-8')
block = """
/* Pantallas muy bajas (568-660 px de alto): segunda pasada de compactado.
   Con la franja de precios la cabecera mide ~107 px; aun así el interruptor
   de sonido cabe sin desplazar el cuerpo, también a 360 px de ancho. */
@media (max-width: 1023px) and (max-height: 660px) {
  .af-sheet__head {
    padding: 0.1rem 1rem;
  }
  .af-sheet__foot {
    padding: 0.25rem 1rem;
  }
  .af-sheet__foot .af-menu-label {
    margin-bottom: 0.35rem;
  }
  .af-sheet__body {
    padding: 0.3rem 1rem 0.35rem;
  }
  .af-sheet__label {
    margin-top: 0.25rem;
  }
  .af-sheet-space {
    min-height: 2.25rem;
    padding: 0.2rem 0.25rem;
  }
  .af-sheet-space__name,
  .af-sheet-space__desc {
    line-height: 1.2;
  }
  .af-sheet-space__desc {
    margin-top: 0;
  }
  .af-sheet-link,
  .af-sheet-toggle-row {
    padding: 0.3rem 0.25rem;
  }
  .af-sheet__lang button {
    padding: 0.25rem;
  }
}
"""
assert 'and (max-height: 660px)' not in text, 'block already present'
assert text.rstrip().endswith('}'), 'unexpected end of index.css'
css.write_text(text.rstrip() + '\n' + block, encoding='utf-8')
print('sheet compact css appended')

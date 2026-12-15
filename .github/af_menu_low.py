from pathlib import Path

p = Path('src/index.css')
t = p.read_text(encoding='utf-8')
old = """/* Pantallas bajas (640-720 px de alto): el panel se aprieta para que el
   interruptor de sonido entre sin desplazar el cuerpo. El selector de idioma
   pasa a una fila de banderas; el nombre sigue en aria-label y title. */
@media (max-width: 1023px) and (max-height: 760px) {"""
new = """/* Pantallas de móvil de hasta 1020 px de alto: el panel se aprieta para que
   la etiqueta de preferencias y el interruptor de sonido entren juntos, sin
   desplazar el cuerpo. El selector de idioma pasa a una fila de banderas; el
   nombre sigue en aria-label y title. */
@media (max-width: 1023px) and (max-height: 1020px) {"""
assert t.count(old) == 1, 'compact media block not found once'
t = t.replace(old, new)
assert 'max-height: 760px' not in t
p.write_text(t, encoding='utf-8')
print('compact breakpoint raised to 1020px')

import re
from pathlib import Path
from urllib.parse import urlparse

p = Path('src/data/partners.ts')
t = p.read_text(encoding='utf-8')

old_iface = """export interface Platform {
  name: string;
  url?: string;
  description?: string;
  logo?: string;
  /** Logo claro sobre fondo transparente: en el muro va sobre pastilla oscura. */
  dark?: boolean;
}"""
new_iface = """export interface Platform {
  name: string;
  url?: string;
  /** Dominio del enlace, sin protocolo ni `www.`; se deriva de `url`. */
  domain?: string;
  /** Categoría temática. Queda vacía mientras las páginas sigan agrupando por listas. */
  category?: string;
  /** Etiquetas breves y verificables del servicio. */
  tags?: string[];
  /** Idioma principal del sitio, en código ISO 639-1 (`es`, `en`, ...). */
  language?: string;
  /** Modelo de acceso: gratis (`free`) o de pago (`paid`). */
  pricing?: 'free' | 'paid';
  /** Fecha de la última comprobación, en formato ISO `YYYY-MM-DD`. */
  checkedAt?: string;
  description?: string;
  logo?: string;
  /** Logo claro sobre fondo transparente: en el muro va sobre pastilla oscura. */
  dark?: boolean;
}"""
assert t.count(old_iface) == 1, 'interface block not found once'
t = t.replace(old_iface, new_iface)

out = []
count = 0
for line in t.splitlines():
    if line.startswith('  { name:'):
        m = re.search(r"url: '([^']+)'", line)
        assert m, f'entry without url: {line}'
        url = m.group(1)
        host = (urlparse(url).hostname or '').lower()
        assert host, f'no host for {url}'
        if host.startswith('www.'):
            host = host[4:]
        old = f"url: '{url}',"
        assert line.count(old) == 1, f'url field not found once: {line}'
        new_line = line.replace(old, f"url: '{url}', domain: '{host}',", 1)
        assert "domain: '" in new_line
        count += 1
        out.append(new_line)
    else:
        out.append(line)
assert count == 226, f'expected 226 entries, got {count}'
assert len(t.splitlines()) == len(out)
p.write_text('\n'.join(out) + '\n', encoding='utf-8')
print('entries with domain:', count)

from pathlib import Path

p = Path('src/data/partners.ts')
t = p.read_text(encoding='utf-8')
old = "  { name: 'LSC', url: 'https://www.ligo.org/', logo: '/lovable-uploads/Academy/LSC.png', description: 'LIGO Scientific Collaboration' },"
new = "  { name: 'LSC Canfranc', url: 'https://lsc-canfranc.es/', description: 'Canfranc Underground Laboratory' },"
assert t.count(old) == 1, 'expected exactly one LSC line'
updated = t.replace(old, new)
assert updated.count("https://www.ligo.org/") == 1, 'expected LIGO url once after change'
p.write_text(updated, encoding='utf-8')
print('LSC card updated')

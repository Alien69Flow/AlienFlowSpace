from pathlib import Path

partners = Path('src/data/partners.ts')
text = partners.read_text(encoding='utf-8')
old = "{ name: 'Midjourney', url: 'https://www.midjourney.com/', description: 'AI image generation', dark: true },"
new = "{ name: 'Midjourney', url: 'https://www.midjourney.com/', logo: '/midjourney-logo.svg', description: 'AI image generation', dark: true },"
assert text.count(old) == 1, text.count(old)
partners.write_text(text.replace(old, new), encoding='utf-8')

logo = Path('src/components/PartnerLogo.tsx')
text = logo.read_text(encoding='utf-8')
old = '<span aria-hidden="true" className="text-[11px] font-nasalization tracking-widest text-neutral-800">'
new = """<span aria-hidden="true" className={`text-[11px] font-nasalization tracking-widest ${dark ? 'text-white/90' : 'text-neutral-800'}`}>"""
assert text.count(old) == 1, text.count(old)
logo.write_text(text.replace(old, new), encoding='utf-8')

svg = '''<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="160 215 680 600" fill="none">
  <g stroke="#ffffff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">
    <path d="m 174,794 c 20,0 50,-42 85,-48 c 20,0 35,42 85,48 c 35,0 50,-42 85,-42 c 35,0 50,42 85,42 c 35,0 50,-42 85,-42 c 35,0 50,42 85,42 c 35,0 50,-42 85,-42 c 35,0 50,42 85,42"/>
    <path d="M 242.4,752.2 L 219.5,708.4 L 809.5,670.4 C 763.1,712.6 703.5,746.8 643.2,774.8"/>
    <path d="M 454.4,300.4 C 554.8,331.1 695.2,479.4 743,638.8 C 716.8,628.5 697.2,618 660.4,627.4 C 624.8,497.9 561.1,374.2 454.4,300.4 z"/>
    <path d="M 267.7,229.5 C 396.3,284.5 572.7,437.6 605.1,641.5 C 456.8,581.7 343.9,613.6 265.3,662.1 C 385.2,509.7 331.4,336.4 267.7,229.5 z"/>
  </g>
</svg>
'''
Path('public/midjourney-logo.svg').write_text(svg, encoding='utf-8')
print('patched')

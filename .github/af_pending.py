from pathlib import Path


def patch(path, pairs):
    p = Path(path)
    t = p.read_text(encoding='utf-8')
    for old, new in pairs:
        assert t.count(old) == 1, f'{path}: anchor not found once: {old[:60]!r}'
        t = t.replace(old, new)
    p.write_text(t, encoding='utf-8')


# 1. Analytics: add club and source to partner clicks.
patch('src/components/PartnerWall.tsx', [
    ("""                        trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
                          partner: partner.name,
                          host: hostLabel(href),
                          page,
                        })""",
     """                        trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
                          partner: partner.name,
                          host: hostLabel(href),
                          page,
                          club: category.label,
                          source: 'partner',
                        })"""),
])

patch('src/components/FeaturedClubCard.tsx', [
    ("""const joinClub = () => trackEvent('outbound_click', { partner: 'AlienFlow Community', host: 't.me', page: 'clubs' });""",
     """const joinClub = () => trackEvent('outbound_click', { partner: 'AlienFlow Community', host: 't.me', page: 'clubs', source: 'community' });"""),
    ("""                              { partner: platform.name, host: hostLabel(href), page: 'clubs' },""",
     """                              { partner: platform.name, host: hostLabel(href), page: 'clubs', club: club.name, source: 'partner' },"""),
])

patch('src/components/EcoProductCarousel.tsx', [
    ("""      trackEvent('affiliate_click', { partner: product.store ?? 'unknown', product: product.id });""",
     """      trackEvent('affiliate_click', { partner: product.store ?? 'unknown', product: product.id, club: 'Δ EcoFlow', source: 'merch' });"""),
    ("""                      trackEvent('affiliate_click', { partner: collection.id, collection: collection.id });""",
     """                      trackEvent('affiliate_click', { partner: collection.id, collection: collection.id, club: 'Δ EcoFlow', source: 'merch' });"""),
])

patch('src/components/OwnEcosystemSection.tsx', [
    ("""                      trackEvent('outbound_click', { partner: dapp.name, host: 'alienflow.space', page: variant })""",
     """                      trackEvent('outbound_click', { partner: dapp.name, host: 'alienflow.space', page: variant, source: 'ecosystem' })"""),
])

patch('src/pages/Clubs.tsx', [
    ("""        onClick={() => trackEvent('outbound_click', { partner: 'AlienFlow Community', host: 't.me', page: 'clubs' })}""",
     """        onClick={() => trackEvent('outbound_click', { partner: 'AlienFlow Community', host: 't.me', page: 'clubs', source: 'community' })}"""),
])

# 2. Remove exact duplicate cards; keep the most specific category.
p = Path('src/data/partners.ts')
t = p.read_text(encoding='utf-8')


def remove_nth(text, needle, n):
    pos = -1
    for _ in range(n):
        pos = text.find(needle, pos + 1)
        assert pos != -1, f'duplicate occurrence {n} not found: {needle[:60]!r}'
    return text[:pos] + text[pos + len(needle):]


duplicates = [
    ("  { name: 'GitHub', url: 'https://github.com/Alien69Flow', domain: 'github.com', description: 'Code hosting and collaboration' },\n", 1),
    ("  { name: 'Decentraland', url: 'https://decentraland.org/', domain: 'decentraland.org', description: 'Virtual world with land NFTs' },\n", 1),
    ("  { name: 'Aragon DAO', url: 'https://www.aragon.org/', domain: 'aragon.org', logo: '/lovable-uploads/AragonDAOLogo.svg', description: 'DAO governance platform' },\n", 2),
    ("  { name: 'Pi Network', url: 'https://minepi.com/Aitor69Alien', domain: 'minepi.com', logo: '/lovable-uploads/Clubs/PiNetwork.svg', description: 'Mobile crypto mining' },\n", 1),
    ("  { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/', domain: 'freecodecamp.org', description: 'Free web development curriculum' },\n", 1),
]
for line, occurrence in duplicates:
    t = remove_nth(t, line, occurrence)
p.write_text(t, encoding='utf-8')

# 3. Add report scripts.
p = Path('package.json')
t = p.read_text(encoding='utf-8')
old = '    "preview": "vite preview"\n'
new = '    "preview": "vite preview",\n    "analytics:report": "node scripts/analytics-report.mjs",\n    "check:links": "node scripts/check-links.mjs"\n'
assert t.count(old) == 1, 'package scripts anchor not found once'
p.write_text(t.replace(old, new), encoding='utf-8')

# 4. Monthly link check inside the existing CI workflow (no fourth workflow).
p = Path('.github/workflows/ci.yml')
t = p.read_text(encoding='utf-8')
old = """on:
  push:
    branches: [\"main\"]
  pull_request:
    branches: [\"main\"]
"""
new = """on:
  push:
    branches: [\"main\"]
  pull_request:
    branches: [\"main\"]
  schedule:
    - cron: '0 6 1 * *'
  workflow_dispatch:
"""
assert t.count(old) == 1, 'ci triggers not found once'
t = t.replace(old, new)
old = """  verify:
    name: Typecheck, lint and build
    runs-on: ubuntu-latest
"""
new = """  verify:
    name: Typecheck, lint and build
    if: github.event_name != 'schedule'
    runs-on: ubuntu-latest
"""
assert t.count(old) == 1, 'verify job not found once'
t = t.replace(old, new)
old = """  audit:
    name: Dependency audit
    runs-on: ubuntu-latest
"""
new = """  audit:
    name: Dependency audit
    if: github.event_name != 'schedule'
    runs-on: ubuntu-latest
"""
assert t.count(old) == 1, 'audit job not found once'
t = t.replace(old, new)
old = """      - name: Upload the audit report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: npm-audit
          path: audit.txt
          retention-days: 30
"""
new = """      - name: Upload the audit report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: npm-audit
          path: audit.txt
          retention-days: 30

  links:
    name: Partner link check
    if: github.event_name == 'schedule' || github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: \"22\"

      - name: Check every partner URL
        run: node scripts/check-links.mjs

      - name: Upload the link report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: link-check
          path: link-check-report.txt
          retention-days: 30
"""
assert t.count(old) == 1, 'audit tail not found once'
t = t.replace(old, new)
p.write_text(t, encoding='utf-8')

print('patched')

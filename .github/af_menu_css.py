from pathlib import Path

p = Path('src/index.css')
text = p.read_text(encoding='utf-8')

nav_comment = "/* Nav: a clean, borderless strip. No boxes — just spaced labels with subtle hover. */"
menu_comment_start = "/* ------------------------------------------------------------------\n   Menú: mismo corte de 1024 px"
i_nav = text.index(nav_comment)
i_menu = text.index(menu_comment_start)
header_part = text[:i_nav].rstrip() + "\n\n"
moved = text[i_nav:i_menu]
final = text[i_menu:]

# Drop the old top .af-nav block: its declarations merge into the single .af-nav below.
a = moved.index(nav_comment)
b = moved.index(".af-nav-cell {")
moved = moved[:a] + moved[b:]

# Drop the old top .af-sheet block: its declarations merge into the single .af-sheet below.
old_sheet = """/* Mobile sheet: opaque, full-height, scroll-locked. */
.af-sheet {
  background: var(--af-chrome);
  border-top: 1px solid var(--af-border-hairline);
}
"""
assert moved.count(old_sheet) == 1, 'old sheet block not found once'
moved = moved.replace(old_sheet, "")

# Split the unique menu pieces that sat above the old final block.
i_navcell = moved.index(".af-nav-cell {")
i_icon = moved.index("/* Borderless icon control")
i_panel = moved.index("/* Floating panel:")
i_label = moved.index(".af-menu-label {")
i_scrim = moved.index(".af-sheet-scrim {")
parts = {
    'navcell': moved[i_navcell:i_icon].strip(),
    'icon': moved[i_icon:i_panel].strip(),
    'panel': moved[i_panel:i_label].strip(),
    'label': moved[i_label:i_scrim].strip(),
    'sheet_rows': moved[i_scrim:].strip(),
}

# Split the existing final menu block.
comment_end = final.index('*/') + 2
rest = final[comment_end:].lstrip('\n')
i_burger = rest.index("/* Botón de menú móvil")
i_sheet_comment = rest.index("/* Panel móvil:")
nav_part = rest[:i_burger].strip()
burger_part = rest[i_burger:i_sheet_comment].strip()
sheet_part = rest[i_sheet_comment:]
i_head = sheet_part.index("/* Cabecera y pie fijos")
sheet_base = sheet_part[:i_head].strip()
sheet_rest = sheet_part[i_head:].strip()

old_nav = """.af-nav {
  display: none;
}"""
new_nav = """.af-nav {
  display: none;
  align-items: stretch;
  border: none;
  background: transparent;
}"""
assert nav_part.count(old_nav) == 1, 'nav base rule not found once'
nav_part = nav_part.replace(old_nav, new_nav)

# The old .af-sheet rule (top of file) was overridden by the final one, so the
# merged single rule keeps the final declarations (including its chrome-line border).
assert sheet_base.count("border-top: 1px solid var(--af-chrome-line);") == 1
assert "background: var(--af-chrome);" in sheet_base

new_comment = """/* ------------------------------------------------------------------
   Menú: navegación de escritorio, controles de icono, panel móvil y sus
   variantes compactas. Todas las reglas del menú viven aquí, al final
   del archivo: index.css se carga detrás de `@tailwind utilities`, así
   que estos `display` ganan a `hidden`/`lg:hidden` del markup. Cada
   clase del menú se define una sola vez.
   ------------------------------------------------------------------ */"""

sections = [
    new_comment,
    nav_part,
    parts['navcell'],
    parts['icon'],
    parts['panel'],
    parts['label'],
    burger_part,
    sheet_base,
    parts['sheet_rows'],
    sheet_rest,
]
new_text = header_part + "\n\n".join(sections) + "\n"
p.write_text(new_text, encoding='utf-8')
print('menu rules consolidated; lines:', len(new_text.splitlines()))

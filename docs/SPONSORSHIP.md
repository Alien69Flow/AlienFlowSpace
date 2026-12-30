# Inventario de espacios patrocinados y tarifas

Página pública: `/sponsors` (`src/pages/Sponsors.tsx`).
Fuente de verdad de los huecos: `src/data/sponsors.ts` (`sponsorSlots`).
Tarifas y tabla de inventario para la web: `src/data/sponsorInventory.ts` (`SPONSOR_PLANS`,
`buildSponsorInventory`).

## Resumen

- **24 huecos** en el código: **22 huecos de club** (`club:<ancla>`) y **2 huecos de página**
  (`clubs`, `conetworking`).
- No hay huecos de patrocinador en la home, Academy, AlienTrip, Contact, las fichas
  `/clubs/<slug>` ni otras rutas. No se añaden ubicaciones que no existan en `sponsorSlots`.
- Hoy `sponsors` está vacío: no hay patrocinadores inventados ni tarjetas de ejemplo.
- Cada hueco admite una tarjeta propia: nombre, una línea, CTA, enlace `https`, badge
  opcional y fechas `startsAt`/`endsAt`. Un mismo hueco puede rotar entre varios
  patrocinadores activos; se muestra una tarjeta por visita.
- Sin scripts de terceros, sin cookies y sin píxeles. La tarjeta vacía no pinta nada.

## Tarifas de lanzamiento

Precios en **EUR por mes, sin IVA**. Son tarifas de lanzamiento editables en
`SPONSOR_PLANS` (`src/data/sponsorInventory.ts`); la disponibilidad y la tarifa final se
confirman por correo antes de publicar.

| Tipo | Huecos | Tarifa | CTA |
| --- | ---: | ---: | --- |
| Hueco de club (`club:<ancla>`) | 22 | 49 €/mes | Pedir hueco de club |
| Página Clubs (`clubs`) | 1 | 149 €/mes | Pedir hueco en Clubs |
| Página CoNetWorKing (`conetworking`) | 1 | 99 €/mes | Pedir hueco en CoNetWorKing |

Cada patrocinador paga la tarifa mensual de su hueco. Si varios comparten hueco, la tarjeta
rota entre ellos. No se prometen visitas ni clics.

## Inventario completo (24 huecos)

| Slot | Dónde se pinta | Categoría | Tarifa |
| --- | --- | --- | ---: |
| `clubs` | Final de `/clubs`, después de la rejilla de clubs | Página | 149 €/mes |
| `conetworking` | Final de `/conetworking`, después del contenido | Página | 99 €/mes |
| `club:academy` | Tarjeta del club en `/clubs#academy`, entre cabecera y plataformas | Academy | 49 €/mes |
| `club:aiflow` | Tarjeta del club en `/clubs#aiflow`, entre cabecera y plataformas | AI | 49 €/mes |
| `club:adsflow` | Tarjeta del club en `/clubs#adsflow`, entre cabecera y plataformas | Ads | 49 €/mes |
| `club:artflow` | Tarjeta del club en `/clubs#artflow`, entre cabecera y plataformas | Music & Art NFTs | 49 €/mes |
| `club:cashflow` | Tarjeta del club en `/clubs#cashflow`, entre cabecera y plataformas | CashFlow | 49 €/mes |
| `club:ecoflow` | Tarjeta del club en `/clubs#ecoflow`, entre cabecera y plataformas | DAO | 49 €/mes |
| `club:gameflow` | Tarjeta del club en `/clubs#gameflow`, entre cabecera y plataformas | GameFi | 49 €/mes |
| `club:weedflow` | Tarjeta del club en `/clubs#weedflow`, entre cabecera y plataformas | Wellness | 49 €/mes |
| `club:xflow-nsfw` | Tarjeta del club en `/clubs#xflow-nsfw`, entre cabecera y plataformas | Adult | 49 €/mes |
| `club:bioflow` | Tarjeta del club en `/clubs#bioflow`, entre cabecera y plataformas | BioTech | 49 €/mes |
| `club:codeflow` | Tarjeta del club en `/clubs#codeflow`, entre cabecera y plataformas | Development | 49 €/mes |
| `club:dataflow` | Tarjeta del club en `/clubs#dataflow`, entre cabecera y plataformas | Data Science | 49 €/mes |
| `club:desciflow` | Tarjeta del club en `/clubs#desciflow`, entre cabecera y plataformas | Science | 49 €/mes |
| `club:energyflow` | Tarjeta del club en `/clubs#energyflow`, entre cabecera y plataformas | Energy | 49 €/mes |
| `club:socialflow` | Tarjeta del club en `/clubs#socialflow`, entre cabecera y plataformas | Social | 49 €/mes |
| `club:healthflow` | Tarjeta del club en `/clubs#healthflow`, entre cabecera y plataformas | Healthcare | 49 €/mes |
| `club:metaflow` | Tarjeta del club en `/clubs#metaflow`, entre cabecera y plataformas | Metaverse | 49 €/mes |
| `club:spaceflow` | Tarjeta del club en `/clubs#spaceflow`, entre cabecera y plataformas | Space | 49 €/mes |
| `club:quantumflow` | Tarjeta del club en `/clubs#quantumflow`, entre cabecera y plataformas | Quantum | 49 €/mes |
| `club:reflow` | Tarjeta del club en `/clubs#reflow`, entre cabecera y plataformas | Sustainability | 49 €/mes |
| `club:rwa-flow` | Tarjeta del club en `/clubs#rwa-flow`, entre cabecera y plataformas | RWA | 49 €/mes |
| `club:privacyflow` | Tarjeta del club en `/clubs#privacyflow`, entre cabecera y plataformas | Privacy | 49 €/mes |

## Qué incluye cada hueco

- Tarjeta con nombre, una línea, CTA, badge opcional y enlace `https`.
- El enlace abre en pestaña nueva con `rel="sponsored noopener noreferrer"`.
- Medición con Vercel Web Analytics: `ad_impression` cuando la tarjeta se ve al menos al
  50 % durante un segundo seguido, y `ad_click` en el CTA. Los eventos llevan `sponsor`,
  `slot`, `network: 'sponsor'` y `club`.
- Informe semanal con impresiones, clics y CTR por hueco (`scripts/analytics-report.mjs`,
  workflow `weekly-analytics.yml`).
- Sin garantía de tráfico ni de clics. La tarjeta no altera el contenido editorial.

## Cómo se publica un patrocinador

1. Confirmar por correo (`contact@alienflow.space`) el hueco, las fechas y la tarifa.
2. Añadir una entrada a `sponsors` en `src/data/sponsors.ts` con `id`, `slot`, `name`,
   `body`, `href` (`https`), `cta`, `badge` opcional, `startsAt` y `endsAt`.
3. El catálogo valida la entrada con `validateSponsor`; una entrada inválida no se pinta.
4. El workflow semanal mide la tarjeta y el informe de analítica separa clics de afiliado,
   outbound y patrocinador.

## Cómo cambiar las tarifas

Editar `SPONSOR_PLANS` en `src/data/sponsorInventory.ts` y actualizar la tabla de este
documento. La página `/sponsors` lee las tarifas y el inventario directamente de ese módulo.

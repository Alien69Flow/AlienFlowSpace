# Monetización: qué hay montado y cómo se enciende

Tres fuentes, en orden de rapidez. Ninguna tapa contenido, ninguna se cobra antes de
ver el contenido y ninguna carga un script de terceros sin consentimiento.

## 1. Patrocinador propio (lista hoy, sin aprobaciones)

`src/data/sponsors.ts` + `src/components/AdBanner.tsx`.

Una tarjeta de la casa: título, una línea, botón. **Cero cookies, cero peticiones a
terceros, cero scripts.** No depende de AdSense ni de ninguna política de anuncios, así
que se puede vender por meses y facturar aunque no haya cuenta publicitaria.

Para publicar uno, una entrada:

```ts
{
  id: 'mi-patrocinador',
  slot: 'club:aiflow',        // 'club:<id>' | 'clubs' | 'conetworking'
  name: 'Nombre',
  body: 'Una línea de qué ofrece, sin promesas de rentabilidad.',
  href: 'https://…',          // solo https
  cta: 'Ver más',
  badge: 'Patrocinado',       // opcional
  startsAt: '2026-12-01',     // opcional: primer día (YYYY-MM-DD o ISO)
  endsAt: '2027-01-31',       // opcional: último día (YYYY-MM-DD o ISO)
}
```

El catálogo valida cada entrada antes de pintarla: `id` único, `slot` existente
(`clubs`, `conetworking` o `club:<ancla-de-club>`, por ejemplo `club:aiflow`),
textos no vacíos y `href` con `https://`. Una entrada con error se ignora en vez de
romper la página. Si `startsAt` o `endsAt` están puestos, la tarjeta solo sale dentro
de esas fechas; si un hueco tiene varios patrocinadores activos, se muestra uno por
visita (rotación).

Dónde aparece:

- `slot: 'club:<id>'` (p. ej. `club:aiflow`, `club:rwa-flow`, `club:privacyflow`): dentro de
  la tarjeta de ese club (`FeaturedClubCard`), debajo de la cabecera y encima de las
  secciones. El `<id>` es el ancla del club en `/clubs#<id>`.
- `slot: 'clubs'` y `slot: 'conetworking'`: los monta `src/components/Layout.tsx` al final
  de esas páginas, entre el contenido y el pie.

Un espacio por página o club, siempre después del contenido: en Academy, AlienTrip o la
home no existe. Vacío = no se pinta nada. La página `/contact` tiene un bloque «Sponsor a
Club» que enlaza al inventario y las tarifas públicas de `/sponsors`; el correo
`contact@alienflow.space` sirve para confirmar disponibilidad. Los 24 huecos y las
tarifas de lanzamiento están en `docs/SPONSORSHIP.md` y `src/data/sponsorInventory.ts`;
no hay patrocinadores inventados (`sponsors` sigue vacío). Las tarifas son una decisión
comercial editable; el sitio no publica cifras de tráfico que no pueda medir.

La impresión de la tarjeta propia se mide cuando la tarjeta se ve al menos al 50 %
durante un segundo seguido (IntersectionObserver), no al montar el componente. El
evento `ad_impression` lleva `network`, `sponsor`, `slot` y `club`; `ad_click`
lleva los mismos campos. Así se puede calcular el CTR por patrocinador, por hueco y
por club.

## 2. AdSense (solo con consentimiento, y solo si lo configuras)

Dos variables en Vercel → Environment Variables:

- `VITE_ADSENSE_CLIENT` (`ca-pub-…`)
- `VITE_ADSENSE_SLOT` (el id del bloque de anuncios)

Reglas del componente, en este orden:

1. Sin esas variables, **no se carga ningún script**: la página queda igual que hoy.
2. Con ellas pero **sin consentimiento**, tampoco: el `<ins>` y `adsbygoogle.js` solo
   existen tras pulsar «Accept» en el banner.
3. Si el visitante rechaza, no hay anuncios y no hay cookies. El banner ya no escribe
   `localStorage` por su cuenta: todo pasa por `src/lib/consent.ts`.

AdSense exige CMP certificada para tráfico de la UE; esta implementación respeta el
consentimiento en el código, pero para cumplir el requisito del programa hay que
declarar la CMP en la cuenta de AdSense. Sin ese paso, AdSense puede limitar el
serving en la UE aunque el sitio se comporte bien.

## 3. Merch (`src/data/merch.ts`)

El catálogo es un array tipado; el carrusel de `Clubs` y de la tarjeta destacada se
alimenta de él. Para añadir o mejorar producto:

```ts
{
  id: 'nueva-prenda',
  name: 'Nombre',
  description: 'Una línea.',
  detail: 'Material o edición',           // opcional
  image: '/lovable-uploads/xxx-thumb.webp',
  price: { amount: 29, currency: 'EUR' }, // sin esto no hay CTA de compra
  url: 'https://tienda/…',                // sin esto no hay CTA de compra
  badge: 'new' | 'limited' | 'bestseller',// opcional
}
```

- **Con precio y enlace**: se muestra precio y «Ver en la tienda» (evento `merch_click`).
- **Sin precio o sin enlace**: dice «Precio próximamente» y **no** muestra un botón
  muerto. Rellenar esos dos campos en los siete productos actuales es lo único que
  falta para que el merch sea comprable desde el sitio.
- Las imágenes deben ser WebP de 200 px (las originales de 1000 px sumaban 9,4 MiB).

## Panel de clics e impresiones

`scripts/analytics-report.mjs` lee `affiliate_click`, `outbound_click`, `ad_impression`,
`ad_click` y los eventos de newsletter (`newsletter_submit`, `newsletter_success`,
`newsletter_fallback`, `newsletter_error`) de Vercel Web Analytics. Agrupa los clics por
club y socio, las impresiones y clics de la tarjeta de patrocinio por patrocinador,
hueco y red, suma los clics de patrocinio por club (`Sponsor clicks by club`) con su
CTR y resume los envíos y altas de newsletter. Necesita `VERCEL_TOKEN` y
`VERCEL_PROJECT_ID` (y `VERCEL_TEAM_ID` si aplica):

```bash
npm run analytics:report
npm run analytics:report -- --event ad_impression --network sponsor
npm run analytics:report -- --event affiliate_click --source partner
npm run analytics:report -- --sponsor mi-patrocinador --slot club:aiflow
npm run analytics:report -- --club RWAFlow --since 2026-11-01 --until 2026-11-30
npm run analytics:report:html
```

`npm run analytics:report:html` crea `analytics-report.html` (ignorado por Git) con una
página legible: totales, clics por club y tabla de socios dentro de cada club, más la
tarjeta de patrocinio con su CTR. La página no carga scripts, fuentes ni servicios
externos; se abre directamente en el navegador. Para cambiar el destino:
`npm run analytics:report -- --html otra-ruta.html`. Sin `VERCEL_TOKEN` y
`VERCEL_PROJECT_ID` el script no puede consultar Vercel; no hay datos de ejemplo
inventados.

### Resumen semanal y envío

`npm run analytics:report -- --weekly --send auto` consulta los últimos 7 días (o el
rango de `--since`/`--until`), construye el resumen de clics, afiliados, patrocinador y
newsletter, imprime el texto y lo envía. `--send` acepta `auto`, `telegram`, `email` o
`none`. En `auto` se usa Telegram si están `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`; si
no, correo con Brevo si está `BREVO_API_KEY`.

El workflow `.github/workflows/weekly-analytics.yml` se ejecuta cada lunes a las 07:00
UTC y también a mano con `workflow_dispatch` (elige `auto`, `telegram` o `email`).
Guarda el HTML de la semana como artefacto `weekly-analytics-report` durante 30 días.
Los secretos van en GitHub → Settings → Secrets and variables → Actions:

- Obligatorios para leer las métricas: `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`
  (`VERCEL_TEAM_ID` si aplica).
- Telegram: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
- Correo con Brevo: `BREVO_API_KEY`, `WEEKLY_REPORT_EMAIL_TO` y `BREVO_FROM_EMAIL`
  (`BREVO_FROM_NAME` opcional; el remitente debe estar verificado en Brevo).

Sin canal configurado el script falla con un mensaje claro y no inventa un envío. El
resumen de newsletter cuenta los eventos de Vercel Web Analytics del periodo; no usa
la lista de contactos de Brevo ni datos de ejemplo.

Las etiquetas de club se unifican en un solo nombre (`AI FLOW`, `AIFlow` y `Δ AIFlow`
cuentan como `AIFlow`; `GameFi` cuenta como `GameFlow`). Así el informe agrupa el mismo
club aunque el clic venga de Academy, Clubs o CoNetWorKing. El filtro `--club` también
acepta cualquiera de esos alias.

Así se ve qué socios reciben clics, cuáles son de afiliado, cuántas veces se vio cada
tarjeta de patrocinio y qué clubes conviene destacar o cobrar. Los eventos de patrocinio
solo aparecen cuando hay una entrada real en `src/data/sponsors.ts` y el sitio está
desplegado en Vercel con Web Analytics activo.

## Comprobador de enlaces

`npm run check:links` abre todas las URL de `src/data/partners.ts` y del resto de
`src/data/*.ts`, y escribe `link-check-report.txt` y `link-check-failures.md`. El workflow
mensual `link-check.yml` (día 1 a las 06:00 UTC, o a mano con `workflow_dispatch`) lo
ejecuta sin límite. Además, `.github/workflows/partner-links-pr.yml` ejecuta la misma
comprobación en las PRs que tocan `src/data/partners.ts`, para detectar un enlace caído antes
de fusionar. Los 401/403/405/406/429/999 cuentan como bloqueados (no muertos); los
timeouts, las respuestas con exceso de cabeceras de páginas antibot y los demás errores de
red también se marcan como bloqueados. Cada URL no válida se reintenta una vez. Solo los
404/410/5xx cuentan como fallo de enlace; las páginas con título de suplantación o
phishing cuentan como fallo aparte.

Si hay fallos, el workflow falla y abre o actualiza la incidencia `Broken partner links`
con la lista y el enlace a la ejecución; cuando todo vuelve a pasar, la cierra. El informe
completo queda además como artefacto `link-check` durante 30 días.

## Qué falta, y es tuyo

1. `sponsors.ts`: los patrocinadores reales. Por cada uno hace falta: `slot`
   (`club:<ancla>` o `clubs`/`conetworking`), `name`, `body` (una línea), `href`
   (`https://`), `cta`; opcionalmente `badge`, `startsAt` y `endsAt`.
2. `merch.ts`: precio y URL de tienda de cada producto.
3. `VITE_ADSENSE_CLIENT` + `VITE_ADSENSE_SLOT`, y la CMP declarada en AdSense.
4. Brevo (newsletter): `BREVO_API_KEY` + `BREVO_LIST_ID` — ver `docs/NEWSLETTER.md`.

## Lo que este diseño evita a propósito

- Pop-ups, interstitials, anuncios que se mueven solos o que tapan el contenido.
- Anuncios en `/academy` y `/alien-trip`: son páginas de lectura, ahí se pierde más
  confianza de la que se gana.
- Cajas «Ad Space» vacías: si no hay nada que mostrar, no hay hueco.
- Cargar el script publicitario antes del consentimiento (multa potencial en la UE y
  motivo habitual de suspensión de AdSense).

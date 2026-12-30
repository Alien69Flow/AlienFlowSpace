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
  href: 'https://…',
  cta: 'Ver más',
  badge: 'Patrocinado',       // opcional
}
```

Dónde aparece:

- `slot: 'club:<id>'` (p. ej. `club:aiflow`, `club:rwaflow`, `club:privacyflow`): dentro de
  la tarjeta de ese club (`FeaturedClubCard`), debajo de la cabecera y encima de las
  secciones. Un patrocinador por club.
- `slot: 'clubs'` y `slot: 'conetworking'`: los monta `src/components/Layout.tsx` al final
  de esas páginas, entre el contenido y el pie.

Un espacio por página o club, siempre después del contenido: en Academy, AlienTrip o la
home no existe. Vacío = no se pinta nada. La página `/contact` tiene un bloque «Sponsor a
Club» con el correo `contact@alienflow.space` para pedir disponibilidad; no se publican
precios ni patrocinadores inventados.

Precio orientativo para venderlo: el sitio no publica cifras de tráfico verificables
todavía, así que se vende por paquete mensual con un mínimo medido con Vercel Analytics
(`ad_impression`, `ad_click`) tras la primera semana.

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

## Panel de clics por socio y club

`scripts/analytics-report.mjs` lee `affiliate_click` y `outbound_click` de Vercel Web
Analytics y agrupa los resultados por club y socio. Necesita `VERCEL_TOKEN` y
`VERCEL_PROJECT_ID` (y `VERCEL_TEAM_ID` si aplica):

```bash
npm run analytics:report
npm run analytics:report -- --event affiliate_click --source partner
npm run analytics:report -- --club RWAFLOW --since 2026-11-01 --until 2026-11-30
npm run analytics:report -- --html analytics-report.html
```

Así se ve qué socios reciben clics, cuáles son de afiliado y qué clubes conviene destacar
o cobrar.

## Comprobador de enlaces

`npm run check:links` abre todas las URL de `src/data/partners.ts` y del resto de
`src/data/*.ts`, y escribe `link-check-report.txt` y `link-check-failures.md`. El workflow
mensual `link-check.yml` (día 1 a las 06:00 UTC, o a mano con `workflow_dispatch`) lo
ejecuta sin límite. Los 401/403/405/406/429/999 cuentan como bloqueados (no muertos); los
404/410/5xx, los errores de red y las páginas con título de suplantación o phishing
cuentan como fallo.

Si hay fallos, el workflow falla y abre o actualiza la incidencia `Broken partner links`
con la lista y el enlace a la ejecución; cuando todo vuelve a pasar, la cierra. El informe
completo queda además como artefacto `link-check` durante 30 días.

## Qué falta, y es tuyo

1. `sponsors.ts`: los patrocinadores reales (nombre, línea, enlace).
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

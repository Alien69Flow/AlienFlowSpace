# Perfiles reales de la comunidad

El bloque Community de CoNetWorKing se alimenta de `src/data/communityProfiles.ts`.
Mientras la lista esté vacía, el bloque no se muestra. No se añaden personas de
ejemplo, cargos inventados ni fotos de stock.

## Qué se publica

Solo estos cuatro datos públicos:

- `name`: nombre público que la persona autorizó.
- `role`: cargo, rol o contribución real y breve.
- `photo`: foto real autorizada, en ruta local o URL estable.
- `url`: enlace a su perfil público.

Y la constancia del permiso:

- `permission.granted`: siempre `true`.
- `permission.grantedAt`: fecha del permiso en formato `YYYY-MM-DD`.
- `permission.reference`: código interno del permiso (por ejemplo `CONSENT-001`).

No guardes en el repositorio el correo, el teléfono ni el mensaje privado de
permiso. Ese archivo se incluye en el JavaScript público de la web. Guarda la
prueba del permiso en un almacén privado (carpeta de correo o unidad privada)
con el mismo código de referencia.

## Proceso para añadir una persona

1. **Pedir permiso explícito.** Escribe a la persona y pide autorización para
   publicar su nombre, cargo, foto y enlace en la página de CoNetWorKing.
   Indica exactamente qué datos se publicarán.
2. **Esperar la respuesta afirmativa.** Guarda el mensaje o correo como prueba
   en el almacén privado. No uses una respuesta ambigua o un dato encontrado en
   otra web.
3. **Confirmar los datos.** Pide a la persona el nombre, el cargo, la foto y el
   enlace que quiere publicar. Copia el texto tal como lo autorice.
4. **Preparar la foto.** Usa solo la imagen que la persona autorizó. Guárdala en
   `public/community/` con un nombre estable (por ejemplo
   `nombre-apellido.webp`) o usa una URL estable suya. No hay carpeta creada
   hasta que exista la primera foto.
5. **Añadir la entrada** a `communityProfiles` en
   `src/data/communityProfiles.ts`. Usa esta plantilla y sustituye los
   marcadores por datos reales:

   ```ts
   {
     name: 'Nombre autorizado',
     role: 'Cargo autorizado',
     photo: '/community/nombre-apellido.webp',
     url: 'https://ejemplo.com/perfil',
     permission: {
       granted: true,
       grantedAt: 'AAAA-MM-DD',
       reference: 'CONSENT-001',
     },
   }
   ```

   La plantilla es solo una guía: no dejes marcadores ni entradas de ejemplo.
6. **Revisar.** Comprueba que los cuatro datos coinciden con lo autorizado y
   que el código de `reference` existe en el almacén privado. Ejecuta
   `npm run typecheck`, `npm test` y `npm run build`.
7. **Publicar.** La entrada aparece en el bloque Community con su enlace
   externo. El bloque aparece en cuanto hay al menos una entrada y no muestra
   huecos ni perfiles incompletos.

## Cambios y bajas

- Si la persona cambia su cargo, foto o enlace, actualiza solo los campos
  nuevos y mantén la misma referencia de permiso.
- Si retira su permiso, borra su entrada de `communityProfiles` y su foto de
  `public/community/` si es local. No esperes a una revisión periódica.
- Revisa los permisos una vez al año y siempre que una persona lo pida.

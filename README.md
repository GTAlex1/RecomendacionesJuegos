# RecomendacionesJuegos
Catálogo estático en español. Edita `games.json` y ejecuta `node build.mjs`. Versiona los HTML resultantes, CSS, JS y portadas. Para previsualizar, `python3 -m http.server 8080`. La raíz es el sitio de GitHub Pages; usa **Settings → Pages → Deploy from a branch → main / (root)**. No requiere dependencias ni un servidor de aplicación.

- Cada juego tiene enlace directo en `juegos/<slug>/`; el catálogo y las fichas funcionan como páginas estáticas.
- Los precios en euros son una referencia del 19 de diciembre de 2026 (España), no un precio en directo. Los enlaces de tienda son la fuente actual.
- `party` describe capacidad recomendada en el mismo modo/sala, no número de dueños del juego. Acepta [mínimo,máximo] o varios intervalos (por ejemplo, [[5,5],[10,10]] para tamaños distintos sin resultados falsos entre ellos). `shared` significa servidor compartido, distinto de cooperativo.
- Guardados solo en este navegador; no se usan cuentas. YouTube se carga al pulsar Reproducir y tiene enlace externo de respaldo.
- Las portadas comerciales corresponden a sus editores. No contiene archivos de juegos ni vídeos redistribuidos.

## Actualización diaria
- `today.json` contiene la fecha local (AAAA-MM-DD) y los tres slugs únicos de la tanda, en orden de presentación. Añade las fichas a `games.json`; no elimines las anteriores. Si no hay hilo de Discord, omite `discord`.
- Precios: `priceChecked` es la fecha local de la comprobación real; usa `price` en EUR para España. `regular` solo se informa si hay descuento y `offer` solo si existe fin conocido (preferir fecha y hora con zona). Cambia al precio nuevo o a `null` si no puede verificarse; nunca actualices la fecha sin comprobar.
- `alternatives` es opcional: {store,url,price,checked,end?,verifiedTotal,note}. Si el importe final no está verificado, se marca «anunciado», no se presenta como total. No uses cuentas, precios de otra región, otra edición, VPN, suscripción o tarifas sin indicar.
- Ejecuta `node build.mjs`, comprueba los resultados, y publica un único commit para la tanda y las actualizaciones de precio. La interfaz oculta descuentos vencidos y precios con más de dos días de antigüedad.

## Archivo y comparación de precios
- `node build.mjs` conserva `today.json` en `days.json` y genera `archivo/` y `archivo/AAAA-MM-DD/`. Incluye `days.json` y los HTML de archivo en el mismo commit diario. Si corriges un juego de hoy, el build sustituye esa fecha, no la duplica. No inventes tandas históricas si no se conocen sus tres fichas.
- `historical` es opcional: `{low,url,store,region,checked}`. Verifica mismo juego/edición, misma tienda y ámbito antes de actualizar la fecha. Usa `ES` para evidencia de España y `EUR` solo para una referencia en euros, rotulada como tal. No compares claves anunciadas con mínimos de Steam ni presentes precios sin confirmar como finales.
- Ejecuta `node --test` para comprobar los filtros, el alcance de las comparaciones de precios y el archivo.

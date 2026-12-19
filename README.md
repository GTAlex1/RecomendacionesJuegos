# RecomendacionesJuegos
Catálogo estático en español. Edita `games.json` y ejecuta `node build.mjs`. Versiona los HTML resultantes, CSS, JS y portadas. Para previsualizar, `python3 -m http.server 8080`. La raíz es el sitio de GitHub Pages; usa **Settings → Pages → Deploy from a branch → main / (root)**. No requiere dependencias ni un servidor de aplicación.

- Cada juego tiene enlace directo en `juegos/<slug>/`; el catálogo y las fichas funcionan como páginas estáticas.
- Los precios en euros son una referencia del 19 de diciembre de 2026 (España), no un precio en directo. Los enlaces de tienda son la fuente actual.
- `party` describe capacidad recomendada en el mismo modo/sala, no número de dueños del juego. `shared` significa servidor compartido, distinto de cooperativo.
- Guardados solo en este navegador; no se usan cuentas. YouTube se carga al pulsar Reproducir y tiene enlace externo de respaldo.
- Las portadas comerciales corresponden a sus editores. No contiene archivos de juegos ni vídeos redistribuidos.

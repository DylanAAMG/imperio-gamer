# Imperio Gamer

Web de Imperio Gamer: https://imperiogamer.com.ar

- Portada con las secciones: `index.html`.
- Coaching de League of Legends: `coaching/index.html`.

Sitio estático (un solo `index.html` + carpeta `img/`). Se publica en Vercel sin build.

- Precios: buscar `data-ars="` en `coaching/index.html`.
- Cotizaciones USD/EUR: `const RATES` al final de `coaching/index.html`.

## Torneos

Página de inscripción en `/torneos`, con panel de organización en `/torneos/admin`.

- Fechas, cupos, reglas y cierre de inscripción: `torneos/datos.js`.
- API: carpeta `api/`, funciones de Vercel. Crea sus tablas sola la primera vez.
- Variables de entorno en Vercel: `DATABASE_URL` (base Neon Postgres) y `ADMIN_PASSWORD`.
- Probar en local: `npm install && npm run dev` y abrir `http://localhost:3000/torneos`. Usa una base temporal y la contraseña `prueba`.

## Liga FIFA 26

Página en `/ligas` con tabla de posiciones y fixture; resultados en `/ligas/admin` (misma contraseña del panel).

- Jugadores, fecha de inicio y reglas de puntos: `ligas/liga.js`. Para cambiar un nombre, editar solo `nombre` (el `id` mantiene el fixture y los resultados).
- El fixture (todos contra todos, 9 fechas) se arma solo a partir del orden de los jugadores.

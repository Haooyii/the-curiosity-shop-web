# The Curiosity Shop (web)

Web de builds del juego Deadlock: héroes, objetos y builds (qué objetos comprar en cada fase de la partida).
Proyecto de DWEC de 2º DAW, **opción B**: consume la API propia del proyecto de DWES (`curiosity-shop-api`).

JavaScript sin frameworks, con **Vite** y **Sass**. Proyecto de fans sin relación oficial con Valve.

## Instalación y puesta en marcha

Hace falta **Node.js 20 o más** y **Java 25 o más** (para la API).

1. **Arrancar la API** (en otra terminal, desde la carpeta de la API):
   ```
   ./mvnw spring-boot:run
   ```
   Queda en http://localhost:8080/api/v1, con los datos de ejemplo cargados.
2. **Instalar las dependencias de la web** (solo la primera vez):
   ```
   npm install
   ```
3. **Arrancar la web en modo desarrollo:**
   ```
   npm run dev
   ```
   Abrir http://localhost:5173.

Otros comandos: `npm run build` genera la versión final en `dist/`, y `npm run preview` la sirve para probarla.

La dirección de la API está en `.env` (`VITE_API_URL`). La API solo acepta llamadas desde `http://localhost:5173`, por su `CorsConfig`: si Vite arranca en otro puerto, el navegador las bloquea.

## Librerías (NPM)

| Librería | Para qué se usa |
|---|---|
| **Bootstrap** | Sass (rejilla, formularios, botones, tablas), menú plegable en móvil (`Collapse`) y ventana del selector de objetos (`Modal`) |
| **SweetAlert2** | Confirmar antes de borrar, errores de la API y avisos de "guardado" |
| **Chart.js** | Gráfico de builds por tipo (detalle de héroe) y de objetos por categoría (detalle de build) |
| **@fontsource-variable/archivo** | La fuente Archivo dentro del proyecto, sin depender de internet |
| Vite, Sass | Servidor de desarrollo, empaquetado y estilos (dependencias de desarrollo) |

## Estructura

```
index.html, heroes.html, heroe.html, objetos.html, objeto.html,
builds.html, build.html, editor.html, admin.html   ← una página por HTML
public/img/          imágenes (héroes, objetos, logo); la API guarda solo la ruta
src/
  layout.js          lo común a todas las páginas: estilos, menú, pie y avisos
  services/          capa de servicios: las llamadas a la API
    api.js           request(): fetch, JSON, errores (ApiError con el código HTTP)
    heroService.js, buildService.js, itemService.js
  components/        trozos de HTML que se repiten (fila de build, tarjetas, estados, gráficos…)
  pages/             la lógica de cada página (pide los datos y pinta)
  utils/             funciones sin estado: escapar HTML, textos de los enum, fechas, alertas, reglas
  styles/            Sass: variables (colores del diseño), base, layout, componentes y una hoja por página
```

**Recorrido de una petición**, por ejemplo al abrir `heroe.html?id=7`:
`pages/heroDetail.js` lee el id de la dirección y llama a `getHero`, `getHeroBuilds` y `getHeroStats` (en `services/heroService.js`) a la vez, con `Promise.all`. Cada una pasa por `request()` (en `services/api.js`), que hace el `fetch` y devuelve el JSON o lanza un `ApiError`. Con los datos, la página pinta la cabecera, el gráfico (`components/buildTypeChart.js`) y las filas de build (`components/buildRow.js`). Si la API devuelve 404, enseña "No encontrado". Si no responde, enseña un aviso con *Reintentar*.

## Páginas y peticiones

| Página | Qué hace | Endpoints |
|---|---|---|
| Inicio (`index.html`) | Presentación y builds recientes | 7 |
| Héroes (`heroes.html`) | Lista, filtro por rol (en la API) y búsqueda por nombre | 1 |
| Detalle de héroe (`heroe.html?id=`) | Datos, gráfico de builds por tipo, objetos más usados y sus builds | 2, 6, 11 |
| Objetos (`objetos.html`) | Por categoría (en la API) y precio, con buscador | 14 |
| Detalle de objeto (`objeto.html?id=`) | Precio, precio con mejora, de qué sale, a qué se mejora y builds que lo usan | 15, 7 |
| Builds (`builds.html`) | Filtros por tipo y héroe (en la API), búsqueda y orden | 7, 1 |
| Detalle de build (`build.html?id=`) | Secciones, gráfico por categoría, publicar o pasar a borrador, borrar | 8, 12, 10 |
| Crear / editar build (`editor.html`, `editor.html?id=`) | Formulario con secciones y selector de objetos | 1, 14, 8, 9, 13 |
| Gestión (`admin.html`) | Alta, edición y borrado de héroes y objetos | 1, 3, 4, 5, 14, 16, 17, 18 |

**Recuento** (endpoints distintos que usa la web):

| Tipo | Mínimo | Usadas |
|---|:---:|---|
| Sin body (`GET`, `DELETE`) | 10 | **11**: 1, 2, 5, 6, 7, 8, 10, 11, 14, 15, 18 |
| Con body (`POST`, `PUT`, `PATCH`) | 7 | **7**: 3, 4, 9, 12, 13, 16, 17 |

## Decisiones

- **Errores por código y operación.** El cuerpo de error de Spring puede no traer `message`, así que el texto lo decide la web según el código y lo que se estaba haciendo. Por ejemplo, un 409 al borrar un héroe dice que tiene builds. Si la API sí manda su mensaje de 400, se enseña.
- **Validación doble.** Los formularios comprueban las mismas reglas que la API antes de enviar (`utils/buildRules.js` y las funciones `validate` de Gestión). El error sale junto al campo y no se pierde lo escrito.
- **Todo texto de la API se escapa** (`escapeHtml`) antes de meterlo en el HTML, para evitar XSS.
- **Filtros:** los que tiene la API (rol, tipo, héroe, categoría) se piden a la API. El texto, el precio y el orden se filtran en la web, sin volver a pedir nada.
- **Accesibilidad:** foco visible, enlace para saltar al contenido, zonas táctiles de 44px, etiquetas en todos los campos, sin animaciones con `prefers-reduced-motion`, y el texto de los gráficos también en `aria-label`.
- **Uso de IA:** el código se ha escrito con ayuda de Claude Code (Anthropic). El autor lo ha revisado y lo defiende.

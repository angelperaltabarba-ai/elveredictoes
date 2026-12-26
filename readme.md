# El Veredicto · Ángel Peralta Barba

Newsletter/web de crítica gastronómica y periodismo desde Huelva.

## Arrancar un servidor local

Cualquier servidor estático sirve. Los más sencillos:

```bash
# Python (viene instalado en macOS/Linux)
python3 -m http.server 3456
# → abre http://localhost:3456

# Node (si tienes npx)
npx serve .
```

Abre `http://localhost:3456` en el navegador. No hay build steps ni dependencias que instalar.

## Acceso al panel editorial

Pulsa la tecla **E tres veces seguidas** para abrir el modal de PIN.  
El panel está cerrado: no hay PIN y ningún código lo abre. Desde el panel puedes crear artículos manualmente o con la IA de Claude, y añadir/editar establecimientos.

## Estructura del proyecto

```
├── index.html          Markup semántico limpio, sin estilos ni scripts inline
├── css/
│   ├── base.css        Reset, variables CSS (:root), body y clases de utilidad (.btn, .sn, .sf…)
│   ├── pin.css         Modal de autenticación PIN
│   ├── header.css      Cabecera sticky y barra de navegación
│   ├── home.css        Portada: separadores de sección, rankings, sello del autor y footer
│   ├── cards.css       Tarjetas de restaurantes/hoteles, reseñas y mapas embebidos
│   ├── section.css     Vista de sección: encabezado, filtros por ciudad y layout
│   ├── article.css     Listado de artículos y vista de lectura completa
│   └── editor.css      Panel editorial: formularios, acordeón y paneles IA
└── js/
    ├── utils.js        Constantes (PIN, CN, RC, HC), helpers (scC, cL, esc), fecha y tiempo
    ├── data.js         Base de datos de establecimientos (array I)
    ├── nav.js          Navegación entre vistas SPA (sv, goHome, goSec, openEd, lockEd)
    ├── render.js       Renderizado de portada, secciones, tarjetas y lector de artículos
    ├── editor.js       Panel editorial: renderEd, acordeón tog, alta manual addArt
    └── ai.js           Integración Claude API: aiArt (artículos) y aiSrch (establecimientos)
```

## Dependencias externas (CDN)

- **Google Fonts** — Playfair Display, EB Garamond, Inter
- **Open-Meteo API** — tiempo actual en Huelva (sin clave, gratis)
- **Google Maps embed** — mapa por establecimiento (sin clave para uso básico)
- **Anthropic API** — solo se usa desde el panel editorial para generar contenido con IA

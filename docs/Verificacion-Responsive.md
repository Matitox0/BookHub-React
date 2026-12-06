# Verificación de diseño responsive en móvil

- **Proyecto:** BookHub
- **Asignatura:** DSY1104 — Experiencia de Usuario
- **Evaluación:** Evaluación Final Transversal
- **Indicador:** IE2.1.1 — Diseño responsive (6%)
- **Fecha de verificación:** 6 de diciembre de 2026
- **Sitio verificado:** <https://book-hub-react-proyectos-fa0d.vercel.app>

## Objetivo

Verificar en un dispositivo móvil que la barra de navegación, las grillas de libros y el flujo de checkout se adaptan al ancho de pantalla, sin desbordamiento horizontal ni pérdida de contenido.

## Entorno de prueba

| Elemento | Valor |
|---|---|
| Navegador | Google Chrome 159.0.8154.59 (headless) |
| Viewport | 390 × 844 px (iPhone 12/13/14) |
| Densidad | `deviceScaleFactor = 2`, orientación vertical |
| Automatización | Chrome DevTools Protocol: navegación, clics, medición de `scrollWidth` y capturas |
| Sesión | Cuenta demo de cliente (la contraseña no se incluye en este documento) |

## Método

Para cada pantalla se comparó `document.documentElement.scrollWidth` con `window.innerWidth`. Si el ancho del documento no supera el ancho del viewport, no existe desplazamiento horizontal de página. También se revisó la visibilidad del botón hamburguesa, el despliegue del menú y la cantidad de columnas de la grilla.

## Resultados

| Elemento | Verificación realizada | Resultado | Evidencia |
|---|---|---|---|
| Navbar | En móvil se muestra el botón hamburguesa; el menú inicia colapsado (`display: none`) y al abrirlo aparecen Inicio, Categorías, Ofertas, Carrito de Compras y Acceder / Registrarse. | Cumple | [navbar-abierto-movil.png](evidencias/responsive/navbar-abierto-movil.png) |
| Inicio | Sin desbordamiento horizontal (`scrollWidth = 390`, `innerWidth = 390`). La grilla usa `col-12` en móvil: una tarjeta por fila. | Cumple | [home-movil.png](evidencias/responsive/home-movil.png), [grilla-libros-movil.png](evidencias/responsive/grilla-libros-movil.png) |
| Login | Formulario a ancho completo; campos y botón dentro del viewport; sin desbordamiento (`390 / 390`). | Cumple | [login-movil.png](evidencias/responsive/login-movil.png) |
| Carrito | La página no desborda (`390 / 390`). La tabla queda dentro de `.table-responsive`, por lo que su ancho extra se resuelve con scroll interno y no con scroll de página. | Cumple | [carrito-movil.png](evidencias/responsive/carrito-movil.png) |
| Checkout | Resumen y formulario se apilan en una columna; los campos `col-md-6` pasan a ancho completo; el botón de confirmación ocupa todo el ancho. Sin desbordamiento (`390 / 390`). | Cumple | [checkout-resumen-movil.png](evidencias/responsive/checkout-resumen-movil.png), [checkout-formulario-movil.png](evidencias/responsive/checkout-formulario-movil.png) |

### Mediciones destacadas

- **Inicio:** `scrollWidth 390 / innerWidth 390`; 1 columna de tarjetas (las tres primeras tarjetas ocupan filas distintas).
- **Navbar:** botón hamburguesa visible (`display: block`); menú colapsado (`display: none`) y desplegable con los 5 enlaces visibles.
- **Login:** `scrollWidth 390 / innerWidth 390`.
- **Checkout:** `scrollWidth 390 / innerWidth 390`; el encabezado del resumen termina en 377 px (dentro de 390); nombre y correo quedan en filas separadas.
- **Carrito:** `scrollWidth` de página 390; tabla interna de 417 px contenida por `.table-responsive`.

## Capturas

### Inicio en móvil

![Inicio en móvil](evidencias/responsive/home-movil.png)

### Menú de navegación desplegado

![Menú de navegación desplegado en móvil](evidencias/responsive/navbar-abierto-movil.png)

### Grilla de libros en una columna

![Grilla de libros en una columna](evidencias/responsive/grilla-libros-movil.png)

### Login en móvil

![Login en móvil](evidencias/responsive/login-movil.png)

### Carrito en móvil

![Carrito en móvil](evidencias/responsive/carrito-movil.png)

### Checkout en móvil

![Resumen del checkout en móvil](evidencias/responsive/checkout-resumen-movil.png)

![Formulario del checkout en móvil](evidencias/responsive/checkout-formulario-movil.png)

## Conclusión

La interfaz cumple el comportamiento responsive esperado en móvil para navbar, grillas y checkout. No fue necesario modificar estilos: las utilidades de Bootstrap (`navbar-expand-lg`, `col-12 col-sm-6 col-lg-4`, `col-12 col-lg-9`, `col-md-6`, `table-responsive`, `w-100`) cubren correctamente los breakpoints. Las capturas quedan como evidencia para la defensa.

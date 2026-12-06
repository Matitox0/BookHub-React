# Manual de usuario de BookHub

- **Proyecto:** BookHub — tienda online de libros.
- **Evaluación:** Evaluación Final Transversal (EFT).
- **Actualizado:** 6 de diciembre de 2026.
- **Frontend publicado:** <https://book-hub-react-proyectos-fa0d.vercel.app>
- **API:** <https://bookhub-backend-1-kacu.onrender.com/api/v1>
- **Swagger:** <https://bookhub-backend-1-kacu.onrender.com/swagger-ui/index.html>

## Acceso al sistema

Abre el frontend público o ejecuta `npm ci` y `npm run dev` en desarrollo. El frontend necesita el backend configurado en `VITE_API_URL` para cargar el catálogo, autenticar y guardar pedidos.

Las cuentas demo (`admin@bookhub.cl`, `vendedor@bookhub.cl`, `cliente@bookhub.cl`) están creadas y fueron verificadas el 06-12-2026. La clave se entrega por un canal privado y no se publica en este manual, en el repositorio ni en las capturas. `SEED_PASSWORD` solo se usa para crear cuentas faltantes en un entorno nuevo; no cambia la clave de cuentas que ya existen.

## Visitante y cliente

1. **Explorar:** en Inicio busca por título o autor; usa Categorías y Ofertas para filtrar el catálogo.
2. **Carrito:** agrega libros y cantidades, revisa subtotales y continúa al checkout.
3. **Iniciar sesión:** entra en Acceder / Registrarse. El registro público crea una cuenta con rol cliente.
4. **Checkout:** completa los datos solicitados, región, comuna y método de pago. Confirma el pedido.
5. **Resultado:** el sistema muestra el número/estado del pedido. El backend vuelve a comprobar stock y calcula el total.
6. **Perfil y cierre:** Mi Perfil permite revisar la sesión y cerrar sesión. La sesión usa `sessionStorage`; el carrito permanece en el navegador.
7. **Historial:** esta versión no incluye una pantalla dedicada de “Mis pedidos”. El historial del cliente está disponible en la API `GET /api/v1/pedidos/mis-pedidos` y puede verificarse desde Swagger con el token del cliente.

El sistema no procesa cobros. No escribas números de tarjeta ni códigos de seguridad.

## Vendedor

1. Inicia sesión con una cuenta cuyo rol sea `vendedor`.
2. En el menú elige **Panel de vendedor**.
3. En **Catálogo de productos**, revisa título, autor, precio, stock y abre **Ver detalle** para leer la descripción y categorías.
4. En **Pedidos**, revisa número de orden, fecha, cliente, estado y total. Abre **Ver detalle** para ver libros, cantidades y datos de despacho disponibles.
5. La vista es de consulta. El menú de tienda/compra y las opciones de administración no se muestran para el vendedor; el backend también bloquea las operaciones no autorizadas.

## Administrador

1. Inicia sesión con una cuenta `admin` y entra a **Administrador**.
2. **Productos:** consulta, crea, edita o elimina libros; configura editorial, categorías, stock y descuento.
3. **Categorías:** crea o elimina categorías según las relaciones del catálogo.
4. **Ofertas:** asigna o quita descuentos; el precio final aparece en la tienda.
5. **Pedidos:** consulta compras, cambia su estado o elimina registros.
6. **Resumen:** revisa métricas y pedidos recientes.
7. La gestión visual de usuarios y editoriales no está incluida en el panel; se realiza con los endpoints ADMIN documentados en Swagger.

El frontend organiza estas acciones; cada solicitud se valida otra vez en Spring Security.

## Diseño responsive

La interfaz fue verificada en un viewport móvil de **390 × 844 px**. La navbar muestra el botón hamburguesa, las grillas pasan a una columna y el checkout apila resumen y formulario sin desbordamiento horizontal de página. El detalle y las capturas están en [Verificación responsive](Verificacion-Responsive.md).

## Sesión y seguridad

La sesión se guarda en `sessionStorage`, se revalida con `/auth/me` al recargar y se renueva con un refresh token. Al cerrar sesión se eliminan el access token, el refresh token y el perfil; una respuesta tardía de `/auth/me` no vuelve a abrir la sesión. La prueba de regresión y las capturas están en [Pruebas de sesión](Pruebas-Sesion.md).

No compartas la clave demo en pantalla durante la presentación. No publiques tokens, cadenas de conexión ni archivos `.env`.

## Capturas de pantalla

Las imágenes siguientes fueron tomadas el **06-12-2026** en el despliegue actual. Los correos y nombres de clientes en las pantallas de administración fueron enmascarados; no se incluyen claves, tokens ni datos personales.

### Catálogo

![Catálogo de libros](images/01-catalogo.png)

### Inicio de sesión

![Formulario de inicio de sesión](images/02-inicio-sesion.png)

### Checkout

![Formulario de despacho y pedido](images/03-checkout.png)

### Administración

![Administración de productos](images/04-admin-productos.png)

![Administración de categorías](images/05-admin-categorias.png)

![Administración de ofertas](images/06-admin-ofertas.png)

![Administración de pedidos](images/07-admin-pedidos.png)

### Vendedor

![Panel de vendedor con catálogo y pedidos](images/08-vendedor.png)

## Ayuda

- **Catálogo no carga:** confirma que el backend esté activo (Render puede tardar en despertar), que `VITE_API_URL` termine en `/api/v1` y que `CORS_ORIGINS` incluya el dominio frontend.
- **Login falla:** confirma que el usuario existe y usa la clave entregada por el responsable. Las claves no están en el repositorio.
- **Vendedor no ve pedidos:** confirma el rol `vendedor`, cierra y abre sesión para renovar el JWT y revisa que la cuenta esté activa.
- **Pedido rechazado:** confirma sesión de cliente, stock suficiente y datos de comuna/método de pago válidos.
- **Render dormido:** espera 20–30 segundos y recarga; para la defensa, abre el frontend 1–2 minutos antes.

# Evidencias para la pauta EP3

## IE3.1.2: backend, base de datos y lógica de negocio

- Spring Boot implementa modelos JPA para libros, categorías, editoriales, usuarios, pedidos, despacho y catálogos.
- PostgreSQL/Neon es la base persistente. `DataInitializer` crea los catálogos de demostración que falten y evita duplicar libros por título y autor.
- `PedidoService` valida usuario, pago y stock; descuenta inventario bajo bloqueo de escritura y crea pedidos como **Pendiente** hasta integrar una pasarela.
- La integración real verificada contra Neon devolvió 8 libros, 8 categorías, 2 regiones, 10 comunas y 3 métodos de pago.

## IE3.2.3: API REST y Swagger

- Los controladores Spring Boot exponen CRUD de libros, categorías, editoriales y usuarios; pedidos permiten crear, consultar, actualizar estado y eliminar.
- Swagger UI está en `/swagger-ui/index.html`; OpenAPI JSON en `/v3/api-docs`.
- Los catálogos de checkout son públicos; el endpoint de comunas devuelve un DTO plano para no serializar el grafo completo de entidades JPA.

## IE3.2.4: integración frontend/backend

1. `apiClient.js` usa `VITE_API_URL` y centraliza JSON, errores, JWT y renovación ante 401.
2. `catalogoService.js` adapta los DTO REST al modelo usado por las páginas.
3. El frontend consulta libros, categorías, regiones, comunas y métodos de pago al backend.
4. Checkout envía `idMetodoPago`, dirección y líneas de detalle. El backend recalcula el total y valida/descuenta el stock; la respuesta se muestra como pedido pendiente.

## IE3.3.4: autenticación y autorización JWT

- Spring Security valida access JWT; BCrypt protege contraseñas y los refresh JWT solo se aceptan en `/auth/refresh`.
- Roles `CLIENTE`, `VENDEDOR` y `ADMIN` se aplican en la API. El cliente crea pedidos, el vendedor consulta pedidos y el administrador gestiona catálogo, usuarios y estados.
- La UI aplica restricciones por rol como guía de navegación; la autorización efectiva siempre se valida en el backend.

## IE3.3.5: sesión

- Access token, refresh token y perfil se guardan en `sessionStorage`: sobreviven recargas de la pestaña y no quedan persistidos en `localStorage`.
- Al abrir la aplicación, el perfil se revalida con `/auth/me`; al expirar el access token se renueva una vez con `/auth/refresh`.
- Cerrar sesión elimina los datos de autenticación de la pestaña. La autorización de recursos no depende del estado del navegador.

## IE3.3.6: restricciones de interfaz

- Las rutas `/admin/*` requieren rol administrador; checkout requiere sesión iniciada.
- `AdminProducts`, `AdminCategories`, `AdminOffers` y `AdminOrders` usan endpoints protegidos y muestran errores de autorización.
- La API vuelve a comprobar los roles, incluso si se intenta abrir una ruta desde la barra de direcciones.

## Pruebas y presentación

- Backend: `./mvnw test` (Windows: `.\mvnw.cmd test`). Suite verificada: 15 pruebas.
- Frontend: `npm run lint`, `npm test -- --single-run`, `npm run build`. Suite verificada: 48 pruebas.
- El [manual de usuario](Manual-de-Usuario.md) contiene capturas de catálogo, acceso, checkout y vistas de administración.
- El [documento de integración](Integracion-Backend.md) describe arquitectura, variables de despliegue, autenticación y roles.

Para la demostración, inicia sesión con las cuentas creadas por backend y la clave de `SEED_PASSWORD`; muestra catálogo, login, carrito, checkout y panel ADMIN. No ingreses datos de tarjeta: el sistema registra pedidos, pero no procesa pagos.

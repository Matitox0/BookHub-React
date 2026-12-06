# Documento de integración — BookHub

## 1. Propósito

Describe el modelo relacional, el intercambio de datos entre React, la API Spring Boot y Neon, los endpoints usados, la seguridad y las comprobaciones de integración. La especificación completa de rutas está en [Documentación de API](Documentacion-API.md).

## 2. Arquitectura y despliegue

```text
React + Vite (Vercel)
   │ HTTPS, JSON, Authorization: Bearer
   ▼
Spring Boot + Spring Security (Render)
   │ Spring Data JPA / JDBC con SSL
   ▼
PostgreSQL (Neon)
```

- URL backend: `https://bookhub-backend-1-kacu.onrender.com`
- Prefijo API: `/api/v1`
- Swagger UI: `/swagger-ui/index.html`
- OpenAPI: `/v3/api-docs`
- Frontend esperado: `https://book-hub-react-proyectos-fa0d.vercel.app`
  (`https://book-hub-react.vercel.app` es un despliegue antiguo y **no** está permitido por CORS)

El log de Render compartido el 30-11-2026 muestra el backend activo, Tomcat escuchando en el puerto asignado por Render (`10000`) y una conexión PostgreSQL exitosa a Neon. Esto verifica el arranque backend y la conexión DB en ese momento; no sustituye una prueba del frontend desplegado.

## 3. Modelo relacional

| Entidad | Relaciones principales |
|---|---|
| `Rol` | Uno a muchos con `Usuario`. |
| `Usuario` | Pertenece a un rol y puede tener dirección; uno a muchos con `Pedido`. |
| `Direccion` | Usa una comuna; las comunas pertenecen a regiones. |
| `Libro` | Pertenece a una editorial; muchos a muchos con `Categoria`; uno a muchos con `Imagen`. |
| `Pedido` | Referencia usuario, método de pago, estado y envío; uno a muchos con `DetallePedido`. |
| `DetallePedido` | Une un pedido con un libro y guarda título, cantidad y precio histórico de compra. |
| `Estado`, `MetodoPago`, `Region`, `Comuna` | Catálogos referenciados desde los flujos de administración y checkout. |

Hibernate mantiene el esquema con `ddl-auto=update`. `DataInitializer` agrega roles, catálogos y libros que falten. La columna `descuento` pertenece a `Libro` y se normaliza al precio final en la respuesta.

## 4. Flujo de comunicación

1. Al montar la app, `App.jsx` solicita libros y categorías en paralelo mediante `catalogoService.js`.
2. `apiClient.js` toma la URL de `VITE_API_URL`, serializa JSON, transforma errores y agrega el access token cuando la ruta es protegida.
3. `catalogoService.js` transforma entidades/DTO del backend a los nombres que usa la interfaz.
4. `authService.js` inicia sesión y registra clientes usando `/auth`; almacena tokens y perfil en `sessionStorage`.
5. Al recargar, la app revalida la sesión con `/auth/me`; al recibir `401`, intenta renovar una vez con `/auth/refresh`.
6. Checkout envía libro/cantidad, despacho y método de pago a `POST /api/v1/pedidos`. El servidor identifica al usuario desde JWT, valida stock, calcula total, descuenta existencias y guarda el pedido pendiente.
7. El panel vendedor obtiene lista de productos y `GET /api/v1/pedidos`; los detalles se muestran en modo lectura. La API valida `VENDEDOR` o `ADMIN` para las consultas de pedidos.
8. El administrador realiza operaciones de escritura a través de endpoints restringidos a `ADMIN`.

## 5. Permisos aplicados

| Rol | Operaciones principales |
|---|---|
| Visitante | GET de catálogo y catálogos auxiliares; registro/login. |
| CLIENTE | Flujos públicos, creación de pedidos e historial propio. |
| VENDEDOR | GET de productos y detalle; GET de pedidos y detalle. No modifica datos. |
| ADMIN | CRUD de catálogo/usuarios, lectura y gestión de pedidos. |

Spring Security es la fuente efectiva de autorización. Las restricciones de rutas y menú del frontend son una capa de presentación.

## 6. Configuración

### Backend

En ejecución local se pueden definir `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PGSSLMODE=require`, `PGCHANNELBINDING=require` y `JWT_SECRET`. Alternativamente, se aceptan `DB_URL`, `DB_USERNAME` y `DB_PASSWORD`. En Render se configuran en **Environment**; no se guardan secretos reales en Git. `SEED_PASSWORD` es opcional y solo crea cuentas demo que todavía no existen.

### Frontend

`VITE_API_URL` debe ser la URL base completa, incluyendo `/api/v1`, por ejemplo `https://bookhub-backend-1-kacu.onrender.com/api/v1`. El backend permite los orígenes declarados en `CORS_ORIGINS`. Cuando cambie el dominio frontend, actualiza esa variable y redespliega.

## 7. Pruebas y resultado de comunicación

- Backend: pruebas unitarias en `src/test/java`; ejecutar `.\mvnw.cmd test` desde Windows.
- Frontend: pruebas automatizadas y cobertura se describen en [Documento de cobertura](Documento-de-Cobertura-Testing.md).
- Integración desplegada: el log de Render del 30-11-2026 acredita conexión DB y estado `Your service is live`.
- Comprobación de demo recomendada: abrir Swagger y luego el frontend público; consultar catálogo, iniciar sesión por rol, abrir vista de vendedor, crear un pedido de prueba como cliente y confirmar su persistencia/stock en la respuesta. La ronda de presentación debe usar evidencia capturada en el despliegue actual.

El log de arranque también indicó que `SEED_PASSWORD` no estaba configurada; por eso el inicializador omitió crear cuentas demo nuevas en ese despliegue. Configúrala en Render si faltan usuarios de prueba para demostrar los roles.

## 8. Alcance funcional de pago

BookHub registra pedidos como pendientes y guarda el método de pago seleccionado. No integra una pasarela financiera ni debe recibir datos reales de tarjetas.

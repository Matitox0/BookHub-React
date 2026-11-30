# Especificación de Requisitos del Software (ERS)

## BookHub — tienda online de libros

| Campo | Detalle |
|---|---|
| Evaluación | Evaluación 3 (40 %) |
| Versión | 3.0 — solución integrada frontend/backend |
| Fecha | 30 de noviembre de 2026 |
| Repositorios | [Frontend](https://github.com/Matitox0/BookHub-React) · [Backend](https://github.com/Matitox0/BookHub-Backend) |

## 1. Propósito y alcance

BookHub permite explorar un catálogo de libros, gestionar el inventario según el rol, registrar pedidos y consultar su estado. La solución integra una interfaz React con una API REST Spring Boot y una base de datos PostgreSQL alojada en Neon. La autenticación usa JWT y las contraseñas se almacenan con hash BCrypt.

El checkout registra pedidos pendientes y descuenta el stock validado por el backend. No se conecta a una pasarela ni procesa pagos con tarjeta.

## 2. Actores y permisos

| Rol | Permisos en la aplicación |
|---|---|
| Visitante | Explorar el catálogo, buscar libros, revisar categorías y ofertas, y armar un carrito. |
| Cliente | Usar la tienda, registrarse/iniciar sesión, crear pedidos y consultar su propio historial. |
| Vendedor | Consultar el catálogo y el detalle de libros; consultar pedidos y el detalle de cada pedido. La interfaz del vendedor oculta tienda de compra y administración. |
| Administrador | Gestionar libros, categorías, editoriales, usuarios y pedidos; consultar el panel de administración. |

Los permisos se aplican en Spring Security. El frontend oculta rutas y controles según el rol para facilitar el uso; esa presentación no reemplaza la autorización del servidor.

## 3. Requisitos funcionales

| ID | Requisito | Estado en la solución |
|---|---|---|
| RF-01 | Consultar catálogo, detalle, categorías, ofertas y editoriales. | Implementado mediante endpoints de lectura pública. |
| RF-02 | Crear cuenta cliente, iniciar/cerrar sesión y consultar el perfil. | Implementado con JWT; el registro público asigna el rol cliente. |
| RF-03 | Mantener la sesión entre recargas y renovarla cuando corresponda. | Implementado mediante `sessionStorage`, `/auth/me` y `/auth/refresh`. |
| RF-04 | Crear y consultar carrito en la tienda. | Carrito persistido localmente en el navegador; el servidor valida stock al confirmar. |
| RF-05 | Registrar pedido con datos de envío y método de pago. | Implementado; el backend calcula total, verifica y descuenta stock, y crea el pedido pendiente. |
| RF-06 | Permitir al cliente revisar sus pedidos. | Implementado con historial asociado al usuario autenticado. |
| RF-07 | Permitir al vendedor consultar productos y pedidos con sus detalles. | Implementado en `/vendedor` como vista de solo lectura. |
| RF-08 | Permitir al administrador gestionar catálogo, usuarios y pedidos. | Implementado con endpoints protegidos por rol. |
| RF-09 | Restringir operaciones y datos según rol. | Implementado en API con Spring Security y reflejado en la navegación del frontend. |
| RF-10 | Documentar y versionar la API. | Implementado con rutas `/api/v1`, OpenAPI y Swagger UI. |

## 4. Requisitos no funcionales

- La API valida entradas y centraliza la lógica de negocio en servicios.
- Las contraseñas se guardan con BCrypt; la API es stateless y usa access/refresh JWT.
- La configuración sensible se inyecta desde variables de entorno. No se versionan `.env` reales ni claves.
- La interfaz es responsiva y consume JSON por HTTPS en producción.
- La base usa PostgreSQL. Hibernate crea o actualiza el esquema y `DataInitializer` agrega catálogos/libros faltantes sin duplicar por título y autor.
- Las pruebas unitarias del backend y las pruebas frontend se describen en `Documento-de-Cobertura-Testing.md`.

## 5. Arquitectura

```text
Navegador (React + Vite)
   │ HTTPS / JSON / Bearer JWT
   ▼
API REST Spring Boot (/api/v1) ── OpenAPI / Swagger
   │ Spring Data JPA
   ▼
PostgreSQL en Neon
```

El frontend centraliza las llamadas HTTP en `apiClient.js` y adapta los DTO en `catalogoService.js`. El backend organiza controladores, servicios, repositorios, entidades JPA y filtros de autenticación JWT.

## 6. Modelo de datos

- **Rol — Usuario:** un rol puede corresponder a varios usuarios; cada usuario tiene un rol.
- **Usuario — Pedido:** un usuario puede registrar varios pedidos; cada pedido pertenece a un usuario.
- **Pedido — DetallePedido:** un pedido contiene uno o más detalles; cada detalle corresponde a un libro y conserva título, cantidad y precio de la compra.
- **Libro — Categoría:** relación de muchos a muchos mediante la tabla de unión `categoria`.
- **Editorial — Libro:** una editorial puede publicar varios libros; cada libro referencia una editorial.
- **Libro — Imagen:** un libro puede tener varias imágenes.
- **Pedido — Estado / MétodoPago / Envío:** el pedido referencia el estado, método de pago y datos de envío asociados.
- **Dirección — Región / Comuna:** los catálogos de región y comuna se usan para validar el despacho.

Entidades principales: `Libro`, `Categoria`, `Editorial`, `Imagen`, `Usuario`, `Rol`, `Direccion`, `Region`, `Comuna`, `Pedido`, `DetallePedido`, `Estado`, `MetodoPago` y `Envio`.

## 7. Flujos principales

### Compra

1. El cliente explora catálogo y agrega libros al carrito.
2. Inicia sesión y completa despacho y método de pago.
3. El frontend envía los identificadores/cantidades a `POST /api/v1/pedidos` con su JWT.
4. El backend vuelve a validar disponibilidad, calcula el total, descuenta stock y persiste el pedido pendiente.
5. El frontend muestra el resultado y el número de orden. No se procesa un cobro real.

### Administración y consulta de vendedor

El administrador modifica catálogo y gestiona pedidos desde el panel. El vendedor usa `/vendedor` para revisar productos y pedidos; sus acciones son de solo lectura. Los permisos efectivos se validan de nuevo en el backend.

## 8. Criterios de aceptación y evidencia

- Los endpoints, métodos, roles y respuestas se detallan en [Documentación de API](Documentacion-API.md).
- La arquitectura, modelo relacional, comunicación y evidencia se detallan en [Integración Backend](Integracion-Backend.md).
- El uso por rol se describe en el [Manual de usuario](Manual-de-Usuario.md).
- La matriz de correspondencia con la pauta está en [Checklist-Pauta](Checklist-Pauta.md).
- El estado del backend se debe demostrar con la respuesta actual de Swagger y el recorrido en el frontend desplegado. Las capturas del manual son ilustrativas y se deben reemplazar si no corresponden a la versión desplegada.

## 9. Límites conocidos

- No existe procesamiento de pagos ni pasarela bancaria.
- El correo y otros avisos transaccionales no forman parte del flujo.
- Las cuentas demo solo se crean cuando Render tiene `SEED_PASSWORD` configurada; si ya existen en la base, el inicializador conserva sus cuentas y contraseñas.
- El carrito se conserva en el navegador y no se sincroniza entre dispositivos.

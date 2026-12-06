# Especificación de Requisitos del Software (ERS)

## BookHub — tienda online de libros

| Campo | Detalle |
|---|---|
| Evaluación | Evaluación Final Transversal (EFT) |
| Versión | 4.0 — solución integrada frontend/backend |
| Fecha | 6 de diciembre de 2026 |
| Repositorios | [Frontend](https://github.com/Matitox0/BookHub-React) · [Backend](https://github.com/Matitox0/BookHub-Backend) |
| Despliegue | [Frontend en Vercel](https://book-hub-react-proyectos-fa0d.vercel.app) · [API en Render](https://bookhub-backend-1-kacu.onrender.com/api/v1) |

## 1. Propósito y alcance

BookHub permite explorar un catálogo de libros, gestionar el inventario según el rol, registrar pedidos y consultar su estado. La solución integra una interfaz React con una API REST Spring Boot y una base de datos PostgreSQL alojada en Neon. La autenticación usa JWT y las contraseñas se almacenan con hash BCrypt.

El checkout registra pedidos pendientes y descuenta el stock validado por el backend. No se conecta a una pasarela ni procesa pagos con tarjeta.

## 2. Actores y permisos

| Rol | Permisos en la aplicación |
|---|---|
| Visitante | Explorar el catálogo, buscar libros, revisar categorías y ofertas, y armar un carrito. |
| Cliente | Usar la tienda, registrarse/iniciar sesión, crear pedidos y consultar su historial mediante `GET /api/v1/pedidos/mis-pedidos`. |
| Vendedor | Consultar el catálogo y el detalle de libros; consultar pedidos y el detalle de cada pedido. La interfaz del vendedor oculta tienda de compra y administración. |
| Administrador | Gestionar libros, categorías, ofertas y pedidos desde el panel; administrar editoriales y usuarios mediante la API/Swagger. |

Los permisos se aplican en Spring Security. El frontend oculta rutas y controles según el rol para facilitar el uso; esa presentación no reemplaza la autorización del servidor.

## 3. Requisitos funcionales

| ID | Requisito | Estado en la solución |
|---|---|---|
| RF-01 | Consultar catálogo, detalle, categorías, ofertas y editoriales. | Implementado mediante endpoints de lectura pública. |
| RF-02 | Crear cuenta cliente, iniciar/cerrar sesión y consultar el perfil. | Implementado con JWT; el registro público asigna el rol cliente. |
| RF-03 | Mantener la sesión entre recargas y renovarla cuando corresponda. | Implementado mediante `sessionStorage`, `/auth/me` y `/auth/refresh`. |
| RF-04 | Crear y consultar carrito en la tienda. | Carrito persistido localmente en el navegador; el servidor valida stock al confirmar. |
| RF-05 | Registrar pedido con datos de envío y método de pago. | Implementado; el backend calcula total, verifica y descuenta stock, y crea el pedido pendiente. |
| RF-06 | Permitir al cliente revisar sus pedidos. | API implementada: `GET /api/v1/pedidos/mis-pedidos` devuelve el historial del usuario autenticado. La vista dedicada en el frontend no forma parte de esta entrega; el historial se verifica desde Swagger. |
| RF-07 | Permitir al vendedor consultar productos y pedidos con sus detalles. | Implementado en `/vendedor` como vista de solo lectura. |
| RF-08 | Permitir al administrador gestionar catálogo, usuarios y pedidos. | Panel para libros, categorías, ofertas y pedidos; endpoints ADMIN para editoriales y usuarios. La gestión de usuarios y editoriales se realiza por API/Swagger. |
| RF-09 | Restringir operaciones y datos según rol. | Implementado en API con Spring Security y reflejado en la navegación del frontend. |
| RF-10 | Documentar y versionar la API. | Implementado con rutas `/api/v1`, OpenAPI y Swagger UI. |

## 4. Requisitos no funcionales

- La API valida entradas y centraliza la lógica de negocio en servicios.
- Las contraseñas se guardan con BCrypt; la API es stateless y usa access/refresh JWT.
- La configuración sensible se inyecta desde variables de entorno. No se versionan `.env` reales ni claves.
- La interfaz es responsiva y consume JSON por HTTPS en producción. Se verificó en 390 × 844 que la navbar, las grillas y el checkout no generan desbordamiento horizontal; la evidencia está en [Verificación responsive](Verificacion-Responsive.md).
- La sesión se conserva en `sessionStorage` entre recargas y el logout invalida las respuestas tardías de `/auth/me`; la evidencia está en [Pruebas de sesión](Pruebas-Sesion.md).
- La base usa PostgreSQL. Hibernate crea o actualiza el esquema y `DataInitializer` agrega catálogos/libros faltantes sin duplicar por título y autor.
- Verificación del 06-12-2026: **49/49 pruebas frontend** y **15 pruebas backend** exitosas; build de producción correcto. La cobertura instrumentada de componentes es 66,66 % de sentencias, 65,33 % de ramas, 60 % de funciones y 68,25 % de líneas. El detalle está en [Documento de cobertura](Documento-de-Cobertura-Testing.md).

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
4. El backend vuelve a validar disponibilidad con lock pesimista (`findByIdForUpdate`), calcula el total, descuenta stock y persiste el pedido pendiente.
5. El frontend muestra el resultado y el número de orden. No se procesa un cobro real.

### Administración y consulta de vendedor

El administrador modifica catálogo y gestiona pedidos desde el panel. El vendedor usa `/vendedor` para revisar productos y pedidos; sus acciones son de solo lectura. Los permisos efectivos se validan de nuevo en el backend.

## 8. Criterios de aceptación y evidencia

- Los endpoints, métodos, roles y respuestas se detallan en [Documentación de API](Documentacion-API.md).
- La arquitectura, modelo relacional, comunicación y evidencia se detallan en [Integración Backend](Integracion-Backend.md).
- El uso por rol se describe en el [Manual de usuario](Manual-de-Usuario.md).
- La matriz de correspondencia con la pauta está en [Checklist-Pauta](Checklist-Pauta.md).
- La verificación del 06-12-2026 confirmó el frontend y el backend desplegados, el login de los tres roles, el checkout, el panel de administración y la vista de vendedor. Las capturas del manual corresponden a esa versión.
- Evidencias complementarias: [responsive móvil](Verificacion-Responsive.md) y [persistencia/cierre de sesión](Pruebas-Sesion.md).

## 9. Límites conocidos

- No existe procesamiento de pagos ni pasarela bancaria.
- El correo y otros avisos transaccionales no forman parte del flujo.
- No hay una pantalla dedicada de “Mis pedidos” para el cliente; el historial está disponible en `GET /api/v1/pedidos/mis-pedidos` y se verifica por Swagger.
- El panel administrativo cubre libros, categorías, ofertas y pedidos. La gestión visual de usuarios y editoriales no está incluida; se realiza con los endpoints ADMIN y Swagger.
- Las cuentas demo están creadas y fueron verificadas. La clave se comparte por un canal privado; no se publica en el repositorio, documentos ni capturas. `SEED_PASSWORD` solo se usa para crear cuentas faltantes en un entorno nuevo.
- El carrito se conserva en el navegador y no se sincroniza entre dispositivos.

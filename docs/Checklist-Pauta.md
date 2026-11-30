# Matriz de cumplimiento y evidencias — Evaluación 3

| Requisito de la pauta | Evidencia en BookHub | Estado / verificación para exposición |
|---|---|---|
| Spring Boot y base de datos relacional | Backend Spring Boot, entidades JPA y PostgreSQL/Neon. El log de Render del 30-11-2026 confirma conexión a Neon y servicio activo. | Implementado; mostrar logs/endpoint en vivo. |
| Modelo, repositorios, servicios y lógica de negocio | Entidades, repositorios Spring Data, servicios y validaciones de pedido/stock. Ver ERS e integración. | Implementado. |
| Lógica encapsulada y probada | Pruebas unitarias bajo `BookHub-Backend/src/test/java`. | Documentado; correr `.mvnw.cmd test` y llevar resultado reciente. |
| CRUD REST con versionado | Rutas bajo `/api/v1`, controladores de libros, categorías, editoriales, usuarios y pedidos. | Implementado; recorrer Swagger. |
| Swagger / OpenAPI | `/swagger-ui/index.html` y `/v3/api-docs` en el backend desplegado. | Configurado; comprobar respuesta en el navegador antes de presentar. |
| Comunicación frontend/backend | React usa `VITE_API_URL`, `apiClient.js` y servicios de catálogo; checkout envía pedidos al backend. | Implementado; mostrar Network o el flujo de compra en vivo. |
| Autenticación JWT y roles | Spring Security valida access/refresh JWT; BCrypt protege contraseñas. Roles ADMIN, VENDEDOR y CLIENTE. | Implementado; demostrar acceso permitido y denegado. |
| Vista de vendedor | `/vendedor` lista libros y pedidos con detalle en modo solo lectura; la navegación oculta las opciones de tienda/administración. | Implementado en código; validar con cuenta VENDEDOR en despliegue. |
| Cliente y administrador | Tienda, checkout e historial propio; administración de catálogo y pedidos para ADMIN. | Implementado; recorrer las vistas. |
| GitHub público de ambos proyectos | Repositorios enlazados en README de cada repositorio. | Confirmar enlaces y commits al enviar. |
| ERS | `docs/ERS-BookHub.md`, versión actualizada para la solución integrada EP3. | Incluido. |
| Manual de usuario con pantallazos | `docs/Manual-de-Usuario.md` y `docs/images/`. | Incluido; verificar que las capturas correspondan al despliegue actual. |
| Documentación API e integración | `docs/Documentacion-API.md` y `docs/Integracion-Backend.md`. | Incluidos. |
| Entrega comprimida | Archivos `entregables/BookHub-Frontend.zip` y `entregables/BookHub-Backend.zip` en el workspace de entrega. | Regenerar después de actualizar documentación y confirmar que contienen la última versión. |
| Presentación y ronda de preguntas | Recorrido de 15 minutos y respuestas por integrante. | Preparar demo de cliente, vendedor, administrador y decisiones de seguridad. |

## Configuración pendiente para la demostración en Render

El log de Render del 30-11-2026 confirma que el backend quedó activo y conectado a Neon, pero registra que `SEED_PASSWORD` no está configurada y por eso omite crear cuentas demo nuevas. En el panel de Render, confirma que existen cuentas para los tres roles. Si faltan, agrega `SEED_PASSWORD` como variable privada y despliega de nuevo; el inicializador solo crea cuentas faltantes. No incluyas esa clave en Git ni en las capturas.

Antes de exponer, prueba el frontend publicado y verifica login, catálogo, Swagger, cliente que crea pedido, vendedor que consulta detalle y administrador que gestiona. El log del backend no verifica por sí solo el despliegue del frontend.

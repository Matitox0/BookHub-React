# Matriz de cumplimiento y evidencias — Evaluación Final Transversal

- **Proyecto:** BookHub — tienda online de libros.
- **Asignatura:** DSY1104.
- **Evaluación:** Evaluación Final Transversal (EFT).
- **Fecha de actualización:** 6 de diciembre de 2026.
- **Frontend:** <https://book-hub-react-proyectos-fa0d.vercel.app>
- **API:** <https://bookhub-backend-1-kacu.onrender.com/api/v1>
- **Swagger UI:** <https://bookhub-backend-1-kacu.onrender.com/swagger-ui/index.html>

| Requisito de la pauta | Evidencia en BookHub | Estado / verificación para la exposición |
|---|---|---|
| Spring Boot y base de datos relacional | Backend Spring Boot con entidades JPA y PostgreSQL en Neon; configuración por variables de entorno. | Implementado. La API y Swagger respondieron en la verificación del 06-12-2026. |
| Modelo, repositorios, servicios y lógica de negocio | Entidades, repositorios Spring Data, servicios y validaciones de stock/pedido. Ver ERS e integración. | Implementado. |
| Lógica encapsulada y probada | 15 pruebas backend en `BookHub-Backend/src/test/java` (servicios de autenticación, JWT, libros y pedidos). | Verificado: `.\mvnw.cmd test` → 15 pruebas exitosas. |
| CRUD REST con versionado | Rutas bajo `/api/v1` para libros, categorías, editoriales, usuarios y pedidos. | Implementado; recorrer Swagger o los endpoints. |
| Swagger / OpenAPI | `/swagger-ui/index.html` y `/v3/api-docs` en el backend desplegado. | Configurado y disponible en la verificación actual. |
| Comunicación frontend/backend | React usa `VITE_API_URL`, `apiClient.js` y servicios de catálogo; checkout envía pedidos al backend. CORS apunta al dominio actual de Vercel. | Implementado; mostrar el flujo de compra y la pestaña Network. |
| Autenticación JWT y roles | Spring Security valida access/refresh JWT; BCrypt protege contraseñas. Roles ADMIN, VENDEDOR y CLIENTE. | Implementado; demostrar acceso permitido y denegado (401/403). |
| Vista de vendedor | `/vendedor` lista libros y pedidos con detalle en modo solo lectura; la navegación oculta tienda y administración. | Implementado y validado con la cuenta VENDEDOR. Ver `docs/images/08-vendedor.png`. |
| Cliente y administrador | Tienda, checkout, panel de administración de libros/categorías/ofertas/pedidos. El historial del cliente está disponible por API (`/pedidos/mis-pedidos`). | Implementado; la vista dedicada de “Mis pedidos” no está incluida en esta entrega. |
| Diseño responsive | Verificación en 390 × 844: navbar con hamburguesa, grillas de una columna y checkout sin desbordamiento horizontal. | Cumple IE2.1.1. Evidencia en [Verificación responsive](Verificacion-Responsive.md). |
| Persistencia y cierre de sesión | Sesión JWT en `sessionStorage`, revalidación con `/auth/me`, renovación con refresh y protección contra respuestas tardías después del logout. | Verificado; evidencia y prueba de regresión en [Pruebas de sesión](Pruebas-Sesion.md). |
| Pruebas y cobertura frontend | 16 archivos `*.spec.jsx` y 49 casos con Jasmine/Karma. | Verificado: `npm test` → 49/49 exitosas. Cobertura instrumentada: 66,66 % sentencias, 65,33 % ramas, 60 % funciones y 68,25 % líneas. Ver [Cobertura](Documento-de-Cobertura-Testing.md). |
| GitHub público de ambos proyectos | Repositorios [BookHub-React](https://github.com/Matitox0/BookHub-React) y [BookHub-Backend](https://github.com/Matitox0/BookHub-Backend), rama `main`. | Confirmar enlaces y último commit al enviar. |
| ERS | `docs/ERS-BookHub.md`, versión 4.0 para la EFT. | Incluido y actualizado al 06-12-2026. |
| Manual de usuario con pantallazos | `docs/Manual-de-Usuario.md` y `docs/images/` con capturas del despliegue actual. | Incluido; 8 capturas tomadas el 06-12-2026, con datos personales enmascarados. |
| Documentación API e integración | `docs/Documentacion-API.md` y `docs/Integracion-Backend.md`. | Incluidos y actualizados. |
| Entrega comprimida | `entregables/BookHub-Frontend.zip` y `entregables/BookHub-Backend.zip`. | Regenerados el 06-12-2026 desde el HEAD final; excluyen `node_modules`, `dist`, `coverage`, `.git`, `.env`, `target` y archivos locales. |
| Presentación y ronda de preguntas | Guion de 15 minutos, demo de los tres roles y video de respaldo para contingencias. | Preparar ensayo, calentar Render 1–2 minutos antes y llevar las preguntas de defensa. |
| Seguridad de la entrega | Sin contraseñas, tokens, cadenas de conexión ni `.env` reales en Git, documentos, capturas o ZIP. Cuentas demo con clave compartida por canal privado. | Verificar antes de enviar. Si alguna clave estuvo expuesta en el historial, rotarla en Neon/Render antes de la defensa. |

## Antes de presentar

1. Abrir Swagger y el frontend desplegado para despertar Render; esperar a que el catálogo cargue.
2. Verificar login con las cuentas ADMIN, VENDEDOR y CLIENTE; no mostrar la clave en pantalla.
3. Ejecutar `npm test` (49/49), `npm run build` y `.\mvnw.cmd test` (15) para llevar resultados recientes.
4. Confirmar que el frontend publicado usa el último bundle y que el backend responde por CORS.
5. Revisar que los ZIP y los enlaces de GitHub correspondan al último commit.
6. No abrir archivos `.env`, paneles de Neon/Render ni pestañas con tokens durante la demo.

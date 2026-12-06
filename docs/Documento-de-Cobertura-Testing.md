# Documento de pruebas y cobertura — BookHub

- **Proyecto:** BookHub — tienda online de libros.
- **Evaluación:** Evaluación Final Transversal (EFT).
- **Fecha de ejecución:** 6 de diciembre de 2026.
- **Frontend verificado:** <https://book-hub-react-proyectos-fa0d.vercel.app>
- **Backend verificado:** <https://bookhub-backend-1-kacu.onrender.com/api/v1>

## 1. Propósito y alcance

Este documento registra la estructura, ejecución y cobertura de las pruebas automatizadas del frontend y del backend, además de las comprobaciones manuales de integración. Las cifras corresponden a la ejecución del 06-12-2026 sobre el código de la rama `main`.

La cobertura del frontend se mide solo sobre los componentes instrumentados por `karma.config.cjs`. Las páginas, servicios, `App.jsx` y `main.jsx` están excluidos de la instrumentación; por eso el porcentaje **no representa toda la aplicación**. Los cuatro archivos de prueba de páginas/servicios sí se ejecutan y forman parte de los 49 casos.

## 2. Frontend

### 2.1 Herramientas y comando

El frontend usa **Jasmine**, **Karma**, **Testing Library**, `karma-webpack` y `karma-coverage`, con ChromeHeadless en una sola ejecución.

```bash
npm ci
npm test
```

Resultado del 06-12-2026: **49/49 pruebas exitosas** (`TOTAL: 49 SUCCESS`). El reporte HTML queda en `coverage/index.html` y el resumen de cobertura se imprime en la consola.

### 2.2 Archivos de prueba

Hay **16 archivos `*.spec.jsx`**:

| Grupo | Archivos | Casos |
|---|---|---:|
| Átomos | `Button.spec.jsx`, `Input.spec.jsx` | 6 |
| Moléculas | `BookCard.spec.jsx`, `FormField.spec.jsx`, `Pagination.spec.jsx`, `QuantySelector.spec.jsx`, `SearchForm.spec.jsx` | 21 |
| Organismos | `AdminForm.spec.jsx`, `BookGrid.spec.jsx`, `Footer.spec.jsx`, `Header.spec.jsx` | 15 |
| Plantillas | `MainLayout.spec.jsx` | 3 |
| Páginas | `AdminOrders.spec.jsx`, `Checkout.spec.jsx` | 2 |
| Servicios | `apiClient.spec.jsx`, `authService.spec.jsx` | 2 |
| **Total** | **16 archivos** | **49** |

Los 12 componentes con pruebas son Button, Input, BookCard, FormField, Pagination, QuantySelector, SearchForm, AdminForm, BookGrid, Footer, Header y MainLayout. Los casos de páginas/servicios cubren la creación de pedidos, la consulta/gestión de pedidos desde administración, el cliente HTTP y la regresión del logout con una respuesta tardía de `/auth/me`.

### 2.3 Cobertura instrumentada

| Métrica | Cobertura | Cubierto / total |
|---|---:|---:|
| Sentencias | **66,66 %** | 44 / 66 |
| Ramas | **65,33 %** | 49 / 75 |
| Funciones | **60,00 %** | 24 / 40 |
| Líneas | **68,25 %** | 43 / 63 |

Esta medición corresponde a los 12 componentes incluidos por la configuración de Istanbul. No se debe presentar como cobertura total del frontend ni como cobertura del backend.

## 3. Backend

Las pruebas están en `BookHub-Backend/src/test/java` y usan JUnit/Spring Boot Test. Ejecución en Windows:

```powershell
.\mvnw.cmd test
```

Resultado del 06-12-2026: **15 pruebas exitosas**, 0 fallos y 0 errores.

| Clase de prueba | Casos | Alcance |
|---|---:|---|
| `BookhubEp3ApplicationTests` | 2 | Carga del contexto y configuración de la aplicación. |
| `AuthServiceTest` | 5 | Registro, login y validaciones de autenticación. |
| `JwtServiceTest` | 4 | Generación, expiración y validación de tokens. |
| `LibroServiceTest` | 2 | Lógica de libros y precio final. |
| `PedidoServiceTest` | 2 | Validación de stock y creación de pedidos. |
| **Total** | **15** | |

Las pruebas unitarias no sustituyen la demostración HTTP contra Render/Neon. La integración desplegada se verifica en la sección siguiente.

## 4. Pruebas manuales de integración

Se realizaron sobre el frontend y la API desplegados; no incluyen tokens ni claves en la evidencia.

1. Consultar libros, categorías, regiones y comunas sin token (`200`).
2. Iniciar sesión con las cuentas ADMIN, VENDEDOR y CLIENTE y consultar `/auth/me`.
3. Rechazar rutas protegidas sin token (`401`) y con rol insuficiente (`403`).
4. Como vendedor, abrir `/vendedor`, listar productos y pedidos y revisar el detalle sin controles de escritura.
5. Como cliente, agregar un libro, completar el checkout y confirmar que el pedido queda registrado y el stock se actualiza.
6. Como administrador, crear/editar un libro, gestionar una categoría/oferta y actualizar el estado de un pedido.
7. Verificar que el frontend recibe los datos y los mensajes de error del backend por CORS.
8. Verificar el diseño responsive en 390 × 844: navbar, grillas y checkout sin desbordamiento horizontal.
9. Verificar la sesión: login, recarga, logout y recarga posterior; una respuesta tardía de `/auth/me` no debe revivir la sesión.

Las evidencias de los puntos 8 y 9 están en [Verificación responsive](Verificacion-Responsive.md) y [Pruebas de sesión](Pruebas-Sesion.md). Los endpoints y payloads están en [Documentación de API](Documentacion-API.md).

## 5. Evidencias y limitaciones

- Reporte HTML de cobertura: `coverage/index.html` (generado localmente; no se versiona).
- Resultado de pruebas: salida de `npm test` y `.\mvnw.cmd test` del 06-12-2026.
- El proyecto no incluye pruebas E2E automatizadas de navegador; la integración se verificó manualmente con Chrome DevTools Protocol.
- La cobertura de componentes no se extrapola a páginas, servicios ni backend.
- La prueba con base de datos desplegada se documenta por separado mediante las verificaciones funcionales y capturas sin secretos.

# Documento de pruebas y cobertura — BookHub

## 1. Propósito y alcance

Este documento registra la estructura y alcance de pruebas del frontend y backend para la Evaluación 3. Las cifras de inventario se obtienen de los archivos de prueba versionados; este cambio documental no ejecutó la suite ni generó un reporte nuevo.

## 2. Frontend

El frontend usa Jasmine, Karma, Testing Library y `karma-coverage`. La configuración de Karma incluye `src/**/*.spec.jsx` y genera HTML en `coverage/`.

En el código actual hay **15 archivos `*.spec.jsx` y 48 casos `it(...)`**: 45 casos de componentes y 3 casos adicionales para `apiClient`, checkout y administración de pedidos. Las páginas y servicios están excluidos del cálculo instrumentado, tal como especifica `karma.config.cjs`; por eso un porcentaje de cobertura de componentes no representa toda la aplicación.

Los 12 componentes con pruebas son Button, Input, BookCard, FormField, Pagination, QuantySelector, SearchForm, AdminForm, BookGrid, Footer, Header y MainLayout. Los casos adicionales cubren persistencia JWT, creación de pedidos y consulta/gestión de pedidos desde la página de administración.

Comandos:

```bash
npm ci
npm test
```

La configuración actual ejecuta ChromeHeadless en una sola ejecución. El reporte HTML se genera en `coverage/index.html`. Para entregar un resultado reproducible, ejecuta la suite desde la versión final y adjunta el resumen producido.

El reporte anterior en este documento había señalado 100 % para los 12 componentes sobre 45 casos. Esa cifra corresponde a la medición del alcance original y no se debe presentar como cobertura total de la aplicación ni como medición actualizada de los 48 casos.

## 3. Backend

Hay pruebas unitarias en `BookHub-Backend/src/test/java` para servicios de libros, pedidos, autenticación y JWT, además de la prueba de contexto. Ejecución en Windows:

```powershell
.\mvnw.cmd test
```

La evidencia de entrega debe incluir el resultado de una ejecución reciente. Las pruebas unitarias no sustituyen la demostración HTTP contra Neon/Render.

## 4. Pruebas de integración manual

1. Consultar libros y catálogos sin token.
2. Iniciar sesión y consultar `/auth/me`.
3. Rechazar solicitudes protegidas sin token (`401`) o con rol insuficiente (`403`).
4. Como vendedor, listar pedidos y abrir el detalle de libro y pedido sin controles de escritura.
5. Como cliente, crear pedido válido, confirmar el estado y revisar el stock actualizado.
6. Como administrador, crear/editar un registro de catálogo y actualizar estado de pedido.
7. Confirmar que el frontend recibe respuestas y mensajes de error del backend.

Registrar fecha, URL de despliegue, rol probado, acción, respuesta observada y capturas sin secretos. Ver [Documentación de API](Documentacion-API.md) y [Documento de integración](Integracion-Backend.md).

## 5. Limitaciones

- No hay pruebas end-to-end automatizadas para el flujo completo de navegador.
- El informe de cobertura no debe extrapolarse a páginas, servicios ni backend.
- La prueba de integración con base de datos desplegada debe documentarse con evidencia reciente por separado.

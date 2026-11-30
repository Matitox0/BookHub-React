# BookHub — Tienda online de libros

Frontend React para la tienda BookHub. Se integra con el backend Spring Boot para consultar el catálogo, autenticar usuarios, administrar libros/categorías/ofertas y registrar pedidos.

## Requisitos y ejecución

- Node.js 20.19+ o 22.12+ y npm.
- Backend disponible en `http://localhost:8080` (configurado con PostgreSQL y sus variables de entorno).

```bash
npm ci
Copy-Item .env.example .env.local
npm run dev
```

La variable `VITE_API_URL` debe apuntar a la raíz de la API e incluir `/api/v1`. Para producción, configúrala en el proveedor de hosting antes del build; el proyecto también incluye un blueprint de Render. La URL es pública y no debe incluir credenciales.

## Funciones

- Catálogo de libros, categorías y ofertas consultado desde Spring Boot.
- Registro e inicio de sesión con JWT, refresh token y sesión persistida en `sessionStorage` entre recargas.
- Carrito local del navegador.
- Checkout que registra pedidos por API, verifica stock en el servidor y guarda método de pago y despacho.
- Panel ADMIN para administrar libros, categorías, ofertas y pedidos.
- Panel VENDEDOR de solo lectura para consultar catálogo, productos y pedidos con sus detalles.

El checkout registra pedidos pendientes; no procesa pagos ni acepta datos de tarjetas.

## Comandos

```bash
npm run dev       # desarrollo
npm run lint      # análisis estático
npm test          # pruebas unitarias con Karma y ChromeHeadless
npm run build     # build de producción
```

## Documentación

- [Checklist de evidencias para la pauta EP3](docs/Checklist-Pauta.md).
- [Manual de usuario](docs/Manual-de-Usuario.md).
- [Documento de integración con Spring Boot](docs/Integracion-Backend.md).
- [Documentación de API](docs/Documentacion-API.md).
- [ERS](docs/ERS-BookHub.md).
- [Documento de cobertura de testing](docs/Documento-de-Cobertura-Testing.md).
- [Matriz de cumplimiento de la pauta](docs/Checklist-Pauta.md).

## Repositorios

- Frontend: [BookHub-React](https://github.com/Matitox0/BookHub-React).
- Backend: [BookHub-Backend](https://github.com/Matitox0/BookHub-Backend).

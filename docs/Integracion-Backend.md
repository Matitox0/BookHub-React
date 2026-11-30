# Integración de BookHub con Spring Boot

## Arquitectura y flujo de datos

La interfaz React consulta el catálogo, categorías, editoriales y datos de checkout a través de la API REST del backend Spring Boot. `catalogoService.js` convierte los DTO del backend al modelo que presentan las páginas; las operaciones HTTP pasan por `apiClient.js`, que centraliza la URL, JSON, errores y `Authorization: Bearer`.

En desarrollo, la API usa `http://localhost:8080/api/v1`. En Render, el blueprint del frontend define `VITE_API_URL=https://bookhub-backend-1-kacu.onrender.com/api/v1`; el backend limita CORS al origen `https://bookhub-react.onrender.com`. Si Render asigna otro dominio o se agrega un dominio propio, actualiza ambas variables para que coincidan antes de volver a desplegar: `VITE_API_URL` debe terminar en `/api/v1` y `CORS_ORIGINS` debe ser solo el origen (sin ruta).

## Base de datos

El backend usa Spring Data JPA con PostgreSQL. En Neon se pueden definir `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PGSSLMODE=require` y `PGCHANNELBINDING=require`; también se aceptan `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` para una conexión JDBC explícita. No guardar valores reales en `.env.example`, documentación ni en Git. El esquema se actualiza con Hibernate y `DataInitializer` crea roles, catálogos y libros de demostración.

## API y documentación

La especificación OpenAPI está disponible en `/v3/api-docs` y Swagger UI en `/swagger-ui/index.html`. Los controladores están bajo `/api/v1` e implementan CRUD para libros, categorías, editoriales y usuarios; pedidos permiten crear, consultar, cambiar estado y eliminar. La lectura del catálogo es pública y sus cambios requieren rol `ADMIN`.

## Autenticación y permisos

`POST /auth/register` crea clientes; `POST /auth/login` valida credenciales BCrypt y emite access y refresh JWT. El frontend guarda tokens y perfil en `sessionStorage`: sobreviven recargas de pestaña y dejan de persistir al cerrar la sesión de navegación. Revalida `/auth/me` al abrir y renueva `/auth/refresh` al recibir 401; el backend solo permite refresh tokens en esa ruta.

La API controla permisos en el servidor: `CLIENTE` puede crear pedidos y consultar su historial; `VENDEDOR` puede consultar pedidos; `ADMIN` administra catálogo, usuarios y pedidos. Las restricciones del frontend en `/admin` mejoran la navegación, pero las reglas Spring Security son la protección efectiva de cada recurso.

## Preparación para despliegue

1. En Render, confirma que el servicio backend usa `main`, tiene las variables PG de Neon, `SEED_PASSWORD` y un `JWT_SECRET` Base64 aleatorio de al menos 32 bytes.
2. Confirma que `CORS_ORIGINS` coincide con el origen público del sitio y que el frontend compila con `VITE_API_URL=https://<backend>/api/v1`.
3. No compartas ni guardes la contraseña de Neon en el repositorio. Si una clave real fue expuesta, rótala en el proveedor y actualiza el entorno del backend.
4. Swagger está público para facilitar la evaluación; en un despliegue final, restringe la documentación si no debe ser pública.


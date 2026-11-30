# Integración de BookHub con Spring Boot

## Arquitectura y flujo de datos

La interfaz React consulta el catálogo, categorías, editoriales y datos de checkout a través de la API REST del backend Spring Boot. `catalogoService.js` convierte los DTO del backend al modelo que presentan las páginas; las operaciones HTTP pasan por `apiClient.js`, que centraliza la URL, JSON, errores y `Authorization: Bearer`.

En desarrollo, la API usa `http://localhost:8080/api/v1`. En despliegue, configura `VITE_API_URL` en el build del frontend con la URL pública del backend seguida de `/api/v1`. Configura `CORS_ORIGINS` en el backend con el origen exacto del frontend (por ejemplo, `http://localhost:5173` y la URL de Vercel en producción).

## Base de datos

El backend usa Spring Data JPA con PostgreSQL. En Neon se pueden definir `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PGSSLMODE=require` y `PGCHANNELBINDING=require`; también se aceptan `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` para una conexión JDBC explícita. No guardar valores reales en `.env.example`, documentación ni en Git. El esquema se actualiza con Hibernate y `DataInitializer` crea roles, catálogos y libros de demostración.

## API y documentación

La especificación OpenAPI está disponible en `/v3/api-docs` y Swagger UI en `/swagger-ui/index.html`. Los controladores están bajo `/api/v1` e implementan CRUD para libros, categorías, editoriales y usuarios; pedidos permiten crear, consultar, cambiar estado y eliminar. La lectura del catálogo es pública y sus cambios requieren rol `ADMIN`.

## Autenticación y permisos

`POST /auth/register` crea clientes; `POST /auth/login` valida sus credenciales BCrypt. Ambos devuelven un access token JWT y un refresh token. El frontend persiste los tokens y el perfil en `localStorage`, revalida `/auth/me` al cargar la aplicación y renueva el access token en `/auth/refresh` cuando recibe un 401. Cierra la sesión para borrar esos datos del navegador.

La API controla permisos en el servidor: `CLIENTE` puede crear pedidos y consultar su historial; `VENDEDOR` puede consultar pedidos; `ADMIN` administra catálogo, usuarios y pedidos. Las restricciones del frontend en `/admin` mejoran la navegación, pero las reglas Spring Security son la protección efectiva de cada recurso.

## Preparación para despliegue

1. En el servicio backend, define las variables PG de Neon, un `JWT_SECRET` Base64 aleatorio de al menos 32 bytes y `CORS_ORIGINS` con el origen real del frontend.
2. En el sitio frontend, define `VITE_API_URL=https://<backend>/api/v1` antes del build.
3. No compartas ni guardes la contraseña de Neon en el repositorio. Si una clave real fue expuesta, rótala en el proveedor y actualiza el entorno del backend.
4. Swagger está público para facilitar la evaluación; en un despliegue final, restringe la documentación si no debe ser pública.


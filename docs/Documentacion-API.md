# Documentación de API — BookHub

**Evaluación Final Transversal (EFT) · Actualizado: 6 de diciembre de 2026.**

## Datos generales

- **Base URL desplegada:** `https://bookhub-backend-1-kacu.onrender.com`
- **Prefijo REST:** `/api/v1`
- **OpenAPI JSON:** [`/v3/api-docs`](https://bookhub-backend-1-kacu.onrender.com/v3/api-docs)
- **Swagger UI:** [`/swagger-ui/index.html`](https://bookhub-backend-1-kacu.onrender.com/swagger-ui/index.html)
- **Formato:** JSON UTF-8
- **Autenticación:** `Authorization: Bearer <accessToken>` en rutas protegidas.

La API documentada corresponde al código fuente y al despliegue verificado el 06-12-2026. Antes de la presentación, abre Swagger en el navegador para confirmar que el servicio responde.

## Autenticación

| Método | Ruta | Acceso | Resultado esperado |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Público | `201`; crea una cuenta CLIENTE y devuelve tokens/perfil. |
| POST | `/api/v1/auth/login` | Público | `200`; valida credenciales y devuelve access y refresh token. |
| POST | `/api/v1/auth/refresh` | Público con refresh token | `200`; renueva tokens. Un refresh token no autoriza otros recursos. |
| GET | `/api/v1/auth/me` | Usuario autenticado | `200`; devuelve perfil/rol de la sesión. |

El cuerpo de login usa el campo **`clave`**, no `password`:

```json
{
  "email": "cliente@bookhub.cl",
  "clave": "<clave-demo-entregada-por-canal-privado>"
}
```

Usar `password` devuelve `400` con “El cuerpo de la solicitud es inválido”. No publiques la clave real en ejemplos, capturas ni repositorios.


## Catálogo y usuarios

| Recurso | Lectura | Escritura | Permisos |
|---|---|---|---|
| `/api/v1/libros` | GET lista; GET `/{id}` detalle | POST crea; PUT `/{id}` actualiza; DELETE `/{id}` elimina | GET público; cambios ADMIN. |
| `/api/v1/categorias` | GET lista; GET `/{id}` detalle | POST, PUT `/{id}`, DELETE `/{id}` | GET público; cambios ADMIN. |
| `/api/v1/editoriales` | GET lista; GET `/{id}` detalle | POST, PUT `/{id}`, DELETE `/{id}` | GET público; cambios ADMIN. |
| `/api/v1/usuarios` | GET lista y detalle `/{id}` | POST, PUT `/{id}`, DELETE `/{id}` | ADMIN. |
| `/api/v1/catalogos/metodos-pago` | GET | — | Público. |
| `/api/v1/catalogos/estados` | GET | — | Público. |
| `/api/v1/catalogos/regiones` | GET | — | Público. |
| `/api/v1/catalogos/regiones/{idRegion}/comunas` | GET | — | Público. |

## Pedidos

| Método | Ruta | Permiso | Descripción |
|---|---|---|---|
| GET | `/api/v1/pedidos` | VENDEDOR, ADMIN | Lista pedidos. |
| GET | `/api/v1/pedidos/{id}` | VENDEDOR, ADMIN | Devuelve pedido con detalles. |
| GET | `/api/v1/pedidos/mis-pedidos` | CLIENTE, ADMIN | Historial del usuario autenticado. |
| POST | `/api/v1/pedidos` | CLIENTE, ADMIN | Registra una compra; el servidor valida stock y calcula el total. Respuesta `201`. |
| PUT | `/api/v1/pedidos/{id}/estado?idEstado={idEstado}` | ADMIN | Actualiza el estado. Respuesta `200`. |
| DELETE | `/api/v1/pedidos/{id}` | ADMIN | Elimina un pedido. Respuesta `204`. |

El endpoint `/pedidos/mis-pedidos` está implementado y protegido por rol; esta entrega no incluye una vista dedicada de “Mis pedidos” en el frontend. El historial se verifica desde Swagger con el token del cliente.

## Códigos de respuesta

- `200`: consulta o actualización correcta.
- `201`: recurso creado.
- `204`: eliminación correcta sin cuerpo.
- `400`: solicitud inválida o validación rechazada.
- `401`: falta autenticación o el token no es válido/expiró.
- `403`: usuario autenticado sin rol permitido.
- `404`: recurso no encontrado (cuando corresponda al manejo del servicio).

## Pruebas manuales de integración sugeridas

1. GET `/api/v1/libros`: catálogo público; espera `200` y arreglo JSON.
2. GET `/api/v1/catalogos/regiones`: catálogo público; espera `200`.
3. POST `/api/v1/auth/login` con `{"email":"...","clave":"..."}`: obtiene tokens para la cuenta de prueba. No uses `password` ni publiques la clave.
4. GET `/api/v1/pedidos` sin token: espera `401`; con CLIENTE: espera `403`; con VENDEDOR o ADMIN: espera `200`.
5. POST `/api/v1/pedidos` con token CLIENTE y una solicitud válida: espera `201`; consultar luego el pedido y el inventario para evidenciar persistencia.
6. GET `/api/v1/pedidos/mis-pedidos` con token CLIENTE: espera `200` con el historial del usuario autenticado.
7. POST/PUT/DELETE de catálogo con VENDEDOR: deben rechazarse; con ADMIN, deben estar autorizados.
8. Verificar CORS desde el dominio `https://book-hub-react-proyectos-fa0d.vercel.app`; el dominio antiguo `https://book-hub-react.vercel.app` no está permitido.

No incluyas tokens, contraseñas ni credenciales de base de datos en el documento, capturas o repositorio. Para payloads vigentes y esquemas completos, usa Swagger/OpenAPI, que refleja las clases DTO del backend.

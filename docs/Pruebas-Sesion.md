# Pruebas de sesión: persistencia, recarga y cierre de sesión

- **Proyecto:** BookHub
- **Asignatura:** DSY1104 — Experiencia de Usuario
- **Evaluación:** Evaluación Final Transversal
- **Fecha de verificación:** 6 de diciembre de 2026
- **Sitio verificado:** <https://book-hub-react-proyectos-fa0d.vercel.app>
- **Cuenta utilizada:** cuenta demo de cliente (la contraseña no se incluye en este documento)

## Objetivo

Verificar que la sesión JWT se conserva al recargar la página, que el cierre de sesión elimina las credenciales y que una respuesta tardía de `/auth/me` no vuelve a abrir una sesión ya cerrada.

## Entorno

| Elemento | Valor |
|---|---|
| Navegador | Google Chrome 159.0.8154.59 (headless) |
| Viewport | 390 × 844 px (móvil) |
| Automatización | Chrome DevTools Protocol: login, recarga, logout, medición de `sessionStorage` y capturas |
| Backend | API desplegada en Render |

## Casos y resultados

| # | Caso | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|
| 1 | Iniciar sesión | Guardar `bookhub_token`, `bookhub_refresh_token` y `bookhub_user` en `sessionStorage`; no guardar tokens en `localStorage`. | Cumple | [perfil-movil.png](evidencias/sesion/perfil-movil.png) |
| 2 | Recargar la página con sesión activa | Mantener la sesión, revalidar el token contra `/auth/me` y seguir mostrando el perfil. | Cumple | [persistencia-tras-recarga.png](evidencias/sesion/persistencia-tras-recarga.png) |
| 3 | Cerrar sesión | Eliminar las tres claves de sesión y mostrar el formulario de login. | Cumple | [logout-movil.png](evidencias/sesion/logout-movil.png) |
| 4 | Recargar después del logout | Mantenerse sin sesión y seguir mostrando el formulario de login. | Cumple | [logout-tras-recarga.png](evidencias/sesion/logout-tras-recarga.png) |
| 5 | Acceder a `/checkout` sin sesión | Redirigir a `/login`. | Cumple | Ruta final medida: `/login` |
| 6 | Respuesta tardía de `/auth/me` después del logout | No restaurar la sesión ni volver a guardar tokens. | Cumple | Prueba de regresión `src/test/service/authService.spec.jsx` |

## Detalle de las comprobaciones

1. **Login:** después de autenticarse, `sessionStorage` contiene `bookhub_token`, `bookhub_refresh_token` y `bookhub_user`. `localStorage` no contiene tokens; solo conserva el carrito (`carritoBookHub`).
2. **Persistencia:** al recargar, la aplicación restaura el usuario desde `sessionStorage` y ejecuta `validarSesion()` contra `/auth/me`. El perfil sigue visible y el token se renueva.
3. **Logout:** `cerrarSesion()` elimina las tres claves y el estado de React pasa a `null`. Se muestra el formulario de inicio de sesión.
4. **Recarga tras logout:** al no existir token, no se realiza la revalidación y la vista permanece en el formulario de login.
5. **Ruta protegida:** al visitar `/checkout` sin sesión, el componente redirige a `/login` conservando la ruta de destino.
6. **Regresión:** se agregó una prueba unitaria que simula un `/auth/me` en vuelo, cierra sesión antes de que responda y comprueba que la sesión no se restaura.

## Bug encontrado y corregido

Durante la prueba se detectó que, si el usuario cerraba sesión mientras la validación `/auth/me` estaba en vuelo, la respuesta tardía ejecutaba `saveSession()` y volvía a guardar el token. Al recargar, la sesión reaparecía.

La corrección agrega una **época de sesión** en `src/service/apiClient.js`:

- `clearSession()` incrementa la época.
- `validarSesion()` y `renovarToken()` capturan la época antes de la petición y descartan la respuesta si cambió, es decir, si el usuario cerró sesión mientras esperaban.
- Se agregó la prueba de regresión `src/test/service/authService.spec.jsx`.

Commit de la corrección: `0fe4c43` — `fix: evitar que la validacion de sesion reviva el logout`.

## Pruebas automatizadas

- `npm test`: **49/49 pruebas exitosas** (16 archivos de prueba).
- `npm run build`: compilación de producción correcta.
- Verificación E2E sobre el despliegue de Vercel con Chrome DevTools Protocol.

## Nota de seguridad

La sesión se guarda en `sessionStorage`, por lo que persiste al recargar la misma pestaña, pero no al cerrarla. No se almacenan tokens JWT en `localStorage`. Las capturas no incluyen contraseñas ni tokens; la franja azul visible corresponde al aviso de carga del catálogo del backend gratuito y no afecta el estado de la sesión.

## Capturas

### Perfil con sesión iniciada

![Perfil con sesión iniciada](evidencias/sesion/perfil-movil.png)

### Sesión conservada después de recargar

![Sesión conservada después de recargar](evidencias/sesion/persistencia-tras-recarga.png)

### Formulario después de cerrar sesión

![Formulario después de cerrar sesión](evidencias/sesion/logout-movil.png)

### Estado después de recargar tras el logout

![Estado después de recargar tras el logout](evidencias/sesion/logout-tras-recarga.png)

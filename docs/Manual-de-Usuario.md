# Manual de usuario de BookHub

## Acceso

Abre la dirección pública de BookHub o, en desarrollo, `http://localhost:5173`. El catálogo y las opciones de checkout requieren que el backend esté operativo. Para la presentación usa una cuenta habilitada en el backend; el proyecto crea `admin@bookhub.cl`, `vendedor@bookhub.cl` y `cliente@bookhub.cl` con la contraseña configurada como `SEED_PASSWORD`.

## Explorar y armar un carrito

1. Desde **Inicio**, busca por título o autor y usa las páginas de resultados para recorrer el catálogo.
2. En **Categorías** puedes filtrar los libros por género; en **Ofertas** aparecen libros cuyo descuento está configurado en el inventario.
3. Selecciona la cantidad disponible y agrega el libro al carrito. El catálogo muestra el stock; el backend vuelve a comprobarlo al registrar el pedido.
4. Abre **Carrito de Compras** para quitar productos o vaciarlo. El carrito persiste en el mismo navegador.

## Crear un pedido

1. Entra en **Finalizar compra**. Debes iniciar sesión como cliente; si la sesión venció, inicia sesión de nuevo y volverás al checkout.
2. Completa nombre, correo, dirección, región, comuna y método de pago.
3. Pulsa **Confirmar pedido**. Si el pedido se guarda, se descuenta el stock y se muestra el número de orden y estado.

El proyecto registra el método de pago, pero no procesa cobros. No ingreses ni almacenes números de tarjetas o códigos de seguridad.

## Panel de administración

Solo el rol `admin` puede abrir **Administrador**. En el panel:

- **Productos:** crea, edita o elimina libros; define categorías, editorial, stock y descuento.
- **Categorías:** crea y elimina categorías. No se puede quitar una categoría que siga asignada a libros.
- **Ofertas:** asigna o quita un descuento en un libro. El precio rebajado se refleja en el catálogo.
- **Pedidos:** revisa compras, cambia el estado usando el selector o elimina un pedido.
- **Resumen:** revisa las cantidades de catálogo y pedidos y los totales de órdenes no pendientes ni canceladas.

La interfaz oculta y restringe estas acciones por rol, y Spring Security vuelve a verificar cada solicitud en el backend.

## Sesión y cierre

La sesión se revalida con el backend al recargar la aplicación. Los JWT y el perfil se guardan en `sessionStorage`, que conserva la sesión al recargar la pestaña y se limpia al finalizarla. El carrito se guarda aparte para que siga disponible. Usa **Mi Perfil → Cerrar sesión** al terminar, especialmente en un equipo compartido.

## Ayuda y errores comunes

- **No carga el catálogo:** confirma que el backend esté activo, revisa `VITE_API_URL` y que `CORS_ORIGINS` permita el dominio del frontend.
- **No permite iniciar sesión:** verifica correo/clave y que `SEED_PASSWORD` esté configurada para las cuentas de demostración.
- **No registra un pedido:** confirma que haya stock, que la comuna y el método de pago sigan disponibles y que el usuario tenga rol `cliente`.
- **Acceso restringido en el panel:** inicia sesión con una cuenta `admin`; cambiar el estado en el navegador no concede permisos en la API.

## Recorrido visual

Las capturas usan datos locales de demostración. El checkout confirma la creación del pedido; no se realiza un cobro en línea.

### Catálogo

![Catálogo de libros](images/01-catalogo.png)

### Inicio de sesión

![Formulario de inicio de sesión](images/02-inicio-sesion.png)

### Checkout

![Formulario de entrega y confirmación de pedido](images/03-checkout.png)

### Administración

![Administración de productos](images/04-admin-productos.png)

![Administración de categorías](images/05-admin-categorias.png)

![Administración de ofertas](images/06-admin-ofertas.png)

![Administración de pedidos](images/07-admin-pedidos.png)

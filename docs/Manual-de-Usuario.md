# Manual de usuario de BookHub

## Acceso al sistema

Abre el frontend público o ejecuta `npm ci` y `npm run dev` en desarrollo. El frontend necesita el backend configurado en `VITE_API_URL` para cargar catálogo, autenticar y guardar pedidos. Las cuentas demo (`admin@bookhub.cl`, `vendedor@bookhub.cl`, `cliente@bookhub.cl`) solo se crean si `SEED_PASSWORD` estaba configurada cuando se inicializó el backend y cada cuenta aún no existía. Solicita al responsable del despliegue una cuenta de prueba; no se publican claves en este manual.

## Visitante y cliente

1. **Explorar:** en Inicio busca por título o autor; usa Categorías y Ofertas para filtrar el catálogo.
2. **Carrito:** agrega libros y cantidades, revisa subtotales y continúa al checkout.
3. **Iniciar sesión:** entra en Acceder / Registrarse. El registro público crea una cuenta con rol cliente.
4. **Checkout:** completa los datos solicitados, región, comuna y método de pago. Confirma el pedido.
5. **Resultado:** el sistema muestra el número/estado del pedido. El backend vuelve a comprobar stock y calcula el total.
6. **Perfil y cierre:** Mi Perfil permite revisar la sesión y cerrar sesión. La sesión usa `sessionStorage`; el carrito permanece en el navegador.

El sistema no procesa cobros. No escribas números de tarjeta ni códigos de seguridad.

## Vendedor

1. Inicia sesión con una cuenta cuyo rol sea `vendedor`.
2. En el menú elige **Panel de vendedor**.
3. En **Catálogo de productos**, revisa título, autor, precio, stock y abre **Ver detalle** para leer la descripción y categorías.
4. En **Pedidos**, revisa número de orden, fecha, cliente, estado y total. Abre **Ver detalle** para ver libros, cantidades y datos de despacho disponibles.
5. La vista es de consulta. El menú de tienda/compra y las opciones de administración no se muestran para el vendedor; el backend también bloquea las operaciones no autorizadas.

## Administrador

1. Inicia sesión con una cuenta `admin` y entra a **Administrador**.
2. **Productos:** consulta, crea, edita o elimina libros; configura editorial, categorías, stock y descuento.
3. **Categorías:** crea o elimina categorías según las relaciones del catálogo.
4. **Ofertas:** asigna o quita descuentos; el precio final aparece en la tienda.
5. **Pedidos:** consulta compras, cambia su estado o elimina registros.
6. **Resumen:** revisa métricas y pedidos recientes.

El frontend organiza estas acciones; cada solicitud se valida otra vez en Spring Security.

## Capturas de pantalla

Las imágenes siguientes son evidencia visual de las pantallas. Antes de entregar, reemplázalas por capturas tomadas en la versión integrada publicada si difieren del estado actual. Oculta correos personales, claves, tokens y otros datos sensibles.

### Catálogo

![Catálogo de libros](images/01-catalogo.png)

### Inicio de sesión

![Formulario de inicio de sesión](images/02-inicio-sesion.png)

### Checkout

![Formulario de despacho y pedido](images/03-checkout.png)

### Administración

![Administración de productos](images/04-admin-productos.png)

![Administración de categorías](images/05-admin-categorias.png)

![Administración de ofertas](images/06-admin-ofertas.png)

![Administración de pedidos](images/07-admin-pedidos.png)

Agrega una captura de `/vendedor` con la lista/detalle de productos y pedidos para evidenciar el rol vendedor.

## Ayuda

- **Catálogo no carga:** confirma que backend está activo, que `VITE_API_URL` termina en `/api/v1` y que `CORS_ORIGINS` incluye el dominio frontend.
- **Login falla:** confirma que el usuario existe en Neon y usa la contraseña correcta. Configurar `SEED_PASSWORD` no cambia la clave de cuentas ya creadas.
- **Vendedor no ve pedidos:** confirma el rol `vendedor`, cierra/abre sesión para renovar JWT y revisa que la cuenta esté activa en Neon.
- **Pedido rechazado:** confirma sesión de cliente, stock suficiente y datos de comuna/método de pago válidos.

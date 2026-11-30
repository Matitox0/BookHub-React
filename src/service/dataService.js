// Persistencia local del carrito.
//
// El catálogo, las categorías, las ofertas y los pedidos viven en el backend
// Spring Boot y se consultan a través de catalogoService. El carrito sigue
// siendo una preferencia del navegador para no perderlo al recargar.

const KEY_CARRITO = 'carritoBookHub';

export const generarId = () => String(Date.now());

export const dataService = {
  obtenerCarrito: () => {
    const local = localStorage.getItem(KEY_CARRITO);
    if (!local) return [];
    try {
      return JSON.parse(local);
    } catch {
      return [];
    }
  },

  guardarCarrito: (carrito) => {
    localStorage.setItem(KEY_CARRITO, JSON.stringify(carrito));
  },

  limpiarCarrito: () => {
    localStorage.removeItem(KEY_CARRITO);
  }
};

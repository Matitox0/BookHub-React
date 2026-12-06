import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Categorias from './pages/Categorias';
import Ofertas from './pages/Ofertas';
import Cart from './pages/Cart';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOffers from './pages/admin/AdminOffers';
import AdminOrders from './pages/admin/AdminOrders';
import Vendedor from './pages/Vendedor';
import { dataService } from './service/dataService';
import { listarCategorias, listarLibros } from './service/catalogoService';
import { obtenerSesion, validarSesion } from './service/authService';

export default function App() {
  // Catálogo real servido por el backend Spring Boot.
  const [libros, setLibros] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [esperaProlongada, setEsperaProlongada] = useState(false);
  const [errorCatalogo, setErrorCatalogo] = useState('');

  // Persistencia de carrito
  const [carrito, setCarrito] = useState(() => dataService.obtenerCarrito());

  // Persistencia de sesión: se restaura desde sessionStorage y luego se
  // revalida contra el backend para refrescar el token y el rol.
  const [usuarioLogueado, setUsuarioLogueado] = useState(() => obtenerSesion());
  const esVendedorSesion = usuarioLogueado?.rol === 'vendedor';

  const recargarCatalogo = useCallback(async () => {
    setEsperaProlongada(false);
    try {
      const [librosApi, categoriasApi] = await Promise.all([
        listarLibros(),
        listarCategorias()
      ]);
      setLibros(librosApi);
      setCategorias(categoriasApi);
      setErrorCatalogo('');
    } catch (error) {
      setErrorCatalogo(
        error?.message || 'No se pudo conectar con el backend. Revisa que esté en línea.'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;
    Promise.resolve().then(() => {
      if (activo) recargarCatalogo();
    });

    return () => {
      activo = false;
    };
  }, [recargarCatalogo]);

  // El backend de Render (plan gratuito) se suspende por inactividad. Si la
  // carga se alarga, avisamos al usuario en vez de dejar el mensaje solo.
  useEffect(() => {
    if (!cargando) return undefined;
    const temporizador = setTimeout(() => setEsperaProlongada(true), 6000);
    return () => clearTimeout(temporizador);
  }, [cargando]);

  useEffect(() => {
    let activo = true;

    if (usuarioLogueado) {
      validarSesion().then((usuario) => {
        if (activo && usuario) {
          setUsuarioLogueado(usuario);
        } else if (activo && !usuario) {
          setUsuarioLogueado(null);
        }
      });
    }

    return () => {
      activo = false;
    };
    // Solo se ejecuta al montar la aplicación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    dataService.guardarCarrito(carrito);
  }, [carrito]);

  const alAgregarAlCarrito = (libro, cantidad) => {
    if (isNaN(cantidad) || cantidad < 1) {
      alert('Por favor, selecciona una cantidad válida.');
      return;
    }

    if (libro.stock !== undefined && cantidad > libro.stock) {
      alert(`Solo quedan ${libro.stock} unidades de "${libro.titulo}".`);
      return;
    }

    const existe = carrito.some((item) => String(item.id) === String(libro.id));
    let nuevoCarrito;

    if (existe) {
      nuevoCarrito = carrito.map((item) =>
        String(item.id) === String(libro.id)
          ? { ...item, cantidad: item.cantidad + cantidad }
          : item
      );
    } else {
      nuevoCarrito = [...carrito, { ...libro, cantidad }];
    }

    setCarrito(nuevoCarrito);
    alert(`"${libro.titulo}" se agrego a tu carrito de compras.`);
  };

  return (
    <BrowserRouter>
      {cargando && (
        <div className="alert alert-info m-3 mb-0" role="status">
          Cargando catálogo desde el backend...
          {esperaProlongada && (
            <small className="d-block mt-1">
              El servidor gratuito de Render puede tardar hasta un minuto en despertar
              después de un periodo de inactividad. Esto solo ocurre en la primera carga.
            </small>
          )}
        </div>
      )}
      {errorCatalogo && (
        <div className="alert alert-danger m-3 mb-0 d-flex justify-content-between align-items-center gap-2">
          <span>{errorCatalogo}</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => {
              setCargando(true);
              recargarCatalogo();
            }}
          >
            Reintentar
          </button>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            esVendedorSesion ? <Navigate to="/vendedor" replace /> : <Home
              libros={libros}
              alAgregarAlCarrito={alAgregarAlCarrito}
              usuarioLogueado={usuarioLogueado}
            />
          }
        />
        <Route
          path="/categorias"
          element={esVendedorSesion ? <Navigate to="/vendedor" replace /> : (
            <Categorias
              libros={libros}
              categorias={categorias}
              alAgregarAlCarrito={alAgregarAlCarrito}
              usuarioLogueado={usuarioLogueado}
            />
          )}
        />
        <Route
          path="/ofertas"
          element={esVendedorSesion ? <Navigate to="/vendedor" replace /> : (
            <Ofertas
              libros={libros}
              alAgregarAlCarrito={alAgregarAlCarrito}
              usuarioLogueado={usuarioLogueado}
            />
          )}
        />
        <Route
          path="/cart"
          element={esVendedorSesion ? <Navigate to="/vendedor" replace /> : (
            <Cart
              carrito={carrito}
              setCarrito={setCarrito}
              usuarioLogueado={usuarioLogueado}
            />
          )}
        />
        <Route
          path="/checkout"
          element={esVendedorSesion ? <Navigate to="/vendedor" replace /> : (
            <Checkout
              carrito={carrito}
              setCarrito={setCarrito}
              usuarioLogueado={usuarioLogueado}
            />
          )}
        />
        <Route
          path="/vendedor"
          element={<Vendedor libros={libros} usuarioLogueado={usuarioLogueado} />}
        />
        <Route
          path="/pago-exitoso"
          element={esVendedorSesion ? <Navigate to="/vendedor" replace /> : <PaymentSuccess usuarioLogueado={usuarioLogueado} />}
        />
        <Route
          path="/pago-fallido"
          element={esVendedorSesion ? <Navigate to="/vendedor" replace /> : <PaymentFailure usuarioLogueado={usuarioLogueado} />}
        />
        <Route
          path="/admin"
          element={
            <Admin
              libros={libros}
              categorias={categorias}
              recargarCatalogo={recargarCatalogo}
              usuarioLogueado={usuarioLogueado}
            />
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="productos" element={<AdminProducts />} />
          <Route path="categorias" element={<AdminCategories />} />
          <Route path="ofertas" element={<AdminOffers />} />
          <Route path="pedidos" element={<AdminOrders />} />
        </Route>
        <Route
          path="/login"
          element={
            <Login
              usuarioLogueado={usuarioLogueado}
              setUsuarioLogueado={setUsuarioLogueado}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

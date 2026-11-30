import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { listarPedidos } from '../service/catalogoService';
import { esVendedor } from '../service/authService';

const moneda = (valor) => Number(valor || 0).toLocaleString('es-CL', {
  style: 'currency', currency: 'CLP', maximumFractionDigits: 0
});

export default function Vendedor({ libros, usuarioLogueado }) {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!esVendedor(usuarioLogueado)) {
      return undefined;
    }

    let activo = true;
    listarPedidos()
      .then((datos) => { if (activo) setPedidos(datos); })
      .catch((apiError) => { if (activo) setError(apiError?.message || 'No se pudieron cargar los pedidos.'); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [usuarioLogueado]);

  if (!usuarioLogueado) return <Navigate to="/login" replace />;
  if (!esVendedor(usuarioLogueado)) return <Navigate to="/" replace />;

  return (
    <MainLayout usuarioLogueado={usuarioLogueado}>
      <main className="container my-4">
        <h1 className="h3 mb-4">Panel de vendedor</h1>

        <section aria-labelledby="vendedor-libros" className="mb-5">
          <h2 id="vendedor-libros" className="h4">Catálogo de productos</h2>
          {libros.length === 0 ? <p>No hay libros disponibles.</p> : (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead><tr><th>Libro</th><th>Autor</th><th>Precio</th><th>Stock</th><th>Detalle</th></tr></thead>
                <tbody>{libros.map((libro) => (
                  <tr key={libro.id}>
                    <td>{libro.titulo}</td><td>{libro.autor}</td><td>{moneda(libro.precioFinal ?? libro.precio)}</td><td>{libro.stock}</td>
                    <td><details><summary>Ver detalle</summary><p className="mt-2 mb-0">{libro.detalle || libro.descripcion || 'Sin descripción.'}</p><p className="mb-0">Categorías: {(libro.categorias || []).join(', ') || libro.categoria || 'Sin categoría'}</p></details></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="vendedor-pedidos">
          <h2 id="vendedor-pedidos" className="h4">Pedidos</h2>
          {cargando && <p role="status">Cargando pedidos…</p>}
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {!cargando && !error && pedidos.length === 0 && <p>No hay pedidos registrados.</p>}
          {!cargando && !error && pedidos.length > 0 && (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead><tr><th>Orden</th><th>Fecha</th><th>Cliente</th><th>Estado</th><th>Total</th><th>Detalle</th></tr></thead>
                <tbody>{pedidos.map((pedido) => (
                  <tr key={pedido.id}>
                    <td>{pedido.nroOrden}</td><td>{pedido.fecha}</td><td>{pedido.cliente}</td><td>{pedido.estado}</td><td>{moneda(pedido.total)}</td>
                    <td><details><summary>Ver detalle</summary><ul className="mt-2 mb-0">{pedido.items.map((item, indice) => <li key={`${item.idLibro}-${indice}`}>{item.titulo} — {item.cantidad} × {moneda(item.precio)}</li>)}</ul><p className="mb-0">Despacho: {[pedido.direccion, pedido.comuna].filter(Boolean).join(', ') || 'Sin información'}</p></details></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </MainLayout>
  );
}

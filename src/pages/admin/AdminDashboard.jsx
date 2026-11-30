import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { listarPedidos } from '../../service/catalogoService';

const formatearPrecio = (valor) => `$${Number(valor || 0).toLocaleString('es-CL')}`;

export default function AdminDashboard() {
  const { libros, categorias } = useOutletContext();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    Promise.resolve()
      .then(() => listarPedidos())
      .then((datos) => { if (activo) setPedidos(datos); })
      .catch((apiError) => { if (activo) setError(apiError?.message || 'No se pudieron cargar los pedidos recientes.'); })
      .finally(() => { if (activo) setCargando(false); });

    return () => { activo = false; };
  }, []);

  const ofertas = useMemo(() => libros.filter((libro) => libro.descuento > 0), [libros]);
  const ingresos = pedidos
    .filter((pedido) => ['Pagado', 'Enviado', 'Entregado'].includes(pedido.estado))
    .reduce((suma, pedido) => suma + Number(pedido.total || 0), 0);

  const tarjetas = [
    { label: 'Libros', valor: libros.length, enlace: '/admin/productos', color: 'text-primary' },
    { label: 'Categorías', valor: categorias.length, enlace: '/admin/categorias', color: 'text-success' },
    { label: 'Ofertas activas', valor: ofertas.length, enlace: '/admin/ofertas', color: 'text-warning' },
    { label: 'Pedidos', valor: pedidos.length, enlace: '/admin/pedidos', color: 'text-info' }
  ];

  return (
    <section aria-labelledby="admin-resumen-titulo">
      <h2 id="admin-resumen-titulo" className="h4 mb-4">Resumen general</h2>
      {error && <div className="alert alert-warning" role="status">{error}</div>}

      <div className="row g-3 mb-4">
        {tarjetas.map((tarjeta) => (
          <div className="col-6 col-lg-3" key={tarjeta.label}>
            <Link to={tarjeta.enlace} className="card h-100 shadow-sm text-decoration-none">
              <div className="card-body">
                <p className="text-muted mb-1">{tarjeta.label}</p>
                <p className={`fs-3 fw-bold mb-0 ${tarjeta.color}`}>{tarjeta.valor}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h3 className="h5">Ventas registradas</h3>
          <p className="fs-3 fw-bold text-success mb-0">{formatearPrecio(ingresos)}</p>
          <p className="text-muted mb-0 small">Suma de pedidos pagados, enviados o entregados.</p>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="h5 mb-0">Últimos pedidos</h3>
            <Link to="/admin/pedidos" className="btn btn-sm btn-outline-primary">Ver todos</Link>
          </div>
          {cargando ? (
            <p className="mb-0" role="status">Cargando pedidos…</p>
          ) : pedidos.length === 0 ? (
            <p className="text-muted mb-0">Todavía no hay pedidos registrados.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead><tr><th>Orden</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th className="text-end">Total</th></tr></thead>
                <tbody>
                  {pedidos.slice(0, 5).map((pedido) => (
                    <tr key={pedido.id}>
                      <td>{pedido.nroOrden}</td>
                      <td>{pedido.cliente}</td>
                      <td>{pedido.fecha}</td>
                      <td>{pedido.estado}</td>
                      <td className="text-end">{formatearPrecio(pedido.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

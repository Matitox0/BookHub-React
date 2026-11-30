import { useCallback, useEffect, useState } from 'react';
import {
  actualizarEstadoPedido,
  eliminarPedido,
  listarEstados,
  listarPedidos
} from '../../service/catalogoService';

const formatearPrecio = (valor) => `$${Number(valor || 0).toLocaleString('es-CL')}`;

const colorEstado = (estado) => {
  switch (estado) {
    case 'Pagado': return 'bg-primary';
    case 'Enviado': return 'bg-info text-dark';
    case 'Entregado': return 'bg-success';
    case 'Cancelado': return 'bg-danger';
    default: return 'bg-secondary';
  }
};

export default function AdminOrders() {
  const [pedidos, setPedidos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pedidoEnProceso, setPedidoEnProceso] = useState(null);
  const [error, setError] = useState('');

  const cargarPedidos = useCallback(async () => {
    setError('');
    const [pedidosApi, estadosApi] = await Promise.all([listarPedidos(), listarEstados()]);
    setPedidos(pedidosApi);
    setEstados(estadosApi);
  }, []);

  const reintentarCarga = async () => {
    setCargando(true);
    try {
      await cargarPedidos();
    } catch (apiError) {
      setError(apiError?.message || 'No se pudieron cargar los pedidos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    let activo = true;
    Promise.resolve()
      .then(() => Promise.all([listarPedidos(), listarEstados()]))
      .then(([pedidosApi, estadosApi]) => {
        if (!activo) return;
        setPedidos(pedidosApi);
        setEstados(estadosApi);
      })
      .catch((apiError) => {
        if (activo) setError(apiError?.message || 'No se pudieron cargar los pedidos.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => { activo = false; };
  }, []);

  const cambiarEstado = async (pedido, idEstado) => {
    setPedidoEnProceso(pedido.id);
    setError('');
    try {
      const actualizado = await actualizarEstadoPedido(pedido.id, idEstado);
      setPedidos((actuales) => actuales.map((actual) => actual.id === actualizado.id ? actualizado : actual));
    } catch (apiError) {
      setError(apiError?.message || 'No se pudo actualizar el estado del pedido.');
    } finally {
      setPedidoEnProceso(null);
    }
  };

  const borrarPedido = async (pedido) => {
    if (!window.confirm(`¿Eliminar el pedido ${pedido.nroOrden}?`)) return;

    setPedidoEnProceso(pedido.id);
    setError('');
    try {
      await eliminarPedido(pedido.id);
      setPedidos((actuales) => actuales.filter((actual) => actual.id !== pedido.id));
    } catch (apiError) {
      setError(apiError?.message || 'No se pudo eliminar el pedido.');
    } finally {
      setPedidoEnProceso(null);
    }
  };

  return (
    <section aria-labelledby="admin-pedidos-titulo">
      <h2 id="admin-pedidos-titulo" className="h4 mb-4">Pedidos</h2>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center gap-2" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={reintentarCarga}>
            Reintentar
          </button>
        </div>
      )}

      <div className="card p-4 shadow-sm">
        {cargando ? (
          <p className="mb-0" role="status">Cargando pedidos…</p>
        ) : pedidos.length === 0 ? (
          <p className="text-muted mb-0">Todavía no hay pedidos registrados.</p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Unidades</th>
                  <th className="text-end">Total</th>
                  <th>Estado</th>
                  <th><span className="visually-hidden">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido) => (
                  <tr key={pedido.id}>
                    <td className="fw-semibold">{pedido.nroOrden}</td>
                    <td>{pedido.cliente}<div className="small text-muted">{pedido.correo}</div></td>
                    <td>{pedido.fecha}</td>
                    <td>{(pedido.items || []).reduce((sum, item) => sum + Number(item.cantidad || 0), 0)}</td>
                    <td className="text-end">{formatearPrecio(pedido.total)}</td>
                    <td>
                      <span className={`badge ${colorEstado(pedido.estado)}`}>{pedido.estado}</span>
                      <label className="visually-hidden" htmlFor={`estado-pedido-${pedido.id}`}>Cambiar estado de {pedido.nroOrden}</label>
                      <select
                        id={`estado-pedido-${pedido.id}`}
                        className="form-select form-select-sm mt-1"
                        value={pedido.idEstado ?? ''}
                        onChange={(event) => cambiarEstado(pedido, Number(event.target.value))}
                        disabled={pedidoEnProceso === pedido.id}
                      >
                        {estados.map((estado) => <option key={estado.id} value={estado.id}>{estado.nombre}</option>)}
                      </select>
                    </td>
                    <td className="text-end">
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => borrarPedido(pedido)} disabled={pedidoEnProceso === pedido.id}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

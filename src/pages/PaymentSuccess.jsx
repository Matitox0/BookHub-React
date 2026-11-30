import { useLocation, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';

export default function PaymentSuccess({ usuarioLogueado }) {
  const location = useLocation();
  const datos = location.state;

  if (!datos?.nroOrden) {
    return (
      <MainLayout usuarioLogueado={usuarioLogueado}>
        <main className="container my-5 text-center">
          <h1 className="h3">No hay un pedido para mostrar</h1>
          <p className="text-muted">Finaliza un pedido para consultar su confirmación.</p>
          <Link to="/" className="btn btn-primary">Volver al catálogo</Link>
        </main>
      </MainLayout>
    );
  }

  return (
    <MainLayout usuarioLogueado={usuarioLogueado}>
      <main className="container my-5 text-center">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8">
        <div className="card p-5 shadow border-success">
          <div className="text-success mb-3 fs-1">✔</div>
          <h2 className="text-success mb-2">Pedido registrado</h2>
          <p className="lead fw-bold text-secondary">Orden Nro {datos.nroOrden}</p>
          <hr />
          <div className="text-start mb-4">
            <p><strong>Cliente:</strong> {datos.cliente}</p>
            <p><strong>Correo:</strong> {datos.correo || usuarioLogueado?.email}</p>
            <p><strong>Dirección de entrega:</strong> {datos.direccion}, {datos.comuna}</p>
            <p><strong>Estado:</strong> {datos.estado || 'Pendiente'}</p>
            <p className="fs-5 fw-bold text-primary">Total del pedido: ${Number(datos.total || 0).toLocaleString('es-CL')}</p>
            <p className="small text-muted mb-0">El pedido quedó registrado. Esta aplicación no procesa cobros en línea.</p>
          </div>
          <Link to="/" className="btn btn-primary btn-lg">Volver al Inicio</Link>
        </div>
          </div>
        </div>
      </main>
    </MainLayout>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { dataService } from '../service/dataService';
import {
  crearPedido,
  listarComunas,
  listarMetodosPago,
  listarRegiones
} from '../service/catalogoService';

const formatearPrecio = (valor) => `$${Number(valor || 0).toLocaleString('es-CL')}`;

export default function Checkout({ carrito, setCarrito, usuarioLogueado }) {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState(usuarioLogueado?.nombre || '');
  const [correo, setCorreo] = useState(usuarioLogueado?.email || '');
  const [calleNumero, setCalleNumero] = useState('');
  const [departamentoVilla, setDepartamentoVilla] = useState('');
  const [numCasa, setNumCasa] = useState('');
  const [regionId, setRegionId] = useState('');
  const [comunaId, setComunaId] = useState('');
  const [regiones, setRegiones] = useState([]);
  const [comunas, setComunas] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodoPagoId, setMetodoPagoId] = useState('');
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const total = useMemo(
    () => carrito.reduce((sum, item) => sum + Number(item.precio || 0) * Number(item.cantidad || 0), 0),
    [carrito]
  );

  useEffect(() => {
    let activo = true;
    Promise.all([listarMetodosPago(), listarRegiones()])
      .then(([pagos, regionesApi]) => {
        if (!activo) return;
        setMetodosPago(pagos);
        setRegiones(regionesApi);
        setMetodoPagoId(pagos[0] ? String(pagos[0].id) : '');
      })
      .catch((apiError) => {
        if (activo) setError(apiError?.message || 'No se pudieron cargar las opciones de despacho y pago.');
      })
      .finally(() => {
        if (activo) setCargandoCatalogos(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    let activo = true;
    if (!regionId) return undefined;

    listarComunas(regionId)
      .then((comunasApi) => {
        if (activo) setComunas(comunasApi);
      })
      .catch((apiError) => {
        if (activo) setError(apiError?.message || 'No se pudieron cargar las comunas.');
      });

    return () => {
      activo = false;
    };
  }, [regionId]);

  if (!usuarioLogueado) {
    return <Navigate to="/login" replace state={{ from: '/checkout' }} />;
  }

  const manejarCompra = async (event) => {
    event.preventDefault();
    setError('');

    if (carrito.length === 0) {
      setError('El carrito está vacío. Agrega al menos un libro antes de continuar.');
      return;
    }

    if (!metodoPagoId || !comunaId) {
      setError('Selecciona un método de pago y una comuna de despacho.');
      return;
    }

    setEnviando(true);
    try {
      const pedido = await crearPedido({
        idMetodoPago: Number(metodoPagoId),
        clienteNombre: nombre.trim(),
        clienteCorreo: correo.trim(),
        calleNumero: calleNumero.trim(),
        departamentoVilla: departamentoVilla.trim() || null,
        numCasa: numCasa.trim() || null,
        idComuna: Number(comunaId),
        costoEnvio: 0,
        detalles: carrito.map((item) => ({
          idLibro: Number(item.idLibros ?? item.id),
          cantidad: Number(item.cantidad)
        }))
      });

      setCarrito([]);
      dataService.limpiarCarrito();
      navigate('/pago-exitoso', {
        state: {
          nroOrden: pedido.nroOrden,
          cliente: pedido.cliente || nombre.trim(),
          correo: pedido.correo || correo.trim(),
          direccion: pedido.direccion || calleNumero.trim(),
          comuna: pedido.comuna || comunas.find((comuna) => String(comuna.id) === comunaId)?.nombre,
          total: pedido.total,
          estado: pedido.estado,
          metodoPago: pedido.metodoPago
        }
      });
    } catch (apiError) {
      setError(apiError?.message || 'No se pudo registrar el pedido. Revisa el stock e inténtalo nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <MainLayout usuarioLogueado={usuarioLogueado}>
      <main className="container my-5">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-9">
            <h1 className="h2 mb-4">Finalizar pedido</h1>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            <section className="card mb-4 shadow-sm" aria-labelledby="resumen-pedido">
              <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                <h2 id="resumen-pedido" className="h5 mb-0">Resumen de productos</h2>
                <span className="badge bg-light text-dark fs-6">Total: {formatearPrecio(total)}</span>
              </div>
              <ul className="list-group list-group-flush">
                {carrito.map((item) => (
                  <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{item.titulo}</strong>
                      <div className="small text-muted">{item.autor} · Cantidad: {item.cantidad}</div>
                    </div>
                    <span className="fw-bold">{formatearPrecio(item.precio * item.cantidad)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <form onSubmit={manejarCompra} className="card p-4 shadow-sm bg-light">
              <h2 className="h4 mb-3">Datos de contacto y despacho</h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="checkout-nombre">Nombre completo</label>
                  <input id="checkout-nombre" className="form-control" value={nombre} onChange={(event) => setNombre(event.target.value)} required maxLength={150} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="checkout-correo">Correo electrónico</label>
                  <input id="checkout-correo" type="email" className="form-control" value={correo} onChange={(event) => setCorreo(event.target.value)} required maxLength={150} />
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="checkout-direccion">Calle y número</label>
                  <input id="checkout-direccion" className="form-control" value={calleNumero} onChange={(event) => setCalleNumero(event.target.value)} required maxLength={255} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="checkout-departamento">Departamento o villa (opcional)</label>
                  <input id="checkout-departamento" className="form-control" value={departamentoVilla} onChange={(event) => setDepartamentoVilla(event.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="checkout-casa">Casa o referencia (opcional)</label>
                  <input id="checkout-casa" className="form-control" value={numCasa} onChange={(event) => setNumCasa(event.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="checkout-region">Región</label>
                  <select id="checkout-region" className="form-select" value={regionId} onChange={(event) => { setRegionId(event.target.value); setComunas([]); setComunaId(''); }} required disabled={cargandoCatalogos}>
                    <option value="">Selecciona una región</option>
                    {regiones.map((region) => <option key={region.id} value={region.id}>{region.nombre}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="checkout-comuna">Comuna</label>
                  <select id="checkout-comuna" className="form-select" value={comunaId} onChange={(event) => setComunaId(event.target.value)} required disabled={!regionId || comunas.length === 0}>
                    <option value="">Selecciona una comuna</option>
                    {comunas.map((comuna) => <option key={comuna.id} value={comuna.id}>{comuna.nombre}</option>)}
                  </select>
                </div>
              </div>

              <hr className="my-4" />
              <h2 className="h4 mb-3">Método de pago</h2>
              <label className="form-label" htmlFor="checkout-metodo-pago">Selecciona cómo pagarás</label>
              <select id="checkout-metodo-pago" className="form-select" value={metodoPagoId} onChange={(event) => setMetodoPagoId(event.target.value)} required disabled={cargandoCatalogos}>
                <option value="">Selecciona un método de pago</option>
                {metodosPago.map((metodo) => <option key={metodo.id} value={metodo.id}>{metodo.nombre}</option>)}
              </select>
              <p className="form-text">Este proyecto registra el pedido y su método de pago; no procesa cobros ni datos de tarjetas.</p>

              <button type="submit" className="btn btn-success btn-lg mt-3 w-100 fw-bold" disabled={enviando || cargandoCatalogos || carrito.length === 0}>
                {enviando ? 'Registrando pedido…' : `Confirmar pedido · ${formatearPrecio(total)}`}
              </button>
            </form>
          </div>
        </div>
      </main>
    </MainLayout>
  );
}

import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import FormField from '../../components/molecules/FormField';
import { actualizarLibro, payloadLibro } from '../../service/catalogoService';

const formatearPrecio = (valor) => `$${Math.round(Number(valor || 0)).toLocaleString('es-CL')}`;

export default function AdminOffers() {
  const { libros, recargarCatalogo } = useOutletContext();
  const [libroId, setLibroId] = useState('');
  const [descuento, setDescuento] = useState('10');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const actualizarDescuento = async (libro, nuevoDescuento) => {
    setGuardando(true);
    setError('');
    try {
      await actualizarLibro(libro.id, payloadLibro(libro, { descuento: nuevoDescuento }));
      await recargarCatalogo();
    } catch (apiError) {
      setError(apiError?.message || 'No se pudo actualizar la oferta.');
    } finally {
      setGuardando(false);
    }
  };

  const agregarOferta = async (event) => {
    event.preventDefault();
    const libro = libros.find((item) => String(item.id) === String(libroId));
    const valor = Number(descuento);
    if (!libro) {
      setError('Selecciona un libro.');
      return;
    }
    if (!Number.isInteger(valor) || valor < 1 || valor > 99) {
      setError('El descuento debe ser un número entero entre 1 y 99.');
      return;
    }

    await actualizarDescuento(libro, valor);
    setLibroId('');
    setDescuento('10');
  };

  const ofertas = libros.filter((libro) => libro.descuento > 0);

  return (
    <section aria-labelledby="admin-ofertas-titulo">
      <h2 id="admin-ofertas-titulo" className="h4 mb-4">Ofertas</h2>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <div className="card p-4 shadow-sm">
            <h3 className="h5 mb-3">Nueva oferta</h3>
            <form onSubmit={agregarOferta}>
              <div className="mb-3">
                <label htmlFor="libroOferta" className="form-label">Libro:</label>
                <select id="libroOferta" className="form-select" value={libroId} onChange={(event) => setLibroId(event.target.value)} required>
                  <option value="">Selecciona un libro</option>
                  {libros.map((libro) => <option key={libro.id} value={libro.id}>{libro.titulo}</option>)}
                </select>
              </div>
              <FormField label="Descuento (%):" id="descuentoOferta" type="number" value={descuento} onChange={(event) => setDescuento(event.target.value)} min="1" max="99" required />
              <button type="submit" className="btn btn-primary w-100" disabled={guardando || libros.length === 0}>
                {guardando ? 'Guardando…' : 'Guardar oferta'}
              </button>
              <p className="form-text mb-0 mt-2">El descuento se guarda en el libro y se refleja en el catálogo.</p>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="card p-4 shadow-sm">
            <h3 className="h5 mb-3">Ofertas vigentes</h3>
            {ofertas.length === 0 ? (
              <p className="text-muted mb-0">No hay ofertas activas.</p>
            ) : (
              <ul className="list-group">
                {ofertas.map((libro) => (
                  <li key={libro.id} className="list-group-item d-flex justify-content-between align-items-center gap-3">
                    <div>
                      <strong>{libro.titulo}</strong>
                      <div className="small text-muted">
                        <span className="text-decoration-line-through me-2">{formatearPrecio(libro.precioBase)}</span>
                        <span className="fw-bold text-success">{formatearPrecio(libro.precio)}</span>
                        <span className="badge bg-warning text-dark ms-2">-{libro.descuento}%</span>
                      </div>
                    </div>
                    <button type="button" className="btn btn-outline-danger btn-sm" disabled={guardando} onClick={() => actualizarDescuento(libro, 0)}>
                      Quitar oferta
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

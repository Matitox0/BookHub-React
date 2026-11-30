import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import FormField from '../../components/molecules/FormField';
import { crearCategoria, eliminarCategoria } from '../../service/catalogoService';

export default function AdminCategories() {
  const { libros, categorias, recargarCatalogo } = useOutletContext();
  const [nueva, setNueva] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const contarLibros = (categoria) =>
    libros.filter((libro) => (libro.categorias || []).includes(categoria.nombre)).length;

  const agregarCategoria = async (event) => {
    event.preventDefault();
    const nombre = nueva.trim();
    if (!nombre) {
      setError('Escribe el nombre de la categoría.');
      return;
    }

    setEnviando(true);
    setError('');
    try {
      await crearCategoria(nombre);
      await recargarCatalogo();
      setNueva('');
    } catch (apiError) {
      setError(apiError?.message || 'No se pudo crear la categoría.');
    } finally {
      setEnviando(false);
    }
  };

  const borrarCategoria = async (categoria) => {
    if (contarLibros(categoria) > 0) {
      setError(`No puedes eliminar "${categoria.nombre}" porque tiene libros asignados.`);
      return;
    }
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;

    setError('');
    try {
      await eliminarCategoria(categoria.id);
      await recargarCatalogo();
    } catch (apiError) {
      setError(apiError?.message || 'No se pudo eliminar la categoría.');
    }
  };

  return (
    <section aria-labelledby="admin-categorias-titulo">
      <h2 id="admin-categorias-titulo" className="h4 mb-4">Categorías</h2>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <div className="card p-4 shadow-sm">
            <h3 className="h5 mb-3">Nueva categoría</h3>
            <form onSubmit={agregarCategoria}>
              <FormField label="Nombre:" id="nuevaCategoria" value={nueva} onChange={(event) => setNueva(event.target.value)} placeholder="Ej: Poesía" />
              <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
                {enviando ? 'Guardando…' : 'Agregar categoría'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="card p-4 shadow-sm">
            <h3 className="h5 mb-3">Categorías registradas</h3>
            {categorias.length === 0 ? (
              <p className="text-muted mb-0">No hay categorías.</p>
            ) : (
              <ul className="list-group">
                {categorias.map((categoria) => (
                  <li key={categoria.id} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>{categoria.nombre}<span className="badge bg-primary ms-2">{contarLibros(categoria)} libros</span></span>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => borrarCategoria(categoria)}>
                      Eliminar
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

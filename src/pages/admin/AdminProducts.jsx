import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import AdminForm from '../../components/organisms/AdminForm';
import {
  actualizarLibro,
  crearLibro,
  eliminarLibro,
  listarEditoriales
} from '../../service/catalogoService';

export default function AdminProducts() {
  const { libros, categorias, recargarCatalogo } = useOutletContext();

  const [editoriales, setEditoriales] = useState([]);
  const [libroId, setLibroId] = useState('');
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [precio, setPrecio] = useState('');
  const [detalle, setDetalle] = useState('');
  const [stock, setStock] = useState('10');
  const [descuento, setDescuento] = useState('0');
  const [editorialId, setEditorialId] = useState('');
  const [categoriaIds, setCategoriaIds] = useState([]);
  const [imagenUrl, setImagenUrl] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;

    listarEditoriales()
      .then((datos) => {
        if (!activo) return;
        setEditoriales(datos);
        setEditorialId((actual) => actual || (datos[0]?.id ? String(datos[0].id) : ''));
      })
      .catch((error) => {
        if (activo) {
          alert(error?.message || 'No se pudieron cargar las editoriales.');
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  const limpiarFormulario = () => {
    setLibroId('');
    setTitulo('');
    setAutor('');
    setPrecio('');
    setDetalle('');
    setStock('10');
    setDescuento('0');
    setCategoriaIds([]);
    setImagenUrl('');
    setEditorialId(editoriales[0]?.id ? String(editoriales[0].id) : '');
  };

  const manejarGuardar = async (e) => {
    e.preventDefault();

    if (!editorialId) {
      alert('Selecciona una editorial. Si no hay ninguna, créala desde el backend.');
      return;
    }

    const payload = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      precio: Number(precio),
      stock: Number(stock || 0),
      detalle: detalle.trim() || `Sinopsis de ${titulo.trim()}`,
      descuento: Number(descuento || 0),
      editorialId: Number(editorialId),
      categoriaIds: categoriaIds.map(Number),
      imagenesUrls: imagenUrl.trim() ? [imagenUrl.trim()] : []
    };

    setGuardando(true);
    try {
      if (libroId === '') {
        await crearLibro(payload);
        alert('Libro agregado exitosamente.');
      } else {
        await actualizarLibro(libroId, payload);
        alert('Libro editado exitosamente.');
      }
      await recargarCatalogo();
      limpiarFormulario();
    } catch (error) {
      alert(error?.message || 'No se pudo guardar el libro.');
    } finally {
      setGuardando(false);
    }
  };

  const seleccionarEditar = (libro) => {
    setLibroId(libro.id);
    setTitulo(libro.titulo);
    setAutor(libro.autor);
    setPrecio(libro.precioBase ?? libro.precio);
    setDetalle(libro.detalle || '');
    setStock(String(libro.stock ?? 0));
    setDescuento(String(libro.descuento ?? 0));
    setEditorialId(libro.editorialId ? String(libro.editorialId) : '');
    setCategoriaIds(libro.categoriaIds || []);
    setImagenUrl(libro.imagen || '');
  };

  const eliminar = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este libro?')) return;

    try {
      await eliminarLibro(id);
      await recargarCatalogo();
      alert('Libro eliminado.');
    } catch (error) {
      alert(error?.message || 'No se pudo eliminar el libro.');
    }
  };

  const librosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (texto === '') return libros;
    return libros.filter((libro) =>
      `${libro.titulo} ${libro.autor} ${libro.editorial}`.toLowerCase().includes(texto)
    );
  }, [libros, busqueda]);

  return (
    <>
      <AdminForm
        libroId={libroId}
        titulo={titulo}
        setTitulo={setTitulo}
        autor={autor}
        setAutor={setAutor}
        precio={precio}
        setPrecio={setPrecio}
        detalle={detalle}
        setDetalle={setDetalle}
        stock={stock}
        setStock={setStock}
        descuento={descuento}
        setDescuento={setDescuento}
        editorialId={editorialId}
        setEditorialId={setEditorialId}
        categoriaIds={categoriaIds}
        setCategoriaIds={setCategoriaIds}
        imagenUrl={imagenUrl}
        setImagenUrl={setImagenUrl}
        editoriales={editoriales}
        categorias={categorias}
        onSubmit={manejarGuardar}
        onCancelar={limpiarFormulario}
      />

      {guardando && <p className="text-muted small">Guardando cambios...</p>}

      <div className="card p-4 shadow-sm">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <h2 className="h4 mb-0">Inventario de Libros</h2>
          <input
            type="search"
            className="form-control w-auto"
            placeholder="Buscar en el inventario..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        {librosFiltrados.length === 0 ? (
          <p className="text-center text-muted mb-0">No hay libros que coincidan.</p>
        ) : (
          <div id="lista-inventario" className="list-group">
            {librosFiltrados.map((libro) => (
              <div
                key={libro.id}
                className="item-carrito list-group-item d-flex justify-content-between align-items-center"
              >
                <div className="info-item me-3">
                  <h3 className="h6 mb-1">{libro.titulo}</h3>
                  <p className="mb-1">{libro.autor}</p>
                  {libro.detalle && (
                    <p className="text-muted small mb-1">{libro.detalle}</p>
                  )}
                  <p className="precio mb-0">
                    ${Number(libro.precio).toLocaleString('es-CL')}
                    {libro.descuento > 0 && (
                      <span className="badge bg-warning text-dark ms-2">-{libro.descuento}%</span>
                    )}
                    <span className="badge bg-secondary ms-2">Stock: {libro.stock}</span>
                    {libro.editorial && (
                      <span className="badge bg-info text-dark ms-2">{libro.editorial}</span>
                    )}
                    {(libro.categorias || []).map((categoria) => (
                      <span key={categoria} className="badge bg-secondary ms-2">{categoria}</span>
                    ))}
                  </p>
                </div>
                <div className="text-end text-nowrap">
                  <button
                    className="btn btn-warning btn-sm btn-editar me-2"
                    onClick={() => seleccionarEditar(libro)}
                  >
                    Editar
                  </button>
                  <button
                    className="btn btn-danger btn-sm btn-eliminar-admin eliminar-item"
                    onClick={() => eliminar(libro.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

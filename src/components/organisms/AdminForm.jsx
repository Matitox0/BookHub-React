import FormField from '../molecules/FormField';

export default function AdminForm({
  libroId,
  titulo, setTitulo,
  autor, setAutor,
  precio, setPrecio,
  detalle, setDetalle,
  stock, setStock,
  descuento, setDescuento,
  editorialId, setEditorialId,
  categoriaIds, setCategoriaIds,
  imagenUrl, setImagenUrl,
  editoriales = [],
  categorias = [],
  onSubmit,
  onCancelar
}) {
  const esEdicion = libroId !== '';
  const seleccionadas = categoriaIds || [];

  const manejarCategorias = (e) => {
    if (!setCategoriaIds) return;
    const valores = Array.from(e.target.selectedOptions, (opcion) => Number(opcion.value));
    setCategoriaIds(valores);
  };

  return (
    <div className="row justify-content-center mb-4">
      <div className="col-12 col-md-10 col-lg-8">
        <div className="card p-4 shadow-sm">
          <h2 id="tituloAdmin" className="h4">{esEdicion ? 'Editar Libro' : 'Agregar Nuevo Libro'}</h2>
          <form id="formularioAdmin" onSubmit={onSubmit}>
            <div className="row">
              <div className="col-md-6">
                <FormField
                  label="Título:"
                  id="tituloLibro"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <FormField
                  label="Autor:"
                  id="autorLibro"
                  value={autor}
                  onChange={(e) => setAutor(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <FormField
                  label="Precio:"
                  id="precioLibro"
                  type="number"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <FormField
                  label="Stock:"
                  id="stockLibro"
                  type="number"
                  value={stock ?? ''}
                  onChange={(e) => setStock && setStock(e.target.value)}
                  placeholder="10"
                />
              </div>
              <div className="col-md-4">
                <FormField
                  label="Descuento (%):"
                  id="descuentoLibro"
                  type="number"
                  value={descuento ?? ''}
                  onChange={(e) => setDescuento && setDescuento(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="col-md-6">
                <div className="campo-form mb-3">
                  <label htmlFor="editorialLibro" className="form-label">Editorial:</label>
                  <select
                    id="editorialLibro"
                    className="form-select"
                    value={editorialId ?? ''}
                    onChange={(e) => setEditorialId && setEditorialId(e.target.value)}
                  >
                    <option value="">-- Selecciona una editorial --</option>
                    {editoriales.map((editorial) => (
                      <option key={editorial.id} value={editorial.id}>
                        {editorial.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-md-6">
                <div className="campo-form mb-3">
                  <label htmlFor="categoriasLibro" className="form-label">Categorías:</label>
                  <select
                    id="categoriasLibro"
                    className="form-select"
                    multiple
                    size={Math.min(4, Math.max(2, categorias.length))}
                    value={seleccionadas}
                    onChange={manejarCategorias}
                  >
                    {categorias.map((categoria) => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nombre}
                      </option>
                    ))}
                  </select>
                  <div className="form-text">Usa Ctrl/Cmd para seleccionar más de una.</div>
                </div>
              </div>
              <div className="col-12">
                <div className="campo-form mb-3">
                  <label htmlFor="detalleLibro" className="form-label">Sinopsis / detalle:</label>
                  <textarea
                    id="detalleLibro"
                    className="form-control"
                    rows={3}
                    value={detalle ?? ''}
                    onChange={(e) => setDetalle && setDetalle(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-12">
                <FormField
                  label="URL de la portada:"
                  id="imagenLibro"
                  value={imagenUrl ?? ''}
                  onChange={(e) => setImagenUrl && setImagenUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              {esEdicion ? 'Guardar Cambios' : 'Agregar Libro'}
            </button>
            {esEdicion && (
              <button
                type="button"
                id="btnCancelarEdicion"
                className="btn btn-secondary ms-2"
                onClick={onCancelar}
              >
                Cancelar Edición
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

import { apiRequest } from './apiClient.js';

// ===================== MAPPERS =====================
// El backend usa nombres como idLibros, detalle o precioFinal. La interfaz
// trabaja con un modelo más simple (id, descripcion, precio, categoria...).

export const mapLibro = (libro) => {
  const precioBase = Number(libro.precio || 0);
  const descuento = Number(libro.descuento || 0);
  const precioFinal = Number(
    libro.precioFinal ?? Math.round(precioBase * (100 - descuento) / 100)
  );

  return {
    id: libro.idLibros,
    idLibros: libro.idLibros,
    titulo: libro.titulo,
    autor: libro.autor,
    precio: precioFinal,
    precioBase,
    precioOriginal: precioBase,
    precioFinal,
    descuento,
    stock: Number(libro.stock || 0),
    detalle: libro.detalle || '',
    descripcion: libro.detalle || '',
    editorialId: libro.editorial?.idEditorial ?? null,
    editorial: libro.editorial?.nombre || '',
    categoriaIds: (libro.categorias || []).map((c) => c.idCategorias),
    categorias: (libro.categorias || []).map((c) => c.nombre),
    categoria: (libro.categorias || [])[0]?.nombre || 'Sin categoría',
    imagenes: (libro.imagenes || []).map((i) => i.url),
    imagen: (libro.imagenes || [])[0]?.url || ''
  };
};

export const mapCategoria = (categoria) => ({
  id: categoria.idCategorias,
  nombre: categoria.nombre
});

export const mapEditorial = (editorial) => ({
  id: editorial.idEditorial,
  nombre: editorial.nombre
});

export const mapPedido = (pedido) => ({
  id: pedido.idPedidos,
  idPedidos: pedido.idPedidos,
  nroOrden: pedido.nroOrden,
  cliente: pedido.clienteNombre,
  correo: pedido.clienteCorreo,
  fecha: pedido.fecha ? String(pedido.fecha).slice(0, 10) : '',
  fechaCompleta: pedido.fecha,
  estado: pedido.estado?.nombre || '',
  idEstado: pedido.estado?.idEstado,
  metodoPago: pedido.metodoPago?.nombre || '',
  total: Number(pedido.total || 0),
  direccion: pedido.envio?.direccion?.calleNumero || '',
  comuna: pedido.envio?.direccion?.comuna?.nombre || '',
  items: (pedido.detalles || []).map((detalle) => ({
    idLibro: detalle.libro?.idLibros,
    titulo: detalle.titulo,
    cantidad: detalle.cantidad,
    precio: detalle.precio
  }))
});

// Convierte un libro de la interfaz al DTO que espera el backend.
export const payloadLibro = (libro, overrides = {}) => ({
  titulo: libro.titulo,
  autor: libro.autor,
  precio: Number(libro.precioBase ?? libro.precio ?? 0),
  stock: Number(libro.stock ?? 0),
  detalle: libro.detalle || libro.descripcion || '',
  descuento: Number(libro.descuento ?? 0),
  editorialId: Number(libro.editorialId),
  categoriaIds: (libro.categoriaIds || []).map(Number),
  imagenesUrls: libro.imagen ? [libro.imagen] : (libro.imagenes || []),
  ...overrides
});

// ===================== LIBROS (CRUD) =====================

export const listarLibros = async () => {
  const datos = await apiRequest('/libros', { auth: false });
  return (datos || []).map(mapLibro);
};

export const crearLibro = async (datos) => {
  const creado = await apiRequest('/libros', { method: 'POST', body: datos });
  return mapLibro(creado);
};

export const actualizarLibro = async (id, datos) => {
  const actualizado = await apiRequest(`/libros/${id}`, { method: 'PUT', body: datos });
  return mapLibro(actualizado);
};

export const eliminarLibro = async (id) => {
  await apiRequest(`/libros/${id}`, { method: 'DELETE' });
};

// ===================== CATEGORÍAS =====================

export const listarCategorias = async () => {
  const datos = await apiRequest('/categorias', { auth: false });
  return (datos || []).map(mapCategoria);
};

export const crearCategoria = async (nombre) => {
  const creada = await apiRequest('/categorias', {
    method: 'POST',
    body: { nombre: String(nombre).trim() }
  });
  return mapCategoria(creada);
};

export const eliminarCategoria = async (id) => {
  await apiRequest(`/categorias/${id}`, { method: 'DELETE' });
};

// ===================== EDITORIALES =====================

export const listarEditoriales = async () => {
  const datos = await apiRequest('/editoriales', { auth: false });
  return (datos || []).map(mapEditorial);
};

export const crearEditorial = async (nombre) => {
  const creada = await apiRequest('/editoriales', {
    method: 'POST',
    body: { nombre: String(nombre).trim() }
  });
  return mapEditorial(creada);
};

// ===================== PEDIDOS =====================

export const listarPedidos = async () => {
  const datos = await apiRequest('/pedidos');
  return (datos || []).map(mapPedido);
};

export const crearPedido = async (datos) => {
  const creado = await apiRequest('/pedidos', { method: 'POST', body: datos });
  return mapPedido(creado);
};

export const actualizarEstadoPedido = async (id, idEstado) => {
  const actualizado = await apiRequest(
    `/pedidos/${id}/estado?idEstado=${encodeURIComponent(idEstado)}`,
    { method: 'PUT' }
  );
  return mapPedido(actualizado);
};

export const eliminarPedido = async (id) => {
  await apiRequest(`/pedidos/${id}`, { method: 'DELETE' });
};

// ===================== CATÁLOGOS AUXILIARES =====================

export const listarMetodosPago = async () => {
  const datos = await apiRequest('/catalogos/metodos-pago', { auth: false });
  return (datos || []).map((m) => ({ id: m.idMetodoPago, nombre: m.nombre }));
};

export const listarEstados = async () => {
  const datos = await apiRequest('/catalogos/estados', { auth: false });
  return (datos || []).map((e) => ({ id: e.idEstado, nombre: e.nombre }));
};

export const listarRegiones = async () => {
  const datos = await apiRequest('/catalogos/regiones', { auth: false });
  return (datos || []).map((r) => ({ id: r.idRegion, nombre: r.nombre }));
};

export const listarComunas = async (idRegion) => {
  const datos = await apiRequest(`/catalogos/regiones/${idRegion}/comunas`, { auth: false });
  return (datos || []).map((c) => ({
    id: c.idComuna,
    nombre: c.nombre,
    idRegion: c.idRegion ?? c.region?.idRegion
  }));
};

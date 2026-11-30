import { useState } from 'react';
import MainLayout from '../components/templates/MainLayout';
import BookGrid from '../components/organisms/BookGrid';

export default function Categorias({ libros, categorias = [], alAgregarAlCarrito, usuarioLogueado }) {
  const [seleccionada, setSeleccionada] = useState('');

  // El backend ya entrega precioFinal y descuento calculados.
  const librosConOferta = libros;
  const librosFiltrados = seleccionada
    ? librosConOferta.filter((libro) => (libro.categorias || []).includes(seleccionada))
    : librosConOferta;

  const contarLibros = (categoria) =>
    libros.filter((libro) => (libro.categorias || []).includes(categoria)).length;

  return (
    <MainLayout usuarioLogueado={usuarioLogueado}>
      <main className="container">
        <h1 className="my-4">Categorías</h1>

        <div className="d-flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            className={`btn ${seleccionada === '' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setSeleccionada('')}
          >
            Todas ({libros.length})
          </button>
          {categorias.map((categoria) => (
            <button
              key={categoria.id}
              type="button"
              className={`btn ${seleccionada === categoria.nombre ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setSeleccionada(categoria.nombre)}
            >
              {categoria.nombre} ({contarLibros(categoria.nombre)})
            </button>
          ))}
        </div>

        <p className="fw-bold">
          {seleccionada ? `Categoría: ${seleccionada} — ` : ''}
          Resultados: {librosFiltrados.length} libros
        </p>

        {librosFiltrados.length === 0 ? (
          <p className="text-muted">No hay libros en esta categoría.</p>
        ) : (
          <BookGrid libros={librosFiltrados} alAgregarAlCarrito={alAgregarAlCarrito} />
        )}
      </main>
    </MainLayout>
  );
}

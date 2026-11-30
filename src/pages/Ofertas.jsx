import MainLayout from '../components/templates/MainLayout';
import BookGrid from '../components/organisms/BookGrid';

export default function Ofertas({ libros, alAgregarAlCarrito, usuarioLogueado }) {
  // Una oferta es un libro con descuento mayor que cero. El backend ya
  // devuelve precioFinal y descuento.
  const librosOferta = libros.filter((libro) => Number(libro.descuento) > 0);

  return (
    <MainLayout usuarioLogueado={usuarioLogueado}>
      <main className="container">
        <h1 className="my-4">Ofertas</h1>

        <p className="fw-bold text-danger">
          Resultados: {librosOferta.length} libros en oferta
        </p>

        {librosOferta.length === 0 ? (
          <p className="text-muted">No hay ofertas activas por el momento.</p>
        ) : (
          <BookGrid libros={librosOferta} alAgregarAlCarrito={alAgregarAlCarrito} />
        )}
      </main>
    </MainLayout>
  );
}

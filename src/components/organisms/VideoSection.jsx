/**
 * Sección con un video embebido de YouTube.
 * Usa youtube-nocookie para no cargar cookies de seguimiento hasta la reproducción.
 */
export default function VideoSection({
  videoId = 'SKVcQnyEIT8',
  titulo = 'La magia de los libros',
  descripcion = 'Un homenaje a las librerías y a la lectura: miles de historias esperando en cada estantería.'
}) {
  return (
    <section
      id="video-bookhub"
      className="my-5"
      aria-labelledby="video-bookhub-titulo"
    >
      <div className="row justify-content-center">
        <div className="col-12 col-lg-9">
          <h2 id="video-bookhub-titulo" className="h3 text-center mb-2">
            {titulo}
          </h2>
          <p className="text-center text-muted mb-4">{descripcion}</p>
          <div className="ratio ratio-16x9 shadow-sm rounded overflow-hidden">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title={titulo}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}

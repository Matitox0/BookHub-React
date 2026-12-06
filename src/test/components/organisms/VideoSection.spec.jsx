import { render, screen } from '@testing-library/react';
import VideoSection from '../../../components/organisms/VideoSection';

describe('VideoSection Component', () => {
  it('renderiza el título, la descripción y el iframe con el video indicado', () => {
    render(
      <VideoSection
        videoId="SKVcQnyEIT8"
        titulo="La magia de los libros"
        descripcion="Un homenaje a las librerías."
      />
    );

    expect(screen.getByRole('heading', { name: 'La magia de los libros' })).toBeTruthy();
    expect(screen.getByText('Un homenaje a las librerías.')).toBeTruthy();

    const iframe = screen.getByTitle('La magia de los libros');
    expect(iframe.getAttribute('src')).toContain('/embed/SKVcQnyEIT8');
    expect(iframe.getAttribute('loading')).toBe('lazy');
  });

  it('usa el video por defecto cuando no se entrega videoId', () => {
    render(<VideoSection />);

    const iframe = screen.getByTitle('La magia de los libros');
    expect(iframe.getAttribute('src')).toContain('SKVcQnyEIT8');
  });
});

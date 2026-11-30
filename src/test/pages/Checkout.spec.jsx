import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Checkout from '../../pages/Checkout';

const respuestaJson = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: '',
  json: async () => body
});

describe('Checkout', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem('bookhub_token', 'test-access-token');
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('registra el pedido en la API con los ids del carrito y limpia el carrito al confirmar', async () => {
    const setCarrito = jasmine.createSpy('setCarrito');
    let solicitudPedido;
    spyOn(window, 'fetch').and.callFake(async (url, options = {}) => {
      if (url.endsWith('/catalogos/metodos-pago')) {
        return respuestaJson([{ idMetodoPago: 3, nombre: 'Transferencia Bancaria' }]);
      }
      if (url.endsWith('/catalogos/regiones')) {
        return respuestaJson([{ idRegion: 5, nombre: 'Región Metropolitana' }]);
      }
      if (url.endsWith('/catalogos/regiones/5/comunas')) {
        return respuestaJson([{ idComuna: 8, nombre: 'Santiago', region: { idRegion: 5 } }]);
      }
      if (url.endsWith('/pedidos') && options.method === 'POST') {
        solicitudPedido = JSON.parse(options.body);
        return respuestaJson({
          idPedidos: 12,
          nroOrden: 'BH-12',
          clienteNombre: 'Ana Pérez',
          clienteCorreo: 'ana@example.cl',
          total: 10000,
          estado: { idEstado: 1, nombre: 'Pendiente' },
          metodoPago: { idMetodoPago: 3, nombre: 'Transferencia Bancaria' },
          envio: { direccion: { calleNumero: 'Av. Central 123', comuna: { nombre: 'Santiago' } } },
          detalles: []
        }, 201);
      }
      throw new Error(`Solicitud inesperada: ${url}`);
    });

    render(
      <MemoryRouter initialEntries={['/checkout']}>
        <Routes>
          <Route path="/checkout" element={
            <Checkout
              usuarioLogueado={{ nombre: 'Ana Pérez', email: 'ana@example.cl', rol: 'cliente' }}
              carrito={[{ id: 9, idLibros: 9, titulo: 'Libro de prueba', autor: 'Autora', precio: 10000, cantidad: 1 }]}
              setCarrito={setCarrito}
            />
          } />
          <Route path="/pago-exitoso" element={<p>Pedido registrado</p>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('Calle y número'), { target: { value: 'Av. Central 123' } });
    await screen.findByRole('option', { name: 'Región Metropolitana' });
    fireEvent.change(screen.getByLabelText('Región'), { target: { value: '5' } });
    await screen.findByRole('option', { name: 'Santiago' });
    fireEvent.change(screen.getByLabelText('Comuna'), { target: { value: '8' } });

    fireEvent.submit(screen.getByRole('button', { name: /Confirmar pedido/ }).closest('form'));

    await screen.findByText('Pedido registrado');
    expect(solicitudPedido).toEqual(jasmine.objectContaining({
      idMetodoPago: 3,
      clienteNombre: 'Ana Pérez',
      clienteCorreo: 'ana@example.cl',
      calleNumero: 'Av. Central 123',
      idComuna: 8,
      detalles: [{ idLibro: 9, cantidad: 1 }]
    }));
    expect(setCarrito).toHaveBeenCalledWith([]);
  });
});

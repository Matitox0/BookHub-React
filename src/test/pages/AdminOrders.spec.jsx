import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdminOrders from '../../pages/admin/AdminOrders';

const respuestaJson = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: '',
  json: async () => body
});

const pedidoDto = (estado = { idEstado: 1, nombre: 'Pendiente' }) => ({
  idPedidos: 4,
  nroOrden: 'BH-4',
  clienteNombre: 'Ana Pérez',
  clienteCorreo: 'ana@example.cl',
  fecha: '2026-11-30T12:00:00',
  total: 9500,
  estado,
  detalles: [{ titulo: 'Libro', cantidad: 1, precio: 9500 }]
});

describe('AdminOrders', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem('bookhub_token', 'test-admin-token');
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('carga pedidos, actualiza su estado y elimina mediante la API', async () => {
    let estadoActualizado = false;
    let pedidoEliminado = false;
    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(window, 'fetch').and.callFake(async (url, options = {}) => {
      if (url.endsWith('/pedidos/4') && options.method === 'DELETE') {
        pedidoEliminado = true;
        return { ok: true, status: 204, statusText: '', json: async () => null };
      }
      if (url.endsWith('/pedidos/4/estado?idEstado=2') && options.method === 'PUT') {
        estadoActualizado = true;
        return respuestaJson(pedidoDto({ idEstado: 2, nombre: 'Pagado' }));
      }
      if (url.endsWith('/pedidos')) {
        return respuestaJson([pedidoDto(estadoActualizado
          ? { idEstado: 2, nombre: 'Pagado' }
          : undefined)]);
      }
      if (url.endsWith('/catalogos/estados')) {
        return respuestaJson([
          { idEstado: 1, nombre: 'Pendiente' },
          { idEstado: 2, nombre: 'Pagado' }
        ]);
      }
      throw new Error(`Solicitud inesperada: ${url}`);
    });

    render(<AdminOrders />);
    await screen.findByText('BH-4');

    fireEvent.change(screen.getByLabelText('Cambiar estado de BH-4'), { target: { value: '2' } });
    await waitFor(() => expect(estadoActualizado).toBe(true));
    await waitFor(() => expect(screen.getByText('Pagado', { selector: 'span.badge' })).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    await waitFor(() => expect(pedidoEliminado).toBe(true));
    await screen.findByText('Todavía no hay pedidos registrados.');
  });
});

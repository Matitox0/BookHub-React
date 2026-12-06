import { cerrarSesion, validarSesion } from '../../service/authService';
import { getStoredUser, getToken, saveSession } from '../../service/apiClient';

describe('validarSesion al cerrar sesión', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('no restaura la sesión si el usuario cierra sesión mientras /auth/me está en vuelo', async () => {
    saveSession({
      token: 'token-vigente',
      refreshToken: 'refresh-vigente',
      idUsuario: 3,
      nombre: 'Cliente Demo',
      email: 'cliente@example.cl',
      rol: 'cliente'
    });

    let resolverPeticion;
    spyOn(window, 'fetch').and.callFake((url) => {
      expect(String(url)).toContain('/auth/me');
      return new Promise((resolve) => {
        resolverPeticion = () =>
          resolve({
            ok: true,
            status: 200,
            json: async () => ({
              token: 'token-renovado',
              refreshToken: 'refresh-renovado',
              idUsuario: 3,
              nombre: 'Cliente Demo',
              email: 'cliente@example.cl',
              rol: 'cliente'
            })
          });
      });
    });

    const validacion = validarSesion();
    expect(typeof resolverPeticion).toBe('function');

    cerrarSesion();
    resolverPeticion();

    const usuario = await validacion;

    expect(usuario).toBeNull();
    expect(getToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });
});

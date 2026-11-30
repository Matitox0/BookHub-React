import {
  clearSession,
  getRefreshToken,
  getStoredUser,
  getToken,
  hasSession,
  saveSession
} from '../../service/apiClient.js';

describe('sesión del API client', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('persiste el JWT y el perfil en sessionStorage y los elimina al cerrar sesión', () => {
    saveSession({
      token: 'access',
      refreshToken: 'refresh',
      idUsuario: 7,
      nombre: 'Cliente Demo',
      email: 'cliente@example.cl',
      rol: 'cliente'
    });

    expect(hasSession()).toBeTrue();
    expect(getToken()).toBe('access');
    expect(getRefreshToken()).toBe('refresh');
    expect(getStoredUser().rol).toBe('cliente');
    expect(localStorage.length).toBe(0);

    clearSession();
    expect(hasSession()).toBeFalse();
    expect(getStoredUser()).toBeNull();
  });
});

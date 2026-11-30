import {
  apiRequest,
  saveSession,
  clearSession,
  getStoredUser,
  hasSession
} from './apiClient.js';

// Se mantiene el correo del administrador sembrado por el backend para que
// los tests y la interfaz puedan reconocer el rol sin depender del email.
export const ADMIN_EMAIL = 'admin@bookhub.cl';

// Acepta tanto el objeto de sesión que devuelve el backend como un email
// antiguo (compatibilidad con pruebas y componentes aislados).
export const esAdmin = (usuario) => {
  if (!usuario) return false;
  if (typeof usuario === 'string') return usuario === ADMIN_EMAIL;
  return usuario.rol === 'admin';
};

export const esVendedor = (usuario) => {
  if (!usuario || typeof usuario === 'string') return false;
  return usuario.rol === 'vendedor';
};

export const obtenerSesion = () => (hasSession() ? getStoredUser() : null);

export const iniciarSesion = async (email, clave) => {
  const datos = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, clave },
    auth: false
  });
  return saveSession(datos);
};

export const registrarUsuario = async ({ nombre, email, clave, generoFavorito }) => {
  const datos = await apiRequest('/auth/register', {
    method: 'POST',
    body: { nombre, email, clave, generoFavorito },
    auth: false
  });
  return saveSession(datos);
};

export const cerrarSesion = () => {
  clearSession();
};

// Revalida el token contra el backend al recargar la página. Si el backend no
// responde, conserva la sesión guardada para no expulsar al usuario por un
// problema de red temporal.
export const validarSesion = async () => {
  if (!hasSession()) return null;

  try {
    const datos = await apiRequest('/auth/me');
    return saveSession(datos);
  } catch (error) {
    if (error?.status === 401) {
      clearSession();
      return null;
    }
    return getStoredUser();
  }
};

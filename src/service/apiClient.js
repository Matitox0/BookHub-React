// Cliente HTTP central para comunicarse con el backend Spring Boot.
//
// La URL se toma de window.__BOOKHUB_API_URL__, que index.html rellena con la
// variable de entorno VITE_API_URL durante el build. Si no está definida se usa
// el backend local. Así el mismo código funciona en desarrollo y en Render.

const DEFAULT_API_URL = 'http://localhost:8080/api/v1';

const resolverApiUrl = () => {
  if (
    typeof window !== 'undefined' &&
    typeof window.__BOOKHUB_API_URL__ === 'string' &&
    window.__BOOKHUB_API_URL__.trim() !== ''
  ) {
    return window.__BOOKHUB_API_URL__.trim().replace(/\/+$/, '');
  }
  return DEFAULT_API_URL;
};

export const API_URL = resolverApiUrl();

const TOKEN_KEY = 'bookhub_token';
const REFRESH_KEY = 'bookhub_refresh_token';
const USER_KEY = 'bookhub_user';

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export const getStoredUser = () => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const hasSession = () => Boolean(getToken());

export const saveSession = (data) => {
  if (!data || !data.token) return null;

  localStorage.setItem(TOKEN_KEY, data.token);
  if (data.refreshToken) {
    localStorage.setItem(REFRESH_KEY, data.refreshToken);
  }

  const usuario = {
    idUsuario: data.idUsuario,
    nombre: data.nombre,
    email: data.email,
    rol: data.rol,
    generoFavorito: data.generoFavorito || ''
  };
  localStorage.setItem(USER_KEY, JSON.stringify(usuario));
  return usuario;
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
};

let refreshPromise = null;

const renovarToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new ApiError('Sesión expirada. Vuelve a iniciar sesión.', 401);
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const respuesta = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });

      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok || !datos?.token) {
        clearSession();
        throw new ApiError(
          datos?.error || datos?.message || 'La sesión expiró. Vuelve a iniciar sesión.',
          respuesta.status,
          datos
        );
      }

      saveSession(datos);
      return datos.token;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

export const apiRequest = async (path, options = {}) => {
  const {
    method = 'GET',
    body,
    auth = true,
    reintentar = true,
    headers: extraHeaders = {}
  } = options;

  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders
  };

  const token = getToken();
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  // Si el access token expiró, se renueva una vez y se repite la petición.
  if (respuesta.status === 401 && auth && reintentar && getRefreshToken()) {
    try {
      await renovarToken();
      return await apiRequest(path, { ...options, reintentar: false });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      clearSession();
    }
  }

  if (respuesta.status === 204) {
    return null;
  }

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    if (respuesta.status === 401 && auth) {
      clearSession();
    }
    throw new ApiError(
      datos?.error || datos?.message || datos?.detail || `Error HTTP ${respuesta.status}`,
      respuesta.status,
      datos
    );
  }

  return datos;
};

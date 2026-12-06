// Cliente HTTP central para comunicarse con el backend Spring Boot.
//
// La URL se toma de window.__BOOKHUB_API_URL__, que index.html rellena con la
// variable de entorno VITE_API_URL durante el build. Si no está definida se usa
// el backend local. Así el mismo código funciona en desarrollo y en Render.

const DEFAULT_API_URL = 'http://localhost:8080/api/v1';

// Render (plan free) duerme el backend por inactividad y el primer request
// puede tardar más de un minuto en despertarlo. Sin timeout, `fetch` queda
// pendiente y la interfaz se ve "colgada" para siempre.
const DEFAULT_TIMEOUT_MS = 120000;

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

// Época de la sesión: cambia cada vez que se cierra sesión. Permite descartar
// respuestas en vuelo (validaciones o refresh) que, al llegar tarde, podrían
// restaurar una sesión que el usuario ya cerró.
let sessionEpoch = 0;
export const getSessionEpoch = () => sessionEpoch;

// Conserva sesiones de versiones previas y deja de persistir JWT en localStorage.
for (const key of [TOKEN_KEY, REFRESH_KEY, USER_KEY]) {
  const legacyValue = localStorage.getItem(key);
  if (!sessionStorage.getItem(key) && legacyValue) {
    sessionStorage.setItem(key, legacyValue);
  }
  localStorage.removeItem(key);
}

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

// Ejecuta fetch con un límite de tiempo y traduce los fallos de red a
// mensajes entendibles para el usuario.
const fetchConTimeout = async (url, options, timeoutMs) => {
  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    return await fetch(url, controller ? { ...options, signal: controller.signal } : options);
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new ApiError(
        'El servidor tardó demasiado en responder. Si estaba dormido, espera unos segundos y pulsa "Reintentar".',
        0
      );
    }
    if (error instanceof TypeError) {
      throw new ApiError(
        'No se pudo conectar con el backend. Revisa tu conexión o que el servidor esté en línea.',
        0
      );
    }
    throw error;
  } finally {
    if (timer) clearTimeout(timer);
  }
};

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const getRefreshToken = () => sessionStorage.getItem(REFRESH_KEY);

export const getStoredUser = () => {
  const raw = sessionStorage.getItem(USER_KEY);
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

  sessionStorage.setItem(TOKEN_KEY, data.token);
  if (data.refreshToken) {
    sessionStorage.setItem(REFRESH_KEY, data.refreshToken);
  }

  const usuario = {
    idUsuario: data.idUsuario,
    nombre: data.nombre,
    email: data.email,
    rol: data.rol,
    generoFavorito: data.generoFavorito || ''
  };
  sessionStorage.setItem(USER_KEY, JSON.stringify(usuario));
  return usuario;
};

export const clearSession = () => {
  sessionEpoch += 1;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(USER_KEY);
};

let refreshPromise = null;

const renovarToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new ApiError('Sesión expirada. Vuelve a iniciar sesión.', 401);
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const epochAlIniciar = getSessionEpoch();
      const respuesta = await fetchConTimeout(
        `${API_URL}/auth/refresh`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        },
        DEFAULT_TIMEOUT_MS
      );

      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok || !datos?.token) {
        clearSession();
        throw new ApiError(
          datos?.error || datos?.message || 'La sesión expiró. Vuelve a iniciar sesión.',
          respuesta.status,
          datos
        );
      }

      // Si el usuario cerró sesión mientras se renovaba el token, no se
      // restaura la sesión.
      if (epochAlIniciar !== getSessionEpoch()) {
        throw new ApiError('Sesión cerrada. Vuelve a iniciar sesión.', 401);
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
    timeoutMs = DEFAULT_TIMEOUT_MS,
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

  const respuesta = await fetchConTimeout(
    `${API_URL}${path}`,
    {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    },
    timeoutMs
  );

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

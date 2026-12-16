// Comunicación del frontend con la API. El navegador NUNCA se conecta directo a MongoDB:
// todas las peticiones pasan por la API, que es la única que tiene la cadena de conexión.

// Nombre con el que se guarda el token de sesión en el navegador (localStorage)
const TOKEN_KEY = 'intelipro_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// Envía una petición a la API con el token de sesión y regresa la respuesta en JSON.
// Si la API responde con error, lanza ese mensaje para mostrarlo en pantalla.
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const auth = token ?? getStoredToken();
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = `Bearer ${auth}`;

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Error HTTP ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return data;
}

// Da formato de pesos mexicanos: 1234.5 -> $1,234.50
export function formatMXN(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(Number(value || 0));
}

// Da formato de fecha y hora en español de México
export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

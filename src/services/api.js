// Única puerta a la API: todas las peticiones pasan por request().
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1';

// Error con el código HTTP, para que cada página decida qué mensaje enseñar.
// status 0 = la API no responde (apagada o sin red).
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request(path, { method = 'GET', body } = {}) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new ApiError(0, 'No se pudo conectar con la API');
  }

  if (!response.ok) {
    // El cuerpo de error de Spring trae "message", pero puede no llegar: no contamos con él
    const data = await response.json().catch(() => ({}));
    throw new ApiError(response.status, data.message ?? '');
  }

  // 204 No Content (los DELETE) no trae cuerpo
  return response.status === 204 ? null : response.json();
}

// Arma "?type=TANK&heroId=1" sin los filtros vacíos
export function toQuery(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value);
    }
  });
  const text = query.toString();
  return text ? `?${text}` : '';
}

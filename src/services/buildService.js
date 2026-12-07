import { request, toQuery } from './api.js';

// Endpoint 7: GET /builds, con los filtros opcionales de tipo y héroe
export function getBuilds({ type, heroId } = {}) {
  return request(`/builds${toQuery({ type, heroId })}`);
}

// Endpoint 8
export function getBuild(id) {
  return request(`/builds/${id}`);
}

// Endpoint 9: crea un borrador
export function createBuild(build) {
  return request('/builds', { method: 'POST', body: build });
}

// Endpoint 13: reemplaza la build con todas sus secciones
export function updateBuild(id, build) {
  return request(`/builds/${id}`, { method: 'PUT', body: build });
}

// Endpoint 12: publicar (PUBLISHED) o volver a borrador (DRAFT)
export function changeBuildStatus(id, status) {
  return request(`/builds/${id}`, { method: 'PATCH', body: { status } });
}

// Endpoint 10
export function deleteBuild(id) {
  return request(`/builds/${id}`, { method: 'DELETE' });
}

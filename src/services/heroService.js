import { request, toQuery } from './api.js';

// Endpoint 1: GET /heroes, con el filtro opcional de rol
export function getHeroes({ role } = {}) {
  return request(`/heroes${toQuery({ role })}`);
}

// Endpoint 2
export function getHero(id) {
  return request(`/heroes/${id}`);
}

// Endpoint 6: las builds de un héroe
export function getHeroBuilds(id) {
  return request(`/heroes/${id}/builds`);
}

// Endpoint 11: resumen de sus builds
export function getHeroStats(id) {
  return request(`/heroes/${id}/stats`);
}

// Endpoint 3
export function createHero(hero) {
  return request('/heroes', { method: 'POST', body: hero });
}

// Endpoint 4
export function updateHero(id, hero) {
  return request(`/heroes/${id}`, { method: 'PUT', body: hero });
}

// Endpoint 5
export function deleteHero(id) {
  return request(`/heroes/${id}`, { method: 'DELETE' });
}

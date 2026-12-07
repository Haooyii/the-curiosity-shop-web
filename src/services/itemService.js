import { request, toQuery } from './api.js';

// Endpoint 14: GET /items, con el filtro opcional de categoría
export function getItems({ category } = {}) {
  return request(`/items${toQuery({ category })}`);
}

// Endpoint 15
export function getItem(id) {
  return request(`/items/${id}`);
}

// Endpoint 16
export function createItem(item) {
  return request('/items', { method: 'POST', body: item });
}

// Endpoint 17
export function updateItem(id, item) {
  return request(`/items/${id}`, { method: 'PUT', body: item });
}

// Endpoint 18
export function deleteItem(id) {
  return request(`/items/${id}`, { method: 'DELETE' });
}

// Escapa el texto que viene de la API antes de meterlo en HTML: evita que un título
// como "<img onerror=...>" se ejecute en la página (XSS).
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

// Quita tildes y mayúsculas para buscar: "Héroe" y "heroe" coinciden
export function normalize(text) {
  return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

// Lee una variable CSS (los colores están definidos una sola vez, en Sass)
export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

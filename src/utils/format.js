const dateFormat = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

// "2026-11-02T18:30:00" o "2024-08-23" → "2 nov 2026"
export function formatDate(isoText) {
  return dateFormat.format(new Date(isoText));
}

const numberFormat = new Intl.NumberFormat('es-ES');

// 6400 → "6400"; 12000 → "12.000"
export function formatNumber(value) {
  return numberFormat.format(value);
}

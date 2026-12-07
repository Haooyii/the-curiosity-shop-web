import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { cssVar } from '../utils/dom.js';
import { BUILD_TYPES, toCssName } from '../utils/labels.js';

// Chart.js solo incluye lo que se registra: así el paquete pesa menos
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

// Gráfico de barras con cuántas builds hay de cada tipo.
// buildsByType viene de la API: { GUN: 0, SPIRIT: 1, TANK: 1, HYBRID: 0 }
export function drawBuildTypeChart(canvas, buildsByType) {
  const types = Object.keys(BUILD_TYPES);
  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels: types.map((type) => BUILD_TYPES[type]),
      datasets: [{
        label: 'Builds',
        data: types.map((type) => buildsByType[type] ?? 0),
        backgroundColor: types.map((type) => cssVar(`--type-${toCssName(type)}`)),
        borderRadius: 8,
      }],
    },
    options: {
      indexAxis: 'y',
      maintainAspectRatio: false,
      animation: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 400 },
      plugins: { legend: { display: false } },
      scales: {
        x: { beginAtZero: true, ticks: { precision: 0, color: cssVar('--muted') }, grid: { color: cssVar('--border') } },
        y: { ticks: { color: cssVar('--text'), font: { weight: 600 } }, grid: { display: false } },
      },
    },
  });
}

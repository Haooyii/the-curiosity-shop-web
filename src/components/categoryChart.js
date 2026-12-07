import { ArcElement, Chart, DoughnutController, Legend, Tooltip } from 'chart.js';
import { cssVar } from '../utils/dom.js';
import { ITEM_CATEGORIES, toCssName } from '../utils/labels.js';

Chart.register(DoughnutController, ArcElement, Legend, Tooltip);

// Anillo con cuántos objetos de cada categoría tiene una build. counts: { WEAPON: 3, ... }
export function drawCategoryChart(canvas, counts) {
  const categories = Object.keys(ITEM_CATEGORIES);
  return new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: categories.map((category) => ITEM_CATEGORIES[category]),
      datasets: [{
        data: categories.map((category) => counts[category] ?? 0),
        backgroundColor: categories.map((category) => cssVar(`--cat-${toCssName(category)}`)),
        borderColor: cssVar('--card'),
        borderWidth: 3,
      }],
    },
    options: {
      maintainAspectRatio: false,
      cutout: '62%',
      animation: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 400 },
      plugins: {
        legend: { position: 'bottom', labels: { color: cssVar('--text'), padding: 16, usePointStyle: true } },
      },
    },
  });
}

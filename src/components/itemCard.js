import { escapeHtml } from '../utils/dom.js';
import { formatNumber } from '../utils/format.js';
import { renderItemIcon } from './itemIcon.js';

// Objeto en una rejilla: icono con borde de su categoría, nombre y precio
export function renderItemCard(item) {
  return `
    <a class="item-card" href="/objeto.html?id=${item.id}">
      ${renderItemIcon(item, 'md')}
      <span class="item-card__text">
        <span class="item-card__name">${escapeHtml(item.nameEs)}</span>
        <span class="item-card__en" lang="en">${escapeHtml(item.name)}</span>
      </span>
      <span class="price">${formatNumber(item.cost)}</span>
    </a>`;
}

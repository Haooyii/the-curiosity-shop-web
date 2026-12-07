import { escapeHtml } from '../utils/dom.js';
import { toCssName } from '../utils/labels.js';

// Icono de un objeto con el borde de su categoría. El nombre va en alt y title.
export function renderItemIcon(item, size = 'md') {
  const name = escapeHtml(item.nameEs);
  return `<img class="item-icon item-icon--${size} item-icon--${toCssName(item.category)}"
               src="${escapeHtml(item.imageUrl)}" alt="${name}" title="${name}" loading="lazy" />`;
}

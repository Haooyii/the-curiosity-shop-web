import { escapeHtml } from '../utils/dom.js';
import { BUILD_TYPES, toCssName } from '../utils/labels.js';
import { formatDate } from '../utils/format.js';
import { renderItemIcon } from './itemIcon.js';

const MAX_ICONS = 6;

// Los objetos de todas las secciones, sin repetir (en las secciones propias se pueden repetir)
function distinctItems(build) {
  const seen = new Map();
  build.sections.forEach((section) => {
    section.items.forEach((item) => seen.set(item.id, item));
  });
  return [...seen.values()];
}

// Una fila de build: héroe, título, tipo, fecha y algunos objetos. Toda la fila es un enlace.
export function renderBuildRow(build) {
  const items = distinctItems(build);
  const icons = items.slice(0, MAX_ICONS).map((item) => `<li>${renderItemIcon(item, 'sm')}</li>`).join('');
  const more = items.length > MAX_ICONS ? `<li class="build-row__more">+${items.length - MAX_ICONS}</li>` : '';
  const draft = build.status === 'DRAFT' ? '<span class="badge-draft">Borrador</span>' : '';

  return `
    <a class="build-row" href="/build.html?id=${build.id}">
      <img class="build-row__hero" src="${escapeHtml(build.heroImageUrl)}" alt="" width="64" height="64" loading="lazy" />
      <div class="build-row__main">
        <h3 class="build-row__title">${escapeHtml(build.title)} ${draft}</h3>
        <p class="build-row__meta">
          <span>${escapeHtml(build.heroName)}</span>
          <span class="type-badge type-badge--${toCssName(build.type)}">${BUILD_TYPES[build.type]}</span>
          <time datetime="${build.createdAt}">${formatDate(build.createdAt)}</time>
        </p>
      </div>
      <ul class="build-row__items" aria-label="${items.length} objetos">${icons}${more}</ul>
    </a>`;
}

import { initLayout } from '../layout.js';
import { getItem } from '../services/itemService.js';
import { getBuilds } from '../services/buildService.js';
import { renderBuildRow } from '../components/buildRow.js';
import { renderItemCard } from '../components/itemCard.js';
import { renderItemIcon } from '../components/itemIcon.js';
import { renderEmpty, renderLoading, renderNotFound, showError } from '../components/states.js';
import { escapeHtml } from '../utils/dom.js';
import { formatNumber } from '../utils/format.js';
import { ITEM_CATEGORIES, toCssName } from '../utils/labels.js';
import { getNumberParam } from '../utils/url.js';

initLayout('items');

const container = document.getElementById('item-detail');
const itemId = getNumberParam('id');

function usesItem(build, id) {
  return build.sections.some((section) => section.items.some((item) => item.id === id));
}

function renderRelated(title, items, emptyText) {
  const body = items.length === 0
    ? `<p class="muted">${emptyText}</p>`
    : `<div class="item-grid">${items.map(renderItemCard).join('')}</div>`;
  return `<section class="panel"><h2>${title}</h2>${body}</section>`;
}

function renderItem(item, builds) {
  const hasComponents = item.components.length > 0;
  return `
    <a class="back-link" href="/objetos.html">← Objetos</a>
    <section class="item-head cat--${toCssName(item.category)}">
      ${renderItemIcon(item, 'lg')}
      <div class="item-head__body">
        <span class="cat-pill">${ITEM_CATEGORIES[item.category]}</span>
        <h1>${escapeHtml(item.nameEs)}</h1>
        <p class="item-head__en" lang="en">${escapeHtml(item.name)}</p>
        <p class="item-head__description">${escapeHtml(item.description)}</p>
        <dl class="facts">
          <div><dt>Precio</dt><dd class="price">${formatNumber(item.cost)}</dd></div>
          ${hasComponents ? `<div><dt>Si ya tienes los componentes</dt><dd class="price">${formatNumber(item.upgradeCost)}</dd></div>` : ''}
        </dl>
      </div>
    </section>

    <div class="detail-grid">
      ${renderRelated('Sale de', item.components, 'No sale de ningún objeto: se compra directamente.')}
      ${renderRelated('Se mejora a', item.upgrades, 'Ningún objeto sale de este.')}
    </div>

    <section class="section">
      <div class="section__head"><h2>Builds que lo usan</h2></div>
      ${builds.length === 0
        ? renderEmpty('Ninguna build lo usa todavía.')
        : `<div class="build-list">${builds.map(renderBuildRow).join('')}</div>`}
    </section>`;
}

async function loadItem() {
  if (itemId === null) {
    container.innerHTML = renderNotFound('Falta el objeto en la dirección.', '/objetos.html', 'Ver los objetos');
    return;
  }
  container.innerHTML = renderLoading(1, 'banner');
  try {
    const [item, allBuilds] = await Promise.all([getItem(itemId), getBuilds()]);
    document.title = `${item.nameEs} · The Curiosity Shop`;
    container.innerHTML = renderItem(item, allBuilds.filter((build) => usesItem(build, item.id)));
  } catch (error) {
    if (error.status === 404) {
      container.innerHTML = renderNotFound('Ese objeto no existe o se ha borrado.', '/objetos.html', 'Ver los objetos');
    } else {
      showError(container, error, loadItem);
    }
  }
}

loadItem();

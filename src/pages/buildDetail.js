import { initLayout } from '../layout.js';
import { changeBuildStatus, deleteBuild, getBuild } from '../services/buildService.js';
import { drawCategoryChart } from '../components/categoryChart.js';
import { renderItemIcon } from '../components/itemIcon.js';
import { renderLoading, renderNotFound, showError } from '../components/states.js';
import { confirmDelete, setFlash, showErrorAlert, showToast } from '../utils/alerts.js';
import { escapeHtml } from '../utils/dom.js';
import { messageFor } from '../utils/errors.js';
import { formatDate, formatNumber } from '../utils/format.js';
import { BUILD_STATUS, BUILD_TYPES, ITEM_CATEGORIES, toCssName } from '../utils/labels.js';
import { getNumberParam } from '../utils/url.js';

initLayout('builds');

const container = document.getElementById('build-detail');
const buildId = getNumberParam('id');
let build = null;

// Objetos distintos de cada categoría (un objeto repetido en una sección propia cuenta una vez)
function countByCategory(sections) {
  const distinct = new Map();
  sections.forEach((section) => section.items.forEach((item) => distinct.set(item.id, item)));
  const counts = {};
  distinct.forEach((item) => { counts[item.category] = (counts[item.category] ?? 0) + 1; });
  return { counts, total: distinct.size };
}

function renderSection(section) {
  const items = section.items.length === 0
    ? '<p class="muted">Sin objetos todavía.</p>'
    : `<ol class="section-items">${section.items.map((item) => `
        <li>
          <a href="/objeto.html?id=${item.id}">
            ${renderItemIcon(item, 'md')}
            <span>${escapeHtml(item.nameEs)}</span>
            <span class="price">${formatNumber(item.cost)}</span>
          </a>
        </li>`).join('')}</ol>`;
  return `
    <section class="build-section ${section.kind === 'CUSTOM' ? 'build-section--custom' : ''}">
      <h2>${escapeHtml(section.name)}</h2>
      ${section.description ? `<p class="build-section__description">${escapeHtml(section.description)}</p>` : ''}
      ${items}
    </section>`;
}

function render() {
  const { counts, total } = countByCategory(build.sections);
  const published = build.status === 'PUBLISHED';
  const summary = Object.keys(ITEM_CATEGORIES).map((c) => `${ITEM_CATEGORIES[c]}: ${counts[c] ?? 0}`).join(', ');

  document.title = `${build.title} · The Curiosity Shop`;
  container.innerHTML = `
    <a class="back-link" href="/builds.html">← Builds</a>
    <section class="build-head">
      <img class="build-head__hero" src="${escapeHtml(build.heroImageUrl)}" alt="" width="140" height="190" />
      <div class="build-head__body">
        <div class="build-head__tags">
          <span class="type-badge type-badge--${toCssName(build.type)}">${BUILD_TYPES[build.type]}</span>
          <span class="status-badge status-badge--${toCssName(build.status)}">${BUILD_STATUS[build.status]}</span>
        </div>
        <h1>${escapeHtml(build.title)}</h1>
        <p class="build-head__meta">
          Para <a href="/heroe.html?id=${build.heroId}">${escapeHtml(build.heroName)}</a>
          · creada el <time datetime="${build.createdAt}">${formatDate(build.createdAt)}</time>
        </p>
      </div>
      <div class="build-head__actions">
        <a class="btn btn-outline-light" href="/editor.html?id=${build.id}">Editar</a>
        <button type="button" class="btn ${published ? 'btn-outline-light' : 'btn-primary'}" id="status-button">
          ${published ? 'Pasar a borrador' : 'Publicar'}
        </button>
        <button type="button" class="btn btn-outline-danger" id="delete-button">Borrar</button>
      </div>
    </section>

    <div class="build-layout">
      <div class="build-sections">${build.sections.map(renderSection).join('')}</div>
      <aside class="panel build-aside" aria-labelledby="category-title">
        <h2 id="category-title">Objetos por categoría</h2>
        ${total === 0
          ? '<p class="muted">Todavía no tiene objetos.</p>'
          : `<div class="chart-box chart-box--round"><canvas id="category-chart" role="img" aria-label="${summary}"></canvas></div>`}
        <p class="build-aside__total">${total} ${total === 1 ? 'objeto distinto' : 'objetos distintos'}</p>
      </aside>
    </div>`;

  const canvas = document.getElementById('category-chart');
  if (canvas) drawCategoryChart(canvas, counts);
  document.getElementById('status-button').addEventListener('click', toggleStatus);
  document.getElementById('delete-button').addEventListener('click', removeBuild);
}

// Endpoint 12 (PATCH): publicar o volver a borrador
async function toggleStatus() {
  const newStatus = build.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
  try {
    build = await changeBuildStatus(build.id, newStatus);
    render();
    showToast(newStatus === 'PUBLISHED' ? 'Build publicada' : 'Build pasada a borrador');
  } catch (error) {
    showErrorAlert('No se ha podido cambiar el estado', messageFor(error, {
      400: 'Para publicarla, Early, Mid y Late necesitan al menos un objeto. Edítala y añádelos.',
    }));
  }
}

// Endpoint 10 (DELETE), con confirmación
async function removeBuild() {
  if (!(await confirmDelete(build.title))) return;
  try {
    await deleteBuild(build.id);
    setFlash(`Build «${build.title}» borrada`);
    window.location.href = '/builds.html';
  } catch (error) {
    showErrorAlert('No se ha podido borrar', messageFor(error));
  }
}

async function loadBuild() {
  if (buildId === null) {
    container.innerHTML = renderNotFound('Falta la build en la dirección.', '/builds.html', 'Ver las builds');
    return;
  }
  container.innerHTML = renderLoading(1, 'banner');
  try {
    build = await getBuild(buildId);
    render();
  } catch (error) {
    if (error.status === 404) {
      container.innerHTML = renderNotFound('Esa build no existe o se ha borrado.', '/builds.html', 'Ver las builds');
    } else {
      showError(container, error, loadBuild);
    }
  }
}

loadBuild();

import { initLayout } from '../layout.js';
import { getBuilds } from '../services/buildService.js';
import { getHeroes } from '../services/heroService.js';
import { bindChips, renderChips } from '../components/filterChips.js';
import { renderBuildRow } from '../components/buildRow.js';
import { renderEmpty, renderLoading, showError } from '../components/states.js';
import { escapeHtml, normalize } from '../utils/dom.js';
import { BUILD_TYPES } from '../utils/labels.js';
import { getNumberParam } from '../utils/url.js';

initLayout('builds');

const list = document.getElementById('build-list');
const count = document.getElementById('result-count');
const search = document.getElementById('build-search');
const typeFilter = document.getElementById('type-filter');
const heroFilter = document.getElementById('hero-filter');
const sortSelect = document.getElementById('sort');

// Si se llega desde un héroe (builds.html?heroId=3), ese filtro ya viene puesto
const filters = { type: '', heroId: getNumberParam('heroId') ?? '' };
let builds = [];
let lastRequest = 0;

// Tipo y héroe los filtra la API (?type=&heroId=); título y orden, aquí
function render() {
  const text = normalize(search.value);
  const visible = builds.filter((build) => normalize(build.title).includes(text));
  if (sortSelect.value === 'oldest') visible.reverse();   // la API las da de más reciente a más antigua

  count.textContent = `${visible.length} ${visible.length === 1 ? 'build' : 'builds'}`;
  list.innerHTML = visible.length === 0
    ? renderEmpty(`No hay builds con esos filtros${search.value ? ` y el título «${escapeHtml(search.value)}»` : ''}.`,
      '<a class="btn btn-primary" href="/editor.html">Crear una</a>')
    : `<div class="build-list">${visible.map(renderBuildRow).join('')}</div>`;
}

async function loadBuilds() {
  const requestId = ++lastRequest;
  list.innerHTML = renderLoading(6);
  count.textContent = '';
  try {
    const result = await getBuilds(filters);
    if (requestId !== lastRequest) return;
    builds = result;
    render();
  } catch (error) {
    showError(list, error, loadBuilds);
  }
}

// El desplegable de héroes se rellena con la API; si falla, la lista de builds sigue funcionando
async function loadHeroOptions() {
  try {
    const heroes = await getHeroes();
    heroFilter.insertAdjacentHTML('beforeend', heroes
      .map((hero) => `<option value="${hero.id}">${escapeHtml(hero.name)}</option>`).join(''));
    heroFilter.value = String(filters.heroId);
  } catch {
    heroFilter.disabled = true;
  }
}

typeFilter.innerHTML = renderChips(BUILD_TYPES, filters.type);
bindChips(typeFilter, (type) => {
  filters.type = type;
  loadBuilds();
});

heroFilter.addEventListener('change', () => {
  filters.heroId = heroFilter.value;
  // Se guarda en la dirección para poder compartir el enlace o volver atrás
  const url = new URL(window.location.href);
  if (filters.heroId) url.searchParams.set('heroId', filters.heroId); else url.searchParams.delete('heroId');
  history.replaceState(null, '', url);
  loadBuilds();
});

sortSelect.addEventListener('change', render);
search.addEventListener('input', render);

loadHeroOptions();
loadBuilds();

import { initLayout } from '../layout.js';
import { getBuilds } from '../services/buildService.js';
import { renderBuildRow } from '../components/buildRow.js';
import { renderEmpty, renderLoading, showError } from '../components/states.js';

const RECENT_COUNT = 5;

initLayout('home');

const container = document.getElementById('recent-builds');

// La API ya las devuelve de la más reciente a la más antigua: nos quedamos con las primeras
async function loadRecentBuilds() {
  container.innerHTML = renderLoading(RECENT_COUNT);
  try {
    const builds = await getBuilds();
    if (builds.length === 0) {
      container.innerHTML = renderEmpty('Todavía no hay builds.', '<a class="btn btn-primary" href="/editor.html">Crea la primera</a>');
      return;
    }
    const rows = builds.slice(0, RECENT_COUNT).map(renderBuildRow).join('');
    container.innerHTML = `<div class="build-list">${rows}</div>`;
  } catch (error) {
    showError(container, error, loadRecentBuilds);
  }
}

loadRecentBuilds();

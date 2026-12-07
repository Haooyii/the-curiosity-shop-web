import { initLayout } from '../layout.js';
import { getHero, getHeroBuilds, getHeroStats } from '../services/heroService.js';
import { renderBuildRow } from '../components/buildRow.js';
import { drawBuildTypeChart } from '../components/buildTypeChart.js';
import { renderEmpty, renderLoading, renderNotFound, showError } from '../components/states.js';
import { escapeHtml } from '../utils/dom.js';
import { formatDate, formatNumber } from '../utils/format.js';
import { BUILD_TYPES, HERO_ROLES, toCssName } from '../utils/labels.js';
import { getNumberParam } from '../utils/url.js';

const RECENT_BUILDS = 5;

initLayout('heroes');

const container = document.getElementById('hero-detail');
const heroId = getNumberParam('id');

function renderHeader(hero, totalBuilds) {
  return `
    <a class="back-link" href="/heroes.html">← Héroes</a>
    <section class="hero-head role--${toCssName(hero.role)}">
      <img class="hero-head__portrait" src="${escapeHtml(hero.imageUrl)}" alt="" width="280" height="380" />
      <div class="hero-head__body">
        <span class="role-pill">${HERO_ROLES[hero.role]}</span>
        <h1>${escapeHtml(hero.name)}</h1>
        <p class="hero-head__description">${escapeHtml(hero.description)}</p>
        <dl class="facts">
          <div><dt>Vida base</dt><dd>${formatNumber(hero.baseHealth)}</dd></div>
          <div><dt>Lanzamiento</dt><dd>${hero.releaseDate ? formatDate(hero.releaseDate) : '—'}</dd></div>
          <div><dt>Builds</dt><dd>${totalBuilds}</dd></div>
        </dl>
      </div>
    </section>`;
}

function renderStats(stats) {
  if (stats.totalBuilds === 0) {
    return `<div class="detail-grid">${renderEmpty(`${escapeHtml(stats.heroName)} todavía no tiene builds: no hay estadísticas.`)}</div>`;
  }
  // Texto oculto con los mismos datos que el gráfico, para lectores de pantalla
  const summary = Object.entries(stats.buildsByType)
    .map(([type, total]) => `${BUILD_TYPES[type]}: ${total}`).join(', ');
  const usage = stats.mostUsedItems.map((item) => `
    <li>
      <img src="${escapeHtml(item.imageUrl)}" alt="" width="40" height="40" loading="lazy" />
      <a href="/objeto.html?id=${item.itemId}">${escapeHtml(item.nameEs)}</a>
      <span>en ${item.uses} ${item.uses === 1 ? 'build' : 'builds'}</span>
    </li>`).join('');

  return `
    <div class="detail-grid">
      <section class="panel" aria-labelledby="chart-title">
        <h2 id="chart-title">Builds por tipo</h2>
        <div class="chart-box"><canvas id="type-chart" role="img" aria-label="Builds por tipo: ${summary}"></canvas></div>
      </section>
      <section class="panel" aria-labelledby="usage-title">
        <h2 id="usage-title">Objetos más usados</h2>
        <ol class="usage-list">${usage}</ol>
      </section>
    </div>`;
}

function renderBuilds(hero, builds) {
  const head = `
    <div class="section__head">
      <h2>Builds de ${escapeHtml(hero.name)}</h2>
      ${builds.length > RECENT_BUILDS ? `<a class="section__more" href="/builds.html?heroId=${hero.id}">Ver las ${builds.length}</a>` : ''}
    </div>`;
  if (builds.length === 0) {
    return `<section class="section">${head}${renderEmpty(`${escapeHtml(hero.name)} todavía no tiene builds.`,
      `<a class="btn btn-primary" href="/editor.html?heroId=${hero.id}">Crear la primera</a>`)}</section>`;
  }
  // La API ya las da de la más reciente a la más antigua
  const rows = builds.slice(0, RECENT_BUILDS).map(renderBuildRow).join('');
  return `<section class="section">${head}<div class="build-list">${rows}</div></section>`;
}

async function loadHero() {
  if (heroId === null) {
    container.innerHTML = renderNotFound('Falta el héroe en la dirección.', '/heroes.html', 'Ver los héroes');
    return;
  }
  container.innerHTML = renderLoading(1, 'banner');
  try {
    // Las tres peticiones a la vez: no dependen unas de otras
    const [hero, builds, stats] = await Promise.all([getHero(heroId), getHeroBuilds(heroId), getHeroStats(heroId)]);
    document.title = `${hero.name} · The Curiosity Shop`;
    container.innerHTML = renderHeader(hero, stats.totalBuilds) + renderStats(stats) + renderBuilds(hero, builds);
    const canvas = document.getElementById('type-chart');
    if (canvas) drawBuildTypeChart(canvas, stats.buildsByType);
  } catch (error) {
    if (error.status === 404) {
      container.innerHTML = renderNotFound('Ese héroe no existe o se ha borrado.', '/heroes.html', 'Ver los héroes');
    } else {
      showError(container, error, loadHero);
    }
  }
}

loadHero();

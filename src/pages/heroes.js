import { initLayout } from '../layout.js';
import { getHeroes } from '../services/heroService.js';
import { bindChips, renderChips } from '../components/filterChips.js';
import { renderHeroCard } from '../components/heroCard.js';
import { renderEmpty, renderLoading, showError } from '../components/states.js';
import { escapeHtml, normalize } from '../utils/dom.js';
import { HERO_ROLES } from '../utils/labels.js';

initLayout('heroes');

const list = document.getElementById('hero-list');
const count = document.getElementById('result-count');
const search = document.getElementById('hero-search');
const roleFilter = document.getElementById('role-filter');

let heroes = [];        // los que ha devuelto la API con el rol elegido
let selectedRole = '';  // '' = todos
let lastRequest = 0;    // para ignorar respuestas viejas si se cambia de rol muy rápido

// El rol lo filtra la API (?role=); el nombre se filtra aquí, sin volver a pedir nada
function render() {
  const text = normalize(search.value);
  const visible = heroes.filter((hero) => normalize(hero.name).includes(text));

  count.textContent = `${visible.length} ${visible.length === 1 ? 'héroe' : 'héroes'}`;
  if (visible.length === 0) {
    list.innerHTML = renderEmpty(`Ningún héroe coincide con «${escapeHtml(search.value)}». Prueba con otro nombre o elige «Todos».`);
    return;
  }
  list.innerHTML = `<div class="hero-grid">${visible.map(renderHeroCard).join('')}</div>`;
}

async function loadHeroes() {
  const requestId = ++lastRequest;
  list.innerHTML = renderLoading(8, 'card');
  count.textContent = '';
  try {
    const result = await getHeroes({ role: selectedRole });
    if (requestId !== lastRequest) return;   // llegó tarde: ya se pidió otro rol
    heroes = result;
    render();
  } catch (error) {
    showError(list, error, loadHeroes);
  }
}

roleFilter.innerHTML = renderChips(HERO_ROLES, selectedRole);
bindChips(roleFilter, (role) => {
  selectedRole = role;
  loadHeroes();
});
search.addEventListener('input', render);

loadHeroes();

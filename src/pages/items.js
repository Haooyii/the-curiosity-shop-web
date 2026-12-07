import { initLayout } from '../layout.js';
import { getItems } from '../services/itemService.js';
import { bindChips, renderChips } from '../components/filterChips.js';
import { renderItemCard } from '../components/itemCard.js';
import { renderEmpty, renderLoading, showError } from '../components/states.js';
import { escapeHtml, normalize } from '../utils/dom.js';
import { formatNumber } from '../utils/format.js';
import { ITEM_CATEGORIES, toCssName } from '../utils/labels.js';

const COSTS = [800, 1600, 3200, 6400];

initLayout('items');

const list = document.getElementById('item-list');
const count = document.getElementById('result-count');
const search = document.getElementById('item-search');
const categoryFilter = document.getElementById('category-filter');
const costFilter = document.getElementById('cost-filter');

let items = [];
let selectedCategory = '';
let selectedCost = '';
let lastRequest = 0;

// Un bloque por categoría y, dentro, los objetos de menor a mayor precio
function renderGroups(visible) {
  return Object.keys(ITEM_CATEGORIES)
    .map((category) => {
      const group = visible
        .filter((item) => item.category === category)
        .sort((a, b) => a.cost - b.cost || a.nameEs.localeCompare(b.nameEs, 'es'));
      if (group.length === 0) return '';
      return `
        <section class="item-group cat--${toCssName(category)}" aria-labelledby="group-${category}">
          <h2 class="item-group__title" id="group-${category}">${ITEM_CATEGORIES[category]} <span>${group.length}</span></h2>
          <div class="item-grid">${group.map(renderItemCard).join('')}</div>
        </section>`;
    })
    .join('');
}

// La categoría la filtra la API (?category=); el precio y el texto, aquí
function render() {
  const text = normalize(search.value);
  const visible = items.filter((item) =>
    (selectedCost === '' || item.cost === Number(selectedCost))
    && (normalize(item.nameEs).includes(text) || normalize(item.name).includes(text)));

  count.textContent = `${visible.length} ${visible.length === 1 ? 'objeto' : 'objetos'}`;
  list.innerHTML = visible.length === 0
    ? renderEmpty(`No hay objetos con esos filtros${search.value ? ` y el texto «${escapeHtml(search.value)}»` : ''}. Prueba a quitar alguno.`)
    : renderGroups(visible);
}

async function loadItems() {
  const requestId = ++lastRequest;
  list.innerHTML = renderLoading(8, 'tile');
  count.textContent = '';
  try {
    const result = await getItems({ category: selectedCategory });
    if (requestId !== lastRequest) return;
    items = result;
    render();
  } catch (error) {
    showError(list, error, loadItems);
  }
}

categoryFilter.innerHTML = renderChips(ITEM_CATEGORIES, selectedCategory, 'Todas');
bindChips(categoryFilter, (category) => {
  selectedCategory = category;
  loadItems();
});

const costOptions = Object.fromEntries(COSTS.map((cost) => [cost, formatNumber(cost)]));
costFilter.innerHTML = renderChips(costOptions, selectedCost);
bindChips(costFilter, (cost) => {
  selectedCost = cost;
  render();
});

search.addEventListener('input', render);

loadItems();

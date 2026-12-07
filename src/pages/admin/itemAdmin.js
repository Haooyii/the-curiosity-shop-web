import { createItem, deleteItem, getItems, updateItem } from '../../services/itemService.js';
import { renderItemIcon } from '../../components/itemIcon.js';
import { renderLoading, showError } from '../../components/states.js';
import { confirmDelete, showErrorAlert, showToast } from '../../utils/alerts.js';
import { escapeHtml } from '../../utils/dom.js';
import { messageFor } from '../../utils/errors.js';
import { clearFieldErrors, setFieldError, showFormAlert } from '../../utils/forms.js';
import { formatNumber } from '../../utils/format.js';
import { ITEM_CATEGORIES } from '../../utils/labels.js';

// Objetos: endpoints 14 (lista), 16 (crear), 17 (editar) y 18 (borrar)

const COSTS = [800, 1600, 3200, 6400];

const table = document.getElementById('item-table');
const form = document.getElementById('item-form');
const alertBox = document.getElementById('item-form-alert');
const fields = {
  name: document.getElementById('item-name'),
  nameEs: document.getElementById('item-name-es'),
  category: document.getElementById('item-category'),
  cost: document.getElementById('item-cost'),
  component1: document.getElementById('item-component-1'),
  component2: document.getElementById('item-component-2'),
  imageUrl: document.getElementById('item-image'),
  description: document.getElementById('item-description'),
};
const submitButton = document.getElementById('item-submit');
const cancelButton = document.getElementById('item-cancel');

let items = [];
let editingId = null;

function renderTable() {
  document.getElementById('item-count').textContent = items.length;
  const sorted = [...items].sort((a, b) => a.category.localeCompare(b.category) || a.cost - b.cost);
  table.innerHTML = `
    <div class="table-responsive">
      <table class="table admin-table">
        <thead><tr><th scope="col">Objeto</th><th scope="col">Categoría</th><th scope="col">Precio</th><th scope="col"><span class="visually-hidden">Acciones</span></th></tr></thead>
        <tbody>${sorted.map((item) => `
          <tr>
            <td><a class="admin-table__name" href="/objeto.html?id=${item.id}">${renderItemIcon(item, 'sm')}${escapeHtml(item.nameEs)}</a></td>
            <td>${ITEM_CATEGORIES[item.category]}</td>
            <td class="price">${formatNumber(item.cost)}</td>
            <td class="admin-table__actions">
              <button type="button" class="btn btn-sm btn-outline-light" data-edit="${item.id}" aria-label="Editar ${escapeHtml(item.nameEs)}">Editar</button>
              <button type="button" class="btn btn-sm btn-outline-danger" data-delete="${item.id}" aria-label="Borrar ${escapeHtml(item.nameEs)}">Borrar</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

// Solo se ofrecen como componentes los objetos más baratos que el precio elegido (y nunca él mismo)
function renderComponentOptions() {
  const cost = Number(fields.cost.value);
  const options = items
    .filter((item) => item.id !== editingId && (!cost || item.cost < cost))
    .sort((a, b) => a.cost - b.cost || a.nameEs.localeCompare(b.nameEs, 'es'))
    .map((item) => `<option value="${item.id}">${escapeHtml(item.nameEs)} (${formatNumber(item.cost)})</option>`)
    .join('');
  [fields.component1, fields.component2].forEach((select) => {
    const previous = select.value;
    select.innerHTML = `<option value="">Ninguno</option>${options}`;
    select.value = previous;
    if (select.value !== previous) select.value = '';   // ya no vale: se quita
  });
}

async function loadItems() {
  table.innerHTML = renderLoading(6);
  try {
    items = await getItems();
    renderTable();
    renderComponentOptions();
  } catch (error) {
    showError(table, error, loadItems);
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  fields.imageUrl.value = '/img/items/';
  clearFieldErrors(form);
  showFormAlert(alertBox, '');
  document.getElementById('item-form-title').textContent = 'Nuevo objeto';
  submitButton.textContent = 'Crear objeto';
  cancelButton.hidden = true;
  renderComponentOptions();
}

function startEdit(item) {
  resetForm();
  editingId = item.id;
  fields.name.value = item.name;
  fields.nameEs.value = item.nameEs;
  fields.category.value = item.category;
  fields.cost.value = item.cost;
  fields.imageUrl.value = item.imageUrl ?? '';
  fields.description.value = item.description ?? '';
  renderComponentOptions();
  fields.component1.value = item.components[0]?.id ?? '';
  fields.component2.value = item.components[1]?.id ?? '';
  document.getElementById('item-form-title').textContent = `Editar ${item.nameEs}`;
  submitButton.textContent = 'Guardar cambios';
  cancelButton.hidden = false;
  fields.name.focus();
}

// Mismas reglas que ItemService.validate en la API
function validate(item) {
  const errors = {};
  if (!item.name) errors.name = 'Escribe el nombre en inglés.';
  if (!item.nameEs) errors.nameEs = 'Escribe el nombre en español.';
  if (!item.category) errors.category = 'Elige una categoría.';
  if (!COSTS.includes(item.cost)) errors.cost = 'Elige un precio.';
  if (item.componentIds.length === 2 && item.componentIds[0] === item.componentIds[1]) {
    errors.component1 = 'Los dos componentes no pueden ser el mismo.';
  }
  return errors;
}

async function save(event) {
  event.preventDefault();
  clearFieldErrors(form);
  showFormAlert(alertBox, '');
  const item = {
    name: fields.name.value.trim(),
    nameEs: fields.nameEs.value.trim(),
    category: fields.category.value,
    cost: Number(fields.cost.value),
    imageUrl: fields.imageUrl.value.trim(),
    description: fields.description.value.trim(),
    componentIds: [fields.component1.value, fields.component2.value].filter(Boolean).map(Number),
  };
  const errors = validate(item);
  if (Object.keys(errors).length > 0) {
    Object.entries(errors).forEach(([key, message]) => setFieldError(fields[key], message));
    form.querySelector('.is-invalid').focus();
    return;
  }

  submitButton.disabled = true;
  try {
    if (editingId === null) {
      await createItem(item);
      showToast(`Objeto «${item.nameEs}» creado`);
    } else {
      await updateItem(editingId, item);
      showToast(`Objeto «${item.nameEs}» guardado`);
    }
    resetForm();
    loadItems();
  } catch (error) {
    if (error.status === 409) {
      setFieldError(fields.name, 'Ya hay otro objeto con ese nombre.');
      fields.name.focus();
    } else {
      showFormAlert(alertBox, escapeHtml(messageFor(error, {
        400: error.message || 'Hay datos que no son válidos.',
        404: 'El objeto o alguno de sus componentes ya no existe. Se ha recargado la lista.',
      })));
      if (error.status === 404) loadItems();
    }
  } finally {
    submitButton.disabled = false;
  }
}

async function remove(item) {
  if (!(await confirmDelete(item.nameEs))) return;
  try {
    await deleteItem(item.id);
    showToast(`Objeto «${item.nameEs}» borrado`);
    if (editingId === item.id) resetForm();
    loadItems();
  } catch (error) {
    showErrorAlert('No se ha podido borrar', messageFor(error, {
      409: `«${item.nameEs}» está en alguna build o es componente de otro objeto.`,
    }));
    if (error.status === 404) loadItems();
  }
}

export function initItemAdmin() {
  fields.category.innerHTML = '<option value="">Elige una categoría</option>'
    + Object.entries(ITEM_CATEGORIES).map(([value, text]) => `<option value="${value}">${text}</option>`).join('');
  fields.cost.innerHTML = '<option value="">Elige un precio</option>'
    + COSTS.map((cost) => `<option value="${cost}">${formatNumber(cost)}</option>`).join('');
  resetForm();

  fields.cost.addEventListener('change', renderComponentOptions);
  table.addEventListener('click', (event) => {
    const button = event.target.closest('[data-edit], [data-delete]');
    if (!button) return;
    const item = items.find((i) => i.id === Number(button.dataset.edit ?? button.dataset.delete));
    if (button.dataset.edit) startEdit(item); else remove(item);
  });
  form.addEventListener('submit', save);
  cancelButton.addEventListener('click', resetForm);

  loadItems();
}

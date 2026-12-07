import { createHero, deleteHero, getHeroes, updateHero } from '../../services/heroService.js';
import { renderLoading, showError } from '../../components/states.js';
import { confirmDelete, showErrorAlert, showToast } from '../../utils/alerts.js';
import { escapeHtml } from '../../utils/dom.js';
import { messageFor } from '../../utils/errors.js';
import { clearFieldErrors, setFieldError, showFormAlert } from '../../utils/forms.js';
import { formatNumber } from '../../utils/format.js';
import { HERO_ROLES } from '../../utils/labels.js';

// Héroes: endpoints 1 (lista), 3 (crear), 4 (editar) y 5 (borrar)

const table = document.getElementById('hero-table');
const form = document.getElementById('hero-form');
const alertBox = document.getElementById('hero-form-alert');
const fields = {
  name: document.getElementById('hero-name'),
  role: document.getElementById('hero-role'),
  baseHealth: document.getElementById('hero-health'),
  releaseDate: document.getElementById('hero-date'),
  imageUrl: document.getElementById('hero-image'),
  description: document.getElementById('hero-description'),
};
const submitButton = document.getElementById('hero-submit');
const cancelButton = document.getElementById('hero-cancel');

let heroes = [];
let editingId = null;   // null = el formulario crea; un id = edita ese héroe

function renderTable() {
  document.getElementById('hero-count').textContent = heroes.length;
  table.innerHTML = `
    <table class="table admin-table">
      <thead><tr><th scope="col">Héroe</th><th scope="col">Rol</th><th scope="col">Vida</th><th scope="col"><span class="visually-hidden">Acciones</span></th></tr></thead>
      <tbody>${heroes.map((hero) => `
        <tr>
          <td><a class="admin-table__name" href="/heroe.html?id=${hero.id}">
            <img src="${escapeHtml(hero.imageUrl)}" alt="" width="40" height="54" loading="lazy" />${escapeHtml(hero.name)}</a></td>
          <td>${HERO_ROLES[hero.role]}</td>
          <td>${formatNumber(hero.baseHealth)}</td>
          <td class="admin-table__actions">
            <button type="button" class="btn btn-sm btn-outline-light" data-edit="${hero.id}" aria-label="Editar ${escapeHtml(hero.name)}">Editar</button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-delete="${hero.id}" aria-label="Borrar ${escapeHtml(hero.name)}">Borrar</button>
          </td>
        </tr>`).join('')}
      </tbody>
    </table>`;
}

async function loadHeroes() {
  table.innerHTML = renderLoading(4);
  try {
    heroes = await getHeroes();
    renderTable();
  } catch (error) {
    showError(table, error, loadHeroes);
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  fields.imageUrl.value = '/img/heroes/';
  clearFieldErrors(form);
  showFormAlert(alertBox, '');
  document.getElementById('hero-form-title').textContent = 'Nuevo héroe';
  submitButton.textContent = 'Crear héroe';
  cancelButton.hidden = true;
}

function startEdit(hero) {
  resetForm();
  editingId = hero.id;
  fields.name.value = hero.name;
  fields.role.value = hero.role;
  fields.baseHealth.value = hero.baseHealth;
  fields.releaseDate.value = hero.releaseDate ?? '';
  fields.imageUrl.value = hero.imageUrl ?? '';
  fields.description.value = hero.description ?? '';
  document.getElementById('hero-form-title').textContent = `Editar ${hero.name}`;
  submitButton.textContent = 'Guardar cambios';
  cancelButton.hidden = false;
  fields.name.focus();
}

// Mismas reglas que HeroService.validate en la API
function validate(hero) {
  const errors = {};
  if (!hero.name) errors.name = 'Escribe un nombre.';
  if (!hero.role) errors.role = 'Elige un rol.';
  if (!Number.isInteger(hero.baseHealth) || hero.baseHealth <= 0) errors.baseHealth = 'La vida base tiene que ser un número mayor que 0.';
  return errors;
}

async function save(event) {
  event.preventDefault();
  clearFieldErrors(form);
  showFormAlert(alertBox, '');
  const hero = {
    name: fields.name.value.trim(),
    role: fields.role.value,
    baseHealth: Number(fields.baseHealth.value),
    releaseDate: fields.releaseDate.value || null,
    imageUrl: fields.imageUrl.value.trim(),
    description: fields.description.value.trim(),
  };
  const errors = validate(hero);
  if (Object.keys(errors).length > 0) {
    Object.entries(errors).forEach(([key, message]) => setFieldError(fields[key], message));
    form.querySelector('.is-invalid').focus();
    return;
  }

  submitButton.disabled = true;
  try {
    if (editingId === null) {
      await createHero(hero);
      showToast(`Héroe «${hero.name}» creado`);
    } else {
      await updateHero(editingId, hero);
      showToast(`Héroe «${hero.name}» guardado`);
    }
    resetForm();
    loadHeroes();
  } catch (error) {
    if (error.status === 409) {
      setFieldError(fields.name, 'Ya hay otro héroe con ese nombre.');
      fields.name.focus();
    } else {
      showFormAlert(alertBox, escapeHtml(messageFor(error, {
        400: error.message || 'Hay datos que no son válidos.',
        404: 'Ese héroe ya no existe. Se ha recargado la lista.',
      })));
      if (error.status === 404) { resetForm(); loadHeroes(); }
    }
  } finally {
    submitButton.disabled = false;
  }
}

async function remove(hero) {
  if (!(await confirmDelete(hero.name))) return;
  try {
    await deleteHero(hero.id);
    showToast(`Héroe «${hero.name}» borrado`);
    if (editingId === hero.id) resetForm();
    loadHeroes();
  } catch (error) {
    showErrorAlert('No se ha podido borrar', messageFor(error, {
      409: `${hero.name} tiene builds. Bórralas antes de borrar el héroe.`,
    }));
    if (error.status === 404) loadHeroes();
  }
}

export function initHeroAdmin() {
  fields.role.innerHTML = '<option value="">Elige un rol</option>'
    + Object.entries(HERO_ROLES).map(([value, text]) => `<option value="${value}">${text}</option>`).join('');
  resetForm();

  table.addEventListener('click', (event) => {
    const button = event.target.closest('[data-edit], [data-delete]');
    if (!button) return;
    const hero = heroes.find((h) => h.id === Number(button.dataset.edit ?? button.dataset.delete));
    if (button.dataset.edit) startEdit(hero); else remove(hero);
  });
  form.addEventListener('submit', save);
  cancelButton.addEventListener('click', resetForm);

  loadHeroes();
}

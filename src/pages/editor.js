import Modal from 'bootstrap/js/dist/modal';
import { initLayout } from '../layout.js';
import { createBuild, getBuild, updateBuild } from '../services/buildService.js';
import { getHeroes } from '../services/heroService.js';
import { getItems } from '../services/itemService.js';
import { bindChips, renderChips } from '../components/filterChips.js';
import { renderItemIcon } from '../components/itemIcon.js';
import { renderLoading, renderNotFound, showError } from '../components/states.js';
import { setFlash } from '../utils/alerts.js';
import {
  DESCRIPTION_MAX, MAX_CUSTOM_SECTIONS, SECTION_NAME_MAX, TITLE_MAX, validateBuild,
} from '../utils/buildRules.js';
import { escapeHtml, normalize } from '../utils/dom.js';
import { messageFor } from '../utils/errors.js';
import { clearFieldErrors, setFieldError, showFormAlert } from '../utils/forms.js';
import { formatNumber } from '../utils/format.js';
import { BUILD_TYPES, ITEM_CATEGORIES } from '../utils/labels.js';
import { getNumberParam } from '../utils/url.js';

initLayout('builds');

const KIND_LABELS = { EARLY: 'Early', MID: 'Mid', LATE: 'Late', CUSTOM: 'Propia' };

const container = document.getElementById('editor');
const buildId = getNumberParam('id');      // con id: editar (PUT); sin id: crear (POST)
const isEditing = buildId !== null;

// Todo lo escrito vive en "build": si la API devuelve un error, no se pierde nada
let build = {
  title: '',
  heroId: getNumberParam('heroId') ?? '',
  type: '',
  sections: [
    { kind: 'EARLY', name: 'Early Game', description: '', itemIds: [] },
    { kind: 'MID', name: 'Mid Game', description: '', itemIds: [] },
    { kind: 'LATE', name: 'Late Game', description: '', itemIds: [] },
  ],
};
let heroes = [];
let itemsById = new Map();
let dirty = false;          // hay cambios sin guardar
let saving = false;

// ---------- Pintar ----------

function renderForm() {
  const heroOptions = heroes.map((hero) =>
    `<option value="${hero.id}">${escapeHtml(hero.name)}</option>`).join('');
  const typeOptions = Object.entries(BUILD_TYPES).map(([value, text]) => `
    <label class="chip chip--radio">
      <input type="radio" name="type" value="${value}" class="visually-hidden" />
      ${text}
    </label>`).join('');

  container.innerHTML = `
    <form id="build-form" novalidate>
      <div id="form-alert"></div>
      <section class="panel editor-basics" aria-label="Datos de la build">
        <div class="editor-basics__title">
          <label class="form-label" for="title">Título</label>
          <input class="form-control form-control-lg" id="title" name="title" maxlength="${TITLE_MAX}"
                 aria-describedby="title-error" autocomplete="off" />
          <div class="invalid-feedback" id="title-error"></div>
        </div>
        <div>
          <label class="form-label" for="heroId">Héroe</label>
          <select class="form-select" id="heroId" name="heroId" aria-describedby="heroId-error">
            <option value="">Elige un héroe</option>${heroOptions}
          </select>
          <div class="invalid-feedback" id="heroId-error"></div>
        </div>
        <fieldset id="type" aria-describedby="type-error">
          <legend class="form-label">Tipo</legend>
          <div class="chips">${typeOptions}</div>
          <div class="invalid-feedback d-block" id="type-error"></div>
        </fieldset>
      </section>

      <div id="sections" class="editor-sections"></div>

      <div class="editor-footer">
        <button type="button" class="btn btn-outline-light" id="add-section">Añadir sección propia</button>
        <span class="editor-footer__spacer"></span>
        <a class="btn btn-outline-light" href="${isEditing ? `/build.html?id=${buildId}` : '/builds.html'}">Cancelar</a>
        <button type="submit" class="btn btn-primary" id="save">${isEditing ? 'Guardar cambios' : 'Guardar borrador'}</button>
      </div>
    </form>`;

  const form = document.getElementById('build-form');
  // Ojo: form.title sería el atributo title del formulario, no el campo. Por eso se busca por id.
  document.getElementById('title').value = build.title;
  document.getElementById('heroId').value = String(build.heroId);
  form.querySelectorAll('input[name=type]').forEach((radio) => { radio.checked = radio.value === build.type; });
  updateTypeChips();
  renderSections();
  bindFormEvents(form);
}

function renderSectionItems(section, index) {
  if (section.itemIds.length === 0) {
    return '<p class="muted editor-section__empty">Sin objetos.</p>';
  }
  const last = section.itemIds.length - 1;
  return `<ol class="editor-items">${section.itemIds.map((itemId, position) => {
    const item = itemsById.get(itemId);
    const name = escapeHtml(item.nameEs);
    return `
      <li>
        ${renderItemIcon(item, 'sm')}
        <span class="editor-items__name">${name}</span>
        <span class="price">${formatNumber(item.cost)}</span>
        <span class="editor-items__buttons">
          <button type="button" class="icon-btn" data-action="item-up" data-section="${index}" data-position="${position}"
                  aria-label="Subir ${name}" ${position === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="icon-btn" data-action="item-down" data-section="${index}" data-position="${position}"
                  aria-label="Bajar ${name}" ${position === last ? 'disabled' : ''}>↓</button>
          <button type="button" class="icon-btn icon-btn--danger" data-action="item-remove" data-section="${index}" data-position="${position}"
                  aria-label="Quitar ${name}">✕</button>
        </span>
      </li>`;
  }).join('')}</ol>`;
}

function renderSections() {
  const customIndexes = build.sections.map((s, i) => (s.kind === 'CUSTOM' ? i : -1)).filter((i) => i >= 0);
  document.getElementById('sections').innerHTML = build.sections.map((section, index) => {
    const isCustom = section.kind === 'CUSTOM';
    const firstCustom = index === customIndexes[0];
    const lastCustom = index === customIndexes[customIndexes.length - 1];
    const customButtons = isCustom ? `
      <span class="editor-section__buttons">
        <button type="button" class="icon-btn" data-action="section-up" data-section="${index}"
                aria-label="Subir la sección ${escapeHtml(section.name)}" ${firstCustom ? 'disabled' : ''}>↑</button>
        <button type="button" class="icon-btn" data-action="section-down" data-section="${index}"
                aria-label="Bajar la sección ${escapeHtml(section.name)}" ${lastCustom ? 'disabled' : ''}>↓</button>
        <button type="button" class="icon-btn icon-btn--danger" data-action="section-remove" data-section="${index}"
                aria-label="Borrar la sección ${escapeHtml(section.name)}">✕</button>
      </span>` : '';

    return `
      <section class="editor-section ${isCustom ? 'editor-section--custom' : ''}" aria-labelledby="section-${index}-label">
        <div class="editor-section__head">
          <span class="editor-section__kind" id="section-${index}-label">${KIND_LABELS[section.kind]}</span>
          ${customButtons}
        </div>
        <div class="editor-section__fields">
          <div>
            <label class="form-label" for="section-${index}-name">Nombre</label>
            <input class="form-control" id="section-${index}-name" data-field="name" data-section="${index}"
                   maxlength="${SECTION_NAME_MAX}" value="${escapeHtml(section.name)}" aria-describedby="section-${index}-name-error" />
            <div class="invalid-feedback" id="section-${index}-name-error"></div>
          </div>
          <div>
            <label class="form-label" for="section-${index}-description">Descripción <span class="muted">(opcional)</span></label>
            <textarea class="form-control" id="section-${index}-description" data-field="description" data-section="${index}"
                      rows="2" maxlength="${DESCRIPTION_MAX}">${escapeHtml(section.description)}</textarea>
          </div>
        </div>
        ${renderSectionItems(section, index)}
        <button type="button" class="btn btn-outline-light btn-sm editor-section__add" data-action="open-picker" data-section="${index}">
          + Añadir objetos
        </button>
      </section>`;
  }).join('');

  const customCount = customIndexes.length;
  const addButton = document.getElementById('add-section');
  addButton.disabled = customCount >= MAX_CUSTOM_SECTIONS;
  addButton.textContent = customCount >= MAX_CUSTOM_SECTIONS
    ? `Máximo de ${MAX_CUSTOM_SECTIONS} secciones propias`
    : 'Añadir sección propia';
}

function updateTypeChips() {
  document.querySelectorAll('.chip--radio').forEach((chip) => {
    chip.classList.toggle('is-checked', chip.querySelector('input').checked);
  });
}

// ---------- Cambios ----------

function markDirty() {
  dirty = true;
}

function swap(list, a, b) {
  [list[a], list[b]] = [list[b], list[a]];
}

// Un solo "listener" para todos los botones de las secciones (delegación de eventos)
function handleSectionClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const index = Number(button.dataset.section);
  const position = Number(button.dataset.position);
  const section = build.sections[index];

  switch (button.dataset.action) {
    case 'item-up': swap(section.itemIds, position, position - 1); break;
    case 'item-down': swap(section.itemIds, position, position + 1); break;
    case 'item-remove': section.itemIds.splice(position, 1); break;
    case 'section-up': swap(build.sections, index, index - 1); break;
    case 'section-down': swap(build.sections, index, index + 1); break;
    case 'section-remove': build.sections.splice(index, 1); break;
    case 'open-picker': openPicker(index); return;
    default: return;
  }
  markDirty();
  renderSections();
}

// Lo que se escribe se guarda en "build" sin volver a pintar (así no se pierde el foco)
function handleSectionInput(event) {
  const field = event.target.dataset.field;
  if (!field) return;
  build.sections[Number(event.target.dataset.section)][field] = event.target.value;
  markDirty();
}

function bindFormEvents(form) {
  const titleInput = document.getElementById('title');
  const heroSelect = document.getElementById('heroId');
  titleInput.addEventListener('input', () => { build.title = titleInput.value; markDirty(); });
  heroSelect.addEventListener('change', () => { build.heroId = heroSelect.value; markDirty(); });
  form.querySelectorAll('input[name=type]').forEach((radio) => radio.addEventListener('change', () => {
    build.type = radio.value;
    updateTypeChips();
    markDirty();
  }));

  const sections = document.getElementById('sections');
  sections.addEventListener('click', handleSectionClick);
  sections.addEventListener('input', handleSectionInput);

  document.getElementById('add-section').addEventListener('click', () => {
    const number = build.sections.filter((s) => s.kind === 'CUSTOM').length + 1;
    build.sections.push({ kind: 'CUSTOM', name: `Sección ${number}`, description: '', itemIds: [] });
    markDirty();
    renderSections();
    document.getElementById(`section-${build.sections.length - 1}-name`).select();
  });

  form.addEventListener('submit', save);
}

// ---------- Selector de objetos ----------

const pickerElement = document.getElementById('picker');
const picker = new Modal(pickerElement);
const pickerItems = document.getElementById('picker-items');
const pickerSearch = document.getElementById('picker-search');
let pickerSection = 0;
let pickerCategory = '';

// En qué otra sección principal está ya un objeto (no puede repetirse entre Early, Mid y Late)
function blockedIn(itemId) {
  const current = build.sections[pickerSection];
  if (current.kind === 'CUSTOM') return null;
  const other = build.sections.find((s, i) => i !== pickerSection && s.kind !== 'CUSTOM' && s.itemIds.includes(itemId));
  return other ? other.name : null;
}

function renderPicker() {
  const section = build.sections[pickerSection];
  const text = normalize(pickerSearch.value);
  const visible = [...itemsById.values()]
    .filter((item) => pickerCategory === '' || item.category === pickerCategory)
    .filter((item) => normalize(item.nameEs).includes(text) || normalize(item.name).includes(text))
    .sort((a, b) => a.category.localeCompare(b.category) || a.cost - b.cost);

  pickerItems.innerHTML = visible.length === 0
    ? '<p class="muted">Ningún objeto coincide con la búsqueda.</p>'
    : `<div class="picker-grid">${visible.map((item) => {
      const selected = section.itemIds.includes(item.id);
      const blocked = blockedIn(item.id);
      return `
        <button type="button" class="picker-item" data-item="${item.id}" aria-pressed="${selected}" ${blocked ? 'disabled' : ''}>
          ${renderItemIcon(item, 'md')}
          <span class="picker-item__text">
            <span class="picker-item__name">${escapeHtml(item.nameEs)}</span>
            <span class="${blocked ? 'picker-item__note' : 'price'}">${blocked ? `Ya está en ${escapeHtml(blocked)}` : formatNumber(item.cost)}</span>
          </span>
        </button>`;
    }).join('')}</div>`;

  document.getElementById('picker-count').textContent =
    `${section.itemIds.length} ${section.itemIds.length === 1 ? 'objeto' : 'objetos'} en «${section.name}»`;
}

function openPicker(index) {
  pickerSection = index;
  document.getElementById('picker-title').textContent = `Añadir objetos a «${build.sections[index].name}»`;
  pickerSearch.value = '';
  renderPicker();
  picker.show();
}

pickerItems.addEventListener('click', (event) => {
  const button = event.target.closest('.picker-item');
  if (!button || button.disabled) return;
  const itemId = Number(button.dataset.item);
  const list = build.sections[pickerSection].itemIds;
  const position = list.indexOf(itemId);
  if (position === -1) list.push(itemId); else list.splice(position, 1);
  markDirty();
  renderPicker();
});

pickerSearch.addEventListener('input', renderPicker);
pickerElement.addEventListener('shown.bs.modal', () => pickerSearch.focus());
pickerElement.addEventListener('hidden.bs.modal', renderSections);

const pickerCategories = document.getElementById('picker-categories');
pickerCategories.innerHTML = renderChips(ITEM_CATEGORIES, pickerCategory, 'Todas');
bindChips(pickerCategories, (category) => {
  pickerCategory = category;
  renderPicker();
});

// ---------- Guardar ----------

function showValidationErrors(form, errors) {
  if (errors.title) setFieldError(document.getElementById('title'), errors.title);
  if (errors.heroId) setFieldError(document.getElementById('heroId'), errors.heroId);
  if (errors.type) document.getElementById('type-error').textContent = errors.type;
  Object.entries(errors.sections ?? {}).forEach(([index, message]) => {
    setFieldError(document.getElementById(`section-${index}-name`), message);
  });
  // El foco va al primer campo con error
  const first = form.querySelector('.is-invalid') ?? form.querySelector('input[name=type]');
  first.focus();
}

// Lo que espera la API (BuildRequest)
function toRequest() {
  return {
    title: build.title.trim(),
    heroId: Number(build.heroId),
    type: build.type,
    sections: build.sections.map(({ kind, name, description, itemIds }) => ({
      kind, name: name.trim(), description, itemIds,
    })),
  };
}

async function save(event) {
  event.preventDefault();
  if (saving) return;
  const form = event.currentTarget;
  const alert = document.getElementById('form-alert');
  clearFieldErrors(form);
  showFormAlert(alert, '');

  const errors = validateBuild(build);
  if (Object.keys(errors).length > 0) {
    showValidationErrors(form, errors);
    return;
  }

  saving = true;
  const saveButton = document.getElementById('save');
  saveButton.disabled = true;
  saveButton.textContent = 'Guardando…';
  try {
    // Endpoint 9 (POST) para crear o 13 (PUT) para editar
    const saved = isEditing ? await updateBuild(buildId, toRequest()) : await createBuild(toRequest());
    dirty = false;
    setFlash(isEditing ? 'Cambios guardados' : 'Borrador guardado');
    window.location.href = `/build.html?id=${saved.id}`;
  } catch (error) {
    // El servicio de la API explica el 400 en "message"; si no llega, un texto general
    showFormAlert(alert, escapeHtml(messageFor(error, {
      400: error.message || 'Hay datos que no son válidos. Revisa el formulario.',
      404: isEditing
        ? 'La build, el héroe o algún objeto ya no existe. Recarga la página.'
        : 'El héroe o algún objeto ya no existe. Recarga la página.',
    })));
    saving = false;
    saveButton.disabled = false;
    saveButton.textContent = isEditing ? 'Guardar cambios' : 'Guardar borrador';
  }
}

// Aviso del navegador si se intenta salir con cambios sin guardar
window.addEventListener('beforeunload', (event) => {
  if (dirty) event.preventDefault();
});

// ---------- Cargar ----------

// Pasa una build de la API (BuildResponse) al formato del formulario
function fromResponse(response) {
  return {
    title: response.title,
    heroId: response.heroId,
    type: response.type,
    sections: response.sections.map((section) => ({
      kind: section.kind,
      name: section.name,
      description: section.description ?? '',
      itemIds: section.items.map((item) => item.id),
    })),
  };
}

async function load() {
  container.innerHTML = renderLoading(4);
  if (isEditing) {
    document.getElementById('editor-title').textContent = 'Editar build';
    document.getElementById('editor-intro').textContent = 'Si ya está publicada, Early, Mid y Late tienen que seguir teniendo objetos.';
    document.getElementById('back-link').href = `/build.html?id=${buildId}`;
    document.getElementById('back-link').textContent = '← Volver a la build';
    document.title = 'Editar build · The Curiosity Shop';
  }
  try {
    const [heroList, itemList, existing] = await Promise.all([
      getHeroes(), getItems(), isEditing ? getBuild(buildId) : null,
    ]);
    heroes = heroList;
    itemsById = new Map(itemList.map((item) => [item.id, item]));
    if (existing) build = fromResponse(existing);
    renderForm();
  } catch (error) {
    if (error.status === 404) {
      container.innerHTML = renderNotFound('Esa build no existe o se ha borrado.', '/builds.html', 'Ver las builds');
    } else {
      showError(container, error, load);
    }
  }
}

load();

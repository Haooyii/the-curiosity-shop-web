import { escapeHtml } from '../utils/dom.js';

// Botones redondos para filtrar. El elegido lleva aria-pressed="true".
// options: { VALOR: 'Texto' }. El valor '' significa "Todos".
export function renderChips(options, selected, allLabel = 'Todos') {
  const entries = [['', allLabel], ...Object.entries(options)];
  return entries.map(([value, text]) => `
    <button type="button" class="chip" data-value="${escapeHtml(value)}" aria-pressed="${value === selected}">
      ${escapeHtml(text)}
    </button>`).join('');
}

// Al pulsar un chip, marca solo ese y llama a onChange con su valor
export function bindChips(container, onChange) {
  container.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    container.querySelectorAll('.chip').forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
    onChange(chip.dataset.value);
  });
}

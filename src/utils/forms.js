// Errores junto al campo, con las clases de Bootstrap (is-invalid + invalid-feedback)

export function setFieldError(field, message) {
  field.classList.add('is-invalid');
  field.setAttribute('aria-invalid', 'true');
  const feedback = document.getElementById(`${field.id}-error`);
  if (feedback) feedback.textContent = message;
}

export function clearFieldErrors(form) {
  form.querySelectorAll('.is-invalid').forEach((field) => {
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
  });
  form.querySelectorAll('.invalid-feedback').forEach((feedback) => { feedback.textContent = ''; });
}

// Aviso general arriba del formulario (por ejemplo, un error de la API)
export function showFormAlert(container, message) {
  container.innerHTML = message
    ? `<div class="alert alert-danger" role="alert">${message}</div>`
    : '';
  if (message) container.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

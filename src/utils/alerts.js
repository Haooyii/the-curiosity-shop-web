import Swal from 'sweetalert2';

// Ventanas de SweetAlert2 con los colores de la web
const themed = Swal.mixin({
  theme: 'dark',
  background: '#151c25',
  color: '#f2f5f8',
  confirmButtonColor: '#5fe0cb',
  cancelButtonColor: '#2a3644',
  customClass: { confirmButton: 'swal-confirm' },
});

// Confirmación antes de borrar: nombra lo que se va a borrar y el foco empieza en "Cancelar"
export async function confirmDelete(name) {
  const result = await themed.fire({
    icon: 'warning',
    title: `¿Borrar «${name}»?`,
    text: 'No se puede deshacer.',
    showCancelButton: true,
    confirmButtonText: 'Sí, borrar',
    confirmButtonColor: '#ff7b74',
    cancelButtonText: 'Cancelar',
    focusCancel: true,
  });
  return result.isConfirmed;
}

export function showErrorAlert(title, text) {
  return themed.fire({ icon: 'error', title, text, confirmButtonText: 'Entendido' });
}

// Aviso pequeño en una esquina que se cierra solo
export function showToast(text, icon = 'success') {
  return themed.fire({
    toast: true,
    position: 'bottom-end',
    icon,
    title: text,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });
}

// Para avisar en la página siguiente después de redirigir (ej.: "Build borrada")
const FLASH_KEY = 'flash';

export function setFlash(text) {
  sessionStorage.setItem(FLASH_KEY, text);
}

export function showFlash() {
  const text = sessionStorage.getItem(FLASH_KEY);
  if (text) {
    sessionStorage.removeItem(FLASH_KEY);
    showToast(text);
  }
}

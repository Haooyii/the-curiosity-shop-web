// Estados de una zona que carga datos: cargando, vacía, no encontrada y error.

// Bloques grises que ocupan el sitio de lo que va a llegar (así la página no salta)
export function renderLoading(rows = 3, variant = 'row') {
  const skeletons = `<div class="skeleton skeleton--${variant}"></div>`.repeat(rows);
  return `<div class="state state--loading state--${variant}" role="status"><span class="visually-hidden">Cargando…</span>${skeletons}</div>`;
}

export function renderEmpty(message, actionHtml = '') {
  return `<div class="state state--empty"><p>${message}</p>${actionHtml}</div>`;
}

// Para un detalle cuyo id no existe (404)
export function renderNotFound(message, backHref, backText) {
  return `
    <div class="state state--empty">
      <h1 class="h2">No encontrado</h1>
      <p>${message}</p>
      <a class="btn btn-primary" href="${backHref}">${backText}</a>
    </div>`;
}

// status 0: la API no responde. El resto, un mensaje general.
export function renderError(error) {
  const message = error.status === 0
    ? 'No se puede conectar con la API. Comprueba que está arrancada en el puerto 8080.'
    : 'Algo ha fallado al cargar los datos.';
  return `
    <div class="state state--error" role="alert">
      <p>${message}</p>
      <button type="button" class="btn btn-outline-light" data-retry>Reintentar</button>
    </div>`;
}

// Pinta el error y hace que "Reintentar" vuelva a llamar a la función de carga
export function showError(container, error, retry) {
  console.error(error);   // en la consola del navegador (F12) se ve el error completo
  container.innerHTML = renderError(error);
  container.querySelector('[data-retry]').addEventListener('click', retry);
}

const LINKS = [
  { page: 'home', href: '/', text: 'Inicio' },
  { page: 'heroes', href: '/heroes.html', text: 'Héroes' },
  { page: 'items', href: '/objetos.html', text: 'Objetos' },
  { page: 'builds', href: '/builds.html', text: 'Builds' },
];

// Menú de Bootstrap. En móvil se pliega y el botón lo abre (Collapse de Bootstrap).
export function renderNavbar(currentPage) {
  const links = LINKS.map(({ page, href, text }) => {
    const current = page === currentPage ? ' aria-current="page"' : '';
    return `<li class="nav-item"><a class="nav-link"${current} href="${href}">${text}</a></li>`;
  }).join('');

  return `
    <nav class="navbar navbar-expand-lg site-nav" aria-label="Principal">
      <div class="container-xl">
        <a class="navbar-brand site-nav__brand" href="/">
          <img src="/img/logo.svg" alt="" width="36" height="36" />
          The Curiosity Shop
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav-links"
                aria-controls="nav-links" aria-expanded="false" aria-label="Abrir el menú">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="nav-links">
          <ul class="navbar-nav me-auto">${links}</ul>
          <div class="site-nav__actions">
            <a class="btn btn-gold"${currentPage === 'admin' ? ' aria-current="page"' : ''} href="/admin.html">Gestión</a>
            <a class="btn btn-primary" href="/editor.html">Crear build</a>
          </div>
        </div>
      </div>
    </nav>`;
}

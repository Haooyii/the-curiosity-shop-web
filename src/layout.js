// Lo común a todas las páginas: estilos, fuente, menú y pie.
import '@fontsource-variable/archivo/wdth.css';
import './styles/main.scss';
import 'bootstrap/js/dist/collapse';

import { renderNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { showFlash } from './utils/alerts.js';

export function initLayout(currentPage) {
  document.getElementById('site-header').innerHTML = renderNavbar(currentPage);
  document.getElementById('site-footer').innerHTML = renderFooter();
  showFlash();
}

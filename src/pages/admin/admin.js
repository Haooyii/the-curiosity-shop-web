import { initLayout } from '../../layout.js';
import { initHeroAdmin } from './heroAdmin.js';
import { initItemAdmin } from './itemAdmin.js';

initLayout('admin');

// Pestañas: solo se ve un panel. Con las flechas del teclado se cambia de pestaña.
const tabs = [...document.querySelectorAll('[role=tab]')];

function selectTab(tab) {
  tabs.forEach((other) => {
    const selected = other === tab;
    other.setAttribute('aria-selected', String(selected));
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
  });
  tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') selectTab(tabs[(index + 1) % tabs.length]);
    if (event.key === 'ArrowLeft') selectTab(tabs[(index - 1 + tabs.length) % tabs.length]);
  });
});

initHeroAdmin();
initItemAdmin();

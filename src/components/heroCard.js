import { escapeHtml } from '../utils/dom.js';
import { HERO_ROLES, toCssName } from '../utils/labels.js';

// Tarjeta de héroe: retrato, nombre y rol, con el color del rol
export function renderHeroCard(hero) {
  return `
    <a class="hero-card role--${toCssName(hero.role)}" href="/heroe.html?id=${hero.id}">
      <img src="${escapeHtml(hero.imageUrl)}" alt="" width="280" height="380" loading="lazy" />
      <span class="hero-card__text">
        <span class="hero-card__name">${escapeHtml(hero.name)}</span>
        <span class="hero-card__role">${HERO_ROLES[hero.role]}</span>
      </span>
    </a>`;
}

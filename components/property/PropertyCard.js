// Property card renderer
import { toPersian } from '../../utils/dom.js';
import { TYPE_LABELS, DEAL_LABELS } from '../../services/propertyService.js';
import { state } from '../../services/store.js';

function renderPropertyCard(p) {
  const fav = state.favorites.has(p.id);
  return `
    <article class="property-card" data-id="${p.id}">
      <div class="property-card__media">
        <img class="property-card__img" src="${p.img}" srcset="${p.img.replace('.webp','-400w.webp')} 400w, ${p.img.replace('.webp','-800w.webp')} 800w, ${p.img.replace('.webp','-1200w.webp')} 1200w" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" alt="${p.title}" loading="lazy" decoding="async" />
        <span class="property-card__badge">${p.status}</span>
        <button class="property-card__fav ${fav ? 'is-fav' : ''}" data-fav="${p.id}" aria-label="علاقه‌مندی">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
      <div class="property-card__body">
        <div class="property-card__meta">
          <span>${TYPE_LABELS[p.type]}</span>
          <span>·</span>
          <span>${DEAL_LABELS[p.deal]}</span>
        </div>
        <h3 class="property-card__title">${p.title}</h3>
        <div class="property-card__loc">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${p.location}
        </div>
        <div class="property-card__specs">
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>${toPersian(p.area)} م²</span>
          ${p.beds ? `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 16h20M6 8v8"/></svg>${toPersian(p.beds)} خواب</span>` : ''}
          ${p.baths ? `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-4zM6 12V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6"/></svg>${toPersian(p.baths)} سرویس</span>` : ''}
        </div>
        <div class="property-card__foot">
          <div class="property-card__price">${p.price}<span></span></div>
          <button class="property-card__cta" data-open="${p.id}">
            جزئیات
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

export { renderPropertyCard };

// Property list: filtering and card grid rendering
import { $, $$ } from '../../utils/dom.js';
import { applyFilters } from '../../services/propertyService.js';
import { renderPropertyCard } from './PropertyCard.js';

function renderProperties() {
  const grid = $('#propertiesGrid');
  const empty = $('#propertiesEmpty');
  const list = applyFilters();
  if (list.length === 0) {
    grid.innerHTML = '';
    empty.hidden = false;
  } else {
    empty.hidden = true;
    grid.innerHTML = list.map(renderPropertyCard).join('');
    // stagger card entrance animation for newly rendered cards
    $$('.property-card').forEach((c, i) => {
      c.style.opacity = 0; c.style.transform = 'translateY(20px)';
      setTimeout(() => {
        c.style.transition = 'opacity 0.6s var(--ease-out), transform 0.6s var(--ease-out)';
        c.style.opacity = 1; c.style.transform = 'translateY(0)';
      }, i * 80);
    });
  }
}

export { applyFilters, renderProperties };

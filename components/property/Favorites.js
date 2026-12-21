// Favorites toggle (heart button on property cards)
import { state, persistFavorites } from '../../services/store.js';
import { renderProperties } from './PropertyGrid.js';
import { showToast } from '../../utils/dom.js';

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-fav]');
  if (!btn) return;
  e.stopPropagation();
  const id = parseInt(btn.dataset.fav);
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  persistFavorites();
  renderProperties();
  showToast(state.favorites.has(id) ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد');
});

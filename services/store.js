// Shared UI state (filters, favorites, testimonial slider position)
const stored = JSON.parse(localStorage.getItem('fav') || '[]');

export const state = {
  favorites: new Set(stored),
  filters: { deal: 'all', type: 'all', region: 'all', beds: 'all', min: '', max: '' },
  testiIndex: 0
};

export function persistFavorites() {
  localStorage.setItem('fav', JSON.stringify([...state.favorites]));
}

// Search form handling + category shortcuts
import { $, $$, showToast } from '../../utils/dom.js';
import { state } from '../../services/store.js';
import { renderProperties } from './PropertyGrid.js';

$('#searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  state.filters.deal = $('#dealType').value;
  state.filters.type = $('#propertyType').value;
  state.filters.region = $('#location').value;
  state.filters.beds = $('#bedrooms').value;
  state.filters.min = $('#minPrice').value;
  state.filters.max = $('#maxPrice').value;
  renderProperties();
  document.querySelector('#properties').scrollIntoView({ behavior: 'smooth' });
  showToast('نتایج جستجو به‌روز شد');
});

// category filter click
$$('.cat').forEach(c => {
  c.addEventListener('click', (e) => {
    const cat = c.dataset.cat;
    if (cat) {
      state.filters.type = cat;
      $('#propertyType').value = cat;
      // reset others
      state.filters.deal = 'all'; state.filters.region = 'all'; state.filters.beds = 'all'; state.filters.min = ''; state.filters.max = '';
      renderProperties();
    }
  });
});

// Property detail modal: gallery, specs and actions
import { $, $$, toPersian } from '../../utils/dom.js';
import { PROPERTIES, TYPE_LABELS, DEAL_LABELS } from '../../services/propertyService.js';

const modal = $('#propertyModal');
function openModal(id) {
  const p = PROPERTIES.find(x => x.id === id);
  if (!p) return;
  $('#modalTag').textContent = `${TYPE_LABELS[p.type]} · ${DEAL_LABELS[p.deal]}`;
  $('#modalTitle').textContent = p.title;
  $('#modalLocation').innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> ${p.location}`;
  $('#modalPrice').textContent = p.price;
  $('#modalSpecs').innerHTML = `
    <div><strong>${toPersian(p.area)}</strong><span>متر مربع</span></div>
    ${p.beds ? `<div><strong>${toPersian(p.beds)}</strong><span>اتاق خواب</span></div>` : ''}
    ${p.baths ? `<div><strong>${toPersian(p.baths)}</strong><span>سرویس</span></div>` : ''}
    ${p.parking ? `<div><strong>${toPersian(p.parking)}</strong><span>پارکینگ</span></div>` : ''}
  `;
  $('#modalDesc').textContent = p.desc;
  const main = $('#modalMainImg');
  const thumbs = $('#modalThumbs');
  main.style.backgroundImage = `url('${p.gallery[0]}')`;
  thumbs.innerHTML = p.gallery.map((g, i) => `<div class="modal__thumb ${i === 0 ? 'is-active' : ''}" style="background-image:url('${g}')" data-img="${g}"></div>`).join('');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
$('#modalClose').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-open]');
  if (btn) openModal(parseInt(btn.dataset.open));
  const thumb = e.target.closest('.modal__thumb');
  if (thumb) {
    $$('.modal__thumb').forEach(t => t.classList.remove('is-active'));
    thumb.classList.add('is-active');
    $('#modalMainImg').style.backgroundImage = `url('${thumb.dataset.img}')`;
  }
  const cta = e.target.closest('#modalCta');
  if (cta) closeModal();
});

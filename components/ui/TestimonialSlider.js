// Testimonials slider
import { $, $$ } from '../../utils/dom.js';
import { state } from '../../services/store.js';
import { TESTIMONIALS } from '../../services/testimonialService.js';

const testiTrack = $('#testiTrack');
function renderTestimonials() {
  testiTrack.innerHTML = TESTIMONIALS.map((t, i) => `
    <div class="testi-card" data-index="${i}">
      <div class="testi-card__avatar">${t.name.charAt(0)}</div>
      <div>
        <div class="testi-card__stars">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
        <p class="testi-card__quote">«${t.quote}»</p>
        <div class="testi-card__author">${t.name}</div>
        <div class="testi-card__role">${t.role}</div>
      </div>
    </div>
  `).join('');
  const dots = $('#testiDots');
  dots.innerHTML = TESTIMONIALS.map((_, i) => `<button class="testi-dot ${i === 0 ? 'is-active' : ''}" data-i="${i}" aria-label="اسلاید ${i + 1}"></button>`).join('');
}
renderTestimonials();

function goToTesti(i) {
  state.testiIndex = (i + TESTIMONIALS.length) % TESTIMONIALS.length;
  const cards = $$('.testi-card');
  cards.forEach((c, idx) => {
    c.style.display = idx === state.testiIndex ? 'grid' : 'none';
  });
  $$('.testi-dot').forEach((d, idx) => d.classList.toggle('is-active', idx === state.testiIndex));
}
goToTesti(0);
$('#testiNext').addEventListener('click', () => goToTesti(state.testiIndex + 1));
$('#testiPrev').addEventListener('click', () => goToTesti(state.testiIndex - 1));
document.addEventListener('click', (e) => {
  const d = e.target.closest('.testi-dot');
  if (d) goToTesti(parseInt(d.dataset.i));
});
// auto advance
setInterval(() => goToTesti(state.testiIndex + 1), 6000);

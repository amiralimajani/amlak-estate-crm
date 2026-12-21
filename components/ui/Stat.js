// Animated stat counters
import { $$, toPersian } from '../../utils/dom.js';

function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const numEl = el.querySelector('.stat__num');
  const duration = 1800;
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.floor(eased * target);
    numEl.textContent = toPersian(val) + suffix;
    if (t < 1) requestAnimationFrame(step);
    else numEl.textContent = toPersian(target) + suffix;
  }
  requestAnimationFrame(step);
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      animateCounter(en.target);
      counterObserver.unobserve(en.target);
    }
  });
}, { threshold: 0.4 });
$$('[data-counter]').forEach(el => counterObserver.observe(el));

// Reveal-on-scroll for elements carrying data-reveal
import { $$ } from '../../utils/dom.js';

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('is-visible');
      revealObserver.unobserve(en.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
$$('[data-reveal]').forEach(el => revealObserver.observe(el));
